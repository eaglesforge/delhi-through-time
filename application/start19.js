(()=>{
 const q=new URLSearchParams(location.search).get('quality');
 if(q!==null&&/^[012]$/.test(q)){
 const preset=document.getElementById('preset');
 preset.value=q;preset.dispatchEvent(new Event('change'))
 }
})();
