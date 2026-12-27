'use strict';
(()=>{
 const C=City10,{sin,cos,abs,hypot,floor,min,max}=Math,R=C.hash;
 const timber=0x713d25,grain=0xd9a24d,clay=0xa64426,sand=0xd9ae73,blue=0x256275;
 // Select dispersed rooms and keep the central access aisle clear at every doorway.
 const homes=C.plots.filter(p=>p.w>7&&p.d>6.5&&R(p.id,761)<(p.village?.52:.16));
 const doors=new Set(homes),names=['Dyer’s home','Basket maker’s home','Grain keeper’s home'];
 const visits=[];
 for(let [a,b,k] of [[610,470,0],[355,210,1],[566,198,2],[-234,525,1],[2400,950,0]]){
 let p=homes.filter(h=>!visits.includes(h)&&h.village===(a<0||a>1200)).sort((p,q)=>hypot(p.x-a,p.y-b)-hypot(q.x-a,q.y-b))[0];
 if(!p)continue;
 visits.push(p);p.job17=k;
 const name=visits.length<=3?names[k]:visits.length===4?'Western farmhouse':'East village home';
 C.views.push([name,p.x,p.y-p.d*.5+.96,0,.044,-.075]);
 C.sites.push([name,p.x,p.y,p.w/2,p.d/2,'An illustrative household. The open doorway faces south. Goods are stored around the edge to leave a space for work and meals.'])
 }
 C.houses17=homes.length;
 C.home17=(p,z,{box,face,drum},wall,roof)=>{
 if(!doors.has(p))return false;
 p.open17=true;
 const {x,y,w,d,h,id}=p,front=y-d/2,rear=y+d/2,u=x-w/2,v=x+w/2,t=p.job17??id%3;
 const solid=(a,b,l,m,c=wall)=>{box(a,b,z-1.42,l,m,h+1.42,c,5);C.block(a,b,l,m)};
 solid(x,rear,w,.26);
 box(x,y,z-1.36,w+.1,d+.1,1.445,0xb88856,3);
 for(let j of [-1,1]){
 solid(x+j*(w/2-.11),y,.26,d);
 solid(x+j*(w+1.86)/4,front,(w-1.86)*.5,.25);
 box(x+j*.952,front,z+.05,.14,.4,2.38,timber,6);
 box(x+j*(w*.322),front-.15,z+1.28,.91,.085,.9,0x39261c,10);
 for(let a of [-1,0,1])box(x+j*w*.322+a*.24,front-.201,z+1.28,.058,.091,.92,timber,6);
 box(x+j*w*.322,front-.24,z+2.18,1.18,.53,.091,sand,5)
 }
 box(x,front,z+2.36,1.92,.25,h-2.34,wall,5);
 box(x,front,z+2.29,2.38,.53,.186,timber,11);
 box(x,y,z+h,w+.55,d+.58,.21,roof,5);
 if(p.village){
 for(let j of [-1,1]){
 let a=w*.575,b=d*.57;
 let g=(a,b,c)=>[x+a,y+b,z+h+.2+c];
 face(g(-a,b*j,0),g(a,b*j,0),g(a*.68,0,1.71),g(-a*.68,0,1.71),0xae7943,7);
 face(g(j*a,-b,0),g(j*a,b,0),g(j*a*.68,0,1.71),g(j*a*.68,0,1.71),roof,7)
 }}
 for(let j of [-1,0,1])box(x,y+j*d*.351,z+h-.18,w,.164,.205,timber,6);
 box(x,y+.55,z+.099,2.94,2.41,.027,[blue,clay,grain][t],8);
 for(let j of [-1,1])box(x+j*1.31,y+.55,z+.13,.076,2.4,.024,sand,8);
 let bx=u+1.13,by=rear-1.79;
 for(let a of [-.56,.56])for(let b of [-1.06,1.06])box(bx+a,by+b,z+.05,.109,.109,.49,timber,6);
 box(bx,by,z+.49,1.32,2.34,.11,0xddbb87,8);
 box(bx,by+.82,z+.61,1.11,.44,.21,0xefdac0,8);
 box(bx,by-.58,z+.61,1.4,1.18,.08,t===0?clay:blue,8);C.block(bx,by,1.31,2.34);
 box(v-.76,y,z,.95,3.55,.73,timber,6);C.block(v-.76,y,.95,3.55);
 const dye=[0x882f1f,0x327280,0xc98025,0x7d482c];
 for(let i=0;i<4;i++){
 let a=v-.76,b=y-1.19+i*.78;
 if(t===0){
 for(let j=0;j<=i%3;j++)box(a,b,z+.74+j*.144,.86,.72,.136,dye[(i+j)%4],8)
 }else{
 drum(a,b,z+.74,.215,.49,t===1?0xc7954d:clay,t===1?7:5,8,.35);
 drum(a,b,z+1.234,.31,.062,t===1?0x55361f:grain,t===1?6:9,8,.28)
 }}
 for(let i=0;i<3;i++){
 let a=x+.94+i*.72,b=rear-.68;
 drum(a,b,z+.09,.29,.68,clay,5,8,.39);drum(a,b,z+.77,.39,.26,clay,5,8,.17);
 drum(a,b,z+1.03,.154,.012,0x402d1e,5,8)
 }
 C.block(x+1.66,rear-.68,2.14,.76);
 face([x-1.09,rear-.153,z+.82],[x+1.09,rear-.153,z+.82],[x+1.09,rear-.153,z+2.48],[x-1.09,rear-.153,z+2.48],t===0?clay:blue,8);
 box(x,rear-.2,z+2.44,2.58,.106,.106,timber,6);
 if(id%2===0)C.stations.push([x-.95,y+.64,t===0?'Weaver':'Resident',6,19]);
 return true
 };
 const stalls=[];
 C.detail17=(api,H)=>{
 const {box,drum,chunk}=api;
 stalls.length=0;
 for(let side of [-1,1])for(let i=0;i<14;i++){
 let x=610+side*(6.5+R(i,5))+.76*sin(i*1.24),y=432+i*7.36,z=H(x,y);
 stalls.push({x,y,z,side,i});
 if(i%3===1){
 chunk(x,y,5,130,()=>{
 for(let j of [-1,1]){
 let u=x-side*1.79,v=y+j*1.74;
 box(u,v,z+.91,.083,.094,1.37,timber,6);box(u,v,z+2.24,.41,.15,.07,grain,6)
 }
 })
 }}
 // Grain sacks, water stores and sun shades along the south approach.
 for(let [a,b] of [[459,145],[613,371],[299,412],[464,189]]){
 chunk(a,b,15,320,()=>{
 for(let i=0;i<5;i++){
 let x=a+(a>600?3.1:-5.1),y=b+i*.72;
 if(C.blocked(x,y))continue;
 let z=H(x,y);drum(x,y,z-.029,.28,.54,0xb78353,7,8,.34);drum(x,y,z+.51,.34,.17,sand,7,8,.083);
 C.block(x,y,.58,.58)
 }})
 }
 };
 // Roll the reed screens up at dawn. Merchants leave before the evening closing pass.
 C.daily17=(api,H,X,Y,t)=>{
 const {face,drum,box}=api;
 if(abs(X-610)<154&&abs(Y-480)<202){
 for(let {x,y,z,side,i} of stalls){
 let dx=x-X,dy=y-Y;
 if(dx*sin(yaw)+dy*cos(yaw)<-6||hypot(dx,dy)>147)continue;
 let shift=R(i,side)*.24,cover=max(0,min(1,max((6.06+shift-hour)*3,(hour-18.7-shift)*3)));
 if(cover>0){
 let a=x-side*2.43,h=z+2.59,b=h-2.52*cover;
 face([a,y-3.03,b],[a,y+3.03,b],[a,y+3.03,h],[a,y-3.03,h],i%2?0xa57341:0xb38959,17);
 box(a,y,b,.083,6.08,.085,timber,6)
 }else if(C.life&&i%2===1&&hypot(dx,dy)<24){
 let a=x-side*3.07,b=y+.52*sin(t*.43+i);
 if(!C.blocked(a,b))C.person15(api,a,b,H(a,b),'Visitor',550+i*3+side,side*1.57+.16*sin(.68*t+i),0,side<0?0x49666e:0xa74726,hypot(dx,dy))
 }
 }}
 if(C.life&&abs(X-254)<32&&abs(Y-546)<32){
 let a=t*.19,x=254.5+2.82*cos(a),y=546+6.7*sin(a),d=Math.atan2(-2.82*sin(a),6.7*cos(a));
 let u=x+1.8*sin(d)+.92*cos(d),v=y+1.8*cos(d)-.92*sin(d);
 const paceDistance=t*.19*4.966+.957*sin(.38*t)-.048*sin(.76*t);
 C.person15(api,u,v,H(u,v),'Traveller',743,d,paceDistance*5.06+.75,0x9e4627,hypot(u-X,v-Y));
 const head=[x+1.24*sin(d),y+1.24*cos(d),H(x,y)+1.56];
 const hand=[u-.26*cos(d),v+.26*sin(d),H(u,v)+.96];
 let prev=head;
 for(let j=1;j<=6;j++){
 let q=j/6,pt=head.map((value,i)=>value*(1-q)+hand[i]*q-(i===2?.21*sin(Math.PI*q):0));
 const offset=a=>[a[0]+.018*cos(d),a[1]-.018*sin(d),a[2]+.014];
 face(prev,pt,offset(pt),offset(prev),0xa46e39,0);prev=pt
 }
 }
 if(hour<6.1||hour>18.6){
 for(let p of homes){
 let x=p.x,y=p.y;
 if(hypot(X-x,Y-y)>39)continue;
 const z=H(x,y);
 if(hour>21||hour<5){
 let b=y-p.d*.5-.18;
 face([x-.88,b,z],[x+.88,b,z],[x+.88,b,z+2.3],[x-.88,b,z+2.3],0x905b32,17);
 }else{
 drum(x+.98,y+.52,z+.141,.21,.128,clay,5,8,.29);
 drum(x+.98,y+.52,z+.27,.096,.18+.047*sin(t*9+p.id),0xffb917,4,6,.005)
 }
 }}
 };
})();
