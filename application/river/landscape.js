'use strict';
// Land-use vignettes. Positions represent types of terrain and are never cadastral boundaries.
// [centre, establishment, decline, interpretation, type]
const hamlets=[
 [711,1763,1030,1310,'Grazing ground','herd'],
 [2050,1980,1160,1355,'Well & fields','farm'],
 [-610,721,1060,1950,'Thorn scrub','herd'],
 [2540,3220,1240,1930,'Cultivated plots','farm'],
 [2260,850,1200,1480,'Village well','farm'],
 [4650,1700,1260,1960,'Mixed cultivation','farm'],
 [5840,2420,1190,1955,'Grazing ground','herd'],
 [6320,620,1300,1970,'Village fields','farm'],
 [7580,-2350,1290,1980,'Herders','herd'],
 [10040,-840,1280,1970,'Scrub pasture','herd'],
 [1980,4350,1250,1950,'Well & fields','farm'],
 [3600,4670,1240,1940,'Village fields','farm'],
 [5320,5310,1270,1950,'Irrigated plots','farm'],
 [6700,4610,1270,1960,'Pasture','herd'],
 [7220,5820,1290,1920,'Riverbank plots','farm'],
 [3300,6740,1300,1930,'Orchard','grove'],
 [4950,6920,1210,1918,'Farming village','farm'],
 [5880,8640,1300,1918,'Wells & crops','farm'],
 [5010,8300,1360,1915,'Orchard','grove'],
 [3580,9250,1420,1919,'Cultivated plots','farm'],
 [1910,10140,1740,1915,'Raisina area','farm'],
 [530,9540,1740,1915,'Malcha area','farm'],
 [4740,10440,1200,1918,'Village well','farm'],
 [4880,11650,1340,1915,'Orchard','grove'],
 [3330,12060,1450,1921,'Fields & wells','farm'],
 [3980,13100,1430,1870,'Market gardens','grove'],
 [2880,14170,1390,1890,'Fields & wells','farm'],
 [2460,15240,1430,1900,'Orchard','grove'],
 [3570,16120,1650,1860,'Garden plots','grove'],
 [4700,17080,1700,1890,'Village fields','farm'],
 [5030,14710,1300,1639,'Farm plots','farm'],
 [5430,15310,1400,1639,'Riverside fields','farm'],
 [7840,14240,1200,1910,'Floodplain plots','farm'],
 [8990,15200,1440,1970,'Village fields','farm'],
 [9190,11100,1300,1970,'Floodplain plots','farm'],
 [9750,8430,1200,1985,'Seasonal fields','farm'],
 [11500,7420,1250,1990,'Grazing ground','herd']
];
function landVisible(v,y=Y){
 return y>v[2]&&y<v[3]&&abs(axis(v[1],y)-v[0])>410+widthAt(v[1])
}
function pasture(x,y,i){
 for(let j=0;j<40;j++){
  const u=x+sin(j*2.88+i)*420,v=y+cos(j*3.25+i)*311;
  if(j%4===0)poly([[u-24,v],[u-7,v+28,14],[u+33,v+8],[u+14,v-15]],'#9d896e');
  else tree(u,v,12+j%18,j*.13)
 }
}
function cultivation(){
 if(!state.farms)return;
 for(const [i,v] of hamlets.entries()){
  const [x,y,a,b,,type]=v;
  if(!near(x,y,850)||!landVisible(v))continue;
  ctx.save();ctx.globalAlpha=ramp(a,a+6,Y)*(1-ramp(b-(b===1639?5:4),b,Y));
  if(type==='herd'){pasture(x,y,i);ctx.restore();continue}
  const grove=type==='grove',slant=sin(i*2.29+.7)*.31;
  // Link plots to neighbouring inhabited patches or the north-south road.
  if(state.routes){
   let best=1500,town=null;
   for(const other of hamlets){
    if(v===other||!landVisible(other)||other[5]==='herd')continue;
    const dist=Math.hypot(other[0]-x,other[1]-y);
    if(dist<best&&other[1]>y&&(x-axis(y))*(other[0]-axis(other[1]))>0){town=other;best=dist}
   }
   const laneX=interp([[5140,15600],[5710,13900],[6200,12610],[6400,9790],[6250,7770],[4970,6080],[3400,5150],[2180,3020],[1530,1690],[850,420]],y);
   if(!town&&x<axis(y)&&abs(laneX-x)<1780)town=[laneX,y];
   if(town){
    const [u,n]=town;
    const trail=[[x,y],[mix(x,u,.38)+sin(i)*92,mix(y,n,.38)+60],[mix(x,u,.72),mix(y,n,.72)-89],[u,n]];
    route(trail,'#a8783f85',19);route(trail,'#f1cd8d',12)
   }
  }
  const pt=(u,v)=>[x+u+slant*v+16*sin(i+v*.007)+u*.06*cos(v*.009+i),y+v-slant*u+17*cos(i+u*.008)+v*.08*sin(i+u*.008)];
  const path=(points,c,w)=>route(points.map(([u,v])=>pt(u,v)),c,w);
  for(let row=-2;row<=2;row++)for(let col=-2;col<=2;col++){
   if(!col&&!row||abs(col)+abs(row)===4&&sin(i+col*2+row)>.04||abs(col)+abs(row)===3&&cos(i+col-row)>.74)continue;
   const u=col*168,w=row*134,[X,N]=pt(u,w);
   if(abs(axis(N)-X)<widthAt(N)*1.72+111||heightAt(X,N)>68)continue;
   const palette=['#c5a457','#cabf78','#97a45a','#abaf64','#8c9948','#d6b46c','#ab9259'];
   const c=palette[(i+row*3+col+21)%7];
   poly([[u-78,w-62],[u+80,w-62],[u+80,w+61],[u-78,w+61]].map(([m,n])=>pt(m,n)),grove?'#98a457':c,'#ad924d',3);
   if(grove){
    for(let l=-1;l<=1;l++)for(const d of [-1,1])tree(...pt(u+l*46,w+d*29),20,.16*(l+d+2))
   }else if(K>.074){
    for(let r=-3;r<=3;r++)path([[u-74,w+r*16],[u+75,w+r*16]],'#ffedb453',4)
   }
  }
  path([[-444,-68],[446,-68]],road,13);
  path([[83,-340],[83,332]],road,14);
  path([[-14,15],[-83,15],[-83,202],[-406,202]],'#418785',7);
  if(!grove){
   for(let j=0;j<27;j++){
    const angle=j*2.4+i,dist=87+(j%7)*13;
    const [hx,hy]=pt(cos(angle)*dist,sin(angle)*dist*.85);
    if(abs(hy-y+68)<11||abs(hx-x-83)<16)continue;
    box(hx,hy,24+j%5,22,16+6*sin(j),j%3?grey:brick,j%3?ivory:gold)
   }
  }
  for(let j=0;j<(grove?3:13);j++){
   const [u,w]=pt((j%4-1.6)*33,(floor(j/4)-1.3)*31);
   if(abs(u-x)<26&&abs(w-y)<28)continue;
   box(u,w,23,19,15+j%6,grey,j%2?gold:ivory)
  }
  oval(x,y,17,12,grey);oval(x,y,14,9,ivory,6);oval(x,y,9,6,deep,6);
  for(const t of [-1,1])tree(...pt(67,t*48),21,.42);
  ctx.restore()
 }
}
function agriculture(){
 if(!state.farms||!state.settled||K<.062)return;
 for(const [i,v] of hamlets.entries()){
  const [x,y,,,name,type]=v;
  if(!near(x,y,600)||!landVisible(v))continue;
  if(type==='herd'){
   for(let j=0;j<14;j++){
    const u=x+173*sin(i+1.9*j+.045*T),n=y+140*cos(j*3.82+.038*T);
    const coat=j%4?ivory:shade;
    route([[u-6,n],[u-6,n,10],[u+6,n,10],[u+6,n]],shade,2);
    oval(u,n,11,5,coat,10);oval(u+11,n,4,4,coat,14)
   }
  }else{
   const d=((T*17+i*42)%734)-367,s=sin(i*2.29+.7)*.31;
   for(let j=0;j<3;j++){
    const u=x+d-j*21-s*68,n=y-68-s*(d-j*21);
    oval(u,n,6,8,j===1?ink:brick,7);oval(u,n,4,4,ivory,16)
   }
  }
 }
}
const sepoy='#12715f',army='#a53524',invader='#933d21';
function camp(x,y){
 for(let j=0;j<12;j++){
  const u=x+(j%4)*76,w=y+floor(j/4)*77;
  poly([[u-31,w],[u,w,53],[u+31,w]],ivory,grey,3);
  poly([[u,w,53],[u+26,w+43,49],[u+57,w+43],[u+31,w]],gold,grey,2);
  poly([[u-8,w],[u,w,24],[u+8,w]],shade)
 }
}
function siegeWorks(){
 if(!state.forces)return;
 if(Y>=1397&&Y<1400)camp(1840,3120);
 if(Y>=1857&&Y<=1857.75){
  if(Y<1857.42){
   route([[6090,15419],[5760,15410],[5590,15120]],road,42);
   const end=axis(15420)+widthAt(15420)+240;
   for(let x=6470;x<end;x+=61)oval(x,15420,14,49,shade);
   route([[6070,15420],[end,15420]],grey,43);
   route([[6070,15420],[end,15420]],gold,27)
  }
  if(Y>=1857.16)camp(3130,17550);
  if(Y>=1857.47)for(let j=0;j<18;j++)box(4990+sin(j*4)*89,15818+cos(j*2)*58,21,18,11,grey,gold)
 }
}
function column(points,c,n=10,riders=false){
 const z=clamp(0.18/K,.8,2.7);
 for(let j=n-1;j>=0;j--){
  const p=((T*.044+.42-j*.037)%1+1)%1*(points.length-1),k=floor(p),t=p-k;
  const [x,y]=points[k],[u,v]=points[k+1];
  const a=mix(x,u,t),b=mix(y,v,t);
  if(!near(a,b))continue;
  ctx.save();ctx.translate(a,-b*tilt);ctx.scale(z,z);
  const dx=Math.sign(u-x)||1;
  for(const side of [-1,1]){
   const m=side*11,n=side*8,h=riders?19:0;
   oval(m,n,11,4,'#3f251850');
   if(riders){
    const step=4*sin(T*8+j);
    for(const d of [-1,1])route([[m+8*d,n,13],[m+(8+step)*d,n]],shade,3);
    oval(m,n,15,7,shade,16);oval(m+dx*13,n,5,8,shade,22)
   }
   route([[m-4,n,h],[m,n,h+14],[m+4,n,h]],shade,3);
   oval(m,n,7,10,c,h+14);oval(m,n,5.3,5.3,ivory,h+26);
   route([[m+7,n,h+7],[m+8,n,h+40]],shade,2)
  }
  if(j%6===0){
   route([[0,0,12],[0,0,83]],shade,3);
   poly([[0,0,83],[-dx*43,0,74+sin(5*T)*4],[0,0,60]],c,ivory,1.5)
  }
  ctx.restore()
 }
}
function smoke(x,y,s){
 const t=T*.21+x;
 for(let j=0;j<11;j++){
  const p=(t+j/11)%1;
  oval(x+s*(94*p+sin(5*p+j)*22),y,s*(18+55*p),s*(21+41*p),'rgba(67,51,42,'+(.48*(1-p))+')',s*(40+298*p))
 }
}
function conflicts(){
 if(!state.forces)return;
 const raid=Y>=1397&&Y<1400,loot=Y>=1738.6&&Y<1740;
 if(raid){
  column([[1810,3040],[2750,2690],[3720,2870]],invader,13,true);
  column([[1830,2980],[2150,1780],[1620,820]],invader,12,true);
  for(const [x,y] of [[3940,2950],[3430,1640],[1550,882]])smoke(x,y,1.6)
 }
 if(loot){
  column([[5650,14960],[4920,14960],[4290,14965]],invader,15,true);
  column([[5450,14500],[4880,14710],[4870,15310]],invader,9)
 }
 if(Y<1857||Y>1857.82)return;
 if(Y<1857.2)column([[8240,15420],[7260,15420],[6410,15420],[6060,15420]],sepoy,17,true);
 if(Y>=1857.16&&Y<1857.46){
  column([[3310,17610],[3640,16950],[4200,16510]],army,13);
  column([[4770,15912],[4280,16200],[3840,16760]],sepoy,11);
  smoke(3890,16800,.84)
 }
 if(Y>=1857.46&&Y<1857.7){
  column([[4410,16700],[4760,15910],[4820,15550]],army,14);
  column([[5140,16460],[4960,15830],[5060,15560]],army,11);
  column([[4910,14986],[4860,15450],[4780,15650]],sepoy,9);
  smoke(4970,15830,1.3);smoke(4770,15900,.87)
 }
 if(Y>=1857.7)column([[4620,14970],[5320,14970],[5730,14955]],army,11)
}
