'use strict';
// Delhi 5000 BCE v5. Fork this directory for another period.
// GPU detail pass. Coordinates are east, north, elevation in metres relative to the eye.
const grove=(()=>{
let gl,canvas,prog,tex,buffer,active=false,eye,sn,cs,horizon,t,light,count=0,scale=1,angle=0,X,Y,Z;
const data=new Float32Array(1800000),tau=Math.PI*2;
function init(){
 canvas=document.createElement('canvas');
 gl=canvas.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true});
 if(!gl)throw Error('WebGL2 unavailable');
 canvas.id='liveModels';canvas.style.cssText='position:absolute;inset:0;pointer-events:none;width:100vw;height:100vh';
 cv.after(canvas);
 prog=gl.createProgram();
 function shader(type,src){
  const s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);
  if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)
 }
 shader(gl.VERTEX_SHADER,`precision highp float;
 layout(location=0) in vec3 p;layout(location=1) in vec3 col;
 uniform vec4 camera;uniform vec2 resolution;out vec3 pigment;out float distanceZ;
 void main(){
 float d=dot(p.xy,camera.xy);float side=dot(p.xy,vec2(camera.y,-camera.x));
 gl_Position=vec4(side*camera.z*2./resolution.x,(1.-2.*camera.w/resolution.y)*d+p.z*camera.z*2./resolution.y,d*1.0002-.18,d);
 pigment=col;distanceZ=d;
 }`);
 shader(gl.FRAGMENT_SHADER,`precision highp float;uniform highp sampler2D terrain;
 in vec3 pigment;in float distanceZ;out vec4 color;
 void main(){
 vec2 uv=gl_FragCoord.xy/vec2(textureSize(terrain,0));
 float floorZ=texture(terrain,vec2(uv.x,1.-uv.y)).r;
 if(distanceZ>floorZ+max(.09,floorZ*.014))discard;
 color=pigment.r<0.?vec4(.055,.038,.02,.30):vec4(pigment,1.);
 }`);
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog));
 gl.useProgram(prog);buffer=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,buffer);
 for(let i=0;i<2;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,3,gl.FLOAT,false,24,i*12)}
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST);
 gl.enable(gl.DEPTH_TEST)
}
let failed=false,fixedKey='',fixedSize=0;
function begin(e,s,c,l,time,sun){
 active=false;count=0;
 if(failed||zoom>180||!$('gpuDetail')?.checked){if(canvas)canvas.style.display='none';return}
 try{if(!gl)init();if(gl.isContextLost())throw Error('Context lost');active=true}
 catch(err){failed=true;$('gpuDetail').checked=false;$('gpuLabel').textContent='Software fallback';return}
 eye=e;sn=s;cs=c;horizon=l;t=time;light=.2+.8*sun;
 canvas.style.display='block';
 const key=[px,py,yaw,zoom,revision,season,course,detail,Math.round(hour*12),$('trees').checked,$('human').checked,$('popScale')?.value].join('|');
 if(key!==fixedKey){
  surroundings();fixedSize=count;fixedKey=key
 }else count=fixedSize
}
function visible(x,y,r){
 const d=x*sn+y*cs;
 return d> -r&&Math.abs(x*cs-y*sn)<d*.71+r
}
function origin(x,y,z,a=0,k=1){X=x;Y=y;Z=z-eye;angle=a;scale=k}
function P(x,y,z){return [X+scale*(x*Math.cos(angle)+y*Math.sin(angle)),Y+scale*(y*Math.cos(angle)-x*Math.sin(angle)),Z+z*scale]}
function tri(a,b,c,color,shade=1){
 if(count+18>data.length)return;
 const k=light*shade/255;
 for(const p of [a,b,c]){
  data[count++]=p[0];data[count++]=p[1];data[count++]=p[2];
  data[count++]=(color>>16)*k;data[count++]=((color>>8)&255)*k;data[count++]=(color&255)*k
 }
}
function rod(a,b,r,q,color,n=5){
 const u=b[0]-a[0],v=b[1]-a[1],z=b[2]-a[2],d=Math.hypot(u,v,z)||1,L=Math.hypot(u,v);
 const x=L?v/L:1,y=L?-u/L:0;
 let A,B;
 for(let i=0;i<=n;i++){
  let m=tau*i/n,C=Math.cos(m)*scale,S=Math.sin(m)*scale,dx=x*C-y*z/d*S,dy=y*C+x*z/d*S,dz=(u*y-v*x)/d*S;
  let D=[a[0]+dx*r,a[1]+dy*r,a[2]+dz*r],E=[b[0]+dx*q,b[1]+dy*q,b[2]+dz*q];
  if(i){let k=.8+.24*(dx*Math.sin((hour-12)*.25)-dy*.45+dz*.55)/scale;tri(A,B,D,color,k);tri(B,E,D,color,k);if(q)tri(E,B,b,color,1.06);if(r)tri(A,D,a,color,.7)}
  A=D;B=E
 }
}
function oval(x,y,z,a,b,c,color,n=6){
 let last;
 for(let i=0;i<=n;i++){
  const m=tau*i/n,p=P(x+a*Math.cos(m),y+b*Math.sin(m),z);
  if(last){tri(last,p,P(x,y,z+c),color,.94+.16*Math.sin(m));tri(p,last,P(x,y,z-c),color,.72+.15*Math.sin(m))}
  last=p
 }
}
function shadowFootprint(x,y,z,r,high){
 if(light<.32||detail===0||Math.hypot(x,y)>52)return;
 const stretch=Math.min(2.2,Math.abs(hour-12)*.31),dx=(hour>12?1:-1)*high*stretch;
 function ground(u,v){return [x+u,y+v,height(px+(x+u)/cell,py-(y+v)/cell)-eye+.025]}
 const centre=ground(dx*.5,0);let previous;
 for(let i=0;i<=10;i++){
  const a=tau*i/10,point=ground(dx*.5+(r+Math.abs(dx*.5))*Math.cos(a),r*Math.sin(a));
  if(previous){const begin=count;tri(centre,previous,point,0);for(let j=begin;j<count;j+=6)data[j+3]=-1}
  previous=point
 }
}
function person(x,y,z,a,action,k){
 if(!active)return false;
 if(!visible(x,y,1.3))return true;
 origin(x,y,z,a,k);
 shadowFootprint(x,y,z,.24*k,action==='sit'?.53:1.12*k);
 let seed=Math.floor(k*130),skin=[0x945938,0x844c32,0xad724a,0x744630][seed%4],cloth=[0xa96339,0x977452,0xe0b574,0x825337,0xb19462][seed%5];
 let sit=action==='sit',fish=action==='fish',step=action==='walk'?Math.sin(t*4.2+seed):0,h0=sit?.39:.87+.025*Math.abs(step);
 const hair=0x2c211a;
 for(let side of [-1,1]){
  let s=step*side,knee=P(side*.11,sit?.36:.06+.16*s,sit?.27:.45+.06*Math.max(0,s)),foot=P(side*.12,sit?.64:.3*s,.07+.09*Math.max(0,s));
  rod(P(side*.09,0,h0),knee,.092,.066,cloth);rod(knee,foot,.067,.042,skin);oval(side*.12,(sit?.64:.3*s)+.05,foot[2]/k-Z/k,.069,.14,.065,skin);
  const elbow=P(side*.24,.11-.18*s,h0+.17),hand=P(side*.15,fish?.53:.28-.25*s,h0+(sit?-.08:.06)+.04*Math.sin(t*2+seed));
  rod(P(side*.175,.015,h0+.44),elbow,.071,.055,skin);rod(elbow,hand,.055,.038,skin);rod(hand,[hand[0],hand[1],hand[2]-.07*k],.05,.035,skin);
  if(fish&&side===1)rod(hand,P(.12,2.7,1.7+.12*Math.sin(t)),.018,.006,0x704826)
 }
 rod(P(0,0,h0-.23),P(0,0,h0+.17),.204,.15,cloth,8);
 rod(P(0,0,h0),P(0,.025,h0+.46),.151,.213,cloth,8);
 rod(P(0,0,h0+.06),P(0,0,h0+.11),.175,.173,0x543e27,8);
 rod(P(0,.025,h0+.44),P(0,.04,h0+.58),.075,.065,skin);
 rod(P(0,.053,h0+.54),P(0,.04,h0+.74),.092,.12,skin,8);
 oval(0,.15,h0+.63,.027,.044,.05,skin);
 rod(P(0,.025,h0+.69),P(0,.018,h0+.78),.135,.104,hair,8);
 oval(0,.018,h0+.78,.105,.113,.053,hair);
 if(seed%3===1)oval(0,-.082,h0+.72,.094,.093,.103,hair);
 if(Math.hypot(x,y)<14)for(let s of [-1,1])oval(s*.045,.148,h0+.666,.014,.012,.012,hair,4);
 return true
}
function deer(x,y,z,a,drink,k,stag){
 if(!active)return false;
 if(!visible(x,y,2))return true;
 origin(x,y,z,a,k);
 shadowFootprint(x,y,z,.4*k,.74*k);
 const fur=0xb97438,hoof=0x3a271c,cream=0xffe3b4;
 for(let s of [-1,1])for(let m of [-1,1]){
  const stride=drink?0:.15*m*s*Math.sin(t*3+x);
  let knee=P(s*.125,m*.41+stride*.5,.4),foot=P(s*.13,m*.41+stride,.055);
  rod(P(s*.14,m*.36,.8),knee,.098,.042,fur);rod(knee,foot,.043,.025,0x794426);rod(foot,P(s*.13,m*.41+stride+.025,0),.032,.044,hoof)
 }
 rod(P(0,-.48,.78),P(0,.39,.81),.263,.24,fur,8);
 let bend=drink?.5+.5*Math.sin(t*1.2+x):0,H=1.3-bend*1.05,V=.7+.25*bend;
 rod(P(0,.33,.86),P(0,V,H),.17,.092,fur);
 rod(P(0,V,H),P(0,V+.235,H-.068),.12,.068,fur);
 oval(0,V+.24,H-.07,.068,.042,.052,hoof);
 for(let s of [-1,1]){
  rod(P(s*.042,V,H+.063),P(s*.18,V-.025,H+.245),.057,0,fur);
  if(stag){rod(P(s*.06,V,H+.1),P(s*.19,V-.12,H+.49),.023,.006,0x784d2c);rod(P(s*.12,V-.05,H+.28),P(s*.17,V+.08,H+.42),.016,0,0x784d2c)}
  for(let i=-2;i<=2;i++)oval(s*.232,i*.16,.84+(i%2)*.035,.022,.033,.029,cream,4)
 }
 return true
}
function fauna(){
 if(!$('wildLife')?.checked||course===2||hour<5||hour>19||zoom>55)return;
 const base=riverInfo.cases[course].find(p=>p.model==='fish');
 const ex=left+(px+.5)*cell-base.e,ny=topY-(py+.5)*cell-base.n;
 if(Math.hypot(ex,ny)>240)return;
 for(let i=0;i<12;i++){
  const bird=i<4,phase=t*.25+i*1.7;
  const dx=(bird?46+i*3:79+i*2.1)+Math.sin(phase)*2-ex,dy=(bird?-13:24)+Math.cos(i*4.6)*5+Math.cos(phase)*2-ny;
  if(!visible(dx,dy,2))continue;
  const u=px+dx/cell,v=py-dy/cell;
  if(riverValue(u,v,0)>1.5)continue;
  origin(dx,dy,height(u,v),phase+Math.PI/2,i%4===2?.78:1);
  if(bird){
   for(const sign of [-1,1])rod(P(sign*.055,0,.02),P(sign*.055,0,.34),.019,.026,0x664629);
   oval(0,0,.41,.17,.32,.2,0x234338);
   rod(P(0,.15,.42),P(0,.22,.82),.098,.054,0x165797);
   oval(0,.24,.84,.084,.112,.084,0x216da3);
   rod(P(0,.33,.84),P(0,.43,.82),.036,0,0xf2c679);
   for(let j=-3;j<=3;j++)rod(P(0,-.15,.45),P(j*.06,-1.22,.08),.04,.038,j%2?0x23796a:0x568044)
  }else{
   for(const s of [-1,1])for(const l of [-1,1])rod(P(s*.14,l*.35,.49),P(s*.14,l*.35+.09*s*l*Math.sin(t*4),.01),.067,.032,0x38291f);
   rod(P(0,-.46,.56),P(0,.32,.62),.24,.34,0x624534,8);
   rod(P(0,.3,.62),P(0,.78,.33+.08*Math.sin(phase*4)),.29,.094,0x493426,7);
   for(const s of [-1,1])rod(P(s*.12,.42,.74),P(s*.2,.42,.94),.082,0,0x382921)
  }
 }
}
function surroundings(){
 const originCamp=riverInfo.cases[course]?.find(p=>p.model==='fish');
 if(!originCamp)return;
 const e=left+(px+.5)*cell,n=topY-(py+.5)*cell;
 const near=Math.abs(e-originCamp.e)<1000&&Math.abs(n-originCamp.n)<1000;
 if($('human').checked){
  for(const p of shelterInstances()){
   const dx=p.e-e,dy=p.n-n;
   if(!visible(dx,dy,22)||Math.hypot(dx,dy)>300)continue;
   const A=Math.cos(p.rotation||0)*(p.scale||1),B=Math.sin(p.rotation||0)*(p.scale||1);
   function point([x,y,z]){
    const a=dx+A*x-B*y,b=dy+B*x+A*y;
    return [a,b,height(px+a/cell,py-b/cell)-eye+z*(p.scale||1)]
   }
   for(const [m,n,o,col] of campMesh(p.model)){
    tri(point(m),point(n),point(o),(Math.round(col[0])<<16)|(Math.round(col[1])<<8)|Math.round(col[2]))
   }
   if(zoom>=55||Math.hypot(dx,dy)>65)continue;
   const homes=p.model==='family'?[[0,0,2.06]]:p.model==='fish'?[[1,8,2.1],[5,0,2.25],[1,-8,2]]:p.model==='marsh'?[[-8,1,2.1],[0,5,2.25],[8,1,2],[13,-6,1.95],[-13,-6,1.95]]:[];
   for(const [u,v,r] of homes){
    const x=dx+u,y=dy+v;
    if(!visible(x,y,3))continue;
    const z=height(px+x/cell,py-y/cell);
    shadowFootprint(x,y,z,r,1.52);
    origin(x,y,z,p.model==='fish'?Math.PI/2:-(p.rotation||0),p.scale||1);
    for(let i=0;i<36;i++){
     const m=i*tau/36,c=Math.cos(m),s=Math.sin(m),hue=[0xb68443,0xe0b569,0x946435,0xcc9955][i%4];
     const rim=P(c*r*.99,s*r*.99,1.22+rand(i,3)*.13),mid=P(c*r*.64,s*r*.64,1.98);
     rod(rim,mid,.055,.038,hue,3);rod(mid,P(.13*c,.13*s,2.54),.042,.021,hue,3);
     if(s>-.88&&i%2===0)rod(P(c*r,s*r,-.1),P(c*r*.85,s*r*.85,1.37),.045,.037,0x654325,4)
    }
   }
  }
 }
 if(!near||zoom>70||!$('trees').checked)return;
 const R=[4,6,8][detail];
 for(let i=Math.floor(px*2)-R;i<=Math.floor(px*2)+R;i++)for(let j=Math.floor(py*2)-R;j<=Math.floor(py*2)+R;j++){
  const u=(i+rand(i,j))/2,v=(j+rand(j,i+13))/2,x=(u-px)*cell,y=(py-v)*cell;
  if(!visible(x,y,5)||campClearing(u,v)||riverValue(u,v,0)>0)continue;
  const z=height(u,v);if(!z)continue;
  origin(x,y,z);
  if(rand(i+71,j)<.17+byte(u|0,v|0,4)/680){
   const size=4+rand(i+18,j)*4;
   rod(P(0,0,-.22),P(.18,0,size*.66),.24,.11,0x60462f,6);
   for(let b=0;b<6;b++){
    const a=b*2.4+i,r=size*(.19+.085*rand(i,b+j)),U=Math.cos(a)*r,V=Math.sin(a)*r,H=size*(.65+.08*b);
    rod(P(.1,0,size*.39),P(U,V,H),.105,.029,0x705036);
    const green=[0x62773e,0x687b38,0x465b29,0x819242,0x72833a,0x758546][b];
    rod(P(U,V,H-.16*size),P(U+.18,V,H+.08*size),r*.69,r*.91,green,6);
    rod(P(U+.18,V,H+.08*size),P(U-.14,V+.16,H+.17*size),r*.91,.41*r,green,6)
   }
  }else if(Math.hypot(x,y)<38){
   for(let k=0;k<12;k++){
    const a=rand(i*12+k,j)*5,b=rand(j*8+k,i)*5;
    const top=.18+rand(i+k,j+17)*.36;
    tri(P(a-.05,b,0),P(a+.05,b,0),P(a+.09*Math.sin(t+i),b,top),0xa5a050)
   }
   if(rand(j,i)>.56)oval(0,0,.04,.33,.23,.22,0x99816a)
  }
 }
}
function finish(){
 if(!active)return;
 try{
  fauna();
  if(!count){canvas.style.display='none';return}
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  gl.viewport(0,0,w,h);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
  gl.uniform4f(gl.getUniformLocation(prog,'camera'),sn,cs,f,horizon);
  gl.uniform2f(gl.getUniformLocation(prog,'resolution'),w,h);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R32F,w,h,0,gl.RED,gl.FLOAT,depth);
  gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,count),gl.STREAM_DRAW);
  gl.drawArrays(gl.TRIANGLES,0,count/6);
 }catch(err){failed=true;active=false;$('gpuDetail').checked=false;$('gpuLabel').textContent='Software fallback';console.warn(err)}
}
return {begin,finish,person,deer,get enabled(){return active}}
})();
function finalControls(){
 const row=document.createElement('label');row.innerHTML='<input type="checkbox" id="gpuDetail" checked> <span id="gpuLabel">WebGL · 3D detail</span>';
 $('guide').prepend(row);$('gpuDetail').onchange=()=>dirty=true;
 const style=document.createElement('style');
 style.textContent='body.clean>*:not(#scene):not(#worldMap){visibility:hidden}body.clean #worldMap *{visibility:visible}#guide{overflow:auto}#guide label{line-height:1.45}';
 style.textContent+='body.clean #liveModels{visibility:visible!important}#reachBar{max-width:70vw}#reachText{max-width:270px}';
 document.head.append(style);
 const cinema=document.createElement('button');cinema.textContent='Hide controls · H';cinema.onclick=()=>document.body.classList.toggle('clean');$('guide').append(cinema);
 const note=document.createElement('p');note.textContent='H restores controls. G toggles slow forward flight. The camps and wildlife are illustrative scenarios.';$('guide').append(note);
 let glide=false;
 window.addEventListener('keydown',ev=>{
  if(ev.repeat||!$('worldMap')?.hidden||/INPUT|SELECT|TEXTAREA/.test(ev.target.tagName))return;
  if(ev.code==='KeyH')cinema.click();
  if(ev.code==='Escape')document.body.classList.remove('clean');
  if(ev.code==='KeyG'){glide=!glide;if(glide&&!flying){flight(true);altitude(55);pitch=-.17}}
  if(['KeyW','KeyS','Escape','KeyM'].includes(ev.code))glide=false
 });
 window.addEventListener('blur',()=>glide=false);
 window.addEventListener('pointerdown',()=>glide=false);
 let prev=0;
 function advance(now){
  if(glide&&flying&&!document.hidden&&$('worldMap')?.hidden){
   const step=Math.min(.07,(now-prev)/1000)*Math.max(8,zoom*.08)/cell;
   px=clamp(px+step*Math.sin(yaw),0,3332.99);py=clamp(py-step*Math.cos(yaw),0,3332.99);
   if(now-lastLoad>400){load();lastLoad=now}dirty=true
  }
  prev=now;requestAnimationFrame(advance)
 }
 requestAnimationFrame(advance)
}
