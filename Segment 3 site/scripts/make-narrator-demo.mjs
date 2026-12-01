// Creates original geometric stand-in art, not an extraction of the reference image.
import {chromium} from 'playwright-core';
import {writeFileSync} from 'node:fs';
const browser=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true});
try {
const page=await browser.newPage();
const layers=await page.evaluate(()=>{
 const out={};const canvas=document.createElement('canvas');canvas.width=600;canvas.height=760;const c=canvas.getContext('2d');
 const ellipse=(x,y,rx,ry,fill)=>{c.beginPath();c.ellipse(x,y,rx,ry,0,0,Math.PI*2);c.fillStyle=fill;c.fill()};
 const path=(d,fill,stroke)=>{const p=new Path2D(d);if(fill){c.fillStyle=fill;c.fill(p)}if(stroke){c.strokeStyle=stroke;c.lineWidth=4;c.lineCap='round';c.stroke(p)}};
 const save=name=>{out[name]=canvas.toDataURL('image/png').split(',')[1];c.clearRect(0,0,600,760)};
 const skin='#EBA56F',dark='#392C30';
 ellipse(300,274,151,206,dark);
 path('M 140 760 L 146 539 Q 150 460 242 447 L 358 447 Q 455 465 460 539 L 472 760 Z','#829476');
 path('M 244 447 L 300 468 L 359 447 L 351 760 L 247 760 Z','#FFF7E8');
 path('M 267 379 L 263 450 Q 300 495 338 450 L 332 379 Z',skin);
 path('M 243 449 L 221 510 L 253 534 L 224 554 L 262 700 L 272 484 Z','#B2BF98', '#617455');
 path('M 356 449 L 379 510 L 349 534 L 378 554 L 337 700 L 329 484 Z','#B2BF98', '#617455');
 ellipse(185,282,24,36,skin);ellipse(414,282,24,36,skin);
 ellipse(300,265,115,154,skin);
 path('M 185 265 Q 149 104 279 75 Q 433 48 422 264 Q 383 171 322 137 Q 278 207 185 265 Z',dark);
 path('M 193 211 Q 239 112 319 112',null,'#65504F');
 path('M 219 241 Q 240 226 260 238 M 337 237 Q 359 226 378 240',null,dark);
 path('M 300 267 L 289 303 Q 298 309 307 303',null,'#C47F56');
 ellipse(219,309,19,9,'#E89671');ellipse(379,309,19,9,'#E89671');
 ellipse(187,318,7,9,'#F7D783');ellipse(414,318,7,9,'#F7D783');
 path('M 161 515 Q 133 546 125 605 L 85 543 L 59 557 Q 95 698 156 678 Q 187 663 200 571 Z','#829476','#617455');
 path('M 85 549 Q 77 520 55 500 L 28 478 Q 18 479 26 490 L 46 509 L 13 491 Q 3 492 12 503 L 39 520 L 15 509 Q 4 513 18 524 L 60 558 Z',skin);
 path('M 414 520 Q 452 565 439 670 Q 423 698 363 695 L 352 661 L 397 648 L 390 560 Z','#829476','#617455');
 path('M 363 663 Q 334 642 297 647 L 265 663 Q 256 677 273 674 L 305 664 L 285 690 Q 283 704 298 696 L 321 679 L 362 695 Z',skin);
 ellipse(374,517,10,10,'#19787D');
 save('body');
 for(const type of ['open','half','closed']) {
  for(const x of [242,357]){
   if(type==='closed')path(`M ${x-22} 266 Q ${x} 279 ${x+22} 266`,null,dark);
   else {ellipse(x,268,23,type==='open'?18:8,'#FFFCF4');ellipse(x+2,269,11,type==='open'?15:7,dark);ellipse(x-1,264,3,3,'white');path(`M ${x-23} 264 Q ${x} ${type==='open'?238:255} ${x+23} 264`,null,dark);}
  }
  save('eyes_'+type);
 }
 for(const s of ['A','B','C','D','E','F','G','H','X']) {
  if(s==='X'||s==='A')path(`M 276 342 Q 300 ${s==='X'?356:345} 324 342`,null,'#9F4D48');
  else {
   const w={B:26,C:27,D:30,E:19,F:12,G:25,H:26}[s];const h={B:9,C:18,D:27,E:20,F:13,G:9,H:17}[s];
   ellipse(300,346,w,h,'#673236');
   if(['B','C','D','G','H'].includes(s))path(`M ${300-w+5} ${346-h+3} Q 300 ${346-h+7} ${300+w-5} ${346-h+3} L ${300+w-7} ${346-h+9} L ${300-w+7} ${346-h+9} Z`,'#FFF9E9');
   if(['C','D','H'].includes(s))ellipse(300,346+h-5,12,s==='H'?10:5,'#E7817D');
  }
  save('mouth_'+s);
 }
 return out;
});
for(const [name,data] of Object.entries(layers))writeFileSync(`public/assets/narrator/${name}.png`,Buffer.from(data,'base64'));
console.log(`Created ${Object.keys(layers).length} aligned demo layers.`);
}finally{await browser.close()}
