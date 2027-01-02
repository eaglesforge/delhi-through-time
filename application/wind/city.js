'use strict';
function ancientScene(id){
 if(id==='edict'){
  for(let j=0;j<24;j++){
   const x=between(-240,240),h=between(43,182)-abs(x)*.27;
   path(j%2?shadow:stone,x-89,0,x-44,-h,x+12,-h-11,x+85,0)
  }
  path(ochre,-129,0,-113,-110,-39,-143,80,-126,118,0);
  for(let j=0;j<7;j++)for(let k=0;k<20;k++){
   const x=-84+k*8,y=-96+j*10;
   line(shadow,1.6,x,y+random()*6,x+2,y,x+5,y+random()*6)
  }
 }else if(id==='field'){
  for(let j=0;j<7;j++)house(-230+j*85,-8,between(1.4,2.2));
  for(let j=0;j<550;j++){
   const x=between(-360,360),h=between(13,51);
   line('#b7862b',2,x,0,x+9,-h);oval('#fdda73',x+10,-h,3,8,.3)
  }
 }else{
  house(125,0,2.3);house(-162,0,1.82);
  if(id==='kiln'){
   oval(rust,0,0,91,115);rect(stone,-28,-133,56,52);arch(0,0,52,54,shadow);arch(0,0,39,39,'#ff953c');
   for(let i=0;i<64;i++)rect('#623e3659',between(-65,60),between(-77,-45),14,5)
  }else canopy(0,0,1.16,slate);
  for(let j=-5;j<=5;j++){
   const x=j*24;
   oval(id==='kiln'?rust:'#65606a',x,-13,12,14);
   rect(plum,x-7,-30,14,7);rect(cream,x-11,-15,22,3)
  }
 }
}
function hero(id){
 switch(id){
 case 'pottery':case 'kiln':case 'field':case 'edict':ancientScene(id);break;
 case 'qutb':arcade(-295,0,5,47,90);arcade(65,0,5,47,90);tower(0,0,1.03);break;
 case 'tank':arcade(-357,0,17,42,92,stone);dome(0,0,.95);break;
 case 'link':rampart(id);arcade(-265,0,10,53,86);break;
 case 'pillar':
  for(let j=0;j<3;j++)arcade(-161+j*29,-j*61,11-j*2,29,58,stone);
  rect(ochre,-10,-357,20,168);rect(shadow,3,-357,7,168);oval(sand,0,-358,10,4);break;
 case 'red':case 'company':case 'freedom':redFort();break;
 case 'gate':memorialArch();break;
 case 'sack':
  tomb(true);
  for(let i=-4;i<=4;i++)if(i){
   rect(stone,86*i-41,-92,82,92);rect(plum,86*i-37,-86,74,86);
   for(let j=0;j<9;j++)rect(shadow,86*i-35,-83+9*j,70,6)
  }
  break;
 case 'memory':
  for(let i=-3;i<=3;i++)houseBlock(116*i-52,0,104,148+32*sin(i),slate);
  break;
 case 'garden':case 'bazaar':tomb(id==='bazaar');break;
 case 'clock':sundial();break;
 case 'durbar':durbarTent(0,0,1.43);break;
 case 'raisina':palace();break;
 case 'rail':houseBlock(-230,0,460,73,stone);path(red,-258,-69,-169,-103,172,-103,251,-69);break;
 case 'partition':redFort();break;
 case 'housing':for(let i=-2;i<=2;i++)houseBlock(i*137-57,0,114,130+22*cos(i),i%2?rust:'#eab781');break;
 case 'games':case 'stadium':stadium(id==='stadium');break;
 case 'lotus':petals();break;
 case 'metro':case 'quiet':case 'return':
  for(let j=-3;j<=3;j++)houseBlock(j*103-40,0,79,between(115,227),pick(['#cc9064','#587b83','#af7370']),true);
  if(id!=='metro'){dome(-146,0,1.1);tower(169,0,.81,5)}
  break;
 default:rampart(id)
 }
}
const solemn=id=>['sack','memory','ruins','siege','quiet'].includes(id);
const isRail=id=>['metro','quiet','return'].includes(id);
const hasWater=id=>['river','fort','lodi','tank','red','pillar','garden','lotus'].includes(id);
function district(c){
 const {id,year}=c,early=year<1000,modern=year>=1962,city=year>=1648;
 const hills=surface(3600,660),bank=surface(3600,660),near=surface(4800,480);
 seed=year+7911;
 ctx=hills.getContext('2d',{willReadFrequently:true});
 ridge(387,'#af7970',1.3);ridge(442,'#8a5a58',2.6);
 for(let x=0;x<3600;x+=69){
  if(modern)houseBlock(x,511,between(46,97),between(103,year<1982?200:year<2002?250:358),pick(['#5c5966','#535a70','#86696e']),year>=1982);
  else if(city&&random()<.36)dome(x,496,between(.5,1.08));
  else if(!early)house(x,482,between(.85,1.85))
 }
 if(year>=1360&&year<1962)tower(1340,460,.57,4);
 ridge(476,'#54434a',3);
 ctx=bank.getContext('2d',{willReadFrequently:true});
 ridge(527,'#344044',2);rect('#5e483e',0,529,3600,78);
 for(let x=0;x<3600;x+=54){
  if(modern)houseBlock(x,540,57,between(54,156),pick([stone,ochre,'#637680']));
  else if(city)arcade(x,542,2,28,between(48,138),pick([rust,ochre,stone]));
  else if(!early&&random()>.37)house(x,540,between(1.2,2.2));
  tree(x,555,between(38,122),ink,'#344736','#536043')
 }
 for(let x of [540,969,1330,2260,2670,3090]){
  if(early)house(x,555,between(1.5,2.1));
  else if(id==='durbar')durbarTent(x,555,.83);
  else if(id==='partition')house(x,555,1.53,true);
  else if(modern)houseBlock(x-84,555,159,between(134,244),pick([stone,ochre,slate]),year>1986);
  else if(year<1200)spire(x,555,1.1);
  else if(year<1526)turret(x,555,148);
  else dome(x,555,between(.65,1.2))
 }
 local(1800,557,1,()=>hero(id));
 const lawn=['garden','lotus','clock','gate','raisina','durbar','games','stadium','field'].includes(id);
 rect(gradient(555,90,...(lawn?['#7a884e','#4e663c']:['#b97349','#f4c074'])),0,555,3600,99);
 for(let j=0;j<1250;j++)rect(j%2?'#421e1b2b':'#fffaaa44',between(0,3600),between(557,640),between(3,47),2);
 if(lawn){
  path('#e2b576',1754,555,1846,555,1940,647,1660,647);
  if(id==='garden')path('#599899',1787,555,1813,555,1842,647,1758,647)
 }
 for(let j of [-1,1]){
  for(let k=0;k<8;k++){
   const x=1800+j*(225+k*76),y=563+k*5;
   if(lawn){
    oval(ink,x,y-50,16,74);oval('#3f5934',x-5,y-58,11,66);leaves(x,y-5,33,'#485438')
   }else if(['bazaar','company','red','pottery','kiln'].includes(id))canopy(x,y,between(.8,1.22),pick([rust,slate,'#c77729']));
   else if(id==='partition')house(x,y,1.32,true);
   else if(k%2===1)tree(x,y,between(66,169),ink,'#213e37','#4b5b39')
  }
 }
 if(id==='rail'){
  rect(plum,0,594,3600,10);rect(sand,0,595,3600,2)
 }
 ctx=near.getContext('2d',{willReadFrequently:true});
 for(let j=0;j<82;j++){
  const x=random()*4800;
  leaves(x,between(414,495),between(30,110),'#102929')
 }
 for(const x of [522,1300,1783,3070,3610,4260]){
  tree(x,490,between(239,367),'#112829','#0f302e','#214139')
 }
 return {hills,bank,near}
}
function transport(x,y,metro){
 local(x,y,1,()=>{
  for(let i=0;i<(metro?5:4);i++){
   const u=i*140;
   rect(ink,u,0,141,6);rect(metro?'#cee4e6':rust,u+2,-49,136,49);
   rect(metro?'#c83e35':sand,u+2,-23,136,6);
   for(let k=0;k<7;k++){
    rect(night>.45?'#ffe6a4':slate,u+11+k*17,-44,13,19);
    if(k%3===0)rect('#20364e9c',u+9+k*17,-23,17,23)
   }
   if(!metro)for(let a of [24,114])oval(ink,u+a,6,10)
  }
  if(metro){
   path('#98acaf',0,-49,-23,-10,-20,0,0,0);path(slate,0,-48,-19,-16,0,-16);
   oval(cream,-14,-9,3)
  }else{
   rect(ink,-143,-40,145,40);rect(ink,-65,-67,59,64);rect(sand,-54,-59,34,21);
   rect(ink,-125,-74,15,41);rect(plum,-131,-76,27,9);oval(ink,-144,-20,9,19);
   for(let k=0;k<4;k++){oval(ink,-123+k*32,0,15);oval(rust,-123+k*32,0,10)}
   for(let j=0;j<12;j++){
    const f=(time*.29+j/12)%1;
    oval('rgba(238,216,186,'+(.58*(1-f))+')',-117+f*280,-93-f*125+sin(f*19)*9,9+47*f,9+25*f)
   }
  }
 })
}
function car(x,y,s,bus,color){
 local(x,y,s,()=>{
  oval('#1428346b',0,1,bus?88:50,6);
  if(bus){
   rect(color,-82,-65,164,58);rect(cream,-82,-29,164,5);
   for(let j=-4;j<=4;j++)rect(night>.45?'#ffe294':slate,17*j-7,-60,14,26);
   rect(ink,43,-59,16,49)
  }else{
   rect(color,-42,-23,84,16);path(color,-34,-21,-19,-40,16,-40,33,-21);
   path(slate,-28,-23,-17,-36,13,-36,26,-23);rect(color,-4,-38,4,17)
  }
  for(let j of [-1,1]){oval(ink,j*(bus?57:26),-7,10);oval('#b9afa2',j*(bus?57:26),-7,4)}
  oval(cream,bus?79:40,-15,3)
 })
}
function street(c,start){
 const modern=c.year>=1931,road=modern?'#46505a':'#b37950';
 rect(gradient(640,Math.max(1,bottom-640),road,'#172d33'),0,641,span,Math.max(0,bottom-638));
 const t=time-sceneStart;
 if(!modern){
  seed=132;
  for(let j=0;j<380;j++)rect(j%2?'#43271b40':'#ffe1b235',random()*span,between(647,787),between(4,43),1.6);
  if(c.year>=1100&&!solemn(c.id)){
   cart((1620+t*48+4200)%4200-start,728,t)
  }else if(c.year<1100){
   for(let j=0;j<26;j++){
    const x=1460+(j*97)%730-start,y=681+j%5*11;
    if(c.id==='field'){
     for(let k=-3;k<=3;k++)line(sand,2,x,y,x+k*5,y-35+5*sin(k+t))
    }else{
     oval('#573b32',x,y,18,4);oval(j%2?rust:shadow,x,y-15,14,18);
     oval(ochre,x,y-31,10,4);oval(plum,x,y-32,8,2);rect(sand,x-13,y-14,26,2)
    }
   }
  }
 }
 if(c.year>=1962){
  for(let x=0;x<3600;x+=120)rect('#f6e2a4a3',x-start,720,67,4);
  if(!solemn(c.id))for(let j=0;j<12;j++){
   const x=((j*300+time*96)%3900)-120-start;
   car(x,705,1,j%4===0,['#d66c35','#e9c568','#dee2d4','#77919a'][j%4])
  }
 }else if(modern)car((time*62+1700)%3600-start,705,.92,false,ink);
 if(night)rect('rgba(9,19,45,'+night*.45+')',0,641,span,Math.max(0,bottom-640));
 if(c.id==='memory'){ctx.save();ctx.translate(-start,0);vigil();ctx.restore()}
}
function streetLife(c){
 const {id,year}=c;
 const quiet=solemn(id);
 if(id==='kiln')fire(1800,547);
 const t=time-sceneStart;
 if(id==='rail')transport(3900-((t*87+2260+4800)%4800),584,false);
 if(id==='freedom')flag(t);
 for(let j=0;j<(quiet?4:year<1000?22:76);j++){
  const u=(j*479+sin(j*81)*96+time*(j%2?11:-12)+360000)%3600;
  const y=589+(j%5)*11;
  if(abs(u-sceneCamera)<span*.5+35)person(u,y,.82+(j%5)*.068,j,pickShirt(j))
 }
 if(isRail(id)){
  for(let x=80;x<3600;x+=326){
   rect('#5d6160',x-13,457,26,176);rect('#ac9d84',x-13,457,9,176);
   path('#776e60',x-60,458,x+60,458,x+13,504,x-13,504)
  }
  rect('#878578',0,438,3600,26);rect('#e2c79e',0,438,3600,7);rect(slate,0,464,3600,6);
  if(!quiet)transport(3800-((t*126+2350+4700)%4700),431,true)
 }
 if(year>=1931){
  for(let x=166;x<3600;x+=310){
   line(ink,4,x,640,x,511,x+11,492,x+37,492);
   oval(ink,x+33,494,16,5);
   if(night>0){ctx.globalAlpha=smooth(night*3);glow(x+33,501,62,'#ffc5639c','#ffe08a00');oval(cream,x+33,498,11,4);ctx.globalAlpha=1}
  }
 }
}
function pickShirt(i){return ['#b04232','#dfc898','#204353','#e89137','#7d3849'][i%5]}

