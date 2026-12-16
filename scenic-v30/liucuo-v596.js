// © OpenStreetMap contributors, Geofabrik Taiwan 2026-12-11, ODbL.
// Project the two OSM decks onto the retained NLSC ROAD 1150409 axis.
export const decks=[
 {id:350774605,v:5,ends:[[120.4863908,22.6558081],[120.4863528,22.6556348]]},
 {id:350774619,v:10,ends:[[120.4864508,22.655626],[120.4864888,22.6558045]]}
];
export const shashe={way:141910265,v:20,name:'劉厝橋下殺蛇溪局部',halfWidth:.012,bridges:decks.map(d=>d.id),
 points:[[120.4877123,22.6560205],[120.4873411,22.6559217],[120.4864496,22.6557202],[120.4863198,22.6556889],[120.48592,22.6555794],[120.48584,22.6555315],[120.4857345,22.655426],[120.4854981,22.6549706],[120.4850286,22.654589]]};

export function liucuo(geo,points,normalWidth){
 return deckOnAxis(points,geo(120.4859755,22.6537911),geo(120.4881907,22.6644731),geo,decks,normalWidth,.018);
}

// © OpenStreetMap contributors, ODbL. API extract 2026-12-16.
// Wannian Bridge, layer 1. Retain the existing NLSC ROAD 1150409 width
// and use the projected ends without padding into the unresolved north gap.
export const wannianDecks=[
 {id:132216783,v:9,ends:[[120.4888319,22.6665728],[120.4887329,22.6662707]]},
 {id:350777793,v:7,ends:[[120.4888326,22.6662431],[120.4889276,22.6665523]]}
];
export const wannianCreek={way:1055632016,v:5,name:'萬年橋下萬年溪局部',halfWidth:.012,
 bridges:wannianDecks.map(d=>d.id),points:[[120.4904645,22.665967],[120.4898548,22.6661519],[120.4893219,22.6663135],[120.4885333,22.6665659],[120.4880617,22.6666708]]};
export function wannian(geo,points){
 return deckOnAxis(points,geo(120.4881907,22.6644731),geo(120.4892997,22.6680567),geo,wannianDecks,null,0);
}
function deckOnAxis(points,a,b,geo,decks,normalWidth,pad){
 const i=points.findIndex(p=>p[0]===a[0]&&p[1]===a[1]);
 if(i<0||points[i+1]?.[0]!==b[0]||points[i+1]?.[1]!==b[1])return null;
 const len=Math.hypot(b[0]-a[0],b[1]-a[1]),u=(b[0]-a[0])/len,v=(b[1]-a[1])/len;
 const along=([x,z])=>(x-a[0])*u+(z-a[1])*v;
 const across=([x,z])=>(z-a[1])*u-(x-a[0])*v;
 const at=t=>[a[0]+u*t,a[1]+v*t];
 const stations=decks.flatMap(d=>d.ends.map(q=>along(geo(...q))));
 // Allow for the oblique channel and the exaggerated road width at the abutments.
 const start=Math.min(...stations)-pad,end=Math.max(...stations)+pad;
 const center=at((start+end)/2);
 const widthAt=normalWidth&&(p=>Math.min(normalWidth(p),.038+.034*Math.min(1,Math.max(0,(Math.hypot(p[0]-center[0],p[1]-center[1])-.13)/.34))));
 function split(plan){
  const pieces=[];let covered=0,spans=0;
  for(const s of plan.segments){
   const lo=along(s.p),hi=along(s.q);
   if(lo>=end||hi<=start||Math.abs(across(s.p))>1e-7||Math.abs(across(s.q))>1e-7){pieces.push(s);continue;}
   const cuts=[lo,...[start,end].filter(t=>t>lo&&t<hi),hi];
   for(let j=1;j<cuts.length;j++){
    const p=j===1?s.p:at(cuts[j-1]),q=j===cuts.length-1?s.q:at(cuts[j]);
    const bridge=cuts[j-1]>=start&&cuts[j]<=end;
    if(bridge){covered+=cuts[j]-cuts[j-1];spans++;}
    const width=t=>s.startWidth+(s.endWidth-s.startWidth)*(t-lo)/(hi-lo);
    pieces.push({...s,p,q,startWidth:width(cuts[j-1]),endWidth:width(cuts[j]),bridge,abutStart:bridge&&cuts[j-1]===start,abutEnd:bridge&&cuts[j]===end});
   }
  }
  if(Math.abs(covered-(end-start))>1e-8)return null;
  plan.segments=pieces;plan.shown=pieces.length;
  return {center,covered,spans,illustrative:true};
 }
 return {widthAt,split,along,across,start,end};
}
