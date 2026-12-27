'use strict';
(()=>{
const C=City10,{hypot,abs,sin,cos}=Math;
const style=document.createElement('style');style.textContent=`
body.tomara #guide #reachTools,body.tomara #guide>label:has(#human),body.tomara #guide>p:last-child{display:none!important}
body.tomara #guide #close{position:absolute;top:9px;right:9px}
body.tomara #guide #settings10{margin-top:9px}
body.tomara #guide #settings10>p{line-height:1.45}
#feed17{display:none;position:fixed;left:50%;bottom:156px;transform:translateX(-50%);z-index:16;border:1px solid #daba7b90;background:#162d28f2;color:#ffe0a4;border-radius:10px;box-shadow:0 4px 18px #15221740;font:600 13px system-ui;padding:10px 16px;white-space:nowrap}
body.tomara #feed17.ready{display:block}
#feed17:hover{background:#efcb8c;color:#20312a}
body.tomara #feed17:disabled{color:#ded7ba;cursor:default;background:#213732e8}
@media(max-width:830px){#feed17{bottom:135px}}
@media(max-width:700px){#feed17{bottom:116px;left:auto;right:12px;transform:none;font-size:11px;padding:8px 10px}}
`;document.head.append(style);
const btn=document.createElement('button');btn.id='feed17';btn.textContent='Offer fodder · J';document.body.append(btn);
$('settings10').insertAdjacentHTML('afterbegin','<button id="goStable17">Visit stables</button> <label><input type="checkbox" id="motion17" checked> Animal movement</label>');
$('goStable17').onclick=()=>{C.navigate(26);$('guide').hidden=true};
$('motion17').onchange=e=>{
 C.motion17=e.target.checked;
 if(!C.motion17)C.stop17=elapsed-(C.pause17||0);
 else C.pause17=elapsed-C.stop17;
 C.refresh17=dirty=true;e.target.blur()
};
 let target=null,huff=null;
 $('scale10').textContent+=' · '+C.houses17+' additional furnished homes';
 $('settings10').insertAdjacentHTML('afterbegin','<p>Walk up to a horse and press J to offer fodder. The market opens around dawn and reed screens drop at dusk. Visit homes from the end of the destination list.</p>');
 C.shots.splice(5,0,[[335.94,788.15,2.14,1.052,-.115],[338.73,789.9,1.97,1.11,-.078]]);
 C.shots.splice(10,1,[[2410,415,246,-.04,-.51],[2401,641,135,-.025,-.49]]);
 C.shots.splice(11,1);
btn.onclick=()=>{
 if(!target||!C.motion17||!$('animate').checked||!document.body.classList.contains('tomara'))return;
 C.feed17={id:target.id,time:elapsed-(C.pause17||0)};C.refresh17=dirty=true;btn.blur();
 if(sound&&huff)huff(.21,.63,680)
};
addEventListener('keydown',ev=>{
 if(ev.code==='KeyJ'&&!ev.ctrlKey&&!ev.metaKey&&!ev.altKey&&!ev.repeat&&!/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName)&&btn.classList.contains('ready'))btn.click()
});
const oldAudio=C.attachAudio;
C.attachAudio=(audio,out)=>{
 oldAudio(audio,out);
 const buffer=audio.createBuffer(1,audio.sampleRate,audio.sampleRate),a=buffer.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=(Math.random()*2-1)*(.78+.22*Math.sin(i/audio.sampleRate*98));
 huff=(gain,seconds,freq,delay=0)=>{
 let src=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain(),n=audio.currentTime+delay;
 src.buffer=buffer;f.type='lowpass';f.frequency.setValueAtTime(freq,n);f.frequency.exponentialRampToValueAtTime(freq*.4,n+seconds);
 v.gain.setValueAtTime(.0001,n);v.gain.linearRampToValueAtTime(gain,n+seconds*.16);v.gain.exponentialRampToValueAtTime(.0001,n+seconds);
 src.connect(f).connect(v).connect(out);src.start(n);src.stop(n+seconds)
 }
};
const old=C.display;
let next=0;
C.display=(x,y,tour)=>{
 old(x,y,tour);
 let best=6.6;
 target=null;
 if(!flying&&!tour&&abs(x-332)<20&&abs(y-798)<17)for(let b of C.stable17){
 let dx=b.x-x-1.12*b.j,dy=b.y-y,dist=hypot(dx,dy),forward=dx*sin(yaw)+dy*cos(yaw);
 if(forward<dist*.41&&dist>1.1)continue;
 let score=dist+.72*(dist-forward);
 if(score<best){best=score;target=b}
 }
 btn.classList.toggle('ready',!!target);
 if(target){
 const fed=C.feed17.id===target.id&&C.animalTime17-C.feed17.time<6;
 const frozen=!C.motion17||!$('animate').checked;
 let text=frozen?'Movement paused':fed?'Eating fodder…':'Offer fodder · J';
 const label=C.coat17(target.id)+' horse  ·  '+text;
 if(btn.textContent!==label)btn.textContent=label;
 btn.disabled=fed||frozen;
 }
 if(C.motion17&&sound&&huff&&elapsed>next){
 if(target){
 huff(.23,.53,555);huff(.12,.27,710,.35);next=elapsed+5+Math.random()*6
 }else if(hypot(x-332,y-798)<26||hypot(x-247,y-548)<13||y< -525&&y> -770&&abs(x-660-(-480-y)*240/490)<12){
 huff(.31,.098,384);huff(.19,.11,523,.21);next=elapsed+.69+Math.random()*1.24
 }
 }
};
})();
