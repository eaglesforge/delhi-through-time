'use strict';
(()=>{
 const C=City10,F=C.country;
 const css=document.createElement('style');
 css.textContent=`
 @media(max-width:700px){
 body.tomara #clock{bottom:129px;max-width:170px;padding:5px 7px;font-size:11px}
 body.tomara #clock button{padding:3px 6px;font-size:11px}
 body.tomara #airBadge15{font-size:10px}
 body.tomara #period7{bottom:41px;padding:3px}
 body.tomara #period7 button,body.tomara #period7 select{font-size:11px;padding:4px 6px}
 body.tomara #guide10{top:100px;max-height:52vh;overflow:auto}
 body.tomara #fortMap{inset:3%;gap:4px;padding:6px}
 body.tomara #fortMap label{padding:0 2px;font-size:11px}
 body.tomara #fortMap strong{padding:0;font-size:12px}
 body.tomara #fortMap button{padding:5px;font-size:11px}
 body.tomara #legend7{font-size:11px}
 body.tomara footer{font-size:10px}
 }
 @media(max-width:415px){
 body.tomara #fortMap{grid-template-columns:1fr auto auto}
 body.tomara #fortMap strong{grid-column:1/-1}
 body.tomara #fortMap canvas{grid-row:3}
 body.tomara #fortMap{grid-template-rows:auto auto minmax(0,1fr) auto}
 body.tomara #spots7{max-width:124px}
 }`;
 document.head.append(css);
 const old=C.display;
 const stats=F.farms.length+' illustrative plots · '+(F.hamlets.length+2)+' village clusters';
 $('scale10').textContent+=' · '+stats;
 $('settings10').insertAdjacentHTML('afterbegin','<strong>Beyond the walls</strong><p>'+stats+'. Press M and choose Countryside for the full map. The fields and hamlets are possible layouts.</p><button id="fields16">Visit grain fields</button> <button id="aerial16">Fly over farms</button><hr>');
 $('fields16').onclick=()=>{C.navigate(43);$('guide').hidden=true};
 $('aerial16').onclick=()=>{C.navigate(42);$('guide').hidden=true};
 let select=$('spots7'),group=document.createElement('optgroup');group.label='Beyond the walls';
 const temples=[...select.options].slice(60);
 const extra=[...select.options].slice(53,60);
 for(let o of [...select.options].slice(42,53))group.append(o);
 select.append(group);
 if(extra.length){
 let life=document.createElement('optgroup');life.label='Stables and homes';
 for(let o of extra)life.append(o);
 select.append(life)
 }
 if(temples.length){
 let group=document.createElement('optgroup');group.label='Temples and torches';
 for(let o of temples)group.append(o);
 select.append(group)
 }
 C.display=(x,y,tour)=>{
 old(x,y,tour);
 if($('guide10').hidden||C.inside(x,y))return;
 let f=F.farms.find(f=>Math.abs(f.x-x)<f.w*.5+4&&Math.abs(f.y-y)<f.d*.5+4);
 $('goods10').textContent=(f?['Ripe grain','Green crop','Cut stubble','Grain nearing harvest','Leafy crop'][f.crop]+' · ':'')+(hour>=5&&hour<18?'Daylight work in the fields':'Farm tracks quiet after dark')+'. The slope comes from the terrain model. The crop and boundaries are imagined.'
 };
})();
