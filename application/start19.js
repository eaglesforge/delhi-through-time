(()=>{
 // The old radar continually rewrites #back to a location on the 2D map.
 // Keep its state separate from navigation to the era selector.
 const back=document.getElementById('back');
 if(back&&location.pathname.endsWith('/walk15.html')&&!document.getElementById('atlasHome')){
  const link=document.createElement('a');
  link.id='atlasHome';link.href='../';link.textContent='← Home';
  link.setAttribute('aria-label','Home');
  link.style.cssText='display:inline-flex;align-items:center;background:#f2cf91;color:#132d28;text-decoration:none;font-weight:650';
  back.style.setProperty('display','none','important');
  back.before(link)
 }
 const q=new URLSearchParams(location.search).get('quality');
 if(q!==null&&/^[012]$/.test(q)){
 const preset=document.getElementById('preset');
 preset.value=q;preset.dispatchEvent(new Event('change'))
 }
})();
