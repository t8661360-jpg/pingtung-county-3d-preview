export function contactReview(receipt){
 const results=[];
 for(const label of ['desktop','mobile']){
  const r=Array.isArray(receipt)?receipt.find(a=>a.label===label&&a.status==='passed'):null,d=r?.diagnostics??{};
  let f;try{f=JSON.parse(d.groundFoundationAudit??'null');}catch{}
  const validContact=c=>c?.status==='supported'&&c.mode==='walk'&&Number.isFinite(c.minGap)&&Math.abs(c.minGap)<1e-6&&Number.isSafeInteger(c.samples)&&c.samples>0;
  const validBase=(x,min)=>x&&Number.isSafeInteger(x.checked)&&x.checked>=min&&x.unresolved===0&&x.intrusion===0&&Number.isFinite(x.maxOriginalGap);
  const start=validContact(d.groundContactStart),arrival=validContact(d.groundContactArrival),foundation=Boolean(f?.mode==='analytic-model-terrain'&&validBase(f.original,12)&&validBase(f.classified,1)&&Number.isSafeInteger(f.roadTriangles)&&f.roadTriangles>0);
  results.push({label,start,arrival,foundation,ready:start&&arrival&&foundation,foundationAudit:f??null});
 }
 return {ready:results.every(x=>x.ready),results,coveragePending:['wheelchair and bicycle/scooter actual moving views','NPCs and independent landmarks','station platforms, bridge piers, waterside platforms','actual terrain triangles, slope gaps and visual review']};
}
