// Baseline positions from V5.65 browser artifact 16039199883 and original source footprints.
export const STATIONS=[["屏東","ground-foyer",[-26.091604195180484,-102.77442206050107]],["歸來","ground-foyer",[-20.85016390943537,-96.74605304113867]],["麟洛","ground-foyer",[-16.703496286703082,-89.93486619508423]],["六塊厝","ground-foyer",[-33.297912842535865,-101.5709475750434]],["西勢","ground-foyer",[-12.17443546655893,-82.50883515897074]],["潮州","ground-foyer",[-8.836361787306508,-56.984713041609496]],["林邊","ground-foyer",[-15.801166480566822,-8.846906579679843]],["崁頂","side-platform",[-16.140552193632644,-42.72080809564554]],["佳冬","side-platform",[-3.898400471643194,-1.930504953471241]],["東海","side-platform",[6.412602677860722,2.5880584169219234]],["加祿","side-platform",[25.74687323459527,29.514254950077113]]];
export const BUILDINGS=[{"id":"641395882","name":"東港漁港立體停車場","version":"8","vertices":17,"point":[-41.50899910870491,-24.106610627647683]},{"id":"643136275","name":"東港漁港安檢所","version":"2","vertices":4,"point":[-43.36747967999884,-23.260321770000843]},{"id":"1137160962","name":"鹽埔進海宮","version":"1","vertices":4,"point":[-43.865291400000196,-27.018121357500284]}];
export function targetedSiteReview(receipt,stations,buildings){
 const same=(a,b)=>Array.isArray(a)&&a.length===2&&a.every((v,i)=>Number.isFinite(v)&&Math.abs(v-b[i])<=.00001);
 const output=[];
 for(const label of ["desktop","mobile"]){
  const d=Array.isArray(receipt)?receipt.find(r=>r.label===label&&r.status==="passed")?.diagnostics:null;
  let station,harbor;try{station=JSON.parse(d?.stationGroundAudit??"null");}catch{}try{harbor=JSON.parse(d?.harborSourceBuildings??"null");}catch{}
  const complete=station?.method==="exact-footprint-transport-and-physical-land-v566"&&Array.isArray(station.entries)&&station.checked>=52&&station.checked===station.entries.length&&station.unresolved===0&&station.entries.every(e=>e.status!=="unresolved");
  const stationResults=stations.map(([name,kind,point])=>{
   const rows=Array.isArray(station?.entries)?station.entries.filter(e=>e.name===name&&e.kind===kind):[],e=rows[0];
   const ready=rows.length===1&&station?.method==="exact-footprint-transport-and-physical-land-v566"&&["contact-or-embedded","skirt-fitted"].includes(e.status)&&same(e.point,point)&&e.supportMode==="exact-ring-and-physical-dry-support"&&e.geometry?.ok===true&&Array.isArray(e.geometry.conflicts)&&e.geometry.conflicts.length===0&&Number.isSafeInteger(e.foundationSamples)&&e.foundationSamples>0;
   return {name,kind,ready,reason:ready?null:e?.reason??"missing-or-invalid-target-receipt",geometry:e?.geometry??null};
  });
  const harborResults=buildings.map(s=>{
   const rows=Array.isArray(harbor)?harbor.filter(e=>e.id===s.id):[],e=rows[0];
   const ready=rows.length===1&&e.placed===true&&e.version===s.version&&e.sourceVertices===s.vertices&&same(e.point,s.point)&&e.offset===0&&e.supportMode==="exact-ring-and-physical-dry-support"&&e.geometry?.ok===true&&Array.isArray(e.geometry.conflicts)&&e.geometry.conflicts.length===0&&Number.isFinite(e.geometry.marketDistance)&&e.geometry.marketDistance>.008&&Number.isSafeInteger(e.foundationSamples)&&e.foundationSamples>0;
   return {name:s.name,id:s.id,ready,reason:ready?null:e?.reason??"missing-or-invalid-target-receipt",geometry:e?.geometry??null};
  });
  output.push({label,stationAuditComplete:complete,stations:stationResults,harbor:harborResults,ready:complete&&stationResults.every(s=>s.ready)&&harborResults.every(s=>s.ready)});
 }
 return {ready:output.every(r=>r.ready),results:output,note:"Named V5.65 failures must be resolved on both devices, with unchanged archived model coordinates, precise footprint evidence and foundation samples. This is still a model-space check, not independent survey or complete artistic acceptance. Yanpu temple retained as regression control; Fangliao frontage and other unverified structures remain separately pending."};
}
