// The single source of truth for where the learner is. Pure: no timers, no DOM,
// no audio. transition(session, event) returns the next session, or the same
// object when the event does not apply (late, repeated or out of order).

import { SCENES, CHECKS } from './content.js';

export const PHASE = Object.freeze({
  INTRO: 'INTRO',
  GUIDED_PLAY: 'GUIDED_PLAY',
  GUIDED_STOP: 'GUIDED_STOP',
  GUIDED_END: 'GUIDED_END',
  INDEPENDENT_PLAY: 'INDEPENDENT_PLAY',
  INDEPENDENT_STOP: 'INDEPENDENT_STOP',
  REVIEW: 'REVIEW',
  CHECK_1: 'CHECK_1',
  CHECK_2: 'CHECK_2',
  COMPLETE: 'COMPLETE',
  TIMEOUT: 'TIMEOUT',
});

const newCheck = () => ({ status: 'open', tried: [], lastWrong: null });

export function initialSession(keep = {}) {
  return {
    phase: PHASE.INTRO,
    run: 'guided',
    sceneId: 'S00',
    activeStop: null,
    visitedStops: new Set(),
    recordingStatus: 'idle',
    permission: keep.permission || 'unknown', // unknown | granted | denied | unsupported
    micOptIn: false,
    clips: new Set(), // keys like "independent:stop2"; the audio itself lives in the recorder
    attempts: { check1: 0, check2: 0 },
    checks: { check1: newCheck(), check2: newCheck() },
    muted: !!keep.muted,
  };
}

export const sceneById = (id) => SCENES.find((s) => s.id === id) || null;
export const isPlay = (s) => s.phase === PHASE.GUIDED_PLAY || s.phase === PHASE.INDEPENDENT_PLAY;
export const isStop = (s) => s.phase === PHASE.GUIDED_STOP || s.phase === PHASE.INDEPENDENT_STOP;
export const checkKey = (s) => (s.phase === PHASE.CHECK_1 ? 'check1' : s.phase === PHASE.CHECK_2 ? 'check2' : null);
export const checkResolved = (c) => c.status === 'correct' || c.status === 'revealed';

/** The stop that must happen in this scene before it can go on, or null. */
export function pendingStop(session, scene = sceneById(session.sceneId)) {
  if (!scene) return null;
  const stop = scene.kind === 'stop' ? scene.stop : session.run === 'independent' ? scene.stopBefore : null;
  return stop && !session.visitedStops.has(stop) ? stop : null;
}

/** True when Ananya's model voice and subtitle are left out of this scene. */
export function lineSuppressed(session, scene = sceneById(session.sceneId)) {
  return !!(scene && scene.slot && session.run === 'independent');
}

const playPhase = (run) => (run === 'guided' ? PHASE.GUIDED_PLAY : PHASE.INDEPENDENT_PLAY);
const stopPhase = (run) => (run === 'guided' ? PHASE.GUIDED_STOP : PHASE.INDEPENDENT_STOP);

function endRun(s) {
  return s.run === 'guided'
    ? { ...s, phase: PHASE.GUIDED_END, sceneId: 'S14', activeStop: null }
    : { ...s, phase: PHASE.REVIEW, sceneId: 'S15', activeStop: null };
}

function advance(s) {
  const i = SCENES.findIndex((sc) => sc.id === s.sceneId);
  const next = SCENES[i + 1];
  if (!next) return endRun(s);
  return { ...s, phase: playPhase(s.run), sceneId: next.id, activeStop: null };
}

function startRun(s, run, extra = {}) {
  return {
    ...s,
    ...extra,
    run,
    phase: playPhase(run),
    sceneId: SCENES[0].id,
    activeStop: null,
    visitedStops: new Set(),
    recordingStatus: 'idle',
  };
}

export function transition(s, ev) {
  switch (ev.type) {
    case 'START':
      if (s.phase === PHASE.INTRO) {
        return startRun(s, 'guided', {
          permission: ev.permission || s.permission,
          micOptIn: !!ev.micOptIn,
        });
      }
      if (s.phase === PHASE.GUIDED_END) return startRun(s, 'independent');
      return s;

    case 'PERMISSION':
      return ev.permission === s.permission && !!ev.micOptIn === s.micOptIn
        ? s
        : { ...s, permission: ev.permission, micOptIn: !!ev.micOptIn };

    case 'SCENE_END':
      if (!isPlay(s) || ev.sceneId !== s.sceneId || pendingStop(s)) return s;
      return advance(s);

    case 'STOP_REACHED':
      if (!isPlay(s) || !ev.stop || pendingStop(s) !== ev.stop) return s;
      return { ...s, phase: stopPhase(s.run), activeStop: ev.stop, recordingStatus: 'idle' };

    case 'RECORD_STATUS':
      if (!isStop(s) || s.recordingStatus === ev.status) return s;
      return { ...s, recordingStatus: ev.status };

    case 'RECORD_DONE':
    case 'SKIP': {
      if (!isStop(s) || ev.stop !== s.activeStop) return s;
      const visitedStops = new Set(s.visitedStops).add(s.activeStop);
      const clips = new Set(s.clips);
      const key = `${s.run}:${s.activeStop}`;
      if (ev.type === 'RECORD_DONE' && ev.hasClip) clips.add(key);
      else clips.delete(key);
      const next = { ...s, visitedStops, clips, activeStop: null, recordingStatus: 'idle', phase: playPhase(s.run) };
      // A stop scene is finished once answered; a "stop before the line" scene carries on.
      return sceneById(s.sceneId).kind === 'stop' ? advance(next) : next;
    }

    case 'RUN_END':
      return isPlay(s) ? endRun(s) : s;

    case 'CONTINUE':
      if (s.phase === PHASE.GUIDED_END) return startRun(s, 'independent');
      if (s.phase === PHASE.REVIEW) return { ...s, phase: PHASE.CHECK_1, sceneId: 'S16' };
      if (s.phase === PHASE.CHECK_1 && checkResolved(s.checks.check1)) return { ...s, phase: PHASE.CHECK_2, sceneId: 'S17' };
      if (s.phase === PHASE.CHECK_2 && checkResolved(s.checks.check2)) return { ...s, phase: PHASE.COMPLETE, sceneId: 'S18' };
      return s;

    case 'ANSWER': {
      const key = checkKey(s);
      if (!key) return s;
      const check = s.checks[key];
      const def = CHECKS[key];
      if (checkResolved(check) || check.tried.includes(ev.choice)) return s;
      if (!def.options.some((o) => o.id === ev.choice)) return s;
      const attempts = { ...s.attempts, [key]: s.attempts[key] + 1 };
      const tried = [...check.tried, ev.choice];
      let nextCheck;
      if (ev.choice === def.correct) nextCheck = { ...check, tried, status: 'correct' };
      else if (tried.length >= 2) nextCheck = { ...check, tried, status: 'revealed', lastWrong: ev.choice };
      else nextCheck = { ...check, tried, status: 'hint', lastWrong: ev.choice };
      return { ...s, attempts, checks: { ...s.checks, [key]: nextCheck } };
    }

    case 'MUTE':
      return { ...s, muted: !s.muted };

    case 'TIME_LIMIT':
      if ([PHASE.INTRO, PHASE.COMPLETE, PHASE.TIMEOUT].includes(s.phase)) return s;
      return { ...s, phase: PHASE.TIMEOUT, activeStop: null, recordingStatus: 'idle', clips: new Set() };

    case 'REPLAY':
      return initialSession({ permission: s.permission, muted: s.muted });

    default:
      return s;
  }
}
