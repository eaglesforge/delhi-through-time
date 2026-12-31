/* Offline illustration. Equinoctial sun path at Delhi latitude; time is
   apparent solar time, not a dated astronomical or weather reconstruction. */
(()=>{
'use strict';
const tau=2*Math.PI, clamp=x=>Math.max(0,Math.min(1,x)),smooth=t=>t*t*(3-2*t);
const mix=(a,b,t)=>a+(b-a)*t, blend=(a,b,t)=>a.map((v,i)=>mix(v,b[i],t));
const bytes=new Uint8Array(new Uint32Array([1]).buffer);
const pack=bytes[0] ? (r,g,b)=>0xff000000|r|g<<8|b<<16 : (r,g,b)=>r<<24|g<<16|b<<8|255;
let seed=40815;
function rnd(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
const cloud=new Float32Array(512*512);
for(let size=8,gain=.52;size<=256;size*=2,gain*=.52){
 const noise=Float32Array.from({length:size*size},rnd);
 for(let y=0;y<512;y++){
  const v=y*size/512,j=v|0,k=(j+1)%size,t=smooth(v-j);
  for(let x=0;x<512;x++){
   const u=x*size/512,i=u|0,l=(i+1)%size,s=smooth(u-i);
   cloud[y*512+x]+=gain*mix(mix(noise[j*size+i],noise[j*size+l],s),mix(noise[k*size+i],noise[k*size+l],s),t);
  }
 }
}
const stars=Array.from({length:920},()=>[tau*rnd(),rnd()*1.4,.32+.68*rnd()]);
window.drawSky=function({rgb,w,h,line,yaw,f,time=0,hour=12,quality=1}){
 const solar=window.Lodi?.sunAt(hour);
 const a=(hour-12)*tau/24,lat=.4994,up=solar?.up??Math.cos(a)*Math.cos(lat);
 const sunAz=solar?Math.atan2(solar.east,solar.north):Math.atan2(-Math.sin(a),-Math.cos(a)*Math.sin(lat)),rel=sunAz-yaw;
 const sunX=Math.sin(rel),forward=Math.cos(rel),sunY=Math.max(0,up);
 const day=smooth(clamp((up+.13)/.43)),twilight=Math.exp(-((up-.02)**2)/.018);
 const light=.105+.895*smooth(clamp((up+.115)/.6))**.55;
 const haze=blend(blend([25,37,58],[228,224,203],day),[255,160,94],twilight*.90);
 const high=blend(blend([5,11,27],[57,125,181],day),[93,82,128],twilight*.52);
 const milky=blend(blend([16,26,49],[152,196,215],day),[210,117,111],twilight*.75);
 const lit=blend(blend([34,43,61],[255,252,238],day),[255,189,131],twilight);
 const dark=blend(blend([18,26,43],[159,177,183],day),[119,93,108],twilight);
 const pixels=new Uint32Array(rgb.buffer,rgb.byteOffset,w*h);
 const horizon=Math.min(h,Math.max(0,Math.ceil(line)));
 pixels.fill(pack(...haze),horizon*w);
 if(horizon===0)return {light,sunX,haze,sunY};
 const cs=Math.cos(yaw),sn=Math.sin(yaw),step=[4,2,1][quality]||2;
 const rowStep=[3,2,1][quality]||2;
 for(let y=0;y<horizon;y+=rowStep){
  const z=(line-y)/f,t=1-Math.exp(-z*2.8),m=2*t*(1-t),u=(1-t)**2;
  const r=haze[0]*u+milky[0]*m+high[0]*t*t,g=haze[1]*u+milky[1]*m+high[1]*t*t,b=haze[2]*u+milky[2]*m+high[2]*t*t;
  const start=y*w,end=start+w;
  pixels.fill(pack(r,g,b),start,end);
  if(z<.019){pixels.fill(pack(r,g,b),end,Math.min(end+w*(rowStep-1),horizon*w));continue}
  const mag=49/(z+.035),dx=cs*mag/f,dy=sn*mag/f;
  const x0=(sn-.5*w*cs/f)*mag+time*.87,y0=(-cs-.5*w*sn/f)*mag+time*.32;
  const opacity=.92*smooth(clamp((z-.019)*7));
  for(let x=0;x<w;x+=step){
   const i=x0+x*dx,j=y0+x*dy,X=Math.floor(i),Y=Math.floor(j);
   const p=(X&511),q=(X+1)&511,row=(Y&511)<<9,n=((Y+1)&511)<<9;
   const density=mix(mix(cloud[row+p],cloud[row+q],i-X),mix(cloud[n+p],cloud[n+q],i-X),j-Y);
   if(density<.53)continue;
   const al=opacity*smooth(clamp((density-.53)*8));
   const shade=clamp((density-.57)*3.3);
   const col=pack(mix(r,mix(lit[0],dark[0],shade),al),mix(g,mix(lit[1],dark[1],shade),al),mix(b,mix(lit[2],dark[2],shade),al));
   for(let k=start+x;k<Math.min(end,start+x+step);k++)pixels[k]=col;
  }
  for(let j=1;j<rowStep&&y+j<horizon;j++)pixels.copyWithin(start+j*w,start,end);
 }
 if(up<-.06){
  for(const [az,alt,shine] of stars){
   const facing=Math.cos(az-yaw);if(facing<.7)continue;
   const x=Math.round(w/2+f*Math.sin(az-yaw)/facing),y=Math.round(line-f*alt/facing);
   if(x<0||x>=w||y<0||y>=horizon)continue;
   const k=(x+y*w)*4,lum=185*shine*clamp((-up-.06)*6)*clamp(alt*5);
   rgb[k]+=lum;rgb[k+1]+=lum;rgb[k+2]+=lum;
  }
 }
 // Sun and an illustrative opposing moon. Clip both to the apparent horizon.
 const moon=up<-.05,axis=moon?-forward:forward;
 if(axis>.48){
  const X=w*.5+f*sunX/forward,Y=line-f*up/(Math.sqrt(1-up*up)*forward);
  const radius=f*(moon?.011:.013),span=f*(moon?.12:.48),strength=moon?.24:.78;
  for(let y=Math.max(0,Math.floor(Y-span));y<Math.min(horizon,Y+span);y++){
   for(let x=Math.max(0,Math.floor(X-span));x<Math.min(w,X+span);x++){
    const d2=(x-X)**2+(y-Y)**2;if(d2>span*span)continue;
    const disc=clamp(radius+.5-Math.sqrt(d2));
    const gl=(1-d2/(span*span))**2*strength/(1+d2/(span*span)*38);
    const k=(y*w+x)*4;
    rgb[k]=mix(rgb[k]+gl*(moon?50:112),moon?221:255,disc);
    rgb[k+1]=mix(rgb[k+1]+gl*(moon?63:74),moon?230:252,disc);
    rgb[k+2]=mix(rgb[k+2]+gl*(moon?96:31),moon?238:218,disc);
   }
  }
 }
 return {light,sunX,haze,sunY}
};
// User gesture only. All sound comes from generated, band-limited noise.
let audio,master,river,active=false,lastWet=0,suspendTimer;
window.ambience=function(on,wet=0){
 if(!on&&!audio)return;
 const Audio=window.AudioContext||window.webkitAudioContext;
 if(!Audio)return;
 if(!audio){
  audio=new Audio();master=audio.createGain();master.gain.value=0;master.connect(audio.destination);
  if(typeof City10!=='undefined'&&City10.attachAudio)City10.attachAudio(audio,master);
  function noise(hz,q,amp,rate){
   const buf=audio.createBuffer(1,audio.sampleRate*7,audio.sampleRate),d=buf.getChannelData(0);
   for(let i=0;i<d.length;i++)d[i]=rnd()*2-1;
   const src=audio.createBufferSource(),filter=audio.createBiquadFilter(),gain=audio.createGain(),level=audio.createGain(),mod=audio.createOscillator(),depth=audio.createGain();
   src.buffer=buf;src.loop=true;filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=q;
   gain.gain.value=amp;mod.frequency.value=rate;depth.gain.value=amp*.33;mod.connect(depth).connect(gain.gain);
   src.connect(filter).connect(gain).connect(level).connect(master);mod.start();src.start();return level
  }
  noise(235,.64,.19,.093);noise(1450,.82,.022,.22);river=noise(720,.45,.15,.47);
  river.gain.value=0;
 }
 if(active!==!!on){
  active=!!on; clearTimeout(suspendTimer);
  if(active&&audio.state==='suspended')audio.resume().catch(()=>{});
  master.gain.setTargetAtTime(active?.72:0,audio.currentTime,.11);
  if(!active)suspendTimer=setTimeout(()=>audio.suspend().catch(()=>{}),800);
 }
 const amount=clamp(Number(wet)||0);
 if(Math.abs(lastWet-amount)>.01){
  river.gain.setTargetAtTime(amount,audio.currentTime,.4);
  lastWet=amount;
 }
};
})();
