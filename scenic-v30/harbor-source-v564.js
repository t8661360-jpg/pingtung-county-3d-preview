// Archived OpenStreetMap ways, © OpenStreetMap contributors, ODbL 1.0.
// https://www.openstreetmap.org/copyright
// CI 47583169729 artifact 15959815872, donggang-yanpu-osm-waterfront.json.
// Source XML SHA256 e93e829822f42fe827ec68ce1224f9bc34e5dcf5f45018c1a93fdd4f4e45fc3d.
// Archived JSON SHA256 58213c17cc9c58b9f01e4e869e1042f889479af8a2ea5bb84830d080da2177c6.
// Original closed polygon checked valid in EPSG:3826; duplicate closing coordinate omitted only.
export const HARBOR_FOOTPRINTS=[{"id":"641395882","version":"8","name":"東港漁港立體停車場","kind":"building","levels":3,"ring":[[120.4431451,22.4677912],[120.4431385,22.4674671],[120.4432549,22.4674597],[120.4434167,22.4674552],[120.4436158,22.4674574],[120.4436607,22.4674655],[120.4436971,22.4674801],[120.4437381,22.4675062],[120.4437748,22.4675483],[120.4437765,22.4675996],[120.4437722,22.4676419],[120.4437386,22.4677125],[120.443687,22.4677584],[120.4435986,22.4677774],[120.4435579,22.4677775],[120.4433913,22.4677757],[120.4432585,22.4677906]]},{"id":"643136275","version":"2","name":"東港漁港安檢所","kind":"building","levels":null,"ring":[[120.4385192,22.4655695],[120.4383689,22.4654475],[120.4384168,22.4653971],[120.4385671,22.4655191]]},{"id":"1080860702","version":"1","name":"東港大橋","kind":"bridge","levels":null,"ring":[[120.4600761,22.4769487],[120.4602934,22.4771041],[120.4591937,22.4782243],[120.4577361,22.479568],[120.4575467,22.4793868],[120.4590145,22.4779898]]},{"id":"1137160962","version":"1","name":"鹽埔進海宮","kind":"building","levels":null,"ring":[[120.4369576,22.4751723],[120.4371525,22.4752095],[120.43726,22.4747301],[120.4370649,22.4746928]]}];
export function ringArea(r){if(!Array.isArray(r)||r.length<3||r.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)))return 0;const a=r[0];let n=0;for(let i=0;i<r.length;i++){const p=r[i],q=r[(i+1)%r.length];n+=(p[0]-a[0])*(q[1]-a[1])-(q[0]-a[0])*(p[1]-a[1]);}return Math.abs(n)/2;}
export function planHarborBuilding(source,{geo,heightAt,landAt,clear,cover,skirt,footprintCheck}){
 const ring=source.ring.map(p=>geo(...p));if(!(ringArea(ring)>1e-9))return {placed:false,reason:'invalid-source-ring'};
 const geometry=footprintCheck?.(ring,source)??null;if(geometry&&!geometry.ok)return {placed:false,reason:'source-footprint-conflict',geometry};
 const heights=[];let supportFailure=null;
 const safe=(x,z,r)=>{if(landAt(x,z)!=='main'){supportFailure='no-dry-physical-support';return false;}if(!clear(x,z,r)){supportFailure='hydro-corridor-or-wet-support';return false;}for(let i=0;i<=8;i++){const a=i*Math.PI/4,p=i===8?[x,z]:[x+r*Math.cos(a),z+r*Math.sin(a)],h=heightAt(...p);if(landAt(...p)!=='main'){supportFailure='no-dry-physical-support';return false;}if(!Number.isFinite(h)){supportFailure='nonfinite-support-height';return false;}heights.push(h);}return true;};
 const mask=cover(ring,safe,{step:footprintCheck ? .012:.025,margin:.008,budget:footprintCheck?12000:1000});
 if(!mask.ok||!heights.length)return {placed:false,reason:'source-footprint-'+mask.reason,supportFailure,failedPoint:mask.failedPoint??null,geometry};
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.02));for(let j=0;j<=n;j++){const t=j/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];if(landAt(...p)!=='main'||!Number.isFinite(heightAt(...p)))return {placed:false,reason:'source-edge-not-supported'};heights.push(heightAt(...p));}}
 const base=Math.max(...heights),low=Math.min(...heights);if(base-low>.10)return {placed:false,reason:'excessive-source-footprint-slope'};
 const foundation=skirt(ring,base,heightAt,.02);if(!foundation||foundation.maxIntrusion>1e-6)return {placed:false,reason:'unresolved-foundation'};
 const x=ring.reduce((a,p)=>a+p[0],0)/ring.length,z=ring.reduce((a,p)=>a+p[1],0)/ring.length;
 return {placed:true,ring,x,z,radius:Math.max(...ring.map(p=>Math.hypot(p[0]-x,p[1]-z))),base,foundation,sourceCellSamples:mask.samples,sourceArea:ringArea(ring),geometry,supportMode:footprintCheck?'exact-ring-and-physical-dry-support':'legacy-disc',height:source.levels===3?.126:.065};
}
