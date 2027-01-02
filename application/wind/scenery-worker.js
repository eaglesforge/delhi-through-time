'use strict';
// Transfer only the three static planes. People, weather and traffic stay live.
importScripts('paint.js?v=25632D570D98B68F','landmarks.js?v=B66CA8B5366F13C4','city.js?v=45DEB0483F50446B');
onmessage=({data:{i,c,era}})=>{
 const planes=era<0?district(c):paintBanks(era);
 const art={};
 for(const key of Object.keys(planes))art[key]=planes[key].transferToImageBitmap();
 postMessage({i,art},Object.values(art))
}
