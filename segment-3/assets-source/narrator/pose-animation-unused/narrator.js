/* Offline, dependency-free sprite-sheet narrator (layered supporting characters). Load with a normal <script> tag.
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
.narrator-gesture-canvas { display:none; position:absolute; inset:0; width:100%; height:100%; object-fit:contain; pointer-events:none; }
.has-guide-gestures > .narrator-gesture-canvas { display:block; }
.has-guide-gestures > :not(.narrator-gesture-canvas) { opacity:0 !important; }
.narrator-breathe--fixed { animation:none; }
@keyframes narrator-breath { 0%,100% {transform:scaleY(1)} 50% {transform:scaleY(1.01)} }
@media (prefers-reduced-motion:reduce) { .narrator-breathe {animation:none} .narrator-bob {transform:none!important} }
`;

  // The guide's own sheet, made by scripts/pack-narrator-sprites.mjs: one row of
  // 512 cells for each pose. Columns: mouth closed, open, rounded, then the eye
  // patches half shut and shut. `mouth` and `eyes` are the only boxes that differ
  // between the columns of a row (the script prints them).
  const SPRITE_CELL=512;
  // `head` says how the head sits compared with the first pose: degrees turned
  // about the base of the neck (clockwise), then pixels moved right and down.
  const SPRITE_POSES=[
    { name:'open', mouth:[237,132,67,43], eyes:[218,86,95,50], head:[0,0,0] },
    { name:'raise', mouth:[237,132,67,43], eyes:[218,86,95,50], head:[0,0,0] },
    { name:'tilt', mouth:[232,131,63,40], eyes:[206,82,92,59], head:[-11,3,-2] },
    { name:'both', mouth:[234,134,63,40], eyes:[213,91,89,54], head:[-7,3,6] },
  ];
  const SPRITE_NECK=[265,195];         // the point the head turns about
  const SPRITE_HEAD=[265,108,122,114]; // head and hair in the first pose: centre and half sizes
  // For each cue shape: how far the mouth opens and how rounded it is.
  const SPRITE_MOUTH={ X:[0,0], A:[0,0], B:[.55,0], C:[.9,0], D:[1,0], E:[.25,.7], F:[0,1], G:[.5,0], H:[.75,0] };
  const POSE_ORDER=[1,2,0,3,0,1,0,2,3,0]; // the poses a long line moves through
  const POSE_FADE=360;   // ms one pose takes to melt into the next
  const POSE_HOLD=1.7;   // seconds a pose is kept at least
  const MOUTH_EASE=34;   // ms, how quickly the lips follow the cues

  // Every cell of the sheet is a separate drawing, so cutting from one to the
  // next makes the figure jump. Instead:
  //  - lips and eyelids change inside the pose that is showing (a small patch,
  //    eased), so the head never flickers while she talks;
  //  - one pose melts into the next. The weights always sum to one, so the
  //    figure never turns see-through. While they melt, each drawing's head is
  //    turned and moved towards where the other drawing has it, so the two
  //    faces lie on top of each other and the head is seen to tilt, not to
  //    double. Hands, which only one drawing has in a given place, fade over.
  function guideSprites(host, sheet, motion) {
    const size=SPRITE_CELL;
    const make=()=>{ const c=document.createElement('canvas'); c.width=c.height=size; return c; };
    const canvas=make();
    canvas.className='narrator-gesture-canvas';
    canvas.setAttribute('aria-hidden','true');
    const ctx=canvas.getContext('2d');
    const layers=[0,1,2,3,4,5].map(()=>{ const layer=make(); return { canvas:layer, ctx:layer.getContext('2d') }; });
    const turnAbout=(g,[x,y],degrees,dx=0,dy=0)=>{ g.translate(x+dx,y+dy); g.rotate(degrees*Math.PI/180); g.translate(-x,-y); };
    // Where the head is in each pose's own drawing: a soft-edged oval.
    const heads=SPRITE_POSES.map(({head:[turn,dx,dy]})=>{
      const mask=make(), g=mask.getContext('2d'), [x,y,rx,ry]=SPRITE_HEAD;
      turnAbout(g,SPRITE_NECK,turn,dx,dy);
      g.translate(x,y); g.scale(rx,ry);
      const edge=g.createRadialGradient(0,0,.84,0,0,1);
      edge.addColorStop(0,'#000'); edge.addColorStop(1,'rgba(0,0,0,0)');
      g.fillStyle=edge; g.fillRect(-1,-1,2,2);
      return mask;
    });
    host.append(canvas);
    host.classList.add('has-guide-gestures');
    let pose=0, from=0, fade=1, open=0, round=0, step=-1, changed=0, lastTime=0, painted='';
    const paint=({ctx:g},index,eye)=>{
      const top=index*size, boxes=SPRITE_POSES[index];
      const patch=(column,[x,y,w,h],alpha)=>{
        if(alpha<=0) return;
        g.globalAlpha=Math.min(1,alpha);
        g.drawImage(sheet,column*size+x,top+y,w,h,x,y,w,h);
      };
      g.globalCompositeOperation='source-over'; g.globalAlpha=1;
      g.clearRect(0,0,size,size);
      g.drawImage(sheet,0,top,size,size,0,0,size,size);
      // Open first, then rounded over it, so the two weights stay what they say.
      patch(1,boxes.mouth,round<1 ? open/(1-round) : 0);
      patch(2,boxes.mouth,round);
      if(eye==='half' || eye==='closed') patch(eye==='half'?3:4,boxes.eyes,1);
      g.globalAlpha=1;
    };
    return {
      draw(face,eye,time,duration,speaking,dt=16) {
        const still=motion?.matches;
        const [wantOpen,wantRound]=speaking ? SPRITE_MOUTH[face.shape]||SPRITE_MOUTH.X : SPRITE_MOUTH.X;
        const follow=still ? 1 : 1-Math.exp(-dt/MOUTH_EASE);
        open+=(wantOpen-open)*follow; round+=(wantRound-round)*follow;
        if(Math.abs(wantOpen-open)<.02) open=wantOpen;
        if(Math.abs(wantRound-round)<.02) round=wantRound;

        // Which pose: open hands when silent; while speaking move on through
        // POSE_ORDER, preferring a gap between words, and come home before the end.
        let want=pose;
        if(!speaking || still) { want=0; step=-1; }
        else {
          if(time<lastTime-.25) step=-1; // the line was started again
          const left=Number.isFinite(duration) ? duration-time : Infinity;
          const gap=wantOpen===0 && wantRound===0;
          const since=time-changed;
          if(left<.6) want=0;
          else if(step<0 ? time>.3 && left>1.5 && (gap || time>.8) : since>POSE_HOLD && (gap || since>POSE_HOLD+.8)) {
            step++; changed=time;
            want=left>1.5 ? POSE_ORDER[step%POSE_ORDER.length] : 0;
          }
        }
        lastTime=time;
        if(fade>=1 && want!==pose) { from=pose; pose=want; fade=still ? 1 : 0; }
        else if(fade<1) fade=Math.min(1,fade+dt/POSE_FADE);

        const key=`${from}>${pose}@${fade.toFixed(3)} ${open.toFixed(2)} ${round.toFixed(2)} ${eye}`;
        if(key===painted) return;
        painted=key;
        ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
        ctx.clearRect(0,0,size,size);
        if(fade>=1) {
          paint(layers[0],pose,eye);
          ctx.drawImage(layers[0].canvas,0,0);
        } else {
          const [,,part,cut,oldDrawn,nextDrawn]=layers;
          const loose=ease(fade);                                        // hands, and how far the heads have moved
          const shared=ease(Math.min(1,Math.max(0,(fade-.2)/.6)));       // body and head
          // One pose with its head part of the way to another pose's head.
          const moved=(drawn,index,towards,amount)=>{
            const [turn,dx,dy]=SPRITE_POSES[index].head, [turnTo,dxTo,dyTo]=SPRITE_POSES[towards].head;
            const g=drawn.ctx;
            paint(part,index,eye);
            cut.ctx.globalCompositeOperation='copy'; cut.ctx.drawImage(part.canvas,0,0);
            cut.ctx.globalCompositeOperation='destination-in'; cut.ctx.drawImage(heads[index],0,0);   // the head
            part.ctx.globalCompositeOperation='destination-out'; part.ctx.drawImage(heads[index],0,0); // the rest
            part.ctx.globalCompositeOperation='source-over';
            g.setTransform(1,0,0,1,0,0);
            g.globalCompositeOperation='copy'; g.drawImage(part.canvas,0,0);
            g.globalCompositeOperation='lighter';
            turnAbout(g,[SPRITE_NECK[0]+dx,SPRITE_NECK[1]+dy],(turnTo-turn)*amount,(dxTo-dx)*amount,(dyTo-dy)*amount);
            g.drawImage(cut.canvas,0,0);
            g.setTransform(1,0,0,1,0,0);
          };
          moved(oldDrawn,from,pose,loose); moved(nextDrawn,pose,from,1-loose);
          const [a,b]=[oldDrawn,nextDrawn];
          // one drawing, kept only inside ('destination-in') or outside
          // ('destination-out') the other, added to the picture with a weight
          const add=(drawing,keep,other,weight)=>{
            if(weight<=0) return;
            part.ctx.globalCompositeOperation='copy'; part.ctx.drawImage(drawing.canvas,0,0);
            part.ctx.globalCompositeOperation=keep; part.ctx.drawImage(other.canvas,0,0);
            ctx.globalAlpha=weight; ctx.drawImage(part.canvas,0,0);
          };
          ctx.globalCompositeOperation='lighter';
          add(a,'destination-in',b,1-shared); add(b,'destination-in',a,shared);
          add(a,'destination-out',b,1-loose); add(b,'destination-out',a,loose);
          ctx.globalCompositeOperation='source-over'; ctx.globalAlpha=1;
        }
        canvas.dataset.pose=SPRITE_POSES[pose].name;
        canvas.dataset.fade=fade.toFixed(2);
        canvas.dataset.mouth=round>.5 ? 'round' : open>.3 ? 'open' : 'closed';
      },
      dispose() {canvas.remove();host.classList.remove('has-guide-gestures');},
    };
  }

  class Narrator extends EventTarget {
    constructor(container, { assetBase='./assets/narrator/', label='Narrator', cues={}, fetchTimeout=4000, fixedLayers=false, gestures }={}) {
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
      const spriteGuide=!fixedLayers && /(?:^|\/)assets\/narrator\/$/.test(base);
      this.spriteGuide=spriteGuide;
      // The sheet has no separate layers to bob; the slow breath stays.
      if(spriteGuide) this.fixedLayers=true;
      const loads=[];
      const add=(name,kind,visible,parent=this.bob)=>{
        const img=new Image(); img.alt=''; img.draggable=false; img.className=`narrator-layer narrator-${kind}`;
        img.style.visibility=visible?'visible':'hidden';
        loads.push(new Promise((resolve,reject)=>{
          img.onload=()=>resolve(img); img.onerror=()=>reject(new Error(`Missing narrator layer: ${base}${name}.png`));
        }));
        img.src=spriteGuide ? (name==='body' ? `${base}sprites.webp` : 'data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=') : `${base}${name}.png`; parent.append(img); return img;
      };
      const body=add('body','body',!spriteGuide);
      for (const eye of ['open','half','closed']) this.eyes[eye]=add(`eyes_${eye}`,'eyes',eye==='open');
      this.mouthStack=document.createElement('div');
      this.mouthStack.className='narrator-mouth-stack';
      this.bob.append(this.mouthStack);
      this.canBlend=window.CSS?.supports('mix-blend-mode','plus-lighter');
      for (const shape of SHAPES) this.mouths[shape]=add(`mouth_${shape}`,'mouth',shape==='X',this.mouthStack);
      this.element.dataset.mouth='X'; this.element.dataset.eyes='open';
      this.facePaint={shape:'X',from:'X',mix:1};
      this.ready=Promise.all(loads).then(async(images)=>{
        await Promise.all(images.map(img=>img.decode ? img.decode() : Promise.resolve()));
        if (!spriteGuide && images.some(img=>img.naturalWidth!==body.naturalWidth || img.naturalHeight!==body.naturalHeight)) throw new Error('Narrator layers must have the same canvas size.');
        this.element.style.aspectRatio=spriteGuide ? '1' : `${body.naturalWidth}/${body.naturalHeight}`;
        if(spriteGuide && !this.destroyed) {
          this.element.dataset.renderer='sprite-sheet';
          this.gestures=guideSprites(this.bob,body,this.motion);
          this.gestures.draw(this.facePaint,'open',0,0,false,16);
        }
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
      this.facePaint={shape,from:blending?from:shape,mix:blending?mix:1};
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

    // Lip-sync to a sound that the page itself is playing. `media` is its audio
    // element and `mouthCues` the same cue list a cue file holds. The narrator
    // never starts, pauses or stops that sound; follow(null) lets go of it.
    follow(media,mouthCues) {
      if(this.destroyed) return;
      this.stop();
      this.followed=media ? { media, cues:this._validate({mouthCues}), cuesPending:false } : null;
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
      this.followed=null;
      if(this.session) this._finish(this.session,'stopped');
      else {this.audio.pause();this._mouth('X',performance.now(),true);this.bobAmount=0;this.bob.style.transform='translateY(0px)';}
      if(this.audio.readyState) this.audio.currentTime=0;
    }
    setIdle() { this.stop(); }
    _tick(now) {
      if(this.destroyed) return;
      this.frame++;
      const session=this.followed||this.session;
      const audio=this.followed ? this.followed.media : this.audio;
      // Abort a hanging cue request using RAF time, never a lip-sync timer.
      if(session?.cuesPending && now-session.requested>this.fetchTimeout) session.controller.abort();
      let shape='X';
      if(session && !audio.paused && !audio.ended) {
        if(session.cues) {
          this._paintCues(audio.currentTime,session.cues);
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
      const speaking=Boolean(session && !audio.paused && !audio.ended);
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
      if(this.gestures && (this.spriteGuide || !this.motion.matches)) {
        try {
          this.gestures.draw(this.facePaint,this.element.dataset.eyes,audio.currentTime,audio.duration,speaking,dt);
        } catch {
          this.gestures.dispose();
          this.gestures=null;
        }
      } else this.bob.classList.remove('has-guide-gestures');
      this.lastFrame=now; this.raf=requestAnimationFrame(this._tick);
    }
    destroy() {
      this.stop(); this.destroyed=true; cancelAnimationFrame(this.raf);
      this.audio.removeEventListener('pause',this._pause);
      this.audio.removeAttribute('src');this.audio.load();
      this.source?.disconnect();this.analyser?.disconnect();this.context?.close().catch(()=>{});
      this.gestures?.dispose();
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
