// One standalone boot per document; dynamic imports surface module-load errors.
let boot;
export function bootCountyPreview(){
 if(boot)return boot;
 const host=document.getElementById('world');
 if(!host)return Promise.resolve(null);
 boot=(async()=>{
  try {
   await import('./county-preview-layout.js');
   if(location.protocol==='file:')throw Error('Serve this ES-module application over HTTP(S), not file://');
   await import('./county-playtest.js?v=v545-hengchun');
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
