'use strict';
// Elevations drawn around a local ground line. Caller supplies perspective scale.
const cream='#ffe2ac',stone='#a55840',red='#993d31',plum='#4c3336',slate='#354558';
function tower(x,y,s,tiers=3){
 local(x,y,s,()=>{
  for(let i=0;i<tiers;i++){
   const r=34-i*5,h=[143,87,69,48,42][i],a=i>=3?cream:rust;
   path(a,-r,0,r,0,r-6,-h,6-r,-h);
   for(let j=-4;j<=4;j++)line(j<0?sand:shadow,2.8,j*r/5,0,j*(r-6)/5,-h);
   for(let k of [12,h-16]){
    rect(plum,2-r,-k,2*r-4,6);rect(cream,2-r,-k,2*r-4,1)
   }
   ctx.translate(0,-h);
   path(shadow,-r+6,0,r-6,0,r+6,-9,-r-6,-9);
   rect(ochre,-r-7,-17,2*r+14,9);rect(cream,-r-7,-18,2*r+14,2)
  }
 })
}
function cupola(x,y,s,c=cream){
 local(x,y,s,()=>{
  for(let i=-1;i<=1;i++)rect(shadow,i*15-2,-32,4,32);
  rect(c,-25,-34,50,5);oval(c,0,-35,19,17);
  path(c,-14,-46,0,-61,14,-46);line(shadow,2,0,-55,0,-69);oval(ochre,0,-61,3)
 })
}
function onion(x,y,s){
 local(x,y,s,()=>{
  ctx.beginPath();ctx.moveTo(-58,0);ctx.bezierCurveTo(-99,-65,-20,-75,0,-104);
  ctx.bezierCurveTo(20,-75,99,-65,58,0);ctx.closePath();
  const g=ctx.createLinearGradient(-70,0,70,0);
  ['#eaa873','#fff6d4','#ffefca','#d19778','#995747'].forEach((c,i)=>g.addColorStop(i/4,c));
  ctx.fillStyle=g;ctx.fill();
  rect(red,-63,-4,126,5);line(plum,3,0,-101,0,-132);oval(ochre,0,-108,6);oval(sand,0,-119,4)
 })
}
function arcade(x,y,n,w,h,c=red){
 rect(c,x,y-h,n*w,h);rect(cream,x-4,y-h-5,n*w+8,5);
 for(let i=0;i<n;i++){
  let u=x+(i+.5)*w;
  arch(u,y,w*.8,h*.9,cream);arch(u,y,w*.66,h*.84,plum);
  rect(shadow,u-w*.4,y-h,w*.8,3)
 }
}
function tomb(mosque){
 for(let i of [-1,1]){
  if(mosque){
   tower(i*221,0,.78,4);cupola(i*221,-271,.8);
   onion(i*123,-106,.74)
  }else{
   rect(stone,i*139-49,-150,98,150);
   arcade(i*139-45,-72,2,45,70);cupola(i*138,-151,1.2)
  }
 }
 arcade(-210,0,10,42,92);
 rect(stone,-85,-184,170,110);onion(0,-184,mosque?.96:1.22);
 rect(red,-86,-177,172,177);rect(cream,-77,-169,154,169);
 rect(red,-71,-162,142,162);arch(0,0,127,152,cream);arch(0,0,115,145,shadow);
 arch(0,0,65,98,red);arch(0,0,53,86,plum);
 for(let i=0;i<4;i++)rect(i%2?cream:rust,-230-i*6,-13+i*4,460+i*12,4)
}
function redFort(){
 brick(-452,-78,904,78);
 for(let i of [-1,1]){
  turret(i*332,0,107);cupola(i*332,-117,.75,ochre);
  turret(i*113,0,193);cupola(i*113,-201,1.22,sand);
  rect(red,i*113-22,-180,44,180)
 }
 rect(red,-96,-155,192,155);
 arcade(-90,-115,7,25.7,46);
 for(let i=-3;i<=3;i++)cupola(i*26,-166,.54);
 for(let j=0;j<4;j++)arch(0,0,124-j*19,114-j*10,[ochre,stone,shadow,ink][j]);
 for(let i of [-1,1])for(let j=0;j<3;j++)arch(i*75,-j*34,19,26,plum)
}
function rampart(kind){
 const broken=kind==='ruins'||kind==='siege',high=kind==='bastion';
 for(let i=-4;i<=4;i++){
  const x=i*125,h=broken?between(24,90):high?144+cos(i)*36:105;
  rect(high?shadow:rust,x-64,-h,128,h);parapet(x-64,-h,128);
  path(high?'#7a5245':stone,x-56,0,x-33,-h-19,x+32,-h-19,x+56,0);
  path(plum,x+6,0,x+6,-h-17,x+32,-h-19,x+56,0);
  for(let k=0;k<65;k++)rect('#f8cf9440',x+between(-33,25),-random()*h,between(4,13),3);
  parapet(x-36,-h-19,72);for(let j=-1;j<2;j++)rect(ink,x+j*18,-h+5,4,14)
 }
 if(broken){
  for(let j=0;j<120;j++){
   local(between(-450,450),between(-27,5),1,()=>{ctx.rotate(random());rect(pick([plum,rust,shadow]),0,0,19,12)})
  }
  return
 }
 brick(-82,-162,164,162);
 for(let j=0;j<3;j++)arch(0,0,126-j*17,139-j*15,[sand,red,ink][j]);
 if(kind==='sher'){
  for(let i of [-1,1]){
   turret(i*100,0,179);cupola(i*100,-190,1.16);rect(cream,i*100-21,-126,42,8)
  }
  rect(cream,-82,-159,164,7);arcade(-52,-165,3,35,35)
 }
}
function sundial(){
 for(let i of [-1,1]){
  const x=i*203;
  oval(stone,x,-79,83,25);rect(ochre,x-83,-79,166,79);
  for(let k=-3;k<=3;k++)rect(plum,x+k*22-6,-77,12,65);
  oval(cream,x,-79,83,19);oval(plum,x,-79,76,14);
  rect(red,x-6,-151,12,80)
 }
 path(red,-212,0,74,-261,74,0);path(stone,74,-261,104,-245,104,0,74,0);
 for(let j=0;j<41;j++)rect(cream,-212+j*7,-j*6.38,16,3);
 for(let j=0;j<4;j++)arch(46-j*47,0,35,169-j*42,plum);
 cupola(78,-253,.62,red)
}
function palace(){
 for(let i of [-1,1]){
  rect(ochre,210*i-137,-103,274,103);
  arcade(210*i-131,0,11,24,59,shadow);
  for(let j=-5;j<=5;j++)rect(shadow,210*i+24*j-6,-95,12,24);
  rect(cream,210*i-140,-110,280,9);cupola(215*i,-111,1.3,ochre)
 }
 oval('#aa5338',0,-183,83,87);rect(shadow,-90,-196,180,60);
 for(let i=-8;i<=8;i++)rect(sand,i*10-2,-198,4,53);
 rect(cream,-98,-204,196,7);rect(ochre,-18,-272,36,9);rect(shadow,-2,-291,4,19);
 rect(stone,-130,-154,260,154);rect(cream,-139,-156,278,10);
 for(let i=-6;i<=6;i++){
  rect(plum,i*19-8,-117,16,87);rect(sand,i*19-8,-119,6,91)
 }
 for(let i=0;i<6;i++)rect(i%2?ochre:sand,-130-i*5,-31+i*5,260+i*10,6)
}
function petals(){
 for(let j of [0,1,-1,2,-2,3,-3]){
  ctx.save();ctx.translate(j*19,0);ctx.rotate(j*.39);
  const h=239-abs(j)*13;
  ctx.beginPath();ctx.moveTo(0,-h);ctx.quadraticCurveTo(-110,-81,-41,0);ctx.lineTo(41,0);ctx.quadraticCurveTo(110,-81,0,-h);
  ctx.fillStyle=gradient(-h,h,'#fff9de','#cad9d1','#71909b');ctx.fill();ctx.strokeStyle='#fff5d9';ctx.lineWidth=3;ctx.stroke();ctx.restore()
 }
 rect(cream,-226,-10,452,10);arcade(-158,0,9,35,35,slate)
}
function stadium(late){
 oval(slate,0,-73,309,80);
 for(let j=-12;j<=12;j++){
  const x=j*23,h=120-abs(j)*4;
  rect(j%2?slate:'#51717b',x-11,-h,22,h);
  if(late)line(cream,3,x-7,0,x+12,-h-47,x+34,0)
 }
 for(let x of [-280,-146,146,280]){
  line(slate,7,x,-65,x*1.08,-236);
  rect(ink,x*1.08-30,-260,60,31);
  for(let i=0;i<12;i++)oval('#fffad0',x*1.08-24+i%6*9,-252+floor(i/6)*13,4);
  glow(x*1.08,-245,89,'#fffac966','#fffac900')
 }
 oval(cream,0,-99,302,53);oval(slate,0,-110,277,34);
 rect(shadow,-307,-52,614,8)
}
function houseBlock(x,y,w,h,c,glass=false){
 const dx=w*.23;
 rect(c,x,y-h,w,h);rect('#182c415e',x+w-dx,y-h,dx,h);
 rect(slate,x+6,y-h-6,w*.27,6);
 for(let v=10;v<h;v+=glass?12:23){
  if(glass)rect('#b8e3de57',x,y-h+v,w,2);
  for(let u=5;u<w-9;u+=15){
   rect(pick([slate,plum,'#2b525c',sand]),x+u,y-h+v,9,glass?5:10)
  }
  if(!glass)rect(cream,x-3,y-h+v+12,w+6,3)
 }
}
function canopy(x,y,s,c){
 local(x,y,s,()=>{
  rect(plum,-48,-69,5,69);rect(plum,44,-69,5,69);
  path(c,-62,-59,-24,-95,24,-95,62,-59);
  for(let j=-5;j<=5;j++){
   const u=j*11;path(j%2?cream:c,u-6,-60,u*.45-3,-95,u*.45+3,-95,u+6,-60);
   oval(j%2?cream:c,u,-60,5.6,6)
  }
  rect(shadow,-46,-23,92,23);
  for(let j=-4;j<=4;j++)oval(j%2?'#cb5726':'#b6a646',j*9,-26,7)
 })
}
function durbarTent(x,y,s){
 local(x,y,s,()=>{
  rect(cream,-123,-102,246,102);
  for(let i=-4;i<=4;i++)arch(i*26,0,20,76,shadow);
  path('#f6cf95',-145,-102,-50,-139,0,-211,50,-139,145,-102);
  path(rust,0,-210,23,-135,73,-102,-5,-102);
  rect(red,-146,-105,292,8);line(plum,2,0,-240,0,-204);path(red,0,-240,38,-233,0,-225)
 })
}


function memorialArch(){
 // Flanking piers, stepped attic and the shallow bowl above the cornice.
 for(let side of [-1,1]){
  const x=side*88;
  rect(ochre,x-44,-235,88,235);
  rect('#f4c184',x-33,-207,58,191);
  for(let j=0;j<3;j++)rect(stone,x-47,-18+j*6,94,3);
  for(let j=0;j<24;j++)rect('#87483366',x-24,-183+j*6,41,1);
  rect(shadow,x+28,-198,12,193)
 }
 rect(ochre,-132,-268,264,100);
 ctx.beginPath();ctx.moveTo(-56,-116);ctx.arc(0,-116,56,Math.PI,2*Math.PI);
 ctx.lineWidth=25;ctx.strokeStyle=ochre;ctx.stroke();
 ctx.lineWidth=6;ctx.strokeStyle=stone;ctx.stroke();
 rect(shadow,-146,-271,292,11);rect(sand,-147,-275,294,6);
 rect(ochre,-90,-299,180,24);rect(sand,-98,-302,196,5);
 oval(stone,0,-305,44,7);
 ctx.font='bold 19px Georgia';ctx.textAlign='center';ctx.fillStyle=shadow;ctx.fillText('I N D I A',0,-222)
}
function cart(x,y,t){
 local(x,y,.95,()=>{
  oval('#361e194d',0,0,123,6);
  line(shadow,5,-40,-23,96,-36);
  for(let j=0;j<4;j++){
   const dx=sin(t*5+j*3)*8;
   line('#603f36',5,50+j*13,-28,50+j*13+dx,-13,50+j*13+dx*.6,0)
  }
  oval('#b97a49',69,-38,35,16);oval('#deb27e',83,-48,15,15);
  oval('#d7a26b',103,-46,16,10,.62);oval(ink,105,-49,2);
  line(shadow,3,100,-53,96,-62,100,-70);line(shadow,3,107,-52,115,-62,114,-68);
  line(shadow,2,37,-42,29,-32,33,-16);rect(red,85,-54,6,32);
  oval('#d1a667',-46,-47,36,21);rect(stone,-102,-42,108,18);
  for(let j=-94;j<5;j+=21)rect(shadow,j,-53,4,27);
  person(-5,-42,1.16,t,red,false);
  ctx.translate(-56,-20);ctx.rotate(t*2.1);oval(ink,0,0,21);oval('#c18950',0,0,17);
  for(let j=0;j<5;j++){ctx.rotate(PI/5);line(shadow,2,-17,0,17,0)}
 })
}
function flag(t){
 line(ink,3,1800,399,1800,249);
 for(let k=0;k<87;k++){
  const y=251+sin(k*.093-t*3)*k*.048;
  for(let j=0;j<3;j++)rect(['#ff922a','#fffce8','#178352'][j],1800+k,y+j*19,1.3,19.5)
 }
 const cy=279.5+sin(43*.093-t*3)*2.06;
 oval('#153378',1843,cy,8.8);oval(cream,1843,cy,7.6);
 for(let j=0;j<24;j++)line('#153378',.65,1843,cy,1843+cos(j*PI/12)*8,cy+sin(j*PI/12)*8)
}
function vigil(){
 for(let j=0;j<65;j++){
  const x=1280+(j*153)%1040,y=667+(j%4)*21,h=7+sin(time*5+j)*2;
  glow(x,y-8,38,'#ffb450ab','#ffb45000');
  rect('#f9cf92',x-3,y,6,12);oval('#fff8b4',x,y-5,2.5,h)
 }
}

