/* Offline, dependency-free layered narrator. Load with a normal <script> tag.
 * Call speak() directly inside a click/touch handler after awaiting ready during setup.
 * All PNGs must share one canvas size. No image src is changed during animation.
 */
(() => {
  'use strict';
  const SHAPES = ['A','B','C','D','E','F','G','H','X'];
  const BLEND_SECONDS = .042;
  const ease = t => t * t * (3 - 2 * t);
  const OPEN = { X:0, A:0, B:.2, C:.6, D:1, E:.5, F:.25, G:.15, H:.4 };
  const CSS = `
.narrator { position:relative; width:100%; aspect-ratio:3/4; overflow:hidden; }
.narrator-breathe,.narrator-bob { position:absolute; inset:0; transform-origin:50% 100%; }
.narrator-breathe { animation:narrator-breath 3s ease-in-out infinite; }
.narrator-layer { position:absolute; inset:0; width:100%; height:100%; object-fit:contain; pointer-events:none; user-select:none; }
/* Add the two weighted alpha layers inside an isolated group. This avoids
   dimming shared skin patches or exposing the baked-in mouth underneath. */
.narrator-mouth-stack { position:absolute; inset:0; isolation:isolate; pointer-events:none; }
.narrator-mouth-stack.is-blending .narrator-mouth { mix-blend-mode:plus-lighter; }
.narrator-breathe--fixed { animation:none; }
@keyframes narrator-breath { 0%,100% {transform:scaleY(1)} 50% {transform:scaleY(1.01)} }
@media (prefers-reduced-motion:reduce) { .narrator-breathe {animation:none} .narrator-bob {transform:none!important} }
`;

  class Narrator extends EventTarget {
    constructor(container, { assetBase='./assets/narrator/', label='Narrator', cues={}, fetchTimeout=4000, fixedLayers=false }={}) {
      super();
      if (typeof container === 'string') container=document.querySelector(container);
      if (!(container instanceof Element)) throw new TypeError('Narrator needs a container element.');
      if (!document.getElementById('narrator-styles')) {
        const style=document.createElement('style'); style.id='narrator-styles'; style.textContent=CSS; document.head.append(style);
      }
      this.element=document.createElement('div'); this.element.className='narrator';
      this.element.setAttribute('role','img'); this.element.setAttribute('aria-label',label);
      this.breathe=document.createElement('div'); this.breathe.className=fixedLayers?'narrator-breathe narrator-breathe--fixed':'narrator-breathe';
      this.bob=document.createElement('div'); this.bob.className='narrator-bob';
      this.breathe.append(this.bob); this.element.append(this.breathe); container.append(this.element);
      this.audio=new Audio(); this.audio.preload='auto';
      this.cueRegistry=cues; this.fetchTimeout=fetchTimeout; this.mouths={}; this.eyes={};
      this.motion=matchMedia('(prefers-reduced-motion: reduce)');
      this.fixedLayers=fixedLayers; this.frame=0; this.bobAmount=0; this.lastSwap=-Infinity; this.lastSwapFrame=-2;
      this.nextBlink=performance.now()+this._blinkDelay(); this.blinkStart=null;
      this.mode='idle'; this.volume=0; this.destroyed=false; this.loaded=false;
      const base=assetBase.replace(/\/?$/, '/');
      const loads=[];
      const add=(name,kind,visible,parent=this.bob)=>{
        const img=new Image(); img.alt=''; img.draggable=false; img.className=`narrator-layer narrator-${kind}`;
        img.style.visibility=visible?'visible':'hidden';
        loads.push(new Promise((resolve,reject)=>{
          img.onload=()=>resolve(img); img.onerror=()=>reject(new Error(`Missing narrator layer: ${base}${name}.png`));
        }));
        img.src=`${base}${name}.png`; parent.append(img); return img;
      };
      const body=add('body','body',true);
      for (const eye of ['open','half','closed']) this.eyes[eye]=add(`eyes_${eye}`,'eyes',eye==='open');
      this.mouthStack=document.createElement('div');
      this.mouthStack.className='narrator-mouth-stack';
      this.bob.append(this.mouthStack);
      this.canBlend=window.CSS?.supports('mix-blend-mode','plus-lighter');
      for (const shape of SHAPES) this.mouths[shape]=add(`mouth_${shape}`,'mouth',shape==='X',this.mouthStack);
      this.element.dataset.mouth='X'; this.element.dataset.eyes='open';
      this.ready=Promise.all(loads).then(async(images)=>{
        await Promise.all(images.map(img=>img.decode ? img.decode() : Promise.resolve()));
        if (images.some(img=>img.naturalWidth!==body.naturalWidth || img.naturalHeight!==body.naturalHeight)) throw new Error('Narrator layers must have the same canvas size.');
        this.element.style.aspectRatio=`${body.naturalWidth}/${body.naturalHeight}`;
        this.loaded=true; return this;
      });
      // Caller can still await ready and handle its error; suppress unhandled rejection during setup.
      this.ready.catch(()=>{});
      this._pause=()=>this._mouth('X',performance.now(),true);
      this.audio.addEventListener('pause',this._pause);
      this._tick=this._tick.bind(this); this.raf=requestAnimationFrame(this._tick);
    }

    _blinkDelay() { return 2500+Math.random()*2500; }
    _paintMouth(shape, from=shape, mix=1) {
      const blending=this.canBlend && !this.motion.matches && from!==shape && mix<1;
      const key=blending ? `${shape}:${from}:${mix.toFixed(3)}` : shape;
      if(this.mouthPaint===key) return;
      this.mouthPaint=key;
      this.mouthStack.classList.toggle('is-blending',blending);
      for(const [name,img] of Object.entries(this.mouths)) {
        img.style.visibility=name===shape || (blending && name===from) ? 'visible' : 'hidden';
        img.style.opacity=blending ? (name===shape ? mix : 1-mix) : 1;
      }
      this.element.dataset.mouth=shape;
    }

    // Volume fallback still holds poses for two frames to avoid noise flicker.
    _mouth(shape,now,force=false) {
      if(force) {
        this.volumeBlend=null;
        this._paintMouth(shape);
        return;
      }
      const current=this.element.dataset.mouth;
      if(current!==shape && now-this.lastSwap>=33 && this.frame-this.lastSwapFrame>=2) {
        this.volumeBlend={ from:current, to:shape, start:now };
        this.lastSwap=now;
        this.lastSwapFrame=this.frame;
      }
      const change=this.volumeBlend;
      if(!change) return;
      const progress=Math.min(1,(now-change.start)/33);
      this._paintMouth(change.to,change.from,ease(progress));
      if(progress===1) this.volumeBlend=null;
    }
    _eye(shape) { this.element.dataset.eyes=shape; for (const [key,img] of Object.entries(this.eyes)) img.style.visibility=key===shape?'visible':'hidden'; }
    _cueIndex(time,cues) {
      // Binary search supports seeking in either direction without a stale cue index.
      let lo=0,hi=cues.length-1,found=-1;
      while(lo<=hi) { const mid=(lo+hi)>>1; if(cues[mid].start<=time) {found=mid;lo=mid+1;} else hi=mid-1; }
      return found;
    }
    _cueAt(time,cues) {
      const cue=cues[this._cueIndex(time,cues)];
      return cue && time<cue.end ? cue.value : 'X';
    }
    _paintCues(time,cues) {
      const index=this._cueIndex(time,cues);
      const cue=cues[index];
      if(!cue) return this._paintMouth('X');
      const inCue=time<cue.end;
      const previous=cues[index-1];
      const from=inCue ? (previous?.end===cue.start ? previous.value : 'X') : cue.value;
      const target=inCue ? cue.value : 'X';
      const elapsed=time-(inCue ? cue.start : cue.end);
      // The blend follows the media clock, including seeks and rate changes.
      // Cap it to half a short cue so brief consonants still register.
      const gap=(cues[index+1]?.start??Infinity)-cue.end;
      const duration=Math.min(BLEND_SECONDS,(inCue ? cue.end-cue.start : gap)/2);
      const mix=duration>0 ? ease(Math.min(1,elapsed/duration)) : 1;
      this._paintMouth(target,from,mix);
    }
    _validate(data) {
      if (!data || !Array.isArray(data.mouthCues)) throw new Error('Invalid mouthCues JSON');
      let end=0;
      return data.mouthCues.map(c=>{
        if (!Number.isFinite(c.start)||!Number.isFinite(c.end)||c.start<end||c.end<=c.start||!SHAPES.includes(c.value)) throw new Error('Invalid or overlapping mouth cue');
        end=c.end; return {start:c.start,end:c.end,value:c.value};
      });
    }
    _audioGraph() {
      if (this.context) return;
      const Context=window.AudioContext||window.webkitAudioContext;
      if (!Context) return;
      this.context=new Context(); this.analyser=this.context.createAnalyser(); this.analyser.fftSize=1024;
      this.source=this.context.createMediaElementSource(this.audio);
      this.source.connect(this.analyser); this.analyser.connect(this.context.destination);
      this.samples=new Float32Array(this.analyser.fftSize);
    }
    async _loadCues(url,session) {
      try {
        let data;
        if (url && Object.prototype.hasOwnProperty.call(this.cueRegistry,url)) data=this.cueRegistry[url];
        else {
          if (!url) throw new Error('No cue file');
          const response=await fetch(url,{signal:session.controller.signal});
          if (!response.ok) throw new Error(`Cue request: ${response.status}`);
          data=await response.json();
        }
        const cues=this._validate(data);
        if (this.session===session) {session.cues=cues;this.mode='cues';}
      } catch(error) {
        if (this.session===session) {this.mode='analyser';session.cueError=error;}
      } finally {session.cuesPending=false;}
    }

    speak(audioUrl,cuesUrl) {
      if(this.destroyed) return Promise.reject(new Error('Narrator has been destroyed.'));
      if(!this.loaded) return Promise.reject(new Error('Await narrator.ready before enabling playback.'));
      this.stop();
      let resolve,reject;
      const promise=new Promise((yes,no)=>{resolve=yes;reject=no;});
      const session={ resolve,reject,controller:new AbortController(),started:false,cues:null,cuesPending:true,requested:performance.now() };
      this.session=session; this.mode='analyser';this.volume=0;
      session.ended=()=>this._finish(session,'ended');
      session.error=()=>this._finish(session,'error',new Error(`Audio could not be played: ${audioUrl}`));
      session.playing=()=>{
        if(this.session!==session || session.started) return;
        session.started=true;this.dispatchEvent(new CustomEvent('speakstart',{detail:{audioUrl,cuesUrl}}));
      };
      this.audio.addEventListener('ended',session.ended);
      this.audio.addEventListener('error',session.error);
      this.audio.addEventListener('playing',session.playing);
      try {
        // Start/resume Web Audio AND call play synchronously in the tap handler.
        // Never await JSON or image loading before play: tablet activation would expire.
        this._audioGraph();
        const resumed=this.context?.resume();
        if(resumed) resumed.catch(error=>{if(this.session===session)this._finish(session,'error',error);});
        this.audio.src=audioUrl;
        const playing=this.audio.play();
        if(playing) playing.catch(error=>{if(this.session===session)this._finish(session,'error',error);});
        this._loadCues(cuesUrl,session);
      } catch(error) {this._finish(session,'error',error);}
      return promise;
    }
    _finish(session,reason,error) {
      if(this.session!==session) return;
      this.session=null;session.controller.abort();
      this.audio.removeEventListener('ended',session.ended);
      this.audio.removeEventListener('error',session.error);
      this.audio.removeEventListener('playing',session.playing);
      this.audio.pause();this.mode='idle';this.volume=0;
      this._mouth('X',performance.now(),true);this.bobAmount=0;this.bob.style.transform='translateY(0px)';
      if(reason==='ended') session.resolve();
      else session.reject(error||new DOMException('Narration was stopped.','AbortError'));
      if(session.started) this.dispatchEvent(new CustomEvent('speakend',{detail:{reason}}));
    }
    stop() {
      if(this.session) this._finish(this.session,'stopped');
      else {this.audio.pause();this._mouth('X',performance.now(),true);this.bobAmount=0;this.bob.style.transform='translateY(0px)';}
      if(this.audio.readyState) this.audio.currentTime=0;
    }
    setIdle() { this.stop(); }
    _tick(now) {
      if(this.destroyed) return;
      this.frame++;
      const session=this.session;
      // Abort a hanging cue request using RAF time, never a lip-sync timer.
      if(session?.cuesPending && now-session.requested>this.fetchTimeout) session.controller.abort();
      let shape='X';
      if(session && !this.audio.paused && !this.audio.ended) {
        if(session.cues) {
          this._paintCues(this.audio.currentTime,session.cues);
          shape=this.element.dataset.mouth;
        } else if(!session.cuesPending && this.analyser) {
          this.analyser.getFloatTimeDomainData(this.samples);
          let energy=0;for(const n of this.samples)energy+=n*n;
          const rms=Math.sqrt(energy/this.samples.length);
          const delta=Math.min(100,Math.max(0,now-(this.lastFrame??now)));
          this.volume+=(rms-this.volume)*(1-Math.exp(-delta/(rms>this.volume?45:100)));
          shape=this.volume<.012?'X':this.volume<.045?'B':this.volume<.10?'C':'D';
        }
        if(!session.cues) this._mouth(shape,now);
      } else this._mouth('X',now,true);
      const speaking=Boolean(session && !this.audio.paused && !this.audio.ended);
      // Prefer a speech pause for a due blink; idle blinks remain irregular and brief.
      if(this.blinkStart===null && now>=this.nextBlink &&
        (!speaking || shape==='X' || now-this.nextBlink>800)) this.blinkStart=now;
      if(this.blinkStart!==null) {
        const elapsed=now-this.blinkStart;
        this._eye(elapsed<30?'half':elapsed<90?'closed':elapsed<150?'half':'open');
        if(elapsed>=150) {this.blinkStart=null;this.nextBlink=now+this._blinkDelay();}
      }
      // Ease the tiny bob, rather than snapping the entire drawing on each phoneme.
      const openness=OPEN[this.element.dataset.mouth];
      const target=this.fixedLayers||this.motion.matches||!speaking?0:-1.6*openness;
      const dt=Math.min(80,Math.max(0,now-(this.lastFrame??now)));
      this.bobAmount=this.motion.matches?0:this.bobAmount+(target-this.bobAmount)*(1-Math.exp(-dt/100));
      this.bob.style.transform=`translateY(${this.bobAmount.toFixed(3)}px)`;
      this.lastFrame=now; this.raf=requestAnimationFrame(this._tick);
    }
    destroy() {
      this.stop(); this.destroyed=true; cancelAnimationFrame(this.raf);
      this.audio.removeEventListener('pause',this._pause);
      this.audio.removeAttribute('src');this.audio.load();
      this.source?.disconnect();this.analyser?.disconnect();this.context?.close().catch(()=>{});
      this.element.remove();
    }
  }
  window.Narrator=Narrator;

  // Demo wiring is optional; embedding pages only need new Narrator(container).
  const demo=document.querySelector('[data-narrator-demo]');
  if(demo) {
    const embedded=document.getElementById('sample-cues');
    const cues=embedded?{'./audio/line_01.json':JSON.parse(embedded.textContent)}:{};
    const narrator=new Narrator(demo,{cues});window.narrator=narrator;
    const play=document.getElementById('play'),stop=document.getElementById('stop'),status=document.getElementById('status');
    narrator.ready.then(()=>{play.disabled=false;status.textContent='Ready when you are.';}).catch(error=>{status.textContent=error.message;});
    play.addEventListener('click',()=>{
      const url=document.getElementById('volume-fallback').checked?null:'./audio/line_01.json';
      narrator.speak('./audio/line_01.mp3',url).catch(error=>{if(error.name!=='AbortError')status.textContent=error.message;});
    });
    stop.addEventListener('click',()=>narrator.stop());
    narrator.addEventListener('speakstart',()=>{status.textContent='Speaking…';play.disabled=true;stop.disabled=false;});
    narrator.addEventListener('speakend',event=>{status.textContent=event.detail.reason==='ended'?'Finished. Play it again anytime.':'Ready when you are.';play.disabled=false;stop.disabled=true;});
  }
})();
