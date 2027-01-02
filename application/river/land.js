'use strict';
const $=s=>document.querySelector(s),map=$('#map');
let ctx=map.getContext('2d',{alpha:false});
const {PI,cos,sin,abs,floor,round,sqrt,min,max}=Math,TAU=PI*2,tilt=.71;
const clamp=(x,a=0,b=1)=>min(b,max(a,x)),mix=(a,b,f)=>a+(b-a)*f;
const ease=t=>t*t*(3-2*t),ramp=(a,b,y)=>ease(clamp((y-a)/(b-a)));
const state={farms:true,forces:true,names:true,settled:true,routes:true,traces:false,wet:false,lock:false};
let Y=1656,K=.25,W,H,T=0,view={x:5400,y:14890,width:3990},ox,oy;
let seed=776;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const choose=a=>a[floor(rnd()*a.length)];
function near(x,y,r=250){
 const sx=ox+K*(x-view.x),sy=oy+K*tilt*(view.y-y),margin=r*K;
 return sx>=-margin&&sx<=W+margin&&sy>=-margin&&sy<=H+margin
}
function poly(points,color,stroke,w=1){
 ctx.beginPath();for(const [x,y,z=0] of points)ctx.lineTo(x,-y*tilt-z);
 if(color){ctx.closePath();ctx.fillStyle=color;ctx.fill()}
 if(stroke){ctx.lineWidth=w;ctx.strokeStyle=stroke;ctx.stroke()}
}
function route(path,color,w){poly(path,null,color,w)}
function oval(x,y,w,d,c,z=0){
 ctx.fillStyle=c;ctx.beginPath();ctx.ellipse(x,-y*tilt-z,w,d,0,0,TAU);ctx.fill()
}
function patch(x,y,w,d,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,-(y+d/2)*tilt,w,d*tilt)}
function interp(line,y){
 let a=0,b=line.length-1;
 if(y>=line[0][1])return line[0][0];
 if(y<=line[b][1])return line[b][0];
 while(b-a>1){const m=(a+b)>>1;if(line[m][1]>y)a=m;else b=m}
 return mix(line[a][0],line[b][0],(line[a][1]-y)/(line[a][1]-line[b][1]))
}
// The later axis follows low points in the local DSM, smoothed across engineering works.
const modern=[[4300,28000],[4900,21400],[5120,20500],[4790,19400],[5000,18100],[5200,17000],[5520,16380],[6020,15970],[7200,15500],[7920,15000],[8240,14200],[8120,13100],[7300,12000],[7370,11100],[7570,10000],[8000,9070],[8800,8000],[10480,7000],[11200,6000],[11800,5000],[12900,3900],[13460,3020],[15340,1000],[16000,0],[18700,-5300],[21900,-12000]];
const early=footprint.preferred,sultan=footprint['YAM-1526-CL'];
const mughal=[[4210,28000],[4950,21100],[5110,17800],[5310,16700],[5810,16120],[6480,15750],[6680,15500],[6520,15020],[6530,14660],[6880,13600],[6780,12760],[7080,10900],[6990,9800],[7530,8050],[8330,5950],[9780,4520],[12900,2840],[15500,-800],[18400,-5400],[22000,-12000]];
function axis(y,t=Y){
 let x=mix(interp(early,y),interp(sultan,y),ramp(-4500,1300,t));
 x=mix(x,interp(mughal,y),ramp(1350,1580,t));
 return mix(x,interp(modern,y),ramp(1710,1965,t))
}
const widthAt=y=>(156+23*sin(y*.006)+17*cos(y*.002))*(state.wet?1.85:1);
function landTexture(){
 const n=1600,img=document.createElement('canvas');img.width=img.height=n;
 const g=img.getContext('2d'),p=g.createImageData(n,n);
 const h=(x,y)=>heights.charCodeAt(y*401+x);
 seed=879;
 for(let j=0;j<n;j++){
  const y=j/4,b=floor(y),v=y-b,river=interp(modern,28000-25*j);
  for(let i=0;i<n;i++){
   const x=i/4,a=floor(x),u=x-a;
   const l=h(a,b),r=h(a+1,b),d=h(a,b+1),br=h(a+1,b+1);
   const z=mix(mix(l,r,u),mix(d,br,u),v),idx=(j*n+i)*4;
   const shade=clamp((r-l+d-l)*2.1,-19,21)+rnd()*12-6-(z%10<.52?7:0);
   const hill=ramp(38,100,z),plain=1-ramp(300,3200,abs(i*25-15000-river));
   p.data[idx]=220+shade-hill*76-plain*35;
   p.data[idx+1]=194+shade-hill*49-plain*12;
   p.data[idx+2]=144+shade-hill*42-plain*12;p.data[idx+3]=255
  }
 }
 g.putImageData(p,0,0);return img
}
const relief=landTexture(),terrain=[];
function heightAt(x,y){return heights.charCodeAt(clamp(round((28000-y)/100),0,400)*401+clamp(round((15000+x)/100),0,400))}
seed=665;
for(let i=0;i<42000;i++){
 const x=rnd()*29000-9500,y=rnd()*31000-8000,h=heightAt(x,y);
 if(h>47||rnd()<.19)terrain.push([x,y,20+rnd()*37,h>45?0:1,rnd()])
}
function inside(x,y,points){
 let yes=false;
 for(let i=0,j=points.length-1;i<points.length;j=i++){
  const [u,v]=points[i],[a,b]=points[j];
  if((v>y)!==(b>y)&&x<(a-u)*(y-v)/(b-v)+u)yes=!yes
 }
 return yes
}
const leaf=['#477051','#608051','#7c8b4b','#3c6a51','#8f9a56'];
function tree(x,y,s,a=0){
 if(s*K<.8)return;
 if(s*K<2.6){patch(x,y,s*1.7,s*2,leaf[floor(a*5)%5]);return}
 oval(x+s*.48,y-5,s*1.18,s*.5,'#4e492548');
 oval(x,y,s,s*.83,'#324e3d',s*.73);
 oval(x-s*.12,y,s*.91,s*.73,leaf[floor(a*5)%5],s*1.02);
 if(s*K>4)oval(x-s*.37,y,s*.48,s*.33,'#bdc37691',s*1.38)
}
function ground(){
 patch(3000,7000,150000,150000,'#dcc59b');
 ctx.drawImage(relief,-15000,-28000*tilt,40000,40000*tilt);
 seed=652;
 for(const [x,y,r,rock,a] of terrain){
  if(!near(x,y)||abs(x-axis(y))<widthAt(y)+55)continue;
  if(Y>=1639&&inside(x,y,circuit.city))continue;
  if(rock&&Y>-1000&&a<.53){
   if(Y<1920||x>8600||a<.14){
    ctx.save();ctx.translate(x,-y*tilt);ctx.rotate(.26*sin(x*.002)+.12);
    ctx.fillStyle=['#c88d4842','#999c444e','#748b4440','#f6d98479'][floor(a*7)];
    ctx.fillRect(-r*2,-r,r*4,r*1.8);ctx.restore()
   }
  }else if(!rock&&state.farms&&Y<1912&&a<.63){
   if(a<.25&&K>.062)poly([[x-r,y],[x,y+r*.3,13],[x+r*.55,y],[x,y-r*.53]],'#a39072');
   else tree(x,y,r*.49,a)
  }else tree(x,y,r,a)
 }
}
function traceLine(fn,low,high,step=60){
 const line=[];for(let y=high;y>=low;y-=step)line.push([fn(y),y]);return line
}
const channel='#328e97',sand='#efcf91',deep='#237680';
function sideChannel(year){
 return [[axis(16120,year),16120],[5710,15900],[5780,15620],[5970,15435],[6370,15350],[6380,14900],[6610,14100],[6840,13600],[6750,12850],[6970,11950],[axis(11350,year),11350]]
}
function river(){
 const lo=max(-12000,view.y-H/K/tilt-1200),hi=min(28000,view.y+H/K/tilt+1200);
 const rib=traceLine(y=>axis(y),lo,hi);
 const ribbon=(f,c)=>{
  const edge=sign=>rib.map(([x,y])=>[x+sign*widthAt(y)*f+11*sin(.009*y+sign),y]);
  poly([...edge(1),...edge(-1).reverse()],c)
 };
 ribbon(2.55,'#90a55d71');ribbon(1.55,sand);ribbon(1.04,'#f7edc3');ribbon(1,channel);ribbon(.69,'#2c808c');
 for(let y=Math.ceil(lo/27)*27;y<hi;y+=27){
  const x=axis(y),w=widthAt(y),f=sin(y*1.727);
  route([[x+f*w*.8,y],[x+f*w*.8+5,y+18]],'#f3ffed7a',max(1,1/K));
  if(y%1080===0)oval(x+w*.79,y,w*.15,54,sand)
 }
 // A spill channel winds between Salimgarh and the Red Fort. A remnant persists after the main flow shifts.
 const braid=ramp(1320,1546,Y)*(1-ramp(1911,1958,Y));
 if(braid>0){
  const arm=sideChannel(Y);
  route(arm,sand,151*braid);route(arm,channel,110*braid);
  if(Y>=1546)oval(6220,15650,263,103,'#d4b173')
 }
 if(Y>1911&&state.routes)route([[5300,16400],[5810,15630],[6350,15340],[6430,14620],[6760,12900],[6950,11120],[7160,9610],[7690,7870]],'#a47f58',48*ramp(1911,1965,Y));
}
function boats(){
 for(let j=0;j<73;j++){
  const y=((j*601+43000-T*(25+j%3*6))%43000+43000)%43000-13500;
  const x=axis(y)+.38*widthAt(y)*sin(j*9);
  if(!near(x,y)||K<.045)continue;
  if(state.routes&&((Y>=1866&&abs(y-15458)<67)||(Y>=2002&&abs(y-16390)<67)||
     (Y>=1955&&[9430,11700,13740,17150].some(n=>abs(y-n)<76))))continue;
  ctx.save();ctx.translate(x,-y*tilt);ctx.rotate(Math.atan2(axis(y+60)-axis(y-60),120*tilt));
  route([[-14,56],[0,12],[14,56]],'#f1edcfaa',2.4);
  oval(0,0,10,30,'#55362d');oval(0,0,7,22,'#edb566');oval(0,0,4,9,'#62362c');
  ctx.restore()
 }
}
function waterHistory(){
 if(!state.traces)return;
 ctx.save();ctx.setLineDash([7/K,5/K]);
 for(const [line,color] of [[mughal,'#963e26'],[sideChannel(1656),'#963e26'],[modern,'#005967'],...(Y<0?[[footprint.east,'#83519a']]:[])]){
  route(line,'#fff0cc',4.5/K);route(line,color,2.3/K)
 }
 ctx.restore()
}
