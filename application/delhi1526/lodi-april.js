'use strict';
(()=>{
 const {sin,cos,PI}=Math;
 // Part 2 §9. Day (Julian), declination, sunrise, solar noon and sunset in IST minutes.
 const sunTable=[[1,8.01,361,742,1124],[5,9.47,356,741,1126],[10,11.23,351,740,1129],
  [12,11.91,349,739,1130],[15,12.92,346,739,1131],[18,13.89,343,738,1133],[20,14.51,342,738,1134]];
 const scenes=[
  [5,'Early April · Scouts return from the northern road. Guards watch the market approach.'],
  [11,'Supplies · More grain is held in store. Fewer merchants bring goods to the lanes.'],
  [13,'News from Panipat · Couriers travel through Firozabad. The market still opens at dawn.'],
  [19,'Waiting · Visitors gather around the shrines. Trading resumes as the afternoon cools.'],
  [20,'Alarm · Stalls stay shuttered and guards patrol the approaches.']
 ];
 const stamp=m=>String(Math.floor(m/60)).padStart(2,'0')+':'+String(Math.round(m)%60).padStart(2,'0');
 let model;
 function choose(){
  const day=+$('april').value;
  const i=Math.max(1,sunTable.findIndex(r=>r[0]>=day)),a=sunTable[i-1],b=sunTable[i];
  const [,decl,rise,noon,set]=a.map((v,j)=>v+(b[j]-v)*(day-a[0])/(b[0]-a[0]));
  model={day,decl:decl*PI/180,rise:rise/60,noon:noon/60,set:set/60};
  $('date26').textContent=day+' Apr';
  $('daylight26').textContent='Sunrise '+stamp(Math.round(rise))+' · Sunset '+stamp(Math.round(set))+' IST';
  $('scenario26').textContent='Scenario · '+scenes.find(r=>day<=r[0])[1];
  City10.refresh17=dirty=true;groundCache=previousView=null
 }
 Lodi.sunAt=t=>{
  const angle=(t-model.noon)*PI/12,d=model.decl,l=.4994;
  const east=-cos(d)*sin(angle),north=sin(d)*cos(l)-cos(d)*sin(l)*cos(angle);
  return {east,north,up:sin(l)*sin(d)+cos(l)*cos(d)*cos(angle)}
 };
 Lodi.updateApril=()=>{
  const {day,rise,set}=model;
  const daylight=hour>=rise&&hour<set,heat=hour>=11&&hour<15.5;
  const busy=daylight&&!heat,market=day!==20&&daylight;
  Lodi.state={day,daylight,heat,market,busy,crowd:+$('crowd26').value};
  const title=day===20?'Quiet watch':!daylight?'After dark':heat?'Midday rest':hour<11?'Morning trade':'Evening trade';
  if($('date26').title!==title)$('date26').title=title;
  $('stamp').title='IST · '+title;
 };
 // A scenario distribution, not a claim about the positions of surviving villages.
 const villages=Lodi.villages=[];
 const farm=(x,y)=>villages.push({x,y,id:villages.length});
 function scatter(){
  farm(3350,6630);
  const river=Lodi.xy('YAM-1526-CL');
  for(let i=0;i<5000&&villages.length<215;i++){
   const x=4800+(rand(i,871)-.5)*96000,y=10150+(rand(i,817)-.5)*96000;
   if(x> -2000&&x<11300&&y> -4400&&y<16000)continue;
   if(villages.some(v=>(x-v.x)**2+(y-v.y)**2<1500**2))continue;
   const j=river.findIndex(p=>p[1]<y);
   if(j>0){
    const [a,b]=river[j-1],[c,d]=river[j];
    if(Math.abs(x-a-(c-a)*(y-b)/(d-b))<750)continue
   }
   farm(x,y)
  }
 }
 Lodi.installApril=()=>{
  scatter();
  $('date26').onclick=()=>{$('guide').hidden=false;$('april').focus()};
  $('april').oninput=choose;
  $('crowd26').onchange=()=>{City10.refresh17=dirty=true};
  $('april').value=clamp(+query.get('day')||15,1,20);choose()
 };
 // Retain the source rings. These area-matched scenarios are not surveyed wall traces.
 Lodi.bounds={};
 for(const [id,ha] of Object.entries({'SET-01':76,'SET-02':380,'SET-04':170,'SET-05':260,'SET-06':16,'SET-07':500,'SET-09':26})){
  const p=Lodi.xy(id);let twice=0,x=0,y=0;
  for(let i=1;i<p.length;i++){
   const [a,b]=p[i-1],[c,d]=p[i],cross=a*d-b*c;
   twice+=cross;x+=(a+c)*cross;y+=(b+d)*cross
  }
  x/=3*twice;y/=3*twice;
  const k=Math.sqrt(ha*20000/Math.abs(twice));
  Lodi.bounds[id]=p.map(([a,b])=>[x+(a-x)*k,y+(b-y)*k])
 }
})();
