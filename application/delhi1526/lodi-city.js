'use strict';
(()=>{
 const {sites,xy}=Lodi,{PI,sin,cos,abs,hypot,atan2}=Math;
 const roads=['R01','R03','R04','R06','R07','R08','R09','R10'].map(id=>[xy(id),['R01','R03','R10'].includes(id)?9:6]);
 const segments=roads.flatMap(([p,w])=>p.slice(1).map(([a,b],i)=>{
  const [x,y]=p[i],dx=a-x,dy=b-y;
  return {x,y,dx,dy,d2:dx*dx+dy*dy,r:w/2}
 }));
 function onRoad(x,y,r){
  return segments.some(s=>{
   const u=x-s.x,v=y-s.y,t=Math.max(0,Math.min(1,(u*s.dx+v*s.dy)/s.d2));
   return (u-t*s.dx)**2+(v-t*s.dy)**2<(r+s.r)**2
  })
 }
 const stone=0x927762,red=0x994c34,cream=0xedd5ab,blue=0x276766,gold=0xd6a44b,wood=0x67462d;
// Only query nearby colliders. The same footprints supply the walking map.
 const buckets=new Map();
 const cellKey=(x,y)=>Math.floor(x/24)*8192+Math.floor(y/24);
 function barrier(x,y,w,d,a=0){
  const b={x,y,w:w/2+.25,d:d/2+.25,c:cos(a),s:sin(a)};
  const r=hypot(b.w,b.d);
  for(let i=Math.floor((x-r)/24);i<=Math.floor((x+r)/24);i++)
   for(let j=Math.floor((y-r)/24);j<=Math.floor((y+r)/24);j++){
    const key=i*8192+j;
    if(!buckets.has(key))buckets.set(key,[]);
    buckets.get(key).push(b)
   }
 }
 Lodi.blocked=(x,y)=>buckets.get(cellKey(x,y))?.some(b=>{
  const u=x-b.x,v=y-b.y;
  return abs(u*b.c+v*b.s)<b.w&&abs(v*b.c-u*b.s)<b.d
 })||false;
 Lodi.plots=[];
 const interiors=[[4600,6060],[9330,-2200],[3900,3000],[1600,710],[8620,-520]].map(([x,y])=>({x,y}));
 const near=s=>hypot(s.x-pxLocal,s.y-pyLocal)<750;
 let pxLocal,pyLocal;
 Lodi.key=(x,y)=>{
  pxLocal=x;pyLocal=y;
  const farms=Lodi.villages.filter(v=>hypot(v.x-x,v.y-y)<Math.min(15000,3500+zoom*4)&&Lodi.H(v.x,v.y));
  Lodi.farms=farms;
  return [[16,17,23,24,30,31].map(k=>+!!atlas[k]).join(''),sites.concat(interiors).map(s=>+near(s)).join(''),...sites.map(s=>+!!Lodi.H(s.x,s.y)),+$('trees').checked,+$('canopy26').checked,detail,
   farms.map(v=>v.id+(near(v)?'d':'')).join('.')].join('/')
 };
 Lodi.build=({face,box,drum,chunk},H)=>{
  buckets.clear();Lodi.plots.length=0;
  function dome(x,y,z,r,h,color,n=20){
   // Curved shell with projecting eaves, neck and finial.
   const p=(i,j)=>[x+r*cos(i*PI*2/n)*cos(j*PI/16),y+r*sin(i*PI*2/n)*cos(j*PI/16),z+h*sin(j*PI/16)];
   for(let i=0;i<n;i++)for(let j=0;j<8;j++)face(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),color,5,.95+.05*cos(i*3));
   drum(x,y,z+h-.06,r*.14,r*.12,gold,0,10,r*.055);
   drum(x,y,z+h+r*.1,r*.055,r*.24,0xb48b40,0,8,.01)
  }
  function solid(x,y,z,w,d,h,c,k=1){
   barrier(x,y,w,d);box(x,y,z-.25,w,d,h+.25,c,k)
  }
  // Pointed arch with a through opening, real soffit and two coloured surrounds.
  function arch(x,y,z,a,width,depth,top,plaster=cream,trim=red){
   const u=cos(a),v=sin(a),r=width*.385,base=top*.48,rise=top*.395;
   const P=(i,j,h)=>[x+i*u-j*v,y+i*v+j*u,z+h];
   for(let sign of [-1,1]){
    const mid=sign*(width*.5+r)/2;
    barrier(x+mid*u,y+mid*v,width*.5-r,depth,a);
    const curve=(i,d,extra=0)=>P(sign*(r+extra)*(1-i*i),d,base+(rise+extra)*(1.4*i-.4*i*i));
    const front=depth/2;
    for(let d of [-front,front]){
     const rim=d*1.009;
     face(P(sign*width*.5,d,0),P(sign*r,d,0),P(sign*r,d,top),P(sign*width*.5,d,top),plaster,5);
     face(P(sign*r,rim,0),P(sign*r*1.12,rim,0),P(sign*r*1.12,rim,base),P(sign*r,rim,base),trim,1);
     for(let j=0;j<6;j++){
      let i=j/6,t=(j+1)/6,b=curve(i,d),c=curve(t,d);
      face(b,c,[c[0],c[1],z+top],[b[0],b[1],z+top],plaster,5);
      face(curve(i,rim),curve(t,rim),curve(t,rim,r*.12),curve(i,rim,r*.12),trim,5);
      if(d>0)face(b,c,curve(t,-d),curve(i,-d),stone,1)
     }
    }
    for(let i of [sign*r,sign*width*.5]){
     let h=abs(i)>r?top:base;
     face(P(i,-front,0),P(i,front,0),P(i,front,h),P(i,-front,h),stone,1)
    }
   }
  }
  function tree(x,y,z,i){
   if(!$('trees').checked)return;
   const r=2.1+rand(i,4)*1.9;
   if(rand(i,72)<.05)for(let j=0;j<6;j++)
    drum(x+cos(j)*r*.8,y+sin(j)*r*.8,z+r+2.1,.77,.81,0xdb5625,5,6,.31);
   drum(x,y,z-.3,.25,r+1.9,wood,6,6,.14);
   for(let j=-1;j<2;j++){
    const b=r+.2+rand(i,j)*1.6;
    drum(x+j*r*.56,y+sin(i+j),z+b,r*.79,r*.71,[0x546433,0x61733c,0x788448][j+1],5,7,r*.27)
   }
  }
  function tomb(x,y,z,full){
   for(let j=0;j<8;j++){
    const a=j*PI/4,u=cos(a),v=sin(a);
    if(full){
     for(let k=-1;k<=1;k++)arch(x+v*12+u*k*3.31,y-u*12+v*k*3.31,z,a,3.32,1.14,6.2,0xcfa77e,0x774230);
     arch(x+v*7.5,y-u*7.5,z,a,6.22,1.25,7,cream,red)
    }
    drum(x+v*12+u*4.97,y-u*12+v*4.97,z-.15,.93,6.45,stone,1,8,.55);
    drum(x+v*11.7+u*4.85,y-u*11.7+v*4.85,z+6.6,.54,1.55,cream,5,8,.3)
   }
   if(!full)drum(x,y,z-.35,8.6,7,stone,1,8);
   // Leave the central opening clear for the inner dome.
   for(let [b,r,h,c] of [[6.2,13.7,.36,red],[6.56,13.4,.22,cream],[6.78,13,.72,stone],[7.5,13.1,.15,cream],[7.65,8.74,2.48,0xb79873],[9,8.85,.42,blue],[9.75,8.94,.28,cream]]){
    for(let j=0;j<16;j++){
     const p=(i,R,t)=>[x+R*cos(i*PI/8),y+R*sin(i*PI/8),z+t];
     face(p(j,r,b),p(j+1,r,b),p(j+1,r,b+h),p(j,r,b+h),c,5);
     face(p(j,r,b),p(j+1,r,b),p(j+1,7.45,b),p(j,7.45,b),c,5);
     face(p(j,r,b+h),p(j+1,r,b+h),p(j+1,7.45,b+h),p(j,7.45,b+h),c,5)
    }
   }
   if(full)dome(x,y,z+6.2,7.6,5.4,0xd7be92,24);
   dome(x,y,z+10,8.54,7.65,0xe8d2aa,32);
   if(full){
    solid(x,y,z,1.65,3.3,.48,cream,5);box(x,y,z+.48,1.23,2.86,.31,0xb89972,5);
    for(let i=0;i<48;i++){
     const a=i*PI/24;drum(x+cos(a)*12.62,y+sin(a)*12.62,z+7.6,.34,.6,cream,5,5,.08)
    }
   }
  }
  function garden(x,y,z,full){
   tomb(x,y,z,full);
   // Part 2 §3.1, approximate 76 m square with a 3.5 m enclosure.
   function wall(a,b,w,d){
    solid(a,b,z,w,d,3.27,stone);
    box(a,b,z+3.27,w+.16,d+.16,.23,cream,5)
   }
   wall(x,y+37.3,76,1.4);
   for(let j of [-1,1]){
    wall(x+j*37.3,y,1.4,75);
    wall(x+j*21.5,y-37.3,32,1.4);
    for(let k of [-1,1]){
     const a=x+j*36,b=y+k*36;
     drum(a,b,z-.3,3.4,4.55,stone,1,12,2.9);
     drum(a,b,z+4.25,3.1,.32,cream,5,12);
     barrier(a,b,5,5);
     box(x+j*22,y+k*22,z+.025,21,21,.04,0x949246,3);
     if(full)for(let i=0;i<3;i++)tree(x+j*(16+i%2*13),y+k*(16+Math.floor(i/2)*13),z,i+j*7+k*9)
    }
    const a=x+j*6.3,b=y-37.3;
    solid(a,b,z,4.6,6.7,6.3,0xb56d4c);
    box(a,b,z+6.3,5.2,7.2,.35,cream,5);
    for(let k=0;k<8;k++)drum(a+1.82*cos(k*PI/4),b+1.82*sin(k*PI/4),z+6.65,.16,2.22,red,5,6);
    drum(a,b,z+8.87,2.56,.33,blue,5,8);
    dome(a,b,z+9.2,2.3,1.9,cream,12);
    if(full)for(let k=0;k<4;k++){
     const v=y-30+k*4.8;
     drum(x+j*3.5,v,z,.2,1.15,red,1,7,.14);
     drum(x+j*3.5,v,z+1.15,.28,.28,0xef9b3b,10,8,.14)
    }
   }
   arch(x,y-37.3,z,0,8,6.6,9.7,0xd8ba8f,red);
   for(let [h,w,c] of [[9.7,10.2,blue],[10,10.6,cream],[10.3,10,red]])box(x,y-37.3,z+h,w,7.8,.3,c,5);
   box(x,y-24,z+.05,5,23,.04,0xcbb387,1);
   if(full)for(let i=-12;i<=12;i++){
    const a=x+i*.36;
    box(a,y-41.22,z+9.73,.32,.12,.25,i%2?0x327c78:0x31609a,5);
    if(i%2===0)drum(a,y-40.7,z+10.6,.29,.62,cream,5,6,.04)
   }
  }
  function hall(x,y,z,count,full){
   const w=count*5;
   solid(x,y+6,z,w,1.2,7,stone);
   for(let j of [-1,1])solid(x+j*w/2,y,z,1,12,7,stone);
   box(x,y,z+6.85,w+1,13,.65,cream,5);
   if(full)for(let i=0;i<count;i++)arch(x-w/2+2.5+i*5,y-6,z,0,5,1.2,6.86,0xc4a17b);
   else box(x,y-6,z,w,1,7,stone,1);
   for(let i=-1;i<=1;i++)dome(x+i*w*.29,y,z+7.5,w*.142,w*.13,0xd6c59f,12)
  }
  // Shaded ranges double as courtyard boundaries. Keep the central lanes open.
  function range(x,y,z,count,alongY,full){
   const span=count*4;
   box(x,y,z+4.1,alongY?5:span,alongY?span:5,.48,0xb49a74,5);
   for(let k=0;k<=count;k++){
    const offset=k*4-span/2;
    for(let side of [-1,1]){
     const a=x+(alongY?side*2:offset),b=y+(alongY?offset:side*2);
     solid(a,b,z,.44,.44,4.14,stone);
     if(full)box(a,b,z+3.78,.9,.9,.33,cream,5)
    }
   }
  }
  function precinct(x,y,z,full,shrine){
   const r=shrine?16:25;
   box(x,y,z+.015,r*2+5,r*2+5,.065,0xc5ad85,3);
   if(shrine){
    // A single domed shrine with an open front and small ancillary rooms.
    for(let j of [-1,1])solid(x+j*4.8,y,z,.85,10,5.7,0xad8561);
    solid(x,y+4.8,z,10,.8,5.7,stone);
    arch(x,y-4.8,z,0,9,.88,5.7,cream,red);
    box(x,y,z+5.7,11.1,11.1,.48,cream,5);
    drum(x,y,z+6.18,4.8,.9,red,5,16);dome(x,y,z+7,4.55,4,cream,16);
    solid(x,y,z,1.6,3,.72,0x327566,8)
   }else{
    // Western prayer range facing the courtyard.
    solid(x-r,y,z,1.4,39,8,stone);
    box(x-r+7,y,z+7.86,15,39,.62,cream,5);
    for(let i=-3;i<=3;i++){
     if(full)arch(x-r+14,y+i*5.5,z,PI/2,5.5,1.2,8,0xc5a180,stone);
     else box(x-r+14,y+i*5.5,z,1,5.5,8,stone,1)
    }
    for(let i=-1;i<=1;i++)dome(x-r+7,y+i*11,z+8.48,5,3.7,stone,12);
    arch(x,y-r,z,0,8,3.2,8.5,0xbe986d,red)
   }
   range(x,y+r,z,r/2|0,false,full);
   range(x+r,y,z,r/2|0,true,full);
   for(let j of [-1,1]){
    range(x+j*(r/2+2),y-r,z,Math.floor((r-4)/4),false,full);
    box(x+j*(r+16),y,z+.015,3,95,.06,0xc6a16c,3);
    if(full)tree(x+j*(r-6),y+9,z,53+j)
   }
   box(x,y-r-8,z+.02,105,3,.07,0xb38b64,3);
   const a=x+r+8,b=y-r-1;
   drum(a,b,z,1.66,1,stone,1,16);drum(a,b,z+1,1.4,.03,0x254c45,5,16);
   barrier(a,b,3,3)
  }
  function kotla(x,y,z,full){
   for(let j=0;j<3;j++){
    const width=36-j*8,b=z+j*4.2;
    solid(x,y,b,width,width,4.2,stone);
    if(full)for(let i=0;i<width/4;i++){
     const a=x-width/2+i*4+2;
     box(a,y-width/2-.03,b,2.56,.12,3.4,0x49352b);
     arch(a,y-width/2-.25,b,0,4,.68,4.2,0xbaa080,0x85604a)
    }
   }
   drum(x,y,z+12.6,2,1.1,cream,5,12);
   drum(x,y,z+13.7,.57,12.6,0xb77944,5,18,.36);
   hall(x+15,y-86,z,11,full);
   // Separate secular service courts from the mosque.
   for(let i=-2;i<=2;i++){
    const a=x-130,b=y+49*i;
    box(a,b,z+.02,39,34,.09,0xb79268,3);
    solid(a-16,b,z,6,34,5.6,stone);
    for(let j of [-1,1])range(a,b+j*14,z,7,false,full);
    if(full)tree(a+7,b,z,i+11)
   }
   range(x-16,y-110,z,9,true,full);
   range(x+46,y-110,z,9,true,full);
   box(x+15,y-110,z+.015,64,52,.07,0xc6ac83,3);
   // Circular parapet and open well.
   const a=x-64,b=y+56;
   drum(a,b,z+.03,7,.08,0x295559,2,28);
   barrier(a,b,14,14);
   for(let j=0;j<26;j++)drum(a+7*cos(j*PI/13),b+7*sin(j*PI/13),z,.96,1.35,stone,1,7)
  }
  function minar(x,y,z,full){
   // ASI overall dimensions. Archnet storey intervals share the small
   // difference between their total and the measured shaft height.
   const heights=[0,29.1,44.49,56.8,64.1,71.1].map(v=>v*72.5/71.1);
   const radii=[7.16,4.94,3.68,2.66,1.98,1.375],tau=2*PI;
   barrier(x,y,13,13);
   for(let j=0;j<5;j++){
    const bottom=heights[j],h=heights[j+1]-bottom,r=radii[j+1];
    const steps=full&&j<3?6:2,n=24*steps;
    function profile(i,t,extra=0){
     const a=tau*i/n,u=(i%steps)/steps;
     const angular=j===2||(j===0&&Math.floor(i/steps)%2===0);
     const shape=angular?1-abs(u*2-1):Math.sqrt(Math.max(0,4*u*(1-u)));
     const radius=(radii[j]*(1-t)+t*r)*(j<3?1-.077*(1-shape):1)+extra;
     return [x+radius*cos(a),y+radius*sin(a),z+bottom+h*t]
    }
    const belts=j===0?[.14,.34,.54,.73,.88]:j<3?[.29,.71]:[.46];
    for(let i=0;i<n;i++){
     const warm=[0xa85132,0xb96542,0x94412a,0xab5e40][Math.floor(i/steps)%4];
     const color=j===3?0xe4d8be:j===4?0xb97555:warm;
     face(profile(i,0),profile(i+1,0),profile(i+1,1),profile(i,1),color,5);
     if(full)for(let t of belts){
      const band=(lo,hi,c)=>face(profile(i,t+lo/h,.064),profile(i+1,t+lo/h,.064),
        profile(i+1,t+hi/h,.064),profile(i,t+hi/h,.064),c,5);
      band(-.43,-.32,j<3?0xd89768:cream);
      band(-.32,.32,j>=3?red:0x703627);
      band(.32,.43,j<3?0xd89768:cream)
     }
    }
    const deck=z+heights[j+1],ledge=r+(j===0?1.28:.88);
    drum(x,y,deck-1.26,r+.12,.88,j===3?cream:0xb06c46,5,48,ledge-.24);
    drum(x,y,deck-.38,ledge,.38,j>=3?cream:0xd28b5d,5,48);
    if(full)for(let i=0;i<48;i++){
     const a=i*tau/48,b=(i+1)*tau/48;
     const p=(u,R,v)=>[x+cos(u)*R,y+sin(u)*R,deck+v];
     const mid=(a+b)/2,tip=p(mid,r+.14,-1.62);
     face(p(a,ledge-.1,-.38),p(b,ledge-.1,-.38),tip,tip,j>=3?cream:0xd09366,5);
     face(p(a,ledge,0),p(b,ledge,0),p(b,ledge,.76),p(a,ledge,.76),j>=3?cream:0xb76342,1);
     face(p(a,ledge,.76),p(b,ledge,.76),p(b,ledge,.9),p(a,ledge,.9),cream,5)
    }
   }
   if(full){
    arch(x,y+6.9,z,0,2.5,.8,3.9,red,cream);
    box(x,y+7.14,z,1.72,.12,2.65,0x402c25,6)
   }
   if($('canopy26').checked){
    for(let j=0;j<8;j++)drum(x+1.53*cos(j*PI/4),y+1.53*sin(j*PI/4),z+72.5,.13,2.3,red,5,6);
    drum(x,y,z+74.8,2.05,.33,cream,5,16);
    dome(x,y,z+75.13,1.85,1.59,0xdabb94,16)
   }
   // Quwwat-ul-Islam: western screen, courtyard, iron pillar and pillared cloisters.
   const cx=x+28,cy=y+49;
   box(cx,cy,z+.015,69,49,.06,0xbe986f,1);
   solid(cx-34,cy,z,1.1,49,7.2,stone);
   for(let k=-2;k<=2;k++){
    const a=cy+k*9;
    if(full)arch(cx-22,a,z,PI/2,9,2.3,k===0?15:10,red,0xe2b482);
    else box(cx-22,a,z,2.3,9,k===0?15:10,red,1)
   }
   for(const j of [-1,1]){
    const Y=cy+j*22;
    box(cx,Y,z+4.45,69,5.7,.56,stone,1);
    for(let k=-8;k<=8;k++)for(let l of [-1,1]){
     const X=cx+k*4;
     solid(X,Y+l*1.9,z,.54,.54,4.46,0xb17f53,5);
     if(full)box(X,Y+l*1.9,z+4,.97,.97,.43,cream,5)
    }
    solid(cx+34,cy+j*14,z,1,21,4.8,stone)
   }
   drum(cx-12,cy,z,.23,7,0x493c33,5,12,.16);
   drum(cx-12,cy,z+6.6,.33,.56,0x584434,5,12,.25);
   barrier(cx-12,cy,.45,.45);
   drum(x+21,y+104,z,11,14,stone,1,22,10);
   barrier(x+21,y+104,19,19);
   // Alai Darwaza: open square gateway with a single dome.
   for(const j of [-1,1]){
    arch(x+47,y-18+j*7,z,0,14,1.8,10.6,red,cream);
    arch(x+47+j*7,y-18,z,PI/2,14,1.8,10.6,red,cream)
   }
   box(x+47,y-18,z+10.6,16,16,.52,cream,5);
   dome(x+47,y-18,z+11.12,6.9,5.5,0xbb9f85,20)
  }
  function stalls(x,y,z){
   for(let j of [-1,1])for(let i=0;i<5;i++){
    const a=x+j*6,b=y-104-i*6;
    solid(a,b,z,2.6,3.9,.75,wood,6);
    for(let k of [-1,1])for(let l of [-1,1])box(a+k*1.35,b+l*2,z,.11,.11,2.86,wood,6);
    let c=[blue,red,0xc98835,0x794455,0x456478][(i+j+5)%5];
    for(let k=0;k<7;k++){
     const d=b-2.24+k*.64;
     face([a-j*2,d,z+2.43],[a+j*1.75,d,z+2.95],[a+j*1.75,d+.64,z+2.95],[a-j*2,d+.64,z+2.43],k%2?cream:c,8);
     drum(a-j*.83,d+.25,z+.75,.23,.4,0xb96239,5,8,.15);
     drum(a-j*.83,d+.25,z+1.15,.17,.06,0x6e3824,5,8)
    }
    for(let k=0;k<4;k++)box(a,b+k*.71-1.3,z+.76,.74,.63,.2+k*.08,c,8)
   }
  }
  function court(x,y,z){
   // Door faces the lane. Enter the open yard, then the shaded rear room.
   const wall=(a,b,w,d,h=3.45)=>solid(x+a,y+b,z,w,d,h,0xc59668,5);
   wall(-5.3,0,.48,13);wall(5.3,0,.48,13);wall(0,6.3,11,.44);
   for(const j of [-1,1]){
    wall(j*3.36,-6.3,4.1,.45);wall(j*3.36,2.5,4.1,.34);
    box(x+j*3.35,y-6.56,z+2.16,1.4,.14,.84,wood,6);
    for(let i=-3;i<=3;i++)box(x+j*3.35+i*.18,y-6.66,z+2.16,.065,.09,.85,cream,5);
    box(x+j*4.25,y+4,z+.4,1.3,2.9,.16,0xad7343,8);
    for(let k of [-1,1])box(x+j*4.25,y+4+k*1.32,z,.97,.09,.47,wood,6)
   }
   box(x,y-6.3,z+2.55,3,.5,.9,0xc59668,5);
   box(x,y-6.82,z+2.64,3.5,1.5,.17,wood,6);
   box(x,y+3.72,z+3.45,11.6,6,.28,wood,6);
   box(x,y+3.72,z+3.73,11.6,6,.12,0xb2885e,5);
   for(let j of [-1,1])solid(x+j*3,y+1,z,.22,.22,3.5,wood,6);
   box(x,y+3.6,z+.04,3.8,2,.06,red,8);
   for(let j=0;j<4;j++){
    drum(x-4+j*.56,y-3,z,.28,.56,0xa55936,5,10,.18);
    drum(x-4+j*.56,y-3,z+.56,.21,.08,wood,5,10)
   }
   solid(x+3.7,y-3,z,1.6,1.3,.32,stone);
   drum(x+3.7,y-3,z+.32,.4,.46,0x49382e,5,10,.33);
   Lodi.plots.push([x,y,11,13])
  }
  function lane(x,y,z,full){
   if(!full)return;
   stalls(x,y,z);
   court(x+20,y-81,z);
   box(x+16,y-93,z+.03,33,3,.04,0xcfaa74,3);
   // Neighbourhood well, spindle and bucket.
   const a=x-15,b=y-85;
   barrier(a,b,4,4);
   drum(a,b,z,2.1,.89,stone,1,16);
   drum(a,b,z+.89,1.7,.02,0x283b36,5,16);
   for(const j of [-1,1])box(a+j*1.88,b,z,.22,.22,3,wood,6);
   box(a,b,z+3,4.55,.18,.18,wood,6);
   box(a,b,z+1.55,.04,.04,1.5,0xb79455);
   drum(a,b,z+1.33,.26,.39,wood,6,8,.31);
   if($('trees').checked)tree(a-5,b+3,z,19)
  }
  function gumbad(x,y,z,tiled,full){
   if(!z)return;
   const col=tiled?blue:red;
   for(let j of [-1,1]){
    solid(x+j*8.5,y,z,1.1,18,10.2,stone);
    for(let k of [-1,1]){
     solid(x+j*5.7,y+k*8.5,z,5.6,1.2,10.2,stone);
     for(let h of [1.1,5.6]){
      box(x+j*5.7,y+k*9.15,z+h,3.2,.2,3.6,0x674e42,5);
      box(x+j*5.7,y+k*9.29,z+h+.22,2.8,.2,3.2,0xb79a78,5)
     }
    }
    if(full)arch(x,y+j*8.5,z,0,6,1.9,10.6,0xc9af85,col);
   }
   for(let h of [4.85,9.75,10.2])box(x,y,z+h,18.8,18.8,.32,col,5);
   drum(x,y,z+10.5,8.6,2.5,stone,1,16);
   drum(x,y,z+12.5,8.77,.6,col,5,16);
   dome(x,y,z+13.1,8.3,7.85,0xc4b397,20)
  }
  function house(x,y,z,id,full,rural){
   const w=6.3+rand(id,19)*4.1,d=6.2+rand(id,23)*4;
   const h=2.85+rand(id,3)*1.44,dir=rand(id,32)>.5?1:-1;
   const c=[0xc69c71,0xdcb886,0xb9815c,0xb1926b,0xd0af8c,0xaa7957][Math.floor(rand(id,44)*6)];
   const style=rand(id,14),door=y-d/2;
   Lodi.plots.push([x,y,w,d]);
   solid(x,y,z-1.6,w,d,h+1.6,c,5);
   if(rural&&style<.42){
    const p=(a,b,u)=>[x+a,y+b,z+h+u];
    for(const j of [-1,1]){
     face(p(-w*.55,j*d*.55,0),p(w*.55,j*d*.55,0),p(w*.55,0,2),p(-w*.55,0,2),0xb89a59,7);
     face(p(j*w/2,-d/2,0),p(j*w/2,d/2,0),p(j*w/2,0,2),p(j*w/2,0,2),c,5)
    }
   }else{
    if(style>.63){
     const X=x+dir*w*.19,Y=y+d*.16;
     box(X,Y,z+h,w*.62,d*.68,2.9,c,5);
     if(full){
      box(X,Y,z+h+2.9,w*.62+.48,d*.68+.43,.23,0x946d51,6);
      box(X,Y-d*.34,z+h+1.04,1.33,.13,1.03,0x523725)
     }
    }else if(style<.28){
     box(x+dir*(w/2-1.4),door+.5,z+h,2.8,d*.55,1.4,0xa87f57,5)
    }
    if(full){
     box(x,y,z+h,w+.32,d+.36,.2,0x987052,6);
     if(style>.31)box(x,door,z+h+.2,w,.25,.48,c,5)
    }
   }
   if(!full)return;
   box(x-dir*1.12,door-.04,z-.28,1.48,.14,2.56,wood,6);
   box(x+dir*1.83,door-.04,z+1.14,.88,.15,.91,0x443124);
   if(rand(id,11)>.65){
    const X=x-dir*.87;
    box(X,door-.95,z+2.45,4,2.14,.14,id%2?0x985638:0xb49969,8);
    for(let j of [-1,1])box(X+j*1.8,door-1.84,z-.3,.12,.13,2.8,wood,6)
   }
   if(rand(id,16)<.12)tree(x+dir*(w/2+.64),y,z,id)
  }
  function neighbourhood(s,index,full){
   const {x,y,z}=s;
   const village=[3,6,7,8,9,10].includes(index);
   const outer=index===1||index===2;
   if(!village&&!outer&&index!==0)return;
   const count=outer?16:index===0?4:9;
   const dx=index===1?-360:0,dy=index===2?-263:index===0?-111:0;
   for(let i=-count;i<=count;i++)for(let k=-count;k<=count;k++){
    const id=(i+40)*151+k+index*14320;
    if(!i||!k||rand(id,7)<(index===0?.49:outer?.12:.25)||abs(i)%6===0||abs(k)%7===0)continue;
    const a=i*13.4+sin(k*.39)*4.7+sin(k*.16)*6+rand(id,5)*1.6;
    const b=k*13.6+cos(i*.39)*3.7+sin(i*.14)*7+rand(id,9)*2;
    if(hypot(a,b)>count*(12.6+rand(id,47)*4.3))continue;
    if(index===1&&a>140||index===2&&b>108)continue;
    if(village&&abs(a)<36&&abs(b)<36)continue;
    if([3,7,8,9].includes(index)){
     const r=index===3||index===9?16:25;
     if(abs(abs(a)-r-16)<7&&abs(b)<54||abs(b+r+8)<7&&abs(a)<60)continue
    }
    const X=x+dx+a,Y=y+dy+b,Z=H(X,Y);
    if(index===0&&Y>y-61)continue;
    if([0,1,3,6].includes(index)&&abs(a)<35&&Y<y-66&&Y>y-141)continue;
    if(!Z||water((X+713000-left)/cell-.5,(topY-Y-3157000)/cell-.5)>0)continue;
    if(index===2&&b>87&&abs(a)<140||onRoad(X,Y,7))continue;
    house(X,Y,Z,id,full&&hypot(a,b)<213,[6,10].includes(index))
   }
  }
  sites.forEach((s,i)=>{
   const {x,y,z}=s,full=near(s);
   if(!H(x,y))return;
   chunk(x,y,165,17500,()=>{
    switch(i){
     case 0:garden(x,y,z,full);break;
     case 1:kotla(x,y,z,full);break;
     case 2:minar(x,y,z,full);break;
     case 3:case 9:precinct(x,y,z,full,true);break;
     case 4:
      range(x-6,y,z,14,false,full);range(x+34,y-39,z,14,true,full);
      for(let j=0;j<7;j++){
       solid(x-29+j*8,y+6,z,7,6,4.6,stone);
       solid(x+40,y-15-j*9,z,6,8,4.6,stone)
      }
      gumbad(x+33,y,z,false,full);break;
     case 5:break; // Separate citadel and lower courts in lodi-forts.js.
     case 7:precinct(x,y,z,full,false);break;
     case 8:hall(x,y,z,7,full);
      for(let j=-2;j<=2;j++)for(let k=1;k<=3;k++)dome(x+j*6,y+3+k*6,z+7,2.8,2.55,stone,10);
      box(x,y+15,z+6.5,35,19,.6,stone,1);
      for(let j of [-1,1])solid(x+j*17,y+15,z,1.1,19,7,stone);
      solid(x,y+24,z,35,1,7,stone);
      range(x-24,y,z,10,true,full);range(x+24,y,z,10,true,full);
      box(x,y-17,z+.02,52,21,.07,0xc4aa7d,3);break;
    }
    if([0,3,6].includes(i))lane(x,y,z,full);
    if(i!==5&&i!==1&&i!==2){
     const len=Math.min(125,s.d-22);
     box(x,y-20-len/2,z+.018,7,len,.05,0xc59f72,3)
    }
   });
   if(i===0)chunk(x,y-300,110,8500,()=>{
    box(x-12,y-330,z+.02,68,46,.08,0xbda379,3);
    box(x,y-290,z+.04,6,80,.09,0xc29d72,3);
    range(x-27,y-349,z,7,false,full);
    range(x-27,y-311,z,7,false,full);
    if(full)for(let j of [-1,1])for(let k=0;k<5;k++)tree(x+j*17,y-243-k*13,z,k+23);
    gumbad(x,y-250,218.3,true,full);
    gumbad(x,y-330,218.3,false,full);
    hall(x-31,y-330,218.3,5,full)
   });
   if(i===1)chunk(x-360,y-105,85,4000,()=>{
    lane(x-360,y,z,full);
    box(x-360,y-107,z+.04,8,157,.07,0xbd935e,3)
   });
   chunk(x-(i===1?360:0),y-(i===2?263:0),340,10000,()=>neighbourhood(s,i,full))
  });
  // Gate axes are illustrative. Reuse the same cross-section on both sides
  // of each joint so changing ground height cannot open a crack.
  const entries={'SET-09':[4],'SET-05':[2,5],'SET-06':[5],'SET-04':[3,6],
   'SET-01':[1,5],'SET-02':[2,5],'SET-20':[3]};
  function trace(points,width,rise,ruin=false,id=''){
   for(let i=1;i<points.length;i++){
    const [x,y]=points[i-1],[a,b]=points[i],len=hypot(a-x,b-y),u=(a-x)/len,v=(b-y)/len;
    const n=Math.ceil(len/(rise?18:16));
    const gateway=entries[id]?.includes(i)?Math.floor(n/2):-1;
    const crest=m=>{
     const fraction=m/n;
     const sag=ruin?.38+.32*cos(fraction*PI*4+i)+.09*sin(m*.81):.035+.025*cos(m*.58);
     return rise*(1-Math.min(1,Math.min(m,n-m)/3)*sag)
    };
    for(let start=0;start<n;start+=24){
     const last=Math.min(start+24,n),mid=len*(start+last)/(2*n),cx=x+u*mid,cy=y+v*mid;
     if(cx< -6500||cx>13500||cy< -5000||cy>25100||!H(cx,cy))continue;
     chunk(cx,cy,340,rise?15000:9700,()=>{
      function side(d,j,h){
       let X=x+d*u-j*v*width/2,Y=y+d*v+j*u*width/2;
       return [X,Y,H(X,Y)+h]
      }
      for(let m=start;m<last;m++){
       const p=len*m/n,q=len*(m+1)/n,X=x+u*p,Y=y+v*p;
       if(!H(X,Y)||!H(x+u*q,y+v*q))continue;
       if(!rise){
        if(water((713000+X-left)/cell-.5,(topY-3157000-Y)/cell-.5)>0)continue;
        if(Lodi.clearings.some(s=>abs(X-s.x)<s.w&&abs(Y-s.y)<s.d))continue;
        face(side(p,-1,.16),side(q,-1,.16),side(q,1,.16),side(p,1,.16),0xbc915e,3);
        continue
       }
       const angle=atan2(v,u);
       if(m===gateway){
        const C=(p+q)/2,gx=x+u*C,gy=y+v*C,gz=H(gx,gy),top=Math.max(7.5,rise+1.5);
        const opening=Math.min(q-p,9);
        arch(gx,gy,gz-.45,angle,opening,width+1,top,ruin?stone:0xc5a17b,red);
        for(const sign of [-1,1]){
         const r=(q-p-opening)/4+.62,off=sign*(opening/2+r-.58),a=gx+off*u,b=gy+off*v;
         const bottom=Math.min(gz,H(a,b),H(X,Y),H(x+u*q,y+v*q))-3;
         drum(a,b,bottom,r,gz+top-bottom,stone,1,12,r*.9);
         drum(a,b,gz+top,r*.93,.4,0xc7ad86,5,12);
         barrier(a,b,r*1.55,r*1.55)
        }
        continue
       }
       const top=(s,j,h)=>[x+s*u-j*v*width*.39,y+s*v+j*u*width*.39,H(x+s*u,y+s*v)+h];
       const h0=crest(m),h1=crest(m+1);
       for(const j of [-1,1]){
        const a=top(p,j,h0),b=top(q,j,h1);
        face(side(p,j,-3),side(q,j,-3),b,a,stone,1);
        if(!ruin)face(a,b,top(q,j,h1+.68),top(p,j,h0+.68),0xac8d6c,1);
        const s=j<0?p:q,h=j<0?h0:h1;
        face(side(s,-1,-3),side(s,1,-3),top(s,1,h),top(s,-1,h),stone,1)
       }
       face(top(p,-1,h0),top(p,1,h0),top(q,1,h1),top(q,-1,h1),0xb69a76,1);
       barrier(X+u*(q-p)/2,Y+v*(q-p)/2,q-p,width,angle);
       if(m===0||(m%5===0&&m<n-1&&Math.abs(m-gateway)>1)){
        const r=width*1.18;
        drum(X,Y,H(X,Y)-4,r,h0+5.1,stone,1,12,r*.85);
        barrier(X,Y,r*1.6,r*1.6)
       }else if(ruin&&h0<rise*.4){
        drum(X-v*width*.61,Y+u*width*.61,H(X,Y)-1,width*.58,2,stone,1,6,.6)
       }
      }
     })
    }
   }
  }
  for(let [id,w,h,ruin] of [['SET-09',4,9,false],['SET-05',8,14,true],['SET-06',5,9,true],['SET-04',4,6,true],['SET-02',4,4,true],['SET-01',3,4,true],['SET-20',3,6,false]])trace(Lodi.bounds[id]||xy(id),w,h,ruin,id);
  for(let [points,w] of roads)trace(points,w,0);
  Lodi.buildForts({face,box,drum,chunk,H,solid,barrier,arch,dome,tree,range,near,house,onRoad});
  for(const v of Lodi.farms){
   const {x,y,id}=v,z=H(x,y),full=near(v);
   if(!z||water((x+713000-left)/cell-.5,(topY-y-3157000)/cell-.5))continue;
   chunk(x,y,185,15000,()=>{
    for(let j=0;j<18;j++){
     const r=26+rand(id,j)*19,t=j*PI/9;
     const a=x+r*cos(t),b=y+r*sin(t),u=H(a,b);
     if(!u||abs(u-z)>6||abs(a-x)<6)continue;
     solid(a,b,u-1,5,5,3.5,0xb48a63,5);
     for(let k of [-1,1])face([a-3,b+k*3,u+2.5],[a+3,b+k*3,u+2.5],[a+3,b,u+4.3],[a-3,b,u+4.3],0xae8b4d,7);
     Lodi.plots.push([a,b,5,5]);
     if(full)box(a,b-2.55,u-.3,1.4,.15,2.34,wood,6);
     if(j%5===1)tree(a+4,b,u,j+id)
    }
    for(let k=0;k<4;k++)for(let j=0;j<4;j++){
     const a=x-63+k*32,b=y+54+j*23;
     const p=(u,v)=>[u,v,H(u,v)+.14];
     face(p(a,b),p(a+30,b),p(a+30,b+21),p(a,b+21),[0xb99950,0xc2a060,0x9e8941,0xa1814b][(j*k+id)%4],3)
    }
    drum(x,y,z-.5,2.35,1.35,stone,1,14);
    drum(x,y,z+.85,1.94,.04,0x254c45,5,14);
    barrier(x,y,4.6,4.6);
    for(let k of [-1,1])box(x,y+k*2,z,.23,.26,2.9,wood,6);
    box(x,y,z+2.68,.19,4.6,.2,wood,6)
   })
  }
  // Harvest plots are illustrative, kept clear of the monument foundations.
  for(let [a,b] of [[3860,7540],[5130,11400],[5890,9200],[3520,6550],[2370,2400],[1250,-520]]){
   if(!H(a,b))continue;
   chunk(a,b,370,7500,()=>{
    for(let i=-3;i<=3;i++)for(let j=-3;j<=3;j++){
     let x=a+i*72+j*7,y=b+j*56,c=[0xb29c54,0xc8ac66,0xa57845,0x99914e][Math.floor(rand(i+a,j)*4)];
     // Reject an entire parcel, including its far corner and verge.
     if(Lodi.clearings.some(s=>abs(x+32.5-s.x)<s.w+65&&abs(y+25-s.y)<s.d+58))continue;
     if(Lodi.plots.some(([u,v])=>abs(x+32.5-u)<49&&abs(y+25-v)<42))continue;
     if(rand(i,j)<.18)continue;
     function p(u,v){return [x+u,y+v,H(x+u,y+v)+.18]}
     for(let u=0;u<65;u+=13)for(let v=0;v<50;v+=10)face(p(u,v),p(u+13,v),p(u+13,v+10),p(u,v+10),c,3);
     if(rand(i,j)>.64)tree(x,y,H(x,y),i*7+j)
    }
   })
  }
 };
 City10.herdRoute=(animal,X,Y,t)=>{
  for(const i of [0,1,3,5,6,10]){
   const s=sites[i],x=s.x-(i===1?360:0);
   if(hypot(x-X,s.y-Y)>230)continue;
   if(i===5){
    for(let j=0;j<8;j++)animal(x+15*sin(j+t*.07),s.y-48+6*cos(j*2+t*.07),j,t*.07+j,j%4===0?1:0)
   }else if(!Lodi.state.heat&&Lodi.state.day<20){
    for(let j=0;j<3;j++){
     const a=t*.065+j*.35;
     animal(x-2+j*.72,s.y-99-24*sin(a),i*3+j,cos(a)>0?PI:0,j===2?2:0)
    }
   }
  }
 };
 function ferry(api,t,X,Y){
  const {x,y}=sites[1];
  if(abs(X-x-505)>840||abs(Y-y)>930)return;
  const {daylight,heat}=Lodi.state;
  for(let j=0;j<3;j++){
   const a=t*.012+j*2.1;
   const offset=daylight&&!heat?sin(a)*108: -112+j*7;
   const b=y+j*55-35,u=x+507+offset,z=199.5+b*.00029+.29+.055*sin(t*1.8+j);
   const {box,face}=api;
   box(u,b,z,6.6,1.94,.23,wood,6);
   for(let k of [-1,1]){
    box(u,b+k*.9,z+.2,6.6,.18,.43,0x8c522a,6);
    for(let l of [-1,1])face([u+k*3.3,b+l*.97,z],[u+k*4.6,b,z+.61],[u+k*4.6,b,z+.87],[u+k*3.3,b+l*.97,z+.63],wood,6)
   }
   for(let k=-1;k<=1;k++)box(u+k*1.4,b,z+.46,.29,1.8,.17,0xb58757,6);
   if(daylight&&City10.life&&hypot(X-u,Y-b)<90)City10.person15(api,u-1.4,b,z+.63,'Boatman',7,cos(a)>0?PI/2:-PI/2,0,0x3e706d,hypot(X-u,Y-b))
  }
 }
 Lodi.life=(api,H,X,Y)=>{
  if(zoom>150)return;
  const t=elapsed,{day,daylight,heat,market,crowd}=Lodi.state;
  const {box,drum}=api;
  ferry(api,t,X,Y);
  for(const {x,y} of Lodi.farms){
   if(hypot(X-x,Y-y)>135)continue;
   const z=H(x,y);
   for(let i=0;i<16;i++){
    const a=i*PI/8+(Lodi.state.busy?t*.18:0),b=a+PI/8;
    const p=(r,u,d)=>[x+r*cos(u),y+d,z+2.8+r*sin(u)];
    api.face(p(2,a,-.26),p(2,b,-.26),p(2,b,.26),p(2,a,.26),wood,6);
    api.face(p(0,a,-.06),p(2,a,-.06),p(2,a,.06),p(0,a,.06),wood,6);
    drum(...p(2,a,0),.19,.31,0xa46039,5,6,.22)
   }
   if(daylight)person(x+3,y-2,78,'Farmer',-1,0)
  }
  const limit=[48,70,90][detail],sn=sin(yaw),cs=cos(yaw);
  let allowance=[24,44,65][detail];
  function person(a,b,id,role,angle,phase){
   if(!City10.life||!allowance)return;
   const u=a-X,v=b-Y,d=hypot(u,v),forward=u*sn+v*cs;
   if(d>limit||forward< -2||abs(u*cs-v*sn)>forward*.78+3||Lodi.blocked(a,b))return;
   allowance--;
   City10.person15(api,a,b,H(a,b),role,id,angle,phase,0,d)
  }
  sites.forEach(({x,y,z},i)=>{
   if(i===1&&hypot(x-X,y-Y)<170){
    for(let j=0;j<4;j++)person(x-44+j*9,y-30+sin(t*.1+j)*8,j+60,'Guard',cos(t*.1+j)>0?0:PI,t*4+j);
    if(day>=12&&day<20)person(x-54,y-50+sin(t*.06)*41,57,'Courier',cos(t*.06)>0?0:PI,t*7);
   }
   if(i===1)x-=360;
   if(hypot(x-X,y-Y)>255)return;
   if(i===5){
    if(daylight)person(x-6,y-54,65,'Herdsman',.4,0);
    return
   }
   const shops=[0,1,3,6].includes(i);
   if(shops&&hypot(x-X,y-Y-115)<155){
    for(let j=0;j<10;j++){
     const sign=j%2?1:-1,a=x+sign*4.5,b=y-104-6*Math.floor(j/2);
     const open=market&&(!heat||j%3===0)&&(day<6||day>11||j%4!==0);
     if(open){
      person(a-sign*.47,b,j+10,'seller',-sign*PI/2,0);
      if(j%2===0)for(let k=-1;k<=1;k++){
       drum(a+sign*.22,b+k*1.15,z+.75,.33,.3,wood,6,8,.43);
       drum(a+sign*.22,b+k*1.15,z+1.05,.38,.26,k===1?0x987045:gold,5,8,.05)
      }
     }else box(a-sign*.19,b,z+.05,.12,4.18,2.47,0x916236,6);
     if(!daylight&&j%3===0)drum(a-sign*.26,b+1.98,z+1.78,.14,.27,gold,10,6,.08)
    }
    if(daylight&&day<20){
     person(x+20,y-82,45,'Cook',-.4,0);
     const trip=(t*.93+i*7)%23;
     person(x-15+Math.min(trip,23-trip),y-89,37,trip<11.5?'Water carrier':'Resident',trip<11.5?PI/2:-PI/2,t*4.6)
    }
   }
   const shrine=i===3||i===9;
   const count=day===20||!daylight?2:Math.round((shops?21:8)*crowd*(heat?.28:1)*(day>=14&&shrine?1.45:1));
   for(let j=0;j<count;j++){
    const f=(t*(.85+.4*rand(i,j))+j*27.63)%202;
    const a=x+(rand(j,6)-.5)*4,b=y-25-Math.min(f,202-f);
    const roles=['Visitor','Trader','Resident','Weaver','Visitor','Scribe','Resident','Merchant','Resident','Traveller'];
    const role=daylight&&day<20?roles[(j+3*i)%roles.length]:'Guard';
    person(a,b,j+30+i*73,role,f<101?PI:0,t*5+j)
   }
  });
  if(daylight&&City10.life)City10.wildlife(api,H,X,Y)
 };
})();
