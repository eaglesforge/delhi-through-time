canvas.onpointerdown=e=>{
 if(drag)return;
 canvas.setPointerCapture(e.pointerId);manual();
 drag={id:e.pointerId,x:e.clientX,start:camera}
};
canvas.onpointermove=e=>{
 if(e.pointerId===drag?.id)steer(drag.start+(drag.x-e.clientX)*span/canvas.clientWidth)
};
canvas.onlostpointercapture=()=>drag=null;
window.onkeydown=e=>{
 if(library.open||e.target.matches('input')||e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft')move(-1);
 if(e.key==='ArrowRight')move(1)
};
$('#save').onclick=()=>{
 const w=canvas.width,h=canvas.height,card=surface(w,h+Math.round(w*.105));
 const c=card.getContext('2d');c.drawImage(canvas,0,0);
 c.fillStyle='#0c2426';c.fillRect(0,h,w,card.height-h);
 c.fillStyle='#ffdb9f';c.font=w*.036+'px Georgia';
 c.fillText(chapter.title,w*.035,h+w*.064,w*.52);
 c.textAlign='right';c.font=w*.019+'px Georgia';
 c.fillText('Delhi on the Wind  /  '+dateOf(chapter),w*.965,h+w*.047);
 c.font=w*.014+'px system-ui';c.fillText('Imagined view   ·   '+$('output').value,w*.965,h+w*.073);
 card.toBlob(blob=>{
  if(!blob)return toast('Could not create postcard');
  const a=document.createElement('a');a.download='Delhi-'+dateOf(chapter).replace(' ','-')+'-'+(index+1)+'.png';
  a.href=URL.createObjectURL(blob);a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000)
 })
};
// Opt-in wind and water from filtered noise. No recordings or music.
let audio,on=false;
function ambience(){
 const ac=new AudioContext(),buffer=ac.createBuffer(1,ac.sampleRate*5,ac.sampleRate);
 const data=buffer.getChannelData(0);
 for(let i=0;i<data.length;i++)data[i]=Math.random()*2-1;
 for(let [freq,rate,level] of [[340,.11,.26],[1420,.26,.047],[3300,.39,.019]]){
  const src=ac.createBufferSource(),filter=ac.createBiquadFilter(),gain=ac.createGain();
  src.buffer=buffer;src.loop=true;src.playbackRate.value=1+rate;
  filter.type='bandpass';filter.frequency.value=freq;filter.Q.value=.8;gain.gain.value=level;
  const wave=ac.createOscillator(),depth=ac.createGain();depth.gain.value=level*.56;
  wave.frequency.value=rate;wave.connect(depth).connect(gain.gain);wave.start();
  src.connect(filter).connect(gain).connect(ac.destination);src.start()
 }
 return ac
}
function syncAudio(){
 if(!audio)return;
 if(on&&!document.hidden)audio.resume();else audio.suspend();
 $('#audio').setAttribute('aria-pressed',on);
 $('#waves').setAttribute('d',on?'M16 9q3 3 0 6m3-9q6 6 0 12':'m16 10 5 5m0-5-5 5')
}
$('#audio').onclick=()=>{
 try{audio??=ambience();on=!on;syncAudio()}catch{toast('Sound unavailable in this browser')}
};
document.addEventListener('visibilitychange',syncAudio);
window.addEventListener('pagehide',()=>audio?.suspend());
window.addEventListener('pageshow',syncAudio);

function syncMotion(){
 const label=paused?'Play animation':'Pause animation';
 $('#motion').title=label;$('#motion').setAttribute('aria-label',label);
 $('#motion path').setAttribute('d',paused?'M6 4v16l13-8Z':'M8 5v14M16 5v14');
 $('#drift').setAttribute('aria-pressed',drifting&&!paused);
 $('#drift span').textContent=drifting?(paused?'Resume':'Stop drift'):elapsed===duration?'Replay':'Auto drift'
}
function steer(v){
 target=clamp(v,920,2680);
 if(paused){camera=target;render()}
}
function manual(){
 drifting=false;glide=null;captionMotion();syncMotion()
}
function move(step){
 manual();choose((index+step+chapters.length)%chapters.length,0,'pan');syncMotion()
}
$('#prev').onclick=()=>move(-1);
$('#next').onclick=()=>move(1);
$('#motion').onclick=()=>{
 paused=!paused;captionMotion();syncMotion()
};
$('#drift').onclick=()=>{
 if(drifting&&!paused){manual();target=camera;return}
 paused=false;drifting=true;joined=!reduced;glide=null;
 if(elapsed===duration)choose(0);
 else attachTour();
 syncMotion()
};
$('#speed').onclick=()=>{
 speed=({1:2,2:4,4:.5,.5:1})[speed];$('#speed').textContent=speed+'×'
};
hour.oninput=clock;
seek.max=chapters.length;
seek.oninput=()=>{
 const pos=+seek.value,i=Math.min(chapters.length-1,floor(pos));
 manual();choose(i,(pos-i)*duration);syncMotion()
};
seek.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){
  e.preventDefault();move(['ArrowRight','ArrowUp'].includes(e.key)?1:-1)
 }
};
const memory='wind-tour-v2';
window.addEventListener('pagehide',()=>{if(drifting)remember()});
function remember(){
 try{localStorage.setItem(memory,JSON.stringify([chapter.id,elapsed]))}catch{}
}
function saved(){
 try{
  const [id,at]=JSON.parse(localStorage.getItem(memory));
  const i=chapters.findIndex(c=>c.id===id);
  if(i>=0&&Number.isFinite(at)&&at>=0&&at<duration)return [i,at]
 }catch{}
 return null
}
function play(i=0,at=0){
 library.close();drifting=true;catchup=0;paused=false;choose(i,at);syncMotion()
}
const choices=chapters.map((c,i)=>{
 const b=document.createElement('button'),stamp=document.createElement('span');
 stamp.textContent=dateOf(c);b.append(stamp,c.title);
 b.onclick=()=>{library.close();manual();choose(i,0,'pan');syncMotion()};
 $('nav').append(b);return b
});
function browse(detail){
 $('#heading').textContent=detail?chapter.title:'Delhi through time';
 const note=$('#detail');note.replaceChildren();
 const description=document.createElement('p');
 description.textContent=detail?dateOf(chapter)+' · '+chapter.caption:
 `36 illustrated chapters · 7 min 48 sec at 1×. Auto drift stops for ${landmarkHold} seconds at each landmark. Drag a scene to explore it freely.`;
 note.append(description);
 if(detail){
  const credit=document.createElement('p');
  credit.textContent=chapter.id==='river'?
   'The opening is inspired by the project’s 5000 BCE landscape model. It imagines people on a possible riverbank. No camp at this spot has been established.':
   'The dates mark periods in the story. These illustrated views combine places at different scales. The skyline, people and activity are imagined.';
  note.append(credit);
  if(chapter.id!=='river'){
   const ref=document.createElement('a');[ref.textContent,ref.href]=sources[chapter.source];
   ref.textContent+=' ↗';ref.target='_blank';ref.rel='noopener noreferrer';note.append(ref)
  }
 }
 choices.forEach((b,i)=>b.setAttribute('aria-current',i===index));
 const resume=saved();$('#resume').hidden=!resume;
 if(resume){
  $('#resume').textContent='Resume · '+dateOf(chapters[resume[0]]);
  $('#resume').onclick=()=>play(...resume)
 }
 library.showModal();library.scrollTop=0;
 $('nav').scrollTop=choices[index].offsetTop-$('nav').offsetTop-45
}
$('#list').onclick=()=>browse(false);
$('#notes').onclick=()=>browse(true);
$('#close').onclick=()=>library.close();
$('#begin').onclick=()=>play();
library.onclick=e=>{if(e.target===library){
 const box=library.getBoundingClientRect();
 if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)library.close()
}};
let last=0,stored=-1,catchup=0,offset=0;
function attachTour(){
 // Ease in from the user’s current position without jumping back to the chapter edge.
 if(!elapsed&&index>0)elapsed=arrival;
 offset=camera-tourCamera();catchup=1;prepare(index+1)
}
function advance(dt){
 if(drifting){
  elapsed+=dt*speed;
  if(elapsed>=duration){
   if(index===chapters.length-1){
    elapsed=duration;camera=target=1800;manual();toast('2020 · Journey complete')
   }else choose(index+1,elapsed-duration,'tour')
  }
  if(drifting){
   catchup=Math.max(0,catchup-dt*speed/2.4);
   camera=target=tourCamera()+offset*smooth(catchup)
  }
  if(stored!==index*100+floor(elapsed)){stored=index*100+floor(elapsed);remember()}
  progress()
 }else if(glide){
  glide.progress+=dt/1.9;
  if(glide.progress>=1){
   skyOffset=glide.sky+glide.sign*glide.dist-routeX();
   glide=null;clean()
  }
 }else camera+=(target-camera)*(1-Math.exp(-dt*(drag?20:5)));
}
function frame(t){
 requestAnimationFrame(frame);
 if(t-last<14)return;
 const dt=Math.min(.085,(t-last)/1000);last=t;
 if(paused||document.hidden||library.open)return;
 time+=dt;advance(dt);render()
}
new ResizeObserver(resize).observe(canvas);
resize();choose(Math.max(0,chapters.findIndex(c=>c.year===Number(url.get('year')))));
syncMotion();requestAnimationFrame(frame);
if(saved())toast('Resume your journey in Chapters')

