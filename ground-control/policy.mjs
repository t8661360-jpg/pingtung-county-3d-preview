export function extendedSupportEvidence(d,f){
 const station=f?.stationGround,pier=f?.railPierSupport,w=d.wheelchairContact,train=d.railContact;
 const integer=(x)=>Number.isSafeInteger(x)&&x>=0;
 const stationValid=!!station&&station.mode==='existing-model-pads-natural-support'&&Array.isArray(station.entries)&&integer(station.checked)&&station.checked>=17&&station.checked===station.entries.length&&integer(station.unresolved)&&station.unresolved===station.entries.filter(e=>e.status==='unresolved').length;
 const pierValid=!!pier&&pier.mode==='existing-pier-anchor-natural-ground-or-visible-waterline'&&Array.isArray(pier.entries)&&integer(pier.checked)&&pier.checked>0&&pier.checked===pier.entries.length&&integer(pier.installed)&&integer(pier.unresolved)&&pier.installed+pier.unresolved===pier.checked&&pier.unresolved===pier.entries.filter(e=>e.status==='unresolved').length&&integer(pier.ground)&&integer(pier.waterline)&&pier.ground+pier.waterline===pier.installed;
 const chairValid=w?.status==='supported'&&w.mode==='wheelchair'&&w.contactMeshes===4&&integer(w.samples)&&w.samples>0&&Number.isFinite(w.minGap)&&Math.abs(w.minGap)<1e-6&&Number.isFinite(w.maxGap)&&w.maxGap>=-1e-6&&w.maxGap<=.12;
 const trainValid=!!train&&train.mode==='rendered-railhead-analytical-tread-centres'&&integer(train.cars)&&train.cars>0&&train.wheels===4*train.cars&&integer(train.matched)&&integer(train.unmatched)&&train.matched+train.unmatched===train.wheels&&integer(train.supportedCars)&&integer(train.unresolvedCars)&&train.supportedCars+train.unresolvedCars===train.cars;
 return {station:{status:stationValid?(station.unresolved?'unresolved':'sampled-clear'):'missing-or-invalid',checked:stationValid?station.checked:null,unresolved:stationValid?station.unresolved:null},railPier:{status:pierValid?(pier.unresolved?'unresolved':'sampled-support'):'missing-or-invalid',checked:pierValid?pier.checked:null,unresolved:pierValid?pier.unresolved:null,waterlineIllustrations:pierValid?pier.waterline:null},wheelchair:{status:chairValid?'static-sample-supported':'missing-invalid-or-unresolved'},train:{status:trainValid?(train.unresolvedCars||train.unmatched?'unresolved':'sampled-tread-support'):'missing-or-invalid',cars:trainValid?train.cars:null,unmatched:trainValid?train.unmatched:null,unresolvedCars:trainValid?train.unresolvedCars:null},note:'Extended diagnostics are not blanket approval; actual movement, slope, independent mesh support, survey and visual review remain required.'};
}
export function contactReview(receipt){
 const results=[],ids=['county-park','nmmba','south-gate','fuan'];
 for(const label of ['desktop','mobile']){
  const r=Array.isArray(receipt)?receipt.find(a=>a.label===label&&a.status==='passed'):null,d=r?.diagnostics??{};
  let f;try{f=JSON.parse(d.groundFoundationAudit??'null');}catch{}
  // These receipts are initial and after teleport walk samples, not running
  // footfall, jumping, flying, or marine movement. Threshold is in game units.
  const validContact=c=>c?.status==='supported'&&c.mode==='walk'&&Number.isFinite(c.minGap)&&Math.abs(c.minGap)<1e-6&&Number.isFinite(c.maxGap)&&c.maxGap>=-1e-6&&c.maxGap<=.12&&Number.isSafeInteger(c.samples)&&c.samples>0;
  const validBase=(x,min)=>x&&Number.isSafeInteger(x.checked)&&x.checked>=min&&x.unresolved===0&&x.intrusion===0&&Number.isFinite(x.maxOriginalGap);
  const start=validContact(d.groundContactStart),arrival=validContact(d.groundContactArrival),foundation=Boolean(f?.mode==='analytic-model-terrain'&&validBase(f.original,12)&&validBase(f.classified,1)&&Number.isSafeInteger(f.roadTriangles)&&f.roadTriangles>0);
  const t=f?.treeRoots,roots=Boolean(t&&Number.isSafeInteger(t.checked)&&t.checked>100&&t.adjusted===t.checked&&t.unresolved===0&&Number.isFinite(t.maxOriginalGap)&&t.maxOriginalGap>=0);
  const samePoint=(a,b)=>Array.isArray(a)&&Array.isArray(b)&&a.length===2&&b.length===2&&a.every((n,i)=>Number.isFinite(n)&&Math.abs(n-b[i])<=1e-8);
  const fixed=f?.fixedLandmarks;
  const landmarks=Array.isArray(fixed)&&fixed.length===ids.length&&ids.every(id=>fixed.filter(q=>q.id===id).length===1)&&fixed.every(q=>q.placed===true&&q.offset===0&&samePoint(q.anchor,q.point)&&Number.isSafeInteger(q.foundationSamples)&&q.foundationSamples>0&&Number.isFinite(q.maxOriginalGap));
  results.push({label,start,arrival,foundation,roots,landmarks,ready:start&&arrival&&foundation&&roots&&landmarks,contactStart:d.groundContactStart??null,contactArrival:d.groundContactArrival??null,foundationAudit:f??null,extendedSupport:extendedSupportEvidence(d,f)});
 }
 return {ready:results.every(x=>x.ready),results,thresholdNote:'Start/arrival maximum sampled gap <=0.12 model units, an internal visual warning threshold, not real metres or a physical survey.',coveragePending:['wheelchair and bicycle/scooter actual moving views','NPCs and other independent landmarks','station platforms, bridge piers, waterside platforms','actual terrain triangles, slope gaps and visual review']};
}
