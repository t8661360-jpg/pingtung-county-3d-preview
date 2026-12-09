import {GAOPING_REGION_BANKS,GAOPING_ESTUARY,GAOPING_TIDAL_BARS,GAOPING_TRUNK_MOUTH,GAOPING_JUNCTION_FORKS,GAOPING_JUNCTION_FOCUS} from './gaoping-river-trace.js';
// Shore and geometry traced from NLSC EMAP and orthophoto as source, not
// reusable tiles. Cultural register records K1–7 and K14–24 as extant.
const cv=([x,y])=>[120.423+x*.030/1500,22.670-y*.013/650];
export const GAOPING_MODERN_APPROACH=[
 [12,428],[55,400],[101,381],[156,373],[224,375],[370,381],
 [540,385],[755,388],[924,393],[1004,399],[1064.05,399.45],
].map(cv).slice(0,-1);
export const GAOPING_MODERN_CORE=[[160,373],[938,394]].map(cv);
export const GAOPING_HERITAGE_ORIGINAL=[[163,382],[922,452]].map(cv);
const localBanks=[
 [[349,0],[345,90],[355,174],[361,255],[367,321],[382,420],[388,494],[402,556],[418,650]],
 [[758,0],[734,84],[727,160],[703,239],[677,331],[648,424],[683,508],[700,560],[755,650]]
].map(bank=>bank.map(cv));
// Preserve the more precise bridge-area bank trace, with geographic joins
// away from both railway abutments. The western/eastern banks remain separate
// even where the administrative boundary runs within the river.
export const GAOPING_RIVER_BANKS=GAOPING_REGION_BANKS.map((bank,i)=>[
 ...bank.filter(([,lat])=>lat>22.672),...localBanks[i],...bank.filter(([,lat])=>lat<22.655)
]);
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
// A monotone Hermite section trace rounds chart simplification corners
// without overshooting and drawing a bank across the other one.
function shoreAt(bank,z){
 let i=0;while(i<bank.length-2&&z>bank[i+1][1])i++;
 const a=bank[i],b=bank[i+1],h=b[1]-a[1],slope=(p,q)=>(q[0]-p[0])/(q[1]-p[1]);
 const blend=(a,b)=>a*b>0?2*a*b/(a+b):0;
 const m=slope(a,b),u=i?blend(slope(bank[i-1],a),m):m,v=i<bank.length-2?blend(m,slope(b,bank[i+2])):m;
 const t=Math.max(0,Math.min(1,(z-a[1])/h)),t2=t*t,t3=t2*t;
 return [(2*t3-3*t2+1)*a[0]+(t3-2*t2+t)*h*u+(-2*t3+3*t2)*b[0]+(t3-t2)*h*v,z];
}
export function makeGaopingCrossing(geo){
 const knots=GAOPING_RIVER_BANKS.map(b=>b.map(p=>geo(...p)).sort((p,q)=>p[1]-q[1]));
 const north=knots[1][0][1],end=Math.min(...knots.map(b=>b.at(-1)[1]));
 const meshSections=[];
 // An oblique confluence boundary keeps the west bank in place and does not
 // imply that the main stem continues as either one of the source tributaries.
 meshSections.push([knots[0][0],knots[1][0]]);
 const count=Math.ceil((end-north)/.45);
 for(let i=0;i<=count;i++){
  const z=north+(end-north)*i/count;
  meshSections.push(knots.map(b=>shoreAt(b,z)));
 }
 const [mouthStart,mouthEnd]=GAOPING_ESTUARY.map(lat=>geo(120.42,lat)[1]);
 const surface=z=>.018-.751*ease((z-mouthStart)/(mouthEnd-mouthStart));
 const banks=[meshSections.map(q=>q[0]),meshSections.slice(1).map(q=>q[1])];
 const river=banks[0].concat([...banks[1]].reverse());
 const mouthBanks=banks.map(b=>b.filter(p=>p[1]>=mouthStart-.75));
 const rim=[...mouthBanks[0],...mouthBanks[1].slice().reverse()];
 const bounds=[Math.min(...rim.map(p=>p[0])),Math.min(...rim.map(p=>p[1])),Math.max(...rim.map(p=>p[0])),Math.max(...rim.map(p=>p[1]))];
 const [from,to]=GAOPING_HERITAGE_ORIGINAL.map(p=>geo(...p));
 const [a,b]=GAOPING_MODERN_CORE.map(p=>geo(...p));
 const modernZ=x=>a[1]+(b[1]-a[1])*(x-a[0])/(b[0]-a[0]);
 // Preserve actual north/south ordering and keep the playable line untouched.
 // Readable miniature spacing near the west abutment is exaggerated relative
 // to the real 20 m scale; the source footprint remains a separate value.
 const oldAt=t=>{const [x,z]=lerp(from,to,t);return [x,Math.max(z,modernZ(x)+.62)];};
 const old=PRESERVED_SPANS.map(k=>({k,a:oldAt((k-1)/24),b:oldAt(k/24)}));
 const branchSections=GAOPING_JUNCTION_FORKS.map(f=>f.map(section=>section.map(p=>geo(...p))));
 const branches=branchSections.map(f=>f.map(s=>s[0]).concat([...f].reverse().map(s=>s[1])));
 const head=meshSections[0].concat(meshSections[1].slice().reverse());
 const footprints=[head,...branches].map(ring=>({
  ring,xmin:Math.min(...ring.map(p=>p[0])),xmax:Math.max(...ring.map(p=>p[0])),
  zmin:Math.min(...ring.map(p=>p[1])),zmax:Math.max(...ring.map(p=>p[1]))
 }));
 const inWater=(x,z)=>{
  // The trunk rows share evenly sampled z. Interpolate their exact rendered
  // edges in O(1) on each walking/decoration query instead of scanning the rim.
  if(z>=north&&z<end){
   const t=(z-north)*count/(end-north),i=Math.min(count-1,Math.floor(t)),f=t-i;
   const left=meshSections[i+1][0][0]*(1-f)+meshSections[i+2][0][0]*f;
   const right=meshSections[i+1][1][0]*(1-f)+meshSections[i+2][1][0]*f;
   if(x>=left&&x<right)return true;
  }
  return footprints.some(({ring,xmin,xmax,zmin,zmax})=>{
  if(z<zmin||z>zmax||x<xmin||x>xmax)return false;
  let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){
   const p=ring[i],q=ring[j];if((p[1]>z)!==(q[1]>z)&&x<(q[0]-p[0])*(z-p[1])/(q[1]-p[1])+p[0])inside=!inside;
  }return inside;
  });
 };
 return {river,banks,meshSections,surface,branchSections,confluenceFocus:geo(...GAOPING_JUNCTION_FOCUS),mouthBlend:[mouthStart+.45,mouthEnd-.43],mouthClip:{rim,bounds},mouthFocus:geo(...GAOPING_TRUNK_MOUTH),
  confluence:meshSections[0].map(p=>[...p]),old,originalHeritage:[from,to],inWater,focus:oldAt(.49),modern:[a,b],wetlands:WETLANDS.map(a=>a.map(p=>geo(...p))),
  bars:[...RIVER_BARS,...GAOPING_TIDAL_BARS].map(a=>a.map(p=>geo(...p)))};
}
export function bridgeGrade(geo,route){
 const raw=GAOPING_MODERN_CORE.map(p=>geo(...p));
 const at=raw.map(q=>route.prefix[route.points.reduce((p,v,i)=>Math.hypot(v[0]-q[0],v[1]-q[1])<Math.hypot(route.points[p][0]-q[0],route.points[p][1]-q[1])?i:p,0)]);
 const [left,right]=at,start=Math.max(0,left-1.6),end=right+2.0;
 const height=d=>.86*ease((d-start)/Math.max(.01,left-start))*(1-ease((d-right)/(end-right)));
 return {left,right,start,end,height,anchors:[start,left,right,end]};
}
