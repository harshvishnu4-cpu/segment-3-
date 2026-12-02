// Packs generated facial art into registered full-canvas layers. No runtime dependencies.
import {chromium} from 'playwright-core';
import {readFileSync,writeFileSync,existsSync,copyFileSync} from 'node:fs';
const url=p=>'data:image/png;base64,'+readFileSync(p).toString('base64');
copyFileSync('assets-source/narrator/body.png','public/assets/narrator/body.png');
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try{
 const page=await browser.newPage();
 const result=await page.evaluate(async({bodyUrl,atlasUrl,closedUrl,halfUrl})=>{
  const load=src=>new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=reject;img.src=src});
  const [body,atlas,closed,half]=await Promise.all([bodyUrl,atlasUrl,closedUrl,halfUrl].map(load));
  const W=body.width,H=body.height,out={};
  const canvas=document.createElement('canvas');canvas.width=W;canvas.height=H;const c=canvas.getContext('2d');
  const save=name=>{out[name]=canvas.toDataURL('image/png').split(',')[1];c.clearRect(0,0,W,H)};
  const src=document.createElement('canvas');src.width=atlas.width;src.height=atlas.height;const sc=src.getContext('2d');sc.drawImage(atlas,0,0);
  const cell=atlas.width/3;const shapes=['A','B','C','D','E','F','G','H','X'];
  const sizes=[[108,30],[108,37],[109,51],[103,68],[77,56],[64,41],[105,33],[107,52],[108,29]];
  const bounds=[];
  const MOUTH_CX=716,MOUTH_TOP=411,MOUTH_TILT=-7;
  for(let i=0;i<9;i++){
   const x=(i%3)*cell,y=Math.floor(i/3)*cell;const pixels=sc.getImageData(x,y,cell,cell).data;
   // Ignore tiny isolated alpha specks; crop around rows/columns containing real ink.
   let x0=cell,y0=cell,x1=0,y1=0;
   for(let yy=0;yy<cell;yy++){let count=0;for(let xx=0;xx<cell;xx++)if(pixels[(yy*cell+xx)*4+3]>100)count++;if(count>18){y0=Math.min(y0,yy);y1=yy;}}
   for(let xx=0;xx<cell;xx++){let count=0;for(let yy=0;yy<cell;yy++)if(pixels[(yy*cell+xx)*4+3]>100)count++;if(count>14){x0=Math.min(x0,xx);x1=xx;}}
   x0-=3;y0-=3;x1+=3;y1+=3;const [w,h]=sizes[i];
   // Keep the upper articulation anchored, with jaw opening downward.
   // Registration measured against the reference portrait: the mouth sits on the
   // nose-to-chin line (x = MOUTH_CX) and follows the head tilt (eye line is ~10deg;
   // the atlas art already carries ~3.5deg, so MOUTH_TILT adds the rest).
   const top=MOUTH_TOP+(['A','X'].includes(shapes[i])?8:shapes[i]==='F'?7:0);
   c.save();c.translate(MOUTH_CX,top);c.rotate(MOUTH_TILT*Math.PI/180);
   c.drawImage(atlas,x+x0,y+y0,x1-x0+1,y1-y0+1,-w/2,0,w,h);c.restore();
   bounds.push({shape:shapes[i],source:[x+x0,y+y0,x1-x0+1,y1-y0+1],dest:[MOUTH_CX-w/2,top,w,h],anchor:[MOUTH_CX,top],rotate:MOUTH_TILT});
   save('mouth_'+shapes[i]);
  }
  // Base already contains the open-eye art; an empty registered layer represents open.
  save('eyes_open');
  for(const [name,img] of [['closed',closed],['half',half]]){
   const layer=document.createElement('canvas');layer.width=W;layer.height=H;const l=layer.getContext('2d');
   l.drawImage(img,0,0,W,H);
   // Small feathered patches hide the original eye whites without changing the rest of the face.
   l.globalCompositeOperation='destination-in';
   const mask=document.createElement('canvas');mask.width=W;mask.height=H;const m=mask.getContext('2d');
   for(const [cx,cy,rx,ry] of [[610,320,65,48],[768,291,64,47]]){
    m.save();m.translate(cx,cy);m.scale(rx,ry);
    const grad=m.createRadialGradient(0,0,.83,0,0,1);grad.addColorStop(0,'white');grad.addColorStop(1,'transparent');
    m.fillStyle=grad;m.fillRect(-1,-1,2,2);m.restore();
   }
   l.drawImage(mask,0,0);c.drawImage(layer,0,0);save('eyes_'+name);
  }
  return {out,bounds,width:W,height:H};
 },{bodyUrl:url('public/assets/narrator/body.png'),atlasUrl:url('assets-source/narrator/mouth-atlas.png'),closedUrl:url('assets-source/narrator/blink-closed.png'),halfUrl:url(existsSync('assets-source/narrator/blink-half.png')?'assets-source/narrator/blink-half.png':'assets-source/narrator/blink-closed.png')});
 for(const [name,data]of Object.entries(result.out))writeFileSync(`public/assets/narrator/${name}.png`,Buffer.from(data,'base64'));
 writeFileSync('assets-source/narrator/registration.json',JSON.stringify({width:result.width,height:result.height,mouths:result.bounds},null,2));
 const tiles=['A','B','C','D','E','F','G','H','X'].map(shape=>({shape,eye:'open'})).concat(['open','half','closed'].map(eye=>({shape:'X',eye})));
 await page.setViewportSize({width:1020,height:1400});
 await page.setContent('<style>body{margin:0;display:grid;grid-template-columns:repeat(3,340px);background:#e8e4e2}section{width:338px;height:348px;border:1px solid white;position:relative;overflow:hidden}img{position:absolute;width:1254px;height:1254px;left:-520px;top:-190px}b{position:absolute;bottom:4px;left:12px;font:18px sans-serif}</style>'+tiles.map(t=>'<section><img src="'+url('public/assets/narrator/body.png')+'"><img src="'+url('public/assets/narrator/mouth_'+t.shape+'.png')+'"><img src="'+url('public/assets/narrator/eyes_'+t.eye+'.png')+'"><b>'+t.shape+' / '+t.eye+'</b></section>').join(''));
 await page.evaluate(()=>Promise.all([...document.images].map(i=>i.decode())));
 await page.screenshot({path:'assets-source/narrator/expression-review.png',fullPage:true});
 console.log('Packed illustrated eye and mouth layers.');
}finally{await browser.close()}
