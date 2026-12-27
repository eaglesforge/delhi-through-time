'use strict';
const Kot=(()=>{
const eras=[[-5000,'5000 BCE','Prehistoric Delhi','Yamuna channels and hypothetical seasonal camps.'],[1100,'1100 CE','Tomara Delhi','Lal Kot on the ridge · reconstructed enclosure and approaches.']];
// metres east and north of UTM 43N 713000,3157000. Clockwise, interior on right.
const ring=[[218,700],[218,798],[299,903],[362,886],[450,945],[538,952],[605,915],[713,949],[800,897],[917,878],[970,736],[1128,675],[1086,568],[1161,485],[1118,401],[1189,300],[1151,215],[1091,175],[1011,33],[906,-22],[799,7],[724,-7],[637,45],[517,80],[403,80],[322,122],[229,113],[146,199],[184,260],[110,300],[110,400],[148,441],[193,538],[137,611]],edges=ring.map(([x,y],i)=>{
 let [a,b]=ring[(i+1)%ring.length],l=Math.hypot(a-x,b-y),u=(a-x)/l,v=(b-y)/l;
 return {x,y,i,l,u,v,at:(s,t=0)=>[x+u*s+v*t,y+v*s-u*t],local:(a,b)=>[(a-x)*u+(b-y)*v,(a-x)*v-(b-y)*u],grade:[31,32,23,18].includes(i)?0:[0,1,22,24,33,30].includes(i)?1:2}
}),gates=[0,23,29].map((i,j)=>Object.assign(edges[i],{name:['Ranjit','Sohan','Bhind'][j],open:true,gap:[3.6,3,2.65][j]}));
const towers=edges.map(e=>({e,s:0,r:6+e.i%4}));for(let e of gates)for(let k of [-1,1])towers.push({e,s:e.l/2+k*(e.gap+7.7),r:7});
const zones=[['Royal court',644,614,72],['Sacred precinct',868,248,63],['Iron pillar?',939,246,18],['Yogmaya',539,382,24],['Garrison',349,693,45],['West houses',264,468,60],['Merchants',469,555,41],['Bazaar',635,480,38],['Artisans',354,212,52],['Granaries',566,197,37],['Livestock',208,308,28],['Stables',332,798,36],['Assembly',736,410,37],['Gardens',777,659,61],['Commons',747,807,62],['East houses',969,531,78],['South houses',733,164,60],['Anang Tal',480,355,25]];
const roads=[],path=(width,...p)=>p.slice(1).forEach((b,i)=>roads.push([p[i],b,width]));
let A=[610,420],B=[410,420],C=[610,300],D=[410,300],F=[610,740];
path(7,[-670,610],[-240,660],[18,749],[218,749],[257,749],[280,729],[410,740],F,[610,540],A,C,[460,300],[460,80],[460,15],[523,-120],[660,-480],[900,-970]);
path(6,[-520,258],[-160,392],[60,350],[110,350],[154,350],[179,375],[310,420],B,A,[820,420],[870,359],[868,248]);
path(4,B,[410,540],[410,740]);path(4,B,D,[460,300]);path(3,[460,300],[480,300],[480,328]);path(3,[539,420],[539,382]);path(4,[610,540],[644,614]);path(4,C,[820,300],[868,248],[939,246]);
path(4,[523,-120],[990,-280],[1500,-400],[1850,-850]);path(4,[990,-280],[1400,95],[1440,700],[1860,1060]);
for(let x of [224,294,358,720,820,914,1004])path(2.7,[x,420],[x+7,540],[x-6,650]);
for(let y of [540,650])path(3,[224+(y===540?7:-6),y],[410,y],[610,y],[1004+(y===540?7:-6),y]);
path(3,D,[340,300],[340,180],[460,180],[610,180],[820,180],[820,300]);
const fields=[[-160,525],[-67,254],[300,-95],[658,-96],[858,-176],[1210,710],[1340,550],[225,1050]];
function map(c,p,scale,zonesOn,evidence,player){
 c.save();c.lineJoin='round';c.lineCap='round';let line=(a,b,col,w)=>{c.strokeStyle=col;c.lineWidth=w;c.beginPath();c.moveTo(...p(a));c.lineTo(...p(b));c.stroke()},dot=(a,r,col)=>{c.fillStyle=col;c.beginPath();c.arc(...p(a),r,0,7);c.fill()},label=(a,n)=>{let [x,y]=p(a);c.font='bold 12px system-ui';c.strokeStyle='#fff3cf';c.lineWidth=3;c.strokeText(n,x+5,y-6);c.fillStyle='#492a21';c.fillText(n,x+5,y-6)};
 if(zonesOn)for(let [n,x,y,r] of zones){dot([x,y],r*scale,'#b8755244');if(scale>.32)label([x,y],n)}
 for(let [a,b,w] of roads)line(a,b,'#a46d3b',Math.max(.65,w*scale));
 for(let e of edges)line(e.at(0),e.at(e.l),evidence?['#006550','#ae5510','#855899'][e.grade]:'#55322a',Math.max(2,7*scale));
 for(let {e,s,r} of towers)dot(e.at(s),Math.max(1.4,r*scale),'#482f29');
 for(let e of gates){let a=e.at(e.l/2);dot(a,4,'#ffe598');if(scale>.16)label(a,e.name)}
 let a=p([455,380]);c.fillStyle='#167f94';c.fillRect(...a,50*scale,50*scale);if(scale>.16&&!zonesOn)label([480,355],'Anang Tal');
 if(player){let [x,y,d]=player;c.translate(...p([x,y]));c.rotate(d);c.fillStyle='#e7441d';c.strokeStyle='white';c.lineWidth=1.7;c.beginPath();c.moveTo(0,-10);c.lineTo(6,7);c.lineTo(0,4);c.lineTo(-6,7);c.closePath();c.fill();c.stroke()}c.restore()
}
return {eras,ring,edges,gates,towers,zones,roads,fields,map}
})();
