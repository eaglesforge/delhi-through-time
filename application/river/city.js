'use strict';
// All plans use local grid metres, north positive. Buildings use exaggerated vertical scale.
const gold='#f8c87f',ivory='#fff0c7',brick='#af4f31',wine='#733a2c',shade='#512f28',road='#f9daa0';
const ink='#354c44',grey='#866d52';
function box(x,y,w,d,h,face=brick,roof=gold,z=0){
 const l=x-w/2,r=l+w,f=y-d/2,b=f+d;
 if(!z)poly([[l,f],[r,f],[r,b],[r+h*.6,b-h*.5],[r+h*.6,f-h*.55],[l+h*.55,f-h*.55]],'#442a1c42');
 if(!z)patch(x,y,w,d,face);
 ctx.fillStyle=face;ctx.fillRect(l,-f*tilt-z-h,w,h+.4);
 ctx.fillStyle='rgba(37,16,10,.24)';ctx.fillRect(l+w*.81,-f*tilt-z-h,w*.19,h);
 ctx.fillStyle=roof;ctx.fillRect(l,-b*tilt-z-h,w,d*tilt+.35);
 if(w*K>7){
  ctx.lineWidth=max(.7,.55/K);ctx.strokeStyle='#5d321c7d';ctx.strokeRect(l,-b*tilt-z-h,w,d*tilt)
 }
}
function arcade(x,y,w,h,n,z=0){
 const dx=w/n;
 if(dx*K<2)return;
 for(let j=0;j<n;j++){
  const u=x-w/2+dx*(j+.5);
  ctx.fillStyle=shade;ctx.beginPath();ctx.moveTo(u-dx*.27,-y*tilt-z);
  ctx.lineTo(u-dx*.27,-y*tilt-z-h*.49);
  ctx.quadraticCurveTo(u,-y*tilt-z-h*1.2,u+dx*.27,-y*tilt-z-h*.49);
  ctx.lineTo(u+dx*.27,-y*tilt-z);ctx.fill()
 }
}
function drum(x,y,r,h,c=brick,z=0){
 oval(x,y,r,r*.49,c,z);
 ctx.fillStyle=c;ctx.fillRect(x-r,-y*tilt-h-z,2*r,h);
 ctx.fillStyle='#33181445';ctx.fillRect(x+r*.27,-y*tilt-h-z,r*.73,h);
 oval(x,y,r,r*.47,gold,z+h)
}
function dome(x,y,r,z,c=ivory){
 const u=-y*tilt-z;
 ctx.beginPath();ctx.moveTo(x-r,u);ctx.bezierCurveTo(x-r*1.18,u-r*.82,x-r*.24,u-r*.9,x,u-r*1.32);
 ctx.bezierCurveTo(x+r*.24,u-r*.9,x+r*1.18,u-r*.82,x+r,u);ctx.quadraticCurveTo(x,u+r*.54,x-r,u);
 const g=ctx.createLinearGradient(x-r,u,x+r,u);g.addColorStop(0,c);g.addColorStop(.38,'#fff9dc');g.addColorStop(1,'#b98255');
 ctx.fillStyle=g;ctx.fill();ctx.strokeStyle='#75442d';ctx.lineWidth=1.5;ctx.stroke();
 ctx.fillStyle=wine;ctx.fillRect(x-1.5,u-r*1.66,3,r*.38);oval(x,y,r*.09,r*.09,gold,z+r*1.45)
}
function scaffold(x,y,w,h){
 const n=Math.ceil(w/32);
 for(let i=0;i<=n;i++){
  const u=x-w/2+w*i/n;
  route([[u,y],[u,y,h+12]],'#644227',3);
  if(i<n)route([[u,y],[u+w/n,y,h]],'#82512f',2)
 }
 for(let j=0;j<h;j+=20)route([[x-w/2,y,j],[x+w/2,y,j]],'#e9ba6e',3);
 const a=x-w/2+w*(.5+.42*sin(Y*1.25));
 oval(a,y,5,7,ink,h);oval(a,y,4,4,ivory,h+9)
}
function palace(x,y,s,p=1,type='tomb'){
 if(p<=0)return;
 const h=75*ramp(.1,.74,p);
 ctx.save();ctx.translate(x,-y*tilt);ctx.scale(s,s);
 box(0,0,192,128,16,brick,ivory);
 if(p>.13){
  box(0,0,163,105,h,brick,'#edb069',16);arcade(0,-53,145,h,7,16);
  box(0,-38,56,42,h*1.18,brick,ivory,16);arcade(0,-60,52,h,1,16);
  if(p>.57){
   const v=ramp(.57,1,p);
   if(type==='tower'){
    for(let j=0;j<5;j++){
     drum(0,0,29-j*3,53*v,j%2?brick:wine,h+15+53*v*j);
     drum(0,0,34-j*3,6,brick,h+15+53*v*(j+1))
    }
   }else{
    for(const u of [-62,62]){
     drum(u,21,13,22*v,brick,h+16);dome(u,21,16*v,h+16+22*v)
    }
    if(type==='mosque'){
     for(const u of [-1,1]){
      drum(u*87,0,9,145*v,wine,12);dome(u*87,0,13*v,145*v+14);
      dome(u*44,0,22*v,h+20)
     }
    }
    if(type==='gate'){
     box(0,0,181,94,8,brick,ivory,h+16);
     for(let i=-3;i<=3;i++)dome(i*24,0,11*v,h+28)
    }else dome(0,0,(type==='mosque'?31:43)*v,h+22)
   }
  }
 }
 if(p<1)scaffold(0,-78,206,40+110*p);
 ctx.restore()
}
function garden(x,y,w,d){
 patch(x,y,w+20,d+20,'#a5683e');patch(x,y,w,d,'#73904d');
 patch(x,y,w,27,ivory);patch(x,y,29,d,ivory);patch(x,y,w,10,channel);patch(x,y,11,d,channel);
 for(const s of [-1,1])for(let k=-4;k<=4;k++){
  tree(x+s*(w/2-19),y+d*k*.103,13,.6);tree(x+w*k*.1,y+s*(d/2-14),13,.35)
 }
}
const circuit={
 lal:footprint['SET-01'],rai:footprint['SET-02'],siri:footprint['SET-04'],tugh:footprint['SET-05'],adil:footprint['SET-06'],
 kotla:footprint['SET-09'],old:footprint['SET-14'],
 north:[[1915,1604],[2290,2200],[2920,2898]],south:[[4449,2205],[5485,1781],[5553,784],[4684,103],[2716,677]],
 salim:[[6020,15610],[6090,15770],[6310,15810],[6440,15610],[6260,15490],[6070,15530],[6020,15610]],
 red:[[5800,15210],[5900,15300],[6170,15296],[6250,15180],[6270,14640],[6190,14540],[5850,14540],[5740,14665],[5740,15100],[5800,15210]],
 city:[[5740,15180],[5070,15810],[4760,15920],[4120,15780],[3630,15300],[3500,14620],[3830,14120],[4350,13780],[5160,13530],[5960,13130],[6190,13610],[6190,14540]]
};
const fortDates={
 lal:[1040,1090,1230,1490],rai:[1150,1180,1360,1570],siri:[1299,1310,1380,1550],
 tugh:[1320,1325,1340,1450],adil:[1325,1327,1345,1450],north:[1326,1330,1410,1580],south:[1326,1330,1410,1580],
 kotla:[1351,1359,1450,1630],old:[1533,1542],salim:[1545,1546],red:[1639,1647],city:[1640,1658,1857.75,1900]
};
function wall(id,front){
 const pts=circuit[id],[a,b,c,d]=fortDates[id],p=ramp(a,b,Y);
 if(!p)return;
 const ruin=c?ramp(c,d,Y):0,large=id==='red'||id==='old'||id==='salim';
 const color=large?brick:id==='city'?'#a45238':grey;
 for(let i=1;i<pts.length;i++){
  const [x,y]=pts[i-1],[u,v]=pts[i];
  if((v<y||v===y)!==front)continue;
  const n=Math.ceil(Math.hypot(u-x,v-y)/(large?75:125));
  for(let j=0;j<n;j++){
   const l=mix(x,u,j/n),m=mix(y,v,j/n),r=mix(x,u,(j+1)/n),s=mix(y,v,(j+1)/n);
   if(!near(l,m))continue;
   if(id==='city'&&Y>=1857.47&&Y<1860&&l>4850&&l<5080&&m>15700&&state.forces)continue;
   const wear=(sin(17*i+3*j)+1)*.5;
   const h=3+(large?43:35)*clamp(1.7*p-.7*(i-1+j/n)/(pts.length-1))*(1-ruin*(.48+wear*.52));
   if(ruin>.8&&wear>.8)continue;
   if(ruin===1&&['city','north','south','siri','rai','lal'].includes(id)&&wear>.36)continue;
   poly([[l,m],[r,s],[r,s,h],[l,m,h]],color);
   route([[l,m],[r,s]],'#512e248c',10);
   route([[l,m,h],[r,s,h]],wine,14);route([[l,m,h],[r,s,h]],large?'#ea9954':'#d6ac78',10);
   if(K>.14&&h>21){
    ctx.save();ctx.setLineDash([7,6]);route([[l,m,h+5],[r,s,h+5]],color,6);ctx.restore()
   }
   if(j%2===0||large){
    drum(l,m,large?16:22,h+7,color);
    if(large&&j%3===0&&p>.94)dome(l,m,10,h+10)
   }
  }
 }
}
function wallLayer(front){for(const id in circuit)wall(id,front)}
function markerBuild(x,y,w,h,p){
 if(p<=0)return;
 box(x,y,w,83,h*p,brick,ivory);
 arcade(x,y-42,w,h*p,7);
 if(p<1)scaffold(x,y-52,w,h*p)
}
function sultanate(){
 if(Y>1040){
  if(Y<1250)palace(834,441,.91,ramp(1040,1098,Y),'gate');
  palace(863,255,.84,ramp(1192,1230,Y),'tower');
  if(Y>=1200)palace(690,366,.78,ramp(1192,1210,Y),'mosque');
  if(Y>1280&&Y<1430)palace(8066,5100,1.15,ramp(1280,1290,Y),'gate');
  if(Y<1510)palace(3980,2960,1.12,ramp(1300,1310,Y),'gate');
  if(Y<1440)palace(8270,-706,1.26,ramp(1320,1325,Y),'gate');
  palace(8050,-1640,.88,ramp(1323,1326,Y));
  if(Y>=1327)palace(3330,1600,.82,ramp(1327,1350,Y),'mosque');
  if(Y>1340)palace(1750,3510,.74,ramp(1340,1380,Y));
  if(Y>1351){
   const f=ramp(1351,1359,Y);
   for(let i=0;i<3;i++)box(6290,12865,176-i*32,134-i*22,30*f,grey,gold,30*i*f);
   drum(6290,12865,8,123*f,brick,90*f);
   oval(6178,12874,45,30,grey);oval(6178,12874,35,22,gold);oval(6178,12874,26,17,deep);
   if(Y<1857)palace(6285,12680,.78,f,'mosque');
   else{
    box(6285,12680,164,89,27,grey,gold);arcade(6285,12635,160,25,7);
    for(let i=-2;i<=2;i++)box(6285+32*i,12709,11,11,25,grey,ivory,27)
   }
  }
  palace(6235,7760,.8,ramp(1315,1340,Y));
  palace(4580,6080,.87,ramp(1430,1446,Y));
  if(Y>1517)garden(4030,7918,320,314);
  palace(4030,7918,.9,ramp(1517,1519,Y));
 }
}
function mughalCity(){
 if(Y>1533){
  palace(6190,9690,.68,ramp(1533,1540,Y),'gate');
  palace(6540,9850,.7,ramp(1540,1545,Y),'mosque');
  if(Y>=1542){drum(6470,9620,40,74);dome(6470,9620,22,77)}
  palace(6190,15626,.6,ramp(1545,1546,Y),'gate')
 }
 if(Y>1562){garden(7100,7970,530,505);palace(7100,7970,1.54,ramp(1562,1570,Y))}
 if(Y<1639)return;
 const p=ramp(1639,1648,Y),clear=ramp(1857.75,1865,Y);
 if(p>.12){
  if(clear<1){
   garden(6000,15118,324,215);
   garden(6000,14744,325,230);
   for(let j=0;j<3;j++)if(clear<.5)markerBuild(5880,14700+j*171,94,46,p)
  }
  if(clear>0)for(let j=0;j<5;j++)markerBuild(5910,14680+j*125,192,33,clear);
  patch(6142,14903,11,562,channel);
  for(let i=0;i<5;i++){
   const y=15131-i*118;
   box(6140,y,110,60,28*p,'#dfbf8b',ivory);
   arcade(6140,y-30,105,28*p,6);
   if(p>.85)dome(6140,y,15,32)
  }
  palace(6026,14928,.76,p,'gate');
  palace(5750,14944,.85,p,'gate')
 }
 if(p<1)scaffold(5938,14508,315,24+p*47);
 palace(5290,14326,1.08,ramp(1650,1656,Y),'mosque');
 palace(4220,14982,.71,ramp(1648,1652,Y),'mosque');
 if(Y>=1653&&Y<1857.75)garden(4855,15219,437,256);
 if(Y>1647){
  const x0=4270,x1=mix(x0,5710,ramp(1647,1656,Y));
  route([[x0,14970],[x1,14970]],road,115);
  for(let x=x0+18;x<x1;x+=38){
   for(let s of [-1,1]){
    const y=14970+s*74;
    if(Y<1858||x<5460){
     box(x,y,34,39,21,brick,ivory);
     patch(x,y-s*21,32,21,x%3?brick:'#45766e')
    }
    if(x%76===32)tree(x,y-s*40,11,.2)
   }
  }
  if(Y<1880){
   route([[x0,14970],[x1,14970]],channel,13);
   if(x1>4850){oval(4850,14970,54,35,ivory);oval(4850,14970,47,31,channel)}
  }else if(Y<1951){box(4850,14970,38,39,119,grey,ivory);dome(4850,14970,18,119)}
  }
}
function shoppers(){
 if(Y<1654)return;
 const x0=4270,x1=5710;
 if(abs(Y-1739)>1&&abs(Y-1857)>1)for(let i=0;i<60;i++){
   const x=x0+((i*53+T*12)%(x1-x0||1));oval(x,14970+sin(i*14)*25,3,5,i%2?shade:brick)
  }
}


// A common, deterministic settlement pattern persists when the timeline is scrubbed.
const districts=[
 // x, north, horizontal and vertical radii, lots, growth, decline
 [6400,9770,435,500,72,-950,-500,1530,1533],
 [935,468,590,490,245,1030,1100,1250,1500],
 [1610,860,933,555,224,1150,1190,1390,1540],
 [8050,5090,472,580,87,1280,1290,1340,1420],
 [3940,2980,804,676,320,1290,1310,1375,1526],
 [8510,-708,895,632,350,1320,1325,1340,1440],
 [9290,-2230,211,193,39,1325,1327,1340,1420],
 [3350,1510,1210,715,325,1324,1330,1398,1540],
 [5900,11950,566,1930,532,1351,1363,1396,1398],
 [6090,11945,440,1611,134,1415,1526,1640,1780],
 [5690,9800,470,757,219,1533,1546,1650,1800],
 [6240,7770,597,412,152,1320,1526],
 [4570,14694,1050,969,1700,1639,1658],
 [5210,14852,664,879,590,1642,1669],
 [5670,13866,380,580,285,1642,1656],
 [4620,15570,650,196,202,1642,1656],
 [5930,13961,238,534,109,1890,1950],
 [4680,13140,1134,509,420,1880,1955],
 [5230,11500,770,1160,460,1923,1980],
 [3260,9200,1490,989,328,1918,1962],
 [10310,13240,1388,2870,654,1964,1998],
 [6460,4710,1196,2140,617,1964,2007],
 [4140,16850,994,545,244,1803,1910],
 [4010,12540,792,503,153,1920,1936],
 [1330,11080,2265,1838,340,1918,1935],
 [3800,7400,3767,2300,1710,1947,1974],
 [-490,13800,3780,3210,2442,1947,1985],
 [4440,2850,4070,2840,2120,1950,1998],
 [11722,14420,2870,5230,2550,1950,2010],
 [9100,5820,1460,3260,799,1960,2005],
 [14500,5960,1990,2850,645,1980,2019],
 [1370,17570,2780,2222,811,1950,1996],
 [5670,400,1560,1100,470,1962,2001],
 [7290,1540,1570,1540,515,1970,2015],
 [9800,-760,1020,2200,453,1978,2019],
 [170,-1200,1700,1040,361,1970,2017],
 [3050,4950,2300,1380,649,1958,1997]
];
const oldStreets=[
 [[4400,13795],[4460,14260],[4590,14420],[4610,14964],[4640,15560]],
 [[3840,14120],[4510,14408],[5080,14310],[5290,14320],[5490,14090],[5940,13188]],
 [[3580,14730],[4030,14712],[4210,14978],[4220,15493]],
 [[4860,15785],[4850,15495],[4860,14962],[4880,14710],[5270,14330]],
 [[3970,15380],[4210,15490],[5220,15486],[5550,15340]],
 [[5000,13596],[5040,13980],[5085,14328],[5150,14600],[5160,14973],[5120,15595]],
 [[4420,14229],[4820,14110],[5140,14133],[5490,14260],[5650,14600],[5730,14960]],
 [[5380,13471],[5560,13930],[5630,14232],[5680,14690],[5720,14958]]
];
function onLane(x,y,pts){
 return pts.slice(1).some(([a,b],i)=>{
  const [u,v]=pts[i],t=clamp(((x-u)*(a-u)+(y-v)*(b-v))/((a-u)**2+(b-v)**2));
  return (x-mix(u,a,t))**2+(y-mix(v,b,t))**2<36**2
 })
}
const lots=[];
seed=1648;
for(const [x,y,rx,ry,n,a,b,c,d] of districts){
 for(let j=0;j<n;j++){
  const r=sqrt(rnd()),t=rnd()*TAU;
  const X=x+rx*r*cos(t),N=y+ry*r*sin(t),s=a>1900?55+rnd()*60:22+rnd()*27;
  if(a>=1900&&(inside(X,N,circuit.tugh)||inside(X,N,circuit.adil)||inside(X,N,circuit.old)||
    abs(X-854)<245&&abs(N-300)<266||abs(X-1520)<300&&abs(N-3510)<228))continue;
  if(abs(X-5290)<160&&abs(N-14326)<155||abs(N-14970)<103&&X>4160&&X<5740||abs(X-6000)<330&&N>14450&&N<15400||abs(X-6290)<245&&abs(N-12700)<410||abs(N-10150)<205&&X>1500&&X<5300)continue;
  if(a>=1639&&a<1850){
   if(!inside(X,N,circuit.city)||!inside(X+27,N-32,circuit.city)||!inside(X-28,N+31,circuit.city))continue;
   if(oldStreets.some(path=>onLane(X,N,path)))continue
  }
  if(a>=1900&&(Math.hypot(X-3920,N-12320)<342||Math.hypot(X-2970,N-10570)<156||
    abs(X-4988)<130&&abs(N-10132)<182||abs(X-4050)<400&&abs(N-7900)<380||abs(X-7100)<390&&abs(N-7970)<360))continue;
  lots.push([X,N,s,mix(a,b,(rnd()+r)*.5),c?mix(c,d,rnd()):1e5,rnd(),a])
 }
}
lots.sort((a,b)=>b[1]-a[1]);
function homes(){
 if(!state.settled)return;
 for(const [x,y,s,a,b,r,epoch] of lots){
  if(Y<a||Y>b||!near(x,y,s+340)||s*K<.68)continue;
  if(Y>1857.75+r*4&&x>5350&&y>14100&&y<15810||Y>=1865&&abs(y-15458)<64&&x>3600)continue;
  if(Y>=1653&&Y<1858&&abs(y-15219)<153&&abs(x-4855)<233)continue;
  if(abs(x-axis(y))<widthAt(y)+s*.9)continue;
  if(state.forces&&Y>=1397.95&&Y<1415&&epoch<1350&&y<3600&&x<4800&&r>.68){
   patch(x,y,s,s*.87,'#79543b');box(x,y,s*.85,s*.38,6,grey,'#a27f5b');continue
  }
  const growth=clamp((Y-a)/max(.4,min(2,(a-epoch)*.25)));
  const modern=epoch>1900,h=s*(.41+r*.6)*(modern&&r>.8?2.1:1)*growth;
  if(epoch<0){
   box(x,y,s*1.55,s,21,grey,'#d18f40');poly([[x-s,y-18],[x,y,66],[x+s,y-18]],'#c08045');continue
  }
  const color=modern?(r>.6?'#b36c4e':'#897864'):r>.56?'#b1643b':'#996040';
  if(s*K<4.5||K<.057)patch(x,y,s,s*1.5,color);
  else if(modern&&s*K<13){
   // At district scale each facade and roof only covers a few pixels.
   patchRoof(x,y,s,s*.88+h/tilt,h*.5,color);
   patchRoof(x,y,s,s*.88,h,'#e1d7ba')
  }
  else{
   box(x,y,s,s*.88,h,color,modern?'#e1d7ba':r>.32?'#ffd28b':'#e7a263');
   if(s*K>8){patchRoof(x,y,s*.45,s*.35,h,'#75412697');arcade(x,y-s*.44,s*.84,min(h,22),3)}
  }
 }
}
function patchRoof(x,y,w,d,h,c){ctx.fillStyle=c;ctx.fillRect(x-w/2,-(y+d/2)*tilt-h,w,d*tilt)}
const riverRoad=[[5850,19130],[5490,17000],[5850,15600],[6380,15360],[6460,14550],[6830,13000],[6980,11300],[7200,9600],[7740,7900],[8730,6740]];
function traffic(){
 for(let j=0;j<84;j++){
  const side=j%2?1:-1,y=7000+((j*149+T*157*side)%11700+11700)%11700;
  const x=interp(riverRoad,y)+side*15;
  if(!near(x,y)||abs(y-15458)<65||abs(y-16390)<65)continue;
  ctx.save();ctx.translate(x,-y*tilt);
  ctx.rotate(Math.atan2(interp(riverRoad,y+12)-interp(riverRoad,y-12),24*tilt));
  patch(0,0,13,j%6?26:48,j%6?['#954331',ivory,ink][j%3]:'#438273');
  patch(0,6*side,11,6,'#505750');ctx.restore()
 }
}
function urban(){
 if(!state.routes)return;
 const lane=(a,w=29)=>{route(a,'#a46a3d83',w+9);route(a,road,w)};
 if(Y>1050)lane([[850,420],[1530,1690],[2180,3020],[3400,5150],[4970,6080],[6250,7770],[6400,9790]]);
 if(Y>1280)lane([[8000,5030],[6530,7030],[6250,7770],[6400,9790],[6160,12670]]);
 if(Y>1320)lane([[8300,-870],[5900,340],[3840,1520],[1430,680]]);
 if(Y>1325)lane([[9010,-1230],[9260,-2020]],45);
 if(Y>1350)lane([[6200,12610],[5710,13900],[5140,15600],[4110,17100],[3180,19400]],41);
 if(Y>1640){
  for(const path of oldStreets)lane(path,27);
  lane([[4860,15780],[4870,14967],[5290,14330],[5960,13150]],48);
  lane([[3510,14724],[4200,14970],[5700,14945]],46);
  lane([[4380,13776],[5260,14330],[5730,14962]],49)
 }
 if(Y>1912){
  const v=ramp(1912,1926,Y);
  for(let i=0;i<12;i++){
   const a=TAU*i/12;
   lane([[3920,12320],[3920+cos(a)*2070*v,12320+sin(a)*2070*v]],48)
  }
  for(let i=0;i<8;i++){
   const a=TAU*i/8;
   lane([[4988,10132],[4988+cos(a)*1590*v,10132+sin(a)*1590*v]],48)
  }
  lane([[3000,8740],[3000,10170],[3920,12320]],63);
  lane([[2000,10190],[2000+2990*v,10190-58*v]],116)
 }
 if(Y>=1955){
  for(let i=0;i<8;i++){
   const y=3100+i*1730;
   lane([[-4000,y-720],[2200,y],[5400,y-154],[axis(y)-400,y]],42)
  }
  lane([...riverRoad,[7610,4600],[4360,4160],[1840,4900]],78)
 }
}
function rail(y,metro){
 const x=axis(y);
 route([[3320,y],[13150,y]],'#564c40',37);
 route([[3320,y],[13150,y]],'#d0b592',18);
 for(let i=-5;i<=5;i++)box(x+86*i,y,18,42,12,grey,ink);
}
function train(y,metro){
 const pos=3800+(T*(metro?210:138)+2100)%8450;
 for(let i=0;i<6;i++){
  box(pos-i*85,y,78,33,27,metro?brick:shade,metro?'#fff2c8':'#a5825e');
  arcade(pos-i*85,y-17,68,16,5,6)
 }
}
function capital(){
 if(state.routes&&Y>=1866){
  rail(15458,false);
  for(let j=0;j<3;j++)box(4520,15515+j*46,385,29,17,grey,'#b08c65');
  box(4540,15383,340,73,47,brick,ivory);arcade(4540,15346,315,42,13)
 }
 if(Y>=1912){
  const p=ramp(1912,1931,Y);
  garden(2070,10180,670,472);markerBuild(2030,10180,399,86,p);
  if(p>.52){drum(2030,10180,77,102*p,brick,30);dome(2030,10180,77*p,102*p+34)}
  for(let i of [-1,1]){
   markerBuild(2640,10180+i*151,561,98,p);
   if(p>.7)dome(2650,10180+i*151,44*p,99*p)
  }
  if(Y>1921){
   const f=ramp(1921,1927,Y);
   drum(2970,10570,115,62*f,brick);drum(2970,10570,71,21*f,ivory,62*f);
   const a=ramp(1921,1931,Y);
   for(const i of [-1,1])box(4988+39*i,10132,36,55,101*a,brick,gold);
   box(4988,10132,133,67,50*a,brick,gold,99*a);
   if(a<1)scaffold(4988,10090,140,150*a)
  }
  if(Y>1928){
   oval(3920,12320,224,172,'#778546');
   for(let j=0;j<48;j++){
    const a=j*TAU/48;
    if(j%4)box(3920+292*cos(a),12320+292*sin(a),41,58,54*ramp(1928,1934,Y),'#b59467',ivory)
   }
  }
 }
 if(Y>=1947&&Y<=1949)for(let j=0;j<42;j++){
  const x=6130+48*(j%7),y=12507+48*floor(j/7);
  poly([[x-22,y],[x,y,36],[x+22,y]],ivory,wine,1)
 }
 if(Y>=1955&&state.routes)for(const y of [9430,11700,13740,17150]){
  const x=axis(y);
  route([[x-1540,y],[x+2060,y]],ink,76);route([[x-1540,y],[x+2060,y]],road,54);

 }
 if(state.routes&&Y>=2002)rail(16390,true)
}
function structures(){
 if(Y<-1000){
  const x=axis(11000)-450;
  for(let j=0;j<13;j++){
   const u=x+115*cos(j*5),v=11000+200*sin(j);
   poly([[u-39,v],[u,v,70],[u+39,v]],'#b77445',shade,3)
  }
 }
 if(Y>=1230)oval(-246,-445,141,116,channel);
 if(Y>1300)oval(1520,3510,state.wet?343:270,145,channel);
 if(Y>=1320&&Y<1640){
  oval(8440,-1590,823,state.wet?260:168,channel);
  route([[8030,-1330],[8050,-1640]],road,45)
 }
 if(Y>=1950&&near(6810,14500,2000)){
  const density=ramp(1950,1985,Y);
  for(let j=0;j<460*density;j++){
   const y=13200+((j*953)%2190),x=interp(riverRoad,y)+87+((j*7919)%1081);
   if(x>axis(y)-widthAt(y)-92||[13740,15458].some(a=>abs(a-y)<59)||abs(y-14966)<53)continue;
   tree(x,y,14+6*sin(j),.5+.44*sin(j*2))
  }
 }
 cultivation();urban();wallLayer(false);homes();sultanate();mughalCity();wallLayer(true);
 if(Y>=1340&&near(3470,453)){
  if(Y<1900){
   oval(3470,334,state.wet?186:116,state.wet?98:70,channel);
   route([[3470,337],[3470,559],[3560,619]],channel,21)
  }
  box(3470,453,204,39,35,grey);arcade(3470,433,164,30,7);
  for(const x of [3366,3574])drum(x,453,23,48,grey)
 }
 if(Y>=1748&&near(4620,16450)){
  if(Y<1857.75)garden(4620,16450,420,362);
  box(4620,16450,102,60,42,brick,ivory);arcade(4620,16420,96,37,5)
 }
 capital();siegeWorks()
}

function dailyLife(){
 boats();shoppers();agriculture();conflicts();
 if(state.routes){
  if(Y>=1955&&K>.033)traffic();
  if(Y>=1866)train(15458,false);
  if(Y>=2002)train(16390,true);
  if(Y>=1955)for(const y of [9430,11700,13740,17150]){
   const x=axis(y);
   for(let j=0;j<12;j++)patch(x-1540+(j*315+T*170)%3500,y-9,30,16,j%2?brick:ink)
  }
 }
 // Crews and stone loads follow the wall segment being raised.
 for(const [id,dates] of Object.entries(fortDates)){
  const [start,end]=dates;if(Y<start||Y>=end)continue;
  const pts=circuit[id];
  for(let j=1;j<pts.length;j++){
   const [x,y]=pts[j-1],[u,v]=pts[j];
   if(!near((x+u)/2,(y+v)/2,200+Math.hypot(x-u,y-v)/2))continue;
   const t=(T*.1+j*.37)%1;
   for(let k=0;k<4;k++){
    const a=mix(x,u,(t+k*.22)%1),b=mix(y,v,(t+k*.22)%1)-24;
    oval(a,b,6,8,ink,8);oval(a,b,5,5,ivory,18);
    if(!k)patch(a-15,b,18,13,brick)
   }
  }
 }
 if(Y>1912&&Y<1931){
  for(let i=0;i<27;i++){
   const x=1880+(T*45+i*271)%3000;
   oval(x,10162,9,7,wine);patch(x-14,10162,19,13,grey)
  }
 }
}
function gates(){
 if(Y>1090&&Y<1270)palace(1030,0,.57,1,'gate');
 if(Y>=1310&&Y<1450)palace(4410,2206,.52,1,'gate');
 if(Y>=1325&&Y<1520)palace(8520,-1500,.62,1,'gate');
 if(Y>=1540)palace(6422,9442,.54,1,'gate');
 if(Y<1640)return;
 const p=ramp(1640,1655,Y);
 if(Y>1644){
  route([[5800,15344],[5700,15152],[5700,14646],[5830,14499],[6200,14499],[6304,14656]],Y<1858?'#3b7b79':'#976c46',21);
  route([[5655,14970],[5770,14970]],road,28);
  palace(5750,14959,.72,p,'gate')
 }
 if(Y>1648){
  for(const [x,y] of [[5960,13150],[4350,13780],[4770,15900]]){
   if(y===15900&&Y>=1857.47&&Y<1860&&state.forces)continue;
   palace(x,y,.49,p,'gate')}
  if(Y<1860)palace(3500,14620,.5,p,'gate')
 }
}

