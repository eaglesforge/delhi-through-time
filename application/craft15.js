'use strict';
(()=>{
const C=City10,R=C.hash;
C.weather='clear';
C.tree15=({face,drum},H,x,y,r,id)=>{
 const z=H(x,y),bark=0x65432b;
 drum(x,y,z-.7,r*.125,r+1.05,bark,6,6,.145);
 for(let i=0;i<5;i++){
 const angle=2.4*i+id,s=Math.sin(angle),c=Math.cos(angle),radius=r*(.48+R(i,id)*.29),a=x+c*r*.59,b=y+s*r*.59,h=z+r*(1.15+R(id,i)*.58);
 for(let j of [-1,1])face([x-j*s*.15,y+j*c*.15,z+r*.56],[x+j*s*.15,y-j*c*.15,z+r*.56],[a+j*.06,b-j*.06,h],[a-j*.06,b+j*.06,h-.23],bark,6);
 let col=[0x3c5927,0x6b792b,0x597332,0x455c20,0x839238][(Math.abs(id)+i)%5|0];
 drum(a,b,h-radius*.52,radius*.46,radius*.49,col,13,6,radius);
 drum(a,b,h-radius*.03,radius,radius*.76,col,13,6,radius*.23)
 }
};
C.craft=({box,face,drum,chunk},H)=>{
 const cream=0xdabe83,sand=0xb87a46,red=0x9e4026,wood=0x67381f,iron=0x372924,gold=0xe5b457,indigo=0x254e67;
 const wall=(x,y,z,w,d,h,c=cream,k=5)=>{box(x,y,z,w,d,h,c,k);C.block(x,y,w,d)};
 const jar=(x,y,z,r,c=0xb95b32)=>{
 drum(x,y,z,.56*r,r,c,5,9,r);drum(x,y,z+r,r,.86*r,c,5,9,.44*r);
 drum(x,y,z+1.86*r,.55*r,.081,c,5,9,.55*r);drum(x,y,z+1.86*r+.084,.38*r,.014,iron)
 };
 function cloth(x,y,z,w,h,c,axis=false){
 const p=(a,b)=>[x+(axis?0:a),y+(axis?a:0),z+b];
 face(p(-w/2,0),p(w/2,0),p(w/2,h),p(-w/2,h),c,14);
 for(let i of [.12,h-.19])box(x,y,z+i,axis?.042:w,axis?w:.042,.072,gold)
 }
 function door(x,y,z,w=2.15){
 for(let j of [-1,1]){
 wall(x+j*(w/2+.12),y,z,.28,.62,2.88,wood,6);
 box(x+j*(w/2+.12),y,z+2.25,.45,.73,.38,sand,11);
 box(x+j*(w/2+.12),y,z,.42,.72,.36,sand,11);
 }
 box(x,y,z+2.61,w+1,.73,.34,red,11);box(x,y,z+2.94,w+1.21,.92,.16,wood,6)
 }
 function furniture(x,y,z,style){
 if(style===0){
 C.block(x,y-.44,2.35,1.4);
 for(let i of [-1,1]){wall(x+1.09*i,y,z,.13,.17,2.04,wood,6);box(x+1.09*i,y-.55,z+.55,.13,1.24,.14,wood,6)}
 for(let h of [.38,1.91])box(x,y,z+h,2.53,.15,.15,wood,6);
 for(let j=-11;j<=11;j++)box(x+j*.088,y,z+.53,.022,.035,1.36,cream);
 cloth(x,y-.12,z+.24,1.76,.93,indigo);box(x,y-.57,z+.61,1.87,1,.074,indigo,8);
 for(let j=0;j<5;j++)drum(x+1.74,y+j*.43,z,.221,.58,[red,indigo,gold][j%3],8)
 }else if(style===1){
 C.block(x,y,1.66,1.66);
 drum(x,y,z,.87,.51,0x754832,1,13,.78);
 drum(x,y,z+.5,.56,.03,0x311c14);
 for(let j=0;j<6;j++)drum(x+.28*Math.cos(j),y+.29*Math.sin(j),z+.53,.14,.46+R(j,4)*.29,0xf99729,4,5,.014);
 jar(x+.09,y,z+.82,.44,0x49372a);
 for(let i=0;i<6;i++)jar(x-2.9+i*.43,y+1.34,z,.17+R(i,17)*.17);
 for(let i=0;i<8;i++)box(x+1.8+i%3*.2,y,z+.09+Math.floor(i/3)*.16,.16,1.52,.15,wood,6)
 }else{
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*.65,y+b*1.22,z,.12,.13,.55,wood,6);
 wall(x,y,z+.42,1.46,2.65,.11,cream,8);box(x,y+.92,z+.56,1.2,.57,.28,cream,8);box(x,y-.7,z+.53,1.5,.89,.15,red,8)
 }
 }
 function house(x,y,t){
 let z=H(x,y),b=y-7;
 box(x,y,z-.4,13.8,14.25,.47,t===1?0xb48458:0xc19569,3);
 for(let side of [-1,1]){
 wall(x+side*6.77,y,z,.46,14.27,3.8,cream);
 wall(x+side*3.99,b,z,5.56,.43,3.65,t===1?0xc48a5a:cream);
 box(x+side*4,b-.24,z+.3,5.56,.048,.61,red,11);
 box(x+side*4,b-.24,z+2.9,5.56,.055,.23,red,11);
 box(x+side*3.42,b-.28,z+1.56,1.58,.079,.98,iron,6);
 for(let a=-2;a<=2;a++)box(x+side*3.42+a*.275,b-.35,z+1.56,.068,.11,1,wood,6);
 box(x+side*3.42,b-.46,z+2.5,2,.72,.14,wood,6);
 box(x+side*5.22,y,z+3.56,3.54,14.53,.31,sand,5);
 for(let j of [-1,1])wall(x+side*3.65,y+j*2.75,z,.23,.23,3.48,wood,6);
 for(let j=0;j<5;j++)box(x+side*5.12,y-6+j*2.85,z+3.43,4.2,.16,.23,wood,6)
 }
 wall(x,y+7,z,14,.44,3.81);
 box(x,b,z+2.96,3,.43,.74,cream,5);door(x,b,z);
 for(let j of [-1,1])box(x,y+j*5.21,z+3.57,14.66,4.19,.38,sand,5);
 for(let j=-6;j<=6;j++)box(x+j,b,z+3.43,.16,1.98,.25,wood,6);
 if(t===1){
 drum(x,y+3.42,z+.077,1.71,.041,0x88573a,1,13);
 for(let a=0;a<12;a++){let q=a*Math.PI/6;drum(x+1.42*Math.cos(q),y+3.42+1.42*Math.sin(q),z+.117,.21,.097,0x76594a,1,6)}
 }else box(x,y+4.31,z+.08,5.7,4.33,.033,t===0?red:indigo,8);
 cloth(x-2.9,y+6.66,z+.64,1.56,2.21,t===1?indigo:red);
 furniture(x,y+3.42,z+.12,t);
 for(let i=0;i<4;i++)jar(x+5,y+i*.79,z+.08,.33);
 C.block(x-4.95,y,1.84,4.48);C.block(x+5,y+1.18,.63,2.95);
 box(x-4.95,y,z+.12,1.84,4.48,.62,wood,6);box(x-4.95,y,z+.74,1.89,4.54,.08,gold,8);
 for(let j=0;j<3;j++)jar(x-4.9,y+j*.65,z+.83,.27,red);
 C.stations.push([x-2.2,y+2.96,['Weaver','Cook','Resident'][t],5,20]);
 }
 chunk(501,688,74,1700,()=>{
 for(let [x,t] of [[467,2],[487,0],[518,1],[536,2]])house(x,695,t);
 for(let x of [462,481,506,531]){
 let z=H(x,662);
 wall(x,662,z-.42,16,9.6,4.15,0xc18959);box(x,662,z+3.57,16.7,10.52,.35,wood,6);
 for(let k of [-4,0,4]){box(x+k,666.91,z,1.65,.2,2.41,wood,6);box(x+k,667.1,z+2.41,2,.92,.28,red,11)}
 }
 for(let x of [473,500,526])C.tree15({box,face,drum},H,x,673,3.75,x);
 for(let x of [477,506,527])for(let j=0;j<4;j++)jar(x+j*.58,687,H(x,687),.31);
 });
 chunk(258,554,52,1700,()=>{
 const z=H(258,554);box(258,554,z-.23,54,44,.28,sand,3);
 for(let j of [-1,1]){
 wall(258+j*25,554,z,1,44,3.8,tan(),1);
 wall(258+j*14,533,z,22,1,3.7,tan(),1);
 box(258+j*20.6,554,z+3.63,10.8,44,.31,tan(),5);
 for(let i=0;i<9;i++)wall(258+j*16,534+i*5,z,.36,.36,3.64,wood,6);
 for(let i=0;i<6;i++)furniture(258+j*21,538+i*6,z+.12,2)
 }
 function tan(){return 0xc98a59}
 wall(258,575,z,50,.75,3.9,tan(),1);door(258,533,z,5.2);
 drum(258,555,z,2.1,.95,rock(),1,16,2);drum(258,555,z+.96,1.51,.03,0x255b5a,2);C.block(258,555,3.8,3.8);
 for(let k of [-1,1])box(258+2*k,555,z,.21,.21,3.47,wood,6);
 box(258,555,z+3.47,4.68,.27,.22,wood,6);box(258,555,z+1.18,.043,.043,2.27,cream);
 for(let i=0;i<8;i++)C.stations.push([246+i*3,563+(i%2)*2,'Traveller',6,21])
 });
 function rock(){return 0x99705a}
 chunk(644,608,61,1400,()=>{
 const z=H(644,608);
 box(644,609,z+.41,3.8,14,.06,0x9c321f,8);
 for(let side of [-1,1]){box(644+side*1.73,609,z+.45,.095,14,.04,gold);
 for(let i=0;i<8;i++){
 let x=629+30*i/7,y=608+side*7;
 box(x,y,z+5.91,.86,1.05,.47,red,11);
 box(x,y,z+5.36,.61,.61,.23,gold,11);
 box(x,y,z+.82,.73,.73,.39,sand,11);
 }
 box(644,608+side*7.38,z+6.65,32,.19,.55,red,11);
 for(let i=0;i<5;i++){let x=644+side*9,y=603+i*2.32;box(x,y,z+.46,2.1,1.75,.12,indigo,8);box(x,y,z+.57,1.25,.61,.23,cream,8)}
 cloth(644+side*4.3,614.78,z+2.23,2.01,4.25,red);
 for(let k of [-1,1])jar(644+side*3.4,608+5*k,z+.42,.49,0xad693d)
 }
 box(644,613,z+.39,4,2.1,.33,tanColor(),11);wall(644,613,z+.71,2.34,.87,.55,wood,6);box(644,613.4,z+1.26,2.18,.15,1.35,wood,11);box(644,613,z+1.29,2.22,.9,.1,red,8);
 for(let x of [642.92,645.08])box(x,613,z+1.27,.13,1,.44,gold,11);
 for(let j of [-1,1])C.stations.push([644+j*3,613,'Guard',6,19])
 });
 function tanColor(){return 0xe1ac62}
 for(let [x,y,s] of [[868,248,1],[539,382,.45],[469,555,.58]])chunk(x,y,31,1000,()=>{
 let z=H(x,y),a=x-8*s;
 if(C.temple18)z+=Math.max(0,3.66-4.6*s);
 for(let k of [-1,1]){
 for(let i=-2;i<=2;i++){
 if(C.temple18)continue;
 box(a+k*4.52*s,y+i*1.61*s,z+.23,1.12*s,1.14*s,4.94*s,red,11);
 box(a+i*1.61*s,y+k*4.52*s,z+.23,1.14*s,1.12*s,4.94*s,red,11)}
 for(let j=0;j<6;j++){let u=a+4.2*s,v=y+3.8*s*k;
 box(u,v,z+(6+j*1.02)*s,(2.73-j*.32)*s,(2.73-j*.32)*s,s,cream,11)}
 if(!C.temple18)for(let j=0;j<4;j++)box(a,y,z+(.25+j*.44)*s,10.46*s-j*.3,10.46*s-j*.3,.31*s,j%2?cream:red,11)
 }
 if(!C.temple18){
 box(a+5.13*s,y,z+.15*s,.22,2.4*s,3.91*s,iron,6);
 for(let k of [-1,1])box(a+5.32*s,y+k*1.33*s,z+.11,.37*s,.39*s,4.14*s,gold,11);
 }
 for(let j=0;j<4;j++){
 let r=(4.86-j*.79)*s;
 for(let k of [-1,1]){
 box(a+k*r,y,z+(7.4+j*3.2)*s,.44*s,r*1.1,1.63*s,sand,11);
 box(a,y+k*r,z+(7.4+j*3.2)*s,r*1.1,.44*s,1.63*s,sand,11)
 }}
 });

 chunk(610,480,77,400,()=>{
 for(let i=0;i<14;i++)for(let sign of [-1,1]){
 let y=432+7.36*i,x=610+sign*(6.5+R(i,5))+.76*Math.sin(i*1.24),z=H(x,y);
 let f=x-sign*2.26;
 for(let j of [-1,1]){
 box(f,y+j*2.8,z-.43,.18,.18,3.28,wood,6);
 box(f,y+j*2.8,z+2.23,.27,.25,.22,gold,11);
 }
 box(f,y,z+2.58,.18,6.14,.14,wood,6);
 for(let n=0;n<4;n++)cloth(x+sign*2.62,y-2.16+n*1.44,z+.64,1.34,2.44-R(n,i)*.81,[indigo,red,cream,0x276655][(n+i)%4],true);
 if(i%3===1)for(let t=0;t<6;t++)drum(x-sign*1.91,y-2+t*.8,z+.39,.28,1.23,[red,indigo,gold][t%3],8,8,.23);
 if(i%3===2)for(let j of [-1,1]){jar(f-sign*.37,y+j*2.33,z,.46);jar(f-sign*.74,y+j*1.52,z,.28,cream)}
 if(i%3===0)for(let j=0;j<5;j++)drum(f-sign*.4,y-2.45+j*.41,z,.23,.33+j*.091,0xba7842,6,8,.28);
 if(i%4===2)for(let j=-2;j<=2;j++){
 let u=f-sign*.6,v=y+j*.42;
 box(u,v,z+1.9,.062,.058,.77,wood,6);drum(u,v,z+1.74,.116,.31,0xce7725,14,6,.158)
 }
 }
 for(let n=0;n<120;n++){let y=429+R(n,29)*102,x=610+(n%2?1:-1)*(2.53+R(n,42)*1.84);
 let z=H(x,y);drum(x,y,z+.01,.045+R(n,34)*.091,.13,rock(),0,5,.047)}
 for(let x of [594,626])for(let y of [426,537])C.tree15({face,box,drum},H,x,y,4.1,Math.floor(y))
 });
 for(let [x,y] of [[418,374],[630,406],[782,402],[411,722],[235,706],[490,314],[835,234],[251,521],[360,252],[717,677]]){
 chunk(x,y,38,590,()=>{
 for(let i=0;i<5;i++){
 let u=x+R(i,x)*22-11,v=y+R(i,y)*21-11;
 if(C.blocked(u,v)||Kot.roads.some(([a,b,w])=>C.distance(u,v,a,b)<w/2+1.5))continue;
 C.tree15({face,box,drum},H,u,v,2.5+R(i,x+y)*2.25,i)
 }})
 }
 for(let [a,b,w] of Kot.roads){
 let dx=b[0]-a[0],dy=b[1]-a[1],len=Math.hypot(dx,dy);if(!len||len>340)continue;
 chunk((a[0]+b[0])/2,(a[1]+b[1])/2,len*.54+6,108,()=>{
 for(let i=0;i<len*.86;i++){
 let u=R(i,Math.floor(a[0])),off=(i%2?1:-1)*(.5*w+.11+R(i,13)*1.95),
 x=a[0]+dx*u+dy*off/len,y=a[1]+dy*u-dx*off/len,z=H(x,y);
 if(C.blocked(x,y)||Math.abs(x-610)<12&&y>415&&y<537)continue;
 for(let j=-1;j<=1;j++){
 let h=.12+R(i+j,204)*.27;face([x-.036,y-.046,z],[x+.036,y+.046,z],[x+.12*j,y+.07*j,z+h],[x+.12*j,y+.07*j,z+h],i%3?0x8c832c:0x778235,9)
 }
 }
 })
 }
};
})();
