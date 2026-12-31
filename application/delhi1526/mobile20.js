(()=>{
'use strict';
const mode=new URLSearchParams(location.search).get('touch');
if(mode==='0'||(mode!=='1'&&!navigator.maxTouchPoints&&!matchMedia('(pointer:coarse)').matches))return;
const by=id=>document.getElementById(id);
if(!by('scene')){
 const quality=by('quality');
 if(quality)quality.value='0';
 const help=document.querySelector('details p');
 if(help)help.textContent='Rotate your phone sideways for more room. Move with the left stick and swipe the scene to look around. Hold Run for speed. In Fly mode pinch or hold + / − for altitude. Tap the map to expand it. Menu shows destinations, time and graphics. Low graphics is selected for phones.';
 return
}
const style=document.createElement('style');
style.textContent=`
body.phone20{overscroll-behavior:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;--edge:max(12px,env(safe-area-inset-left),env(safe-area-inset-right));--pad:clamp(96px,28vmin,136px)}
.phone20 #scene,.phone20 #pad20,.phone20 #keys20 button{touch-action:none}
.phone20 header{inset:4px var(--edge) auto!important;padding:4px!important;gap:4px!important;justify-content:center;max-height:31dvh;overflow:auto}
.phone20 header>*{min-height:34px;box-sizing:border-box}
.phone20:not(.menus20) header>:not(#atlasHome,#back,#walk,#fly,#menu20,#help),.phone20 header b,.phone20 footer,.phone20 #bearing,.phone20:not(.menus20) :is(#clock,#period7,#reachBar,#guide10){display:none!important}
@media(max-width:440px){
 .phone20:not(.menus20) header{gap:3px!important}
 .phone20:not(.menus20) header>*{padding:4px 5px!important;font-size:11px!important}
}
.phone20 #radar{top:55px!important;right:var(--edge)!important;width:59px!important;height:59px!important;bottom:auto!important;pointer-events:auto}
.phone20 #caption{left:var(--edge);top:56px;width:50vw;pointer-events:none}
.phone20 #guide{position:fixed!important;inset:8px var(--edge) auto!important;max-height:88dvh!important;overflow:auto;z-index:55!important;width:auto!important}
.phone20 #period7{bottom:max(10px,env(safe-area-inset-bottom))!important;max-width:93vw!important}
.phone20 #clock{left:var(--edge)!important;bottom:auto!important;top:33dvh!important;max-width:90vw!important}
.phone20.menus20 :is(#pad20,#keys20,#radar,#caption),.phone20:has(#guide:not([hidden])) :is(#pad20,#keys20){display:none!important}
.phone20 #keys20,.phone20 #pad20{position:fixed;bottom:max(16px,env(safe-area-inset-bottom));z-index:15}
#pad20{left:var(--edge);width:var(--pad);height:var(--pad);border:2px solid #ffebbd8a;border-radius:50%;background:radial-gradient(#132e2966,#102c29aa);display:grid;place-items:center;box-shadow:inset 0 0 0 10px #ffffff0c}
#pad20 span{width:41%;height:41%;background:#ffde9cde;border-radius:50%;box-shadow:0 3px 10px #0005;pointer-events:none}
#keys20{right:var(--edge);display:flex;gap:8px;align-items:end}
#keys20 button{border:1px solid #ffebbd99;border-radius:50%;width:50px;height:50px;background:#102c29ce;color:#ffe4ad;font:600 14px system-ui}
#keys20 button.active{background:#ffda93;color:#12332e}
#keys20 div:not([hidden]){display:grid;gap:7px}#keys20 div button{font-size:23px}
.phone20 #hours18,.phone20 #feed17{bottom:calc(var(--pad) + 24px)!important;font-size:11px!important}
.phone20 #hours18{pointer-events:none}
#tip20{position:fixed;pointer-events:none;left:50%;top:43%;transform:translate(-50%,-50%);background:#112b28dd;color:#ffe5ad;border-radius:12px;padding:10px;text-align:center;width:min(70vw,330px);z-index:16}
`;
document.head.append(style);
document.body.classList.add('phone20');
document.querySelector('header').insertAdjacentHTML('beforeend','<button id="menu20" aria-expanded="false">Menu</button>');
document.body.insertAdjacentHTML('beforeend','<div id="pad20" aria-label="Movement stick"><span></span></div><div id="keys20"><button id="run20">Run</button><div id="height20" hidden><button id="up20" aria-label="Fly higher">+</button><button id="down20" aria-label="Fly lower">−</button></div></div><div id="tip20">Left stick to move · Swipe to look<br>Turn sideways for more room</div>');
const pad=by('pad20'),scene=by('scene'),looks=new Map(),pressed=new Map(),owned=new Set();
let stick=null;
function key(code,on){
 if(on){held[code]=true;owned.add(code)}
 else if(owned.delete(code))delete held[code];
 dirty=true
}
function move(e){
 const r=pad.getBoundingClientRect(),x=(e.clientX-r.left-r.width/2)/r.width,y=(e.clientY-r.top-r.height/2)/r.height;
 const len=Math.hypot(x,y),limit=Math.max(.1,len*.38),scale=r.width*Math.min(1,.29/(len||1));
 pad.firstElementChild.style.transform='translate('+x*scale+'px,'+y*scale+'px)';
 key('KeyA',x< -limit);key('KeyD',x>limit);key('KeyW',y< -limit);key('KeyS',y>limit)
}
function release(id){
 if(stick===id){stick=null;pad.firstElementChild.style.transform='';for(const k of ['KeyA','KeyD','KeyW','KeyS'])key(k,false)}
 const entry=pressed.get(id);
 if(entry){pressed.delete(id);entry.button.classList.remove('active');key(entry.code,false)}
 looks.delete(id)
}
function stop(){
 if(stick!==null)release(stick);
 for(const id of pressed.keys())release(id);
 looks.clear()
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,e=>release(e.pointerId),true);
window.addEventListener('blur',stop);document.addEventListener('visibilitychange',stop);
pad.onpointerdown=e=>{if(stick!==null)return;e.preventDefault();stick=e.pointerId;pad.setPointerCapture(stick);move(e)};
pad.onpointermove=e=>{if(stick===e.pointerId)move(e)};
for(const [id,code] of [['run20','ShiftLeft'],['up20','KeyE'],['down20','KeyQ']]){
 const button=by(id);
 button.onpointerdown=e=>{
 if(button.classList.contains('active'))return;
 e.preventDefault();button.setPointerCapture(e.pointerId);pressed.set(e.pointerId,{button,code});button.classList.add('active');key(code,true)
 }
}
const distance=()=>{const [a,b]=looks.values();return Math.max(8,Math.hypot(a.x-b.x,a.y-b.y))};
for(const type of ['pointerdown','pointermove','pointerup','pointercancel'])scene.addEventListener(type,e=>{
 if(e.pointerType==='mouse'&&mode!=='1')return;
 e.stopImmediatePropagation();e.preventDefault();
 const id=e.pointerId,point={x:e.clientX,y:e.clientY},old=looks.get(id);
 if(type==='pointerdown'){
 document.activeElement?.blur();by('tip20')?.remove();
 if(looks.size<2){scene.setPointerCapture(id);looks.set(id,point)}
 }else if(type==='pointermove'&&old){
 const d=looks.size===2?distance():0;
 looks.set(id,point);
 if(d){if(flying)altitude(zoom*d/distance())}
 else{
 const sign=City10.dragScene?-1:1;
 yaw+=sign*(point.x-old.x)*.005;
 pitch=clamp(pitch-sign*(point.y-old.y)*.004,-1.04,.4);dirty=true
 }
 }
},true);
by('menu20').onclick=()=>{
 stop();
 const open=document.body.classList.toggle('menus20');
 by('menu20').textContent=open?'Done':'Menu';
 by('menu20').setAttribute('aria-expanded',String(open));
 if(open)by('period7')?.classList.remove('fold')
};
function sync(){
 by('height20').hidden=!flying;
 if(!flying)for(const [id,v] of pressed)if(v.code!=='ShiftLeft')release(id)
}
new MutationObserver(sync).observe(by('fly'),{attributes:true,attributeFilter:['class']});sync();
if(!new URLSearchParams(location.search).has('quality')){by('preset').value='0';by('preset').dispatchEvent(new Event('change'))}
setTimeout(()=>by('tip20')?.remove(),5000)
})();
