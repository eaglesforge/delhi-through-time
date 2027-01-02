'use strict';
// A folded landscape. All distances are illustration units, independent of the atlas.
const {sin,cos,PI,floor,abs}=Math, tau=2*PI;
let ctx, seed;
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
const between=(a,b)=>a+(b-a)*random();
const pick=a=>a[floor(random()*a.length)];
function surface(w,h){
 if(typeof document==='undefined')return new OffscreenCanvas(w,h);
 const c=document.createElement('canvas');c.width=w;c.height=h;return c;
}
function rect(color,x,y,w,h){ctx.fillStyle=color;ctx.fillRect(x,y,w,h)}
function oval(color,x,y,w,h=w,angle=0){
 ctx.beginPath();ctx.ellipse(x,y,w,h,angle,0,tau);ctx.fillStyle=color;ctx.fill()
}
function path(color,...points){
 ctx.beginPath();ctx.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.fillStyle=color;ctx.fill()
}
function line(color,width,...points){
 ctx.beginPath();ctx.moveTo(points[0],points[1]);
 for(let i=2;i<points.length;i+=2)ctx.lineTo(points[i],points[i+1]);
 ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
}
function local(x,y,s,fn){
 ctx.save();ctx.translate(x,y);ctx.scale(s,s);fn();ctx.restore()
}
function gradient(y,h,...colors){
 const g=ctx.createLinearGradient(0,y,0,y+h);colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g
}
const ink='#162e32',rust='#aa5540',sand='#efaa65',ochre='#d98651',shadow='#673f3a';
function leaves(x,y,r,color){
 oval(color,x,y,r,r*.52);
 for(let i=0;i<16;i++){
  let a=between(0,tau),u=x+r*cos(a)*.89,v=y+r*sin(a)*.45;
  oval(color,u,v,r*between(.12,.3),r*between(.07,.19));
  for(let j=0;j<3;j++)oval(color,u+r*between(-.29,.29),v+r*between(-.23,.23),r*.044,r*.024,between(-1,1))
 }
}
// Reuse small tree stamps. The seeded layout stays identical on a return visit.
const trees=new Map();
function tree(x,y,h,dark,mid,light){
 const variant=floor(random()*4),key=dark+mid+variant;
 if(!trees.has(key)){
  const parent=ctx,prev=seed;
  const stamp=surface(352,256);
  seed=328+variant*311;ctx=stamp.getContext('2d',{willReadFrequently:true});
  paintTree(176,255,200,dark,mid,light);
  ctx=parent;seed=prev;trees.set(key,stamp)
 }
 ctx.drawImage(trees.get(key),x-h*.88,y-h*1.275,h*1.76,h*1.28)
}
function paintTree(x,y,h,dark,mid,light){
 local(x,y,h/100,()=>{
  const bend=between(-10,10);
  path(dark,-6,0,bend-3,-42,bend,-84,bend+4,-40,6,0);
  for(let i=0;i<10;i++){
   const u=between(-52,52),v=between(-98,-64)+abs(u)*.33,r=between(15,33);
   line(dark,between(1,3),bend,-38,u*.64,v+17,u,v);
   leaves(u,v,r,dark);
   leaves(u-2,v-6,r*.88,mid);
   if(light)leaves(u-6,v-12,r*.63,light)
  }
 })
}
function arch(x,y,w,h,color){
 ctx.fillStyle=color;ctx.beginPath();ctx.moveTo(x-w/2,y);ctx.lineTo(x-w/2,y-h*.6);
 ctx.quadraticCurveTo(x-w/2,y-h*.85,x,y-h);ctx.quadraticCurveTo(x+w/2,y-h*.85,x+w/2,y-h*.6);
 ctx.lineTo(x+w/2,y);ctx.fill()
}
function parapet(x,y,w){
 rect(rust,x,y,w,7);rect(sand,x,y,w,2);
 for(let i=x;i<x+w-5;i+=11){
  rect(ochre,i,y-7,7,8);path(sand,i,y-7,i+3.5,y-10,i+7,y-7);
  rect(shadow,i+5,y-7,2,8)
 }
}
function brick(x,y,w,h){
 rect(ochre,x,y,w,h);rect('#8e4839',x+w*.67,y,w*.33,h);
 for(let i=0;i<w*h/42;i++)rect(pick(['#ffde992e','#41162522']),between(x,x+w-6),between(y,y+h),between(2,7),between(1,3));
 rect(shadow,x,y+6,w,3);parapet(x-2,y,w+4)
}
function turret(x,y,h){
 brick(x-21,y-h,42,h);
 for(let i=-13;i<=13;i+=11)rect(shadow,x+i,y-h+22,3,12);
 rect(shadow,x-21,y-14,42,3)
}
function fort(x,y,s){
 local(x,y,s,()=>{
  brick(-270,-69,540,69);
  for(let i=-244;i<=244;i+=122)turret(i,0,102);
  brick(-65,-128,130,128);
  rect(shadow,-37,-96,74,96);rect(ochre,-32,-92,64,92);
  path(ink,-26,0,-26,-62,-14,-76,14,-76,26,-62,26,0);
  for(let j=-1;j<=1;j+=2){
   turret(j*74,0,143);rect(sand,j*74-24,-149,48,6);
   path(shadow,j*74-30,-150,j*74,-173,j*74+30,-150)
  }
  for(let i=-3;i<=3;i++)rect(shadow,i*12-3,-114,6,10);
  rect(shadow,-48,-144,96,5);
  for(let i=-3;i<=3;i++)rect(sand,i*13-2,-171,4,27);
  path('#713a32',-58,-171,-29,-191,29,-191,58,-171);rect(sand,-58,-173,116,3);
  for(let i=-2;i<=2;i++)oval(ochre,i*13,-193,3,5)
 })
}
function dome(x,y,s){
 local(x,y,s,()=>{
  rect(shadow,-116,-12,232,12);rect(sand,-120,-15,240,4);
  oval('#f4bb77',0,-122,65,62);
  oval('#b5674b',10,-120,56,61);
  oval('#d98958',-9,-128,40,54);
  rect(shadow,-71,-128,142,27);rect(sand,-74,-130,148,5);
  for(let i=-63;i<70;i+=12)arch(i,-106,7,14,ochre);
  line(shadow,3,0,-183,0,-212);oval(shadow,0,-190,9,5);oval(shadow,0,-198,4);
  rect(ochre,-101,-100,202,86);rect(rust,36,-100,65,86);
  for(let i=-2;i<=2;i++){
   arch(i*39,-15,36,75,i>0?shadow:sand);arch(i*39,-15,30,70,i<0?shadow:ink);
   rect(shadow,i*39-18,-20,36,5)
  }
  rect(shadow,-113,-101,226,9);rect(sand,-116,-104,232,4);
  for(let a of [-88,88]){
   for(let b=-1;b<=1;b++)rect(shadow,a+b*11-2,-130,4,27);
   rect(sand,a-18,-134,36,5);oval(shadow,a,-134,14,13);
   rect(shadow,a-1,-154,2,9)
  }
 })
}
function spire(x,y,s){
 local(x,y,s,()=>{
  for(let i=0;i<17;i++){
   const w=48-i*i*.125;rect(i%2?rust:ochre,-w,-i*9-9,w*2,9);
   rect(shadow,w*.45,-i*9-9,w*.55,9);rect(sand,-w*.54,-i*9-9,6,7)
  }
  oval(shadow,0,-156,22,7);oval(ochre,0,-167,7,9);rect(shadow,-1,-186,2,23)
 })
}
function house(x,y,s,tent=false){
 local(x,y,s,()=>{
  if(!tent){
   rect(ochre,-32,-36,64,36);rect(shadow,6,-36,26,36);
   rect(ink,-20,-24,12,24);rect(ink,15,-23,9,9)
  }
  const base=tent?0:-34;
  path('#a75938',-44,base,-13,-60,14,-60,44,base);
  path(sand,-44,base,-13,-60,7,-60,-4,base);
  for(let i=0;i<52;i++){
   const r=random();line('#50251e55',1,-13+27*r,-60,-44+88*r,base+random()*3)
  }
  if(tent)path(ink,-14,0,1,-36,12,0);
  line(shadow,2,-25,-60,23,-60)
 })
}
function ridge(y,color,rough){
 const points=[0,660];
 let noise=0;
 for(let x=0;x<=3600;x+=4){
  noise=noise*.9+between(-rough,rough);
  points.push(x,y+noise+19*sin(x*.007+y)+14*sin(x*.015))
 }
 path(color,...points,3600,660)
}
function paintBanks(era){
 seed=671;
 const hills=surface(3600,660),bank=surface(3600,660),near=surface(4800,480);
 ctx=hills.getContext('2d',{willReadFrequently:true});
 ridge(393,'#bc7868',1.4);ridge(438,'#925c58',2.4);
 if(era){
  for(let i=0;i<155;i++)house(between(0,3600),between(464,513),between(.48,1.3));
  for(const x of [750,1230,2080,2460,3070]){
   if(era===1)spire(x,475,between(.5,1.3));else dome(x,483,between(.4,.82))
  }
 }
 ridge(484,'#58454a',5);
 for(let i=0;i<165;i++)leaves(between(0,3600),between(458,505),between(15,65),'#58454a');
 ctx=bank.getContext('2d',{willReadFrequently:true});
 ridge(530,'#344044',3);
 rect('#503c35',0,540,3600,41);
 for(let i=0;i<82;i++)tree(between(0,3600),between(533,570),between(45,120),'#24383b','#414c41','#605642');
 if(era===1){
  spire(2620,557,1.24);spire(2712,557,.84);spire(2763,557,.56);
  brick(2536,515,285,47);
  fort(1800,553,1.28)
 }else if(era===2){
  dome(1800,545,1.28);dome(1960,552,.68);
  brick(2400,466,505,86);
  for(let x=2400;x<=2900;x+=125)turret(x,554,114);
  for(let i=0;i<3;i++)brick(2580+i*16,410-i*39,148-i*32,39);
  rect(shadow,2649,240,11,85);oval(shadow,2654,240,5)
 }
 for(let i=0;i<100;i++){
  const x=between(0,3600);
  if(abs(x-1800)<175||abs(x-2680)<120||abs(x-920)<100)continue;
  if(era&&random()<.57)house(x,between(553,580),between(.55,1.25));
  else tree(x,between(551,590),between(45,147),ink,'#304638','#58603d')
 }
 for(const x of [540,1140,1450,2120,2300,3010]){
  tree(x,577,between(143,200),ink,'#233d36','#475437')
 }
 if(!era)tree(1960,562,226,ink,'#243d36','#505435');
 rect('#754637',0,553,3600,13);
 rect(gradient(567,76,'#be7746','#ffc475','#8f4c32'),0,565,3600,85);
 for(let i=0;i<2400;i++)rect(pick(['#60382b44','#ffe89c66']),between(0,3600),between(566,643),between(3,72),between(.5,3));
 for(const x of [920,1800,2680]){
  if(!era&&x===920){
   for(let i=0;i<72;i++){
    const u=x+between(-151,-40),h=between(45,97);
    line('#41432b',2,u,592,u+h*.18,592-h);oval('#63362c',u+h*.18,592-h,3,11,.18)
   }
   house(x+40,576,1.24,true)
  }else if(!era&&x===2680){
   house(x-72,575,1.38,true);
   for(const u of [x+7,x+91])line(ink,4,u,589,u,531);
   line(ink,4,x-2,538,x+99,538);
   for(let i=0;i<7;i++){
    const u=x+15+i*11;
    line(ink,1,u,538,u,552);oval('#603f31',u,559,3,10);path(ink,u,565,u-4,571,u+4,571)
   }
  }else if(!era||x===920){
   for(let j=0;j<4;j++)house(x-115+j*63,578+(j%2)*12,between(.9,1.38),!era)
  }else{
   for(let j=0;j<9;j++){
    const w=110+6*j;rect(shadow,x-w,566+j*8,w*2,8);rect(sand,x-w,566+j*8,w*2,3)
   }
  }
  if(era)for(let j=0;j<3;j++){
   const a=x-202+j*16,b=592-j%2*9;
   oval(shadow,a,b,9,9);oval(ochre,a-2,b-2,7,7);oval(shadow,a,b-9,6,2)
  }
 }
 for(let i=0;i<80;i++){
  const x=between(0,3600);if(Math.min(...[920,1800,2680].map(v=>abs(x-v)))<193)continue;
  leaves(x,between(547,566),between(15,39),ink)
 }
 for(let i=0;i<1900;i++){
  const x=between(0,3600),y=between(620,643);
  oval('#793e2d88',x,y,between(1,8),between(.5,2))
 }
 // Foreground foliage in its own faster-moving plane.
 ctx=near.getContext('2d',{willReadFrequently:true});
 for(const x of [575,1090,1780,3020,3730,4270]){
  tree(x,450,between(230,337),'#0f262a','#112d2b','#19332c')
 }
 for(let i=0;i<2100;i++){
  const x=between(0,4800),h=between(10,130)*(1+.8*sin(x*.018)),dx=between(-55,55);
  path('#0b2226',x-4,480,x+dx*.35,480-h*.57,x+dx,480-h,x+4,480);
  if(i%7===0)oval('#10292b',x+dx,480-h,3,14,dx*.01)
 }
 return {hills,bank,near}
}

function glow(x,y,r,center,edge){
 const g=ctx.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,center);g.addColorStop(1,edge);
 rect(g,x-r,y-r,2*r,2*r)
}
