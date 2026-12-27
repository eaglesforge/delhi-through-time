'use strict';
// Delhi 5000 BCE v5. Fork this directory for another period.
// Reusable local meshes, metres (east, north, up). Instances share triangle lists.
const models=new Map();
function campMesh(type){
 if(models.has(type))return models.get(type);
 let faces=[],tan=[194,148,82],wood=[93,56,32],stone=[126,112,104],reed=[172,151,82];
 const tri=(a,b,c,color,shade=1)=>faces.push([a,b,c,color.map(v=>v*shade)]);
 function band(x,y,z,r,t,H,col,n=10,door=false,ratio=1,shift=0){
  let ring=(i,rad,h,dx)=>[x+dx+rad*Math.cos(i*2*Math.PI/n),y+ratio*rad*Math.sin(i*2*Math.PI/n),z+h];
  for(let i=0;i<n;i++){
   if(door&&Math.sin((i+.5)*2*Math.PI/n)<-.89)continue;
   let a=ring(i,r,0,0),b=ring(i+1,r,0,0),c=ring(i+1,t,H,shift),d=ring(i,t,H,shift),l=.78+.16*Math.cos(i*6.28/n)+.08*(i%2);
   tri(a,b,c,col,l);tri(a,c,d,col,l+.04);tri(d,c,[x+shift,y,z+H],col,.98)
  }
 }
 function pole(a,b,r,col=wood){
  for(let i=0;i<2;i++){
   let shift=p=>p.map((v,j)=>v+(i===j?r:0));
   tri(a,b,shift(b),col);tri(a,shift(b),shift(a),col)
  }
 }
 function hut(x,y,r){
  const c=type==='marsh'?reed:tan;
  band(x,y,-.09,r,r*.84,1.47,c,16,true);
  band(x,y,1.28,r*.94,r*.58,.68,c,20);band(x,y,1.89,r*.65,.14,.63,c,20);
  band(x,y,2.45,.16,.12,.24,wood);
  for(let i=0;i<16;i++){
   let a=i*Math.PI/8,X=Math.cos(a)*r,Y=Math.sin(a)*r;
   if(Math.sin(a)>-.89)pole([x+X,y+Y,-.09],[x+X*.84,y+Y*.84,1.38],.065);
   pole([x+X*.94,y+Y*.94,1.3],[x,y,2.53],.034)
  }
  band(x,y,.025,r*.87,r*.87,.018,wood);
 }
 function lean(x,y){
  for(let i=0;i<14;i++){
   let a=x-1.25+i*.18;
   pole([a,y+1,0],[a,y-1,1.65],.21,i%2?reed:tan)
  }
  for(let s of [-1,1])pole([x+s*1.16,y-1,-.08],[x+s*1.16,y-1,1.76],.09)
 }
 if(type==='family'){
  hut(0,0,2.06);
  for(let i=0;i<8;i++)pole([-.85+i*.16,.25,.045],[-.85+i*.16,1.3,.045],.17,i%2?tan:reed);
  band(1.18,-1.95,-.045,.16,.24,.39,reed,7);
  band(1.18,-1.95,.34,.19,.18,.02,wood,7);
 }else if(type==='fish'||type==='marsh'){
  hut(-8,1,2.1);hut(0,5,2.25);hut(8,1,2);
  if(type==='marsh'){hut(13,-6,1.95);hut(-13,-6,1.95)}
  for(let x of [-4,-1])pole([x,0,-.1],[x,0,1.6],.09);
  pole([-4,0,1.4],[-1,0,1.4],.1);
  for(let x=-3.75;x<-1;x+=.35)band(x,0,.89,.065,.015,.5,[156,135,104],6);
  for(let i=0;i<38;i++)band(5+i*.085,-3,-.08,.05,.04,1.05+.07*Math.sin(i),reed,4)
 }else if(type==='rock'){
  for(let i=-3;i<=3;i++)band(i,3,-.25,1.4,1.06,2.7+.3*Math.cos(i),stone,6);
  band(0,2,2.05,3.6,4.3,.89,stone,8,false,.71);band(0,2,2.93,4.3,2.8,1,stone,8,false,.71);
  band(-1,.1,0,1,1,.06,tan,8,false,.45)
 }else{lean(-2,2);if(type==='forest')lean(2,2)}
 for(let i=0;i<12;i++)band(.61*Math.cos(i*.524),-2+.61*Math.sin(i*.524),-.03,.145,.1,.18,stone,6);
 band(0,-2,-.025,.53,.47,.08,[64,43,30]);
 for(let i=0;i<8;i++)pole([1.3,-2+i*.097,0],[2.4,-2+i*.097,.09],.09);
 for(let i=0;i<(type==='stone'?42:7);i++){
  let r=i<4?.19:i<8?.08:.012;
  band(-1.9+Math.cos(i*4)*1.3,-3+Math.sin(i*8)*.7,-.004,r,r*.42,r,stone,5)
 }
 if(!['stone','rock'].includes(type))for(let x of [2,2.7,3.45]){
  band(x,-.5,-.05,.22,.34,.5,tan);
  band(x,-.5,.45,.29,.23,.1,[100,113,54],7)
 }
 if(type==='fish'){
  for(let i=0;i<11;i++)band(-5+.48*Math.cos(i*.571),-2+.48*Math.sin(i*.571),-.025,.14,.095,.15,stone,6);
  band(-5,-2,-.02,.45,.41,.08,[72,51,39]);
  for(let i=0;i<4;i++)pole([3+i*.12,1,.04],[3.6+i*.12,3,.08],.045);
  faces=faces.map(([a,b,c,col])=>[...[a,b,c].map(([x,y,z])=>[y,-x,z]),col])
 }
 if(type==='fish'){
  for(let i=0;i<3;i++){
   let x=1.5+i*.38;
   band(x,2,.01,.17,.23,.41,reed,9);
   band(x,2,.4,.21,.18,.035,wood,9)
  }
  for(let i=0;i<11;i++){
   const x=-6+i*.23;
   pole([x,3,0],[x,3.3,1.85],.06);
   if(i<10)pole([x,3.3,1.75],[x+.23,3.3,1.75],.04)
  }
  for(let i=0;i<6;i++)pole([-5.8,3.08+i*.035,.42+i*.19],[-3.8,3.08+i*.035,.42+i*.19],.022,reed);
  for(let i=0;i<6;i++)pole([-2.28,-.18+.07*i,.09],[-1.72,.18-.07*i,.13],.075)
 }
 models.set(type,faces);return faces
}
function fishingGround(e,n,time){
 const a=riverInfo.cases[course]?.find(p=>p.model==='fish');
 if(!a||!$('human').checked)return 0;
 const x=a.n-n,y=e-a.e;
 if(x*x+y*y>160*160)return 0;
 const trail=Math.abs(x+.9*Math.sin(y*.19)+.4*Math.sin(y*.39));
 const path=y<0&&y>-150?clamp(1.65-trail,0,1):0;
 const yard=clamp(1.7-Math.hypot(x/9,y/6),0,1);
 return Math.max(path,yard)
}
function smokeAndEmbers(rgb,eye,sn,cs,line,time){
 if(!$('human').checked||course===2||zoom>80)return;
 for(const p of riverInfo.cases[course]){
  if(!p.model)continue;
  const east=p.e-(p.model==='fish'?2:0),north=p.n-(p.model==='fish'?0:2);
  const x=east-left-(px+.5)*cell,y=north-topY+(py+.5)*cell;
  const d=x*sn+y*cs;
  if(d<1||d>130||Math.abs(x*cs-y*sn)>d*1.2)continue;
  let scale=f/d,base=line+(eye-height(px+x/cell,py-y/cell))*scale,mid=w/2+(x*cs-y*sn)*scale;
  function puff(X,Y,R,T,col,opacity){
   let cx=mid+X*scale,cy=base-Y*scale,rx=Math.max(1,R*scale),ry=Math.max(1,T*scale);
   for(let j=Math.max(0,Math.floor(cy-ry));j<Math.min(h,cy+ry);j++)
    for(let i=Math.max(0,Math.floor(cx-rx));i<Math.min(w,cx+rx);i++){
     const idx=j*w+i;if(depth[idx]<d-.34)continue;
     const t=1-((i-cx)/rx)**2-((j-cy)/ry)**2;
     if(t<=0)continue;
     for(let k=0;k<3;k++)rgb[4*idx+k]+=opacity*t*(col[k]-rgb[4*idx+k])
    }
  }
  for(let i=0;i<15;i++){
   let s=(i/15+time*.21)%1;
   puff((.95*s*s+.13*Math.sin(s*9+time))*cs,.5+s*3.7,.14+s*.53,.35+.53*s,[177,168,151],.18*(1-s))
  }
  puff(0,.21,.85,.6,[255,113,28],.32);
  for(let i=0;i<9;i++){
   let a=i*5.7+time*7,q=.18+.08*Math.sin(a);
   puff(.22*Math.cos(i*3)+.035*Math.sin(a),q+.06,.10,q,[255,112,14],.94);
   puff(.2*Math.cos(i*3),.16,.07,.11,[255,225,105],.95)
  }
 }
}
function renderCamps(rgb,eye,sn,cs,line,lum){
 if(!$('human').checked||course===2||zoom>260)return;
 for(let p of (typeof shelterInstances==='function'?shelterInstances():riverInfo.cases[course])){
  if(!p.model)continue;
  let dx=p.e-left-(px+.5)*cell,dy=p.n-topY+(py+.5)*cell;
  if(Math.hypot(dx,dy)>300)continue;
  const ca=Math.cos(p.rotation||0)*(p.scale||1),sa=Math.sin(p.rotation||0)*(p.scale||1);
  const project=([x,y,z])=>{
   if(p.model==='family'){const xx=x*ca-y*sa;y=x*sa+y*ca;x=xx;z*=p.scale}
   let a=dx+x,b=dy+y,d=a*sn+b*cs;
   if(d<.09)return null;
   let base=height(px+a/cell,py-b/cell);
   return [w/2+(a*cs-b*sn)*f/d,line+(eye-base-z)*f/d,1/d]
  };
  for(let [v1,v2,v3,col] of campMesh(p.model)){
   let A=project(v1),B=project(v2),C=project(v3);if(!A||!B||!C)continue;
   let [a,b,c]=A,[d,e,g]=B,[i,j,k]=C;
   let det=(e-j)*(a-i)+(i-d)*(b-j);if(Math.abs(det)<.01)continue;
   let x0=Math.max(0,Math.floor(Math.min(a,d,i))),x1=Math.min(w-1,Math.ceil(Math.max(a,d,i)));
   let y0=Math.max(0,Math.floor(Math.min(b,e,j))),y1=Math.min(h-1,Math.ceil(Math.max(b,e,j)));
   for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){
    let u=((e-j)*(x-i)+(i-d)*(y-j))/det,v=((j-b)*(x-i)+(a-i)*(y-j))/det;
    if(u<0||v<0||u+v>1)continue;
    let distance=1/(u*c+v*g+(1-u-v)*k),idx=y*w+x;
    if(depth[idx]<distance)continue;
    depth[idx]=distance;
    for(let q=0;q<3;q++)rgb[idx*4+q]=col[q]*lum
   }
  }
 }
}
