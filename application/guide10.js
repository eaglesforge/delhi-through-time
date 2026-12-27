'use strict';
(()=>{
const C=City10;
// Drag the landscape like a paper map. Leave keyboard and flight directions alone.
const oldLook=cv.onpointermove;
cv.onpointermove=ev=>{
 if(!mouse)return;
 if(!C.dragScene)return oldLook(ev);
 yaw-=(ev.clientX-mouse[0])*.004;
 pitch=clamp(pitch+(ev.clientY-mouse[1])*.003,-1.04,.4);
 mouse=[ev.clientX,ev.clientY];dirty=true
};
C.dragScene=localStorage.getItem('delhi.dragScene')!=='0';
hour=9.4;$('hour').value=hour;
$('hour').addEventListener('input',()=>{C.manualTime=true});
$('hour').addEventListener('change',()=>$('hour').blur());
$('preset').addEventListener('change',()=>{if(detail===0){C.shadows=false;$('cast10').checked=false}else{C.shadows=true;$('cast10').checked=true}});
$('desc7').hidden=true;
$('desc7').style.display='none';
let noticeTimer;
new MutationObserver(()=>{if(!$('desc7').textContent.includes('ridge')&&document.body.classList.contains('tomara')){
$('desc7').style.display='block';clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>$('desc7').style.display='none',2400)
}}).observe($('desc7'),{childList:true});
C.shots=[
 [[565,-1080,630,.04,-.38],[590,-745,566,0,-.47]],
 [[80,528,114,.66,-.32],[85,657,85,1.06,-.26]],
 [[125,749,3,1.57,.08],[185,749,2.5,1.57,.14]],
 [[185,749,2.5,1.57,0],[247,749,2.35,1.57,0]],
 [[218,713,24,0,-.28],[218,773,22,0,-.19]],
 [[479,302,17,.08,-.27],[472,325,12,.16,-.33]],
 [[610,438,2,0,.015],[610,472,2,0,.013]],
 [[644,586,2.1,0,.12],[644,599,2.4,0,.09]],
 [[909,232,3.1,-1.25,.21],[899,236,3.1,-1.28,.28]],
 [[920,93,110,-.29,-.5],[898,162,102,-.24,-.51]],
 [[645,130,215,0,-.5],[645,-182,320,0,-.41]],
 [[605,-615,490,0,-.44],[605,-1100,796,0,-.48]]
];
const style=document.createElement('style');
style.textContent=`
body{font:13px 'Segoe UI',system-ui,sans-serif;color:#fff6df}
:root{--ink:#132724ed;--line:#d5bf862e;--gold:#efce87}
header,footer,#clock,#period7,#guide,#bearing,#reachBar,#fortMap{background:var(--ink);border:1px solid var(--line);box-shadow:0 4px 25px #16191333;backdrop-filter:blur(9px)}
header{left:16px;top:14px;right:16px;gap:5px;padding:8px 10px;align-items:center;z-index:14}
header b{font-family:Georgia,serif;font-size:18px;color:#ffdf9c;letter-spacing:1.3px;margin-right:auto}
header button,header select,header a,#period7 button,#period7 select,#clock button,#guide button{border:1px solid #f6dfad32;border-radius:6px;background:#ffffff08;padding:6px 10px;font-size:12px}
button:hover,header .on,#period7 button:hover,#period7 #visit7{background:var(--gold);color:#1a2b24}
body.tomara #visit7{display:none}body.tomara #climate{display:none}#guide{z-index:24;max-height:70vh;max-width:340px}
#period7{bottom:50px;padding:6px;border-radius:10px}#desc7{font:12px system-ui;max-width:410px;white-space:normal}
#clock{bottom:53px;left:15px}#bearing{bottom:53px;right:15px}footer{padding:7px 12px;bottom:9px}
#spots7{max-width:199px}#med7{display:inline-flex;gap:2px}
#guide10{position:absolute;left:16px;top:88px;max-width:min(344px,60vw);background:#112822ef;border:1px solid #f7dfa635;border-radius:12px;padding:17px 18px;box-shadow:0 4px 15px #22150830;z-index:15}
#guide10 h2{font:23px Georgia;margin:0 0 8px;color:#ffe4ae}#guide10 p{line-height:1.55;color:#e9e3d4;margin:8px 0}#guide10 small{color:#e4bf7a;font-variant-numeric:tabular-nums}#guide10 button{float:right}
body:not(.tomara) #guide10,body:not(.tomara) #open10,body:not(.tomara) #settings10{display:none}
#settings10 label{display:block;padding:4px 0}
#settings10{padding-bottom:12px;border-bottom:1px solid #ffffff33}
#fortMap{grid-template-columns:1fr auto auto auto;grid-template-rows:auto minmax(0,1fr) auto;align-items:center;gap:7px;z-index:50}
#fortMap:not([hidden]){display:grid}#fortMap canvas{height:100%;grid-column:1/-1;margin:0}#legend7{grid-column:1/-1}#fortMap strong{text-align:left;padding-left:6px}
#fortMap label{font-size:12px;display:inline-flex;align-items:center;gap:3px}#legend7{font-size:12px}
@media(max-width:1120px){header b{font-size:15px}header select#places{max-width:92px}header button,header a,header select{padding:6px 7px}header{flex-wrap:wrap}#clock{bottom:48px;max-width:212px}#hour{max-width:79px}#period7{max-width:52vw}#bearing{font-size:11px}header select{max-width:130px}#guide10{top:109px}}
@media(max-width:830px){#clock{bottom:156px}#bearing{bottom:155px}#period7{max-width:94vw}#med7{flex-wrap:wrap}#guide10{top:138px}}
`;
document.head.append(style);
$('help').insertAdjacentHTML('beforebegin','<button id="open10">Field notes · I</button>');
$('guide').insertAdjacentHTML('afterbegin',`<section id="settings10"><strong>Tomara Delhi</strong>
<label><input type="checkbox" id="grab10"> Drag scene with cursor</label>
<label><input type="checkbox" id="cast10" checked> Sun shadows</label>
<label><input type="checkbox" id="folk10" checked> Street life</label>
<label><input type="checkbox" id="pillar10" checked> Iron Pillar · disputed placement</label>
<p>Use [ and ] to switch eras. O operates a nearby gate. I opens field notes. P captures ten views. M opens the plan. T starts a 72-second tour. Esc exits.</p>
<button id="home10">Return to Ranjit Gate</button>
<button id="check10">Check walkable paths</button><p id="result10"></p></section>`);
document.body.insertAdjacentHTML('beforeend','<section hidden id="guide10"><button id="dismiss10">×</button><h2 id="where10"></h2><small id="time10"></small><p id="about10"></p><p id="goods10"></p><small id="scale10"></small></section>');
$('scale10').textContent=C.households.toLocaleString('en-IN')+' illustrative homes inside the walls · '+(C.plots.length-C.households)+' village homes';
$('grab10').checked=C.dragScene;
$('grab10').onchange=()=>{C.dragScene=$('grab10').checked;localStorage.setItem('delhi.dragScene',C.dragScene?'1':'0')};
for(let [i,k] of [['cast10','shadows'],['folk10','life'],['pillar10','pillar']])$(i).onchange=()=>{C[k]=$(i).checked;dirty=true;$(i).blur()};
$('home10').onclick=()=>{C.navigate(2);$('guide').hidden=true};
$('check10').onclick=()=>{
 let {gaps,n,invalid}=C.check();
 $('result10').textContent=n+' rampart samples · '+gaps+' gaps · '+(invalid.length?'Check '+invalid.join(', '):'All walking viewpoints clear')};
$('open10').onclick=$('dismiss10').onclick=()=>{$('guide10').hidden=!$('guide10').hidden;dirty=true};
addEventListener('keydown',e=>{if(e.repeat||/SELECT|INPUT/.test(e.target.tagName))return;
 if(e.code==='KeyI')$('open10').click();
 if(e.code==='Escape')$('guide10').hidden=true
});
let previous=-1;
const actualPreset=$('preset').onchange;
$('preset').onchange=()=>{actualPreset();if(detail===0){quality=.38;resize()}};
C.display=(x,y,tour)=>{
 if($('guide10').hidden||performance.now()-previous<250)return;previous=performance.now();
 let s=C.sites.concat(Kot.gates.map(e=>[e.name+' Gate',...e.at(e.l/2),0,0,'Timber doors beneath stone lintels. Press O within 53 m to operate them. Choose Stair foot to reach the western rampart.']));
 let d=q=>Math.hypot(q[1]-x,q[2]-y),q=s.sort((a,b)=>d(a)-d(b))[0];
 $('where10').textContent=q[0];
 $('time10').textContent=Math.round(d(q))+' m to centre · '+$('stamp').textContent+' · '+(hour<5||hour>=20?'Night watch':hour<7?'Water collection':hour<18?'Trading hours':'Evening');
 $('about10').textContent=q[5];
 $('goods10').textContent=!C.life?'Street life paused.':(C.visible||0)+' nearby street figures in view. '+(hour>=6&&hour<19?'The market is open.':'Stallholders have gone home.')+(C.trade?' '+C.trade:'')
};
$('spots7').title='Choose a destination to travel';
if(!C.craft)$('settings10').insertAdjacentHTML('afterbegin','<p><a style="color:#f4d289" href="walk15.html?view=42">Explore the new farms and villages ↗</a></p>');
$('period7').querySelector('select').setAttribute('aria-label','Lal Kot destinations');
})();
