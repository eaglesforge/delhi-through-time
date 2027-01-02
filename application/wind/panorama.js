'use strict';
// Bounded lookahead. Keep the previous bank until it leaves the viewport.
const scenery=new Map(),epochs=new Map(),pending=new Set();
let painter=null;
function dispose(art){for(const layer of Object.values(art))layer.close?.()}
function keep(i){
 return Math.abs(i-index)<=1||i===glide?.from
}
function clean(){
 for(const [i,art] of scenery)if(!keep(i)){
  dispose(art);scenery.delete(i);epochs.delete(i)
 }
}
function drawArt(i){
 const c=chapters[i],n=years.indexOf(c.year);
 return n<0?district(c):paintBanks(n)
}
function accept(i,art){
 pending.delete(i);
 if(!keep(i)||scenery.has(i)){dispose(art);return}
 scenery.set(i,art)
}
function fallback(){
 painter?.terminate();painter=null;
 const requests=[...pending];pending.clear();
 requests.forEach(prepare)
}
if(typeof Worker!=='undefined'&&typeof OffscreenCanvas!=='undefined'&&location.protocol!=='file:'){
 try{
  painter=new Worker('scenery-worker.js?v=95107BFA1B5FFCCD');
  painter.onmessage=({data})=>accept(data.i,data.art);
  painter.onerror=e=>{console.warn(e.message);e.preventDefault();fallback()}
 }catch{painter=null}
}
function prepare(i){
 if(!chapters[i]||pending.has(i)||scenery.has(i)||reduced)return;
 pending.add(i);
 if(painter)painter.postMessage({i,c:chapters[i],era:years.indexOf(chapters[i].year)});
 else (window.requestIdleCallback||window.setTimeout)(()=>{
  if(!keep(i)||scenery.has(i)){pending.delete(i);return}
  accept(i,drawArt(i))
 })
}
function artAt(i){
 if(!scenery.has(i))scenery.set(i,drawArt(i));
 return scenery.get(i)
}
const feather=190;
const stride=()=>Math.max(1080,span+feather+70);
const smooth=f=>{const u=clamp(f,0,1);return u*u*(3-2*u)};
const routeX=()=>index*stride()+camera;
let glide=null,joined=false,skyOffset=0;
const overlay=surface(1,1);
let sunX,sunY,skyPosition,sceneCamera;
// Each pan straddles the date change. Its two halves share the same curve,
// so the camera crosses the boundary at speed and stops only at the landmark.
const landmarkHold=5;
const arrival=(duration-landmarkHold)/2;
const departure=duration-arrival;
function tourCamera(){
 if(reduced)return 1800;
 if(index>0&&elapsed<arrival)
  return 1800-stride()*smooth((arrival-elapsed)/(2*arrival));
 if(index<chapters.length-1&&elapsed>departure)
  return 1800+stride()*smooth((elapsed-departure)/(2*arrival));
 return 1800
}
function pair(){
 const d=stride();
 if(glide){
  const {from,x,sign,progress}=glide;
  const u=smooth(progress),dist=glide.dist;
  const a=x+sign*dist*u,b=1800+sign*dist*(u-1);
  return sign>0?[from,a,index,b]:[index,b,from,a]
 }
 if(!joined||reduced)return [index,camera];
 if(camera>1800&&index<chapters.length-1)return [index,camera,index+1,camera-d];
 if(camera<1800&&index>0)return [index-1,camera+d,index,camera];
 return [index,camera]
}
function lighting(a,b,f){
 // Interpolate solar position directly so evening to dawn never flashes through noon.
 const h=i=>i===index?+hour.value:(epochs.get(i)?.hour??chapters[i].hour);
 const ha=h(a),hb=h(b);
 const day=t=>clamp(Math.min(t-6,18.5-t)/4,0,1);
 const dusk=t=>clamp(Math.max(6.5-t,t-18)/2,0,1);
 const sx=t=>.31+.18*cos((t-6)*PI/6);
 light=mix(day(ha),day(hb),f);night=mix(dusk(ha),dusk(hb),f);
 sunX=span*mix(sx(ha),sx(hb),f);
 sunY=mix(342,Math.max(topY+95,100),light)-night*108
}
function paintView(i,x,output){
 const c=chapters[i],n=years.indexOf(c.year);
 if(!epochs.has(i)){
  // Let a train reach the landmark as the camera does, even when it entered at the edge.
  const lead=drifting&&i>index?(duration*1.5-elapsed)/speed:0;
  epochs.set(i,{start:time+lead,hour:c.hour})
 }
 sceneStart=epochs.get(i).start;sceneCamera=x;
 const art=artAt(i);
 ctx=output;ctx.setTransform(scale,0,0,scale,0,-topY*scale);
 paintScene(art,c,n,x)
}
const caption=$('section');
function captionMotion(){
 const before=index>0?elapsed:duration;
 const after=index<chapters.length-1?duration-elapsed:duration;
 const f=drifting&&!paused&&!reduced?smooth(Math.min(before,after)/Math.min(1.65,.72*speed)):1;
 caption.style.opacity=f;
 caption.style.transform=f===1?'':('translateY('+(before<after?1:-1)*(1-f)*9+'px)')
}
function render(){
 if(index<0||!scale)return;
 captionMotion();
 const [a,x,b=a,y=x]=pair();
 // Both live views share the same physical seam and the same animated sky.
 const edge=span/2+1800-(x+y)/2;
 const blend=a!==b?smooth(.5+(span/2-edge)/(span*.88)):0;
 lighting(a,b,blend);
 skyPosition=glide?glide.sky+glide.sign*glide.dist*smooth(glide.progress):routeX()+skyOffset;
 if(a===b||edge>=span+feather/2){paintView(a,x,screenCtx);return}
 if(edge<=-feather/2){paintView(b,y,screenCtx);return}
 paintView(a,x,screenCtx);
 const second=overlay.getContext('2d');
 paintView(b,y,second);
 second.save();second.globalCompositeOperation='destination-in';
 const mask=second.createLinearGradient(edge-feather/2,0,edge+feather/2,0);
 for(let k=0;k<=8;k++)mask.addColorStop(k/8,'rgba(0,0,0,'+smooth(k/8)+')');
 second.fillStyle=mask;second.fillRect(0,topY,span,bottom-topY);
 second.restore();
 screenCtx.save();screenCtx.resetTransform();screenCtx.drawImage(overlay,0,0);screenCtx.restore();
 ctx=screenCtx
}
