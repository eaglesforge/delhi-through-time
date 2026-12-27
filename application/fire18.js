'use strict';
(()=>{
const C=City10,lights=[],near=new Float32Array(6*4),{sin,cos,abs,max,min,hypot}=Math;
function light(x,y,z,size,oil=false){lights.push({x,y,z,size,oil,phase:(x*.71+y*5.32)%32})}
function basket({drum,box},x,y,z,s=1){
 const iron=0x42302b,r=.215*s;
 drum(x,y,z-.49*s,.078*s,.29*s,0x75502e,6,8,.101*s);
 drum(x,y,z-.26*s,.099*s,.24*s,iron,0,10,r);
 for(let k of [-.21,-.076,-.017])drum(x,y,z+k*s,k===-.21?r*.69:r*1.04,.049*s,0xb0763c,0,10);
 drum(x,y,z+.023*s,r*.9,.044*s,0x3a231a,0,9,.142*s);
 for(let i=0;i<6;i++){let a=i*Math.PI/3;box(x+.161*s*cos(a),y+.161*s*sin(a),z-.121*s,.036*s,.033*s,.218*s,iron)}
 light(x,y,z+.057*s,.77*s)
}
function post(api,x,y,z){
 const {drum}=api;
 drum(x,y,z-.08,.16,.31,0x534137,0,9,.121);
 drum(x,y,z+.17,.105,1.93,0x714227,6,8,.078);
 for(let h of [.3,1.66,1.78])drum(x,y,z+h,.119,.064,0x956136,0,8);
 basket(api,x,y,z+2.34)
}
function gate(api,e,s,d,z){
 let [x,y]=e.at(s,d*6.92);
 let [a,b]=e.at(s,d*6.51);
 api.box(a,b,z+2.45,e.u?.16:1.06,e.u?1.06:.16,.173,0x4d3426,6);
 api.box(x,y,z+2.39,.155,.151,.5,0x8d5431,6);
 basket(api,x,y,z+3.12,1.26);
}
function rampart(api,e){
 const n=Math.max(1,Math.ceil(e.l/39));
 const slots=Array.from({length:n},(_,i)=>(i+.5)*e.l/n).filter(s=>!e.name||abs(s-e.l/2)>=20);
 if(e.name&&e.l>27)slots.push(e.l/2-9,e.l/2+9);
 for(let s of slots){
 let [x,y]=e.at(s,-2.61),z=e.top(s);
 api.drum(x,y,z+.61,.11,1.09,0x784323,6,7,.091);
 basket(api,x,y,z+1.97,.94)
 }}
// The flame pass shares the city's depth buffer. Its transparent edges are premultiplied.
function create(gl,scene){
 const prog=gl.createProgram();
 const shader=(type,str)=>{
 let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\nprecision highp float;\n'+str);
 gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));
 gl.attachShader(prog,s);gl.deleteShader(s)
 };
 shader(gl.VERTEX_SHADER,`
 layout(location=0) in vec4 source;
 layout(location=1) in vec3 params;
 uniform vec3 eye;
 uniform vec4 lens;
 uniform float horizon;
 out vec2 xy;flat out vec3 info;flat out float depth18;
 void main(){
 vec2 corners[6]=vec2[6](vec2(-1,-1),vec2(1,-1),vec2(1,1),vec2(-1,-1),vec2(1,1),vec2(-1,1));
 vec3 p=source.xyz-eye;
 xy=corners[gl_VertexID]*vec2(1.29,1.61)+vec2(0.,.57);
 info=params;float d=dot(p.xy,lens.xy);depth18=d;
 gl_Position=vec4((dot(p.xy,vec2(lens.y,-lens.x))+xy.x*source.w)*lens.z,horizon*d+(p.z+xy.y*source.w)*lens.w,1.00003*d-.16,d);
 }`);
 shader(gl.FRAGMENT_SHADER,`
 in vec2 xy;flat in vec3 info;flat in float depth18;
 uniform highp sampler2D terrain;
 uniform vec2 viewport;
 uniform float clock18,wind18;
 out vec4 frag;
 float tongue(vec2 p,float h,float w,float drift,float t){
 float y=p.y/h;
 float x=p.x-drift*y-.086*y*sin(9.*y-t*7.)-.023*sin(y*17.-t*11.);
 float r=w*(1.-y)*(.75+.42*sin(4.*y+.29));
 return (1.-smoothstep(max(.0,r-.056),max(.025,r+.023),abs(x)))*smoothstep(-.063,.07,y)*(1.-smoothstep(.86,1.,y));
 }
 void main(){
 vec2 uv=gl_FragCoord.xy/viewport;
 float z=texture(terrain,vec2(uv.x,1.-uv.y)).r;
 if(depth18>z+max(.38,z*.022))discard;
 float t=clock18+info.x,oil=info.y;
 float wave=sin(t*9.)*.064+sin(t*13.7)*.083+sin(t*5.2)*.08;
 float h=1.+wave*(1.-oil*.53),drift=wind18+.083*sin(t*3.26)+wave*.24;
 vec2 q=xy-vec2(.03,.31);
 float glow=exp(-dot(q,q)*3.55)*(.38+wave*.24);
 float outer=tongue(xy,h,.226,drift,t);
 outer=max(outer,tongue(xy-vec2(-.12,.005),.67-wave,.113,drift-.14,t+1.7));
 outer=max(outer,tongue(xy-vec2(.126,0.),.58+wave*.74,.122,drift+.113,t+.24));
 float middle=tongue(xy,.71+wave*.67,.16,drift*.6,t+.133);
 float hot=tongue(xy,.41-wave*.24,.101,drift*.21,t+.214);
 float ember=0.;
 if(oil<.5&&depth18<35.){
 for(int i=0;i<5;i++){
 float k=float(i),a=fract(t*(.52+.048*k)+k*.323);
 vec2 offset=vec2(.19*sin(8.*a+k*31.)+drift*a*2.,.29+1.76*a);
 vec2 e=(xy-offset)*vec2(1.,.52);
 ember+=exp(-dot(e,e)*5700.)*(1.-a);
 }}
 float alpha=clamp(outer+middle+hot+ember,0.,1.);
 vec3 c=mix(vec3(1.,.275,.028),vec3(1.,.72,.073),middle);
 c=mix(c,vec3(1.,.992,.74),hot);
 frag=vec4((c*alpha+vec3(1.,.365,.046)*glow*(1.-alpha))*info.z,(alpha+glow*.29*(1.-alpha))*info.z);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 const vao=gl.createVertexArray(),buffer=gl.createBuffer(),data=new Float32Array(256*7);
 gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<2;i++){
 gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,i?3:4,gl.FLOAT,false,28,i*16);gl.vertexAttribDivisor(i,1)
 }
 gl.bindVertexArray(null);
 const uni=n=>gl.getUniformLocation(prog,n);
 const nearLoc=gl.getUniformLocation(scene,'fire18[0]'),countLoc=gl.getUniformLocation(scene,'nLights18');
 let count=0;
 function prepare(X,Y,Z,sn,cs){
 const strength=min(1,max(0,(hour-17.28)*2.4,(6.38-hour)*2.4)),closest=[];
 count=0;
 for(let l of lights){
 let {x,y,z,size,phase,oil}=l;
 let intensity=oil?1:strength;if(!intensity)continue;
 let a=x-X,b=y-Y,q=a*a+b*b+(z-Z)*(z-Z);
 // Keep the gate illuminated as the player backs up. Prioritise large lamps over tiny diyas.
 if(q<1024)closest.push({x,y,z,size,phase,intensity:intensity*min(1,(1024-q)/540),q,score:(q+4)/(size*size)});
 let d=a*sn+b*cs;
 if(d<.04||q>(oil?1200:detail?22500:8100)||abs(a*cs-b*sn)>.84*d+2.4||count>=256)continue;
 let j=count++*7;
 data[j]=x;data[j+1]=y;data[j+2]=z;data[j+3]=size*(oil?1:.86+.14*intensity);
 data[j+4]=phase;data[j+5]=oil?1:0;data[j+6]=intensity
 }
 closest.sort((a,b)=>a.score-b.score);
 let n=min(closest.length,detail?6:4);
 for(let i=0;i<n;i++){
 let {x,y,z,size,phase,intensity}=closest[i],t=elapsed+phase;
 near[i*4]=x;near[i*4+1]=y;near[i*4+2]=z+size*.34;
 near[i*4+3]=intensity*size*(size<.4?1.55:1)*(.97+.065*sin(t*9)+.08*sin(t*13.7)+.057*sin(t*5.2))
 }
 gl.uniform1i(countLoc,n);
 if(n)gl.uniform4fv(nearLoc,near)
 }
 function draw(X,Y,Z,sn,cs,W,L){
 if(!count)return;
 gl.useProgram(prog);gl.bindVertexArray(vao);gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count*7),gl.DYNAMIC_DRAW);
 gl.uniform3f(uni('eye'),X,Y,Z);gl.uniform4f(uni('lens'),sn,cs,2*f/w,2*f/h);
 gl.uniform1f(uni('horizon'),-2*f*Math.tan(pitch)/h);gl.uniform1f(uni('clock18'),elapsed);
 gl.uniform1f(uni('wind18'),C.weather==='rain'?.27:C.weather==='dust'?.36:.071);
 gl.uniform2f(uni('viewport'),W,L);
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);
 gl.drawArraysInstanced(gl.TRIANGLES,0,6,count);
 gl.depthMask(true);gl.disable(gl.BLEND);gl.bindVertexArray(null);gl.useProgram(scene)
 }
 return {prepare,draw}
}
C.fire18={create,post,light,rampart,gate,reset:()=>lights.length=0};
})();
