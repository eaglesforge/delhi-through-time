'use strict';
// Delhi 5000 BCE v5. Fork this directory for another period.
const reach={pins:[],saved:[],cache:'',selected:null,seen:new Set(),wild:true,active:false};
function groupSize(index,n){
 const total=n*20,main=n===12?30:n===36?90:60,rest=total-main;
 return index===0?main:Math.floor(rest/19)+(index<=rest%19?1:0)
}
function populationNote(){
 const n=+$('popScale').value;
 $('popNote').textContent='Illustrative · '+(20*n)+' people in 20 camps. Yamuna gathering · '+groupSize(0,n)+' people, '+Math.ceil(groupSize(0,n)/5)+' shelters. Others share the remaining population.'
}
const bandCache=new Map();
function campPlan(origin){
 const named=riverInfo.cases[course].filter(p=>p.model);
 const sites=named.map(p=>[p.e-origin.e,p.n-origin.n,p.model]);
 const east=left+(px+.5)*cell-origin.e,north=topY-(py+.5)*cell-origin.n;
 const ax=(origin.e-left)/cell-.5,ay=(topY-origin.n)/cell-.5;
 const surface=(x,y)=>height(ax+x/cell,ay-y/cell);
 const wet=(x,y)=>riverValue(ax+x/cell,ay-y/cell,0)>1.5;
 // One temporary activity area per large sector. No additional permanent structures.
 for(let n=0;n<15;n++){
  const x=left+(n%5+.28+.44*rand(33,n))*20000-origin.e;
  const y=topY-(Math.floor(n/5)+.28+.44*rand(n,82))*100000/3-origin.n;
  if(Math.hypot(east-x,north-y)>800)continue;
  if(![-18,18].every(a=>[-18,18].every(b=>atlas[((ay-y/cell+b)>>9)*7+((ax+x/cell+a)>>9)])))continue;
  const key=[course,season,n].join('/');
  let point=bandCache.get(key);
  if(!point){
   let best=Infinity;
   for(let i=0;i<65;i++){
    const a=x+900*(rand(n+7,i)-.5),b=y+900*(rand(i,n+88)-.5);
    const z=surface(a,b);
   if(!z||!surface(a+25,b+25)||!surface(a-25,b-25)||wet(a,b)||wet(a+22,b)||wet(a-22,b)||wet(a,b+22)||wet(a,b-22))continue;
    const slope=Math.max(...[[25,0],[-25,0],[0,25],[0,-25]].map(([dx,dy])=>Math.abs(surface(a+dx,b+dy)-z)));
    if(slope>2.7)continue;
    let score=slope+.0008*Math.hypot(a-x,b-y);
    if(score<best){point=[a,b,'mobile'];best=score}
   }
   if(point)bandCache.set(key,point)
  }
  if(point)sites[5+n]=point
 }

 return sites
}
function shelterInstances(){
 const named=riverInfo.cases[course],origin=named.find(p=>p.model==='fish');
 const list=named.filter(p=>p.model),n=+($('popScale')?.value||24);
 if(!origin)return list;
 const ax=(origin.e-left)/cell-.5,ay=(topY-origin.n)/cell-.5;
 const used={fish:3,marsh:5,rock:1,stone:1,forest:2,mobile:0};
 campPlan(origin).forEach(([x,y,kind],id)=>{
  if(Math.hypot(ax+x/cell-px,ay-y/cell-py)*cell>330)return;
  const need=Math.max(0,Math.ceil(groupSize(id,n)/5)-used[kind]);
  let made=0;
  for(let i=0;i<48&&made<need;i++){
   const ring=Math.floor(i/12),theta=(i%12)*Math.PI/6+.11*ring+.085*(rand(id,i)-.5);
   const radius=(kind==='fish'?17:kind==='marsh'?23:kind==='mobile'?10:12)+ring*8+2.3*(rand(i+11,id)-.5);
   let a=x+radius*Math.cos(theta),b=y+radius*Math.sin(theta);
   if(kind==='fish'&&a<0&&Math.abs(b-y)<6)continue;
   if(kind==='mobile'&&i<12&&i%2)continue;
   let u=ax+a/cell,v=ay-b/cell,z=height(u,v);
   if(!z)continue;
   let usable=true;
   for(let [dx,dy] of [[0,0],[3,3],[-3,3],[3,-3],[-3,-3]]){
    const j=u+dx/cell,k=v+dy/cell;
    if(riverValue(j,k,0)>1.5||Math.abs(height(j,k)-z)>.52){usable=false;break}
   }
   if(!usable)continue;
   list.push({e:origin.e+a,n:origin.n+b,model:'family',rotation:theta-Math.PI/2+.48*(rand(id+13,i)-.5),scale:.87+.27*rand(i,id)});
   made++
  }
 });
 return list
}
function localBands(person,east,north,surface,wet,time,day,origin){
 const sites=campPlan(origin);
 for(const [id,point] of sites.entries()){
  if(!point)continue;
  const [x,y,kind]=point,size=groupSize(id,+$('popScale').value);
  if(Math.hypot(east-x,north-y)>450)continue;
  const fish=kind==='fish';
  let shore=0;
  if(fish&&showWater)for(let j=1;j<=330;j+=2)if(wet(-j,0)){shore=-j;break}
  // The same identities are reassigned across the day. Resting people stay out of view.
  for(let i=0;i<size;i++){
   if(!day&&i>=Math.ceil(size*.25))continue;
   let group=i%6,index=Math.floor(i/6),child=group===4;
   const phase=.24*time+i*2.4,side=index%2?1:-1;
   let a,b,angle,action='sit';
   if(!day||group===0){
    const t=2*Math.PI*(day?index/Math.ceil(size/6):i/Math.ceil(size*.25));
    a=(fish?-2:0)+(fish?2.35:1.55)*Math.cos(t);b=(fish?0:-2)+(fish?2.35:1.55)*Math.sin(t);angle=-Math.PI/2-t
   }else if(group===1&&shore){
    a=shore+2;b=side*(1+Math.floor(index/2)*4);angle=-Math.PI/2;action='fish';
    for(let j=0;j<35&&wet(a,b);j++)a++;
   }else if(group===2){
    a=-4.2-index*1.15;b=4.7*Math.sin(phase);angle=Math.cos(phase)>0?0:Math.PI;action='walk'
   }else if(group===3){
    a=2.8+index*.93;b=side*3;angle=side>0?Math.PI:0
   }else{
    const r=(child?10:group===5?26:19)+index*.51;
    const t=phase*(child?.57:.29)+i;
    a=r*Math.cos(t);b=r*Math.sin(t);angle=-t;action='walk'
   }
   if(!fish){a*=1.4;b*=1.4}
   if(wet(x+a,y+b)){a=7+index*1.4;b=group*1.6-4;action='sit'}
   person(x+a,y+b,angle,action,(child?.64:.94)+.11*rand(i,14))
  }
 }
}
function herdAt(deer,x,y,count,time,seed,east,north){
 if(Math.hypot(east-x,north-y)>158)return;
 const t=time*.099+seed;
 const approach=Math.hypot(east-x,north-y);
 const retreat=Math.max(0,1-approach/19)*7;
 const dx=(x-east)/Math.max(1,approach),dy=(y-north)/Math.max(1,approach);
 for(let i=0;i<count;i++){
  const a=i*2.39996+seed,r=Math.sqrt(i)*2.35;
  const u=x+7*Math.cos(t)+Math.cos(a)*r+retreat*dx;
  const v=y+7*Math.sin(t)+Math.sin(a)*r+retreat*dy;
  const grazing=approach>18&&Math.sin(time*.26+i*1.29)>.38;
  deer(u,v,retreat?Math.atan2(dx,dy):-t+.14*Math.sin(i),grazing,i%5===3?.68:1,i%4===0)
 }
}
function visitBand(index){
 if(course===2){course=1;$('course').value=1;historyMenu()}
 const origin=riverInfo.cases[course].find(p=>p.model==='fish');
 const x=left+(index%5+.28+.44*rand(33,index))*20000;
 const y=topY-(Math.floor(index/5)+.28+.44*rand(index,82))*100000/3;
 $('human').checked=true;site='';$('visit').value='';$('places').selectedIndex=-1;
 jump(x,y);flight(true);$('guide').hidden=true;
 let attempt=0;
 function arrive(){
  if(Math.hypot(left+(px+.5)*cell-x,topY-(py+.5)*cell-y)>10||!$('human').checked||course===2)return;
  const u=Math.floor((x-left)/cell),v=Math.floor((topY-y)/cell);
  if(![-18,18].every(a=>[-18,18].every(b=>atlas[((v+b)>>9)*7+((u+a)>>9)]))){
   if(++attempt<100)setTimeout(arrive,100);
   else $('reachText').textContent='Terrain unavailable. Try this camp again.';
   return
  }
  const p=campPlan(origin)[index+5];
  if(!p){$('reachText').textContent='No suitable dry site found here.';return}
  jump(origin.e+p[0],origin.n+p[1]-21);flight(false);yaw=0;pitch=-.07;dirty=true;
  $('reachText').textContent='Mobile camp '+(index+1)+' · '+groupSize(index+5,+$('popScale').value)+' people · hypothetical'
 }
 arrive()
}
function areaSetup(){
 const box=document.createElement('div');
 box.innerHTML=`<style>
 #reachBar{position:absolute;left:14px;bottom:125px;display:flex;flex-wrap:wrap;gap:5px;max-width:80vw;align-items:center;z-index:2}
 #reachBar button,#reachText{background:#122d28ed;color:#fff3d9;padding:7px 10px;border-radius:7px;font:12px system-ui}
 #reachBar button:first-child{background:#efd295;color:#193b32}
 #reachText:empty{display:none}
 #reachText{max-width:310px}#reachTools{border-top:1px solid #ffffff42;margin-top:10px;padding-top:10px}
 #reachTools select{max-width:95%}
 @media(max-height:480px){#reachBar{bottom:84px}#reachText{max-width:210px}}
 </style><div id="reachBar"><button id="toReach">River camp · 2 km</button><button id="lookNear" hidden>Inspect · F</button><span id="reachText"></span></div>`;
 document.body.append(box);
 const slot=document.createElement('div');slot.id='reachTools';
 slot.innerHTML=`<strong>Yamuna · 2 × 2 km</strong><p>Illustrative activity. Early morning brings birds and fishing. Visit at dusk for the hearth. F inspects nearby objects. T opens the map with present-day names.</p><label><input id="wildLife" type="checkbox" checked> Wildlife and moving water rings</label><button id="markSpot">Save viewpoint</button> <select aria-label="Saved viewpoints" id="spots"></select><p id="seenCount"></p>`;
 $('guide').append(slot);
 $('toReach').textContent='Yamuna gathering';
 const herdButton=document.createElement('button');herdButton.textContent='Deer herd';
 $('toReach').after(herdButton);
 herdButton.onclick=()=>{
  if(course===2){course=1;$('course').value='1';historyMenu()}
  const p=riverInfo.cases[course].find(q=>q.model==='fish');
  reach.wild=$('wildLife').checked=true;
  if(hour<6||hour>=19)hour=8;
  $('hour').value=hour;site='';$('visit').value='';$('places').selectedIndex=-1;
  jump(p.e+56,p.n-29);flight(false);yaw=0;pitch=-.04;$('guide').hidden=true;dirty=true
 };
 slot.insertAdjacentHTML('beforeend','<label>Hypothetical population <select id="popScale"><option value="12">Sparse · 240</option><option value="24" selected>Baseline · 480</option><option value="36">Busy · 720</option></select></label><small id="popNote"></small>');
 const visitMobile=document.createElement('select');
 visitMobile.setAttribute('aria-label','Temporary camps');visitMobile.add(new Option('Visit mobile camp…',''));
 for(let i=0;i<15;i++)visitMobile.add(new Option('Mobile camp '+(i+1)+' · D',String(i)));
 visitMobile.onchange=()=>{if(visitMobile.value!=='')visitBand(+visitMobile.value);visitMobile.value='';visitMobile.blur()};
 slot.append(visitMobile);
 $('popScale').onchange=()=>{dirty=true;$('popScale').blur();populationNote()};
 populationNote();
 const key='delhi-river-viewpoints-1';
 try{let s=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(s))reach.saved=s.filter(p=>[p.x,p.y,p.z,p.yaw,p.pitch].every(Number.isFinite)).slice(-20)}catch{}
 function list(){
  $('spots').replaceChildren(new Option('Saved views',''));
  reach.saved.forEach((p,i)=>$('spots').add(new Option(p.title,i)))
 }
 list();
 $('wildLife').onchange=()=>{reach.wild=$('wildLife').checked;dirty=true};
 $('markSpot').onclick=()=>{
  reach.saved.push({x:px,y:py,z:zoom,yaw,pitch,course,season,hour,flying,title:Math.round(left+(px+.5)*cell)+' E · '+Math.round(topY-(py+.5)*cell)+' N'});
  reach.saved=reach.saved.slice(-20);list();
  try{localStorage.setItem(key,JSON.stringify(reach.saved))}catch{}
 };
 $('spots').onchange=()=>{
  if(!$('spots').value)return;
  let v=reach.saved[+$('spots').value];site='';course=v.course;season=v.season;hour=v.hour;
  $('hour').value=hour;$('course').value=course;$('climate').value=season;historyMenu();
  jump(left+(v.x+.5)*cell,topY-(v.y+.5)*cell);flight(v.flying);zoom=v.z;yaw=v.yaw;pitch=v.pitch;load();dirty=true;
  $('guide').hidden=true;$('spots').value=''
 };
 $('toReach').onclick=()=>{
  if(course===2){course=1;$('course').value=1}
  $('water').checked=showWater=true;historyMenu();
  const k=riverInfo.cases[course].findIndex(p=>p.model==='fish');
  $('visit').value=String(k);visit(String(k));$('guide').hidden=true;
  reach.open=false;dirty=true
 };
 $('lookNear').onclick=()=>{
  const place=reach.selected;if(!place)return;
  reach.open=!reach.open;
  if(reach.open)reach.seen.add(place[0]);dirty=true
 };
 window.addEventListener('keydown',e=>{
  if(e.repeat||!$('worldMap')?.hidden||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
  if(e.code==='KeyF'&&reach.selected)$('lookNear').click();
  if(e.code==='KeyT'){$('refsOn').checked=true;if($('modernRelief'))$('modernRelief').checked=true;$('radar').click()}
 });
}
function riverLife(rgb,eye,sn,cs,line,time,light){
 const siteData=riverInfo.cases[course]?.find(p=>p.model==='fish');
 const ex=left+(px+.5)*cell,ny=topY-(py+.5)*cell;
 const east=siteData?ex-siteData.e:1e6,north=siteData?ny-siteData.n:1e6;
 const inside=Math.max(Math.abs(east),Math.abs(north))<=1000;
 if(!$('reachText'))return;
 const human=$('human').checked;
 if(!siteData||zoom>230||(!inside&&!human&&!reach.wild)){
  if(reach.active){$('reachText').textContent='';$('lookNear').hidden=true;reach.active=false;reach.selected=null}
  return
 }
 reach.active=inside;
 if(!inside){$('reachText').textContent='';$('lookNear').hidden=true;reach.selected=null}
 const atX=px-east/cell,atY=py+north/cell;
 const surface=(x,y)=>height(atX+x/cell,atY-y/cell);
 const wet=(x,y)=>showWater&&riverValue(atX+x/cell,atY-y/cell,0)>1.5;
 const phase=time,day=hour>5.5&&hour<19.5;
 const {cos,sin,abs,hypot}=Math;
 const lum=.15+.85*light;
 const view=(x,y,z)=>{
  let X=x-east,Y=y-north,d=X*sn+Y*cs;
  if(d<.28)return null;
  let u=w*.5+(X*cs-Y*sn)*f/d,v=line+(eye-z)*f/d;
  return [u,v,d,f/d]
 };
 function dot(P,rx,ry,col,opacity=1){
  if(!P)return;
  let [u,v,d,S]=P,A=Math.max(.72,rx*S),B=Math.max(.72,ry*S);
  if(u+A<0||u-A>=w||v+B<0||v-B>=h)return;
  for(let y=Math.max(0,Math.floor(v-B));y<=Math.min(h-1,v+B);y++){
   const span=A*Math.sqrt(Math.max(0,1-((y-v)/B)**2));
   for(let x=Math.max(0,Math.ceil(u-span));x<=Math.min(w-1,u+span);x++){
    let i=y*w+x;if(depth[i]<d-.09)continue;
    const shade=lum*(1-.16*(y-v)/B);
    for(let c=0;c<3;c++)rgb[i*4+c]+=opacity*(col[c]*shade-rgb[i*4+c]);
    if(opacity===1)depth[i]=Math.min(depth[i],d)
   }
  }
 }
 function limb(a,b,r,col){
  if(!a||!b)return;
  let n=Math.min(32,Math.ceil(hypot(a[0]-b[0],a[1]-b[1])/Math.max(1,a[3]*r))+1);
  for(let i=0;i<=n;i++)dot(a.map((q,k)=>q+(b[k]-q)*i/n),r,r,col)
 }
 const bark=[87,53,31],skin=[151,94,60],dark=[49,36,26],linen=[205,163,103],leaf=[95,119,50];
 const active=[];
 function mark(title,desc,x,y,range=9){
  let d=hypot(x-east,y-north,zoom-1.7);if(d<range)active.push([title,desc,d])
 }
 function shadow(x,y,z,r){
  if(day)dot(view(x+(hour-12)*.041,y,z+.045),r,.085,[36,28,17],.4)
 }
 function person(x,y,angle,action,size=1){
  if(hypot(x-east,y-north)>85||wet(x,y))return;
  const z=surface(x,y),step=action==='walk'?sin(phase*4.4)*.3:0,sit=action==='sit',H=sit?.39:.86;
  if(typeof grove!=='undefined'&&grove.person(x-east,y-north,z,angle,action,size))return;
  const P=(u,v,b)=>view(x+size*(u*cos(angle)+v*sin(angle)),y+size*(v*cos(angle)-u*sin(angle)),z+b*size);
  shadow(x,y,z,.42);
  for(let s of [-1,1]){
   let knee=P(s*.105,sit?.36:s*step*.6,sit?.32:.44);
   limb(P(s*.1,0,H),knee,.078*size,bark);limb(knee,P(s*.11,sit?.58:s*step,.062),.055*size,skin)
  }
  limb(P(0,0,H-.08),P(0,.02,H+.39),.17*size,action==='fish'?linen:[151,83,49]);
  dot(P(0,0,H+.34),.225*size,.15*size,linen);
  dot(P(0,.055,H+.64),.127*size,.16*size,skin);dot(P(0,.02,H+.73),.135*size,.105*size,dark);
  for(let s of [-1,1]){
   let elbow=P(s*.24,.1-s*step,H+.13),hand=P(s*.14,action==='fish'?.48:.29-s*step,H+(sit?-.09:.09)+.045*sin(phase*2));
   limb(P(s*.18,0,H+.35),elbow,.058*size,skin);limb(elbow,hand,.045*size,skin);
   if(action==='fish'&&s===1)limb(hand,P(.18,3,1.45+.13*sin(phase)),.018,bark)
  }
 }
 let bank=0;
 if(showWater&&hypot(east,north)<400){
  for(let i=1;i<330;i+=2)if(wet(-i,0)){bank=-i;break}
 }
 if(human&&zoom<85){
  localBands(person,east,north,surface,wet,phase,day,siteData);
 }
 if(inside&&human){
  mark('Yamuna gathering · '+groupSize(0,+$('popScale').value)+' people','Seasonal gathering with family shelters. Numbers and location are hypothetical.',0,0,32);
  mark('Shared hearth','Small cooking fire in a stone ring. The arrangement is illustrative.',-2,0,5);
  mark('Drying rack','A possible way to preserve a catch on a temporary visit.',0,2.5,4);
  for(const [x,y,r] of [[1,8,2.1],[5,0,2.25],[1,-8,2]]){
   mark('Reed shelter','Walk through the west opening to see sleeping mats and baskets.',x,y,5);
   if(hypot(x-east,y-north)>45)continue;
   const z=surface(x,y);
   for(let i=0;i<12;i++){
    let u=x-.48+i*.12;
    limb(view(u,y+.22,z+.055),view(u,y+1.12,z+.055),.056,i%2?linen:[161,119,65])
   }
   dot(view(x+.6,y-.8,z+.22),.22,.24,[169,125,67]);
   dot(view(x+.6,y-.8,z+.41),.19,.048,bark)
  }
  if(day&&bank<0)mark('River fishing','A possible seasonal fishing spot on the selected course.',bank+2,0,8);
 }
 if(reach.wild){
  const fur=[174,119,65],cream=[240,213,164];
  function deer(x,y,a,drink,size=1,stag=false){
   if(wet(x,y)||hypot(x-east,y-north)>135)return;
   if(typeof grove!=='undefined'&&grove.deer(x-east,y-north,surface(x,y),a,drink,size,stag))return;
   const z=surface(x,y),P=(u,v,b)=>view(x+size*(u*cos(a)+v*sin(a)),y+size*(v*cos(a)-u*sin(a)),z+b*size);
   shadow(x,y,z,.59);
   for(let s of [-1,1])for(let k of [-1,1]){
    let v=.39*k,step=drink?0:s*k*.17*sin(phase*3);
    limb(P(s*.12,v,.72),P(s*.12,v+step,.055),.039,bark)
   }
   limb(P(0,-.36,.77),P(0,.37,.81),.24*size,fur);
   for(let k=-2;k<=2;k++)for(let s of [-1,1])dot(P(.222*s,k*.15,.88),.026,.024,cream);
   const low=drink?.5+.5*sin(phase*.8+x*.31):0;
   if(stag&&size===1)for(const s of [-1,1]){
    let base=1.42-1.05*low,forward=.7+.27*low;
    limb(P(s*.065,forward,base),P(s*.19,forward-.15,base+.38),.022,bark);
    limb(P(s*.12,forward-.08,base+.18),P(s*.23,forward+.06,base+.29),.016,bark)
   }
   limb(P(0,.38,.87),P(0,.67+.27*low,1.34-1.05*low),.106,fur);
   dot(P(0,.76+.27*low,1.35-1.05*low),.139,.123,fur);
   dot(P(0,.92+.27*low,1.31-1.09*low),.048,.04,dark);
   for(let s of [-1,1])limb(P(0,.7+.27*low,1.41-1.05*low),P(s*.13,.66+.27*low,1.56-1.05*low),.039,fur);
   mark('Spotted deer','Illustrative wildlife. Distribution at this date is uncertain.',x,y,22)
  }
  if(day){
   if(bank)for(let i=0;i<6;i++)deer(bank+2.4+(i%2)*2.2,19+i*2.6,-1.57,true,i===2?.68:1);
   herdAt(deer,56,0,16,phase,1,east,north);
   herdAt(deer,106,108,10,phase,4,east,north);
   for(let i=0;i<9;i++){
    const a=phase*.18+i*.19,x=43*cos(a)+14,y=30*sin(a)+i*1.2,z=surface(x,y)+8+i*.6;
    for(let s of [-1,1])limb(view(x,y,z),view(x+s*.43*cos(a),y+s*.43*sin(a),z+.24*sin(phase*8+i)),.034,dark)
   }
  }
  // Repeatable woodland clearings across the rest of the two-kilometre square.
  if(day&&hypot(east,north)>65){
   const ix=Math.round(east/100),iy=Math.round(north/100);
   for(let i=ix-1;i<=ix+1;i++)for(let j=iy-1;j<=iy+1;j++){
    const seed=rand(i+787,j+56),a=i*100+seed*46-23,b=j*100+rand(i,j+311)*48-24;
    if(abs(a)>980||abs(b)>980||hypot(a-east,b-north)>115)continue;
    if(seed>.56&&byte(Math.floor(atX+a/cell),Math.floor(atY-b/cell),4)>60){
     const t=phase*.16+seed*10;
     if(hypot(a,b)>170&&abs(i)%2===0&&abs(j)%2===0)herdAt(deer,a,b,5+Math.floor(seed*6),phase,seed*10,east,north)
    }
    const angle=phase*.25+seed*6.28,bx=a+19*cos(angle),by=b+19*sin(angle),z=surface(bx,by)+9;
    for(let s of [-1,1])limb(view(bx,by,z),view(bx+s*.6*cos(angle),by+s*.6*sin(angle),z+.26*sin(phase*7)),.045,dark)
   }
  }
  if(hypot(east,north)<40)for(let i=0;i<14;i++){
   let x=3*sin(phase*.6+i*4)-5,y=5*cos(phase*.39+i*13),z=surface(x,y)+.9+.35*sin(phase*1.8+i);
   dot(view(x,y,z),.035,.016+.027*abs(sin(phase*14)),day?[246,181,63]:[255,228,113])
  }
  if(bank)for(let k=0;k<4;k++){
   let t=(phase*.45+k*.21)%1,x=bank-4-k*4,y=k*4-7;
   if(!wet(x,y))continue;
   for(let i=0;i<36;i++){let a=i*.174533;dot(view(x+cos(a)*t*1.5,y+sin(a)*t*1.5,surface(x,y)+.05),.055,.024,[237,229,185],.8*(1-t))}
  }
 }
 if(!inside){
  if(human){
   const sites=campPlan(siteData);
   sites.forEach(([u,v,kind],id)=>{
    if(Math.hypot(u-east,v-north)<60)$('reachText').textContent=(kind==='mobile'?'Mobile camp '+(id-4):riverInfo.cases[course].filter(p=>p.model)[id].name)+' · '+groupSize(id,+$('popScale').value)+' people · D'
   })
  }
  return
 }
 reach.selected=active.sort((a,b)=>a[2]-b[2])[0];
 $('lookNear').hidden=!reach.selected;
 const message=reach.selected?(reach.open?reach.selected[0]+' · '+reach.selected[1]:reach.selected[0]+' · '+Math.round(reach.selected[2])+' m'):'Yamuna study area · '+Math.round(hypot(east,north))+' m from centre';
 if($('reachText').textContent!==message)$('reachText').textContent=message;
 $('seenCount').textContent=reach.seen.size+' discoveries this session'
}
