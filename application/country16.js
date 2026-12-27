'use strict';
// Local metres relative to UTM 43N 713000,3157000. Rural features are scenarios,
// not excavated settlements. Centres selected from the project's 50 m height samples.
(()=>{
 const C=City10,R=C.hash,{abs,hypot,cos,sin,ceil,floor}=Math;
 const farms=[],hamlets=[],routes=[],greens=[0xcfa646,0x89983c,0xb98752,0xb9a94c,0x6e873c];
 Kot.fields.length=0;
 const site=(name,x,y,text)=>C.sites.push([name,x,y,12,12,text]);
 const path=(w,...pts)=>{for(let i=1;i<pts.length;i++)Kot.roads.push([pts[i-1],pts[i],w])};
 function journey(who,spacing,begin,end,...points){
 let lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths[i-1]+hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 let route={who,speed:1.09,points,lengths,total:lengths.at(-1),begin,end,spacing};
 routes.push(route);C.trips.push(route)
 }
 path(4,[1860,1060],[2020,1030],[2250,1010],[2400,950],[2620,1100],[2740,1410],[2600,1650],[2600,1840]);
 path(3,[2400,950],[2400,680],[2200,530],[1820,475],[1700,150],[1700,-60],[1500,-400]);
 path(3,[2250,1010],[2250,1210],[1950,1350],[1950,1150],[1860,1060]);
 path(3,[1850,-850],[1900,-855],[1900,-1050],[2210,-1110],[2480,-1000],[2850,-995],[2850,-1210]);
 path(3,[900,-970],[750,-1040],[750,-1240],[440,-1460],[50,-1750],[50,-1940]);
 path(3,[900,-970],[1040,-800],[1150,-800],[1150,-605],[1300,-550],[1300,-750],[1460,-640],[1500,-400]);
 path(3,[523,-120],[350,-110],[350,-290],[-70,-490],[-460,-640],[-840,-830],[-1250,-790],[-1250,-1000]);
 path(3,[-520,258],[-800,202],[-800,400],[-670,610],[-855,1050],[-1170,1280],[-1200,1645],[-1200,1850],[-1000,2240],[-1000,2450]);
 path(3,[-240,660],[-340,1020],[-50,1240],[-50,1450],[160,1520],[400,1400],[400,1200],[670,1140],[1100,1150],[1100,960],[1325,815]);
 path(3,[1100,1150],[1180,1400],[1300,1600],[1300,1800],[1030,2190],[700,2450],[700,2650]);
 path(2.8,[1300,1600],[1660,1540],[1950,1350]);
 journey('Farmer',44,5,18,[2400,704],[2400,950],[2250,1010],[2250,1170]);
 journey('Water carrier',64,6,17,[2400,800],[2400,950],[2620,1100]);
 journey('Trader',114,6,19,[460,55],[523,-120],[660,-480],[900,-970],[750,-1040],[750,-1210]);
 journey('Farmer',70,5,18,[350,-270],[350,-110],[523,-120],[460,15],[460,60]);
 journey('Porter',120,7,18,[1325,772],[1325,815],[1100,960],[1100,1150],[1180,1400],[1300,1600],[1300,1770]);
 journey('Potter',95,6,18,[-800,375],[-800,202],[-520,258],[-160,392],[60,350]);
 journey('Traveller',140,6,18,[1900,-1030],[1900,-855],[1850,-850],[1500,-400],[990,-280],[523,-120]);
 journey('Herdsman',84,5,18,[-240,660],[-340,1020],[-50,1240],[-50,1400]);
 // Each group flanks a continuous cart track. Separate headlands leave access to each parcel.
 const centres=[[2400,800],[2250,1100],[1900,-950],[1300,1700],[400,1300],[1100,1050],[350,-200],[1150,-700],[1300,-650],[-800,300],[-1200,1750],[750,-1150],[-1250,-900],[50,-1850],[2600,1750],[700,2550],[2850,-1100],[-1000,2350],[1950,1250],[1700,50],[-50,1350]];
 for(let [idx,[x,y]] of centres.entries()){
 for(let side of [-1,1])for(let j=-1;j<=1;j++){
 let id=idx*6+(side>0?3:0)+j+1;
 // The north end of this track rises about 6 m across the sampled patch.
 if(id===116||id===119)continue;
 if(idx===9&&side<0||idx===7&&side>0&&j===1||idx===2&&side>0&&j<0)continue;
 let a=x+side*4.5,b=y+j*47-21,w=36+floor(R(id,9)*27),d=35+R(id,8)*8;
 let skew=(R(id,43)-.5)*14,corner=(u,v)=>[a+side*(u*(w+v*skew)+1.3*v),b+v*d+u*(R(id,16)-.5)*5];
 let pts=[corner(0,0),corner(1,0),corner(1,1),corner(0,1)];
 let crop=idx===0?[1,0,3,2,1,0][id]:floor(R(id,23)*5);
 let f={x:a+side*w/2,y:b+d/2,id,w,d,crop,corner,pts,idx};
 // Skip parcels where an approach turns through the cultivated strip.
 if(Kot.roads.some(([u,v,l])=>abs(u[0]-x)+abs(u[1]-y)<600&&pts.some(([i,k])=>C.distance(i,k,u,v)<l/2+1)))continue;
 farms.push(f)
 }}
 function village(name,x,y,n,seed){
 hamlets.push([name,x,y]);site(name,x,y,'An imagined farming settlement on a gentler stretch of the ridge. The well serves courtyard houses and nearby plots.');
 for(let i=0;i<n;i++){
 let id=41000+seed*100+i,side=i%2?-1:1,u=x+side*(16+floor(i/10)*15+R(id,26)*4),v=y+(floor(i/2)%5-2)*15+R(id,19)*3;
 if(Kot.roads.some(([a,b,l])=>C.distance(u,v,a,b)<8+l/2))continue;
 const p={x:u,y:v,w:6+R(id,4)*3,d:5.4+R(id,6)*2,h:2.3+R(id,9)*.73,style:id%6,id,village:true};
 C.plots.push(p);
 const k=floor(u/68)*256+floor(v/68);
 if(!C.groups.has(k))C.groups.set(k,{x:floor(u/68)*68+34,y:floor(v/68)*68+34,plots:[]});
 C.groups.get(k).plots.push(p)
 }}
 village('East well hamlet',2400,950,20,1);
 village('South grain hamlet',750,-1015,18,2);
 village('North orchard hamlet',1300,1840,14,3);
 village('Western potters',-800,449,14,4);
 village('Southwest hamlet',-1250,-755,12,5);
 village('Eastern drovers',2850,-960,12,6);
 path(3,[1300,1800],[1300,1880]);path(3,[-800,400],[-800,485]);path(3,[-1250,-790],[-1250,-715]);path(3,[2850,-995],[2850,-920]);
 site('Grain fields',2400,800,'Ripe grain, green crops and fallow soil share a cart track. Earth banks retain runoff. Plot boundaries and crops are illustrative.');
 site('Threshing yard',2375,891,'Cut sheaves dry beside the packed-earth floor before grain is separated from straw.');
 site('West pasture',-133,534,'The steeper ground is left open for livestock. Herds graze here during daylight.');
 site('Gate market',116,749,'Traders display crops, clay jars and sacks on the Ranjit approach. This open-air market is a reconstruction.');
 site('Roadside shrine',1341,1890,'A small illustrative shrine and grove on the northern track.');
 site('Pack train',754,-670,'Travellers carry goods between the southern farms and Sohan Gate. The route is hypothetical.');
 for(let [x,y] of centres.slice(1))site('Cultivated ground',x,y,'A possible farm on gentle ground. Field edges, crop stages and irrigation are illustrative.');
 C.views.push(['Farms from above',2410,415,250,-.04,-.51],['Grain fields',2400,778,0,-.27,-.12],['Village well',2400,934,0,.42,-.043],['Threshing yard',2384,880,0,-.61,-.095],['West pasture',-146,513,0,.49,-.095],['Gate market',91,749,0,1.53,.017],['Potters outside the walls',-800,405,0,-.27,-.046],['Orchard and shrine',1325,1876,0,.8,.032],['South caravan road',768,-702,0,-.458,-.045],['Northern farmland',1300,1625,0,0,-.05],['Fields below the fort',350,-381,156,.27,-.395]);
 const pasture=[[-134,534],[1936,-831],[2333,906],[-743,485],[1362,1830]];
 const occupied=(x,y)=>farms.some(f=>abs(f.x-x)<41&&abs(f.y-y)<31)||hamlets.some(([,a,b])=>abs(x-a)<53&&abs(y-b)<55)||pasture.some(([a,b])=>hypot(a-x,b-y)<29)||hypot(x-116,y-749)<42||hypot(x-2375,y-891)<26;
 const herd=(animal,X,Y,t)=>{
 for(let [n,[x,y]] of pasture.entries()){
 if(hypot(X-x,Y-y)>141)continue;
 for(let i=0;i<13;i++){
 let a=i*2.4+t*.053,r=3+Math.sqrt(i)*3.7;
 animal(x+r*cos(a),y+r*sin(a),i+n*13,-a,i%3===0||n===2?1:0)
 }}
 for(let i=0;i<6;i++){
 let y=-750+(t*1.15+220-i*4)%220;
 animal(660+(-480-y)*240/490,y,20+i,-.455,i%2?2:1)
 }
 };
 const oldMap=Kot.map;
 Kot.map=(g,p,s,z,e,player)=>{
 g.save();
 for(let f of farms){
 const first=p(f.pts[0]);if(first[0]<-80*s||first[0]>g.canvas.width+80*s||first[1]<-65*s||first[1]>g.canvas.height+65*s)continue;
 g.fillStyle=['#d2a645','#8e9c46','#b98752','#b0a14f','#788545'][f.crop];g.beginPath();g.moveTo(...first);
 for(let a of f.pts.slice(1))g.lineTo(...p(a));g.closePath();g.fill()
 }
 if(s<.26)for(let house of C.plots)if(house.village){g.fillStyle='#84472d';g.fillRect(...p([house.x,house.y]),Math.max(1,s*7),Math.max(1,s*6))}
 g.restore();oldMap(g,p,s,z,e,player);
 if(g.canvas.width<250)return;
 g.save();g.font='600 12px system-ui';g.lineWidth=3;g.strokeStyle='#f8e7c8';g.fillStyle='#453322';
 let used=[];
 for(let [name,x,y] of [['Grain fields',2400,770],...hamlets,['Pasture',-134,534],['Gate market',116,749]]){
 let [a,b]=p([x,y]);if(a<0||b<0||a>g.canvas.width||b>g.canvas.height)continue;
 const w=g.measureText(name).width,h=g.canvas.height;
 let left=a+7+w>g.canvas.width-5?a-w-8:a+7;
 let top=[3,-13,19,-29,35].map(d=>b+d).find(v=>v>=14&&v<h-5&&!used.some(([u,q,r])=>abs(v-q)<15&&left<u+r+6&&left+w>u-6)&&(!player||abs(p(player)[1]-v)>15||p(player)[0]<left-7||p(player)[0]>left+w+7));
 if(top===undefined)continue;
 used.push([left,top,w]);g.strokeText(name,left,top);g.fillText(name,left,top)
 }
 g.restore()
 };
 function build(api,H){
 const {drum,box,face,chunk}=api;
 const straw=0xd3a04a,red=0xac522b,wood=0x683d25,cream=0xe1bc81,stone=0x947560;
 const tree=(x,y,id)=>C.tree15(api,H,x,y,2.7+R(id,72)*1.6,id);
 function beam(a,b,r,c,k=6){
 let dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1,u=dy*r/l,v=-dx*r/l;
 let pt=(p,i,j)=>[p[0]+i*u,p[1]+i*v,p[2]+j*r];
 face(pt(a,-1,1),pt(b,-1,1),pt(b,1,1),pt(a,1,1),c,k);
 for(let i of [-1,1])face(pt(a,i,-1),pt(a,i,1),pt(b,i,1),pt(b,i,-1),c,k)
 }
 const pile=(x,y,r)=>{
 let z=H(x,y);drum(x,y,z-.31,r*.89,r*1.08,straw,7,10,r);drum(x,y,z+r*1.08-.31,r,r*.91,0xe5b75c,7,10,.12);
 drum(x,y,z+r*.36,r*.98,.062,wood,6,10);C.block(x,y,r*1.6,r*1.6)
 };
 function jar(x,y,z,r,c=red){
 drum(x,y,z,.58*r,1.1*r,c,5,7,r);drum(x,y,z+1.1*r,r,.85*r,c,5,7,r*.46);drum(x,y,z+1.95*r,r*.51,.067,c,5,7);drum(x,y,z+1.95*r+.069,r*.37,.015,0x41261a)
 }
 function well(x,y){
 let z=H(x,y);
 drum(x,y,z-.57,1.83,1.53,stone,1,18,1.74);
 drum(x,y,z+.96,1.83,.17,cream,1,18);
 drum(x,y,z+1.136,1.47,.016,0x2d2924,0,18);
 drum(x,y,z+1.16,1.26,.012,0x235354,2,18);
 C.block(x,y,3.35,3.35);
 for(let i of [-1,1])box(x+i*1.59,y,z+.94,.18,.2,2.42,wood,6);
 box(x,y,z+3.25,3.94,.24,.22,wood,6);box(x,y,z+1.18,.038,.038,2.14,cream);
 drum(x,y,z+1.25,.18,.41,wood,6,8,.27);
 for(let i=0;i<3;i++)jar(x-1.7+i*.63,y-2,H(x-1.7+i*.63,y-2),.29);
 C.stations.push([x-2.66,y-.63,'Water carrier',5,18])
 }
 function channel(x,y,len){
 for(let j=0;j<len;j+=2){
 let a=y+j,b=y+j+2;
 let pt=(u,v,z)=>[x+u,v,H(x+u,v)+z];
 for(let i of [-1,1])face(pt(i*.26,a,.085),pt(i*.26,b,.085),pt(i*.56,b,.23),pt(i*.56,a,.23),0x875934,3);
 face(pt(-.26,a,.092),pt(-.26,b,.092),pt(.26,b,.092),pt(.26,a,.092),0x537165,2)
 }}
 for(let f of farms){
 let {x,y,w,d,corner,crop,id}=f;
 let n=ceil(w/7),m=ceil(d/7),t=([a,b],h)=>[a,b,H(a,b)+h];
 chunk(x,y,53,3900,()=>{
 let pt=(i,j)=>t(corner(i/n,j/m),.12);
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){
 let q=[pt(i,j),pt(i+1,j),pt(i+1,j+1),pt(i,j+1)];
 face(...q,greens[crop],15,.94+R(id,36)*.105)
 }
 for(let a of [0,1]){
 for(let i=0;i<n;i++)beam(pt(i,a*m),pt(i+1,a*m),.144,0xa17442,3);
 for(let j=0;j<m;j++)beam(pt(n*a,j),pt(n*a,j+1),.144,0xa17442,3)
 }
 });
 chunk(x,y,53,218,()=>{
 for(let j=0;j<4;j++){
 let [a,b]=corner(.22+j*.15,.032);
 if(crop===2)pile(a,b,.71+R(id,j)*.43);
 else if(j%2===0)C.stations.push([a,b,'Farmer',5,18])
 }
 if(crop!==2&&id%3===1){
 let [a,b]=corner(.17,.19),z=H(a,b);
 box(a,b,z,.092,.09,2.01,wood,6);box(a,b,z+1.55,1.56,.085,.084,wood,6);
 face([a-.68,b,z+1.56],[a+.68,b,z+1.56],[a+.36,b,z+.77],[a-.31,b,z+.81],red,14);
 drum(a,b,z+1.86,.24,.26,straw,7,7,.13)
 }
 })
 }
 for(let [idx,[x,y]] of centres.entries()){
 chunk(x,y,125,1500,()=>{
 for(let k of [-1,1]){let u=x+k*8,v=y+72*k;tree(u,v,idx*2+k+71)}
 for(let i=0;i<3;i++)pile(x+11+i*3,y+71,1.26+R(idx,i)*.54);
 if(idx%3===0)channel(x+3.24,y-64,128)
 })
 }
 for(let [i,[name,x,y]] of hamlets.entries()){
 chunk(x,y,63,1800,()=>{
 well(x+7,y);
 for(let k of [-1,1]){tree(x-8,y+k*11,316+i*2+k);tree(x+24,y+k*38,205+i*2+k)}
 for(let j=0;j<4;j++)pile(x-9,y-31+j*3,1.23);
 C.stations.push([x-6,y-4,'Resident',5,20])
 })
 }
 for(let [i,[x,y]] of pasture.entries())chunk(x,y,40,950,()=>{
 for(let j=-4;j<=4;j++){
 let a=x+j*4,b=y+17,z=H(a,b);box(a,b,z-.19,.14,.15,1.51,wood,6);
 if(j<4)for(let h of [.48,1.04])beam([a,b,z+h],[a+4,b,H(a+4,b)+h],.061,wood)
 }
 C.block(x,y+17,32,.15);
 for(let j of [-1,1])tree(x+j*19,y+15,95+i*2+j);
 C.stations.push([x-13,y-2,'Herdsman',5,19])
 });
 chunk(2375,891,35,1700,()=>{
 const x=2375,y=891;
 for(let i=0;i<24;i++){
 let pt=(j,r)=>[x+cos(j*Math.PI/12)*r,y+sin(j*Math.PI/12)*r];
 let p=(j,r)=>{let [a,b]=pt(j,r);return [a,b,H(a,b)+.11]};
 face(p(i,0),p(i,9),p(i+1,9),p(i,0),0xc99652,3);
 if(i<10){let [a,b]=pt(i,10);pile(a,b,1.1+R(i,2)*.66)}
 }
 for(let j=0;j<14;j++){
 let a=x+4*cos(j*1.76),b=y+4*sin(j*1.76),z=H(a,b);
 drum(a,b,z+.09,.33,.72,straw,7,6,.21);drum(a,b,z+.49,.3,.059,wood,6,6,.3);
 drum(a,b,z+.81,.21,.23,0xe5bd59,7,6,.35)
 }
 for(let j of [-1,1])C.stations.push([x+2*j,y,'Farmer',6,18]);
 tree(2361,882,80);tree(2363,889,81)
 });
 chunk(116,749,45,1700,()=>{
 for(let k of [-1,1])for(let i=0;i<6;i++){
 let x=102+i*6.7,y=749+k*(7.3+R(i,k)),z=H(x,y),col=[0xb73f20,0x2f6761,0xe8ad42,0xb0643b][(i+k+1)%4];
 for(let a of [-1,1])for(let b of [-1,1])box(x+2.36*a,y+1.75*b,z-.62,.12,.12,3.41+k*b*.28,wood,6);
 for(let j=0;j<6;j++){
 let a=x-2.65+j*.89,b=a+.89;
 face([a,y-2.26*k,z+2.5],[b,y-2.26*k,z+2.5],[b,y+2.2*k,z+3.12],[a,y+2.2*k,z+3.12],j%2?col:cream,14)
 }
 box(x,y-k,z-.45,4.84,1.22,1.19,wood,6);C.block(x,y-k,4.84,1.22);
 for(let n=-2;n<3;n++){
 if(i%3===0)jar(x+n*.83,y-k,z+.74,.33);
 else {drum(x+n*.83,y-k,z+.74,.29,.37,0xaa7242,7,7,.416);drum(x+n*.83,y-k,z+1.112,.408,.25,[0x718336,0xe5a531,0xb95526][(n+i+3)%3],9,8,.025)}
 }
 C.stations.push([x,y+.36*k,'Grain seller',6,18])
 }
 });
 chunk(-816,421,28,1550,()=>{
 for(let x of [-814,-825]){
 let z=H(x,421);
 drum(x,421,z-.52,2.27,3.31,red,1,12,1.51);drum(x,421,z+2.8,1.32,.05,0x312117);C.block(x,421,4.15,4.15);
 for(let i=0;i<15;i++){let a=x-2+i%5,b=416-floor(i/5);jar(a,b,H(a,b),.22+.21*R(i,x))}
 C.stations.push([x+3,420,'Potter',6,18])
 }
 });
 chunk(1341,1890,65,1550,()=>{
 let x=1341,y=1890,z=H(x,y);
 if(C.temple18)C.temple18.room(api,x,z,cream);
 else{
 box(x,y,z-.74,7,7,1.25,stone,1);C.block(x,y,7,7);
 box(x,y,z+.51,4.7,4.7,3.5,cream,5);box(x,y-2.37,z+.51,1.57,.14,2.45,wood,6);
 }
 for(let i=0;i<11;i++)box(x,y,z+4+.39*i,5.7-i*.42,5.7-i*.42,.42,i%2?red:cream,11);
 drum(x,y,z+8.29,.7,1.1,straw,7,9,.058);
 for(let i=0;i<4;i++)for(let j=0;j<5;j++)tree(1354+i*8,1870+j*9,502+i*5+j)
 });
 // Scattered scrub beyond the older inner scenery, grouped for distance culling.
 for(let i=0;i<16;i++)for(let j=0;j<16;j++){
 let x=-1700+i*307,y=-1820+j*307;
 if(hypot(x-620,y-450)>2900)continue;
 chunk(x,y,225,1280,()=>{
 for(let q=0;q<39;q++){
 let id=10000+i*2000+j*60+q,a=x+(R(id,71)-.5)*300,b=y+(R(id,72)-.5)*300;
 if(a>-1000&&a<2200&&b>-950&&b<2050||occupied(a,b)||Kot.roads.some(([u,v])=>C.distance(a,b,u,v)<6))continue;
 let z=H(a,b),r=1.47+R(id,84)*2.71;
 drum(a,b,z-.32,.22,r+.53,wood,6,4,.094);
 drum(a,b,z+r*.74,r*.9,r*1.02,id%2?0x617239:0x747a3e,13,5,.36)
 }})
 }
 }
 function crops({face},H,x,y,level){
 const r=[18,28,38][level];
 for(let f of farms){
 if(abs(f.x-x)>r+40||abs(f.y-y)>r+27||f.crop===2)continue;
 let {w,d,corner,id,crop}=f,rows=ceil(w/[1.14,.78,.57][level]),segs=ceil(d/1.48);
 for(let i=1;i<rows;i++){
 let u=i/rows;
 for(let j=0;j<segs;j++){
 let [a,b]=corner(u,j/segs);
 if((a-x)**2+(b-y)**2>r*r)continue;
 let [c,e]=corner(u,(j+1)/segs),h=(crop===1||crop===4?.72:1.04)*(.78+.27*R(i+j*178,id));
 let jitter=.12*(R(i,j)-.5);a+=jitter;c+=jitter;
 let z=H(a,b)+.085,v=H(c,e)+.085,col=greens[crop];
 face([a,b,z],[c,e,v],[c+.08,e,v+h],[a+.08,b,z+h],col,16,.84+.21*R(i,j));
 if((a-x)**2+(b-y)**2<.53*r*r){
 face([a-.44,b,z],[a+.44,b+.26,z],[a+.37,b+.32,z+h],[a-.51,b+.06,z+h],col,16)
 }
 }}
 }
 }
 C.country={build,crops,occupied,herd,farms,hamlets,centres};
})();
