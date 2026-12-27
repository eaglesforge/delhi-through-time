'use strict';
(()=>{
 const C=City10,T=C.temple18,old=C.display;
 const note=document.createElement('div');
 note.id='hours18';note.setAttribute('role','status');
 const style=document.createElement('style');
 style.textContent='#hours18{display:none;position:fixed;bottom:152px;left:50%;transform:translateX(-50%);pointer-events:none;z-index:14;border:1px solid #daba7b72;border-radius:8px;background:#152721e6;color:#ffe3aa;font:600 13px system-ui;text-align:center;padding:7px 13px;max-width:88vw;width:max-content}body.tomara #hours18:not(:empty){display:block}';
 document.head.append(style);document.body.append(note);
 C.display=(x,y,tour)=>{
 old(x,y,tour);
 const t=!tour&&!flying&&T.places.find(q=>Math.hypot(q.x-x,q.y-y)<q.r+8);
 const text=t?t.name+' temple  ·  '+(t.exit?'Closing · leave through the '+(t.k?'east':'south')+' door':!t.target?'Closed · opens at 06:00':t.open<.76?'Opening…':'Open until 18:00'):'';
 if(note.textContent!==text)note.textContent=text
 };
})();
