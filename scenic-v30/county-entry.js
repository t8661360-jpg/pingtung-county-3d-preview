// One standalone boot per document; dynamic imports surface module-load errors.
let boot;
export function bootCountyPreview(){
 if(boot)return boot;
 const host=document.getElementById('world');
 if(!host)return Promise.resolve(null);
 boot=(async()=>{
  try {
   await import('./county-preview-layout.js');
   const hud=document.getElementById('v553-hud-toggle');if(hud){const card=hud.closest('.card');hud.onclick=()=>{const compact=card.dataset.compact!=='true';card.dataset.compact=String(compact);hud.setAttribute('aria-expanded',String(!compact));hud.setAttribute('aria-label',compact?'展開地圖資訊':'收合地圖資訊');hud.textContent=compact?'展開資訊':'收合資訊';};}
   if(location.protocol==='file:')throw Error('Serve this ES-module application over HTTP(S), not file://');
   await import('./county-playtest.js?v=v553-native');
   return host.dataset.previewStatus;
  }catch(error){
   host.dataset.previewStatus='unavailable';
   host.dispatchEvent(new Event('county-preview-status'));
   const live=document.getElementById('live'),fallback=document.getElementById('county-fallback');
   if(live)live.textContent='3D 模組載入失敗，請使用 HTTP(S) 網頁重新開啟。';
   if(fallback)fallback.hidden=false;
   console.error(error);
   return 'unavailable';
  }
 })();
 return boot;
}
if(document.getElementById('world'))void bootCountyPreview();
