// Inactivity timer. Counts only while "active" (an actionable prompt is on
// screen, nothing is playing or recording) and the tab is visible.
// Clock and scheduling are injectable so the logic can be unit-tested.

export class IdleTimer {
  constructor({ limitMs = 120000, onIdle, now = () => Date.now(), isHidden = () => false } = {}) {
    this.limitMs = limitMs;
    this.onIdle = onIdle;
    this.now = now;
    this.isHidden = isHidden;
    this.active = false;
    this.key = null;
    this.elapsed = 0;
    this.count = 0; // re-presentations for the current prompt
    this.last = this.now();
    this.interval = null;
  }

  start(intervalMs = 500) {
    this.stop();
    this.last = this.now();
    this.interval = setInterval(() => this.tick(), intervalMs);
  }

  stop() {
    if (this.interval) clearInterval(this.interval);
    this.interval = null;
  }

  // key identifies the prompt; a new prompt resets both elapsed time and count.
  setActive(active, key = null) {
    this.tick();
    if (key !== this.key) {
      this.key = key;
      this.elapsed = 0;
      this.count = 0;
    }
    this.active = Boolean(active);
  }

  // Any learner interaction restarts the countdown.
  activity() {
    this.tick();
    this.elapsed = 0;
  }

  tick() {
    const t = this.now();
    const dt = Math.max(0, t - this.last);
    this.last = t;
    if (!this.active || this.isHidden()) return;
    this.elapsed += dt;
    if (this.elapsed >= this.limitMs) {
      this.elapsed = 0;
      this.count += 1;
      this.onIdle?.(this.count, this.key);
    }
  }
}
