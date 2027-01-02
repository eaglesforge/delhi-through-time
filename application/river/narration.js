'use strict';
function detailSections(c,from,site){
 if(site)return [['Earlier view · '+yearName(site.year),allChapters.find(a=>a.year===site.year).body]];
 const change=from?'What changed since '+yearName(from.year)+'?':'Setting the scene';
 let transition=c.change;
 if(from?.year===1857.5&&c.year===1870)transition='After the September fighting, British forces retook the palace. Thousands of residents were forced out of Delhi. '+transition;
 const sections=[[change,transition],['Between the forts and settlements',c.between],['Reading this scene',c.note]];
 if([1398,1739,1857].includes(floor(c.year)))sections.push(['On the map','The marching groups, colours, damage and smoke are illustrative. They do not measure troop strength or identify individual houses.']);
 return sections
}

function recordingKey(c,site,mode){
 if(site)return 'f'+(ruins.indexOf(site)+1);
 const year=String(Math.abs(c.year)).replace('.','-');
 if(mode==='land')return 'l'+year;
 if(mode==='river'&&recordings['r'+year])return 'r'+year;
 return (c.year<0?'b':'a')+year
}
function recordingURL(key){
 const version=$('meta[name="audio-version"]').content;
 return 'voice/'+key+'.mp3'+(version?'?v='+version:'')
}
function createReader(){
 const button=$('#voice'),panel=$('#voicePanel'),rate=$('#rate'),volume=$('#volume'),transcript=$('#transcript');
 const progress=$('#reading'),error=$('#voiceError'),body=$('#body');
 const audio=new Audio();
 audio.hidden=true;document.body.append(audio);
 function load(key){try{return localStorage.getItem('delhi.read.'+key)}catch{return null}}
 function save(key,value){try{localStorage.setItem('delhi.read.'+key,value)}catch{}}
 let enabled=load('enabled')!=='off',finished=false,active=false,key='',generation=0,tail=0,timer;
 rate.value=load('rate')||'1';
 if(!rate.value)rate.value='1';
 volume.value=load('volume')??'100';audio.volume=Number(volume.value)/100;
 transcript.checked=load('transcript')!=='off';
 function settings(open){
  panel.hidden=!open;$('#voiceMenu').setAttribute('aria-expanded',String(open))
 }
 function update(){
  const label=enabled?'Narration on':'Narration off';
  button.setAttribute('aria-pressed',String(enabled));button.setAttribute('aria-label',label);
  $('#voice span').textContent=label;
  button.title=enabled?'Turn off narration':'Turn on narration';
  dirty=true
 }
 function caption(){
  body.textContent=key&&transcript.checked?recordings[key][1]:(relic||current()).body
 }
 function clock(t){return Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')}
 function display(){
  if(!key)return;
  const total=audio.duration||recordings[key][0],now=finished?total:audio.currentTime;
  $('#position').textContent=clock(now)+' / '+clock(total);
  $('#sectionName').textContent=finished?'End of scene':active?'AI narration · English':'Narration paused';
  progress.style.setProperty('--played',Math.min(100,100*now/total)+'%')
 }
 function pause(){
  generation++;active=false;clearTimeout(timer);audio.pause();display()
 }
 function reset(){
  pause();finished=false;tail=0;progress.hidden=error.hidden=true;
  if(key){
   key='';audio.removeAttribute('src');audio.load();caption()
  }
 }
 function fail(){
  if(!active)return;
  run(false);reset();
  error.textContent='Audio stopped. Press Listen to retry, or turn narration off to continue silently.';
  error.hidden=false;$('article').classList.remove('fold')
 }
 function guard(){
  clearTimeout(timer);
  if(active)timer=setTimeout(fail,20000)
 }
 audio.addEventListener('timeupdate',()=>{display();if(!audio.paused&&audio.readyState>=3)guard()});
 audio.addEventListener('error',()=>{if(audio.error)fail()});
 audio.addEventListener('ended',()=>{
  if(!key||!audio.ended)return;
  clearTimeout(timer);active=false;finished=true;tail=.85;display()
 });
 function play(){
  if(!enabled||active||finished)return;
  const token=++generation;
  active=true;error.hidden=true;
  if(!key){
   const id=recordingKey(current(),relic,landMode?'land':riverMode?'river':'atlas');
   if(!recordings[id])return fail();
   key=id;audio.src=recordingURL(key);caption();
   progress.hidden=false;$('article').scrollTop=0
  }
  audio.playbackRate=Number(rate.value);display();guard();
  audio.play().catch(()=>{if(token===generation)fail()})
 }
 function wait(dt){
  if(!enabled)return false;
  if(!finished){play();return true}
  tail=Math.max(0,tail-dt);return tail>0
 }
 function turn(on){
  reset();enabled=on;save('enabled',on?'on':'off');update();hold=0;
  if(playing&&enabled&&Number.isInteger(cursor)&&!skipIntro)play();
  updatePlayLabel()
 }
 function restart(once=false){
  settings(false);run(false);turn(true);skipIntro=false;
  if(!Number.isInteger(cursor))setCursor(round(cursor));
  if(once||relic)stopAt=cursor;
  run(true)
 }
 button.onclick=()=>{settings(false);turn(!enabled)};
 $('#voiceMenu').onclick=()=>settings(panel.hidden);
 $('#hideVoice').onclick=()=>settings(false);
 $('#restartVoice').onclick=()=>restart();
 rate.onchange=()=>{audio.playbackRate=Number(rate.value);save('rate',rate.value)};
 volume.oninput=()=>{audio.volume=Number(volume.value)/100;save('volume',volume.value)};
 transcript.onchange=()=>{save('transcript',transcript.checked?'on':'off');caption()};
 document.addEventListener('pointerdown',e=>{if(!e.target.closest('#voicePanel,.voiceBar'))settings(false)});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')settings(false)});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&enabled&&playing)run(false)});
 window.addEventListener('pagehide',()=>run(false));
 update();
 return {play,pause,reset,wait,restart,get enabled(){return enabled},get finished(){return finished}}
}
