'use strict';
// UTM 43N local metres, same origin as plan7. These are reconstruction scenarios.
const City10=(()=>{
 const rich=location.pathname.endsWith('walk15.html')||new URLSearchParams(location.search).get('build')==='15';
 const {ring,edges,roads,zones,fields}=Kot;
 const sites=[
 ['Royal court',644,614,45,35,'Two open courts, a pillared hall and service rooms. Layout inferred from comparative plans.'],
 ['Vishnu precinct',868,248,38,25,'A proposed Nagara sanctuary. The pillar location remains disputed.'],
 ['Yogmaya shrine',539,382,14,14,'A small reconstructed shrine, not the modern structure.'],
 ['Jain shrine',469,555,19,18,'An illustrative merchant shrine based on slightly later evidence.'],
 ['Cloth bazaar',610,480,19,55,'Dyers, weavers, grain sellers and potters along the north road.'],
 ['Artisan yards',354,212,27,26,'Open kilns and pottery yards near the southern route.'],
 ['Garrison',349,693,33,26,'Barrack courts near the western approach.'],
 ['Stables',332,798,25,18,'Tethering rails, fodder and an open stable.'],
 ['Granaries',566,197,23,17,'Raised grain stores beside the southern lanes.'],
 ['Anang Tal',480,355,34,34,'A 50 m stepped reservoir. The waterline and surrounding steps are modelled.'],
 ['Assembly ground',736,410,27,29,'An open meeting place on the east road.'],
 ['Orchard',777,659,38,43,'A sheltered fruit grove and garden paths.'],
 ['Stock pen',208,308,19,19,'A small stock enclosure near Bhind Gate.']
 ];
 const views=[
 ['Royal audience hall',641,585,0,.108,.235],['Vishnu sanctuary',903,235,0,-1.29,.293],['Iron Pillar',896,240,0,-1.072,.212],
 ['Yogmaya courtyard',552,376,0,-1.25,.29],['Jain shrine',486,547,0,-1.19,.306],
 ['Cloth bazaar',610,442,0,-.045,.042],['Potters’ lane',354,201,0,0,-.04],['Garrison',349,681,0,0,.045],
 ['Horse stables',332,789,0,0,-.02],['Grain stores',566,186,0,0,.01],['Garden walk',777,635,0,0,-.06],
 ['Farm village',-234,466,0,0,0],['Southern neighbourhood',613,180,0,1.571,.012],['Market from above',583,339,94,.21,-.52],
 ['Palace from above',644,507,69,0,-.56],['Eastern village',1325,729,0,0,.01],['Assembly pavilion',736,410,0,0,.04]
 ];
 const hash=(i,j)=>{let n=Math.imul(i+789,374761393)+Math.imul(j+123,668265263);n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296};
 const clip=(x,a,b)=>Math.max(a,Math.min(b,x));
 const distance=(x,y,[a,b],[c,d])=>{let u=c-a,v=d-b,t=clip(((x-a)*u+(y-b)*v)/(u*u+v*v||1),0,1);return Math.hypot(x-a-u*t,y-b-v*t)};
 const inside=(x,y)=>edges.reduce((odd,e)=>{let [a,b]=e.at(e.l);return (e.y>y)!=(b>y)&&x<(a-e.x)*(y-e.y)/(b-e.y)+e.x?!odd:odd},false);
 // Connect the redesigned courts to the old spine without bisecting them.
 const paths=(w,...p)=>p.slice(1).forEach((b,i)=>roads.push([p[i],b,w]));
 for(let r of roads){
 if(r[1][0]===644&&r[1][1]===614)r[1]=[644,578];
 if(r[0][0]===610&&r[0][1]===540&&r[1][1]===650){r[1]=[580,569];paths(3,[580,569],[580,658],[610,650])}
 if(r[1][0]===868&&r[1][1]===248)r[1]=[908,248];
 if(r[0][0]===868&&r[0][1]===248)r[0]=[908,248];
 }
 paths(3,[410,540],[452,522],[495,522],[495,555],[487,555]);
 paths(3,[410,740],[349,740],[349,712]);paths(3,[332,740],[332,780]);
 paths(3,[340,180],[354,185],[354,212]);paths(3,[566,180],[566,197]);
 paths(3,[539,382],[558,382],[558,420]);paths(3,[290,420],[290,261],[340,261]);
 paths(3,[-240,660],[-234,466],[-160,392]);paths(3,[1440,700],[1325,729],[1325,815]);
 paths(3,[410,740],[510,820],[695,820],[814,767],[814,650]);
 paths(3,[410,540],[410,650]);paths(3,[820,300],[977,300],[1004,420]);
 paths(2.6,[610,740],[720,740],[720,650]);paths(3,[850,420],[930,420],[1040,420]);
 paths(2.4,[610,300],[610,180]);paths(3,[410,300],[410,180]);
 const plots=[],groups=new Map(),blocks=new Map(),stations=[],trips=[],terraces=[];
 if(rich){
 // A winding bazaar lane, three connected household courtyards and a guest house.
 sites.push(['Courtyard quarter',501,688,49,31,'A speculative residential lane. Walk through the painted doorframes to visit the loom, kitchen and sleeping courtyard.']);
 sites.push(['Caravan court',258,554,29,24,'An illustrative rest stop for travellers and pack animals.']);
 paths(3,[410,650],[448,671],[467,679],[488,677],[513,684],[544,681],[560,667],[580,658]);
 paths(3,[224,540],[254,523],[279,524],[294,540]);
 paths(3,[354,212],[387,223],[410,230]);
 paths(3,[720,740],[760,762],[814,767]);
 paths(2.4,[820,300],[850,323],[925,327],[977,300]);
 views.push(['Courtyard lane',469,679,0,1.53,.006],['Weaver’s house',487,683,0,0,.035],['Inside the kitchen',518,694,0,.08,-.16],['Caravan court',258,539,0,0,.06],['Goat enclosure',208,297,0,0,-.1],['Palace interior',644,603,0,0,.02],['Market at dusk',610,453,0,.06,.014]);
 }
 function group(x,y){let a=Math.floor(x/68),b=Math.floor(y/68),k=a*256+b;if(!groups.has(k))groups.set(k,{x:a*68+34,y:b*68+34,plots:[]});return groups.get(k)}
 function plot(x,y,id,village){
 let w=6.3+hash(id,7)*3.8,d=5.8+hash(id,13)*3.7;
 if(rich&&!village){
 if(plots.some(p=>Math.abs(p.x-x)<(p.w+w)*.5+1.6&&Math.abs(p.y-y)<(p.d+d)*.5+2.1))return;
 }
 if(!village&&(!inside(x,y)||edges.some(e=>distance(x,y,e.at(0),e.at(e.l))<34)||Kot.gates.some(e=>Math.hypot(...e.at(e.l/2).map((v,i)=>v-[x,y][i]))<66)))return;
 if(sites.some(([,a,b,u,v])=>Math.abs(a-x)<u+10&&Math.abs(b-y)<v+10))return;
 if(roads.some(([a,b,l])=>distance(x,y,a,b)<7.5+l*.5))return;
 let p={x,y,w,d,id,h:(village?2.65:2.9)+hash(id,2)*.95,style:Math.floor(hash(id,3)*6),village};
 plots.push(p);group(x,y).plots.push(p)
 }
 let potential=[];
 for(let i=0;i<76;i++)for(let j=0;j<62;j++){
 let id=i*93+j,x=104+i*14.1+Math.sin(j*.52)*2+hash(id,6)*2,y=25+j*14.5+Math.sin(i*.36)*2+hash(id,4)*2;
 let weight=(Math.sin(x*.033)+Math.cos(y*.041))*.16+hash(id,5)+((x>880||y>760)?.28:0);
 if(rich){x+=Math.sin(y*.036)*5.8+Math.sin(x*.051)*3+5*(hash(id,27)-.5);y+=6*Math.cos(x*.026)+5*(hash(id,85)-.5);weight+=.27*Math.cos(.059*x+.025*y)+.19*Math.sin(.064*y)}
 potential.push([weight,x,y,id])
 }
 for(let [,x,y,id] of potential.sort((a,b)=>a[0]-b[0])){if(plots.length>=1069)break;plot(x,y,id,false)}
 if(rich)for(let i=0;i<18000&&plots.length<1069;i++)plot(125+hash(i,181)*960,45+hash(i,191)*820,i+15000,false);
 const households=plots.length;
 for(let [cx,cy] of [[-234,525],[1325,778]])for(let i=-3;i<=3;i++)for(let j=-2;j<=2;j++)if(i&&j!==0)plot(cx+i*15,cy+j*16,9000+plots.length,true);
 function block(x,y,w,d,kind='solid'){
 let r=[x,y,w/2+.28,d/2+.28,kind];for(let i=Math.floor((x-w/2-1)/16);i<=Math.floor((x+w/2+1)/16);i++)for(let j=Math.floor((y-d/2-1)/16);j<=Math.floor((y+d/2+1)/16);j++){let k=i*512+j;if(!blocks.has(k))blocks.set(k,[]);blocks.get(k).push(r)}
 }
 function blocked(x,y){let list=blocks.get(Math.floor(x/16)*512+Math.floor(y/16));return list&&list.some(([a,b,u,v,k])=>Math.abs(a-x)<u&&Math.abs(b-y)<v&&(k!=='pillar'||City10.pillar))}
 function grade(x,y,z){
 if(x<(rich?200:310)||x>923||y<164||y>840)return z;
 for(let j=0;j<terraces.length;j++){let a=terraces[j][0],b=terraces[j][1],w=terraces[j][2],d=terraces[j][3],h=terraces[j][4];let t=Math.max(Math.abs(x-a)-w,Math.abs(y-b)-d,0);if(t<9)return z+(h-z)*(1-t/9)}
 return z
 }
 function foundation(raw){
 terraces.length=0;
 for(let i of [0,1,2,3,5,6,7,8,10,12]){
 let [,x,y,w,d]=sites[i];terraces.push([x,y,w,d,raw(x,y)])
 }
 if(rich)for(let [,x,y,w,d] of sites.slice(13,15))terraces.push([x,y,w,d,raw(x,y)])
 }
 function route(who,speed,begin,end,...points){
 let lengths=[0];for(let i=1;i<points.length;i++)lengths.push(lengths.at(-1)+Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]));
 trips.push({who,speed,begin,end,points,lengths,total:lengths.at(-1)})
 }
 route('Porter',1.12,6,18,[460,113],[460,180],[460,300],[610,300],[610,420],[610,530]);
 route('Water carrier',.98,5,19,[480,326],[480,300],[410,300],[410,420],[410,540]);
 route('Trader',1.24,7,18,[310,420],[410,420],[610,420],[610,532]);
 route('Visitor',1.02,6,20,[610,420],[820,420],[870,359],[908,248],[894,248]);
 route('Scribe',1.16,7,17,[610,476],[610,540],[644,578],[644,597]);
 route('Herdsman',1.12,5,18,[332,782],[332,740],[410,740],[520,740]);
 route('Resident',1,5,21,[460,180],[610,180],[820,180],[820,300],[610,300]);
 route('Guard',1.36,0,24,[244,749],[257,749],[280,729],[410,740],[410,540]);
 route('Trader',1.2,6,20,[154,350],[179,375],[310,420],[410,420],[610,420]);
 route('Potter',1.01,6,17,[354,201],[354,185],[340,180],[340,300],[410,300],[460,300]);
 route('Farmer',.95,5,18,[-234,468],[-234,525],[-240,660],[18,749],[161,749]);
 route('Resident',1.2,5,21,[610,420],[610,540],[495,540],[410,540],[410,650]);
 route('Resident',1,6,21,[720,420],[720,540],[820,540],[820,420],[720,420]);
 route('Merchant',1.23,7,18,[610,430],[610,527]);
 const oldMap=Kot.map;
 Kot.map=(c,p,s,z,e,player)=>{
 if(s>.145){c.fillStyle='#89533070';for(let {x,y,w,d} of plots)c.fillRect(...p([x-w/2,y+d/2]),w*s,d*s);
 c.fillStyle='#a0442855';for(let [,x,y,w,d] of sites.slice(0,9))c.fillRect(...p([x-w,y+d]),w*2*s,d*2*s)}
 oldMap(c,p,s,z,e,player)
 };
 zones[2]=['Iron pillar?',886,248,4];zones[0][0]='Royal court';zones[1][0]='Vishnu precinct';
 return {views,hash,groups,blocks,block,blocked,foundation,grade,terraces,stations,sites,trips,plots,households,pillar:true,life:true,shadows:true,inside,distance,step:()=>0};
})();
