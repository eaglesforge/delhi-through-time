// Phase 3C. Phase 1 Vegetation.csv and [R B I K] suggest habitat analogues.
// Silhouettes, age, density, timber and seasonal response are illustrations (D).
// Ground locations are deterministic. The canopy uses depth-tested, camera-facing
// cutouts, and the soft ground shadows approximate sun direction without tracing rays.
(() => {
'use strict';
const N=224, sprites=new Map();
// crown half-span, branch height, foliage hue, clump size, illustrative max size (m)
const types=[
 [68,117,77,17,10], // Dhau
 [84,91,66,13,7],   // Khejri
 [77,132,95,20,18], // Arjun
 [62,145,105,22,15],// Jamun
 [68,120,50,0,9],   // snag
 [82,50,64,0,3.6]   // fallen timber
];
function crown(kind,variant){
 const key=kind*4+variant;
 if(sprites.has(key))return sprites.get(key);
 const canvas=document.createElement('canvas');canvas.width=N;canvas.height=N;
 const g=canvas.getContext('2d',{willReadFrequently:true});
 let seed=4339+key*991;
 const r=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const [span,trunk,hue,leaf]=types[kind];
 const bark=['#51402f','#443323','#736453','#4b3d30','#62513b','#55422d'][kind];
 const line=(x,y,a,b,w,c)=>{
  g.lineCap='round';g.lineWidth=w;g.strokeStyle=c;
  g.beginPath();g.moveTo(x,y);g.lineTo(a,b);g.stroke()
 };
 function limb(x,y,X,Y,w){
  let mx=(x+X)/2+(r()-.5)*w*1.6,my=(y+Y)/2+(r()-.5)*w;
  line(x,y,mx,my,w,bark);line(mx,my,X,Y,w*.69,bark);
  line(x-w*.28,y,mx-w*.28,my,w*.18,'#d8ad7469');line(mx-w*.28,my,X-w*.2,Y,w*.14,'#d8ad7469')
 }
 const leaves=[];
 function spray(x,y,tx,ty,width,level){
  const a=x+(tx-x)*.5+(r()-.5)*9,b=y+(ty-y)*.48+(r()-.5)*7;
  limb(x,y,a,b,width);
  if(level>0){
   for(let side of [-1,1])spray(a,b,tx+side*(3+r()*6),ty+(r()-.5)*18,width*.65,level-1)
  }else{
   limb(a,b,tx,ty,width*.62);
   if(leaf&&r()>.13)leaves.push([tx,ty,.57+r()*.62])
  }
 }
 if(kind===5){
  limb(18,217,127,214,11);limb(127,214,207,221,6);
  limb(65,215,53,199,4);limb(53,199,23,188,2);
  limb(140,213,153,181,3);limb(153,181,183,167,1.6);
  line(16,217,18,217,8,'#a68860')
 }else{
  const x=112+(r()-.5)*18;
  limb(112,223,x,trunk,kind===2?12:8);
  for(let i=0;i<4;i++)limb(112,206,98+27*r(),223,3.5);
  const branches=kind===4?5:10;
  for(let i=0;i<branches;i++){
   const offset=(2*(i+r())/branches-1);
   const endX=x+offset*span*.93;
   const endY=34+r()*32+Math.abs(offset)*(kind===1?19:58)+(kind===1?24:0);
   spray(x,trunk+27*r(),endX,endY,3.5+r()*2.7,kind===4?1:2)
  }
  // Sunlit flecks above darker, irregular masses. Warm and cool foliage intermixed.
  for(let [cx,cy,k] of leaves){
   const radius=k*leaf, hue0=hue+Math.floor(r()*16)-8;
   const base=kind===3?21:25;
   for(let m=0;m<70;m++){
    let a=r()*Math.PI*2,l=Math.sqrt(r()),u=l*Math.cos(a),v=l*Math.sin(a);
    let bright=base+Math.floor((100-cy)*.12-8*v-4*u+r()*14);
    g.fillStyle='hsl('+hue0+', '+(24+variant*3)+'%, '+bright+'%)';
    g.beginPath();g.ellipse(cx+u*radius,cy+v*radius*(kind===1?.48:.83),1+r()*3.6,1+r()*2.6,r()*2,0,Math.PI*2);g.fill()
   }
  }
 }
 let sheet=g.getImageData(0,0,N,N).data;
 sprites.set(key,sheet);
 return sheet
}
window.drawFlora=function({w,h,f,depth,rgb,px,py,cs,sn,cell,eye,line,zoom,season,byte,height,rand,clamp,quality=1,time=0,light=1,sunX=0,water,trees}){
 if(!trees||zoom>960)return;
 let range=[360,620,900][quality],R=Math.ceil(range/cell),cx=px|0,cy=py|0;
 const bit=1<<season, moisture=(season-1)*.19, bright=.13+.87*light, gold=season===0?1:0;
 const wind=Math.sin(time*1.57),gust=Math.sin(time*2.31);
 for(let i=Math.max(0,cx-R);i<=Math.min(3331,cx+R);i++){
  for(let j=Math.max(0,cy-R);j<=Math.min(3331,cy+R);j++){
   const dx=(i+.5-px)*cell,dy=(j+.5-py)*cell,D=dx*sn-dy*cs;
   if(D< -22||D>range+22||Math.abs(dx*cs+dy*sn)>D*w/(2*f)+53)continue;
   const damp=waterAt(i,j,1)>12;
   const rock=byte(i,j,5)/255;
   const cover=byte(i,j,4)/255+moisture;
   const patch=rand(i>>1,j>>1);
   const density=clamp((.025+Math.max(0,cover-.17)*1.34+.14*(damp?1:0))*(.47+patch*1.16)*(1-rock*.82),.008,.93);
   const reps=quality===0?4:quality===1?7:9;
   for(let k=0;k<reps;k++){
    const code=i*11+k;
    if(rand(code,j)>density)continue;
    const x=i+rand(code+313,j),y=j+rand(code,j+121);
    const a=(x-px)*cell,b=(y-py)*cell,d=a*sn-b*cs;
    if(d<1.35||d>range)continue;
    const screen=w*.5+(a*cs+b*sn)*f/d;
    if(screen< -10*f/d||screen>w+10*f/d||water(x,y)>0||campClearing(x,y))continue;
    const pick=rand(code+7,j+23),age=rand(code+11,j+99);
    const kind=pick<.027?4:pick<.063?5:damp?(pick<.59?2:3):(rock>.12||cover>.45||pick<.37?0:1);
    const metres=types[kind][4]*(.38+.68*Math.sqrt(age)),size=f*metres/d;
    const X=screen-size*.5,Y=line+(eye-height(x,y)+.1)*f/d-size;
    if(Y>h||Y+size<0||X>w||X+size<0||size<2)continue;
    const variant=(rand(code,j+31)*4)|0,tex=crown(kind,variant);
    const fade=clamp((range-d)/(range*.4),0,1)*clamp((960-zoom)/470,0,1);
    const opacity=fade*(1-.57*d/range),gain=bright*(.9+variant*.048);
    if(d<[50,130,235][quality]&&size>5&&light>.08){
     const rx=size*(kind===5?.40:.23+Math.abs(sunX)*.12),ry=Math.max(1.1,rx*Math.min(.7,(zoom+.35)/d));
     const mid=screen-sunX*rx*.86,base=Y+size*.99;
     for(let v=Math.max(0,(base-ry)|0);v<Math.min(h,base+ry);v++){
      let vv=(v-base)/ry;
      for(let u=Math.max(0,(mid-rx)|0);u<Math.min(w,mid+rx);u++){
       const p=v*w+u,uu=(u-mid)/rx,q=1-uu*uu-vv*vv;
       if(q<=0||Math.abs(depth[p]-d)>metres*.56)continue;
       const tint=1-q*light*(quality===2?.53:.43);
       rgb[p*4]*=tint;rgb[p*4+1]*=tint;rgb[p*4+2]*=tint
      }
     }
    }
    const sway=kind>=4||quality===0?0:size*.011*(wind*Math.sin(i+j)+gust*.28);
    const inv=N/size,flip=(variant&1)!==0;
    for(let v=Math.max(0,Math.ceil(Y));v<Math.min(h,Y+size);v++){
     const row=((v-Y)*inv)|0,shift=X+sway*(1-row/N)**2;
     const end=Math.min(w,shift+size);
     for(let u=Math.max(0,Math.ceil(shift));u<end;u++){
      const p=v*w+u;if(depth[p]<d)continue;
      const col=((u-shift)*inv)|0;
      const idx=(row*N+(flip?N-1-col:col))*4;
      if(tex[idx+3]<80)continue;
      depth[p]=d;
      const z=p*4;
      rgb[z]=rgb[z]*(1-opacity)+(tex[idx]+gold*16)*gain*opacity;
      rgb[z+1]=rgb[z+1]*(1-opacity)+tex[idx+1]*gain*opacity;
      rgb[z+2]=rgb[z+2]*(1-opacity)+tex[idx+2]*gain*opacity
     }
    }
   }
  }
 }
 // Fine blades on the dry plain, reed plumes on damp margins only.
 if(zoom>14)return;
 const step=[.93,.66,.48][quality],reach=[12,19,25][quality],r=Math.ceil(reach/step);
 const ix=Math.floor(px*cell/step),iy=Math.floor(py*cell/step);
 for(let i=ix-r;i<=ix+r;i++)for(let j=iy-r;j<=iy+r;j++){
  if(rand(i,j)<.29)continue;
  const x=(i+rand(i+91,j))*step/cell,y=(j+rand(i,j+327))*step/cell;
  if(x<0||x>=3333||y<0||y>=3333)continue;
  const a=(x-px)*cell,b=(y-py)*cell,d=a*sn-b*cs;
  if(d<1.2||d>=reach)continue;
  const X=w*.5+(a*cs+b*sn)*f/d;
  if(X<-20||X>w+20)continue;
  const wet=water(x,y);
  if(campClearing(x,y)||wet>2||byte(x|0,y|0,5)>130)continue;
  const reed=(wet===2||((waterAt(x|0,y|0,1)>12)&&rand(i+13,j)>.59));
  if(!reed&&wet===1)continue;
  const Y=line+(eye-height(x,y)+.02)*f/d;
  const len=(reed?.7+rand(i+11,j)*1.04:.055+rand(i+17,j)*.27)*(1-(d/reach)**3)*f/d;
  if(Y-len>h||Y<0)continue;
  const breeze=quality===0?0:.105*wind*Math.cos(i*.12+j*.17)+.045*gust;
  const base=(rand(i+3,j)*44+89)*bright;
  for(let k=0;k<5+quality*2;k++){
   const lean=(rand(i+k,j+12)-.5)*(reed?.53:1.33),l=len*(.38+.61*rand(i+2,j+k));
   for(let t=0;t<l;t++){
    let u=Math.round(X+t*(lean+breeze*t/l)),v=Math.round(Y-t);
    if(u<0||u>=w||v<0||v>=h)continue;
    const p=v*w+u;
    if(depth[p]<d-.12)continue;
    const c=base+bright*30*t/l,plume=reed&&t>.87*l&&k%4===0;
    depth[p]=d;
    rgb[4*p]=c+(plume?58:reed?-32:gold*40)*bright;
    rgb[4*p+1]=c+(plume?38:reed?4:-5)*bright;
    rgb[4*p+2]=c*(plume?.91:.43);
   }
  }
 }
};
})();

