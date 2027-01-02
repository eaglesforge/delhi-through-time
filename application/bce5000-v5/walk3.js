'use strict';
// Delhi 5000 BCE v5. Fork this directory for another period.
const $=k=>document.getElementById(k),cv=$('scene'),ctx=cv.getContext('2d',{alpha:false}),cell=100000/3334,left=667987.25318051,topY=3217131.1974889,clamp=(x,a,b)=>Math.max(a,Math.min(x,b)),query=new URLSearchParams(location.search);
let w,h,f,im,depth,px,py,zoom=180,yaw=2.8,pitch=-.20,dirty=true,flying=true,held={},mouse,home,atlas=[],source=[],pending=new Set,clock=0,slow=0,quality=.68,season=1,off=0;
function resize(){let m=Math.min(1,1100*quality/innerWidth,740*quality/innerHeight);w=cv.width=Math.round(innerWidth*m);h=cv.height=Math.round(innerHeight*m);f=w*.74;im=ctx.createImageData(w,h);depth=new Float32Array(w*h);dirty=true}
const ceiling=12000;
function speed(){return flying?Math.min(1800,160+zoom*.21):2.8}
function altitude(value){
 const before=zoom;zoom=clamp(value,4,ceiling);
 const tilt=z=>Math.min(.48,Math.max(0,Math.log(z/800)*.18));
 pitch=clamp(pitch+tilt(before)-tilt(zoom),-1.04,.4);
 if((before>1050)!==(zoom>1050))load();
 dirty=true
}
function byte(x,y,k){
 const a=atlas[(y>>9)*7+(x>>9)];return a?a[(((y&511)*512+(x&511))*8)+k]:0
}
function height(x,y){
 let i=x|0,j=y|0,u=x-i,v=y-j;
 return ((1-u)*elev(i,j)+u*elev(i+1,j))*(1-v)+((1-u)*elev(i,j+1)+u*elev(i+1,j+1))*v
}
function mixval(x,y,k){
 let i=x|0,j=y|0,u=x-i,v=y-j;
 return ((1-u)*byte(i,j,k)+u*byte(i+1,j,k))*(1-v)+((1-u)*byte(i,j+1,k)+u*byte(i+1,j+1,k))*v
}
function rand(i,j){let n=Math.imul(i,374761393)+Math.imul(j,668265263)|0;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296}
let rivers=[],gullies=[],course=0,riverInfo,showWater=true,site='',detail=1,hour=17.5,cycle=false,sound=false,elapsed=0,lastDraw=0,frames=0,mark=0;
const waterAt=(i,j,k=0)=>{
 const a=rivers[(j>>9)*7+(i>>9)];
 if(!a||course===2)return 0;
 if(a.april)return a.data[((j&511)*512+(i&511))*2+k];
 const p=(((j&511)*512+(i&511))*4)+course*2,v=a.data[p+k];
 if(i<1300&&a.data[p+1]>=218)return k?v:Math.max(1,v-(2-season)*3);
 return v
};
function water(x,y){return showWater?riverValue(x,y,0):0}
function riverValue(x,y,k){
 let i=x|0,j=y|0,u=x-i,v=y-j;
 return ((1-u)*waterAt(i,j,k)+u*waterAt(i+1,j,k))*(1-v)+((1-u)*waterAt(i,j+1,k)+u*waterAt(i+1,j+1,k))*v
}
function runoff(x,y){
 let i=x|0,j=y|0,a=gullies[(j>>9)*7+(i>>9)];
 return a?a[(j&511)*512+(i&511)]/255:0
}
function elev(i,j){
 const a=rivers[(j>>9)*7+(i>>9)];
 if(a&&!a.april&&course<2){
  const p=((j&511)*512+(i&511))*2+course,z=a.z[p];
  if(z!==0&&i<1300&&a.data[p*2+1]>=218)return z-.1*(showWater?Math.min((2-season)*3,a.data[p*2]-1):a.data[p*2]-1);
  if(z!==0)return showWater?z:z-Math.max(0,a.data[p*2]-1)*.1
 }
 return (byte(i,j,off)+256*byte(i,j,off+1))*.1
}
async function grid(path,length){
 let r=await fetch('../tiles/'+path+'.bin?v=62DE383565644A00');if(!r.ok)throw Error(path);
 let b=await r.arrayBuffer();if(b.byteLength!==length)throw Error(path);return b
}
function load(){
 const i=px>>9,j=py>>9,ids=Array.from({length:49},(_,k)=>k);
 const dist=k=>Math.max(Math.abs(k%7-i),Math.abs((k/7|0)-j));
 for(const id of ids.sort((a,b)=>dist(a)-dist(b))){
  if(zoom<=1050&&dist(id)>1){atlas[id]=rivers[id]=gullies[id]=null;continue}
  if(atlas[id]||pending.has(id))continue;
  pending.add(id);
  let key=id%7+'_'+(id/7|0),river=riverInfo.tiles.includes(key);
  Promise.all([grid('bce5000/t_'+key,2097152),grid('gullies/'+key,262144),...(river?[grid('bce5000/'+key,1048576),grid('bce5000/h_'+key,2097152)]:[])]).then(([b,g,a,z])=>{
   revision++;atlas[id]=new Uint8Array(b);gullies[id]=new Uint8Array(g);if(a)rivers[id]={data:new Uint8Array(a),z:new Float32Array(z)};
   if(window.Lodi)rivers[id]=Lodi.prepareTile(id,atlas[id]);
   dirty=true
  }).catch(e=>{$('message').textContent='Missing field data: '+e.message}).finally(()=>pending.delete(id))
 }
}
function noise(x,y){
 let i=Math.floor(x),j=Math.floor(y),a=x-i,b=y-j;
 a=a*a*(3-2*a);b=b*b*(3-2*b);
 return (rand(i,j)*(1-a)+rand(i+1,j)*a)*(1-b)+(rand(i,j+1)*(1-a)+rand(i+1,j+1)*a)*b
}
function goSite(k){
 if(k.startsWith('visit'))return visit(k.slice(5));
 $('visit').value='';
 if(course===2){course=0;$('course').value='0'}
 let p=riverInfo.sites[k==='bank'?(course?'east':'preferred'):'jheel'];
 jump(p.e,p.n);site=k;yaw=p.yaw+.25;flight(false);pitch=-.08;$('guide').hidden=true;
 $('places').value=k;dirty=true
}
let groundCache,previousView,revision=0;
function render(){
 let level=height(px,py);if(!level)return;
 $('message').textContent='';
 const time=elapsed,cs=Math.cos(yaw),sn=Math.sin(yaw),eye=level+zoom,line=h*.5+f*Math.tan(pitch),rgb=im.data;
 const far=(flying?Math.min(78000,3200+zoom*6.2):2100)*(zoom>1000?1:[.64,1,1.38][detail]);
 depth.fill(Infinity);
 const {light,sunX,haze,sunY}=drawSky({rgb,w,h,line,yaw,f,time,hour,quality:detail});
 const bit=1<<season,delta=(season-1)*.16,edge=new Int32Array(w).fill(h),sunCol=w*(.5+sunX*.74);
 const canopy=+$('trees').checked;
 const view=[canopy,revision,w,h,px,py,zoom,yaw,pitch,hour,season,off,course,showWater,detail].join('/');
 const cached=groundCache?.view===view;
 const wetFrame=cached?groundCache.wet:new Uint8Array(w*h);
 if(cached){
  depth.set(groundCache.z);
  const pixels=new Uint32Array(rgb.buffer),base=groundCache.base;
  for(let i=0;i<depth.length;i++)if(depth[i]!==Infinity)pixels[i]=base[i];
 }else{
 const lum=.13+.87*light,heat=light*(1-sunY);
 const solar=window.Lodi?.sunAt(hour);
 const nearRiver=course<2,coarse=[1.5,1,.78][detail];
 // In flight, shorten near samples where one depth step spans several rows.
 const aerial=window.Lodi&&zoom>30,spacing=2.3/(zoom*f);
 function stride(d){
  const step=coarse*(d>2200?Math.min(49,Math.max(22,d*.003)):Math.min(26,.17+d*.022));
  return aerial?Math.min(step,Math.max(step*.26,d*d*spacing)):step
 }
 for(let d=Math.max(.7,(zoom-220)*.32);d<far;d+=stride(d)){
  let scale=f/d,fade=Math.min(1,(d/far)**1.17),u=1-fade;
  const du=cs/(cell*scale),dv=sn/(cell*scale);
  let x=px+sn*d/cell-du*w*.5,y=py-cs*d/cell-dv*w*.5;
  for(let col=0;col<w;col++,x+=du,y+=dv){
   if(!edge[col]||x<0||y<0||x>=3333||y>=3333)continue;
   let i=x|0,j=y|0,z=height(x,y);if(!z)continue;
   let v=Math.max(0,Math.floor(line+(eye-z)*scale));if(v>=edge[col])continue;
   let c=clamp(mixval(x,y,4)/255+delta,0,1),rock=mixval(x,y,5)/255;
   const X=x*cell,Y=y*cell,close=d<180,rough=close?noise(X*.37,Y*.37):.5;
   let wet=nearRiver?riverValue(x,y,0):0;
   let bank=nearRiver?riverValue(x,y,1)/255:0;
   let damp=bank>.05,sand=clamp((bank-.72)*3.8,0,1);
   let seep=season===2&&showWater?runoff(x,y):0;
   let channel=seep>0&&Math.abs(noise(x*1.7,y*1.7)-.5)<.062*seep;
   let waterPixel=showWater&&((solar||zoom<2000?wet>1.5:waterAt(Math.round(x),Math.round(y))>1)||channel);
   let tone=.76+mixval(x,y,7)/540;
   let r,g,b;
   if(waterPixel){
    let deep=channel?.1:clamp((wet-1)/25,0,1);
    r=107-80*deep;g=155-72*deep;b=142-43*deep;
   }else{
    let dirt=clamp((noise(x*.52,y*.52)+rough*.24-.48)*2.8,0,1);
    let soil=close?noise(X*2.1,Y*2.1):.5;
    let band=rock>.08?Math.sin(Y*1.6+X*.87+rough*3+z*5):0;
    tone+=(rough-.5)*.18+(soil-.5)*.10+band*rock*.14;
    if(damp)c=Math.min(.96,c+.28*bank);
    let red=210-114*c,green=188-67*c,blue=122-68*c;
    let stone=clamp(rock*1.2+(rough-.55)*rock,0,1);
    let patch=dirt*(1-c)*.56;
    r=red+(174-red)*patch;g=green+(137-green)*patch;b=blue+(93-blue)*patch;
    r+=(152-r)*stone;g+=(136-g)*stone;b+=(127-b)*stone;
    r+=(223-r)*sand;g+=(198-g)*sand;b+=(145-b)*sand;
    if(seep){tone*=.87;r*=.86}
   }
   if(zoom>100&&!waterPixel){
    const radius=zoom>1500?5:1;
    if(i>radius&&j>radius&&i<3333-radius&&j<3333-radius){
     if(solar){
      // Sample the continuous surface along the sun vector. Integer cell
      // gradients left a visible 30 m checkerboard on the ridge.
      const dx=solar.east*radius,dy=-solar.north*radius;
      const slope=height(x-dx,y-dy)-height(x+dx,y+dy);
      tone+=clamp(slope*.031/radius,-.19,.19)*Math.min(1,zoom/600);
      if(d<1800)tone+=(noise(X*.064,Y*.064)-.5)*.079*(1-d/1800)
     }else{
      const east=elev(i+radius,j)-elev(i-radius,j),south=elev(i,j+radius)-elev(i,j-radius);
      const azimuth=(hour-12)*Math.PI/12;
      tone+=clamp((east*Math.sin(azimuth)-south*.45)*.064/radius,-.24,.22)*Math.min(1,zoom/600)
     }
    }
    let woodland=canopy*clamp((noise(x*.044,y*.044)*.72+noise(x*.013,y*.013)*.28+c*.44-.58)*3,0,1)*(1-sand)*(1-rock);
    r*=1-.38*woodland;g*=1-.21*woodland;b*=1-.34*woodland;
   }
   if(!waterPixel&&close&&course<2&&$('human').checked){
    const wear=fishingGround(left+X+cell*.5,topY-Y-cell*.5,time)*(.68+.24*rough);
    r+=(181-r)*wear;g+=(135-g)*wear;b+=(87-b)*wear
   }
   let shade=tone*lum*u;
   r=r*shade*(1+heat*.1)+haze[0]*fade;g=g*shade+haze[1]*fade;b=b*shade*(1-heat*.20)+haze[2]*fade;
   for(let yy=v;yy<edge[col];yy++){
    let p=yy*w+col,k=p*4;depth[p]=d;
    if(waterPixel){
     wetFrame[p]=1;rgb[k]=r;rgb[k+1]=g;rgb[k+2]=b;continue
    }
    let grain=0;
    if(d<45){
     let dd=(eye-z)*f/Math.max(1,yy-line),xx=X+(dd-d)*(sn+cs*(col-w*.5)/f),yy0=Y+(dd-d)*(-cs+sn*(col-w*.5)/f);
     let peb=rand(Math.floor(xx*9),Math.floor(yy0*9));
     grain=(rand(Math.floor(xx*17),Math.floor(yy0*17))-.5)*31+(rand(Math.floor(xx*84),Math.floor(yy0*84))-.5)*27;
     if(peb>.967&&d<18){
      let ax=xx*9%1-.5,ay=yy0*9%1-.5;
      if(ax*ax+ay*ay*1.9<.12)grain-=48+ay*120
     }
    }
    rgb[k]=r+grain*lum;rgb[k+1]=g+grain*lum;rgb[k+2]=b+grain*lum
   }
   edge[col]=v
  }
 }
 groundCache=previousView===view?{view,wet:wetFrame,z:depth.slice(),base:new Uint32Array(rgb.buffer).slice()}:null;
 previousView=view;
 }
 const oldDepth=groundCache?.z??depth.slice();
 drawFlora({w,h,f,depth,rgb,px,py,cs,sn,cell,eye,line,zoom,season,byte,height,rand,clamp,quality:detail,time,light,sunX,water,trees:$('trees').checked});
 for(let y=0;y<h;y++){
  const dy=y-line;
  for(let x=0,p=y*w;x<w;x++,p++){
   if(!wetFrame[p]||(oldDepth&&oldDepth[p]!==depth[p]))continue;
   let d=depth[p],k=p*4;
   if(d>3000)continue;
   let t=d/f*(x-w*.5),up=py*cell-d*cs+t*sn-time*.8,across=px*cell+d*sn+t*cs;
   let ripple=Math.sin(up*3.7+across*.85+time*.96)+.62*Math.cos(up*7.2-across*2.7+time*1.42);
   let wave=ripple/(1+d*22/f);
   let row=Math.round(line-dy+wave*5+2),col=clamp(Math.round(x+wave*3),0,w-1);
   let q=(row*w+col)*4,sky=detail>0&&row>=0&&row<h&&!wetFrame[row*w+col]&&(detail===2||row<line);
   let reflection=clamp(.5-dy/f*.84+wave*.08,.09,.66)*(1-Math.min(1,zoom/600));
   let glint=light*(Math.max(0,1-Math.abs(x-sunCol+wave*32)/(.09*w))**3)*Math.max(0,wave+.17)*80*(1-sunY);
   for(let l=0;l<3;l++)rgb[k+l]=rgb[k+l]*(1-reflection)+(sky?rgb[q+l]:haze[l])*reflection+wave*light*6+glint*(1-l*.23)
  }
 }
 if(typeof grove!=='undefined')grove.begin(eye,sn,cs,line,time,light);
 if(!window.Lodi&&(typeof grove==='undefined'||!grove.enabled))renderCamps(rgb,eye,sn,cs,line,.13+.87*light);
 if(!window.Lodi)smokeAndEmbers(rgb,eye,sn,cs,line,time);
 if(typeof riverLife==='function'&&!riverLife.failed){
  try{riverLife(rgb,eye,sn,cs,line,time,light)}
  catch(error){riverLife.failed=true;console.error('Yamuna detail layer',error);if($('reachText'))$('reachText').textContent='Camp detail unavailable'}
 }
 ctx.putImageData(im,0,0);
 if(typeof grove!=='undefined')grove.finish();
 radar();
 let mins=Math.round(hour*60)%1440;
 $('stamp').textContent=String(Math.floor(mins/60)).padStart(2,'0')+':'+String(mins%60).padStart(2,'0');
 if(sound&&performance.now()-soundAt>750){ambience(true,proximity());soundAt=performance.now()}
 $('grade').textContent='30 m · '+['Channel A','Channel B','No overlay'][course]+' · Grade D';

 $('readout').textContent=(water(px,py)>1.5?'Water ':'Surface ')+level.toFixed(1)+' m · Eye +'+zoom.toFixed(1)+' m · '+Math.round(left+(px+.5)*cell)+' E  '+Math.round(topY-(py+.5)*cell)+' N';
 $('wide').classList.toggle('on',zoom===ceiling);$('bearing').textContent=['N','NE','E','SE','S','SW','W','NW'][Math.round(yaw*4/Math.PI+8000)%8]+' · '+Math.round((yaw*180/Math.PI%360+360)%360)+'° · '+Math.round(speed()*(held.ShiftLeft||held.ShiftRight?4:1))+' m/s max';
}

let soundAt=0;
function proximity(){
 if(!showWater||course===2)return 0;
 let weight=0;
 for(let y=-5;y<=5;y++)for(let x=-5;x<=5;x++)if(water(px+x,py+y)>1)weight=Math.max(weight,1-Math.hypot(x,y)/6);
 return weight*clamp(1-zoom/200,0,1)
}
$('sound').onclick=()=>{sound=!sound;ambience(sound,proximity());$('sound').textContent=sound?'Sound on':'Sound off';$('sound').classList.toggle('on',sound)};
$('cycle').onclick=()=>{cycle=!cycle;$('cycle').textContent=cycle?'Ⅱ':'▶';dirty=true};
$('hour').oninput=()=>{hour=+$('hour').value;dirty=true};
$('bank').onclick=()=>goSite('bank');$('jheel').onclick=()=>goSite('jheel');
$('course').onchange=()=>{course=+$('course').value;historyMenu();if(site&&course<2){const enabled=$('human').checked;goSite(site);$('human').checked=enabled};dirty=true;$('course').blur()};
$('close').onclick=()=>$('guide').hidden=true;
$('preset').onchange=()=>{detail=+$('preset').value;quality=(window.Lodi?[.58,.78,1]:[.45,.68,1])[detail];slow=0;resize();$('preset').blur()};
$('animate').onchange=()=>dirty=true;


function orientRiver(alt){
 const south=site!=='visit1',offset=alt===360?25:280;
 const row=Math.round(py)+(south?offset:-offset);
 let best=Infinity,dx=0;
 for(let i=-offset*2;i<=offset*2;i++)if(waterAt(Math.round(px)+i,row)>1&&Math.abs(i)<best){best=Math.abs(i);dx=i}
 yaw=Math.atan2(dx,south?-offset:offset);pitch=alt===360?-.51:-.95
}
function flight(on){
 flying=on;zoom=on?360:1.7;pitch=on?-.29:-.045;if(home)load();
 $('fly').classList.toggle('on',on);$('walk').classList.toggle('on',!on);dirty=true
}
function jump(a,b){
 px=clamp((a-left)/cell-.5,0,3332.99);py=clamp((topY-b)/cell-.5,0,3332.99);
 home=[px,py];yaw=py>1820?3.83:2.95;load();dirty=true
}
let last=0,lastLoad=0;
function frame(now){
 let dt=Math.min(.12,(now-last)/1000);last=now;
 let v=(+!!(held.KeyW||held.ArrowUp))-(+!!(held.KeyS||held.ArrowDown)),u=(+!!held.KeyD)-(+!!held.KeyA),t=(+!!held.ArrowRight)-(+!!held.ArrowLeft),a=(+!!held.KeyE)-(+!!held.KeyQ);
 if(u||v||t||a){if(u||v)site="";
  let step=dt*(held.ShiftLeft||held.ShiftRight?4:1)*speed()/Math.max(1,Math.hypot(u,v))/cell;
  yaw+=t*dt*1.5;
  px=clamp(px+step*(v*Math.sin(yaw)+u*Math.cos(yaw)),0,3332.99);
  py=clamp(py+step*(u*Math.sin(yaw)-v*Math.cos(yaw)),0,3332.99);
  if(flying&&a)altitude(zoom+a*dt*(120+zoom*.95));
  if(now-lastLoad>250){load();lastLoad=now}
  dirty=true
 }
 if(!document.hidden&&($('animate').checked||cycle)&&now-lastDraw>=[31,32,32][detail])dirty=true;
 if(cycle){hour=(hour+dt*.22)%24;$('hour').value=hour}
 if($('animate').checked)elapsed+=dt;
 if(dirty){lastDraw=now;
  dirty=false;let start=performance.now();render();let cost=performance.now()-start;
  frames++;if(now-mark>1300){$('perf').textContent=(1000*frames/(now-mark)).toFixed(1)+' fps · '+Math.round(cost)+' ms';mark=now;frames=0}
  const floorQuality=(window.Lodi?[.46,.57,.7]:[.37,.43,.6])[detail];
  if(cost>[39,50,78][detail]&&quality>floorQuality&&++slow>3){slow=0;quality=window.Lodi?Math.max(floorQuality,quality*.85):quality*.85;resize()}
 }
 requestAnimationFrame(frame)
}
onkeydown=e=>{if(e.target.tagName==='SELECT')return;if(e.code==='KeyR'&&!e.repeat)$('wide').click();held[e.code]=true;if(e.code.startsWith('Arrow'))e.preventDefault()};
onkeyup=e=>{delete held[e.code];dirty=true};onblur=()=>{held={};mouse=null};
cv.onpointerdown=e=>{document.activeElement.blur();cv.setPointerCapture(e.pointerId);mouse=[e.clientX,e.clientY]};
cv.onpointermove=e=>{if(mouse){yaw+=(e.clientX-mouse[0])*.004;pitch=clamp(pitch-(e.clientY-mouse[1])*.003, -1.04,.4);mouse=[e.clientX,e.clientY];dirty=true}};
cv.onpointerup=cv.onpointercancel=()=>mouse=null;
cv.onwheel=e=>{e.preventDefault();if(flying){altitude(zoom*Math.exp(clamp(e.deltaY*(e.deltaMode===1?.05:.002),-.65,.65)))}};
$('wide').onclick=()=>{flight(true);altitude(ceiling);pitch=-.95;if(site==='bank')yaw=course===1?2.29:2.43;else if(site.startsWith('visit')&&+site.slice(5)<4)orientRiver(12000);$('guide').hidden=true};
$('walk').onclick=()=>flight(false);$('fly').onclick=()=>{flight(true);if(site==='bank'||site.startsWith('visit')&&+site.slice(5)<4)orientRiver(360)};
$('help').onclick=()=>$('guide').hidden=!$('guide').hidden;$('close').onclick=()=>$('guide').hidden=true;
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen();
$('reset').onclick=()=>{if(site){goSite(site);return}[px,py]=home;yaw=py>1820?3.83:2.95;flight(true);load()};
for(let k of ['climate','trees','spike','water'])$(k).onchange=()=>{season=+$('climate').value;showWater=$('water').checked;off=$('spike').checked?2:0;dirty=true;$(k).blur()};
onresize=resize;
async function init(){
 if(window.Lodi){
  riverInfo={tiles:[]};
  Lodi.start();resize();requestAnimationFrame(frame);return
 }
 riverInfo=await(await fetch('../data/5000BCE.json?v=62DE383565644A00')).json();let {points}=await(await fetch('../catalog.json?v=62DE383565644A00')).json();
 source=points.map(r=>r.properties).filter(p=>p.inside_aoi!==false);
 let a=+query.get('e'),b=+query.get('n');
 if(!a||!b){let p=source.find(p=>p.id===32);a=p.east43;b=p.north43}
 let selected=source.find(p=>Math.hypot(p.east43-a,p.north43-b)<2);
 if(!selected)source.unshift({name:'Map selection',east43:a,north43:b,id:0});
 $('places').add(new Option('Yamuna bank','bank'));$('places').add(new Option('Najafgarh pools','jheel'));for(let p of source)$('places').add(new Option(p.name,p.id));
 $('places').value=selected?.id||0;
 $('places').onchange=()=>{site='';if(['bank','jheel'].includes($('places').value)){goSite($('places').value);$('places').blur();return}let p=source.find(p=>p.id===+$('places').value);jump(p.east43,p.north43);$('places').blur()};
 $('climate').value=String(season=({wet:2,dry:0,base:1})[query.get('sc')]??1);
 historyInit();resize();flight(true);jump(a,b);if(!query.has('e'))goSite('bank');requestAnimationFrame(frame)
}
init().catch(e=>{$('message').textContent=e.message})

