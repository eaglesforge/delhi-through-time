'use strict';
(()=>{
const C=City10,{abs,sin,cos,PI,max,min,hypot}=Math;
const gold=0xe9a741,amber=0xff781c,ivory=0xf6d499,brass=0xab6323,stone=0x8f5140,wood=0x642e1a,black=0x402521;
const places=[
 ['Vishnu',868,248,1,0x24435b,0xb94220],
 ['Yogmaya',539,382,.45,0x8f2029,0xe89b35],
 ['Jain',469,555,.58,0x367369,0x9c4634],
 ['Roadside',1341,1890,0,0x773829,0xb45d31]
].map(([name,site,y,k,hue,trim],i)=>{
 const x=site-8*k,r=k?4.5*k:2.35,gap=k===1?1.47:1.029;
 const pt=(u,v)=>k?[x+u,y+v]:[x+v,y-u];
 const local=(a,b)=>k?[a-x,b-y]:[y-b,a-x];
 const facing=k?-PI/2:0;
 return {name,site,x,y,k,hue,trim,i,r,gap,pt,local,facing,open:1,target:true,exit:false,z:0,seen:false}
});
const isDay=()=>hour>=6&&hour<18;
for(let t of places){
 const q=C.sites.find(s=>s[1]===t.site&&s[2]===t.y);
 if(q)q[5]+=' The interior, decoration and 06:00–18:00 visiting hours are illustrative.';
 const start=t.pt(t.r+(t.k===1?4.15:2.68),0);
 C.views.push([t.name+' temple door',...start,0,t.facing,-.043]);
}
C.views.push(['Ranjit Gate at night',200,749,0,PI/2,.115],['Rampart torches',218,709,-1,-.086,.112]);
const inside=(x,y,r=0)=>places.find(t=>abs(x-t.x)<t.r+r&&abs(y-t.y)<t.r+r);
function covered(x,y){
 if(inside(x,y,.18))return true;
 return places.some(q=>q.k&&abs(x-q.site-3*q.k)<4.8*q.k&&abs(y-q.y)<4.8*q.k)
}
function step(x,y){
 const t=inside(x,y,.3);if(!t)return 0;
 return t.k?.129:.136
}
function room({box,face,drum},site,base,col){
 const t=places.find(q=>q.site===site);
 const {k,r,gap:g,pt,i,hue,trim}=t;
 const z=t.z=base+.127,cap=(k?max(3.66,4.6*k):3.99)-.127;
 const span=k===1?3.35:2.68;
 const P=(u,v,h)=>[...pt(u,v),z+h];
 function B(u,v,h,w,d,l,c,mat=5,solid=false){
 let [x,y]=pt(u,v);box(x,y,z+h,k?w:d,k?d:w,l,c,mat);if(solid)C.block(x,y,k?w:d,k?d:w)
 }
 function D(u,v,h,a,b,c,n=12,top=a,mat=0){drum(...P(u,v,h),a,b,c,mat,n,top)}
 function medallion(u,h,rad,n,colour){
 const ring=(a,l,du=0)=>P(u+du,l*cos(a),h+l*sin(a));
 const centre=P(u,0,h);
 for(let j=0;j<n;j++){
 let a=2*PI*j/n,b=2*PI*(j+1)/n,m=(a+b)/2;
 face(centre,ring(a,rad),ring(b,rad),centre,hue,0);
 face(ring(a,rad*.935,.016),ring(a,rad,.016),ring(b,rad,.016),ring(b,rad*.935,.016),gold,0);
 face(ring(m,rad*.112,.046),ring(a,rad*.53,.053),ring(m,rad*.88,.056),ring(b,rad*.53,.053),j%2?colour:ivory,0);
 face(ring(m,rad*.14,.058),ring(m-.09,rad*.4,.068),ring(m,rad*.73,.068),ring(m+.09,rad*.4,.068),gold,0);
 face(P(u+.074,0,h),ring(a,rad*.18,.078),ring(b,rad*.18,.078),P(u+.074,0,h),amber,0)
 }}
 B(0,0,-.91,r*2+.11,r*2+.11,.91,0x966344,5);
 B(-r+.19,0,-.49,.38,r*2,cap+.53,col,1,true);
 for(let j of [-1,1]){
 B(0,j*(r-.19),-.49,2*r,.38,cap+.54,col,1,true);
 B(r-.2,j*(r+g)/2,-.49,.4,r-g,cap+.53,col,1,true);
 for(let q of [.12,.38,cap-.32]){
 B(0,j*(r-.367),q,2*r-.48,.152,.147,q===.38?gold:trim,11);
 B(0,j*(r+.032),q,2*r+.32,.16,.14,trim,11);
 B(-r+.38,0,q,.14,r*2-.57,.133,trim,11)
 }
 for(let s of [-1,1]){
 let v=j*(g+.146);
 B(r-.17+s*.31,v,0,.25,.288,span+.053,trim,11);
 for(let h of [0,span-.29])B(r-.17+s*.31,v,h,.375,.43,.256,ivory,11);
 B(r-.17+s*.31,v,.26,.293,.11,span-.59,gold,5)
 }
 // Carved niches and textile panels flank the central aisle.
 const n=i===0?3:1;
 for(let a=0;a<n;a++){
 let u=(a-(n-1)/2)*(r*.54);
 B(u,j*(r-.399),.74,1.31,.058,1.92,hue,8);
 for(let l of [-1,1])B(u+l*.7,j*(r-.415),.61,.105,.146,2.17,ivory,11);
 for(let h of [.61,2.69])B(u,j*(r-.417),h,1.52,.155,.119,trim,11)
 }
 if(i===0)for(let a of [-1,1]){
 let u=a*2.21,v=j*2.73;
 B(u,v,0,.74,.74,.245,stone,11,true);
 D(u,v,.24,.35,cap-.64,0xbc7d54,10,.273,11);
 for(let h of [.37,.54,cap-.78,cap-.59])D(u,v,h,.38,.11,gold,10,.33);
 B(u,v,cap-.42,.81,.81,.44,ivory,11)
 }
 }
 B(r-.2,0,span,.4,g*2+.05,cap-span+.09,col,1);
 B(0,0,cap-.074,r*2+.17,r*2+.17,.16,0x81422c,11);
 for(let j=0;j<4;j++)B(0,0,cap-.11-j*.049,r*(1.55-j*.32),r*(1.55-j*.32),.07,j%2?trim:ivory,11);
 for(let j of [-1,1]){
 B(r-.2+j*.31,0,span-.04,.37,2*g+.99,.251,trim,11);
 B(r-.2+j*.33,0,span+.215,.47,2*g+1.21,.122,ivory,5)
 }
 // Torana of flower strands, with a suspended brass bell above head height.
 for(let q=0;q<=30;q++){
 let v=(q/15-1)*g;
 D(r+.25,v,span+.074-.258*abs(sin(q*PI/15)),.081,.11,q%4===1?ivory:q%2?gold:amber,6,.06)
 }
 D(r+.28,0,span-.175,.017,.29,brass,5);
 D(r+.28,0,span-.338,.142,.181,gold,10,.065);
 D(r+.28,0,span-.38,.157,.042,brass);
 D(r+.28,0,span-.444,.04,.066,gold,6);
 // Central stone dais, raised rosette, offerings and paired oil lamps.
 const u=-r+.94,w=i===0?1.53:.89;
 B(u,0,0,1.055,w*2+.37,.236,stone,11,true);
 B(u,0,.235,.91,w*2,.374,trim,11);
 B(u,0,.602,1.012,w*2+.17,.134,ivory,11);
 B(u-.411,0,.74,.17,2*w,2.04,hue,8);
 for(let j of [-1,1]){
 B(u-.263,w*j,.736,.235,.19,2.073,gold,11);
 D(u-.368,j*w,2.82,.135,.215,ivory,8,.019);
 D(u+.14,j*w*.75,.745,.163,.25,brass,9,.22);
 D(u+.14,j*w*.75,.986,.218,.17,amber,9,.038)
 }
 B(u-.35,0,2.71,.39,2*w+.41,.162,trim,11);
 medallion(u-.286,1.806,i===0?.91:.72,[16,8,12,8][i],i===1?0xff9164:gold);
 for(let q=0;q<29;q++){
 let v=(q/14-1)*w*.98;
 D(u-.14,v,2.688-.68*(1-(v/w)**2),.052,.109,q%3?amber:ivory,6)
 }
 for(let q=0;q<9;q++)D(u+.21,(q-4)*.117,.75,.073,.069,q%2?amber:gold,6);
 const start=u+.59,end=r+.043;
 B((start+end)/2,0,.006,end-start,1.57,.021,hue,8);
 for(let j of [-1,1]){
 B((start+end)/2,j*.696,.029,end-start,.061,.014,gold);
 let a=u+.86,b=j*(i===0?1.59:.98);
 D(a,b,.028,.226,.128,brass);D(a,b,.157,.111,.63,gold,8,.05);
 D(a,b,.787,.105,.167,brass,12,.246);
 D(a,b,.954,.26,.036,gold);
 C.block(...pt(a,b),.37,.37);
 C.fire18.light(...P(a,b,.992),.29,true);
 }
 if(i===0)for(let j of [-1,1])for(let q=0;q<4;q++){
 let a=2.56-q*1.7,b=j*1.99;
 D(a,b,.017,.131,.088,0x984324,9,.196);C.fire18.light(...P(a,b,.108),.158,true)
 }
}
function doors({box,face,drum},X,Y){
 for(let t of places){
 const {r,gap:g,z,pt,open}=t;
 if(hypot(X-t.x,Y-t.y)>170||!z)continue;
 const angle=open*1.557,span=t.k===1?3.32:2.645;
 for(let j of [-1,1]){
 function q(a,d,h){return [...pt(r-.157+a*sin(angle)+d*cos(angle),j*(g-a*cos(angle)+d*sin(angle))),z+h]}
 for(let d of [-.061,.061]){
 for(let i=0;i<6;i++){
 let a=i*g/6,b=(i+1)*g/6;
 face(q(a,d,.024),q(b,d,.024),q(b,d,span),q(a,d,span),i%2?wood:0x804126,6)
 }
 let dd=d*1.14;
 for(let h of [.11,span*.32,span*.67,span-.19]){
 face(q(.006,dd,h),q(g,dd,h),q(g,dd,h+.09),q(.006,dd,h+.09),brass,0);
 for(let i=1;i<6;i++)drum(...q(i*g/6,d*1.28,h+.018),.035,.061,gold,6)
 }
 for(let a of [.043,g-.108])face(q(a,dd,.04),q(a+.059,dd,.04),q(a+.059,dd,span),q(a,dd,span),gold,0);
 drum(...q(g-.19,d*1.95,1.24),.077,.16,gold,8)
 }
 for(let a of [0,g])face(q(a,-.061,.02),q(a,.061,.02),q(a,.061,span),q(a,-.061,span),wood,6)
 }
 }}
function update(x,y,prev){
 const day=isDay(),now=performance.now();
 let move=null;
 for(let t of places){
 const [a,b]=t.local(x,y),[u,v]=prev?t.local(...prev):[Infinity,Infinity];
 const within=a<t.r+.49&&a> -t.r&&abs(b)<t.r;
 const walkedIn=prev&&u<t.r+.33&&u> -t.r&&abs(v)<t.r;
 if(!day&&t.target&&walkedIn&&!flying)t.exit=true;
 if(day||!within||flying||!prev)t.exit=false;
 t.target=day||t.exit;
 const dt=min(.12,(now-(t.last||now))*.001);t.last=now;
 const end=t.target?1:0;
 if(!t.seen||!$('animate').checked||hypot(x-t.x,y-t.y)>85)t.open=end;
 else if(t.open!==end){
 t.open=t.target?min(1,t.open+dt*1.7):max(0,t.open-dt*1.7);
 C.refresh17=dirty=true
 }
 t.seen=true;
 // A night arrival from the atlas or a low flight starts outside. An occupant may walk out.
 if(!t.target&&within&&(flying?zoom<5.12:!prev||!walkedIn&&a<t.r-.53)){
 move=[...t.pt(t.r+2.34,0),t.facing]
 }
 }
 return move
}
function shut(x,y){
 for(let t of places){
 if(abs(t.x-x)>t.r+1||abs(t.y-y)>t.r+1)continue;
 let [u,v]=t.local(x,y);
 if(u>t.r-.69&&u<t.r+.31&&abs(v)<t.gap+.1&&(!t.target||t.open<.76))return true
 }
 return false
}
C.temple18={places,room,doors,covered,step,update,shut,isDay};
})();
