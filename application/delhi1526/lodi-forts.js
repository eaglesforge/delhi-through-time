'use strict';
// Local additions to the 1526 layer. Only the outer outlines come from the
// study. Everything within them is a scenario, including the track network.
Lodi.buildForts=function({face,box,drum,chunk,H,solid,barrier,arch,dome,tree,range,near,house,onRoad}){
 const {sin,cos,abs,PI,hypot}=Math;
 const stone=0x907460,quartz=0x806958,cap=0xb39a7b,lime=0xd1b38d,red=0x97533e;
 const plot=(x,y,w,d)=>Lodi.plots.push([x,y,w,d]);
 function place(x,y,r,fn){
  const z=H(x,y);
  if(z)chunk(x,y,r,8300,()=>fn(z,near({x,y})))
 }
 // Terrain-following surfaces, sampled more often than the relief grid.
 const paths=[];
 function track(points,w){
  for(let i=1;i<points.length;i++){
   const [x,y]=points[i-1],[a,b]=points[i],d=hypot(a-x,b-y),n=Math.ceil(d/9);
   paths.push([x,y,a,b,w]);
   const p=(j,s)=>{
    const u=x+(a-x)*j/n-s*(b-y)*w/(2*d),v=y+(b-y)*j/n+s*(a-x)*w/(2*d);
    return [u,v,H(u,v)+.13]
   };
   place((x+a)/2,(y+b)/2,d/2+w,()=>{
    for(let j=0;j<n;j++)face(p(j,1),p(j,-1),p(j+1,-1),p(j+1,1),0xc4a16d,3)
   })
  }
 }
 // A run of rubble masonry follows the slope. Each end has its own crest.
 function wall(x,y,a,b,w,h,seed){
  const len=hypot(a-x,b-y),n=Math.ceil(len/9),dx=(a-x)/len,dy=(b-y)/len;
  function section(i){
   const u=x+(a-x)*i/n,v=y+(b-y)*i/n,z=H(u,v);
   const top=z+h*(.22+.78*rand(seed,i)),r=w/2;
   return [[u-r*dy,v+r*dx,z-1.6],[u+r*dy,v-r*dx,z-1.6],
    [u+.74*r*dy,v-.74*r*dx,top],[u-.74*r*dy,v+.74*r*dx,top]]
  }
  let p=section(0);
  face(...p,stone,1);
  for(let i=1;i<=n;i++){
   const q=section(i);
   for(let j=1;j<=3;j++)face(p[j],q[j],q[(j+1)%4],p[(j+1)%4],j===2?cap:stone,1);
   p=q
  }
  face(...p,stone,1);
  barrier((x+a)/2,(y+b)/2,len,w,Math.atan2(dy,dx))
 }
 function tower(x,y,r,h){
  const z=H(x,y);
  drum(x,y,z-2,r,h+2,quartz,1,12,r*.77);
  drum(x,y,z+h,r*.8,.47,cap,1,12);
  barrier(x,y,r*1.65,r*1.65)
 }
 // Roofless enclosures, internal partitions and one surviving return wall.
 function intersectsPath(x,y,r){
  return onRoad(x,y,r)||paths.some(([u,v,a,b,w])=>{
   const dx=a-u,dy=b-v,t=Math.max(0,Math.min(1,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy)));
   return hypot(x-u-dx*t,y-v-dy*t)<r+w*.5
  })
 }
 function court(x,y,w,d,a,h,id,full){
  const c=cos(a),s=sin(a);
  const pt=(u,v)=>[x+c*u-s*v,y+s*u+c*v];
  const run=(u,v,i,j,k)=>wall(...pt(u,v),...pt(i,j),1.45,h*k,++id);
  plot(x,y,2*(w*abs(c)+d*abs(s)),2*(d*abs(c)+w*abs(s)));
  const type=rand(id,61);
  run(-w,-d,-w,d,1);run(-w,d,w,d,.82);
  if(type>.31)run(w,d,w,-d,.58);
  else run(w,d,w,d*.35,.72);
  if(type>.18)run(-w,-d,-3,-d,.54);
  if(type>.44)run(3,-d,w,-d,.7);
  if(type>.65){
   run(-w,d-7,w,d-7,.6);
   for(let u=-w+8;u<w-4;u+=9)run(u,d-7,u,d,1.12)
  }else if(type>.31){
   run(-w+8,d,-w+8,-d*.48,.8);
   run(-w,d*.12,-w+8,d*.12,.9);
   if(full)tree(...pt(w*.45,-d*.45),H(...pt(w*.45,-d*.45)),id)
  }else{
   for(let u=-w+5;u<w;u+=6){
    const [X,Y]=pt(u,d-6);
    solid(X,Y,H(X,Y),1.25,1.25,1+h*rand(id,u),quartz)
   }
  }
  if(h>5)tower(...pt(-w,d),3.4,h);
  if(!full)return;
  for(let i=0;i<9;i++){
   const [u,v]=pt((rand(id,i)-.5)*w*1.9,-d+rand(i,id)*3);
   if(!Lodi.blocked(u,v))drum(u,v,H(u,v)-.16,.4+rand(i,id),.28+rand(id,i)*.48,stone,1,5,.26)
  }
 }
 function quarter(x,y,cols,rows,a,id,height){
  place(x,y,hypot(cols*34,rows*29),(z,full)=>{
   for(let i=0;i<cols;i++)for(let j=0;j<rows;j++){
    const k=id+i*37+j;
    const u=(i-cols/2+.5)*62+rand(k,3)*6,v=(j-rows/2+.5)*51+rand(k,7)*5;
    const X=x+cos(a)*u-sin(a)*v,Y=y+sin(a)*u+cos(a)*v;
    if(!H(X,Y)||Lodi.blocked(X,Y)||intersectsPath(X,Y,29))continue;
    if(rand(k,4)<.25){
     if(full||rand(k,12)>.4)tree(X,Y,H(X,Y),k);
     continue
    }
    const turn=rand(k,15),angle=a+(turn-.5)*.18+(turn<.33?PI:0);
    court(X,Y,11+rand(k,5)*14,10+rand(k,8)*9,angle,height*(.4+rand(k,2)*.75),k*12,full)
   }
  })
 }
 function grove(x,y,r,n,id){
  if(!$('trees').checked)return;
  place(x,y,r+9,(_,full)=>{
   for(let j=0;j<(full?n:Math.ceil(n*.35));j++){
    const t=2*PI*rand(id,j),d=r*Math.sqrt(rand(j,id));
    const u=x+cos(t)*d,v=y+sin(t)*d,z=H(u,v);
    if(z&&!Lodi.blocked(u,v)&&!intersectsPath(u,v,2))tree(u,v,z,id+j)
   }
  })
 }
 // Tughlaqabad and Adilabad. Keep the central passage and the herd route open.
 function citadel(x,y,w,d,h){
  place(x,y,w+d,(z,full)=>{
   for(const j of [-1,1]){
    wall(x+j*w,y-d,x+j*w,y+d,4,h,101+j);
    wall(x+j*w,y-d,x+j*5,y-d,4,h,90+j);
    for(const k of [-1,1])tower(x+j*w,y+k*d,8,h+2+j*k);
    tower(x+j*8,y-d,4.6,h+1);
    court(x+j*w*.64,y+2,w*.23,d*.66,0,h*.82,311+j,full)
   }
   wall(x-w,y+d,x+w,y+d,4,h,78);
   arch(x,y-d,z-.25,0,10,4,h+1,stone,quartz);
   box(x,y-5,z+.01,8,2*d+9,.065,0xc3a173,3);
   for(let i=-2;i<=2;i++)for(let j=0;j<3;j++){
    const r=rand(i,j+38);
    solid(x+i*5,y+6+j*5,z,1.35,1.35,i<0&&j>0?7:1+6*r,quartz)
   }
   box(x-7.5,y+13.5,z+7,6.5,6.5,.86,cap,1);
   plot(x,y+d,2*w,4);plot(x-w,y,4,2*d);plot(x+w,y,4,2*d)
  })
 }
 citadel(8227,-828.5,66,36,11);
 citadel(9330,-2200,57,39,8);
 track([[8227,-870],[8227,-974],[8150,-1140],[8135,-1414]],8);
 track([[9330,-2240],[9232,-2283],[9107,-2138]],6);
 track([[8227,-790],[8280,-607],[8500,-341],[8885,-44]],8);
 track([[8280,-607],[8600,-660],[8870,-590],[9400,-735]],6);
 // Siri's disused hall is suggested by column bases, piers and short lintels.
 place(3900,3000,120,(z,full)=>{
  const x=3900,y=3000;
  for(let j of [-1,1]){
   wall(x+j*73,y-60,x+j*73,y+59,3,6,45+j);
   wall(x+j*73,y-60,x+j*6,y-60,3,5,41+j);
   tower(x+j*73,y+59,5.6,8);
   if(full)tree(x+52*j,y-21,z,43+j)
  }
  wall(x-73,y+59,x+73,y+59,3,8,47);
  for(let i=-6;i<=6;i++)for(let j=0;j<6;j++){
   const u=x+i*6,v=y+j*6,r=rand(i+26,j),t=j===3&&i>=-4&&i<=0?8:.6+7*r*r;
   if(r<.2&&t<8)continue;
   solid(u,v,z,1.7,1.7,.55,cap);
   solid(u,v,z+.55,1,1,t,stone);
   if(t>5)box(u,v,z+.55+t,1.6,1.6,.52,quartz,1)
  }
  box(x-12,y+18,z+9.07,26,1.6,.9,stone,1);
  plot(x,y+15,74,32)
 });
 track([[3887,2357],[3823,2660],[3900,2940],[3900,2996]],7);
 track([[3115,3196],[3490,3025],[3900,2921],[4290,3030],[4570,2700]],6);
 track([[434,103],[560,205],[719,221],[815,205],[910,218],[1016,241]],5);
 track([[910,115],[910,218],[910,266],[939,278],[939,353],[872,391],[869,410]],5);
 track([[863,105],[863,212]],6);
 track([[559,205],[660,441],[560,644]],5);
 track([[660,441],[854,523],[1210,494],[1540,612],[1870,792],[2188,884]],6);
 // Subordinate cloisters and broken ranges around the reused Qutb court.
 place(863,255,180,(z,full)=>{
  wall(785,240,785,352,2,4.5,815);
  wall(785,352,837,352,2,5.2,806);
  wall(809,240,809,310,1.5,3.8,793);
  for(let i=0;i<4;i++)wall(785,240+i*20,809,240+i*20,1.5,3.8,807+i);
  range(838,298,z,12,true,full);
  range(972,306,z,14,true,full);
  for(const [x,y] of [[750,317],[825,372],[981,163],[815,170]])court(x,y,20,15,.04,4,x+y,full);
  for(const [x,y] of [[835,239],[820,274],[960,195],[774,267],[927,151],[958,359]])tree(x,y,z,x+y);
  for(const j of [-1,1])for(let i=0;i<5;i++){
   const x=863+j*12,y=132+i*12;
   if(i%2===0)tree(x,y,z,i+4*j);
   else house(x,y,z,8100+i+j*13,full,false)
  }
 });
 for(const q of [
  [552,382,2,4,-.29,120,6],[793,612,5,2,.24,220,4],[1110,363,3,3,-.12,350,5],
  [1114,104,2,2,.13,490,3],[1480,824,4,3,.26,540,4],[1860,439,5,3,-.32,660,4],
  [1992,1022,3,3,.46,811,4],[1060,1225,4,2,.07,930,3],[465,858,3,3,.57,1056,4],
  [3630,3165,6,4,.17,2100,6],[4160,3230,4,4,-.18,2410,6],[4265,2770,5,4,.28,2620,5],
  [3560,2770,4,3,-.21,2830,4],[3960,2590,3,3,.18,3090,3],[3900,3410,4,2,.12,3310,4],
  [8005,-916,4,4,-.28,3600,7],[8450,-883,4,3,-.17,4000,7],[8640,-464,5,4,.11,4250,6],
  [9050,-370,5,4,-.17,4500,5],[9120,-898,6,5,-.16,4900,6],[8680,-1192,5,3,-.25,5200,4],
  [8350,-1115,3,3,-.22,5550,5],[8290,-288,4,4,.17,5890,6],[9390,-1130,3,3,.06,6200,4],
  [9220,-2190,1,2,.19,6440,4],[9435,-2106,2,2,.21,6621,4],[9385,-2320,3,2,-.38,6710,4]
 ])quarter(...q);
 for(const [i,p] of [[605,524,61],[1080,540,87],[1260,227,52],[1655,448,113],[797,945,146],[3400,2990,94],[3940,3180,76],[4040,2750,81],[8080,-1170,88],[8770,-873,129],[8990,-612,78],[9250,-2080,45]].entries())grove(...p,14,7200+i);

 // Inhabited pockets around the Qutb precinct and beyond the former courts.
 function lane(x,y,m,n,id){
  place(x,y,hypot(m*9,n*9)+17,(_,full)=>{
   for(let j=0;j<n;j++)for(let i=0;i<m;i++){
    const k=id+j*m+i;
    const a=x+(i-(m-1)/2)*14+sin(j*1.6)*2,b=y+(j-(n-1)/2)*15+cos(i*.72)*3;
    const z=H(a,b);
    if(!z||Lodi.blocked(a,b)||intersectsPath(a,b,7))continue;
    if(rand(k,5)<.27){
     if(rand(k,1)<.35)tree(a,b,z,k);
     continue
    }
    house(a,b,z,k,full,false)
   }
  })
 }
 lane(656,306,4,5,8000);lane(955,449,9,4,8100);lane(1070,179,5,6,8200);
 lane(1645,713,7,4,8300);lane(3750,2850,5,4,8400);lane(4140,2990,6,3,8500);
 // Mubarakpur. A separate octagonal tomb with a shaded exterior arcade.
 place(4600,6060,90,(z,full)=>{
  const x=4600,y=6060;
  box(x,y,z+.015,83,75,.08,0xc8ab81,3);
  for(let j of [-1,1]){
   solid(x+42*j,y,z,1.6,78,2.9,stone);
   solid(x+23*j,y-38,z,38,1.6,2.9,stone);
   for(let k of [-1,1])tree(x+j*31,y+k*24,z,60+j+4*k)
  }
  solid(x,y+38,z,84,1.6,2.9,stone);
  arch(x,y-38,z,0,8,2,7.8,lime,red);
  for(let j=0;j<8;j++){
   const a=j*PI/4,u=cos(a),v=sin(a);
   for(const k of [-1,0,1]){
    const X=x+v*13+u*k*3.59,Y=y-u*13+v*k*3.59;
    if(full)arch(X,Y,z,a,3.6,1.3,6.9,stone,lime);
    else solid(X,Y,z,1,1,7,stone)
   }
   arch(x+v*8,y-u*8,z,a,6.64,1.6,8.5,stone,red);
   const A=x+v*13+u*5.38,B=y-u*13+v*5.38;
   drum(A,B,z,1.25,7,quartz,1,8,.74);
   if(full){
    drum(A,B,z+6.84,1.63,.8,cap,1,8);
    for(const sign of [-1,1])for(const k of [-1,1])box(A+sign*.72,B+k*.72,z+7.61,.33,.33,1.86,stone,1);
    drum(A,B,z+9.31,1.52,.19,lime,1,8);
    dome(A,B,z+9.44,1.37,1.13,cap,8)
   }
  }
  for(const [h,r,t,c] of [[6.9,15,.6,cap],[7.5,14.25,.84,stone],[8.34,9.3,2.8,quartz],[11.14,9.55,.49,lime]])drum(x,y,z+h,r,t,c,1,8);
  dome(x,y,z+11.63,8.8,8,cap,20);
  solid(x,y,z,1.57,3,.7,lime);
  plot(x,y,28,28)
 });
 track([[4613,5811],[4600,5900],[4600,6023]],7);
 track([[4410,5997],[4600,5997],[4710,6013],[4800,6009]],5);
 for(const [i,p] of [[4460,5913,7,7],[4680,5916,6,7],[4765,5944,4,6],[4477,6060,8,6],[4730,6096,8,8],[4530,6178,8,6],[4650,6233,6,4]].entries())lane(...p,9000+i*100);
 grove(4440,6220,38,15,9700);grove(4744,6226,48,18,9800);
 // Kotla. Keep the pillar, mosque, circular well and western ranges distinct.
 const {x,y}=Lodi.sites[1];
 place(x,y,360,(z,full)=>{
  function paving(u,v,w,d,h,col){
   const p=(i,j)=>[x+u+i*w/2,y+v+j*d/2,z+h];
   face(p(-1,-1),p(1,-1),p(1,1),p(-1,1),col,3)
  }
  function path(u,v,w,d){paving(u,v,w,d,.056,0xb49773)}
  path(-91,0,7,530);path(68,2,6,545);path(-26,86,249,6);
  path(-21,-151,255,7);path(-65,-24,132,6);path(-24,103,7,42);
  path(15,-144,7,18);path(-52,-89,6,125);path(-26,-26,51,5);
  function yard(u,v,w,d,h){
   const a=x+u,b=y+v;
   paving(u,v,w,d,.10,0xc8aa80);
   solid(a,b+d/2-6,z,w,12,h,stone);
   box(a,b+d/2-6,z+h,w+1,13,.53,cap,5);
   range(a,b+d/2-14,z,Math.floor(w/4),false,full);
   for(let j of [-1,1]){
    const X=a+j*(w/2-4);
    solid(X,b-6,z,8,d-12,h*.66,j<0?stone:0xb49172);
    plot(X,b-6,8,d-12);
    solid(a+j*(w/4+2),b-d/2,z,w/2-4,2,3.4,stone);
    if(full){
     for(let k=0;k<d-19;k+=8)box(X-j*4,b-d/2+5+k,z, .16,2,3.4,0x583e2c,6);
     tree(a+j*(w/2-13),b-12,z,Math.round(a+j))
    }
   }
   arch(a,b-d/2,z,0,8,2.5,7,lime,red);
   plot(a,b+d/2-6,w,12)
  }
  yard(-24,186,110,124,10);yard(-27,-224,86,102,7);
  yard(123,-105,79,103,6);yard(120,22,66,83,8);
  yard(-141,204,59,96,6);yard(-136,-215,58,94,5);
  range(x+119,y+233,z,19,false,full);
  for(let i=0;i<5;i++)for(let j=0;j<6;j++){
   if(full||(i+j)%3===0)tree(x+86+i*17,y+112+j*19,z,100+j+7*i)
  }
 });
};

