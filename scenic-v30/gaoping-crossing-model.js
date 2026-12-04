// Shore and geometry traced from NLSC EMAP and orthophoto as source, not
// reusable tiles. Cultural register records K1–7 and K14–24 as extant.
const cv=([x,y])=>[120.423+x*.030/1500,22.670-y*.013/650];
export const GAOPING_MODERN_APPROACH=[
 [12,428],[55,400],[101,381],[156,373],[224,375],[370,381],
 [540,385],[755,388],[924,393],[1004,399],[1064.05,399.45],
].map(cv).slice(0,-1);
export const GAOPING_MODERN_CORE=[[160,373],[938,394]].map(cv);
export const GAOPING_HERITAGE_ORIGINAL=[[163,382],[922,452]].map(cv);
const regional=([x,y])=>[120.366+x*.140/1120,22.748-y*.176/1408];
const localBanks=[
 [[349,0],[345,90],[355,174],[361,255],[367,321],[382,420],[388,494],[402,556],[418,650]],
 [[758,0],[734,84],[727,160],[703,239],[677,331],[648,424],[683,508],[700,560],[755,650]]
].map(bank=>bank.map(cv));
const outerBanks=[
 [[677,0],[690,96],[696,192],[690,296],[665,346],[645,386],[611,416],[574,459],[557,487],[531,547],[510,609],[509,639],[515,650],[530,763],[534,810],[565,868],[571,922],[565,983],[539,1046],[546,1124],[562,1202],[572,1275],[583,1330],[593,1408]],
 [[734,0],[756,91],[743,158],[749,248],[738,333],[726,378],[699,422],[663,456],[634,482],[608,518],[596,567],[590,622],[585,640],[587,649],[576,740],[596,805],[611,861],[607,915],[597,978],[593,1041],[592,1134],[600,1213],[620,1292],[647,1352],[650,1408]]
].map(bank=>bank.map(regional));
export const GAOPING_RIVER_BANKS=outerBanks.map((bank,i)=>[...bank.filter(([x,y])=>y>22.672),...localBanks[i],...bank.filter(([x,y])=>y<22.656)]);
const WETLANDS=[
 [[176,427],[247,415],[336,413],[361,438],[377,502],[382,560],[331,615],[288,641],[244,619],[200,580],[174,528]],
 [[784,272],[852,296],[913,281],[972,317],[1000,365],[923,381],[848,377],[788,367],[765,326]],
].map(a=>a.map(cv));
const RIVER_BARS=[
 [[575,66],[624,23],[651,36],[620,128],[583,175],[530,196],[536,152]],
 [[571,293],[606,252],[650,230],[630,283],[600,347],[569,371],[554,352]],
 [[617,459],[659,456],[689,490],[701,532],[674,572],[622,601],[605,554]],
].map(a=>a.map(cv));
export const PRESERVED_SPANS=Object.freeze([...Array.from({length:7},(_,i)=>i+1),...Array.from({length:11},(_,i)=>i+14)]);
const ease=(v)=>{const x=Math.max(0,Math.min(1,v));return x*x*(3-2*x);};
const lerp=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
export function makeGaopingCrossing(geo){
 const banks=GAOPING_RIVER_BANKS.map(b=>b.map(p=>geo(...p)));
 const river=banks[0].concat([...banks[1]].reverse());
 const [from,to]=GAOPING_HERITAGE_ORIGINAL.map(p=>geo(...p));
 const [a,b]=GAOPING_MODERN_CORE.map(p=>geo(...p));
 const m=(a,b,t)=>lerp(a,b,t);
 const modernZ=x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 // Preserve actual north/south ordering and keep the playable line untouched.
 // Readable miniature spacing near the west abutment is exaggerated relative
 // to the real 20 m scale; the source footprint remains a separate value.
 const oldAt=t=>{const [x,z]=m(from,to,t);return [x,Math.max(z,modernZ(x)+.62)];};
 const old=PRESERVED_SPANS.map(k=>({k,a:oldAt((k-1)/24),b:oldAt(k/24)}));
 const xmin=Math.min(...river.map(p=>p[0])),xmax=Math.max(...river.map(p=>p[0]));
 const inWater=(x,z)=>{
  if(z<banks[0][0][1]||z>banks[0].at(-1)[1]||x<xmin||x>xmax)return false;
  let inside=false;for(let i=0,j=river.length-1;i<river.length;j=i++){
   const p=river[i],q=river[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])inside=!inside;
  }return inside;
 };
 return {river,banks,old,originalHeritage:[from,to],inWater,focus:oldAt(.49),modern:[a,b],wetlands:WETLANDS.map(a=>a.map(p=>geo(...p))),bars:RIVER_BARS.map(a=>a.map(p=>geo(...p)))};
}
export function bridgeGrade(geo,route){
 const raw=GAOPING_MODERN_CORE.map(p=>geo(...p));
 const at=raw.map(q=>route.prefix[route.points.reduce((p,v,i)=>Math.hypot(v[0]-q[0],v[1]-q[1])<Math.hypot(route.points[p][0]-q[0],route.points[p][1]-q[1])?i:p,0)]);
 const [left,right]=at,start=Math.max(0,left-1.6),end=right+2.0;
 const height=d=>.86*ease((d-start)/Math.max(.01,left-start))*(1-ease((d-right)/(end-right)));
 return {left,right,start,end,height,anchors:[start,left,right,end]};
}
