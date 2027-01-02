'use strict';
function masonry7(scene=null){
const town=typeof City10==='object'?City10:null;
const canvas=document.createElement('canvas');cv.after(canvas);canvas.id='fort7';
canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100vw;height:100vh';
const gl=canvas.getContext('webgl2',{alpha:true,antialias:false});
if(!gl)throw Error('3D buildings require WebGL2');
const prog=gl.createProgram();
function shader(type,src){
 const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+src);gl.compileShader(s);
 if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s);gl.deleteShader(s)
}
shader(gl.VERTEX_SHADER,`
layout(location=0) in vec3 point;
layout(location=1) in vec3 tint;
layout(location=2) in vec3 uvk;
uniform vec3 eye;uniform vec4 lens;uniform float horizon;
uniform vec4 climate15;
out vec3 P,C,U;out float D;
void main(){
 vec3 a=point-eye;D=dot(a.xy,lens.xy);
 if(climate15.x>.5 && (uvk.z==13.||uvk.z==14.)){
 float bend=sin(point.x*.85+point.y*.55+climate15.y*1.6)+.36*sin(point.z*2.+climate15.y*2.8);
 a.x+=bend*(uvk.z==13.?.12:.046);a.z+=.035*bend;
 }
 if(uvk.z==16.)a.x+=uvk.y*(.083*sin(point.x*.8+point.y*.52+climate15.y*2.5)+.035*sin(point.y+climate15.y*3.));
 gl_Position=vec4(dot(a.xy,vec2(lens.y,-lens.x))*lens.z,horizon*D+a.z*lens.w,D*1.00003-.16,D);
 C=tint;U=uvk;P=point;
}`);
shader(gl.FRAGMENT_SHADER,`
uniform highp sampler2D terrain;
uniform vec2 viewport;uniform vec3 sun;uniform float daylight,clock7;
uniform int upgraded;
uniform int nLights18;
uniform vec4 fire18[6];
uniform vec4 climate15;
uniform vec3 eye;
float variation15(vec2 p){
 vec2 i=floor(p),u=fract(p);u=u*u*(3.-2.*u);
 vec4 n=fract(sin(vec4(0.,1.,57.,58.)+i.x+i.y*57.)*43758.545);
 return mix(mix(n.x,n.y,u.x),mix(n.z,n.w,u.x),u.y);
}
uniform float shadeOn;
uniform bool april;
uniform highp sampler2D roof;
uniform mat4 lightMatrix;
float shade(vec3 p){
 if(shadeOn<.5)return 1.;
 vec3 q=(lightMatrix*vec4(p,1.)).xyz*.5+.5;
 float edge=max(abs(q.x-.5),abs(q.y-.5));
 if(edge>.497||q.z<0.||q.z>1.)return 1.;
 float v=0.;
 for(int i=0;i<4;i++){
 vec2 o=(vec2(i%2,i/2)-.5)/vec2(textureSize(roof,0));
 v+=step(texture(roof,q.xy+o).r+.0019,q.z);
 }
 return 1.-.103*v*(1.-smoothstep(.41,.495,edge));
}
in vec3 P,C,U;in float D;out vec4 frag;
float hash(vec2 p){vec3 a=fract(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
void main(){
 vec2 uv=gl_FragCoord.xy/viewport;float z=texture(terrain,vec2(uv.x,1.-uv.y)).r;
 if(D>z+max(.4,z*.023))discard;
 vec3 c=C;float k=U.z;
 vec3 norm=normalize(cross(dFdx(P),dFdy(P)));
 float l=.68+.38*max(0.,dot(norm,sun));
 if(k>.5&&k<1.5){
 vec2 q=U.xy*vec2(1.28,2.85);float grit=hash(floor(q*19.));
 q.y+=.065*sin(q.x*3.8)+.048*grit;
 float row=floor(q.y);q.x+=hash(vec2(row,3.))*12.+.1*sin(q.y*4.)+.04*grit;
 vec2 a=fract(q);float b=hash(floor(q));float d=min(min(a.x,1.-a.x)*1.85,min(a.y,1.-a.y));
 float close=1.-smoothstep(60.,240.,D);
 c*=.96+close*((b-.5)*.45+(grit-.5)*.17+.15*sin(a.y*4.)-.44*(1.-smoothstep(.015,.079,d)));
 c.r+=.05*step(.81,b)*close;
 c*=.94+.06*sin(P.z*1.21+P.x*.7+P.y*.51);
 }else if(k>1.5&&k<2.5){
 c+=.035*sin(P.y*5.+clock7*1.4+sin(P.x*3.+clock7))+.02*sin(P.x*9.-clock7);
 l=1.;
 }else if(k>2.5&&k<3.5){
  float grit=hash(floor(P.xy*14.))-.5;
  c*=april?.985+grit*.20*(1.-smoothstep(8.,95.,D))+.07*(variation15(P.xy*.4)-.5):.985+.27*grit;
  l=1.;
 }
 else if(k>3.5)l=1.8/max(daylight,.25);
 if(upgraded==1){
 if(k>4.5){
 l=.67+.46*max(0.,dot(norm,sun));
 float grain=hash(floor(U.xy*32.));
 if(k<5.5){c*=.96+.09*grain+.043*sin(P.z*3.+sin(P.x+P.y));}
 else if(k<6.5){c*=.77+.18*grain+.14*sin(U.x*33.+sin(U.y*3.));}
 else if(k<7.5){c*=.91+.14*grain+.09*sin(U.y*19.);}
 else if(k<8.5){c*=.9+.10*grain+.1*step(.5,fract(U.x*3.));}
 else if(k<9.5){c*=.65+.5*grain;}
 else if(k<10.5){l=mix(2.7,.25,daylight);c*=1.+.09*sin(clock7*7.+P.x);}
 }
 if(k>1.5&&k<2.5){float a=sin(4.*P.x+clock7+sin(P.y*4.));c=mix(c,vec3(.88,.72,.48),.17+.11*a);c+=.12*pow(abs(a),22.);}
 if(k<3.5||k>4.5)l*=shade(P+norm*.092);
 c*=mix(vec3(.64,.76,1.12),vec3(1.12,1.06,.98),smoothstep(.22,.93,daylight));
 l=.18+.87*l;
 }
 if(april&&D<95.){
  float grain=variation15(P.xy*4.+P.z);
  float patina=variation15(P.xy*.43+vec2(P.z*.52,0.));
  if(k==1.||k==5.)c*=.88+.15*grain+.10*patina;
  if(k==1.)c=mix(c,vec3(.51,.41,.32),smoothstep(.72,.93,patina)*.36);
  if(k==8.)c*=.92+.08*cos(U.y*55.)+.11*grain;
 }
 c*=l*daylight;
 if(climate15.x>.5){
 float night=1.-smoothstep(.31,.8,daylight);
 float rain=climate15.z, dust=climate15.w;
 vec2 st=vec2(P.x+P.y*.87,P.z);
 float near15=1.-smoothstep(25.,100.,D);
 if(D<100.){
 float n=variation15(st*2.3);
 if(k==1.||k==5.){c*=.83+.25*n+.13*variation15(st*16.);
 c*=1.-.19*exp(-3.*max(.0,U.y));}
 if(k==3.){
 float rut=sin(17.*P.x+sin(P.y*.74)*.35);float sand=variation15(P.xy*1.38);
 c*=.81+.22*sand+.16*variation15(P.xy*7.)-.07*smoothstep(.7,1.,rut);
 c*=1.-rain*.27;c+=rain*.11*smoothstep(.51,.63,sand);
 }
 if(k==6.){c*=.84+.23*variation15(vec2(st.x*24.,st.y*1.5))+.09*n;}
 if(k==8.||k==14.){
 vec2 motif=abs(fract(U.xy*3.3)-.5);float mark=1.-smoothstep(.02,.075,abs(motif.x+motif.y-.38));
 c=mix(c,vec3(.98,.76,.38)*daylight,mark*.42*near15);
 c*=.91+.09*sin(U.y*84.)+.08*n;
 }
 if(k==11.){
 vec2 a=abs(fract(U.xy*vec2(2.4,2.4))-.5);
 float petal=cos(atan(a.y,a.x)*8.)*.09+.29;
 float line=abs(length(a)-petal);
 c*=.69+.33*smoothstep(.012,.052,line)+.1*n;
 }
 if(k==13.)c*=.78+.36*n+.24*variation15(st*9.);
 }
 if(k==15.){
  float furrow=P.x+.041*P.y+.11*sin(.156*P.y);
  float ridge=.5+.5*sin(furrow*8.97598);
  float rough=variation15(P.xy*.16);
  c*=.89+.24*rough+(.23*ridge-.19)*(1.-smoothstep(28.,120.,D));
  c*=1.-.15*rain;
 }
 if(k==16.){
  vec2 q=vec2(U.x*13.,U.y);
  float seed=hash(vec2(floor(q.x),floor(P.y*4.)));
  float top=.53+.47*seed;
  float t=q.y/top;
  float a=abs(fract(q.x)-.5);
  if(t>1.||a>(t>.75?.145+.11*sin(t*12.-9.):.07+.32*abs(sin(t*9.+seed*2.))*(1.-t)))discard;
  c*=.64+.34*t+.21*seed;
  if(t>.75)c+=vec3(.12,.095,.025)*daylight;
 }
 if(k==4.)c=mix(vec3(1.4,.36,.056),vec3(1.3,1.04,.43),.5+.48*sin(P.z*9.+clock7*7.+P.x*6.));
 if(D<26.&&abs(P.x-518.)<6.&&abs(P.y-698.42)<6.){
 float heat=exp(-length(P.xy-vec2(518.,698.42))*.73)*(.94+.06*sin(clock7*7.));
 c+=heat*vec3(.74,.28,.048);
 }
 if(k==10.)c=mix(vec3(.125,.079,.055),vec3(.99,.52,.15),night*.9);
 if(k==17.){
 float slat=fract(U.y*11.);
 c*=.83+.18*smoothstep(.0,.17,slat)+.075*sin(17.*P.y+5.*P.z);
 c*=1.-.42*step(.945,fract(U.x*1.3));
 }
 if(k==12.)c*=.72;
 if(night>0.&&D<90.){
 vec2 delta=vec2(abs(P.x-610.)-4.65,mod(P.y-429.02+7.36,14.72)-7.36);
 if(P.y>422.&&P.y<536.)c+=night*vec3(.86,.37,.10)*exp(-length(delta)*.45);
 if(abs(P.x-332.)<21.&&abs(P.y-798.)<14.){
 vec2 dl=vec2(abs(P.x-332.)-8.95,mod(P.y-788.+4.,8.)-4.);
 c+=night*vec3(.88,.405,.112)*exp(-length(dl)*.44)*(.92+.08*sin(clock7*6.2+P.y*.22));
 }
 }
 if(nLights18>0&&D<23.){
 float light18=0.;
 for(int i=0;i<6;i++){
 if(i>=nLights18)break;
 vec3 toLight=fire18[i].xyz-P;
 float d2=dot(toLight,toLight);
 float incidence=.31+.69*max(.0,dot(norm,toLight)*inversesqrt(.01+d2));
 light18+=incidence*fire18[i].w*(1.-smoothstep(12.,53.,d2))/(.72+d2*.31);
 }
 c+=vec3(1.,.47,.122)*(.23+C*.84)*min(1.65,light18);
 }
 c=mix(c,c*vec3(.70,.79,.89)+vec3(.013,.022,.032),rain);
 c=c/(.88+c*.24);
 float fog=1.-exp(-D*(.00045+.006*rain+.010*dust));
 vec3 air=mix(vec3(.89,.80,.66),vec3(.52,.61,.67),rain);
 frag=vec4(mix(c,air*daylight,fog),1.);
 }else frag=vec4(mix(c,vec3(.81,.77,.64)*daylight,1.-exp(-D*.00032)),1.);
}`);
gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));gl.useProgram(prog);
gl.uniform1i(gl.getUniformLocation(prog,'april'),scene?1:0);
let loc=n=>gl.getUniformLocation(prog,n),tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
for(let p of [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER])gl.texParameteri(gl.TEXTURE_2D,p,gl.NEAREST);
gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LEQUAL);
let buffer=gl.createBuffer(),dynamic=gl.createBuffer(),data=[],chunks=[],buildKey='',near=0;
const lighting=town?sun10(gl,prog,buffer,chunks):null;
const api={box,face,drum,chunk};
const fires=town?.fire18?.create(gl,prog);
const stream=town?new Geometry10():null;
const cropBuffer=town?.country?gl.createBuffer():null;
let cropKey='',cropCount=0;
let lastLife=null,lifeCount=0;
const {edges,gates,towers,roads,fields}=scene?{}:Kot,stone=0xad9076,trim=0xd0ac7a,wood=0x734125,iron=0x302928;
function face(a,b,c,d,color,k=1,shade=1){
 let u=k?Math.sqrt((a[0]-b[0])**2+(a[1]-b[1])**2+(a[2]-b[2])**2):1,v=k?Math.sqrt((a[0]-d[0])**2+(a[1]-d[1])**2+(a[2]-d[2])**2):1,r=(color>>16)*shade/255,g=(color>>8&255)*shade/255,b0=(color&255)*shade/255;
 function add(p,x,y){data.push(p[0],p[1],p[2],r,g,b0,x,y,k)}
 add(a,0,0);add(b,u,0);add(c,u,v);add(a,0,0);add(c,u,v);add(d,0,v)
}
function box(x,y,z,w,d,h,col,k=0,batter=0){
 let a=[],b=[];for(let i of [-1,1])for(let j of [-1,1]){a.push([x+i*(w/2+batter),y+j*(d/2+batter),z]);b.push([x+i*w/2,y+j*d/2,z+h])}
 for(let [i,j] of [[0,1],[1,3],[3,2],[2,0]])face(a[i],a[j],b[j],b[i],col,k);
 face(b[0],b[1],b[3],b[2],col,k);if(k!==1||h<4)face(a[2],a[3],a[1],a[0],col,k,.65)
}
function drum(x,y,z,r,h,col,k=0,n=8,top=r,teeth=false){
 let p=(i,R,H)=>[x+R*Math.cos(i*6.283185/n),y+R*Math.sin(i*6.283185/n),z+H];
 for(let i=0;i<n;i++){
 let a=p(i,top,h),b=p(i+1,top,h);
 face(p(i,r,0),p(i+1,r,0),b,a,col,k);face(a,b,[x,y,z+h],[x,y,z+h],col,k);
 if(teeth&&teeth(i)){let j=i+.68;face(a,b,p(i+1,top,h+.68),p(i,top,h+.68),stone,1);
 face(p(i,top,h+.68),p(j,top,h+.68),p(j,top,h+1.52),p(i,top,h+1.52),trim,1);
 face(p(i,top,h+1.52),p(j,top,h+1.52),p(j,top-.65,h+1.52),p(i,top-.65,h+1.52),trim,1)}
 }
}
function chunk(x,y,r,far,fn){let start=data.length/9;fn();chunks.push({x,y,r,far,start,n:data.length/9-start})}
function aligned(e,x,y,z,w,d,...args){box(x,y,z,e.u?w:d,e.u?d:w,...args)}
function build(H){
 if(fires)town.fire18.reset();
 data=town?new Geometry10():[];chunks.length=0;
 if(scene)scene.build(api,H);
 else {
 for(let e of edges){
 let {l,at,i}=e,m=l/2,[x,y]=at(m);
 chunk(x,y,l*.6+25,5200,()=>{
 let list=[0,l];if(e.name)list.push(m-e.gap,m+e.gap);
 for(let j=1;j<l/5;j++)if(!e.name||Math.abs(j*5-m)>e.gap)list.push(j*5);
 list.sort((a,b)=>a-b);
 for(let j=1;j<list.length;j++){
 let a=list[j-1],b=list[j],gate=e.name&&Math.abs((a+b)/2-m)<e.gap;
 let p=(s,t,h)=>[...at(s,t),e.top(s)+h];
 for(let t of [-1,1]){
 let foot=s=>[...at(s,t*4.1),gate?e.base+6:H(...at(s,t*4.1))-3];
 face(foot(a),foot(b),p(b,t*3,0),p(a,t*3,0),stone,1,.94+.05*Math.sin(i));
 if(!gate)face([...at(a,t*4.2),foot(a)[2]], [...at(b,t*4.2),foot(b)[2]], [...at(b,t*3.82),foot(b)[2]+4.45],[...at(a,t*3.82),foot(a)[2]+4.45],0x826b57,1)
 }
 face(p(a,-3,0),p(b,-3,0),p(b,3,0),p(a,3,0),trim,3);
 if(!e.name||Math.abs((a+b)/2-m)>14){
 face(p(a,-3,0),p(b,-3,0),p(b,-3,.8),p(a,-3,.8),stone);
 face(p(a,-3,.8),p(b,-3,.8),p(b,-2.4,.8),p(a,-2.4,.8),trim);
 face(p(a,-2.4,0),p(b,-2.4,0),p(b,-2.4,.8),p(a,-2.4,.8),stone)
 }
 }
 if(e.name)gatehouse(e);
 if(fires)town.fire18.rampart(api,e);
 });
 chunk(x,y,l*.6+25,340,()=>{
 for(let s=1;s<l;s+=1.96){
 if(e.name&&Math.abs(s-m)<14)continue;
 let p=(a,b,h)=>[...at(a,b),e.top(s)+h];
 for(let t of [-3,-2.4])face(p(s,t,.75),p(s+1.18,t,.75),p(s+1.18,t,1.58),p(s,t,1.58),stone,1);
 for(let a of [s,s+1.18])face(p(a,-3,.75),p(a,-2.4,.75),p(a,-2.4,1.58),p(a,-3,1.58),stone,1);
 face(p(s,-3,1.58),p(s+1.18,-3,1.58),p(s+1.18,-2.4,1.58),p(s,-2.4,1.58),trim,0);
 if(s%19<2)box(...at(s,-3.7),H(...at(s,-4))+1.57,.48,.48,.32,iron)
 }
 });
 if(e.name){
 chunk(x,y,52,1600,()=>{
 for(let i=0;i<80;i++){
 let t=38.775-i*.45,h=e.base+(e.deck-e.base)*(i+1)/80;
 aligned(e,...at(m+19,t),e.base-3,3.8,.46,h-e.base+3,0xc7a481,1)
 }
 for(let side of [-1,1]){
 box(...at(m+side*10,11),e.base-.6,8,7,.7,trim,3);
 for(let u of [-3,3])for(let v of [8,14])box(...at(m+side*10+u,v),e.base,.3,.3,3,wood);
 box(...at(m+side*10,11),e.base+3,7.6,7,.4,0x8a4a30);
 for(let j=0;j<4;j++)drum(...at(m+side*10+j*.9-1.5,12),e.base,.36,.84,0xc58f4f,0,8,.46);
 for(let j=0;j<7;j++)box(...at(m+side*9+(j%3)*.29,9),e.base+Math.floor(j/3)*.25,.25,1.6,.23,wood)
 }
 })
 }
 }
 for(let {e,s,r} of towers){
 let [x,y]=e.at(s),z=e.top(s),b=H(x,y)-5;
 chunk(x,y,15,5200,()=>{drum(x,y,b,r+1.25,z-b,stone,1,22,r,i=>{let a=(i+.5)*Math.PI/11;return Math.cos(a)*e.v-Math.sin(a)*e.u<-.47});drum(x,y,z-.62,r,.62,trim,1,22,r+.18);

 })
 }
 function gatehouse(e){
 let m=e.l/2,b=e.base,z=e.deck,g=e.gap;
 for(let k of [-1,1]){
 let x=m+k*(g+2);
 aligned(e,...e.at(x,0),b-2,4,12,z-b+2,stone,1);
 for(let j=0;j<3;j++)aligned(e,...e.at(x-k*j*.26,0),b+4.9+j*.37,4.2,12.6,.36,trim,1);
 for(let d of [-1,1]){
 aligned(e,...e.at(m+k*(g+.12),d*6.2),b,.55,.65,5.1,wood);
 aligned(e,...e.at(m+k*(g+1.45),d*6.1),b+2.7,.8,.7,.23,iron);
 if(fires)town.fire18.gate(api,e,m+k*(g+1.45),d,b);
 else drum(...e.at(m+k*(g+1.45),d*6.34),b+2.94,.16,.48,0xffb236,4,6,.01)
 }
 }
 aligned(e,...e.at(m,0),b+5.99,2*g+1,12,z-b-5.99,stone,1);
 aligned(e,...e.at(m,0),b+5.73,2*g+2,13,.32,wood);
 aligned(e,...e.at(m,0),b-.18,g*2,12,.24,trim,3);
 for(let h of [b+6.4,z-.63,z])aligned(e,...e.at(m,0),h,2*g+9,12.7,.35,trim,1);
 for(let j=-3;j<=3;j++){aligned(e,...e.at(m+j*1.9,-5.68),z,1.28,1,1.75,stone,1);
 if(j%2)for(let d of [-3,3])aligned(e,...e.at(m+j*1.9,d),z,.43,.43,3.45,wood)}
 for(let j=0;j<4;j++)aligned(e,...e.at(m,0),z+3.45+j*.27,14-j*2,9-j*1.4,.3,0x98482d);
 for(let k of [-1,1]){let [x,y]=e.at(m+k*5.7,-3);box(x,y,z+3,.14,.14,4,wood);face([x,y,z+7],[x+2,y+.2,z+6.45],[x+.05,y,z+5.85],[x,y,z+5.85],0xef8726,0)}
 }

 function strip(a,b,w,col){
 let [x,y]=a,dx=b[0]-x,dy=b[1]-y,l=Math.hypot(dx,dy),n=Math.ceil(l/3);
 function q(i,t){let u=x+dx*i/n+dy*t/l,v=y+dy*i/n-dx*t/l;return [u,v,H(u,v)+.085]}
 for(let i=0;i<n;i++)face(q(i,-w/2),q(i+1,-w/2),q(i+1,w/2),q(i,w/2),col,3)
 }
 chunk(600,420,2100,4500,()=>{for(let [a,b,w] of roads)strip(a,b,w,w>4?0xc39b69:0xb18e62);
 for(let [x,y] of fields)for(let j=-46;j<=46;j+=4)strip([x+j,y-55],[x+j+5,y+55],3.95,j%8===2?0xa69948:0x94873a)});
 chunk(480,355,48,3200,()=>{
 const z=H(480,389);
 for(let i=0;i<14;i++){
 let r=25-i*.5,h=z-i*.22;
 for(let k of [-1,1]){
 box(480,355+k*(r-.25),z-6,2*r,.51,h-z+6,trim,1);
 box(480+k*(r-.25),355,z-6,.51,2*r,h-z+6,stone,1)
 }}
 for(let i of [-1,1])for(let j of [-1,1])box(480+i*24,355+j*24,z,1.4,1.4,1.4,stone,1);
 face([461.95,336.95,z-3],[498.05,336.95,z-3],[498.05,373.05,z-3],[461.95,373.05,z-3],0x397e79,2);
 });
 for(let i=0;i<2300;i++){
 let x=rand(i,55)*3200-1000,y=rand(i,83)*3000-950;
 if(town?.country?.occupied(x,y))continue;
 if(town&&((x<0&&x>-310&&y>445&&y<590)||(x>1240&&x<1399&&y>715&&y<842)))continue;
 if(x>55&&x<1230&&y>-60&&y<992||fields.some(([a,b])=>Math.abs(a-x)<55&&Math.abs(b-y)<62)||roads.some(([a,b])=>dist7(x,y,a,b)<7))continue;
 let z=H(x,y),r=2+rand(i,18)*3;
 chunk(x,y,10,1180,()=>{drum(x,y,z-1,.38,r+2,wood,0,5,.19);drum(x,y,z+r,r,r*.96,i%2?0x60703a:0x485d34,0,6,r*.38)})
 }
 for(let [a,b] of [[290,592],[380,480],[701,719],[852,605],[530,230],[660,338],[956,361],[321,327],[-35,815],[96,844],[70,657],[514,398],[400,359],[551,328],[905,71],[421,142],[881,775],[742,273],[296,695],[289,795]]){
 chunk(a,b,40,1650,()=>{
 for(let j=0;j<10;j++){
 let x=a+rand(j,a)*49-24,y=b+rand(j,b)*41-20,z=H(x,y),r=1.6+rand(j,15)*2.3;
 if(roads.some(([u,v])=>dist7(x,y,u,v)<5)||Math.max(Math.abs(x-480),Math.abs(y-355))<30)continue;
 if(town)continue;
 drum(x,y,z-.5,.27,r+1.6,wood,0,5,.15);
 for(let k of [-1,0,1])drum(x+k*r*.65,y+k*.68,z+r*.82,r*.83,r*(k===0?1.45:1),k===1?0x7a843f:0x526334,0,7,r*.24)
 }})
 }
 for(let e of gates){
 const m=e.l/2;
 chunk(...e.at(m,0),50,520,()=>{
 for(let side of [-1,1]){
 let [x,y]=e.at(m+side*7,19),z=H(x,y);
 box(x,y,z+1.05,.63,1.77,.74,0x8f502b);
 for(let i of [-1,1])for(let k of [-1,1])box(x+i*.22,y+k*.63,z,.13,.16,1.2,0x492e20);
 drum(x,y-.72,z+1.37,.32,.78,0x854324,0,7,.19);box(x,y-1,z+1.94,.4,.84,.41,0x925735);
 box(x,y+.86,z+.54,.16,.16,1.13,0x39241c);box(x,y,z+1.78,.71,.74,.12,0xa33221);
 for(let i of [-1,1])box(x+i*.12,y-.77,z+2.3,.08,.09,.18,wood);
 for(let i=0;i<4;i++){let [a,b]=e.at(m+side*(5.8+i*2),-6.35);
 aligned(e,a,b,e.base-.2,1.24,.88,5.9,0x94745b,1,.28)}
 }
 })
 }
 if(town)district10(api,H);
 if(town?.craft)town.craft(api,H);
 if(town?.country){town.country.build(api,H);cropKey=''}
 if(town?.detail17)town.detail17(api,H);
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,buffer);gl.bufferData(gl.ARRAY_BUFFER,town?data.values():new Float32Array(data),gl.STATIC_DRAW);data=[]
}
function life(H,posX,posY){
 if(scene)return scene.life(api,H,posX,posY);
 function man(x,y,z,c,phase){
 if(town?.person15){if(town.life&&Math.hypot(x-posX,y-posY)<95)town.person15(api,x,y,z,'Guard',Math.floor(x+y),1.57,phase,c,Math.hypot(x-posX,y-posY));return}
 if(Math.hypot(x-posX,y-posY)>280)return;
 let stride=Math.sin(phase)*.19;
 for(let k of [-1,1])box(x+k*.135,y+k*stride,z,.17,.21,.77,0xe7ce9f);
 drum(x,y,z+.62,.35,.78,c,0,7,.22);drum(x,y,z+1.4,.18,.32,0x965833);drum(x,y,z+1.66,.22,.2,0xf2b560,0,9,.16);
 for(let k of [-1,1])box(x+k*.29,y-k*stride,z+.83,.12,.15,.52,0x995433)
 }
 for(let e of Kot.gates){
 let m=e.l/2,g=e.gap,b=e.base;
 for(let k of [-1,1]){
 let pos=(a,d)=>e.at(m+k*(e.open?g-.14:a),e.open?d+a:-4.95+d);
 for(let i=0;i<9;i++)aligned(e,...pos(g*(i+.5)/9,0),b,g/9,.35,5.62,i%2?wood:0x814c2b);
 for(let j of [.56,2.35,4.75])aligned(e,...pos(g/2,.19),b+j,e.open?.42:g,e.open?g:.46,.17,iron);
 man(...e.at(m+k*(g-.55),-7.4),b,0xa73620,0);
 man(...e.at(m+k*(32+7*Math.sin(elapsed*.19)),0),e.top(m+k*(32+7*Math.sin(elapsed*.19))),0x973620,elapsed*5)
 }
 let [x,y]=e.at(m+1,-30+Math.sin(elapsed*.15)*14);man(x,y,H(x,y),0x39706b,elapsed*5);
 if(!town?.animal17)for(let a of [-1,1]){
 let [u,v]=e.at(m+6+a*1.05,-22),z=H(u,v);
 box(u,v,z+.87,.83,1.94,.79,0xc8ad82);box(u,v-.98,z+1.37,.56,.79,.6,0xdabe94);
 for(let k of [-1,1])for(let j of [-1,1])box(u+k*.29,v+j*.69,z,.18,.19,.97,0x917254)
 }
 let [u,v]=e.at(m+6,-22),z=H(u,v);box(u,v+2.8,z+.81,2.2,2.8,.27,wood);
 for(let k of [-1,1]){box(u+k*.92,v+2.8,z+1.1,.12,2.8,.63,wood);box(u+k*.9,v+1,z+.98,.11,3,.14,wood);
 for(let j=0;j<16;j++){let a=j*Math.PI/8;box(u+k*1.21,v+2.8+.72*Math.sin(a),z+.72+.72*Math.cos(a),.19,.28,.28,wood)}}
 }
 for(let j=0;j<3;j++){let x=466+j*4,y=326+2*Math.sin(elapsed*.4+j);man(x,y,H(x,y),0xcf7938,elapsed*3)}
 if(town)daily10(api,H,posX,posY);
 if(town?.animal17)town.animal17(api,H,posX,posY);
 else if(town?.wildlife&&town.life)town.wildlife(api,H,posX,posY);
 if(town?.temple18)town.temple18.doors(api,posX,posY);
}
return function(X,Y,H){
 canvas.hidden=false;let key=[revision,season,off].join();
 if(scene)key=scene.key(X,Y);
 else if(town)key=[H(644,614),H(480,355),H(-240,510),H(1325,730),season,off].join();
 if(key!==buildKey){build(H);buildKey=key}
 let W=Math.min(innerWidth,(town?[880,1280,1680]:[1060,1440,1920])[detail]),L=Math.round(W*h/w);
 if(canvas.width!==W||canvas.height!==L){canvas.width=W;canvas.height=L}
 gl.uniform2f(loc('viewport'),W,L);gl.viewport(0,0,W,L);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 const solar=scene?.sunAt(hour);
 let sn=Math.sin(yaw),cs=Math.cos(yaw),day=solar ? .22+.78*clamp((solar.up+.085)/.47,0,1):.29+.71*clamp(Math.sin((hour-5.6)*Math.PI/13)*2,0,1);
 gl.uniform3f(loc('eye'),X,Y,H(X,Y)+zoom);gl.uniform4f(loc('lens'),sn,cs,2*f/w,2*f/h);
 gl.uniform1f(loc('horizon'),-2*f*Math.tan(pitch)/h);gl.uniform1f(loc('clock7'),elapsed);gl.uniform1f(loc('daylight'),day);
 if(solar)gl.uniform3f(loc('sun'),solar.east,solar.north,Math.max(.1,solar.up));
 else gl.uniform3f(loc('sun'),Math.cos((hour-6)*Math.PI/12),-.42,town?Math.max(.32,Math.sin((hour-6)*Math.PI/12)):.68);
 gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,w,h,0,gl.RED,gl.FLOAT,depth);
 function bind(b){gl.bindBuffer(gl.ARRAY_BUFFER,b);for(let i=0;i<3;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,i*12)}}
 bind(buffer);
 if(town)lighting(X,Y,H(X,Y),W,L,day,key);
 if(fires)fires.prepare(X,Y,H(X,Y)+zoom,sn,cs);
 if(town?.craft)gl.uniform4f(loc('climate15'),1,elapsed,town.weather==='rain'?1:0,town.weather==='dust'?1:0);
 for(let {x,y,r,far,start,n} of chunks){
 let a=x-X,b=y-Y,d=a*sn+b*cs;
 if(scene&&(!n||d>r+Math.min(28500,(flying?3200+zoom*6.2:2100)*(zoom>1000?1:[.64,1,1.38][detail]))))continue;
 if(d<-r||Math.abs(a*cs-b*sn)>d*.69+r*1.4||d>far*(detail===0?.78:1))continue;
 if(town&&far<600&&Math.hypot(a,b,zoom)>far+r)continue;
 gl.drawArrays(gl.TRIANGLES,start,n)
 }
 if(cropBuffer&&zoom<36){
  let x=Math.round(X/9)*9,y=Math.round(Y/9)*9;
  let tag=[x,y,detail].join();
  if(tag!==cropKey){
   stream.length=0;data=stream;town.country.crops(api,H,x,y,detail);
   cropCount=data.length/9;cropKey=tag;data=[];
   if(cropCount){bind(cropBuffer);gl.bufferData(gl.ARRAY_BUFFER,stream.values(),gl.DYNAMIC_DRAW)}
  }
  if(cropCount){bind(cropBuffer);gl.drawArrays(gl.TRIANGLES,0,cropCount)}
 }
 // Reuse dynamic geometry for short intervals while the camera keeps moving smoothly.
 const now=performance.now();
 bind(dynamic);
 if((!scene&&!town?.craft)||!lastLife||now-lastLife.time>=[65,46,0][detail]||town?.refresh17||
    Math.hypot(lastLife.x-X,lastLife.y-Y)>1.6||Math.abs(lastLife.angle-yaw)>.075||
    lastLife.key!==key||lastLife.active!==town.life||lastLife.pillar!==town.pillar||
    lastLife.detail!==detail||Math.abs(lastLife.hour-hour)>.2){
   if(town){stream.length=0;data=stream}
   life(H,X,Y);
   gl.bufferData(gl.ARRAY_BUFFER,town?data.values():new Float32Array(data),gl.DYNAMIC_DRAW);
   lifeCount=data.length/9;data=[];
   if(scene||town?.craft)lastLife={time:now,x:X,y:Y,angle:yaw,key,active:town.life,pillar:town.pillar,detail,hour}
   if(town)town.refresh17=false;
 }
 gl.drawArrays(gl.TRIANGLES,0,lifeCount)
 if(fires)fires.draw(X,Y,H(X,Y)+zoom,sn,cs,W,L)
}
}
function dist7(x,y,a,b){let u=b[0]-a[0],v=b[1]-a[1],t=clamp(((x-a[0])*u+(y-a[1])*v)/(u*u+v*v),0,1);return Math.hypot(x-a[0]-u*t,y-a[1]-v*t)}

