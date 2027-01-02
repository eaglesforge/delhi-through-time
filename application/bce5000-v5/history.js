'use strict';
// Delhi 5000 BCE v5. Fork this directory for another period.
function historyMenu(){
 const select=$('visit');
 select.replaceChildren(new Option('Explore 5000 BCE',''));
 riverInfo.cases[Math.min(course,1)].forEach((p,i)=>{
  if(p.type==='reference'&&!$('archaeology').checked)return;
  select.add(new Option((p.model?'Illustration · ':p.type==='reference'?'Reference · ':'')+p.name,i))
 });
}
function visit(i){
 if(i==='')return;
 if(course===2){course=1;$('course').value='1'}
 const p=riverInfo.cases[course][+i];
 if(p.model)$('human').checked=true;
 if(p.type==='seasonal'){$('climate').value='2';season=2}
 if(p.model==='fish')jump(p.e-19,p.n);else jump(p.e,p.n-(p.model?(p.model==='marsh'?19:14):0));
 site='visit'+i;flight(false);pitch=p.model?-.092:-.08;yaw=p.model==='fish'?Math.PI/2:p.yaw;
 $('places').selectedIndex=-1;$('guide').hidden=true;$('visit').blur();dirty=true
}
function installExplorer(){
 const style=document.createElement('style');
 style.textContent=`
 #radar{pointer-events:auto;cursor:zoom-in}
 #worldMap{position:fixed;inset:0;z-index:25;background:#142822;color:#fff9eb;display:grid;grid-template-rows:auto minmax(0,1fr) auto}
 #worldMap[hidden]{display:none}
 #worldMap section{padding:10px 14px;display:flex;align-items:center;gap:8px;flex-wrap:wrap;font:13px system-ui}
 #worldMap section strong{font:19px Georgia;color:#eed5a2;margin-right:auto}
 #worldMap canvas{width:100%;height:100%;cursor:crosshair;touch-action:none}
 #worldMap button{background:#314a41;color:white;border:1px solid #678076}
 #worldMap button:hover,#worldMap .gold{background:#e8ca92;color:#192f26}
 #worldMap input{padding:7px;border-radius:4px;width:150px}
 #worldMap label{display:flex;align-items:center;gap:4px}
 #worldMap input[type=checkbox]{width:auto}
 #worldMap output{flex:1;min-width:150px}
 #routeGuide{position:absolute;top:115px;left:50%;transform:translateX(-50%);background:#182e29e8;padding:6px 11px;border-radius:7px;color:#ffe0a4;pointer-events:none}
 #routeGuide:empty{display:none}
 `;
 document.head.append(style);
 const panel=document.createElement('div');panel.id='worldMap';panel.hidden=true;
 panel.innerHTML=`<section><strong>Delhi · 5000 BCE</strong><input id="findRef" placeholder="Find a place" list="refList" aria-label="Modern place"><datalist id="refList"></datalist><label><input id="refsOn" type="checkbox" checked>Modern names</label><button id="locateMe">My location</button><button id="allDelhi">Full region</button><button id="minusMap">−</button><button id="plusMap">+</button><button id="hideMap">Close · M</button></section><canvas id="chart" aria-label="North up landscape map. Drag to pan, click to mark, scroll to zoom."></canvas><section><output id="mapStatus"></output><button id="clearPin">Clear pin</button><button id="goPin" class="gold">Travel to pin</button></section>`;
 document.body.append(panel);
 const guide=document.createElement('span');guide.id='routeGuide';document.body.append(guide);
 const trigger=document.createElement('button');trigger.textContent='Map · M';$('radar').after(trigger);
 trigger.style.cssText='position:absolute;right:15px;top:216px;background:#17382e;color:#ffe0a4;z-index:2';
 const canvas=$('chart'),c=canvas.getContext('2d'),images={};
 let X,Y,S,pin,drag;
 const here=()=>[left+(px+.5)*cell,topY-(py+.5)*cell];
 const screen=(e,n)=>[canvas.width/2+(e-X)*S,canvas.height/2+(Y-n)*S];
 const coord=(x,y)=>[X+(x-canvas.width/2)/S,Y-(y-canvas.height/2)/S];
 const distance=d=>d<1000?Math.round(d)+' m':(d/1000).toFixed(2)+' km';
 function route(){
  if(!pin){guide.textContent='';return ''}
  let [e,n]=here(),a=pin[0]-e,b=pin[1]-n;
  const text=distance(Math.hypot(a,b))+' · '+Math.round((Math.atan2(a,b)*180/Math.PI+360)%360)+'°';
  guide.textContent='◆ '+text;return text
 }
 function paint(){
  if(panel.hidden)return;
  let W=canvas.width,H=canvas.height,[x,y]=screen(left,topY),side=S*100000;
  c.fillStyle='#223d35';c.fillRect(0,0,W,H);
  const water=['A','B'][course]+['dry','base','wet'][season];
  for(const key of ['terrain',...(course<2&&showWater?[water+(side<1550?'-overview':'')]:[])]){
   let img=images[key];if(!img){img=images[key]=new Image();img.onload=paint;img.src='../tiles/bce5000/'+key+'.png?v=62DE383565644A00'}
   if(img.naturalWidth)c.drawImage(img,x,y,side,side)
  }
  c.font='bold 12px system-ui';c.lineWidth=3;c.strokeStyle='#fff5df';c.lineJoin='round';
 const placed=[];
 if($('modernRelief')?.checked){
  const z=clamp(Math.ceil(Math.log2(side/256)),0,4),count=2**z,tile=side/count;
  for(let i=Math.max(0,Math.floor(-x/tile));i<Math.min(count,(W-x)/tile);i++)
   for(let j=Math.max(0,Math.floor(-y/tile));j<Math.min(count,(H-y)/tile);j++){
    const url='../tiles/elevation/'+z+'/'+i+'/'+j+'.png?v=62DE383565644A00';
    if(!images[url]){const img=images[url]=new Image();img.onload=paint;img.src=url}
    if(images[url].naturalWidth)c.drawImage(images[url],x+i*tile,y+j*tile,tile+.4,tile+.4)
   }
 }
 const centre=riverInfo.cases[course]?.find(p=>p.model==='fish');
 if(centre){
  let [u,v]=screen(centre.e-1000,centre.n+1000);c.save();c.setLineDash([7,4]);c.strokeStyle='#8c452a';c.lineWidth=2;
  c.strokeRect(u,v,2000*S,2000*S);c.restore()
 }
  function mark(e,n,label,col,r,force=false){
   let [a,b]=screen(e,n);if(a<0||b<0||a>W||b>H)return;
   c.fillStyle=col;c.beginPath();c.arc(a,b,r,0,7);c.fill();
   if(!force&&placed.some(([u,v])=>Math.abs(u-a)<110&&Math.abs(v-b)<18))return;
   placed.push([a,b]);c.strokeText(label,a+7,b-5);c.fillText(label,a+7,b-5)
  }
  if(course<2)for(let p of riverInfo.cases[course]){
   if(p.model?$('human').checked:p.type==='reference'?$('archaeology').checked:p.type==='seasonal'?season===2:true)mark(p.e,p.n,p.name,p.model?'#992f17':'#12485b',4)
  }
  if(course<2&&$('human').checked){
   const base=riverInfo.cases[course].find(p=>p.model==='fish');
   for(let i=0;i<15;i++){
    const known=bandCache.get([course,season,i].join('/'));
    const E=known?base.e+known[0]:left+(i%5+.28+.44*rand(33,i))*20000;
    const N=known?base.n+known[1]:topY-(Math.floor(i/5)+.28+.44*rand(i,82))*100000/3;
    mark(E,N,(known?'Camp ':'~ Camp ')+(i+1),'#a23917',4)
   }
  }
  if($('refsOn').checked)for(let p of source)mark(p.east43,p.north43,p.name,'#394535',2);
  const [e,n]=here(),[a,b]=screen(e,n);
  if(pin){
   let [u,v]=screen(...pin);c.save();c.strokeStyle='#a33d23';c.setLineDash([6,5]);c.lineWidth=2;c.beginPath();c.moveTo(a,b);c.lineTo(u,v);c.stroke();c.restore();
   mark(...pin,'Waypoint','#a33d23',6,true)
  }
  c.save();c.translate(a,b);c.rotate(yaw);c.fillStyle='#133f33';c.beginPath();c.moveTo(0,-16);c.lineTo(9,10);c.lineTo(0,6);c.lineTo(-9,10);c.closePath();c.stroke();c.fill();c.restore();
  const scale=10**Math.floor(Math.log10(160/S)),len=scale*S;
  c.fillStyle='#16362eee';c.fillRect(10,H-45,len+32,36);c.fillStyle='white';c.fillText(distance(scale),19,H-27);c.fillRect(19,H-21,len,2);
  c.strokeText('↑ N',W-44,25);c.fillStyle='#15362c';c.fillText('↑ N',W-44,25);
  const nearest=source.reduce((best,p)=>Math.hypot(p.east43-e,p.north43-n)<Math.hypot(best.east43-e,best.north43-n)?p:best,source[0]);
  $('mapStatus').textContent='You · '+Math.round(e)+' E  '+Math.round(n)+' N · UTM 43N · '+distance(Math.hypot(nearest.east43-e,nearest.north43-n))+' from '+nearest.name+(pin?'  |  Pin '+route():'  |  Click to mark · Drag to pan');
  $('goPin').disabled=!pin
 }
 function size(){canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight;paint()}
 function toggle(){
  panel.hidden=!panel.hidden;held={};mouse=null;
  if(!panel.hidden){[X,Y]=here();S=Math.min(.36,Math.max(.004,innerHeight/Math.max(4200,zoom*6)));size()}
  else{dirty=true;document.activeElement.blur()}
 }
 function scaleBy(q,x=canvas.width/2,y=canvas.height/2){
  let [e,n]=coord(x,y);S=clamp(S*q,Math.min(canvas.width,canvas.height)/120000,2);
  let [u,v]=coord(x,y);X+=e-u;Y+=n-v;paint()
 }
 $('radar').onclick=trigger.onclick=$('hideMap').onclick=toggle;
 $('locateMe').onclick=()=>{[X,Y]=here();paint()};
 $('allDelhi').onclick=()=>{X=left+50000;Y=topY-50000;S=Math.min(canvas.width,canvas.height)/103000;paint()};
 $('plusMap').onclick=()=>scaleBy(2);$('minusMap').onclick=()=>scaleBy(.5);
 $('refsOn').onchange=paint;
 const terrainLabel=document.createElement('label');
 terrainLabel.innerHTML='<input id="modernRelief" type="checkbox"> Modern elevation';
 $('refsOn').parentElement.after(terrainLabel);
 $('modernRelief').onchange=paint;
 $('clearPin').onclick=()=>{pin=null;route();paint()};
 $('goPin').onclick=()=>{if(pin){site='';jump(...pin);flight(true);$('visit').value='';$('places').selectedIndex=-1;toggle()}};
 for(let p of source)$('refList').append(new Option(p.name,p.name));
 function find(){let q=$('findRef').value.trim().toLowerCase(),p=q&&source.find(r=>r.name.toLowerCase().includes(q));if(p){X=p.east43;Y=p.north43;pin=[X,Y];paint()}}
 $('findRef').onchange=find;
 canvas.onwheel=e=>{e.preventDefault();scaleBy(Math.exp(-e.deltaY*.0015),e.offsetX,e.offsetY)};
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.offsetX,e.offsetY,X,Y]};
 canvas.onpointermove=e=>{if(drag){X=drag[2]-(e.offsetX-drag[0])/S;Y=drag[3]+(e.offsetY-drag[1])/S;paint()}};
 canvas.onpointercancel=()=>drag=null;
 canvas.onpointerup=e=>{if(drag&&Math.hypot(e.offsetX-drag[0],e.offsetY-drag[1])<5){
  let [a,b]=coord(e.offsetX,e.offsetY);if(a>=left&&a<left+100000&&b<=topY&&b>topY-100000)pin=[a,b];paint()
 }drag=null};
 window.addEventListener('resize',()=>{if(!panel.hidden)size()});
 window.addEventListener('keydown',e=>{
  if(!panel.hidden&&e.target===$('findRef')&&e.key!=='Escape'){if(e.key==='Enter')find();e.stopImmediatePropagation();return}
  if(e.code==='KeyM'||(!panel.hidden&&e.key==='Escape')){e.preventDefault();e.stopImmediatePropagation();if(!e.repeat)toggle()}
  else if(!panel.hidden)e.stopImmediatePropagation()
 },true);
 setInterval(()=>{if(pin&&!document.hidden)route()},300)
}
function historyInit(){
 try{installExplorer();areaSetup();finalControls()}catch(error){console.error('Map unavailable',error)}
 course=query.get('course')==='2'?2:query.get('course')==='0'?0:1;$('course').value=course;
 $('visit').onchange=()=>visit($('visit').value);
 for(let key of ['archaeology','human','interpret'])$(key).onchange=()=>{historyMenu();dirty=true};
 historyMenu()
}
let lastRadar='';
function radar(){
 const current=site.startsWith('visit')?riverInfo.cases[Math.min(1,course)][+site.slice(5)]:null;
 let note=current?.type==='reference'&&$('archaeology').checked?current.name+' · '+(current.name==='Anangpur'?'Older Palaeolithic reference':'Research anchor'):'';
 if($('human').checked&&course<2)note+=(note?' · ':'')+'Hypothetical camps ON'+(current?.model?' · '+current.name:'');
 if($('interpret').checked)note+=(note?' · ':'')+(course===2?'Original relief test':'D · Modelled channels and pools');
 $('caption').textContent=note;
 $('back').href='../application/index.html?course='+course+'&sc='+['dry','base','wet'][season]+'&e='+(left+(px+.5)*cell)+'&n='+(topY-(py+.5)*cell);
 const key=[revision,Math.round(px),Math.round(py),course,season,Math.round(yaw*40),showWater,$('human').checked,$('archaeology').checked,Math.round(zoom/500)].join();
 if(lastRadar===key)return;lastRadar=key;
 let c=$('radar').getContext('2d'),step=Math.max(.38,zoom/850);
 c.fillStyle='#dfcda2';c.fillRect(0,0,96,96);c.fillStyle='#276d82';
 for(let y=0;y<96;y++)for(let x=0;x<96;x++){
  let i=Math.round(px+(x-48)*step),j=Math.round(py+(y-48)*step);
  if(i>=0&&j>=0&&i<3334&&j<3334&&showWater&&waterAt(i,j)>1)c.fillRect(x,y,1,1)
 }
 for(let p of riverInfo.cases[Math.min(1,course)]){
  if(!(p.model&&$('human').checked&&course<2||p.type==='reference'&&$('archaeology').checked))continue;
  c.fillStyle=p.model?'#ac4625':'#554299';c.fillRect(46+((p.e-left)/cell-.5-px)/step,46+((topY-p.n)/cell-.5-py)/step,4,4)
 }
 c.save();c.translate(48,48);c.rotate(yaw);c.fillStyle='#162f2a';c.beginPath();c.moveTo(0,-7);c.lineTo(-4,4);c.lineTo(4,4);c.fill();c.restore()
}
let clearedAreas=[],clearingKey='';
function campClearing(x,y){
 if(course===2||!$('human').checked)return false;
 const key=[course,season,revision,px>>3,py>>3].join('/');
 if(key!==clearingKey){
  const origin=riverInfo.cases[course].find(p=>p.model==='fish');
  clearedAreas=campPlan(origin).map(([u,v,kind])=>[(origin.e+u-left)/cell-.5,(topY-origin.n-v)/cell-.5,kind==='mobile'?.56:.96]);
  clearingKey=key
 }
 return clearedAreas.some(([i,j,r])=>Math.abs(i-x)<r&&Math.abs(j-y)<r)
}

