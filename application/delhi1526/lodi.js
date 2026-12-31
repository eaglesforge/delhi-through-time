'use strict';
// Shared City10 actors, shadows and touch input use this small interface.
const City10={hash:(i,j)=>rand(i,j),shadows:true,life:true,dragScene:false};
window.Lodi=(()=>{
 const E=713000,N=3157000,pi=Math.PI;
 const xy=id=>lodiMap[id].xy;
 const sites=[
 // source anchor, label, foundation level, clearing half-width/depth, initial view, guide
 ['MON-035','Sikandar Lodi’s tomb',218.3,118,156,[0,-65,0,0,.12],'Ibrahim’s memorial to his father. Walk north through the gate. The courtyard planting and approach are imagined.'],
 ['MON-013','Firoz Shah Kotla',215.4,196,311,[-56,-44,0,.87,.16],'A Tughlaq citadel beside the Yamuna. The stepped platform carries the Topra pillar. The court layout is approximate.'],
 ['MON-001','Qutb Minar',248.1,143,149,[67,-135,0,-.461,.244],'The shaft follows a 72.5 m reference height. The lost canopy is conjectural. Toggle it in Options.'],
 ['MON-031','Nizamuddin',214.3,107,110,[0,-56,0,0,.075],'A shrine settlement at Ghiyaspur. The early precinct and lanes are illustrated here.'],
 ['MON-011','Hauz Khas',236,120,105,[-55,-49,0,.85,.085],'A teaching precinct overlooking the tank. The waterline is a seasonal estimate.'],
 ['MON-019','Tughlaqabad',245.4,105,104,[-360,-970,430,.4,-.4],'The ruined enclosure follows the report’s approximate polygon. The raised citadel, roofless courts and tracks are illustrative.'],
 ['SET-14P','Indrapat',217.4,90,94,[0,-164,56,0,-.29],'An inhabited mound before the construction of Dinpanah. The houses are an illustrative cluster.'],
 ['MON-027','Begumpur',228.9,94,96,[0,-68,0,0,.07],'A congregational mosque in Jahanpanah. Arcade spacing and the surrounding settlement are estimates.'],
 ['MON-028','Khirki',232.4,92,96,[33,-76,0,-.43,.1],'A compact mosque with a roof of small domes. Its architectural details are simplified.'],
 ['MON-032','Chirag Delhi',229.8,94,96,[0,-56,0,0,.06],'A second shrine settlement. Only the central cluster is represented.'],
 ['SET-12P','Kilokhari',212.3,110,100,[0,-140,37,0,-.21],'An interpreted riverbank settlement with open yards and scattered houses.']
 ].map(([id,name,z,w,d,view,note])=>({id,name,z,w,d,view,note,x:xy(id)[0],y:xy(id)[1]}));
 const clearings=[...sites,
  {x:4600,y:6060,z:215.9,w:69,d:68},
  {x:9330,y:-2200,z:249.7,w:88,d:67},
  {x:3900,y:3000,z:228.7,w:94,d:86},
  {...sites[0],y:sites[0].y-295,w:65,d:90},
  {...sites[1],x:sites[1].x-360,y:sites[1].y-105,w:58,d:91}
 ];
 sites[3].d=sites[6].d=153;
 const tanks=[[1480,3490,288,246,226],[-275,-470,145,182,268],[10530,-4040,120,126,219]];
 const channel=xy('YAM-1526-CL');
 const routes=Object.keys(lodiMap).filter(k=>/^R\d/.test(k)).map(xy);
 const local=()=>[left+(px+.5)*cell-E,topY-(py+.5)*cell-N];
 const H=(x,y)=>height((x+E-left)/cell-.5,(topY-N-y)/cell-.5);
 // Only change the 1526 in-memory tile. Preserve both original height channels on disk.
 function prepareTile(id,b){
  const x0=left+(id%7*512+.5)*cell-E,y0=topY-((id/7|0)*512+.5)*cell-N;
  const span=512*cell;
  if(x0>19000||x0+span< -800||y0< -5500||y0-span>34500)return null;
  const data=new Uint8Array(512*512*2);
  function paint(i,j,z,weight,wet,bank){
   const k=(j*512+i)*8;
   let v=b[k]+256*b[k+1];
   v=Math.round(v+(z*10-v)*clamp(weight,0,1));
   b[k]=v&255;b[k+1]=v>>8;
   data[k/4]=wet;data[k/4+1]=bank;
   if(weight>.65){b[k+4]=36;b[k+5]=0}
  }
  for(let j=0;j<512;j++){
   const y=y0-j*cell;
   let n=1;while(n<channel.length&&channel[n][1]>y)n++;
   if(n===channel.length||y>channel[0][1])continue;
   const [a,b0]=channel[n-1],[c,d]=channel[n],s=(c-a)/(d-b0);
   const cx=a+(y-b0)*s,scale=Math.hypot(1,s),half=164+20*Math.sin(y/590)+14*Math.sin(y/157);
   for(let i=Math.max(0,Math.floor((cx-370*scale-x0)/cell));i<512&&x0+i*cell<cx+370*scale;i++){
    const u=(x0+i*cell-cx)/scale,edge=Math.abs(u)-half;
    if(edge>175)continue;
    const bar=u>40&&u<98&&Math.sin(y/325)>.86;
    paint(i,j,199.5+y*.00029+Math.max(0,edge)*.018+(bar?.45:0),(175-edge)/120,
      edge<0&&!bar?Math.min(25,2-edge*.34):0,Math.round(255*clamp((135-edge)/95,0,1)));
   }
  }
  function area(x,y,w,d,fn){
   for(let j=Math.max(0,Math.ceil((y0-y-d)/cell));j<512&&y0-j*cell>=y-d;j++)
    for(let i=Math.max(0,Math.ceil((x-w-x0)/cell));i<512&&x0+i*cell<=x+w;i++)
     fn(i,j,Math.abs(x0+i*cell-x),Math.abs(y0-j*cell-y))
  }
  for(let [x,y,w,d,z] of tanks)area(x,y,w+90,d+90,(i,j,u,v)=>{
   const r=Math.hypot(u/w,v/d);
   if(r<1.28)paint(i,j,z,(1.28-r)*4,r<1?16:0,0)
  });
  for(let {x,y,w,d,z} of clearings)area(x,y,w+90,d+90,(i,j,u,v)=>{
   const r=Math.max(u-w,v-d);
   if(r<90)paint(i,j,z,(90-r)/60,0,0)
  });
  return {april:true,data}
 }
 let current=0,hideNote,wide=true,whole=false,previous=null;
 const views=sites.map((s,i)=>[s.name,i,...s.view]);
 views.push(['Tomb approach · stalls',0,0,-137,0,0,.045],
  ['Tomb garden · inside',0,-4,-28,0,.14,.205],
  ['Yamuna · riverside',1,305,25,0,1.57,-.08],
  ['Merchant’s courtyard',0,20,-92,0,0,.02],
  ['Sheesh Gumbad',0,0,-284,0,0,.17],
  ['Bara Gumbad & mosque',0,-12,-369,0,.32,.16],
  ['Firozabad · grain lane',1,-360,-137,0,0,.04],
  ['Herders · ruined citadel',5,0,-65,0,0,.05],
  ['Kitchen court · Indrapat',6,20,-92,0,0,.02],
  ['Village · irrigation wheel',0,3350-sites[0].x,6616-sites[0].y,0,0,.11,'An illustrative farming hamlet. The wheel turns during the cool working hours.'],
  ['Quwwat-ul-Islam · court',2,39,49,0,-1.57,.15],
  ['Qutb · balcony level',2,-29,-29,33,.785,-.10],
  ['Alai Darwaza',2,47,-45,0,0,.23],
  ['River boats',1,405,-140,32,.5,-.24],
  ['Firozabad from above',1,-630,-920,570,.64,-.5],
  ['Ridge to river',2,1900,-2700,4500,.23,-.63]);
 // Camera positions are independent of map pins. Distances are in metres.
 const pins=sites.map((s,i)=>({...s,i}));
 function overlook(name,x,y,back,alt,note){
  const i=views.length;
  views.push([name,2,x-sites[2].x,y-back-sites[2].y,alt,0,-Math.atan2(alt,back),note]);
  pins.push({x,y,name,note,i})
 }
 overlook('Lal Kot',723,420,680,410,'Follow the inner rampart west of the Qutb complex. Low walls and terraces suggest former compounds.');
 overlook('Qila Rai Pithora',1450,510,1640,1160,'The broad outer circuit surrounds Lal Kot. The wall line, gateways and scattered occupation are estimates.');
 overlook('Siri',3900,3000,830,525,'Roofless courts, surviving piers and a few inhabited pockets illustrate a possible landscape within Siri.');
 overlook('Adilabad',9330,-2200,320,216,'A smaller hill fort south of Tughlaqabad. Its inner defences and ruined chambers are conjectural.');
 overlook('Kotla Mubarakpur',4600,6060,320,192,'An interpretation of the tomb precinct and surrounding habitation. The tomb position and house plots are approximate.');
 views.push(['Kotla · inner courts',1,30,-386,203,0,-.5,'The Topra pillar stands on the stepped structure. The flanking halls, service courts and planting are illustrative.'],
  ['Siri · among the piers',2,3900-sites[2].x,2961-sites[2].y,0,0,.08,pins[sites.length+2].note],
  ['Mubarakpur · tomb approach',2,4600-sites[2].x,6018-sites[2].y,0,0,.13,pins[sites.length+4].note]);
 function note(s){
  clearTimeout(hideNote);
  $('caption').innerHTML='<b>'+s.name+'</b>'+s.note;
  hideNote=setTimeout(()=>$('caption').replaceChildren(),4800)
 }
 function go(i){
  current=i;previous=null;held={};
  const [name,index,x,y,z,a,p,description]=views[i],s=sites[index];
  $('visit').value=i;$('guide').hidden=true;
  flight(z>0);zoom=z||1.7;jump(E+s.x+x,N+s.y+y);yaw=a;pitch=p;
  note({name,note:description||s.note})
 }
 function switchYear(year){
  const [x,y]=local();
  location.href='walk15.html?'+new URLSearchParams({year,e:x+E,n:y+N,alt:zoom,walk:+!flying,dir:yaw,tilt:pitch,clock:hour,quality:detail});
 }
 function drawMap(canvas,mini){
  const g=canvas.getContext('2d'),[x,y]=local();
  if(mini){
   const tag=[Math.round(x),Math.round(y),Math.round(zoom),Math.round(yaw*80),Lodi.plots.length].join('/');
   if(canvas.dataset.tag===tag)return;
   canvas.dataset.tag=tag
  }
  const w=canvas.width,h=canvas.height,regional=!mini&&wide;
  const all=whole&&!mini;
  const k=all?Math.min(w,h)/102000:regional?Math.min(w/13600,h/17800):Math.min(w,h)/(mini?Math.max(425,zoom*3):1600);
  const cx=all?left+50000-E:regional?4520:x,cy=all?topY-50000-N:regional?6200:y;
  const point=([a,b])=>[w/2+(a-cx)*k,h/2+(cy-b)*k];
  function line(points,color,width,fill){
   g.beginPath();for(let p of points)g.lineTo(...point(p));
   if(fill){g.fillStyle=fill;g.fill()}
   g.lineWidth=width;g.strokeStyle=color;g.stroke()
  }
  g.fillStyle='#e4d4ad';g.fillRect(0,0,w,h);
  line(channel,'#549993',Math.max(3,k*330));
  for(let [a,b,u,v] of tanks){
   g.fillStyle='#549993';g.beginPath();g.ellipse(...point([a,b]),u*k,v*k,0,0,pi*2);g.fill()
  }
  for(let [id,{xy:p}] of Object.entries(lodiMap))if(/^SET-\d\d$/.test(id)){
   if(!mini&&$('reference').checked&&Lodi.bounds[id]){
    g.setLineDash([3,4]);line(p,'#865156',1.6);g.setLineDash([])
   }
   line(Lodi.bounds[id]||p,'#85684e',1,'#86644121')
  }
  if(!regional){
   g.fillStyle='#7147339c';
   for(const [a,b,u,v] of Lodi.plots){
    if(Math.abs(a-cx)*k>w*.55||Math.abs(b-cy)*k>h*.55)continue;
    g.fillRect(...point([a-u/2,b+v/2]),u*k,v*k)
   }
   for(const {x,y} of Lodi.villages){
    const [u,v]=point([x,y]);g.fillStyle='#8b4d28';g.fillRect(u-3,v-3,6,6)
   }
   const s=sites[0];
   g.strokeStyle='#553d33';g.lineWidth=2;g.strokeRect(...point([s.x-38,s.y+38]),76*k,76*k)
  }
  g.setLineDash([6,4]);for(let r of routes)line(r,'#9b5d32',mini?3:1.6);g.setLineDash([]);
  const hits=[];
  if(all){
   const [l,t]=point([cx-50000,cy+50000]);
   g.strokeStyle='#72563a';g.strokeRect(l,t,100000*k,100000*k);
   for(const v of Lodi.villages){
    const [u,vv]=point([v.x,v.y]);
    g.fillStyle='#783c23';g.fillRect(u-2,vv-2,4,4);
    hits.push({u,v:vv,farm:v})
   }
  }
  // Give tightly clustered southern sites their own label rows.
  const labels=new Map();
  if(regional)for(const side of [-1,1]){
   const group=pins.filter(p=>(p.x<4100?-1:1)===side).sort((a,b)=>b.y-a.y);
   let row=20;
   for(const p of group){
    row=Math.max(row,point([p.x,p.y])[1]+4);
    labels.set(p,{side,row});row+=19
   }
   let bottom=h-18;
   for(const p of group.reverse()){
    const t=labels.get(p);
    t.row=Math.min(t.row,bottom);bottom=t.row-19
   }
  }
  pins.forEach(s=>{
   const i=s.i;
   if(all)return;
   const [u,v]=point([s.x,s.y]);
   if(!regional&&i<sites.length){
    g.lineWidth=1;
    line([[s.x,s.y-145],[s.x,s.y-18]],'#b17a49',Math.max(2,7*k));
   }
   g.beginPath();g.arc(u,v,mini?6:regional?4:7,0,2*pi);g.fillStyle='#ffba48';g.fill();g.strokeStyle='#543d29';g.stroke();
   if(!mini){
    let label=s.name.split('’')[0];g.font='bold 13px system-ui';
    const len=g.measureText(label).width;
    let tx=u+11,ty=v-9;
    if(tx+len>w)tx=u-11-len;
    if(i===0||i===7||i===9)tx=u-len-11;
    if(i===8||i===3)ty=v+17;
    if(s.name==='Lal Kot'){tx=u-len-11;ty=v-15}
    if(s.name==='Qila Rai Pithora')ty=v-27;
    if(regional){
     const {side,row}=labels.get(s),end=w/2+side*Math.min(w*.21,5700*k);
     tx=side<0?Math.max(3,end-len-5):Math.min(w-len-3,end+5);
     ty=row;
     g.lineWidth=1;g.strokeStyle='#886a47';g.beginPath();
     g.moveTo(u+side*4,v);g.lineTo(side<0?tx+len+3:tx-3,ty-4);g.stroke()
    }
    g.lineWidth=3;g.strokeStyle='#ebdfc2';g.strokeText(label,tx,ty);g.fillStyle='#283f35';g.fillText(label,tx,ty);
    hits.push({u,v,i,tx,ty,len})
   }
  });
  g.save();g.translate(...point([x,y]));g.rotate(yaw);g.beginPath();g.moveTo(0,-15);g.lineTo(9,9);g.lineTo(0,5);g.lineTo(-9,9);g.closePath();g.fillStyle='#ae3920';g.fill();g.strokeStyle='white';g.lineWidth=2;g.stroke();g.restore();
  g.fillStyle='#153932';g.font='bold 14px system-ui';g.textAlign='center';g.fillText('N',w/2,20);g.textAlign='start';
  if(mini)return;
  const unit=all?10000:wide?2000:200;
  g.fillRect(15,h-15,unit*k,3);g.fillText(all?'10 km':wide?'2 km':'200 m',15,h-21);
  canvas.onclick=e=>{
   const a=e.offsetX,b=e.offsetY;
   const dist=t=>Math.hypot(t.u-a,t.v-b);
   const hit=hits.find(t=>a>=t.tx&&a<=t.tx+t.len&&b>=t.ty-13&&b<=t.ty+4)
    ||hits.filter(t=>dist(t)<14).sort((p,q)=>dist(p)-dist(q))[0];
   $('atlas26').close();
   if(hit&&!hit.farm)return go(hit.i);
   $('visit').selectedIndex=-1;$('caption').replaceChildren();previous=null;
   if(hit?.farm){
    flight(true);zoom=75;pitch=-.54;yaw=0;
    jump(E+hit.farm.x,N+hit.farm.y-116);yaw=0;
    note({name:'Farming hamlet',note:'An illustrative location in the regional settlement model.'});return
   }

   if(all&&(Math.abs((a-w/2)/k)>50000||Math.abs((b-h/2)/k)>50000))return;
   flight(true);zoom=regional?550:145;pitch=-.65;
   jump(E+cx+(a-w/2)/k,N+cy-(b-h/2)/k)
  }
 }
 function plan(){
  const c=$('plan');c.width=c.clientWidth;c.height=c.clientHeight;drawMap(c,false)
 }
 function toggleMap(){
  const d=$('atlas26');if(d.open)return d.close();
  held={};d.showModal();plan()
 }
 function start(){
  $('visit').title='Choose a place or a close-up view';
  const baseRender=render;
  Lodi.installApril();
  $('reference').onchange=plan;
  $('canopy26').onchange=()=>dirty=true;
  season=0; // dry April palette
  let draw;
  $('preset').value=['0','1','2'].includes(query.get('quality'))?query.get('quality'):'0';
  $('preset').onchange();
  $('hour').value=hour=query.has('clock')?clamp(+query.get('clock'),0,23.99):16.8;
  views.forEach(([title],i)=>$('visit').add(new Option(title,i)));
  $('visit').onchange=e=>{go(+e.target.value);e.target.blur()};
  $('year7').onchange=e=>switchYear(e.target.value);
  $('reset').onclick=()=>go(current);
  $('back').onclick=$('radar').onclick=$('exitMap').onclick=toggleMap;
  $('scale26').onclick=()=>{
   if(whole){whole=false;wide=true}
   else if(wide)wide=false;
   else {wide=true;whole=true}
   $('scale26').textContent=whole?'Regional view':wide?'Local view':'100 km view';
   plan()
  };
  for(let [id,key] of [['life','life'],['shade','shadows']])$(id).onchange=e=>{City10[key]=e.target.checked;dirty=true};
  addEventListener('resize',()=>{if($('atlas26').open)plan()});
  addEventListener('keydown',e=>{
   if(e.repeat||e.target.matches?.('select,input'))return;
   if(e.code==='KeyM')toggleMap();
   if(e.key==='[')switchYear(1100);
   if(e.code==='KeyI'){
    const [x,y]=local(),dist=s=>Math.hypot(s.x-x,s.y-y);
    note(pins.reduce((a,b)=>dist(a)<dist(b)?a:b))
   }
  });
  render=()=>{
   let [x,y]=local();
   if(!flying&&previous&&Math.hypot(x-previous[0],y-previous[1])<5){
    const [a,b]=previous;
    if(Lodi.blocked(x,y)){
     if(!Lodi.blocked(a,y))x=a;
     else if(!Lodi.blocked(x,b))y=b;
     else [x,y]=previous;
     px=(E+x-left)/cell-.5;py=(topY-N-y)/cell-.5
    }
   }
   previous=flying?null:[x,y];
   Lodi.updateApril();baseRender();
   if(!H(x,y)){if($('fort7'))$('fort7').hidden=true;return}
   if(!draw){
    try{draw=masonry7(Lodi)}catch(error){
     $('message').textContent=error.message;
     return
    }
   }
   draw(x,y,H);
   $('grade').textContent=Lodi.state.day+' April 1526 · 1:1 · '+$('date26').title
  };
  if(+query.get('e')&&+query.get('n')){
   flight(query.get('walk')!=='1');zoom=flying?clamp(+query.get('alt')||240,4,ceiling):1.7;
   jump(+query.get('e'),+query.get('n'));yaw=+query.get('dir')||0;pitch=+query.get('tilt')||0;
   $('visit').selectedIndex=-1
  }else go(0)
 }
 return {start,prepareTile,sites,clearings,local,drawMap,routes,xy,H}
})();
function radar(){Lodi.drawMap($('radar'),true)}
function campClearing(i,j){
 const x=left+(i+.5)*cell-713000,y=topY-(j+.5)*cell-3157000;
 if(Lodi.farms?.some(v=>Math.abs(x-v.x)<68&&y>v.y-55&&y<v.y+146))return true;
 return Lodi.clearings.some(s=>Math.abs(x-s.x)<s.w+12&&Math.abs(y-s.y)<s.d+12)
}
