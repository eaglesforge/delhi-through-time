'use strict';
(()=>{
const C=City10,R=C.hash,{sin,cos,abs,PI}=Math;
function model(api,x,y,z,angle,k=1){
 const {face}=api,cs=cos(angle),sn=sin(angle);
 function p(a,b,h){return [x+(a*cs+b*sn)*k,y+(-a*sn+b*cs)*k,z+h*k]}
 function tube(a,b,ra,rb,c,n=5,mat=0,ratio=1){
 let dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],l=Math.hypot(dx,dy,dz)||1;
 dx/=l;dy/=l;dz/=l;
 let den=Math.hypot(dx,dz),u=den>.001?dz/den:1,v=den>.001?-dx/den:0;
 let first,last;
 for(let i=0;i<=n;i++){
 let q;
 if(i===n)q=first;
 else{
 let ca=cos(2*PI*i/n),sa=sin(2*PI*i/n)*ratio,A=u*ca+dy*v*sa,B=(dz*u-dx*v)*sa,F=v*ca-dy*u*sa;
 q=[p(a[0]+A*ra,a[1]+B*ra,a[2]+F*ra),p(b[0]+A*rb,b[1]+B*rb,b[2]+F*rb)];
 if(!i)first=q
 }
 if(i)face(last[0],q[0],q[1],last[1],c,mat,i%2?.98:1);
 last=q
 }
 }
 function oval(a,b,h,w,d,r,c,n=7,mat=0){
 let l=[a,b,h-r],m=[a,b,h-r*.32],t=[a,b,h+r*.35],u=[a,b,h+r];
 tube(l,m,.001,w,c,n,mat,d/w);tube(m,t,w,w*.92,c,n,mat,d/w);tube(t,u,w*.92,.001,c,n,mat,d/w)
 }
 return {p,tube,oval}
}
C.person15=(api,x,y,z,role,id,angle,phase,color,dist)=>{
 const far=dist>[14,26,40][detail],close=dist<9+detail*5;
 const cloth=[0x9e4737,0xbd6633,0xb79953,0x436d67,0x384579,0xb64d28,0x85405c,0xcaa368],pale=[0xe7d4ab,0xb4ab80,0xb27342,0xd4b888];
 const skin=[0x874629,0xae6741,0x713823,0x975330][abs(id)%4],hair=0x271b17;
 let coat=color||cloth[id%8],wrap=role==='Water carrier'||id%4===0,skirt=wrap?cloth[(id+1)%8]:pale[id%4];
 let k=.91+.15*R(id,70),moving=abs(phase)>.18,walk=moving?sin(phase):.045*sin(elapsed*1.4+id);
 let bob=abs(walk)*.041;
 let {p,tube,oval}=model(api,x,y,z,angle,k);
 if(far){
 tube([0,0,.06],[0,0,.92],.21,.145,skirt,4);tube([0,0,.89],[0,0,1.41],.16,.25,coat,5);
 oval(0,0,1.545,.13,.115,.18,skin,4);return
 }
 const head=1.58+bob,porter=role==='Water carrier'||(role==='Porter'&&!window.Lodi),work=/Weaver|Cook|Potter|seller|Groom|Scribe/.test(role);
 for(let side of [-1,1]){
 let stride=side*walk*.277,lift=moving?Math.max(0,-side*cos(phase))*.143:0;
 let hip=[side*.102,0,.89+bob],knee=[side*.108,stride*.53+.074+lift,.51+lift*.55],heel=[side*.122,stride,.092+lift];
 tube(hip,knee,.114,.087,skirt,5);tube(knee,heel,.078,.048,skin,5);
 tube([heel[0],heel[1]-.05,heel[2]-.024],[heel[0],heel[1]+.16,heel[2]-.043],.071,.059,0x4b3020,5,0,.56);
 let shoulder=[side*.196,.004,1.37+bob],elbow=[side*.26,-stride*.74-.018,1.10+bob],hand=[side*.245,-stride+.073,.877+bob];
 if(work){elbow=[side*.255,.12,1.14];hand=[side*.138,.36,1.04+.115*sin(elapsed*3+side)]}
 if(role==='Boatman'){
  const pull=sin(elapsed*1.9);
  hand=[side*.21,.36+.13*pull,1.09+side*.19];
  elbow=[side*.31,.12+.1*pull,1.01+side*.1];
  if(side===1){
   tube([.34,hand[1],1.4],[-1.84,hand[1],-.58],.032,.037,0x71442b);
   tube([-1.64,hand[1],-.4],[-2.06,hand[1],-.78],.066,.13,0x875a36,6,0,.46)
  }
 }
 if(role==='Groom'&&side>0){
 let s=sin(elapsed*2.8+id);
 elbow=[.31,.23,1.24+.1*s];hand=[.19,.53,1.3+.14*s];
 oval(.19,.56,hand[2],.091,.065,.05,0xb4813d,5)
 }
 if(role==='Farmer'&&!moving){
 const q=sin(elapsed*2+id);
 hand=[.095*side,.36,1.04+.2*side+.13*q];
 if(side>0)tube([-.15,.6,.03],[.18,.26,1.55+.15*q],.026,.026,0x52311f,5)
 }
 if(porter&&side===1){elbow=[.39,.065,1.56+bob];hand=[.175,.01,1.935+bob]}
 tube(shoulder,elbow,.096,.069,coat,6);tube(elbow,hand,.063,.038,skin,5);
 if(close)oval(...hand,.045,.055,.065,skin,5)
 }
 tube([0,0,wrap?.18:.57],[0,0,.96+bob],wrap?.28:.233,.175,skirt,8,0,.79);
 tube([0,0,wrap?.20:.58],[0,0,wrap?.238:.624],wrap?.281:.234,wrap?.28:.234,0xe8ae44,8,0,.8);
 tube([0,0,.901+bob],[0,0,1.348+bob],.171,.225,coat,8,0,.705);
 tube([0,0,1.345+bob],[0,0,1.44+bob],.225,.095,coat,8,0,.705);
 tube([0,0,.91+bob],[0,0,.992+bob],.188,.19,0x72381b,8,0,.74);
 tube([0,0,1.38+bob],[0,.018,1.51+bob],.084,.082,skin,6);
 oval(0,.014,head,.116,.116,.155,skin);
 oval(0,-.018,head+.087,.131,.13,.103,hair);
 if(wrap){oval(0,-.086,head+.075,.157,.15,.14,coat);tube([0,-.137,1.244+bob],[0,-.058,head+.104],.179,.132,coat,7,0,.69)}
 else if(id%3!==0||role==='Guard'){
 let hat=role==='Guard'?0x963824:pale[(id+2)%4];
 oval(0,0,head+.126,.154,.15,.109,hat,8);
 tube([-.14,.084,head+.08],[.114,.105,head+.179],.041,.043,hat,6)
 }
 if(close){
 let s=head;
 for(let j of [-1,1]){
 oval(j*.047,.121,s+.015,.017,.009,.012,hair,4);
 oval(j*.115,0,s-.006,.024,.028,.044,skin,4)
 }
 tube([0,.12,s+.013],[0,.15,s-.026],.016,.021,skin,5);
 tube([-.033,.111,s-.058],[.033,.111,s-.058],.009,.009,0x582b20,4);
 if(id%5===1&&!wrap)oval(0,.066,s-.092,.093,.058,.079,0x42271b,6);
 tube([-.185,.078,1.385+bob],[.136,.115,.993+bob],.041,.048,0xe4af62,5);
 if(!porter&&id%3===1)oval(.23,.07,.865+bob,.105,.109,.142,0x754327,6);
 }
 if(porter){
 oval(0,0,head+.371,.199,.199,.195,0xa55326,8);
 tube([0,0,head+.528],[0,0,head+.593],.083,.116,0xb66b33,8)
 }
 if(role==='Guard')tube([.33,0,.01],[.33,.05,2.11],.024,.022,0x5b351e);
 if(dist<26){
 let ctr=p(0,0,.029);for(let j=0;j<7;j++){
 let a=j*.8976,b=a+.8976;api.face(ctr,p(.24*cos(a),.34*sin(a),.024),p(.24*cos(b),.34*sin(b),.024),ctr,0x704c34,12)
 }}
};
C.wildlife=(api,H,X,Y)=>{
 const t=elapsed;
 function animal(x,y,i,angle,type){
 const dx=x-X,dy=y-Y,d=dx*sin(yaw)+dy*cos(yaw);
 if(d<-2||abs(dx*cos(yaw)-dy*sin(yaw))>d*.83+3||Math.hypot(dx,dy)>[52,85,115][detail])return;
 let horse=type===2,cow=type===1,k=horse?1.57:cow?1.31:.82;
 let col=[0x906341,0xd3b993,0x734328,0x56382b,0xd3c9a5][i%5],black=0x3d2a1f;
 let {tube,oval}=model(api,x,y,H(x,y),angle,k),h=.79;
 let down=(.5+.5*sin(.7*t+i))*(horse?.25:.62);
 oval(0,0,h,.214,.59,.236,col,8);
 if(d>30+detail*12){
 tube([0,.28,h],[0,.64,1.02],.17,.1,col,4);oval(0,.71,1.02,.126,.185,.116,col,4);
 for(let j of [-1,1])for(let l of [-1,1])tube([j*.138,l*.344,.72],[j*.138,l*.36,.04],.066,.028,col,4);
 return
 }
 if(cow)oval(0,.35,1.01,.159,.19,.144,col);
 for(let j of [-1,1])for(let l of [-1,1]){
 let walk=sin(t*2.1+i)*j*l*.082;
 tube([j*.138,l*.344,.72],[j*.137,l*.38-walk,.34],.081,.041,col);
 tube([j*.137,l*.38-walk,.34],[j*.137,l*.39+walk,.07],.042,.031,col);
 oval(j*.137,l*.39+walk,.049,.045,.073,.054,black,5)
 }
 let height=(horse?1.3:1.081)-down;
 tube([0,.37,.835],[0,.66,height],.166,.114,col,7);
 oval(0,.719,height,.137,.183,.16,col);
 oval(0,.873,height-.107,.111,.123,.085,black);
 for(let j of [-1,1]){
 tube([j*.073,.67,height+.076],[j*.192,.624,height+.183],.054,.009,col);
 oval(j*.104,.78,height+.044,.022,.035,.026,black,4);
 if(!horse)tube([j*.07,.649,height+.109],[j*.164,.54,height+.276],.039,.005,0xd2b992)
 }
 tube([0,-.45,.878],[.12*sin(t+i),-.621,.34],.048,.019,black)
 }
 if(C.herdRoute)return C.herdRoute(animal,X,Y,t);
 for(let i=0;i<9;i++)animal(198+i%3*7+2*sin(t*.21+i),302+Math.floor(i/3)*7+2*cos(t*.21+i),i,-t*.21-i+PI*.5,i%4===1?1:0);
 for(let i=0;i<3;i++)animal(244+i*2.7,548+sin(i+t*.15),i,-.18,2);
 if(hour>5&&hour<19){
 if(C.country)C.country.herd(animal,X,Y,t);
 for(let i=0;i<6;i++)animal(467+i*4.5,672+Math.sin(t*.36+i),i,1.2,0);
 for(let i=0;i<7;i++){
 let x=560+cos(t*.12+i*.12)*146+i*2,y=540+sin(t*.12+i*.12)*141+i*2,z=H(560,540)+37+i*.91;
 for(let j of [-1,1])api.face([x,y,z],[x+j*.56,y+.12,z+sin(t*4.2+i)*.28],[x,y+.36,z],[x,y+.36,z],0x35281d,0)
 }}
};
})();
