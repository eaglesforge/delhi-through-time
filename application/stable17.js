'use strict';
// Coordinates are metres. In animal space +Y points toward the muzzle.
(()=>{
const C=City10,{sin,cos,abs,PI,hypot,max,min,floor}=Math,R=C.hash,TAU=PI*2;
const clamp01=v=>min(1,max(0,v)),ease=v=>(v=clamp01(v),v*v*(3-2*v));
const bays=[],rails=0x754529,straw=0xd5aa58,ink=0x241b1b;
C.stable17=bays;C.feed17={id:-1,time:-100};C.motion17=true;
for(const j of [-1,1])for(let a=0;a<5;a++){
 const id=bays.length;
 bays.push({x:332+j*11.48,y:788+a*4,dir:-j*PI/2+.075*sin(id*3.9),j,id});
}
C.stalls17=({box,face,drum},x,y,z,j)=>{
 const X=d=>x+j*d;
 for(let h of [.46,1.23])box(X(14.52),y,z+h,.15,23.88,.14,rails,6);
 C.block(X(14.5),y,.15,23.88);
 for(let r=-12;r<=8;r+=4){
 let b=y+r;
 for(let h of [.46,1.18])box(X(11.8),b,z+h,5.68,.12,.13,rails,6);
 C.block(X(11.8),b,5.68,.12);
 box(X(9.1),b,z+.12,.18,.2,1.49,rails,6);
 for(let h of [.3,1.31])box(X(9.1),b,z+h,.21,.23,.08,0xe4ad5d,6)
 }
 for(let {x:a,y:b,id,j:s} of bays){
 if(j!==s)continue;
 C.block(a,b,2.28,.78);
 box(X(11.8),b,z+.085,4.9,3.6,.045,0xb68543,7);
 for(let q=0;q<54;q++){
 const u=a+(R(q,id)-.5)*4.1,v=b+(R(id+91,q)-.5)*3.23;
 const f=(dx,dy,h)=>[u+dx,v+dy,z+.14+h];
 face(f(-.13,0,0),f(.14,sin(q)*.15,.02),f(.14,sin(q)*.15+.022,.025),f(-.13,.028,.003),q%2?straw:0xedc575,0)
 }
 const u=X(9.94);
 for(let side of [-1,1]){
 box(u+.285*side,b,z+.47,.064,1.42,.41,rails,6);
 box(u,b+.68*side,z+.47,.63,.065,.41,rails,6);
 for(let l of [-1,1])box(u+.195*side,b+l*.51,z+.06,.083,.1,.5,rails,6)
 }
 box(u,b,z+.72,.54,1.3,.122,straw,7);C.block(u,b,.64,1.42);
 for(let i=-2;i<3;i++)drum(u,b+.21*i,z+.84,.15,.088,0xe1bf6b,7,6,.04);
 let v=b+1.39;
 drum(X(9.44),v,z+.07,.22,.45,rails,6,9,.32);drum(X(9.44),v,z+.523,.277,.011,0x41606a,2,9);
 if(id===1||id===8)C.stations.push([a,b+.935,'Groom',5,19]);
 }
 for(let i=0;i<4;i++){
 let a=X(10+i*1.68),b=y+10.23;
 drum(a,b,z+.06,.75,1.06,straw,7,10,.82);drum(a,b,z+1.12,.82,.97,0xdeae60,7,10,.06);
 drum(a,b,z+.56,.81,.07,rails,6,10,.81);C.block(a,b,1.33,1.33)
 }
 for(let a of [-10,-2,6]){
 const b=y+a;
 box(X(8.95),b,z+2.98,.038,.036,.56,rails,6);
 drum(X(8.95),b,z+2.82,.167,.157,rails,6,8,.23);
 if(C.fire18)C.fire18.light(X(8.95),b,z+2.98,.34);
 else drum(X(8.95),b,z+2.98,.102,.235,0xffbf59,4,7,.01)
 }
};
const coats=[0x87422a,0xd5c6ac,0x552c21,0xb76834,0x493839,0x9c4c2c,0xd5c2a2,0x4a2920,0xbf8953,0x683527];
const names=['Bay','Grey','Dark bay','Chestnut','Black','Chestnut','Grey','Dark bay','Dun','Bay'];
C.coat17=i=>names[i%10];
// Adjacent rings share vertices. Cross sections follow the tangent of the spine.
function creature(api,H,X,Y,x,y,id,angle,kind,t,pace,mode='free'){
 const {face}=api,dx=x-X,dy=y-Y,range=hypot(dx,dy),forward=dx*sin(yaw)+dy*cos(yaw);
 if(range>[62,102,151][detail]||forward< -2.6||abs(dx*cos(yaw)-dy*sin(yaw))>max(0,forward)*.82+3||zoom>160)return;
 const close=range<[7.6,12,17][detail],mid=range<[17,26,39][detail],horse=kind===2,cow=kind===1,stall=mode==='stall',pack=mode==='pack',ox=mode==='ox';
 const seed=R(id,64)*TAU,k=(horse?1:cow?.87:.5)*(.94+R(id,26)*.09),co=cos(angle),si=sin(angle);
 const ground=H(x,y),Z=ground+(stall?.145:0);
 const coat=horse?coats[id%10]:[0xe6d5ac,0x8c512e,0xb88456,0x4e3428,0xceac82,0xf0dcb0][id%6];
 const mane=horse&&id%5===1?0x695a4b:horse&&id%5===3?0x663320:0x291d1b;
 const phase=t*(1.23+R(id,75)*.52)+seed;
 // Approximate arc length around the oval to keep hoof phase continuous through turns.
 const distance=mode==='leading'?t*.19*4.966+.957*sin(.38*t)-.048*sin(.76*t):t*pace;
 const step=distance*TAU/(1.56*k)+seed,breath=sin(phase)*.014;
 const bob=(pace?.028*sin(2*step):.006*sin(phase)),shift=pace?.02*sin(step):.021*sin(phase*.52);
 const p=(a,b,h)=>[x+k*(co*a+si*b),y+k*(co*b-si*a),Z+k*h];
 const rings=(points,col,n=close?8:mid?6:4)=>{
 let prev;
 for(let i=0;i<points.length;i++){
 let [a,b,h,r,s=r]=points[i],A=points[max(i-1,0)],B=points[min(i+1,points.length-1)];
 let db=B[1]-A[1],dh=B[2]-A[2],l=hypot(db,dh);
 if(l<.00001){db=1;dh=0;l=1}
 let ring=[];
 for(let j=0;j<n;j++){let theta=j*TAU/n,u=cos(theta)*r,v=sin(theta)*s;
 ring.push(p(a+u,b-dh*v/l,h+db*v/l))}
 if(prev)for(let j=0;j<n;j++){let m=(j+1)%n;face(prev[j],prev[m],ring[m],ring[j],col,0,1-.055*(j%2))}
 prev=ring
 }};
 const seg=(A,B,r,s,col,n=5)=>rings([[...A,r],[...B,s]],col,n);
 function oval(a,b,h,w,d,v,col,n=6){rings([[a,b-d,h,.001],[a,b-d*.45,h,w*.89,v*.89],[a,b+d*.25,h,w,v],[a,b+d,h,.001]],col,n)}
 const fed=stall&&id===C.feed17.id?t-C.feed17.time:100;
 const treat=fed>=0&&fed<6?ease(fed*1.65)*ease((6-fed)*1.4):0;
 const interest=stall?ease((5.7-range)/2.4):0;
 const rest=hour<5||hour>19;
 let lower=stall?(.65+.35*sin(.45*t+seed))*ease((sin(phase*.29+seed)-.16)*2.5)*(1-interest):ox||pack||mode==='leading'?.015:mode==='tied'?.15+.11*sin(phase*.7):.98*ease((sin(phase*.35)+.39)*1.55);
 if(stall&&rest)lower=.37+.11*sin(phase*.33);
 if(stall)lower=lower*(1-treat)+treat;
 const chew=sin(phase*5.2)*lower;
 let lean=clamp01(.5+(-dx*co+dy*si)*.16)-.5;
 let turn=.13*sin(phase*.64)+.066*sin(phase*1.32)+interest*lean*.63;
 turn*=1-.87*lower;
 const top=horse?1.94:cow?1.47:1.55;
 const headZ=top+bob+.034*sin(phase*.82)+(pace?.051*sin(step*2):0)-lower*(stall?top-(.82/k+.49):top-.61);
 const headY=(horse?1.005:.93)+.18*lower+.04*sin(phase*.67);
 const headX=shift+turn;
 const skull=[headX,headY,headZ];
 const nose=[headX+turn*.55,headY+(horse?.388:.343)-.157*lower,headZ-(horse?.403:.34)-.088*lower+.018*chew];
 let shoulder=1.133+bob,hip=1.158-bob*.4;
 if(mid){
 rings([[shift,-.92,hip,.02,.055],[shift,-.85,hip,.235,.263],[shift,-.626,hip,.332,.389],[shift,-.31,1.119+bob,.323+breath,.37],[shift,.018,1.086+bob,.359+breath,.421],[shift,.342,shoulder,.332+breath,.41],[shift,.584,shoulder,.298,.408],[shift,.763,shoulder,.185,.296],[shift,.803,shoulder,.033,.107]],coat,close?10:7);
 }else oval(0,-.046,1.11,.36,.97,.446,coat,5);
 if(cow&&mid)oval(shift,.404,1.461,.22,.316,.23,coat);
 // A four-beat walk. Opposite legs reach forward half a cycle apart.
 for(let side of [-1,1])for(let front of [-1,1]){
 let q=step+(side<0?PI:0)+(front>0?PI*.5:0);
 let swing=pace?.37*cos(q):.035*sin(seed+front*2+side);
 let lift=pace?max(0,-sin(q))*.184:0;
 if(!pace&&side>0&&front===1){const f=ease((sin(phase*.35)-.88)*9);lift=f*.097;swing+=f*.111}
 let a=side*.181,b=front>0?.55:-.64,foot=b+swing;
 let [gx,gy]=p(a,foot,0);
 let g=(stall?0:(H(gx,gy)-ground)/k)+lift;
 let knee=b+(front>0?.024:-.102)+swing*.55+lift*(front>0?1:-.5);
 let thigh=[a+shift,b*.87,1.18+bob],joint=[a,knee,.539+lift*.55],ankle=[a,foot-.039,.165+g];
 if(!mid){seg(thigh,ankle,.117,.044,coat,4);seg(ankle,[a,foot,g],.046,.079,ink,4);continue}
 rings([[...thigh,front>0?.125:.153,front>0?.165:.216],[a,b*.8+swing*.2,.839+lift*.18,.114,front>0?.107:.173],[...joint,.064,.081]],coat,6);
 let sock=(horse&&(id+front+side)%3===0)?0xead9b8:mane;
 rings([[...joint,.061,.062],[a,(knee+foot)*.5-.02,.34+g*.65,.039,.046],[...ankle,.051,.059],[a,foot,.077+g,.04]],sock,5);
 rings([[a,foot,.103+g,.055,.068],[a,foot+.015,.026+g,.074,.099],[a,foot+.012,g,.07,.087],[a,foot,g,.001]],0x372922,6)
 }
 const neckMid=[headX*.38,.725+.105*lower,1.329+(headZ-1.55)*.54];
 rings([[shift,.39,1.21+bob,.278,.351],[...neckMid,.192,.285],[headX*.82,headY-.077,headZ-.061,.12,.163],[...skull,.107,.11]],coat,mid?8:5);
 if(horse&&mid){
 let last=[shift,.36,1.527+bob];
 const crest=[[headX*.26,.57+.12*lower,neckMid[2]+.202],[headX*.7,headY-.195,headZ+.062],[headX,headY+.033,headZ+.153]];
 for(let v of crest){
 seg(last,v,.068,.063,mane,5);
 if(close)for(let j=0;j<4;j++){
 let [u,b,h]=last.map((l,i)=>l+(v[i]-l)*j/4);
 seg([u,b,h],[u+.17+.019*sin(t*3+j),b-.085,h-.243+.017*j],.057,.004,mane,4)
 }
 last=v
 }}
 const [a,b,h]=skull,[u,v,z]=nose;
 rings([[a,b-.19,h-.03,.027],[a,b-.098,h,.144,.164],[a,b+.071,h-.044,.16,.203],[u,v-.058,z+.088,.104,.118],[u,v,z,.096,.084]],coat,mid?8:5);
 oval(u,v,z,.119,.13,.11,0x544038,mid?7:4);
 if(mid){
 const blink=ease((sin(phase*1.09)-.988)*100);
 for(let s of [-1,1]){
 let flick=.077*sin(phase*5.1+s)*ease((sin(phase+s)-.54)*3);
 let A=[a+s*.088,b-.067,h+.105],B=[a+s*(horse?.148:.252)+flick,b-.02+flick,h+(horse?.331:.167)+.034*sin(phase+s)];
 rings([[...A,.051,.048],[(A[0]+B[0])/2,(A[1]+B[1])/2,(A[2]+B[2])/2,.057,.041],[...B,.005]],coat,5);
 if(!horse){
 let horn=[a+s*.159,b-.085,h+.24];seg(A,horn,.055,.031,0xdbc8a1);
 seg(horn,[a+s*(cow?.35:.206),b-.178,h+.428],.034,.002,0x715742)
 }
 oval(a+s*.147,b+.079,h-.013,.026,.043,.006+.025*(1-blink),0x1f1714,5);
 if(close){
 oval(a+s*.163,b+.096,h-.007,.009,.011,.006*(1-blink),0xffebcc,4);
 oval(u+s*.071,v+.095,z+.029,.024,.017,.022,ink,5);
 seg([u+s*.093,v-.038,z-.046],[u+s*.079,v+.075,z-.055+.009*chew],.009,.007,ink,4);
 seg([a+s*.097,b-.014,h+.154],[B[0],B[1]+.013,B[2]-.032],.031,.002,mane,4)
 }
 }
 if(horse&&id%3!==1)seg([a,b+.176,h+.032],[u,v+.084,z+.07],.047,.018,0xf2dfbf,5);
 if(horse&&(stall||pack||mode==='tied'||mode==='leading')){
 let leather=id%2?0x873021:0x293f49;
 for(let s of [-1,1]){
 seg([a+s*.125,b-.08,h+.121],[a+s*.164,b+.01,h-.115],.02,.022,leather);
 seg([a+s*.164,b+.01,h-.115],[u+s*.12,v-.017,z+.043],.021,.019,leather);
 oval(u+s*.122,v-.02,z+.043,.022,.026,.026,0xe2ac48,4)
 }
 seg([u-.128,v-.01,z+.046],[u,v+.099,z+.083],.022,.023,leather);
 seg([u+.128,v-.01,z+.046],[u,v+.099,z+.083],.022,.023,leather)
 }
 if(pack)for(let s of [-1,1])oval(shift+.34*s,-.03,1.26,.135,.343,.243,id%2?0x9a4723:0xab8654);
 }
 const swish=.35*sin(phase*3.42)*ease((sin(phase*.71)+.13)*1.74)+.06*sin(phase);
 const tip=horse?.27:cow?.45:1.37;
 rings([[shift,-.82,1.39,.056],[shift+swish*.32,-1.012,1.17,horse?.075:.034],[swish*.69,-1.101,horse||cow?.74:1.31,horse?.087:.03],[swish,-1.171,tip,horse?.044:.016],[swish-.04,-1.21,tip-.096,.002]],mane,mid?6:4);
 if(mid){
 const ctr=p(0,0,.013);
 for(let i=0;i<12;i++){let edge=j=>p(.405*cos(j*TAU/12),1.06*sin(j*TAU/12),.018);face(ctr,edge(i),edge(i+1),ctr,0x65452b,12)}
 }
}
C.animal17=(api,H,X,Y)=>{
 const t=C.motion17?elapsed-(C.pause17||0):C.stop17||0;
 C.animalTime17=t;
 const draw=(x,y,i,a,type,speed=0,mode)=>creature(api,H,X,Y,x,y,i,a,type,t,speed,mode);
 for(let b of bays)draw(b.x,b.y,b.id,b.dir,2,0,'stall');
 for(let e of Kot.gates){
 let m=e.l/2;
 for(let side of [-1,1]){
 const [x,y]=e.at(m+6+side*1.05,-22);
 draw(x,y,10+side+e.i,PI,1,0,'ox')
 }}
 for(let i=0;i<9;i++){
 const theta=.18*t+i;
 draw(198+i%3*7+1.81*sin(theta),302+floor(i/3)*7+1.81*cos(theta),i,theta+PI/2,i%4===1?1:0,.32)
 }
 for(let i=0;i<2;i++)draw(244+i*3.3,548,i+4,2.83+i*.63,2,0,'tied');
 // Exercise a third horse along the open lane, clear of the well and beds.
 const a=t*.19;
 draw(254.5+2.82*cos(a),546+6.7*sin(a),12,Math.atan2(-2.82*sin(a),6.7*cos(a)),2,.19*hypot(2.82*sin(a),6.7*cos(a)),'leading');
 if(hour>5&&hour<19){
 if(C.country)C.country.herd((x,y,i,a,type)=>{
 const pack=i>=20&&i<26&&y< -520&&x>650&&x<810;
 draw(x,y,i,a,type,pack?1.15:.053*(3+Math.sqrt(i%13)*3.7),pack?'pack':'free')
 },X,Y,t);
 for(let i=0;i<6;i++){
 let phi=t*.31+i;
 draw(467+i*4.5+1.43*cos(phi),672+1.43*sin(phi),i,-phi,0,.44)
 }
 for(let i=0;i<7;i++){
 let x=560+cos(t*.12+i*.12)*146+i*2,y=540+sin(t*.12+i*.12)*141+i*2,z=H(560,540)+37+i*.91;
 for(let j of [-1,1])api.face([x,y,z],[x+j*.56,y+.12,z+sin(t*4.2+i)*.28],[x,y+.36,z],[x,y+.36,z],0x35281d,0)
 }
 }
 if(C.daily17)C.daily17(api,H,X,Y,t)
};
C.views.find(v=>v[0]==='Horse stables').splice(1,5,338.04,789.41,0,1.114,-.112);
C.sites[7][5]='Ten horses occupy two rows of shaded stalls. Walk up to a manger to offer fodder. The stable layout and coat colours are illustrative.';
 C.views.push(['Inside the stables',339.54,790.52,0,1.14,-.067],['Caravan horses',249,541,0,-.21,-.079]);
})();
