'use strict';
(()=>{
const {edges,gates,towers,eras}=Kot,baseHeight=height,original=render,oldFrame=frame,flora=drawFlora,oldRadar=radar;
const town=typeof City10==='object'?City10:null;
let capture7=null;
let medieval=query.get('year')!=='-5000',draw,active=false,prev,up=false,tour=0,ready=false,priorHuman=true,priorHour,hold=false;
const E=713000,N=3157000,X0=(E-left)/cell-.5,Y0=(topY-N)/cell-.5;
const pos=()=>[(px-X0)*cell,(Y0-py)*cell],raw=(x,y)=>baseHeight(X0+x/cell,Y0-y/cell);
let basin=0,version='',cut=new Float32Array(700*600);
for(let i of [2,3,4,6,7,9,11,12,13,14,17,18,25,26,31,32]){
 let e=edges[i];for(let s=0;s<e.l;s++)for(let t=6;t<32;t++){
 let [x,y]=e.at(s,-t),idx=Math.round((x+80)/2)+700*Math.round((y+100)/2);
 cut[idx]=Math.min(cut[idx],(-3.6*Math.max(0,1-Math.abs(t-17)/9)+Math.max(0,1-Math.abs(t-28)/4))*Math.min(1,s/13,(e.l-s)/13))
 }}
function H(x,y){
 let z=raw(x,y);if(x<0||x>1260||y< -90||y>1050)return z;
 let d=Math.max(Math.abs(x-480),Math.abs(y-355));
 if(d<52)return z+(basin-z)*clamp((52-d)/20,0,1)-Math.max(0,Math.min(5,(25-d)*.57));
 if(town&&x>585&&x<635&&y>416&&y<548){
 let t=clamp(Math.min((25-Math.abs(x-610))/8,(y-416)/10,(548-y)/10),0,1);
 return z+(town.street[0]+town.street[1]*(y-420)-z)*t
 }
 for(let e of gates){let dx=x-e.x,dy=y-e.y;if(Math.abs(dx)>145||Math.abs(dy)>145)continue;
 let s=dx*e.u+dy*e.v,t=dx*e.v-dy*e.u,q=Math.max(Math.abs(s-e.l/2)-26,Math.abs(t)-44,0);
 if(q<29)return z+(e.base-z)*(1-q/29)}
 if(x>0&&x<1250&&y>-85&&y<1040){let a=(x+80)/2,b=(y+100)/2,i=(a|0)+700*(b|0),u=a%1,v=b%1;z+=((1-u)*cut[i]+u*cut[i+1])*(1-v)+((1-u)*cut[i+700]+u*cut[i+701])*v}
 return town?town.grade(x,y,z):z
}
function prepare(){
 let key=[revision,season,off].join();if(key===version)return;
 if(town)terrainCache.fill(0);
 basin=raw(480,355);for(let e of gates){e.base=raw(...e.at(e.l/2));e.deck=e.base+(e.i===0?17:14)}
 if(town){town.foundation(raw);town.street=[raw(610,420),(raw(610,540)-raw(610,420))/120]}
 for(let e of edges)e.start=H(e.x,e.y)+12.8+1.45*Math.sin(e.i*1.8);
 for(let e of edges){e.top=s=>{
 let t=clamp(s/e.l,0,1),a=e.start*(1-t)+edges[(e.i+1)%edges.length].start*t;
 if(e.name)return a+(e.deck-a)*clamp((e.l/2-Math.abs(s-e.l/2)-5)/17,0,1);
 return a
 }}
 version=key
}
function floor(x,y,raised){
 let ground=H(x,y),deck=-Infinity,blocked=false,stair=null,pass=false;
 for(let e of edges){
 if(Math.abs(x-e.x)>202||Math.abs(y-e.y)>202)continue;
 let [s,t]=e.local(x,y),a=s-e.l/2;
 if(e.name&&Math.abs(a-19)<1.98&&t>=2&&t<=39.5)stair=e.base+clamp((39-t)/36,0,1)*(e.deck-e.base);
 if(s<0||s>e.l)continue;
 if(e.name&&Math.abs(a)<e.gap+4.25&&Math.abs(t)<6.3){
 deck=Math.max(deck,e.deck+.35);pass=Math.abs(a)<e.gap-.53&&(e.open||Math.abs(t+4.95)>.82);if(!pass)blocked=true;
 }else if(Math.abs(t)<4.45)blocked=true;
 if(t>=-2.2&&t<=3.15)deck=Math.max(deck,e.top(s))
 }
 for(let {e,s,r} of towers){let [u,v]=e.at(s),d=Math.hypot(x-u,y-v);
 if(d<r+1.3)blocked=true;if(d<r-.72)deck=Math.max(deck,e.top(s)+.02)}
 if(raised&&isFinite(deck))return [deck,true];
 if(stair!==null&&(raised||stair-ground<1.25))return [stair,stair>ground+.32];
 if(raised||blocked||stair!==null)return null;
 let d=Math.max(Math.abs(x-480),Math.abs(y-355));if(d<18.3)return null;
 if(town&&(town.blocked(x,y)||town.temple18?.shut(x,y)))return null;
 return [d<25?basin-Math.floor((25-d)*2)*.22:ground+(town?town.step(x,y):0),false]
}
function walk(x,y){
 let base=H(x,y);if(!base)return;
 let point=floor(x,y,up);
 if(!point&&prev&&Math.hypot(x-prev[0],y-prev[1])<4){
 let slide=town&&(floor(x,prev[1],up)?[x,prev[1]]:floor(prev[0],y,up)?[prev[0],y]:null);
 [x,y]=slide||prev;point=floor(x,y,up)}
 if(!point){point=floor(x,y,true);if(!point){flight(true);zoom=26;return}}
 up=point[1];px=X0+x/cell;py=Y0-y/cell;zoom=1.7+point[0]-H(x,y);prev=[x,y]
}
const dest=[
 ['Fortress overview',615,-1030,825,0,-.56],
 ['Main approach',18,749,0,1.571,.012],
 ['Ranjit Gate',160,749,0,1.571,.15],
 ['Sohan Gate',460,43,0,0,.12],
 ['Bhind Gate',76,350,0,1.571,.12],
 ['Highest bastion',218,798,-1,2.53,-.16],
 ['Western rampart',110,374,-1,0,-.14],
 ['Northern rampart',495,948.58,-1,1.49,-.14],
 ['Southern rampart',488,80,-1,-1.571,-.14],
 ['Inner court',265,742,0,-1.4,.08],
 ['Anang Tal',480,319,0,0,-.18],
 ['Royal precinct · reserved',644,614,0,-2.1,-.04],
 ['Temple precinct · reserved',868,248,0,2.2,-.04],
 ['Farmland',-145,535,0,.97,-.02],
 ['Stair foot',259,768,0,-1.571,.34],
 ['Gate passage',214,749,0,1.571,.03],
 ['Roads',605,183,245,0,-.83],
 ['Gate terrace',218,749,-1,1.571,-.22]];
if(town){
 dest[11]=['Royal court',644,589,0,0,.12];dest[12]=['Temple precinct',896,248,0,-1.57,.21];
 dest[10]=['Anang Tal',471,321,0,.23,-.158];
 dest[11]=[...town.views[0]];dest[11][0]='Royal court';dest[12]=[...town.views[1]];dest[12][0]='Temple precinct';
 dest.push(...town.views);
 if(town.country)dest[13]=['Farmland',2400,756,0,-.07,-.105];
 town.navigate=i=>{stop();visit7(i)};
 town.check=()=>{prepare();let gaps=0,n=0;for(let e of edges)for(let s=0;s<e.l;s+=.5){n++;if(!floor(...e.at(s),true))gaps++}
 let invalid=dest.filter(([,x,y,z])=>z<=0&&!floor(x,y,z<0)).map(([name])=>name);
 return {gaps,n,invalid}};
}
function visit7(i){
 if(!medieval)setEra(true);
 prepare();
 if(i===5&&basin){let t=towers.reduce((a,b)=>a.e.top(a.s)>b.e.top(b.s)?a:b);let [x,y]=t.e.at(t.s);dest[5]=['Highest bastion',x,y,-1,Math.atan2(610-x,420-y),-.18]}
 let [,x,y,z,d,p]=dest[i];site='';held={};prev=null;up=z<0;flight(z>0);jump(E+x,N+y);if(z>0)zoom=z;yaw=d;pitch=p;$('spots7').value=i;dirty=true
 if(town?.temple18&&['Ranjit Gate at night','Rampart torches'].includes(dest[i][0]))$('hour').value=hour=20;
}
const style=document.createElement('style');style.textContent=`
#fort7[hidden],body:not(.tomara) #fort7{display:none!important}body.clean #fort7{visibility:visible!important}body.tomara #liveModels,body.tomara #reachBar,body.tomara #visit,body.tomara #bank,body.tomara #jheel,body.tomara #caption,body.tomara #human{display:none!important}
#period7,#fortMap{position:fixed;background:#142c29f2;color:#fff4d9;border:1px solid #d9bd8059;border-radius:12px;z-index:12;padding:8px;box-shadow:0 5px 22px #20130630}
#period7{bottom:57px;left:50%;transform:translateX(-50%);text-align:center;max-width:95vw;width:max-content}
#year7{max-width:216px}#period7 button,#period7 select{font-size:12px;padding:6px 8px;margin:1px}
#period7 small{display:block;padding:4px;color:#ebd6af}
#visit7{background:#ebca8d;color:#132d28;font-weight:bold}
#fortMap{inset:6%;z-index:40;text-align:center}#fortMap canvas{height:calc(100% - 72px);width:100%;background:#e3d3ad;border-radius:6px;margin:6px 0}#fortMap label{padding:0 7px}
body:not(.tomara) #med7{display:none}#period7.fold #extra7{display:none}#period7.fold{padding:3px}
@media(max-width:850px){#period7{bottom:60px;max-width:70vw}#period7 small{display:none}}
`;document.head.append(style);
document.body.insertAdjacentHTML('beforeend',`<div id="period7"><div id="extra7"><small id="desc7"></small><span id="med7"><select id="spots7" aria-label="Lal Kot destinations"></select><button id="jump7">Go</button><button id="tour7">Tour · T</button><button id="door7">Gate · O</button></span></div><button id="before7">‹</button><select id="year7" aria-label="Historical period"></select><button id="after7">›</button><button id="visit7">Explore Lal Kot · 1100 CE</button><button id="collapse7" title="Collapse timeline">⌄</button></div>
<div hidden id="fortMap"><strong>Lal Kot · 1100 CE</strong> <label><input type=checkbox id="zones7"> Districts</label><label><input type=checkbox id="evidence7"> Evidence</label><button id="close7">Close · M</button><canvas id="plan7"></canvas><span id="legend7">Click to fly · North up · reconstructed tracks</span></div>`);
dest.forEach(([name],i)=>$('spots7').add(new Option(name,i)));eras.forEach(([,year,n],i)=>$('year7').add(new Option(year+' · '+n,i)));
function setEra(on){
 if(medieval!==on){if(!flying)zoom=1.7;prev=null;up=false;site='';stop();document.body.animate([{opacity:.25},{opacity:1}],350)}
 medieval=on;document.body.classList.toggle('tomara',on);if($('fort7'))$('fort7').hidden=!on;
 if(on){$('places').insertAdjacentHTML('afterbegin',$('places').querySelector('[value="lal"]')?'':'<option value="lal" disabled>Lal Kot</option>');$('places').value="lal";if($('human').checked)priorHuman=true;$('human').checked=false}else { $('human').checked=priorHuman;$('places').querySelector('[value="lal"]')?.remove() }
 $('desc7').textContent=eras[+on][3];$('year7').value=+on;$('before7').disabled=!on;$('after7').disabled=on&&$('year7').length<3;
 document.querySelector('header b').textContent=on?'LAL KOT · 1100 CE':'DELHI · 5000 BCE';document.title=eras[+on][2]+' | River & Ridge';
 $('fortMap').hidden=true;groundCache=null;lastRadar='';dirty=true
}
function stop(){if(tour){tour=0;hour=priorHour;$('hour').value=hour;$('tour7').textContent='Tour · T';dirty=true}}
function toggle(){if(tour)return stop();if(!medieval)return;gates[0].open=true;priorHour=hour;tour=performance.now();$('tour7').textContent='Exit · Esc';held={};site='';flight(true);load()}
function travel(){
 if(town){
 let t=(performance.now()-tour)/1000;
 let shot=town.shots[Math.floor(t/6)];if(!shot)return stop();
 let [a,b]=shot,u=(t%6)/6,[x,y,z,d,p]=a.map((v,i)=>v+u*(b[i]-v));
 px=X0+x/cell;py=Y0-y/cell;zoom=z;yaw=d;pitch=p;dirty=true;
 hour=t>=60?17.8:15.6;$('hour').value=hour;
 if(performance.now()-lastLoad>500){lastLoad=performance.now();load()}return
 }
 let t=(performance.now()-tour)/1000,shots=[[530,-930,600,.08,-.41],[615,-710,820,0,-.62],[60,588,80,.9,-.24],[18,749,6,1.57,0],[170,749,3,1.57,.12],[240,749,2,1.57,.01],[218,715,23,0,-.22],[218,790,23,2.22,-.25],[480,300,34,0,-.5],[540,155,245,.1,-.67],[910,-590,520,-.37,-.41]];
 let a=shots[Math.floor(t/6)];if(!a)return stop();
 let b=shots[Math.floor(t/6)+1]||a,m=t%6/6,[x,y,z,d,p]=a.map((v,i)=>v+(b[i]-v)*m*(t<12?.17:t>=24&&t<30?1:.42));
 if(t>54){hour=17.75;$('hour').value=hour}
 px=X0+x/cell;py=Y0-y/cell;zoom=z;yaw=d;pitch=p;dirty=true;if(performance.now()-lastLoad>500){lastLoad=performance.now();load()}
}
function door(){
 let [x,y]=pos(),e=gates.find(e=>Math.hypot(...e.local(x,y).map((v,i)=>i?v:v-e.l/2))<53);
 if(!e){$('desc7').textContent='Move within 53 m of a gate.';return}
 let [s,t]=e.local(x,y);if(e.open&&Math.abs(t+5)<1.2&&Math.abs(s-e.l/2)<e.gap)return;
 e.open=!e.open;$('desc7').textContent=e.name+' Gate · '+(e.open?'open':'closed');dirty=true
}

const sheet=document.createElement('dialog');
sheet.style.cssText='width:min(94vw,1080px);border:0;border-radius:10px;background:#182f2b;color:#f7e4bc';
sheet.innerHTML='<button id="dismiss7">Close</button> <a id="download7" download="Delhi-V7.jpg">Save screenshots</a><p id="status7"></p><img style="width:100%" alt="Delhi checkpoint comparison" id="photo7">';
document.body.append(sheet);
let gallery=document.createElement('button');gallery.textContent='Capture viewpoints · P';gallery.onclick=photos;$('guide').append(gallery);
function photos(){
 if(capture7||sheet.open)return;
 stop();$('guide').hidden=true;
 let saved=[px,py,zoom,flying,yaw,pitch,site,up,medieval,$('spots7').value,home],c=document.createElement('canvas'),g=c.getContext('2d'),i=0,pass=0;
 let views=[0,2,15,6,5,10,16,1,-1,17];c.width=1920;c.height=5*581;
 if(town){views=[0,2,18,19,23,10,24,31,1,-1];$('download7').download='Delhi-Lal-Kot.jpg'}
 g.fillStyle='#162d28';g.fillRect(0,0,c.width,c.height);g.font='23px Georgia';g.fillStyle='#f6deb4';
 function next(){pass=0;let v=views[i];if(v<0)setEra(false);else visit7(v);dirty=true}
 function restore(){
 capture7=null;setEra(saved[8]);flight(saved[3]);[px,py,zoom,flying,yaw,pitch,site,up]=saved;prev=null;home=saved[10];$('spots7').value=saved[9];load();dirty=true
 }
 capture7=()=>{
 dirty=true;if(++pass<3||!raw(480,355)||!raw(1100,850))return;
 let x=i%2*960,y=Math.floor(i/2)*581;
 let ratio=Math.min(960/innerWidth,540/innerHeight),a=innerWidth*ratio,b=innerHeight*ratio;
 for(let l of [cv,medieval?$('fort7'):$('liveModels')])if(l&&!l.hidden&&l.style.display!=='none')g.drawImage(l,x+480-a/2,y+270-b/2,a,b);
 g.fillText(views[i]<0?'5000 BCE · same coordinates':'1100 CE · '+dest[views[i]][0],x+16,y+569);
 if(++i<views.length){next();return}
 restore();c.toBlob(blob=>{if($('photo7').src)URL.revokeObjectURL($('photo7').src);$('download7').href=$('photo7').src=URL.createObjectURL(blob)},'image/jpeg',.92);
 $('status7').textContent='Delhi · 10 live views'+(performance.memory?' · '+Math.round(performance.memory.usedJSHeapSize/1048576)+' MiB JS heap (approx.)':'');
 sheet.showModal()
 };
 next()
}
$('dismiss7').onclick=()=>sheet.close();
function plan(){
 let c=$('plan7'),w=c.width=c.clientWidth,h=c.height=c.clientHeight,wide=!!$('wide16')?.checked,k=wide?Math.min(w,h)/5200:Math.min(w/1370,h/1110),p=([x,y])=>[w/2+(x-620)*k,h/2-(y-450)*k];
 Kot.map(c.getContext('2d'),p,k,$('zones7').checked,$('evidence7').checked,[...pos(),yaw]);
 $('legend7').textContent=$('evidence7').checked?'Green · near surviving references   /   Ochre · inferred   /   Purple · speculative':'Click to fly · North up · reconstructed tracks';
 if(wide)$('legend7').textContent='5 km across · Crops and settlements are illustrative · Click to fly · North up';
 c.onclick=ev=>{jump(E+620+(ev.offsetX-w/2)/k,N+450-(ev.offsetY-h/2)/k);flight(true);zoom=170;pitch=-.63;$('fortMap').hidden=true}
}
function mapToggle(){stop();$('fortMap').hidden=!$('fortMap').hidden;if(!$('fortMap').hidden){
 if($('wide16')){let [x,y]=pos();$('wide16').checked=Math.abs(x-620)>655||Math.abs(y-450)>515}
 plan()
}}
if(town?.country){
 $('fortMap').querySelector('strong').innerHTML='Lal Kot <label><input type="checkbox" id="wide16"> Countryside</label>';
 $('wide16').onchange=plan
}
$('zones7').onchange=$('evidence7').onchange=plan;$('close7').onclick=mapToggle;
if(!town)$('help').insertAdjacentHTML('beforebegin','<a href="walk10.html">Open V10 city</a>');
$('collapse7').onclick=()=>{$('collapse7').textContent=$('period7').classList.toggle('fold')?'⌃':'⌄'};
if(location.pathname.endsWith('walk15.html')){
 $('year7').add(new Option('1526 CE · Lodi Delhi',2));
 $('after7').disabled=false;
}
function toLodi(){
 const [x,y]=pos();
 location.href='walk1526.html?'+new URLSearchParams({year:1526,e:E+x,n:N+y,dir:yaw,tilt:pitch,alt:zoom,walk:+!flying,clock:hour,quality:detail})
}
$('year7').onchange=()=>{if($('year7').value==='2')return toLodi();setEra(!!+$('year7').value);$('year7').blur()};
$('before7').onclick=()=>setEra(false);$('after7').onclick=()=>medieval&&$('year7').length>2?toLodi():setEra(true);
$('visit7').onclick=()=>{stop();visit7(1)};$('jump7').onclick=()=>{stop();visit7(+$('spots7').value)};
$('spots7').onchange=()=>{$('jump7').click();$('spots7').blur()};
$('tour7').onclick=toggle;$('door7').onclick=door;
addEventListener('keydown',ev=>{
 if(sheet.open)return;
 if(ev.code==='KeyP'&&!ev.repeat){photos();return}
 if(ev.repeat||/INPUT|SELECT/.test(ev.target.tagName))return;
 if(ev.key==='Escape'||['w','a','s','d'].includes(ev.key))stop();
 if(!medieval&&!$('worldMap')?.hidden)return;
 let action={'[':()=>setEra(false),']':()=>$('after7').click(),...(medieval?{m:mapToggle,o:door,t:toggle,escape:()=>{$('fortMap').hidden=true;document.body.classList.remove('clean')}}:{})}[ev.key.toLowerCase()];
 if(action){ev.preventDefault();ev.stopImmediatePropagation();action()}
},true);
addEventListener('resize',()=>{if(!$('fortMap').hidden)plan()});
const terrainCache=town?new Float32Array(1280*1160):null;
function grid10(i,j){
 let n=(j+100)*1280+i;
 return terrainCache[n]||(terrainCache[n]=H(i,j))
}
height=(x,y)=>{
 if(!active)return baseHeight(x,y);
 let a=(x-X0)*cell,b=(Y0-y)*cell;
 if(!town||a<=0||a>=1260||b<=-90||b>=1050||Math.abs(a-480)<27&&Math.abs(b-355)<27)return H(a,b);
 let i=a|0,j=Math.floor(b),u=a-i,v=b-j;
 return ((1-u)*grid10(i,j)+u*grid10(i+1,j))*(1-v)+((1-u)*grid10(i,j+1)+u*grid10(i+1,j+1))*v
};
drawFlora=a=>{if(!active)flora(a)};
radar=()=>{
 const version=town?.craft?'15':'10';
 if(!medieval){oldRadar();$('back').href+='&year=-5000'+(town?'&build='+version:'');return}
 let [x,y]=pos(),k=Math.min(.078,78/Math.max(1000,zoom*2)),c=$('radar').getContext('2d');
 c.fillStyle='#dfcda2';c.fillRect(0,0,96,96);Kot.map(c,([a,b])=>[48+(a-x)*k,48+(y-b)*k],k,false,false,[x,y,yaw]);
 $('back').href='index.html?year=1100&e='+(E+x)+'&n='+(N+y)+'&dir='+yaw
 if(town)$('back').href+='&build='+version+'&clock='+hour+'&quality='+detail+'&tilt='+pitch+(town.craft?'&weather='+town.weather:'');
};
let origFlight=flight;flight=on=>{up=false;prev=null;origFlight(on)};
render=()=>{
 let [x,y]=pos();active=medieval&&Math.hypot(x-610,y-450)<3400;
 if(medieval)$('human').checked=false;
 if(active){
 prepare();
 const relocate=town?.temple18?.update(x,y,prev);
 if(relocate){
 [x,y,yaw]=relocate;px=X0+x/cell;py=Y0-y/cell;prev=null;up=false;pitch=.015
 }
 if(!flying)walk(x,y)
 }
 original();
 if(active&&raw(480,355)&&raw(1100,850)&&raw(190,749)){
 draw??=masonry7();draw(...pos(),H);$('grade').textContent='Lal Kot · reconstructed'
 }else if($('fort7'))$('fort7').hidden=true;
 if(town&&town.display&&medieval)town.display(...pos(),tour);
 if(capture7)capture7();
 active=false
};
frame=now=>{
 if(!ready){
 ready=true;priorHuman=$('human').checked;setEra(medieval);
 for(let el of [$('radar'),$('radar').nextElementSibling]){
 let old=el.onclick;el.onclick=ev=>medieval?mapToggle():old?.call(el,ev)
 }
 if(medieval&&!query.has('e'))visit7(town?23:1);
 if(query.has('view')&&dest[+query.get('view')])visit7(+query.get('view'));
 if(town?.craft&&dest[+query.get('view')]?.[0]==='Market at dusk'&&!query.has('clock'))$('hour').value=hour=17.8;
 if(query.has('dir'))yaw=+query.get('dir');
 if(query.has('alt')&&query.get('walk')!=='1'){
  zoom=clamp(+query.get('alt'),4,ceiling);pitch=clamp(+query.get('tilt'),-1.04,.4);
  $('hour').value=hour=clamp(+query.get('clock'),0,23.99);load()
 }
 if(town&&query.get('walk')==='1'){
 flight(false);
 if(town.craft&&medieval&&!query.has('view')){
 const [x,y]=pos();
 let nearest=0,dist=Infinity;
 dest.forEach(([,a,b,z],i)=>{let d=Math.hypot(a-x,b-y);if(z<=0&&d<dist){dist=d;nearest=i}});
 $('spots7').value=nearest
 }
 if(query.has('clock')){$('hour').value=hour=clamp(+query.get('clock'),0,23.99)}
 if(query.has('tilt'))pitch=clamp(+query.get('tilt'),-1.04,.4);
 if(query.has('quality')){$('preset').value=String(clamp(+query.get('quality')|0,0,2));$('preset').dispatchEvent(new Event('change'))}
 }
 }
 if(tour)travel();if(flying){prev=null;up=false}
 oldFrame(now)
};
})();
