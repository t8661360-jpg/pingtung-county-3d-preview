// © OpenStreetMap contributors, ODbL 1.0 https://www.openstreetmap.org/copyright
// CI 47588624874 artifact 15961707782: dapeng-outlet-source.json;
// original XML SHA256 f1cc5e45b020f996554668950452f3738d3873a4438c0a18c34195246c7bcc9e.
// Coast way 585473970 v6; lagoon 9406829 v36, bridge footprint 1093501726 v1.
// EPSG:3826 simplify 3m (mouth 1m); mouth endpoints projected by 1.898/1.875m.
export const OUTLET_COAST=[[120.4495871,22.4509181],[120.4505178,22.4501074],[120.4510467,22.4495249],[120.4510999,22.4494099],[120.4517371,22.4486364],[120.4520719,22.4479723],[120.4521652,22.4478762],[120.4532935,22.446864],[120.4526326,22.4462203],[120.4540524,22.4464384],[120.4546699,22.4461798],[120.456385,22.4452787],[120.4567364,22.4448786],[120.4569564,22.4439014],[120.4576471,22.4440487],[120.4584634,22.4440393],[120.45895,22.44375],[120.4599873,22.4430006]];
export const MOUTH_LL=[OUTLET_COAST[6],OUTLET_COAST[7]];
export const BRIDGE_FOOTPRINT=[[120.4523533,22.4533149],[120.4525827,22.4532666],[120.4524754,22.4527857],[120.4524432,22.4525836],[120.4524231,22.4523506],[120.4524231,22.452182],[120.4524539,22.4519639],[120.4524888,22.4517706],[120.4525612,22.4515574],[120.4526578,22.4513566],[120.4528294,22.4511273],[120.4530936,22.4508298],[120.4539157,22.4500564],[120.455749,22.4483533],[120.4558992,22.4482046],[120.4570083,22.447156],[120.456775,22.4469911],[120.4563673,22.4473667],[120.4559421,22.447808],[120.4535214,22.450106],[120.4528576,22.4507294],[120.4527221,22.4508781],[120.4524781,22.4512289],[120.4523426,22.4515115],[120.4522662,22.4517036],[120.4522152,22.4519788],[120.4521897,22.4521288],[120.4521897,22.4522911],[120.4521951,22.4524758],[120.4522487,22.4528148]];
export const BRIDGE_CENTER=[[120.4524988,22.4534107],[120.4523342,22.4525369],[120.4523246,22.4521434],[120.4524209,22.4516595],[120.452755,22.4510459],[120.4568235,22.4471597]];
export const WATER_LEVEL=-.73;
export function extendSea(old){
 const join=old.at(-1),start=OUTLET_COAST[0];
 if(Math.hypot(join[0]-start[0],join[1]-start[1])>1e-5)throw Error('outlet coastline anchor mismatch');
 return [OUTLET_COAST.at(-1),[old[1][0],OUTLET_COAST.at(-1)[1]],...old.slice(2,-1),...OUTLET_COAST.slice(0,-1)];
}
export function alignLagoon(old){
 const ring=[MOUTH_LL[1],MOUTH_LL[0],...old.slice(2)];
 // Restore OSM 9406829 vertices 102–103 only on the known simplified edge.
 const i=ring.findIndex(([x,y],k)=>x===120.487632&&y===22.443353&&
  ring[k+1]?.[0]===120.488238&&ring[k+1]?.[1]===22.443563);
 if(i>=0)ring.splice(i+1,0,[120.4876986,22.4433799],[120.488014,22.4434113]);
 // V5.96 manual: 45 of the 106 shore vertices turn by more than 70°, which
 // drew the lagoon edge, its banks and the land cut as a stair-stepped zigzag.
 // Two corner-cutting passes round it; the two mouth vertices stay exact so
 // the mouth segment (isMouthSegment) and the bridge alignment are unchanged.
 return roundRing(ring,2);
}
function roundRing(ring,passes){
 const m0=ring[0],m1=ring[1];let r=ring;
 for(let k=0;k<passes;k++){
  const out=[],pinned=p=>p===m0||p===m1;
  for(let i=0;i<r.length;i++){
   const a=r[i],b=r[(i+1)%r.length];
   const q=pinned(a)?a:[a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25],s=pinned(b)?b:[a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75];
   for(const p of [q,s])if(out.at(-1)!==p)out.push(p);
  }
  if(out.at(-1)===out[0])out.pop();
  const j=out.indexOf(m0);r=[...out.slice(j),...out.slice(0,j)];
 }
 return r;
}
export function isMouthSegment(a,b,mouth){
 const [p,q]=mouth,dx=q[0]-p[0],dz=q[1]-p[1],n=dx*dx+dz*dz;
 const d=([x,z])=>{const t=Math.max(0,Math.min(1,((x-p[0])*dx+(z-p[1])*dz)/n));return Math.hypot(x-p[0]-dx*t,z-p[1]-dz*t);};
 return d(a)<1e-7&&d(b)<1e-7;
}
