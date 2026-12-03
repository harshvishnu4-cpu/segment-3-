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
.narrator-gesture-canvas { display:none; position:absolute; inset:0; width:100%; height:100%; object-fit:contain; pointer-events:none; }
.has-guide-gestures > .narrator-gesture-canvas { display:block; }
.has-guide-gestures > :not(.narrator-gesture-canvas) { opacity:0 !important; }
.narrator-breathe--fixed { animation:none; }
@keyframes narrator-breath { 0%,100% {transform:scaleY(1)} 50% {transform:scaleY(1.01)} }
@media (prefers-reduced-motion:reduce) { .narrator-breathe {animation:none} .narrator-bob {transform:none!important} }
`;

  // The joints are registered to the illustrated guide's square body.png.
  // Warp one composite so lit edges, mouth poses and eyelids move together.
  function guideGestures(host, body, eyes, mouths) {
    // Browsers isolate local files from WebGL texture uploads. Keep the
    // existing layered lip sync when opened directly from a file or without GL.
    if (location.protocol==='file:') return null;
    const canvas=document.createElement('canvas');
    canvas.className='narrator-gesture-canvas';
    canvas.width=canvas.height=768;
    canvas.setAttribute('aria-hidden','true');
    const gl=canvas.getContext('webgl',{alpha:true,antialias:false,premultipliedAlpha:true});
    if(!gl) return null;
    const textureFrame=document.createElement('canvas');
    textureFrame.width=textureFrame.height=canvas.width;
    const ctx=textureFrame.getContext('2d');
    const vertex=`
      attribute vec2 point;
      varying vec2 uv;
      void main() {
        gl_Position=vec4(point,0.,1.);
        uv=vec2((point.x+1.)*.5,(1.-point.y)*.5);
      }`;
    const fragment=`
      precision mediump float;
      varying vec2 uv;
      uniform sampler2D art;
      uniform vec3 angle;
      vec2 turned(vec2 p, vec2 joint, float a) {
        vec2 q=p-joint;
        float c=cos(a),s=sin(a);
        return joint+vec2(c*q.x-s*q.y,s*q.x+c*q.y);
      }
      void main() {
        vec2 p=uv;
        float head=(1.-smoothstep(.38,.49,p.y))*(1.-smoothstep(.16,.27,abs(p.x-.55)));
        float raised=(1.-smoothstep(.23,.32,p.x))*smoothstep(.39,.47,p.y)
          *(1.-smoothstep(.70,.81,p.y));
        float resting=smoothstep(.46,.52,p.x)*(1.-smoothstep(.76,.87,p.x))
          *smoothstep(.78,.83,p.y)*(1.-smoothstep(.92,.97,p.y));
        p+=head*(turned(uv,vec2(.56,.37),-angle.x)-uv);
        p+=raised*(turned(uv,vec2(.24,.74),-angle.y)-uv);
        p+=resting*(turned(uv,vec2(.84,.86),-angle.z)-uv);
        if(any(lessThan(p,vec2(0.))) || any(greaterThan(p,vec2(1.)))) {
          gl_FragColor=vec4(0.);
        } else {
          gl_FragColor=texture2D(art,p);
        }
      }`;
    function compile(type,source) {
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);
      gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    const shaders=[compile(gl.VERTEX_SHADER,vertex),compile(gl.FRAGMENT_SHADER,fragment)];
    for(const shader of shaders) gl.attachShader(program,shader);
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program));
    for(const shader of shaders) gl.deleteShader(shader);
    gl.useProgram(program);
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const point=gl.getAttribLocation(program,'point');
    gl.enableVertexAttribArray(point);
    gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    const texture=gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    const angle=gl.getUniformLocation(program,'angle');
    const size=canvas.width;
    const lipFrame=document.createElement('canvas');
    lipFrame.width=lipFrame.height=size;
    const lips=lipFrame.getContext('2d');
    let lastFace, lastPose;
    const pose=[0,0,0];
    let valid=true;
    canvas.addEventListener('webglcontextlost',()=>{
      valid=false;
      canvas.remove();
      host.classList.remove('has-guide-gestures');
    });
    host.append(canvas);
    function draw(face,eye,time,duration,speaking,dt) {
      if(!valid || !host.isConnected || !host.getClientRects().length) return;
      const faceKey=`${eye}:${face.shape}:${face.from}:${face.mix.toFixed(3)}`;
      const upload=lastFace!==faceKey;
      if(upload) {
        ctx.clearRect(0,0,size,size);
        ctx.drawImage(body,0,0,size,size);
        ctx.drawImage(eyes[eye],0,0,size,size);
        if(face.from!==face.shape && face.mix<1) {
          lips.clearRect(0,0,size,size);
          lips.globalAlpha=1-face.mix;
          lips.drawImage(mouths[face.from],0,0,size,size);
          lips.globalCompositeOperation='lighter';
          lips.globalAlpha=face.mix;
          lips.drawImage(mouths[face.shape],0,0,size,size);
          lips.globalAlpha=1;
          lips.globalCompositeOperation='source-over';
          ctx.drawImage(lipFrame,0,0);
        } else ctx.drawImage(mouths[face.shape],0,0,size,size);
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,textureFrame);
        lastFace=faceKey;
      }
      // Alternate open-palm emphases and small nods, anchored to audio time.
      // Ease into a gesture and settle back as the line ends or is paused.
      const entrance=speaking ? ease(Math.min(1,time/.32)) : 0;
      const exit=Number.isFinite(duration) ? ease(Math.max(0,Math.min(1,(duration-time)/.32))) : 1;
      const energy=entrance*exit;
      const cycle=Math.floor(time/1.65);
      const along=(time/1.65)%1;
      const pulse=Math.sin(Math.PI*along)**2;
      const target=[
        energy*(Math.sin(time*2.35)*3.1 + Math.sin(time*4.1)*.85),
        energy*(1.2 + pulse*[12,5,9,4][cycle%4]),
        energy*pulse*[2.1,4.4,2.8,3.5][cycle%4],
      ];
      const step=1-Math.exp(-dt/95);
      for(let i=0;i<pose.length;i++) {
        pose[i]+=(target[i]-pose[i])*step;
        if(Math.abs(pose[i])<.01) pose[i]=0;
      }
      const key=pose.map(value=>value.toFixed(2)).join(',');
      if(upload || key!==lastPose) {
        gl.uniform3fv(angle,pose.map(value=>value*Math.PI/180));
        gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
        lastPose=key;
      }
      host.classList.add('has-guide-gestures');
      canvas.dataset.pose=key;
    }
    return {
      draw,
      dispose() {
        valid=false;
        canvas.remove();
        host.classList.remove('has-guide-gestures');
        gl.deleteTexture(texture);
        gl.deleteProgram(program);
        gl.deleteBuffer(buffer);
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      },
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
      this.facePaint={shape:'X',from:'X',mix:1};
      this.ready=Promise.all(loads).then(async(images)=>{
        await Promise.all(images.map(img=>img.decode ? img.decode() : Promise.resolve()));
        if (images.some(img=>img.naturalWidth!==body.naturalWidth || img.naturalHeight!==body.naturalHeight)) throw new Error('Narrator layers must have the same canvas size.');
        this.element.style.aspectRatio=`${body.naturalWidth}/${body.naturalHeight}`;
        // The gesture joints fit the guide's own artwork. Another page showing the
        // same artwork from a different folder asks for them with { gestures:true }.
        if(!this.destroyed && !fixedLayers && (gestures ?? base==='./assets/narrator/') && !this.motion.matches) {
          try { this.gestures=guideGestures(this.bob,body,this.eyes,this.mouths); }
          catch { /* The existing layers remain the fallback. */ }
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
      if(this.gestures && !this.motion.matches) {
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
