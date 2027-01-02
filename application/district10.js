'use strict';
// Paged vertex writer avoids the large temporary JS number arrays during load.
class Geometry10{
 constructor(){this.pages=[];this.length=0;this.size=9*65536}
 push(x,y,z,r,g,b,u,v,k){let i=this.length%this.size,n=(this.length/this.size)|0;if(i===0&&!this.pages[n])this.pages[n]=new Float32Array(this.size);let p=this.pages[n];p[i]=x;p[i+1]=y;p[i+2]=z;p[i+3]=r;p[i+4]=g;p[i+5]=b;p[i+6]=u;p[i+7]=v;p[i+8]=k;this.length+=9}
 values(){if(!this.length)return new Float32Array(0);if(this.length<=this.size)return this.pages[0].subarray(0,this.length);let v=new Float32Array(this.length);for(let i=0;i*this.size<this.length;i++)v.set(this.pages[i].subarray(0,Math.min(this.size,this.length-i*this.size)),i*this.size);return v}
}
function sun10(g,main,buffer,chunks){
 const program=(vs,fs)=>{
 let p=g.createProgram();
 for(let [t,s] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){
 let q=g.createShader(t);g.shaderSource(q,'#version 300 es\nprecision highp float;\n'+s);g.compileShader(q);
 if(!g.getShaderParameter(q,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(q));g.attachShader(p,q);g.deleteShader(q)
 }
 g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p));return p
 };
 const caster=program('layout(location=0) in vec3 p;uniform mat4 M;void main(){gl_Position=M*vec4(p,1.);}','void main(){}');
 const floorProgram=program('out vec2 uv;void main(){uv=vec2(gl_VertexID==1?2.:0.,gl_VertexID==2?2.:0.);gl_Position=vec4(uv*2.-1.,0.,1.);}',`
 in vec2 uv;uniform highp sampler2D terrain;uniform highp sampler2D roof;uniform vec3 eye;uniform vec4 lens;uniform float horizon;uniform mat4 M;out vec4 outputColor;
 void main(){
 float z=texture(terrain,vec2(uv.x,1.-uv.y)).r;
 if(z>205.)discard;
 vec2 xy=eye.xy+z*(lens.xy+vec2(lens.y,-lens.x)*(uv.x*2.-1.)/lens.z);
 vec3 q=(M*vec4(xy,eye.z+z*(uv.y*2.-1.-horizon)/lens.w,1.)).xyz*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));if(edge>.496)discard;
 float a=0.;
 for(int i=0;i<4;i++){vec2 o=(vec2(i%2,i/2)-.5)/vec2(textureSize(roof,0));a+=step(texture(roof,q.xy+o).r+.0026,q.z);}
 a*=.109*(1.-smoothstep(.39,.49,edge));outputColor=vec4(vec3(.055,.052,.074)*a,a);
 }`);
 const tex=g.createTexture(),fb=g.createFramebuffer(),size=1536;
 g.activeTexture(g.TEXTURE1);g.bindTexture(g.TEXTURE_2D,tex);
 g.texStorage2D(g.TEXTURE_2D,1,g.DEPTH_COMPONENT24,size,size);
 for(let k of [g.TEXTURE_MAG_FILTER,g.TEXTURE_MIN_FILTER])g.texParameteri(g.TEXTURE_2D,k,g.NEAREST);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.framebufferTexture2D(g.FRAMEBUFFER,g.DEPTH_ATTACHMENT,g.TEXTURE_2D,tex,0);
 g.drawBuffers([g.NONE]);g.readBuffer(g.NONE);
 let ok=g.checkFramebufferStatus(g.FRAMEBUFFER)===g.FRAMEBUFFER_COMPLETE;
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.activeTexture(g.TEXTURE0);
 let u=(p,k)=>g.getUniformLocation(p,k);
 for(let p of [floorProgram,main]){g.useProgram(p);g.uniform1i(u(p,'roof'),1)}
 g.uniform1i(u(main,'upgraded'),1);
 let last='',M;
 return (x,y,z,W,L,day,key)=>{
 let on=ok&&City10.shadows&&zoom<130&&day>.34;
 g.uniform1f(u(main,'shadeOn'),on?1:0);
 if(!on)return;
 let a=Math.round(x/20)*20,b=Math.round(y/20)*20,t=Math.round(hour*6)/6,tag=[key,a,b,t,window.Lodi?.state.day].join();
 if(last!==tag){
 let theta=(t-6)*Math.PI/12;
 const solar=window.Lodi?.sunAt(t);
 let ax=solar?.east??Math.cos(theta),ay=solar?.north??-.42,az=Math.max(solar?.up??Math.sin(theta),solar ? .10 : .32),l=Math.hypot(ax,ay,az);
 ax/=l;ay/=l;az/=l;let r=Math.hypot(ax,ay),ux=-ay/r,uy=ax/r;
 const rows=[[ux/110,uy/110,0],[-uy*az/110,ux*az/110,r/110],[-ax/175,-ay/175,-az/175]];
 M=new Float32Array(16);M[15]=1;rows.forEach(([i,j,k],n)=>{M[n]=i;M[n+4]=j;M[n+8]=k;M[n+12]=-i*a-j*b-k*z});
 g.useProgram(caster);g.uniformMatrix4fv(u(caster,'M'),false,M);
 g.bindFramebuffer(g.FRAMEBUFFER,fb);g.viewport(0,0,size,size);g.clear(g.DEPTH_BUFFER_BIT);
 for(let c of chunks)if(Math.abs(c.x-a)<170+c.r&&Math.abs(c.y-b)<170+c.r&&c.r<1800)g.drawArrays(g.TRIANGLES,c.start,c.n);
 g.bindFramebuffer(g.FRAMEBUFFER,null);g.viewport(0,0,W,L);last=tag
 }
 let p=floorProgram;g.useProgram(p);g.uniformMatrix4fv(u(p,'M'),false,M);
 g.uniform3f(u(p,'eye'),x,y,z+zoom);g.uniform4f(u(p,'lens'),Math.sin(yaw),Math.cos(yaw),2*f/w,2*f/h);
 g.uniform1f(u(p,'horizon'),-2*f*Math.tan(pitch)/h);g.disable(g.DEPTH_TEST);g.drawArrays(g.TRIANGLES,0,3);g.enable(g.DEPTH_TEST);
 g.useProgram(main);g.uniformMatrix4fv(u(main,'lightMatrix'),false,M)
 }
}
function district10({box,face,drum,chunk},H){
 const C=City10,{hash,block,stations}=C;
 C.blocks.clear();stations.length=0;
 const red=0xb05731,cream=0xe5c898,tan=0xc69362,rock=0x987157,wood=0x6a3a21,gold=0xe7b552,black=0x352522;
 const cloth=[0xb8371c,0x245567,0xe79425,0x853349,0x28756a,0xdaa445];
 const homes=[0xe9c89c,0xd7a76f,0xd69968,0xca8859,0xe0bd83,0xebd8aa];
 const pad=(x,y,z,w,d,c=tan)=>box(x,y,z-.74,w,d,.80,c,3);
 const solid=(x,y,z,w,d,h,c,k=5)=>{block(x,y,w,d);box(x,y,z,w,d,h,c,k)};
 function pot(x,y,z,r,c=red){drum(x,y,z,r*.66,r*1.06,c,0,8,r);drum(x,y,z+r*1.06,r,r*.75,c,0,8,r*.46);drum(x,y,z+r*1.81,r*.57,.09,c);drum(x,y,z+r*1.81+.092,r*.42,.01,black)}
 function column(x,y,z,h,r=.31,col=tan){
 block(x,y,r*1.8,r*1.8);
 box(x,y,z,2.7*r,2.7*r,.32,col,1);drum(x,y,z+.31,r*1.23,.33,cream,0,8,r);
 drum(x,y,z+.6,r,h-1.27,col,5,8,r*.81);
 drum(x,y,z+h-.68,r*.9,.36,cream,0,8,r*1.68);
 box(x,y,z+h-.33,4*r,3.3*r,.35,col,5)
 }
 function hall(x,y,z,w,d,h,n,m){
 for(let i=0;i<n;i++)for(let j=0;j<m;j++)column(x-w/2+i*w/(n-1),y-d/2+j*d/(m-1),z,h);
 for(let j of [-1,1]){box(x,y+j*d/2,z+h,w+1,.68,.48,wood,6);box(x+j*w/2,y,z+h,.68,d+.9,.48,wood,6)}
 for(let i=0;i<4;i++)box(x,y,z+h+.38+i*.22,w+3-i*.77,d+3-i*.77,.24,[tan,cream,red,cream][i],5);
 for(let j of [-1,1])for(let i=0;i<w;i+=1.5)box(x-w/2+i,y+j*(d/2+.33),z+h+.09,.25,2.12,.3,red,5)
 }
 function flag(x,y,z,h){
 drum(x,y,z,.069,h,wood);
 face([x,y,z+h],[x+2.7,y+.31,z+h-.55],[x+1.5,y+.21,z+h-.94],[x,y,z+h-1.22],0xe2491e,8)
 }
 function room(x,y,z,w,d,h,wall=cream){
 solid(x,y,z-.55,w,d,h+.55,wall);box(x,y,z+h,w+.8,d+.8,.36,red,5);
 box(x,y,z+.04,w+.1,d+.1,.53,rock,1);
 for(let side of [-1,1]){
 box(x,y+side*(d/2+.04),z+.05,1.63,.15,2.33,wood,6);
 box(x,y+side*(d/2+.15),z+2.36,2.26,.57,.21,tan,5);
 for(let i of [-1,1])box(x+i*w*.29,y+side*(d/2+.02),z+1.45,1.02,.13,1.12,black,6)
 }}
 function lamp(x,y,z){if(C.fire18)return C.fire18.post({box,drum},x,y,z);drum(x,y,z,.105,2.12,wood);drum(x,y,z+2.1,.12,.24,0x86623b,0,7,.35);drum(x,y,z+2.34,.15,.41,0xffbd50,4,6,.01)}
 chunk(644,614,74,3300,()=>{
 let z=H(644,614);
 pad(644,614,z,90,70,0xc8a17b);
 for(let i of [-1,1]){
 let a=644+40*i;solid(a,614,z,9,68,5.9,tan,1);
 for(let j=0;j<5;j++){let y=587+13*j;room(a-i*2,y,z,10,10,6.25,j%2?tan:cream);box(a-i*7.1,y,z,.25,2.15,3,wood,6)}
 for(let j=-4;j<=4;j++)column(a-i*11,614+j*7,z,4.35);
 box(a-i*8,614,z+4.28,9,67,.4,red,5);
 room(644+20*i,582,z,31,6,4.75,tan);room(644+19*i,644,z,32,9,6.1);
 hall(644+i*22,617,z,9,5,4,3,2);
 lamp(644+i*5.8,593,z);lamp(644+i*6,586,z);
 for(let y of [582,645])flag(a,y,z+6.4,5.1)
 }
 hall(644,608,z+.38,30,14,6.25,8,4);
 box(644,608,z,33,16,.38,tan,1);
 for(let i=0;i<3;i++)box(644,599-i*.59,z,17,1,.36-i*.12,cream,5);
 hall(644,580,z,8,4,5.2,2,2);hall(644,642,z,8,7,5.3,2,2);
 box(644,608,z+8,20,10,.5,tan,1);
 for(let i of [-1,1])for(let j of [-1,1])column(644+8*i,608+3*j,z+8.5,3.2);
 box(644,608,z+11.66,19,9,.45,cream,5);box(644,608,z+12.08,18,8,.29,red,5);
 flag(644,608,z+12.3,6);
 for(let i of [-1,1]){box(644+9*i,601,z+4.2,2.1,.14,2.6,0x9e3023,8);box(644+9*i,601,z+4.29,2.13,.17,.14,gold)}
 for(let j=0;j<9;j++)stations.push([624+j*4.9,594+(j%3)*2,'Scribe',8,17]);
 for(let x of [639,649])stations.push([x,578,'Guard',0,24])
 });
 function shrine(x,y,k,col){
 let z=H(x,y);
 pad(x,y,z,41*k,24*k,0xcda878);
 let a=x-8*k,u=9*k;
 const plinth=z;
 if(C.temple18){
 C.temple18.room({box,face,drum},x,z,col);
 z+=Math.max(0,3.66-4.6*k)
 }else solid(a,y,z,u,u,5.4*k,col,1);
 for(let i=0;i<5;i++)box(a,y,z+(4.6+.29*i)*k,u+(.6+i*.25)*k,u+(.6+i*.25)*k,.32*k,i%2?cream:col,5);
 for(let i=0;i<24;i++){
 let t=i/24,r=k*(4.75*Math.pow(1-t, .64)+.42),h=z+k*(6+i*.69);
 for(let ratio of [.39,.73,1]){
 let w=2*r*ratio,d=2*r*(1.45-ratio*.72);
 box(a,y,h,w,d,.74*k,i%5?col:cream,5,.09*k);box(a,y,h,d,w,.74*k,i%5?col:cream,5,.09*k)
 }}
 for(let s of [-1,1])for(let m of [-1,1]){
 let bx=a+s*3.8*k,by=y+m*3.8*k;
 for(let j=0;j<9;j++)box(bx,by,z+(5+j*.68)*k,(3.6-j*.34)*k,(3.6-j*.34)*k,.7*k,j%3?col:cream,5);
 drum(bx,by,z+11.1*k,.72*k,.8*k,gold,0,10,.07*k)
 }
 drum(a,y,z+22.5*k,1.8*k,.83*k,cream,0,20,1.5*k);
 for(let i=0;i<16;i++)drum(a+1.45*k*Math.sin(i*Math.PI/8),y+1.45*k*Math.cos(i*Math.PI/8),z+22.4*k,.32*k,.95*k,cream,0,6,.25*k);
 drum(a,y,z+23.2*k,.82*k,1.85*k,gold,0,10,.08*k);flag(a,y,z+24.9*k,3*k);
 z=plinth;
 hall(x+3*k,y,z,9*k,9*k,Math.max(3.1,4.5*k),4,C.temple18&&k<.8?2:4);
 for(let i=0;i<8;i++)box(x+3*k,y,z+Math.max(3.1,4.5*k)+1.23+i*.44*k,(11-i*1.15)*k,(11-i*1.15)*k,.45*k,i%2?tan:cream,5);
 for(let i of [-1,1]){
 for(let j=-3;j<=3;j++)column(x+j*4.8*k,y+i*10.8*k,z,3,.21);
 box(x,y+10.8*k*i,z+3,32*k,1.92,.3,col,5);lamp(x+10*k,y+3.42*i*k,z)
 }
 for(let j=0;j<4;j++)stations.push([x+11*k,y+(j-1.5)*2,'Visitor',C.temple18?6:5,C.temple18?18:20])
 }
 chunk(868,248,53,3200,()=>{shrine(868,248,1,0xd39b62);block(886,248,.5,.5,'pillar')});
 chunk(539,382,32,1850,()=>shrine(539,382,.45,0xb86a3c));
 chunk(469,555,37,1850,()=>shrine(469,555,.58,0xdaba91));
 chunk(610,480,81,1260,()=>{
 for(let side of [-1,1])for(let i=0;i<14;i++){
 let x=610+side*(6.5+hash(i,5)),y=432+i*7.36,z=H(x,y),c=cloth[(i+(side+1))%6];
 if(C.craft){x+=.76*Math.sin(i*1.24);z=H(x,y)}
 room(x+side*6,y,z,5.8,6.75,4.05+hash(i,51)*1.8,homes[i%6]);
 for(let a of [-1,1])for(let b of [-1,1])box(x+a*2.17,y+b*2.8,z-.42,.14,.14,3.47+a*side*.4,wood,6);
 let p=(a,b,h)=>[x+a*side,y+b,z+h+(C.craft?.14*Math.cos(i+side)+.23*Math.pow(b/3,2):0)];
 for(let j=0;j<8;j++){
 let v=-3.05+j*.765,color=j%4?c:0xf7dba2;
 face(p(-2.6,v,2.61),p(3.3,v,3.61),p(3.3,v+.77,3.61),p(-2.6,v+.77,2.61),color,8);
 face(p(-2.6,v,2.61),p(-2.6,v+.77,2.61),p(-2.6,v+.77,2.37),p(-2.6,v,2.37),color,8);
 }
 solid(x-side*1.23,y,z-.28,1.3,4.85,1.11,wood,6);
 for(let j=0;j<5;j++){
 let a=x-side*1.23,b=y-1.82+j*.9;
 if(i%3===0)pot(a,b,z+.84,.3);
 else if(i%3===1)for(let l=0;l<3;l++)box(a,b,z+.84+l*.14,1.18,.8,.15,cloth[(j+l)%6],8);
 else{drum(a,b,z+.84,.31,.33,wood,6,8,.41);drum(a,b,z+1.17,.41,.27,[gold,red,0x678235][j%3],9,8,.05)}
 }
 if(i%2===0)lamp(x-side*2.3,y-2.98,z);
 stations.push([x,y,['Potter','Weaver','Grain seller'][i%3],6,19]);
 }
 for(let i=0;i<6;i++){let y=437+i*17,z=H(610,y);
 for(let j=-4;j<5;j++){let x=610+j;let a=z+3.28+.036*j*j;face([x,y,a],[x+1,y,z+3.28+.036*(j+1)**2],[x+.48,y+.07,a-.5],[x+.48,y+.07,a-.5],cloth[(j+4+i)%6],8)}}
 });

 for(let i of [5,6,7,8,10,12]){let [,x,y,u,v]=C.sites[i],z=H(x,y);
 chunk(x,y,65,1550,()=>{
 if(i!==12)pad(x,y,z,2*u,2*v);
 if(i===5){
 for(let j of [-1,1]){
 hall(x+j*14,y,z,13,12,3.6,3,2);
 for(let a=0;a<16;a++)pot(x+j*(10+a%4*1.51),y-4+Math.floor(a/4)*2.4,z+.06,.27+hash(a,3)*.35);
 drum(x+j*7,y+13,z,2.7,3.2,red,1,12,1.67);block(x+j*7,y+13,4,4);drum(x+j*7,y+13,z+3.22,1.34,.04,black);
 stations.push([x+j*7,y-1,'Potter',6,18])
 }}else if(i===6){
 for(let j of [-1,1])for(let k of [-1,0,1]){room(x+18*j,y+k*16,z,20,10,4.2);stations.push([x+6*j,y+k*16,'Guard',0,24])}
 }else if(i===7){
 for(let j of [-1,1]){
 hall(x+j*14,y,z,10,24,3.5,3,7);
 if(C.stalls17){C.stalls17({box,face,drum},x,y,z,j);continue}
 for(let a=-2;a<=2;a++){
 let u=x+j*12,v=y+4*a;
 box(u,v,z+1.01,.72,1.85,.73,0x824a29);
 for(let l of [-1,1])for(let k of [-1,1])box(u+l*.27,v+k*.71,z,.13,.16,1.14,black);
 drum(u,v-.67,z+1.28,.37,.87,0x7b4028,0,7,.21);box(u,v-.98,z+1.88,.45,.86,.4,0x88492a);
 for(let l of [-1,1])box(u+l*.16,v-.83,z+2.18,.08,.12,.27,black)
 }
 for(let a of [.53,1.15])box(x+j*8,y,z+a,.19,25,.16,wood,6);
 stations.push([x+6*j,y,'Groom',5,20])
 }}else if(i===8){
 for(let j of [-1,1])for(let a of [-1,1]){let b=x+j*11,d=y+a*7;drum(b,d,z,4.55,5,tan,5,12,4.65);drum(b,d,z+5,5.3,3.3,0xa86a31,6,12,.34);block(b,d,8,8)}
 }else if(i===10){hall(x,y+12,z,25,8,4.1,6,3);for(let j=-4;j<=4;j++)stations.push([x+j*1.68,y+6,'Resident',7,19])}
 else for(let s of [-1,1])for(let a of [.6,1.2]){
 box(x+s*17,y,z+a,.18,34,.15,wood);box(x,y+17*s,z+a,34,.18,.15,wood);
 for(let j=-16;j<=16;j+=4){box(x+j,y+s*17,z,.18,.18,1.46,wood);box(x+s*17,y+j,z,.18,.18,1.46,wood)}
 }
 })
 }
 // Gates retain the actual V7 thresholds. Keep rooms clear of the stair tracks.
 for(let e of Kot.gates){
 let m=e.l/2,[x,y]=e.at(m),z=e.base;
 chunk(x,y,58,630,()=>{
 for(let j of [-1,1]){
 let rect=(s,t,h,w,d,l,c,k=1)=>{let [u,v]=e.at(m+j*s,t);box(u,v,z+h,e.u?w:d,e.u?d:w,l,c,k)};
 rect(10,14.4,-.3,7.8,.42,3.34,rock);rect(13.52,11,-.32,.5,6.65,3.35,rock);
 rect(6.5,13.2,-.33,.41,2.12,3.37,tan);
 rect(10,11,3.43,7.8,7.26,.24,tan,5);
 for(let a of [7.52,12.48])rect(a,8.23,0,.41,.46,3,cream,5);
 rect(10,8.28,2.56,6.5,.45,.44,wood,6);
 rect(11,12.88,.12,3,1.27,.48,wood,6);
 for(let i of [0,1,2,3])rect(8+1.1*i,14.04,1.28,.34,.28,.65,black,6);
 for(let a of [9,11,13])rect(a,-7.1,4.54,1.09,1.12,.62,cream,5);
 for(let a of [7.2,8.8,10.5,12])rect(a,-7.12,2.58,.23,.51,1.35,black,6);
 rect(9.84,-7.3,5.04,7.38,1.52,.37,tan);
 for(let i=0;i<4;i++){let [u,v]=e.at(m+j*(8.9+i),7.4);pot(u,v,z,.32)}
 }
 for(let j=-3;j<=3;j++)rectTop(j);
 function rectTop(j){const [u,v]=e.at(m+j*1.32,-6.43);
 box(u,v,z+7.68,e.u?.98:.34,e.u?.34:.98,2.45,j%2?0x9d3222:0xd07728,8);
 box(u,v,z+7.77,e.u?1:.39,e.u?.39:1,.11,gold)}
 })
 }
  C.step=(x,y)=>Math.abs(x-644)<16.5&&y>=598&&y<=616?Math.min(.38,(y-598)*.2):0;
 if(C.temple18){const step=C.step;C.step=(x,y)=>C.temple18.step(x,y)||step(x,y)}
 function tree(x,y,r,id){
 if(C.tree15)return C.tree15({face,box,drum},H,x,y,r,id);
 let z=H(x,y);
 drum(x,y,z-.42,.3,r+1.05,wood,6,6,.14);
 for(let i=0;i<4;i++){let a=i*1.57+id,b=x+Math.cos(a)*r*.4,d=y+Math.sin(a)*r*.4,m=r*(.5+hash(i,id)*.34),k=z+r*.7+hash(id,i);
 let col=[0x52602b,0x667633,0x78803a,0x596929][i];
 drum(b,d,k,m*.39,m*.86,col,9,6,m);drum(b,d,k+m*.86,m,m*.84,col,9,6,.12)}
 }
 chunk(777,659,68,1350,()=>{for(let i=-3;i<=3;i++)if(i)for(let j=-3;j<=3;j++)tree(777+i*9,659+j*11,2.5+hash(i,j)*1.2,i*8+j)});
 for(let group of C.groups.values()){
 let {x,y,plots}=group;
 chunk(x,y,60,3300,()=>{
 for(let p of plots){
 let {x,y,w,d,h,id,style:s}=p,z=H(x,y),wall=homes[s],roof=s%2?0x98613a:0xb68c62;
 if(C.home17&&C.home17(p,z,{box,face,drum},wall,roof)){p.z=z;continue}
 p.z=z;solid(x,y,z-1.39,w,d,h+1.39,wall);
 if(C.craft&&id%4===1&&!p.village){box(x-w*.27,y+d*.22,z+h,w*.47,d*.48,2.7,wall,5);box(x-w*.27,y+d*.22,z+h+2.64,w*.55,d*.54,.26,roof,5)}
 if(s===1||p.village){
 let a=w*.57,b=d*.57,f=(i,j,l)=>[x+i,y+j,z+h+l];
 for(let k of [-1,1]){
 face(f(-a,k*b,0),f(a,k*b,0),f(a*.64,0,2),f(-a*.64,0,2),roof,6);
 face(f(k*a,b,0),f(k*a,-b,0),f(k*a*.64,0,2),f(k*a*.64,0,2),roof,6)}
 }else{box(x,y,z+h,w+.67,d+.67,.26,roof,5);if(s===4)box(x+w*.19,y+.63,z+h+.22,w*.49,d*.58,1.92,wall,5)}
 if(id%5===0)stations.push([x,y-d*.5-1.22,'Resident',6,19]);
 }
 });
 chunk(x,y,60,155,()=>{
 for(let {x,y,z,w,d,h,style:s,id,open17} of plots){
 if(open17)continue;
 if(C.craft&&id%3===1){
 box(x,y+d*.5+.68,z-.72,w+.66,.31,2.14,wall15(s),5);box(x-w*.5,y,z-.74,.25,d+1.35,2,wall15(s),5);
 block(x,y+d*.5+.68,w+.66,.31);block(x-w*.5,y,.25,d+1.35)
 }
 function wall15(s){return homes[(s+2)%6]}
 let b=y-d/2;
 box(x,b,z-.18,1.46,.11,2.44,wood,6);
 box(x,b-.23,z+2.21,1.98,.66,.22,red,5);
 for(let side of [-1,1]){box(x+side*w*.32,b,z+1.28,.83,.15,.93,0x56321f,10);box(x+side*w*.32,b-.1,z+2.21,1.1,.51,.11,wood,6)}
 box(x,y,z-.53,w+.11,d+.12,1.02,rock,1);
 if(s%2===0){box(x,b-.76,z+2.52,w*.79,1.75,.16,0x96683e,6);for(let j of [-1,1])box(x+j*w*.33,b-1.35,z-.38,.14,.14,2.93,wood,6)}
 if(s===2)pot(x+1.32,b-.61,H(x+1.32,b-.61),.35);
 if(s===0||s===3){
 let u=x+w*.49,v=y+.12;
 box(u,v,z+h*.5,.16,d,h*.76,0xd8ad83,5);
 box(u+.08,v,z+1.35,.11,1.23,.94,wood,6);
 box(u+.24,v,z+2.34,.66,1.54,.18,red,5);
 for(let i of [-1,1])box(x+i*w*.43,b-.24,z+h-.26,.14,.91,.15,wood,6)
 }
 if(s===5){box(x,b,z+h+.42,w,.43,.59,tan,5);box(x,y+d/2,z+h+.42,w,.43,.59,tan,5)}
 if(s===3)box(x,b-.32,z+2.62,w*.68,.47,.29,0xb94b28,5);
 }
 });
 }
 for(let i=0;i<340;i++){
 let x=172+hash(i,73)*935,y=121+hash(i,71)*739;
 if(!C.inside(x,y)||C.sites.some(([,a,b,w,d])=>Math.abs(x-a)<w+4&&Math.abs(y-b)<d+4)||Kot.roads.some(([a,b,w])=>C.distance(x,y,a,b)<w/2+3)||C.plots.some(p=>Math.abs(x-p.x)<p.w/2+2&&Math.abs(y-p.y)<p.d/2+2)||Kot.edges.some(e=>C.distance(x,y,e.at(0),e.at(e.l))<28))continue;
 chunk(x,y,9,1160,()=>tree(x,y,2.2+hash(i,86)*2.1,i))
 }
}
function daily10({box,face,drum},H,X,Y){
 const C=City10;
 if(C.pillar&&Math.hypot(X-886,Y-248)<850){
 let z=H(886,248);drum(886,248,z,.215,5.39,0x493730,0,12,.165);
 for(let j=0;j<5;j++)drum(886,248,z+5.39+.14*j,.24+j%2*.083,.14,0x564335,0,12,.29)
 }
 if(!C.life){C.visible=0;C.trade='';return}
 if(!C.population){
 C.population=C.plots.filter(p=>!p.village).map((p,i)=>({home:p,people:i<321?6:5,work:i%14}));
 C.stock=[24,18,12];C.lastDelivery=0
 }
 const tradeOpen=hour>=6&&hour<19;
 if(tradeOpen&&elapsed-C.lastDelivery>4){
 C.lastDelivery=elapsed;let i=Math.floor(elapsed/4);
 C.stock=C.stock.map((n,j)=>n<=4?n+19:Math.max(0,n-1-(i+j)%2));
 }
 C.trade=tradeOpen?'Market stock · '+C.stock[0]+' grain sacks, '+C.stock[1]+' pots, '+C.stock[2]+' cloth rolls.':'';
 if(tradeOpen&&Math.abs(X-610)<115&&Math.abs(Y-483)<150){
 for(let j=0;j<3;j++)for(let n=0;n<C.stock[j];n++){
 let x=600+(n%3)*.51,y=446+j*7+Math.floor(n/3)%4*.58,z=H(x,y)+Math.floor(n/12)*.54;
 if(j===0)drum(x,y,z,.22,.53,0xc19a59,0,6,.17);
 else if(j===1)drum(x,y,z,.24,.41,0xbe682f,0,7,.15);
 else box(x,y,z,.44,.49,.45,n%2?0x207476:0xa93922,8)
 }}
 
 let count=0,limit=[36,70,115][detail],day=hour>=6&&hour<19,radius=detail===0?110:180;
 let coats=[0xa73d20,0x31686b,0xe7ca8d,0xc48b2d,0x98425b,0x707950,0x4f5e79,0xdcd5ab];
 function person(x,y,role,i,angle,phase){
 if(count>=limit||Math.abs(x-X)>radius||Math.abs(y-Y)>radius||C.blocked(x,y))return;
 let dx=x-X,dy=y-Y,d=dx*Math.sin(yaw)+dy*Math.cos(yaw);
 if(d<-.5||Math.abs(dx*Math.cos(yaw)-dy*Math.sin(yaw))>d*.77+1.7)return;
 let z=H(x,y)+C.step(x,y),t=Math.sin(phase),a=Math.sin(angle),b=Math.cos(angle),c=role==='Guard'?0x963729:coats[i%8],skin=i%2?0xa86542:0x86472b;
 count++;
 if(C.person15){C.person15({box,face,drum},x,y,z,role,i,angle,phase,c,d);return}
 if(d>(detail?38:21)){box(x,y,z,.43,.4,1.4,c);box(x,y,z+1.4,.33,.33,.35,skin);return}
 for(let j of [-1,1]){
 let u=x+j*.118*b,v=y-j*.118*a;
 box(u+j*a*t*.136,v+j*b*t*.136,z,.16,.15,.53,0xdcb685);
 box(u+j*a*t*.063,v+j*b*t*.063,z+.39,.19,.2,.46,0xf4d9a5);
 box(u+j*.134*b-j*a*t*.13,v-j*.134*a-j*b*t*.13,z+.79,.113,.126,.52,skin)
 }
 drum(x,y,z+.58,.31,.4,i%3?0xe8c894:c,0,7,.22);
 drum(x,y,z+.96,.21,.48,c,8,7,.266);
 drum(x,y,z+.91,.25,.117,0x743824,0,7,.23);
 drum(x,y,z+1.4,.155,.31,skin,0,8,.176);
 drum(x,y,z+1.65,.2,.16,i%3?0xf3c977:0x39251c,0,8,.164);
 if(role==='Water carrier'||role==='Porter'){
 drum(x,y,z+1.81,.125,.19,0xb96832,0,9,.248);drum(x,y,z+2,.248,.23,0xae5d30,0,9,.11)
 }
 if(d<26){
 box(x+a*.165,y+b*.165,z+1.52,.072,.071,.083,skin);
 for(let j of [-1,1]){box(x+a*.15+j*b*.073,y+b*.15-j*a*.073,z+1.59,.038,.039,.029,0x261a16);
 box(x+j*.118*b+j*a*t*.136,y-j*.118*a+j*b*t*.136,z,.18,.21,.064,0x543b28)}
 drum(x,y,z+.86,.26,.056,0xe6b054,0,7,.26);
 }
  if(role==='Guard')box(x+.34,y,z,.043,.044,2.28,0x62391e)
 }
 let i=0;
 for(let trip of C.trips){
 const {who,speed,begin,end,points,lengths,total}=trip;
 if(hour<begin||hour>=end)continue;
 let n=Math.ceil(total/(trip.spacing||(who==='Merchant'?8:23)));
 for(let j=0;j<n;j++){
 let id=i++,resident=C.population[(id*47)%C.population.length],s=(elapsed*speed+2*total*(j+.22)/n+id*2.35+hour*3+resident.work*.35)%(2*total),back=s>total;
 if(back)s=2*total-s;
 let k=1;while(k<lengths.length-1&&s>lengths[k])k++;
 let [x,y]=points[k-1],[u,v]=points[k],r=(s-lengths[k-1])/(lengths[k]-lengths[k-1]),a=Math.atan2(u-x,v-y)+(back?Math.PI:0);
 let lane=C.craft?.74+C.hash(id,11)*.92+.15*Math.sin(elapsed*.65+id):.71;
 person(x+(u-x)*r+lane*Math.cos(a),y+(v-y)*r-lane*Math.sin(a),who,id+resident.people,a,elapsed*speed*5+id)
 }}
 for(let [x,y,who,begin,end] of C.stations){
 if(hour>=begin&&hour<end){
 let a=x<610?1.57:-1.57;
 if(C.stalls17){
 if(who==='Groom')a=3.14;
 if(who==='Resident'||who==='Traveller'||who==='Visitor')a+=.44*Math.sin(.54*elapsed+i);
 if(who==='Scribe')a=3.14;
 }
 person(x,y,who,i++,a,.17*Math.sin(elapsed+i))
 }
 }
 C.visible=count
}

