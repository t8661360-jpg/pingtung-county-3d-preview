// © OpenStreetMap contributors, Geofabrik Taiwan 2026-12-11, ODbL.
// Project the two OSM decks onto the retained NLSC ROAD 1150409 axis.
export const decks=[
 {id:350774605,v:5,ends:[[120.4863908,22.6558081],[120.4863528,22.6556348]]},
 {id:350774619,v:10,ends:[[120.4864508,22.655626],[120.4864888,22.6558045]]}
];
export const shashe={way:141910265,v:20,name:'劉厝橋下殺蛇溪局部',halfWidth:.012,bridges:decks.map(d=>d.id),
 points:[[120.4877123,22.6560205],[120.4873411,22.6559217],[120.4864496,22.6557202],[120.4863198,22.6556889],[120.48592,22.6555794],[120.48584,22.6555315],[120.4857345,22.655426],[120.4854981,22.6549706],[120.4850286,22.654589]]};

export function liucuo(geo,points,normalWidth){
 const a=geo(120.4859755,22.6537911),b=geo(120.4881907,22.6644731);
 const i=points.findIndex(p=>p[0]===a[0]&&p[1]===a[1]);
 if(i<0||points[i+1]?.[0]!==b[0]||points[i+1]?.[1]!==b[1])return null;
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,v=(b[1]-a[1])/len;
 const along=([x,z])=>(x-a[0])*u+(z-a[1])*v;
 const across=([x,z])=>(z-a[1])*u-(x-a[0])*v;
 const at=t=>[a[0]+u*t,a[1]+v*t];
 const stations=decks.flatMap(d=>d.ends.map(q=>along(geo(...q))));
 // Allow for the oblique channel and the exaggerated road width at the abutments.
 const start=Math.min(...stations)-.018,end=Math.max(...stations)+.018;
 const center=at((start+end)/2);
 const widthAt=p=>Math.min(normalWidth(p),.038+.034*Math.min(1,Math.max(0,(Math.hypot(p[0]-center[0],p[1]-center[1])-.13)/.34)));
 function split(plan){
  const pieces=[];let covered=0;
  for(const s of plan.segments){
   const lo=along(s.p),hi=along(s.q);
   if(lo>=end||hi<=start||Math.abs(across(s.p))>1e-7||Math.abs(across(s.q))>1e-7){pieces.push(s);continue;}
   const cuts=[lo,...[start,end].filter(t=>t>lo&&t<hi),hi];
   for(let j=1;j<cuts.length;j++){
    const p=j===1?s.p:at(cuts[j-1]),q=j===cuts.length-1?s.q:at(cuts[j]);
    const bridge=cuts[j-1]>=start&&cuts[j]<=end;
    if(bridge)covered+=cuts[j]-cuts[j-1];
    const width=t=>s.startWidth+(s.endWidth-s.startWidth)*(t-lo)/(hi-lo);
    pieces.push({...s,p,q,startWidth:width(cuts[j-1]),endWidth:width(cuts[j]),bridge,abutStart:bridge&&cuts[j-1]===start,abutEnd:bridge&&cuts[j]===end});
   }
  }
  if(Math.abs(covered-(end-start))>1e-8)return null;
  plan.segments=pieces;plan.shown=pieces.length;
  return {center,covered,spans:pieces.filter(p=>p.bridge).length,illustrative:true};
 }
 return {widthAt,split,along,across,start,end};
}
