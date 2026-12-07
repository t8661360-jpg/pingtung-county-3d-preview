import {fetchDsmSampler} from './dsm-u16-v570.js?v=v570';
import {createWorldToLonLat,describeDsmFocus} from './scene-qa-v571-model.js?v=v571';
// No fetch or DOM in player mode; only explicit QA action loads immutable source bytes.
export function mountDsmInspector({host,mode,geo,heightAt,focus,manifestUrl=new URL('../terrain-source-output/manifest.json',import.meta.url)}){
 if(mode!=='qa')return;
 const root=host.querySelector('#county-qa-isolation')?.shadowRoot,details=root?.querySelector('details');if(!details)throw Error('DSM QA panel unavailable');
 const button=document.createElement('button');button.type='button';button.id='dsm-sample-focus';button.textContent='讀取來源 DSM／目前焦點';const output=document.createElement('pre');output.id='dsm-focus-receipt';output.setAttribute('role','status');output.textContent='來源資料未載入（不影響場景）。';details.append(button,output);
 const worldToLonLat=createWorldToLonLat(geo);let loaded=null;host.dataset.dsmQaState='idle';
 button.onclick=async()=>{button.disabled=true;host.dataset.dsmQaState='loading';output.textContent='校驗來源高程資料…';try{loaded??=await fetchDsmSampler(manifestUrl);const value=describeDsmFocus({point:focus(),worldToLonLat,sourceSampler:loaded,heightAt});host.dataset.dsmQaReceipt=JSON.stringify({...value,sha256:loaded.asset.binary.sha256});host.dataset.dsmQaState=value.status;output.textContent='WGS84 '+value.latitude.toFixed(6)+', '+value.longitude.toFixed(6)+'\nDSM: '+(value.sourceElevationMeters===null?'無有效資料':value.sourceElevationMeters.toFixed(2)+' m')+'\n模型地面: '+(value.modelGroundUnits===null?'未知':value.modelGroundUnits.toFixed(3)+' 世界單位')+'\n僅供比較：DSM 非 DTM、兩者單位不同。';}catch(e){loaded=null;delete host.dataset.dsmQaReceipt;host.dataset.dsmQaState='unavailable';output.textContent='高程資源未安裝或完整性驗證失敗；不套用至地形。';}finally{button.disabled=false;}};
}
