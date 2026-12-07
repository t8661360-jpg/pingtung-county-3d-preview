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
  results.push({label,start,arrival,foundation,roots,landmarks,ready:start&&arrival&&foundation&&roots&&landmarks,contactStart:d.groundContactStart??null,contactArrival:d.groundContactArrival??null,foundationAudit:f??null});
 }
 return {ready:results.every(x=>x.ready),results,thresholdNote:'Start/arrival maximum sampled gap <=0.12 model units, an internal visual warning threshold, not real metres or a physical survey.',coveragePending:['wheelchair and bicycle/scooter actual moving views','NPCs and other independent landmarks','station platforms, bridge piers, waterside platforms','actual terrain triangles, slope gaps and visual review']};
}
