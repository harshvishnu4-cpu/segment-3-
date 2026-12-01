// One still image and audio. The browser draws each expression and gesture live.
(() => {
  const portrait = document.querySelector('#portrait');
  const canvas = document.querySelector('#rig');
  const voice = document.querySelector('#voice');
  const play = document.querySelector('#play');
  const seek = document.querySelector('#seek');
  const status = document.querySelector('#status');
  const time = document.querySelector('#time');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const cues = window.ananyaCues;
  const face = document.createElement('canvas');
  face.width = canvas.width;
  face.height = canvas.height;
  const paint = face.getContext('2d');
  const smooth = x => { const t=Math.max(0,Math.min(1,x)); return t*t*(3-2*t); };
  const mix = (a,b,t) => a+(b-a)*t;

  // Head tilt, left forearm and right forearm, sampled from the gesture beats.
  // Angles are deliberately small to keep the original illustration registered.
  const gestures = [
    [0, -3, -10, 9], [.48, -4, -4, 4], [1.16, 0, 16, -17],
    [1.72, 2, 13, -13], [2.16, 3, 5, -5], [2.78, 1, 13, -12],
    [3.38, -1, 17, -15], [4.02, -2, -9, -13], [4.58, -3, -12, -12],
    [5.16, 1, 12, -8], [5.7, 2, 10, -9], [6.32, -3, -11, 10],
    [7.04, 1, -5, 6], [7.62, 1, 7, -9], [8.18, -3, -9, 9],
    [8.75, -3, 5, -4], [9.35, 1, 11, -10], [9.98, 0, 0, 0],
  ];
  function poseAt(t) {
    const i=gestures.findIndex(row=>row[0]>t);
    if(i<1) return gestures[i===0 ? 0 : gestures.length-1].slice(1);
    const a=gestures[i-1], b=gestures[i], k=smooth((t-a[0])/(b[0]-a[0]));
    return a.slice(1).map((value,j)=>mix(value,b[j+1],k));
  }

  const visemes = {
    X:[18,0,0], A:[17,0,0], B:[19,4,1], C:[20,8,1], D:[18,13,1],
    E:[12,11,0], F:[9,6,0], G:[17,3,1], H:[17,9,1],
  };
  function mouthAt(t) {
    let i=cues.findIndex(cue=>t<cue.end);
    if(i<0 || t<cues[i].start) return visemes.X;
    const cue=cues[i], last=cues[i-1];
    const from=visemes[last?.value] || visemes.X, to=visemes[cue.value] || visemes.X;
    const k=smooth((t-cue.start)/Math.min(.065,(cue.end-cue.start)/2));
    return to.map((value,j)=>mix(from[j],value,k));
  }

  function path(d,color) { paint.fillStyle=color;paint.fill(new Path2D(d)); }
  function mouth([w,h,teeth]) {
    paint.save();
    paint.translate(487,191);
    paint.rotate(-.20);
    // Blend a skin patch over the smile baked into the reference still.
    paint.filter='blur(2px)';
    const skin=paint.createLinearGradient(-25,0,26,0);
    skin.addColorStop(0,'#ffb373');skin.addColorStop(1,'#ffb877');
    path('M-27 -8 Q-10 -17 21 -12 Q30 -8 28 7 Q18 21 2 23 Q-18 20 -27 6Z',skin);
    paint.filter='none';
    const floor=4+h;
    const lip=paint.createLinearGradient(0,-6,0,floor);
    lip.addColorStop(0,'#d3634d');lip.addColorStop(.5,'#ad4c3e');lip.addColorStop(1,'#e5735d');
    path(`M${-w} 0 Q-7 -6 0 -4 Q7 -7 ${w} 0 Q${w*.6} ${floor+1} 1 ${floor} Q${-w*.65} ${floor} ${-w} 0Z`,lip);
    if(h<.4) {
      paint.strokeStyle='#78352b';paint.lineWidth=1.2;
      paint.stroke(new Path2D(`M${-w+1} 0 Q0 3 ${w-1} 0`));
    } else {
      const aperture=new Path2D(`M${-w+1} 0 Q0 -2 ${w-1} 0 Q${w*.60} ${h} 1 ${h} Q${-w*.6} ${h} ${-w+1} 0Z`);
      paint.fillStyle='#4e211b';paint.fill(aperture);
      paint.save();paint.clip(aperture);
      if(h>5) path(`M-11 ${h+1} Q0 ${h-8} 12 ${h+1}Z`,'#ce6356');
      paint.globalAlpha=teeth;
      path(`M${-w} -2 L${w} -2 L${w} 1 Q0 6 ${-w} 1Z`,'#fff5e5');
      paint.restore();
    }
    paint.restore();
  }

  function blink(amount) {
    if(amount<=0) return;
    paint.save();
    paint.globalAlpha=amount;
    path('M421 139 Q436 121 456 132 L467 147 Q440 167 418 151Z','#f8ad71');
    path('M491 126 Q503 109 524 114 L536 126 Q524 148 491 143Z','#ffb472');
    paint.lineCap='round';paint.lineWidth=2.1;paint.strokeStyle='#684033';
    paint.stroke(new Path2D('M423 146 Q440 154 461 142 M493 135 Q511 139 531 121'));
    paint.restore();
  }

  const gl=canvas.getContext('webgl',{alpha:false,antialias:false});
  let renderImage;
  if (gl) {
    // Inverse texture warps for the head and forearms. Smooth masks pin the
    // neck and sleeve joins while keeping the hands and facial layers together.
    const vertex=`attribute vec2 point; varying vec2 uv;
      void main(){ gl_Position=vec4(point,0.,1.);uv=vec2((point.x+1.)*.5,(1.-point.y)*.5); }`;
    const fragment=`precision mediump float; varying vec2 uv;
      uniform sampler2D image; uniform vec3 angles;
      vec2 rotateAbout(vec2 p,vec2 pivot,float angle){
        vec2 q=p-pivot;float c=cos(angle),s=sin(angle);
        return pivot+vec2(c*q.x-s*q.y,s*q.x+c*q.y);
      }
      void main(){
        vec2 p=uv*vec2(960.,540.);
        float head=(1.-smoothstep(211.,274.,p.y))*(1.-smoothstep(105.,163.,abs(p.x-480.)));
        float left=(1.-smoothstep(312.,381.,p.x))*smoothstep(294.,356.,p.y)
          *smoothstep(120.,184.,p.x)*(1.-smoothstep(486.,540.,p.y));
        float right=smoothstep(602.,677.,p.x)*smoothstep(294.,357.,p.y)
          *(1.-smoothstep(785.,852.,p.x))*(1.-smoothstep(485.,540.,p.y));
        // Pin the teal backdrop's curved edge while the arms move inside it.
        float arcX=(p.x-480.)/433.;
        float arcY=550.-301.*sqrt(max(0.,1.-arcX*arcX));
        float insideBackdrop=smoothstep(9.,34.,p.y-arcY);
        vec2 samplePoint=p;
        samplePoint+=head*(rotateAbout(p,vec2(484.,230.),-angles.x)-p);
        samplePoint+=insideBackdrop*left*(rotateAbout(p,vec2(329.,462.),-angles.y)-p);
        samplePoint+=insideBackdrop*right*(rotateAbout(p,vec2(646.,462.),-angles.z)-p);
        gl_FragColor=texture2D(image,samplePoint/vec2(960.,540.));
      }`;
    function compile(type,source) {
      const shader=gl.createShader(type);gl.shaderSource(shader,source);gl.compileShader(shader);
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }
    const program=gl.createProgram();
    gl.attachShader(program,compile(gl.VERTEX_SHADER,vertex));
    gl.attachShader(program,compile(gl.FRAGMENT_SHADER,fragment));gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
    const point=gl.getAttribLocation(program,'point');gl.enableVertexAttribArray(point);gl.vertexAttribPointer(point,2,gl.FLOAT,false,0,0);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D,key,gl.CLAMP_TO_EDGE);
    for(const key of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D,key,gl.LINEAR);
    const angles=gl.getUniformLocation(program,'angles');
    renderImage=pose=>{
      gl.uniform3fv(angles,pose.map(degrees=>degrees*Math.PI/180));
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,face);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
    };
  } else {
    const flat=canvas.getContext('2d');
    renderImage=()=>flat.drawImage(face,0,0);
  }

  let nextBlink=performance.now()+2200, blinkStart=-Infinity;
  let visualPose=[0,0,0], previous=performance.now();
  function format(seconds) { return '0:'+String(Math.floor(seconds)).padStart(2,'0'); }
  function frame(now) {
    const t=voice.currentTime, playing=!voice.paused&&!voice.ended;
    if(now>=nextBlink){blinkStart=now;nextBlink=now+2450+Math.random()*2050;}
    const elapsed=now-blinkStart;
    const closed=elapsed<155 ? smooth(elapsed/45)*smooth((155-elapsed)/65) : 0;
    paint.drawImage(portrait,0,0);
    mouth(playing ? mouthAt(t) : visemes.X);
    blink(closed);
    const target=playing ? poseAt(t) : [0,0,0];
    const k=1-Math.exp(-Math.min(60,now-previous)/65);
    visualPose=reducedMotion.matches ? [0,0,0] : target.map((v,i)=>mix(visualPose[i],v,k));
    previous=now;
    renderImage(visualPose);
    canvas.dataset.motion=gl ? 'head-and-hands' : 'face-only';
    if (!seek.matches(':active')) seek.value=t;
    time.value=`${format(t)} / ${format(Math.ceil(voice.duration||10))}`;
    requestAnimationFrame(frame);
  }
  play.addEventListener('click',async()=>{
    if(!voice.paused){voice.pause();return;}
    if(voice.ended)voice.currentTime=0;
    try{await voice.play();}catch{status.textContent='Audio could not play. Try again.';}
  });
  voice.addEventListener('play',()=>{play.textContent='Pause';status.textContent='';});
  voice.addEventListener('pause',()=>{play.textContent='Play';});
  voice.addEventListener('ended',()=>{play.textContent='Replay';});
  voice.addEventListener('loadedmetadata',()=>{seek.max=voice.duration;});
  seek.addEventListener('input',()=>{voice.currentTime=Number(seek.value);});
  portrait.decode().then(()=>{
    canvas.hidden=false;portrait.style.opacity='0';
    play.disabled=false;seek.disabled=false;
    status.textContent=gl ? 'Press Play to hear Ananya.' : 'Head and hand motion requires WebGL. Audio and facial animation are available.';
    requestAnimationFrame(frame);
  }).catch(()=>{status.textContent='Could not load the character artwork.';});
})();
