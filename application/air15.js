'use strict';
(()=>{
 const C=City10,body=document.body,style=document.createElement('style');
 style.textContent=`
 #air15{position:fixed;inset:0;pointer-events:none;z-index:3;width:100%;height:100%;display:none}
 .tomara[data-air="rain"] #air15{display:block;visibility:visible!important}
 .tomara[data-air="rain"] #scene{filter:saturate(.55) brightness(.81)}
 .tomara[data-air="dust"] #scene{filter:sepia(.34) contrast(.86)}
 #weather15{color:#f8e4b9;background:#1a302e;border:1px solid #bfa77666;border-radius:6px;padding:5px 8px}
 #settings10 p{max-width:34em;color:#e9d6b6;margin:6px 0 10px;font-size:12px}
 #airBadge15{color:#e8c486;font-size:12px}
 body:not(.tomara) #airBadge15{display:none}
 `;
 document.head.append(style);
 $('settings10').insertAdjacentHTML('afterbegin',`<label>Weather · K &nbsp;<select id="weather15" aria-label="Weather"><option value="clear">Clear</option><option value="dust">Dust haze</option><option value="rain">Monsoon rain</option></select></label><p>Visit the weaver’s house or kitchen from the destinations menu. Interiors and daily activities are imagined.</p>`);
 $('clock').insertAdjacentHTML('beforeend','<span id="airBadge15"></span>');
 const canvas=document.createElement('canvas'),g=canvas.getContext('2d');
 canvas.id='air15';canvas.setAttribute('aria-hidden','true');body.append(canvas);
 const weather=$('weather15');
 function change(v){
 weather.value=C.weather=body.dataset.air=v;
 $('airBadge15').textContent=' · '+weather.selectedOptions[0].textContent+' (K)';
 dirty=true
 }
 const start=query.get('weather');
 change(['rain','dust'].includes(start)?start:'clear');
 weather.onchange=()=>{change(weather.value);weather.blur()};
 addEventListener('keydown',e=>{
 if(body.classList.contains('tomara')&&e.code==='KeyK'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!e.target.matches('input,select,textarea'))change(weather.options[(weather.selectedIndex+1)%3].value)
 });
 $('jump7').addEventListener('click',()=>{
 if($('spots7').selectedOptions[0]?.textContent==='Market at dusk'){
 $('hour').value=hour=17.8;dirty=true
 }});
 const old=C.display;
 let step=0,previous,ambient,noiseLevel,when=0;
 // Reuse the sound switch and the existing local audio context.
 C.attachAudio=(audio,output)=>{
 const buf=audio.createBuffer(1,audio.sampleRate*3,audio.sampleRate),a=buf.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 function play(f,v,d){
 const src=audio.createBufferSource(),cut=audio.createBiquadFilter(),gain=audio.createGain(),now=audio.currentTime;
 src.buffer=buf;cut.type='lowpass';cut.frequency.value=f;src.connect(cut);cut.connect(gain);gain.connect(output);
 gain.gain.value=v;
 if(d){gain.gain.setValueAtTime(v,now);gain.gain.exponentialRampToValueAtTime(.0001,now+d);src.start(now,Math.random()*2);src.stop(now+d)}
 else {src.loop=true;src.start()}
 return gain.gain
 }
 let rain=play(3800,0,0);
 ambient=(v,foot,x,y)=>{
 const now=audio.currentTime;
 if(noiseLevel!==v){rain.setTargetAtTime(v,now,.27);noiseLevel=v}
 if(foot)play(490+Math.random()*300,.32,.16);
 if(now>when&&C.life&&hour>6&&hour<18){
 if(Math.hypot(x-487,y-698)<14||Math.hypot(x-610,y-480)<38)play(1450,.115,.087);
 when=now+.44+Math.random()*1.2
 }
 }
 };
 new MutationObserver(()=>{if(!body.classList.contains('tomara')&&ambient)ambient(0,false,Infinity,Infinity)}).observe(body,{attributes:true,attributeFilter:['class']});
 C.display=(x,y,tour)=>{
 old(x,y,tour);
 let inside=!flying&&(C.temple18?.covered(x,y)||(Math.abs(x-644)<18&&Math.abs(y-608)<10)||
 (Math.abs(y-695)<7&&[467,487,518,536].some(a=>Math.abs(x-a)<7&&(Math.abs(a-x)>3||Math.abs(y-695)>3)))||
 (Math.abs(y-554)<21&&Math.abs(x-258)>16&&Math.abs(x-258)<25));
 let raining=C.weather==='rain';
 if(ambient&&sound){
 const d=previous?Math.hypot(x-previous[0],y-previous[1]):0;
 previous=[x,y];step+=!flying&&!tour&&d<3?d:0;
 ambient(raining?(inside?.035:.112):C.weather==='dust'?.023:0,step>.93,x,y);if(step>.93)step=0
 }
 if(!raining)return;
 const w=Math.min(innerWidth,[690,920,1350][detail]),h=Math.round(innerHeight*w/innerWidth);
 if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
 g.clearRect(0,0,w,h);
 if(inside)return;
 const t=elapsed;
 for(let j=0;j<2;j++){
 g.strokeStyle=j?'rgba(217,234,245,.31)':'rgba(215,237,251,.18)';
 g.beginPath();
 for(let i=1;i<100+detail*68;i++){
 let v=(i*51.431+t*(276+j*190+i%9*12))%(h+25),u=(i*127.213-v*.184+w*2+j*49)%w;
 g.moveTo(u,v);g.lineTo(u-1.3-j*1.2,v+7+j*6)
 }
 g.stroke()
 }
 };
})();
