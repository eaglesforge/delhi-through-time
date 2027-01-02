'use strict';
const param=new URLSearchParams(location.search),riverMode=param.get('tour')==='river';
const landMode=param.get('tour')==='land';
const chapters=riverMode?riverChapters:landMode?landChapters:allChapters;
let relic=null;
const fortMap=()=>!riverMode&&!landMode&&cursor===last&&overview&&!compare;
const last=chapters.length-1,range=$('#scrub'),modal=$('dialog'),split=$('#split input');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const byYear=y=>chapters.findIndex(c=>c.year===y);
let cursor=byYear(Number(param.get('year'))),playing=false,speed=1,hold=0,compare=false,focusMode=true,overview=false;
if(cursor<0)cursor=riverMode||landMode?0:byYear(1656);
function switchTour(film,year){
 const url=new URL(location.href);url.searchParams.delete('year');url.searchParams.delete('fort');url.searchParams.delete('tour');
 if(film)url.searchParams.set('tour',film==='land'?'land':'river');
 if(year)url.searchParams.set('year',year);
 location.assign(url)
}
$('#riverTour').onclick=()=>switchTour(!(riverMode||landMode),riverMode||landMode?chapters[round(cursor)].year:null);
if(riverMode){
 $('#riverTour').textContent='Full atlas';$('#seven').hidden=true;
 $('#start').textContent='From Salimgarh ↻';$('.sub').textContent='River tour';
 document.title='The lost channel · The Making of Delhi';
}
if(landMode){
 $('#riverTour').textContent='Full atlas';$('#seven').hidden=true;
 $('#start').textContent='From the ridge ↻';$('.sub').textContent='Between forts';
 document.title='Between the forts · The Making of Delhi'
}
let dpr=1,grips=new Map(),pinch=0,dragged=false,labelAreas=[],dirty=true,previous=-1,noteTimer;
const current=()=>chapters[clamp(round(cursor),0,last)];
const scaleFor=width=>(W<720?W*.85:W-Math.min(360,W*.31)-104)/width;
function narrow(){return W<=720&&innerHeight>540}
function readSize(){
 const w=map.clientWidth,h=map.clientHeight;
 dpr=min(devicePixelRatio,1.8,2200/w,1350/h);
 map.width=round(w*dpr);map.height=round(h*dpr);W=w;H=h;
 dirty=true
}
function camera(){
 const edge=narrow()?0:Math.min(360,W*.31);
 const reserve=narrow()&&!$('article').classList.contains('fold')&&(riverMode||reader.enabled);
 const card=reserve?min(238,H*.49):$('article').getBoundingClientRect().height;
 ox=(W+edge)*.5;oy=(H-(narrow()?card:0))*.5+12;
 K=clamp((W-edge-(narrow()?18:68))/view.width,.011,1.1);
 if(overview){
  K=min((W-edge-60)/20600,(H-(narrow()?card:0)-35)/(tilt*24200));
  K=max(.009,K)
 }
}
const screen=(x,y)=>[ox+(x-view.x)*K,oy-(y-view.y)*tilt*K];
const local=(x,y)=>[view.x+(x-ox)/K,view.y-(y-oy)/(tilt*K)];
const plan=[
 [6400,9760,-900,2,'Purana Qila mound'],[810,450,1040,3,'Lal Kot'],[1740,1260,1151,4,'Qila Rai Pithora'],[863,255,1196,5,'Qutb Minar'],
 [8066,5100,1280,6,'Kilokhari'],[3980,2960,1299,7,'Siri'],[1510,3540,1300,7,'Hauz Khas'],
 [8520,-700,1320,8,'Tughlaqabad'],[9290,-2170,1325,9,'Adilabad'],[3600,1390,1326,10,'Jahanpanah'],
 [6280,12865,1351,11,'Firoz Shah Kotla'],[6235,7760,1320,17,'Nizamuddin'],[4580,6100,1430,13,'Kotla Mubarakpur'],
 [4030,7918,1517,13,'Sikandar Lodi’s tomb'],[6390,9780,1533,15,'Purana Qila'],
 [6250,15645,1545,16,'Salimgarh'],[7090,7970,1562,17,'Humayun’s Tomb'],
 [6000,14920,1639,20,'Red Fort'],[4850,14970,1648,22,'Chandni Chowk'],[5280,14320,1650,21,'Jama Masjid'],
 [4220,14980,1650,22,'Fatehpuri Masjid'],[4540,15458,1866,29,'Delhi Junction'],
 [2040,10191,1912,32,'Viceroy’s House'],[2970,10570,1921,32,'Council House'],[4990,10132,1922,32,'India Gate'],
 [3920,12320,1930,32,'Connaught Place'],[9040,16390,2002,36,'Metro crossing'],
 [-246,-445,1230,5,'Hauz-i-Shamsi'],[3470,453,1340,10,'Satpula'],[4620,16450,1748,24,'Qudsia Bagh']
];
// A small set of labels keeps the capitals legible at regional scale.
const capitals=[
 [810,450,1040,3,'I · Lal Kot','Lal Kot and Qila Rai Pithora'],
 [3980,2960,1299,7,'II · Siri','Siri'],
 [8520,-700,1320,8,'III · Tughlaqabad','Tughlaqabad'],
 [3600,1390,1326,10,'IV · Jahanpanah','Jahanpanah'],
 [6280,12865,1351,11,'V · Firozabad','Firozabad'],
 [6390,9780,1533,15,'VI · Purana Qila','Dinpanah and Shergarh'],
 [5510,14890,1639,21,'VII · Shahjahanabad','Shahjahanabad']
];
function labelMap(year,left,right,areas){
 if(!state.names)return;
 const busy=[],active=current(),activeI=allChapters.findIndex(c=>c.year===active.year);
 if(fortMap()){fortPins(areas);return}
 const keySites=overview&&year>=1040?[...capitals,[2910,10200,1912,32,'New Delhi']]:plan;
 const sites=keySites.filter(s=>s[2]<=year&&!(s[4]==='Purana Qila mound'&&year>=1533));
 if(!overview&&state.farms&&K>.068){
  for(const v of hamlets)if(landVisible(v,year)&&near(v[0],v[1])&&(landMode||K>.12))
   sites.push([v[0],v[1],v[2],-1,v[4]])
 }
 if(!overview&&year>=1857&&year<1858&&state.forces){
  sites.unshift([4770,15900,1857,27,'Kashmere Gate']);
  if(year<1857.42)sites.unshift([7210,15420,1857,25,'Bridge of boats']);
  if(year>=1857.16)sites.unshift([3270,17600,1857,26,'Ridge camp'])
 }
 sites.sort((a,b)=>(b[3]===activeI)-(a[3]===activeI));
 const blocks=[$('article'),$('.zoom')].map(el=>{const r=el.getBoundingClientRect();return [r.left,r.top-map.getBoundingClientRect().top,r.width,r.height]});
 for(let [x,y,b,i,name] of sites){
  if(i===-1&&year<0)continue;
  if(year>=1947&&name==='Viceroy’s House')name='Rashtrapati Bhavan';
  if(year>=1947&&name==='Council House')name='Parliament House';
  const [px,py]=screen(x,y),selected=activeI===i||active.year>=1639&&active.year<=1658&&i===20;
  if(px<left+5||px>right-5||py<0||py>H)continue;
  ctx.font='600 '+(narrow()?11:12)+'px system-ui';
  const w=ctx.measureText(name).width+20,h=24;
  let anchor=0;
  const tower=name==='Qutb Minar'?240*K:name==='Jama Masjid'?120*K:0;
 const side=[3,7,21,32].includes(i)?-1:1;
  const options=overview?[[.65*side,0],[.64*side,-31],[.64*side,32],[0,-35],[0,35],[-.65*side,0]]:[[0,-min(163,43+tower)],[0,35],[.6,-37],[-.6,-37],[.65,40],[-.65,40]];
  for(const [sx,sy] of options){
   const tx=px+sx*w-w/2,ty=py+sy-h/2;
   if(tx<left+3||tx+w>right-3||ty<4||ty+h>H-21)continue;
   if(busy.concat(blocks).some(([u,v,a,d])=>tx<u+a+4&&tx+w+4>u&&ty<v+d+4&&ty+h+4>v))continue;
   anchor=[tx,ty,w,h];break
  }
  if(!anchor)continue;
  const [tx,ty]=anchor;
  ctx.lineWidth=1.3;ctx.strokeStyle='#4e352b';ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(tx+w/2,ty+h/2);ctx.stroke();
  ctx.fillStyle=i===-1?'#66562e':selected?'#963d24':'#143e3b';ctx.beginPath();ctx.arc(px,py,3.8,0,TAU);ctx.fill();
  ctx.beginPath();ctx.roundRect(tx,ty,w,h,5);ctx.fill();ctx.fillStyle='#fff5d6';ctx.textAlign='center';ctx.fillText(name,tx+w/2,ty+16);
  busy.push(anchor);if(i!==-1)areas.push([...anchor,i])
 }
 if(K<.13){
  const [x,y]=screen(-1100,9420);
  ctx.save();ctx.translate(x,y);ctx.rotate(-1.29);ctx.fillStyle='#473f2f';ctx.font='italic 16px Georgia';
  ctx.fillText('Delhi Ridge',0,0);ctx.restore()
 }
 // Place the river name beside a free reach.
 for(let i=0;i<8;i++){
  const py=H*(.18+.09*i),y=local(0,py)[1],px=screen(axis(y,year),y)[0]+max(16,K*widthAt(y)+9);
  if(px<left||px+75>right||busy.concat(blocks).some(([u,v,a,d])=>px<u+a&&px+69>u&&py<v+d+15&&py>v-6))continue;
  ctx.font='italic 17px Georgia';ctx.textAlign='left';ctx.lineWidth=3;ctx.strokeStyle='#faecc9de';ctx.strokeText('Yamuna',px,py);ctx.fillStyle='#175e65';ctx.fillText('Yamuna',px,py);break
 }
}
// Retain the drawn landscape while the camera rests. Boats, crews and trains
// continue moving. Comparison uses a separate cache for the modern side.
const screenContext=ctx;
const planes=[0,1].map(()=>({el:document.createElement('canvas'),key:''}));
function backdrop(year,layer){
 const key=[year,view.x,view.y,K,ox,oy,map.width,map.height,state.routes,state.settled,state.wet,state.forces,state.farms].join('|');
 if(layer.key===key)return;
 const el=layer.el;
 if(el.width!==map.width||el.height!==map.height){el.width=map.width;el.height=map.height}
 ctx=el.getContext('2d',{alpha:false,willReadFrequently:true});
 ctx.setTransform(dpr*K,0,0,dpr*K,dpr*(ox-K*view.x),dpr*(oy+tilt*K*view.y));
 ctx.lineJoin='round';ctx.lineCap='round';
 try{ground();river();structures();gates();layer.key=key}finally{ctx=screenContext}
}
function scene(year,left,right){
 Y=year;
 const layer=planes[left?1:0];backdrop(year,layer);
 ctx.save();ctx.beginPath();ctx.rect(left,0,right-left,H);ctx.clip();
 ctx.drawImage(layer.el,0,0,W,H);
 ctx.save();ctx.translate(ox-K*view.x,oy+tilt*K*view.y);ctx.scale(K,K);
 ctx.lineJoin='round';ctx.lineCap='round';
 dailyLife();waterHistory();if(relic)outlineFort(relic);
 ctx.restore();labelMap(year,left,right,labelAreas);ctx.restore()
}
function compass(){
 const x=W-(narrow()?24:53),y=narrow()?29:54;
 ctx.save();ctx.translate(x,y);ctx.textAlign='center';ctx.fillStyle='#133936';ctx.font='bold 12px Georgia';ctx.fillText('N',0,-10);
 ctx.beginPath();ctx.moveTo(0,-7);ctx.lineTo(-7,17);ctx.lineTo(0,11);ctx.lineTo(7,17);ctx.closePath();ctx.fill();ctx.restore();
 const size=K>.3?200:K>.13?500:K>.055?1000:K>.025?2000:5000;
 const bx=18,by=narrow()?22:H-22;
 if(!narrow()||!state.traces){
  ctx.save();ctx.translate(bx,by);
  ctx.fillStyle='#fff1d5d9';ctx.fillRect(-6,-19,size*K+12,27);
  ctx.fillStyle='#183837';ctx.fillRect(0,0,size*K,3);ctx.font='bold 11px system-ui';ctx.textAlign='center';
  ctx.fillText(size>=1000?size/1000+' km':size+' m',size*K/2,-4);ctx.restore()
 }
}
function frame(){
 camera();ctx.setTransform(dpr,0,0,dpr,0,0);
 ctx.fillStyle='#d1b889';ctx.fillRect(0,0,W,H);labelAreas=[];
 const i=floor(cursor),a=chapters[i],b=chapters[min(i+1,last)],t=cursor-i;
 const year=mix(a.year,b.year,t),div=compare?W*(.05+.9*(+split.value-5)/90):W;
 scene(year,0,div);if(compare)scene(2020,div,W);Y=year;compass();dirty=false
}
function setView(v){
 overview=false;
 view={x:v.x,y:v.y,width:v.width};
 if(narrow())view.width*=.91;
 dirty=true
}
function setCursor(n,follow=true){
 if(relic){relic=null;previous=-1;$('#again').textContent='↻ Replay';$('#again').title='Replay change at this site'}
 cursor=clamp(n,0,last);
 const i=floor(cursor),a=chapters[i],b=chapters[min(i+1,last)],t=cursor-i,c=current();
 if(follow&&!state.lock){
  const finalView=i===last-1&&!riverMode&&!landMode;
  const edge=narrow()?0:min(360,W*.31);
  const card=narrow()?(reader.enabled&&!$('article').classList.contains('fold')?min(238,H*.49):$('article').getBoundingClientRect().height):0;
  const fullScale=max(.009,min((W-edge-60)/20600,(H-card-35)/(tilt*24200)));
  const goal=finalView?{x:6100,y:8110,width:(W-edge-(narrow()?18:68))/fullScale/(narrow() ? .91 : 1)}:b;
  const u=ease(t),wide=Math.hypot(goal.x-a.x,goal.y-a.y);
  setView({x:mix(a.x,goal.x,u),y:mix(a.y,goal.y,u),width:mix(a.width,goal.width,u)+sin(PI*u)*wide*.48})
 }
 if(cursor===last&&!riverMode&&!landMode&&!state.lock)showFull();
 range.value=cursor;range.style.setProperty('--progress',(100*cursor/last)+'%');
 const date=yearName(c.year);
 const when=t>.001&&t<.999?(W<640?(floor(c.year)===1857?'1857':yearName(mix(a.year,b.year,t))):yearName(a.year)+' → '+yearName(b.year)):date;
 $('#count').textContent=when;range.setAttribute('aria-valuetext',when);
 if(previous!==round(cursor)){
  previous=round(cursor);$('h1').textContent=c.title;$('#period').textContent=c.period;
  $('#body').textContent=c.body;$('#again').hidden=previous===0;
  $('#ruler').textContent=c.rule;
  $('#survivors').hidden=c.year!==2020;
  $('#survivors').textContent='Explore 11 fort sites ↗';
  forceKey()
 }
 $('#extra').hidden=mix(a.year,b.year,t)>=0;dirty=true
}
function say(s){clearTimeout(noteTimer);$('#notice').textContent=s;noteTimer=setTimeout(()=>$('#notice').textContent='',2300)}
function updatePlayLabel(){
 const replay=cursor===last&&(!reader.enabled||reader.finished);
 $('#play').textContent=playing?'Ⅱ   Pause':replay?'↻  Replay':reader.enabled?'▶  Listen':'▶   Play'
}
function run(on){
 playing=on;
 if(!on)reader.pause();
 else if(Number.isInteger(cursor)&&!skipIntro)reader.play();
 updatePlayLabel();
 dirty=true
}
function visit(n){
 if(replayLock)state.lock=$('#lock').checked=false;
 replayLock=false;
 reader.reset();skipIntro=false;
 stopAt=null;run(false);hold=0;setCursor(n);run(false)
}
function replay(){
 const c=current(),i=chapters.indexOf(c);
 if(!i)return;
 stopAt=null;replayLock=false;setView(c);state.lock=$('#lock').checked=true;visit(i-1);hold=5;stopAt=i;skipIntro=true;replayLock=true;run(true)
}
function showFull(){
 view={x:6100,y:8110,width:22100};overview=true;dirty=true
}
function zoom(factor,x=ox,y=oy){
 run(false);camera();
 const [a,b]=local(x,y);
 const edge=narrow()?0:min(360,W*.31);
 view.width=clamp((W-edge-(narrow()?18:68))/(K*factor),850,32000);
 overview=false;camera();const [u,v]=local(x,y);view.x+=a-u;view.y+=b-v;limit();dirty=true
}
function limit(){
 view.x=clamp(view.x,-4800,15500);view.y=clamp(view.y,-5000,21200)
}
function position(e){const r=map.getBoundingClientRect();return [e.clientX-r.left,e.clientY-r.top]}
function dist(){const [[x,y],[u,v]]=[...grips.values()];return Math.hypot(u-x,v-y)}
function hit(x,y){return labelAreas.find(([u,v,w,h])=>x>u&&x<u+w&&y>v&&y<v+h)}
map.onpointerdown=e=>{
 $('aside').hidden=true;map.setPointerCapture(e.pointerId);grips.set(e.pointerId,position(e));
 dragged=grips.size>1;if(grips.size===2)pinch=dist()
};
map.onpointermove=e=>{
 const [x,y]=position(e),p=grips.get(e.pointerId);
 if(!p){map.style.cursor=hit(x,y)?'pointer':'grab';return}
 if(!dragged&&Math.hypot(x-p[0],y-p[1])<4)return;
 dragged=true;run(false);grips.set(e.pointerId,[x,y]);
 if(grips.size===2){
  const d=dist();if(d>5&&pinch>5)zoom(d/pinch);pinch=d
 }else{view.x-=(x-p[0])/K;view.y+=(y-p[1])/(K*tilt);limit();dirty=true}
};
map.onpointerup=e=>{
 const chosen=hit(...position(e));
 grips.delete(e.pointerId);
 if(!dragged&&chosen){
  if(chosen[4]<0){seeFort(ruins[-chosen[4]-2]);return}
  const year=allChapters[chosen[4]].year,index=byYear(year);
  if(index<0)return switchTour(false,year);
  state.lock=false;$('#lock').checked=false;visit(index)
 }
};
map.onlostpointercapture=e=>grips.delete(e.pointerId);
map.onwheel=e=>{e.preventDefault();zoom(Math.exp(-clamp(e.deltaY,-120,120)*.002),...position(e))};
map.ondblclick=e=>zoom(1.6,...position(e));
$('#region').onclick=()=>{if(relic){allForts();return}run(false);stopAt=null;replayLock=false;showFull();state.lock=$('#lock').checked=true;say('Region fixed · Locate returns to the story')};
$('#again').onclick=()=>relic?seeThen(relic,false):replay();
$('#focus').onclick=()=>{state.lock=$('#lock').checked=false;if(relic)setView(relic);else if(cursor===last&&!riverMode&&!landMode)showFull();else setView(current())};
$('#plus').onclick=()=>zoom(1.42);$('#minus').onclick=()=>zoom(.71);
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen?.();
$('#fold').onclick=()=>{
 const folded=$('article').classList.toggle('fold');$('#fold').textContent=folded?'+':'−';dirty=true
};
$('#compare').onclick=()=>{
 if(relic){seeThen(relic,true);return}
 compare=!compare;$('#split').hidden=!compare;$('#compare').setAttribute('aria-pressed',compare);
 if(compare){run(false);if(cursor===last)visit(byYear(1656));say('Drag the divider · 2020 on the right')}
 else{clearTimeout(noteTimer);$('#notice').textContent=''}
 dirty=true
};
split.oninput=()=>{$('#split').style.setProperty('--split',split.value+'%');dirty=true};
$('#layers').onclick=()=>{$('aside').hidden=!$('aside').hidden};
function layer(){
 for(const name in state)state[name]=$('#'+name).checked;
 $('#legend').hidden=!state.traces;forceKey();dirty=true
}
for(const name in state)$('#'+name).onchange=layer;
$('#reset').onclick=()=>{for(const name in state)$('#'+name).checked=['routes','names','settled','farms','forces'].includes(name);layer()};
function stepTo(n){
 const listening=playing&&reader.enabled;
 visit(n);if(listening)run(true)
}
$('#prev').onclick=()=>stepTo(Math.ceil(cursor)-1);
$('#next').onclick=()=>stepTo(floor(cursor)+1);
$('#speed').onclick=()=>{speed=({1:2,2:4,4:.5,.5:1})[speed];$('#speed').textContent=speed+'×'};
$('#play').onclick=()=>{
 if(playing){run(false);return}
 if(cursor===last&&(!reader.enabled||reader.finished))visit(0);
 if(!state.lock&&Number.isInteger(cursor)&&!relic&&!overview)setView(current());
 run(true)
};
$('#start').onclick=()=>{
 if(compare)$('#compare').click();
 state.lock=$('#lock').checked=false;visit(0);run(true)
};
range.max=last;
range.oninput=()=>visit(+range.value);
range.onchange=()=>{if(reader.enabled&&!Number.isInteger(cursor))visit(round(cursor))};
for(const i of landMode?[0,1,2,3,4,5,6,7,8]:riverMode?[0,1,2,3,4,5,6,7,8,9,10]:[0,3,7,11,14,18,22,25,30,34,37]){
 const b=document.createElement('button');b.textContent=chapters[i].year<0?yearName(chapters[i].year):floor(chapters[i].year);b.style.left=100*i/last+'%';b.onclick=()=>visit(i);$('#ticks').append(b)
}
function openDialog(mode){
 run(false);$('aside').hidden=true;
 const content=$('#content'),c=current();content.replaceChildren();
 function add(tag,text){const el=document.createElement(tag);el.textContent=text;content.append(el);return el}
 $('#dialogTitle').textContent=mode==='browse'?(riverMode?'The lost channel':'Journey through Delhi'):mode==='info'?'Reading the atlas':c.title;
 if(mode==='seven'){
  $('#dialogTitle').textContent='Explore Delhi';
  const menu=add('div','');menu.className='journeys';
  for(const [title,caption,action] of [
   ['Between forts','Farms, villages & scrub · 9 stops',()=>switchTour('land')],
   ['The revolt of 1857','From the bridge to the breach',()=>{
    if(compare)$('#compare').click();
    state.lock=$('#lock').checked=false;state.forces=$('#forces').checked=true;
    visit(byYear(1857));run(true)
   }],
   ['What survives?','11 sites on the 2020 map',allForts]
  ]){
   const b=document.createElement('button'),small=document.createElement('small');
   b.textContent=title;small.textContent=caption;b.append(small);menu.append(b);
   b.onclick=()=>{modal.close();action()}
  }
  add('h3','Seven cities of Delhi');
  add('p','Successive rulers moved their courts across the ridge and the plain. Many older settlements stayed alive. This traditional list follows seven capitals through that changing landscape.');
  const all=add('button','See all seven on the map');all.className='primary';
  all.onclick=()=>{
   modal.close();if(compare)$('#compare').click();
   state.names=$('#names').checked=true;visit(byYear(1656));$('#region').click()
  };
  for(const [,,,i,name,title] of capitals){
   const b=add('button',title),s=document.createElement('span');s.textContent=name.split(' · ')[0]+' · '+yearName(chapters[i].year);b.prepend(s);
   b.className='entry';b.onclick=()=>{modal.close();state.lock=$('#lock').checked=false;visit(i)}
  }
  add('p','Dates show the scene you will visit. Use Field notes for evidence and earlier phases of construction.');
 }else if(mode==='remains'){
  $('#dialogTitle').textContent='What survives?';
  add('p','Choose a site to see its setting in 2020. The dashed perimeter marks the former enclosure. Surviving sections are described for each site.');
  const all=add('button','All sites on the map');all.className='primary';all.onclick=()=>{modal.close();allForts()};
  ruins.forEach((r,i)=>{
   const b=add('button',r.name),s=document.createElement('span');s.textContent=(i+1)+' · '+r.status;b.prepend(s);
   b.className='entry ruin';b.onclick=()=>{modal.close();seeFort(r)}
  });
  add('p','Kilokhari also figures in the story. Its palace plan is too uncertain to draw a present-day fort circuit.');
 }else if(mode==='browse'){
  chapters.forEach((ch,i)=>{
   const b=add('button',ch.title),s=document.createElement('span');s.textContent=yearName(ch.year);b.prepend(s);
   b.className='entry';b.setAttribute('aria-current',i===round(cursor));b.onclick=()=>{modal.close();visit(i)}
  })
 }else{
  if(mode==='notes'){
   const listen=add('button','▶  Listen to this scene');listen.id='readNotes';
   listen.onclick=()=>{modal.close();reader.restart(true)};
   if(relic){
    $('#dialogTitle').textContent=relic.name;add('h3','2020 · '+relic.status);add('p',relic.body);
    for(const [title,text] of detailSections(c,null,relic)){add('h3',title);add('p',text)}
    const b=add('button','Compare then and now');b.className='primary';b.onclick=()=>{modal.close();seeThen(relic,true)}
   }else{
   add('h3',yearName(c.year)+' · '+c.rule);add('p',c.body);
   const from=chapters[round(cursor)-1];
   for(const [title,text] of detailSections(c,from,null)){add('h3',title);add('p',text)}
   const i=chapters.indexOf(c);
   if(i>0){
    const b=add('button','↻  Replay change at this site');b.className='primary';
    b.onclick=()=>{modal.close();replay()}
   }
   }
  }else{
   add('h3','Why seven cities?');
   add('p','Seven is a familiar way to group Delhi’s capitals. It does not mean the entire city was destroyed seven times. A new court could reuse walls, join earlier towns or move while old neighbourhoods remained. Kilokhari, Adilabad and several other places fall outside many lists.');
   add('h3','Follow the water');
   add('p','Select Region to hold one view through time. Compare places the modern city on the right. In Layers, river traces show the modelled Mughal and modern channels. Monsoon widens the water for illustration only.');
   add('h3','Scale and evidence');
   add('p','The horizontal scale follows the project’s UTM 43N coordinates. North–south distance is compressed in this oblique view. Monument heights, water widths, most buildings, road lines, construction timing and losses are illustrative. The terrain is a modern surface, not an ancient survey.');
   add('p','The first channels come from two project terrain experiments. The Sultanate course follows the 1526 project hypothesis. Historical riverfront relationships constrain the Mughal course. Later positions interpolate towards low points in the modern elevation model. No year-by-year migration record is implied.');
   add('p','Project geometry from Delhi Through Time. Relief produced using Copernicus WorldDEM-30 © DLR e.V. 2010–2014 and © Airbus Defence and Space GmbH 2014–2018 provided under COPERNICUS by the European Union and ESA, all rights reserved. The licensor and Copernicus programme and data providers assume no liability for the elevation data.');
   const credit=add('a','Copernicus DEM · data and terms ↗');credit.href='https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM';credit.target='_blank';credit.rel='noopener'
  }
  add('h3','Historical references');
  for(const id of mode==='notes'?(relic?relic.sources:c.sources):Object.keys(refs)){
   const [title,url]=refs[id],a=add('a',title+' ↗');a.href=url;a.target='_blank';a.rel='noopener noreferrer'
  }
 }
 modal.showModal();modal.scrollTop=0;
 if(mode==='browse')$('button[aria-current=true]').scrollIntoView({block:'center'})
}
$('#survivors').onclick=()=>openDialog('remains');
$('#browse').onclick=()=>openDialog('browse');
$('#seven').onclick=()=>openDialog('seven');
$('#detail').onclick=()=>openDialog('notes');$('#info').onclick=()=>openDialog('info');
$('#close').onclick=()=>modal.close();
window.onkeydown=e=>{
 if(modal.open||e.target.matches('input,button,a,select'))return;
 if(e.key==='ArrowRight')$('#next').click();
 if(e.key==='ArrowLeft')$('#prev').click();
 if(e.code==='Space'){e.preventDefault();$('#play').click()}
 if(e.key==='Escape')$('aside').hidden=true
};
let lastTime=0,stopAt=null,skipIntro=false,replayLock=false;
const reader=createReader();
function endAtStop(){
 if(cursor===stopAt&&stopAt!==null&&replayLock)state.lock=$('#lock').checked=false;
 replayLock=false;
 stopAt=null;run(false)
}
function advance(dt){
 if(!playing)return;
 if(Number.isInteger(cursor)&&!skipIntro){
  if(reader.wait(dt))return;
  if(cursor===last||cursor===stopAt){endAtStop();return}
  if(!reader.enabled&&hold<5){hold+=dt*speed;return}
  reader.reset()
 }
 skipIntro=false;dt*=speed;
 const to=floor(cursor)+1;
 const next=cursor+dt/7;
 if(next+1e-7>=to){
  setCursor(to);hold=0;
  if(reader.enabled)reader.play();
  else if(to===last||to===stopAt)endAtStop()
 }else setCursor(next)
}
function tick(now){
 requestAnimationFrame(tick);
 if(now-lastTime<32||document.hidden)return;
 const dt=min((now-lastTime)/1000,.22);lastTime=now;
 if(!modal.open){if(!reduced||playing)T+=dt;advance(dt)}
 if(dirty||playing||(!reduced&&!modal.open))frame()
}
new ResizeObserver(readSize).observe(map);readSize();visit(cursor);frame();requestAnimationFrame(tick);
if((riverMode||landMode)&&!reduced&&!reader.enabled&&cursor===0)run(true);


function forceKey(){
 const y=current().year,el=$('#sides');
 el.hidden=!state.forces||![1398,1739,1857].includes(floor(y));
 el.textContent=y===1398?'Timur’s forces':y===1739?'Nadir Shah’s forces':y===1857?'Rebel sepoys':y===1857.75?'British-led forces':'Rebels    /    British-led forces';
 if(y===1857.25||y===1857.5){
  el.replaceChildren('Rebels');const side=document.createElement('span');side.textContent='British-led forces';el.append(side)
 }
 el.dataset.kind=y===1857?'green':y===1857.25||y===1857.5?'both':'red'
}
function allForts(){
 if(landMode||riverMode){switchTour(false,2020);return}
 if(compare)$('#compare').click();
 state.names=$('#names').checked=true;state.lock=$('#lock').checked=false;
 visit(last);showFull()
}
function seeFort(site){
 if(landMode||riverMode){
  const url=new URL(location.href);url.searchParams.delete('tour');url.searchParams.set('year','2020');url.searchParams.set('fort',ruins.indexOf(site));location.assign(url);return
 }
 allForts();relic=site;setView(site);
 $('#period').textContent='Forts today · '+(ruins.indexOf(site)+1)+' / '+ruins.length;
 $('#ruler').textContent=site.status;$('h1').textContent=site.name;
 $('#body').textContent=site.body;$('#survivors').textContent='All fort sites ↗';
 $('#again').textContent='See '+site.year;$('#again').title='Open the earlier scene'
}
function seeThen(r,splitView){
 state.lock=$('#lock').checked=false;visit(byYear(r.year));setView(r);
 if(splitView&&!compare)$('#compare').click()
}
function outlineFort(site){
 ctx.save();ctx.setLineDash([7/K,5/K]);
 for(const name of site.ids){
  const p=circuit[name];route(p,'#fff3c6',5/K);route(p,'#943d1d',2.5/K)
 }
 ctx.restore()
}
function fortPins(areas){
 const offset=[[-1,20],[-1,-20],[1,-26],[1,-4],[1,28],[1,7],[1,20],[1,30],[1,-37],[1,-5],[-1,-10]];
 const small=W<950||H<520;
 for(const [i,r] of ruins.entries()){
  const [x,y]=screen(r.x,r.y),[dir,dy]=offset[i],t=(i+1)+(small?'':'  '+r.name);
  ctx.font='bold 12px system-ui';ctx.textAlign='center';
  const w=small?26:ctx.measureText(t).width+24,h=25;
  const tx=clamp(x+dir*(w*.5+16),w*.5+6,W-w*.5-6),ty=clamp(y+dy,17,H-(narrow()?$('article').getBoundingClientRect().height+32:28));
  ctx.lineWidth=1.5;ctx.strokeStyle='#613520';ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(tx,ty);ctx.stroke();
  ctx.fillStyle='#8a351e';ctx.beginPath();ctx.arc(x,y,3.8,0,TAU);ctx.fill();
  ctx.fillStyle='#123d38';ctx.beginPath();ctx.roundRect(tx-w/2,ty-h/2,w,h,small?13:6);ctx.fill();
  ctx.lineWidth=1.2;ctx.strokeStyle='#fbdaa1';ctx.stroke();ctx.fillStyle='#fff3d6';ctx.fillText(t,tx,ty+4);
  areas.push([tx-w/2,ty-h/2,w,h,-i-2])
 }
}
if(!landMode&&!riverMode&&cursor===last&&param.has('fort')&&ruins[+param.get('fort')])seeFort(ruins[+param.get('fort')]);
