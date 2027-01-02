'use strict';
const $=s=>document.querySelector(s),canvas=$('canvas'),screenCtx=canvas.getContext('2d',{alpha:false});
const years=[-5000,1100,1526];
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const seek=$('#seek'), hour=$('#hour'), library=$('#library');
let sceneStart=0,index=-1, chapter, elapsed=0, speed=1;
const duration=13;
const url=new URLSearchParams(location.search),quality=/^[012]$/.test(url.get('quality'))?url.get('quality'):0;
let era;
const mirror=surface(1,1);
let camera=1800,target=1800,time=0,paused=!matchMedia('(prefers-reduced-motion: no-preference)').matches;
let drifting=false,drag=null,span,scale,topY,bottom,light,night,toastTimer;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const mix=(a,b,t)=>a+(b-a)*t;
function toast(msg){
 clearTimeout(toastTimer);$('[role=status]').textContent=msg;
 toastTimer=setTimeout(()=>$('[role=status]').textContent='',2600)
}
function progress(){
 seek.value=index+elapsed/duration;
 seek.style.setProperty('--progress',(100*seek.value/chapters.length)+'%');
 seek.setAttribute('aria-valuetext',dateOf(chapter)+' · '+chapter.title);
}
function story(){
 $('#folio').textContent=dateOf(chapter)+'   /   Imagined view';
 $('h1').textContent=chapter.title;$('article p').textContent=chapter.caption;
 $('#list b').textContent=(index+1)+' / '+chapters.length;
 $('#enter').hidden=era<0;
 progress()
}
function updateClock(){
 const h=+hour.value,m=Math.round(h*60);
 $('output').value=String(floor(m/60)).padStart(2,'0')+':'+String(m%60).padStart(2,'0');
 if(era>=0)$('#enter').href='../walk'+(era===2?'1526':'15')+'.html?'+new URLSearchParams({year:years[era],quality,clock:h});
}
function clock(){
 updateClock();
 epochs.get(index).hour=+hour.value;
 render()
}
function choose(i,at=0,mode='jump'){
 const moving=mode==='tour',pan=mode==='pan'&&!reduced&&!paused&&i!==index;
 if(pan){
  const sign=i>index?1:-1,dist=stride()-sign*(camera-1800);
  glide={from:index,x:camera,progress:0,sign,dist,sky:routeX()+skyOffset}
 }else glide=null;
 joined=drifting&&!reduced;
 if(!moving){skyOffset=0;catchup=0}
 if(i!==index){
  index=i;chapter=chapters[i];era=years.indexOf(chapter.year);
  if(!moving||!epochs.has(i))epochs.set(i,{start:time,hour:chapter.hour});
  hour.value=chapter.hour;
  clean();artAt(i)
 }
 elapsed=at;
 camera=target=drifting?tourCamera():1800;
 story();
 epochs.get(i).hour=+hour.value;
 if(!moving)clock();
 else updateClock();
 prepare(i+1)
}
function resize(){
 const w=canvas.clientWidth,h=canvas.clientHeight;
 const ratio=Math.min(2,devicePixelRatio,2100/w,1350/h);
 canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio);
 span=clamp(900*w/h,540,1790);scale=canvas.width/span;
 const height=canvas.height/scale;
 topY=530-height*.59;bottom=topY+height;
 overlay.width=canvas.width;overlay.height=canvas.height;
 mirror.width=canvas.width;mirror.height=Math.ceil(348*scale);render()
}
function palette(day,dusk,dark){
 const rgb=day.map((v,i)=>Math.round(mix(mix(dusk[i],v,light),dark[i],night)));
 return 'rgb('+rgb.join(',')+')'
}
function sky(){
 const x=sunX,y=sunY;
 rect(gradient(topY,520-topY,palette([69,148,161],[124,87,105],[10,20,47]),palette([154,203,194],[243,139,91],[35,57,92]),palette([255,228,161],[255,208,122],[104,99,121])),0,topY,span,bottom-topY);
 seed=948;
 ctx.globalAlpha=night;
 for(let i=0;i<125;i++)oval('#fffad8',random()*span,between(topY,400),between(.4,1.7));
 ctx.globalAlpha=1;
 glow(x,y,248,'#ffdf8566','#ffab5900');
 oval(palette([255,241,176],[255,241,176],[255,253,226]),x,y,67-night*32);
 for(let i=0;i<32;i++){
  const u=((random()*2450+time*(2+i%4)-skyPosition*.1+24500+2450)%2450)-310;
  const v=between(138,390),w=between(35,275);
  path(night>.6?'#b1bad017':'#fff2bd36',u-w,v,u-w*.1,v-3,u+w*.05,v-7,u+w*.5,v-4,u+w,v+1,u,v+2)
 }
 return x
}
function birds(){
 for(let i=0;i<13;i++){
  const x=((time*32+1190+i*43-skyPosition*.3)%2550+2550)%2550-210;
  const y=262+sin(i*9)*35+18*sin(time*.64+i)+i*3;
  local(x,y,.55+(i%4)*.2,()=>{
   let w=sin(time*4+i*7)*7;
   line(ink,1.9,-12,w,-5,w*.7,0,2,6,w*.7,13,w);oval(ink,0,1,3,1.6)
  })
 }
}
function person(x,y,s,phase,shirt,walking=true,year=drawYear){
 local(x,y,s,()=>{
  let stride=walking?sin(time*4+phase)*5:1,bob=walking?abs(stride)*.3:0;
  oval('#57323666',0,0,10,2);
  for(let k of [-1,1])line('#422d2c',3,k*2,-11,k*2+k*stride,0);
  ctx.translate(0,-bob);
  oval('#472a25',0,-28,3.7,4.4);
  if(year>=1100&&year<1931)oval('#f2c887',-.6,-31,4.8,2.3);
  path(shirt,-4,-24,4,-24,6,-8,-5,-8);line('#482f2d',2,-2,-21,stride-3,-14,stride,-10);
  line('#ffdda0',1.1,-4,-16,4,-16)
 })
}
function boat(x,y,s,era){
 local(x,y+sin(time*2)*1.5,s,()=>{
  for(let j=0;j<5;j++)rect('#ffeca255',-110+j*16,6+j*4,180-j*18,1.6);
  person(-43,-5,1.48,0,'#d27845',false);
  const dx=sin(time*1.8)*26;
  line(ink,4,-54,-34,-37,-23,-10+dx,16);
  line(ink,7,-18+dx*.74,6,-10+dx,16);
  if(era){
   for(let i=0;i<3;i++)person(i*19,-4,1,i,'#dba258',false);
   rect(ink,-16,-46,3,39);rect(ink,54,-46,3,39);
   path('#904331',-24,-41,-12,-53,45,-53,64,-41);
   path('#efae59',-24,-41,-12,-53,22,-53,12,-41)
  }
  path(ink,-89,-25,-63,-13,63,-13,93,-27,69,-3,42,3,-52,3,-75,-6);
  line('#af552d',2,-78,-16,-62,-10,62,-10,84,-19)
 })
}
function fire(x,y){
 for(let j=0;j<8;j++){
  const f=(j/8+time*.16)%1;
  oval('rgba(255,238,199,'+(.15*(1-f))+')',x+55*f*f+sin(f*11)*5,y-f*107,5+f*12,13+f*10)
 }
 glow(x,y,50,'#ff993aaa','#ff872000');
 for(let j=0;j<6;j++){
  const f=(time*1.7+j*.19)%1;
  oval(j%2?'#ff8023':'#fff193',x+sin(j*3+f*5)*4,y-f*15,5-4*f,8-6*f)
 }
}
function activity(era){
 if(era===1){
  line(ink,3,1800,315,1800,235);
  for(let i=0;i<84;i++){
   const y=240+sin(i*.09-time*4)*i*.075;
   rect(i%27<3?'#ffc254':'#d6561b',1800+i,y,1.3,(84-i)*.39)
  }
 }
 for(let p of [920,1800,2680]){
  const count=era?13:5;
  for(let j=0;j<count;j++){
   const f=((time*(8+j%4)+j*97)%600)/600;
   const x=p+300-abs(f-.5)*1200;
   person(x,594+j%3*15, .72+(j%3)*.12,j,['#ae3727','#e1b860',ink,'#f0ce98'][j%4])
  }
  if(!era||p===920)fire(p+123,600);
  
  if(night>0)for(let j=-4;j<=4;j++){
   const x=p+j*47;ctx.globalAlpha=night;
   glow(x,617,18,'#ffad44','#ff781100');oval('#ffe995',x,616,2.3);ctx.globalAlpha=1
  }
 }
}
function water(sun){
 // Mirror the rendered strip in bands before painting any boats or foreground.
 const sy=643;
 const strip=mirror.getContext('2d');
 strip.drawImage(ctx.canvas,0,(sy-topY)*scale-mirror.height,canvas.width,mirror.height,0,0,mirror.width,mirror.height);
 const tint=gradient(sy,bottom-sy,palette([94,157,149],[193,118,78],[37,59,85]),palette([26,79,84],[35,68,72],[10,27,44]));
 rect(tint,0,sy,span,bottom-sy);
 ctx.save();ctx.globalAlpha=.52;
 for(let i=0;i<Math.min(340,bottom-sy);i+=3){
  const source=mirror.height-(i+3)*scale;
  if(source<0)break;
  const dx=sin(i*35+time*2.4)*(2+i*.046);
  ctx.drawImage(mirror,0,source,canvas.width,3*scale,dx,sy+i,span,3.4)
 }
 ctx.restore();seed=18;
 for(let i=0;i<640;i++){
  const y=between(sy,bottom),x=between(0,span)+sin(time+i)*5;
  rect(i%2?'#10292e48':'#ffdfa23d',x,y,between(2,48),between(.5,2.2));
  if(i<270){
   const dx=(random()+random()-1)*(70+(y-sy)*.3);
   rect(night>.6?'#c5edff68':'#ffed9c9e',sun+dx+sin(time*2+i)*9,y,between(2,29),between(.7,3))
  }
 }
}
let drawYear;
function paintScene(layers,chapter,era,camera){
 drawYear=chapter.year;
 const sun=sky();
 const start=camera-span/2;
 ctx.globalAlpha=.49;
 ctx.drawImage(layers.hills,span/2-1800-(camera-1800)*.52,0);ctx.globalAlpha=1;
 if(!solemn(chapter.id))birds();ctx.drawImage(layers.bank,-start,0);
 if(night){
  rect('rgba(5,22,48,'+night*.69+')',0,topY,span,643-topY);
  ctx.globalAlpha=night*.49;
  const moonY=mix(342,Math.max(topY+95,100),light)-night*108;
  oval('#fffde2',sun,moonY,67-night*32);ctx.globalAlpha=1
 }
 ctx.save();ctx.translate(-start,0);if(era>=0)activity(era);else streetLife(chapter);ctx.restore();
 if(hasWater(chapter.id)){
 water(sun);
 if(!['lotus','garden','tank'].includes(chapter.id))for(let x of [736,1590,2468,3300]){
  const drift=time*14;
  const u=((x+drift+350)%3600)-350-start;
  if(u>-130&&u<span+130)boat(u,700+24*sin(x),1.06,era)
 }
 }else street(chapter,start);
 ctx.drawImage(layers.near,span/2-2400-(camera-1800)*1.38,bottom-480);
}
