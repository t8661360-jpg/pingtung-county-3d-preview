// Public official reference point, not a surveyed foundation footprint. Cross-check 2026-12-08.
export const ELUANBI_REFERENCE=Object.freeze({at:Object.freeze([120.8526666667,21.90225]),source:'https://www.motcmpb.gov.tw/',cultural:'https://tcmb.culture.tw/zh-tw/detail?id=20240318000001&indexCode=BOCH_CountryCulture_11',tourism:'https://www.tad.gov.tw/m1.aspx?id=A12-00181&sNo=0001016',legacy:Object.freeze([120.85383,21.9015]),method:'official-lighthouse-list-cross-checked-2026-12-08',limits:'Reference coordinate; no measured foundation ring, structural elevation, or current survey accuracy.'});
export function planLighthouseAtAnchor(anchor,{groundAt,landAt,townAt,footprintCheck,cover,skirt}){
 const fail=(reason,attempts=[])=>({placed:false,point:Array.isArray(anchor)?anchor.slice():null,anchor:Array.isArray(anchor)?anchor.slice():null,offset:0,reason,attempts,mode:'source-reference-only'});
 if(!Array.isArray(anchor)||anchor.length!==2||!anchor.every(Number.isFinite)||landAt(...anchor)!=='main'||townAt(...anchor)!=='T04')return fail('source-anchor-not-dry-hengchun');
 const attempts=[];
 for(const scale of [.32,.25,.20,.16,.12,.09,.06,.045]){
  const half=1.55*scale,ring=[[-half,-half],[half,-half],[half,half],[-half,half]].map(([x,z])=>[anchor[0]+x,anchor[1]+z]),radius=Math.hypot(half,half)+.012;
  const geometry=footprintCheck(ring);
  if(!geometry?.ok){attempts.push({scale,reason:'transport-conflict',conflicts:geometry?.conflicts??[]});continue;}
  const heights=[];
  const sample=(x,z,r)=>{
   for(let i=0;i<=8;i++){
    const a=i*Math.PI/4,q=i===8?[x,z]:[x+r*Math.cos(a),z+r*Math.sin(a)];
    if(landAt(...q)!=='main'||townAt(...q)!=='T04')return false;
    const h=groundAt(...q);if(!Number.isFinite(h))return false;heights.push(h);
   }
   return true;
  };
  const cells=cover(ring,sample,{step:.035,margin:.004,budget:12000});
  if(!cells.ok||!heights.length){attempts.push({scale,reason:'dry-support-'+cells.reason});continue;}
  const hi=Math.max(...heights),lo=Math.min(...heights);
  if(hi-lo>.10){attempts.push({scale,reason:'steep-support',range:hi-lo});continue;}
  const initial=skirt(ring,hi,groundAt,.025);
  if(!initial||!Number.isFinite(initial.maxIntrusion)||initial.maxIntrusion>.04){attempts.push({scale,reason:'rim-intrusion'});continue;}
  const y=hi+initial.maxIntrusion,foundation=skirt(ring,y,groundAt,.025);
  if(!foundation||!Number.isFinite(foundation.maxGap)||!Number.isFinite(foundation.maxIntrusion)||foundation.maxGap>.14||foundation.maxIntrusion>1e-6||!(foundation.samples>0)){attempts.push({scale,reason:'rim-support'});continue;}
  return {placed:true,anchor:anchor.slice(),point:anchor.slice(),offset:0,scale,radius,y,ring,geometry,foundation,foundationSamples:foundation.samples,cellSamples:cells.samples,maxGap:foundation.maxGap,attempts,mode:'fixed-source-anchor'};
 }
 return fail('source-footprint-or-support-conflict',attempts);
}

// Independently inspect the actual plinth mesh world vertices, not the requested plan.
export function inspectLighthousePlinth(plan,bottomCorners,topCorners,{groundAt,landAt,townAt,footprintCheck,cover}){
 const fail=(reason,details={})=>({ok:false,reason,...details,mode:'actual-plinth-world-vertices'});
 const valid=c=>Array.isArray(c)&&c.length===4&&c.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite));
 if(!plan?.placed||!valid(bottomCorners)||!valid(topCorners))return fail('missing-actual-plinth');
 const eps=2e-5,ring=bottomCorners.map(([x,,z])=>[x,z]),center=[ring.reduce((n,p)=>n+p[0],0)/4,ring.reduce((n,p)=>n+p[1],0)/4],bottom=bottomCorners.reduce((n,p)=>n+p[1],0)/4,top=topCorners.reduce((n,p)=>n+p[1],0)/4;
 const positionError=Math.hypot(center[0]-plan.anchor[0],center[1]-plan.anchor[1]);
 const cornerError=Math.max(...ring.map((p,i)=>Math.hypot(p[0]-plan.ring[i][0],p[1]-plan.ring[i][1])));
 const verticalError=Math.max(...bottomCorners.map(p=>Math.abs(p[1]-plan.y)),...topCorners.map((p,i)=>Math.max(Math.abs(p[1]-(plan.y+.22*plan.scale)),Math.hypot(p[0]-ring[i][0],p[2]-ring[i][1]))));
 const evidence={center,bottom,top,bottomCorners,topCorners,positionError,cornerError,verticalError};
 if(![positionError,cornerError,verticalError].every(Number.isFinite)||positionError>eps||cornerError>eps||verticalError>eps||!(top>bottom))return fail('mesh-transform-mismatch',evidence);
 const geometry=footprintCheck(ring);if(!geometry?.ok)return fail('actual-mesh-transport-conflict',{...evidence,geometry});
 let groundSamples=0,maxGap=0,maxIntrusion=0;
 const sample=(x,z,r)=>{
  for(let i=0;i<=8;i++){
   const a=i*Math.PI/4,q=i===8?[x,z]:[x+r*Math.cos(a),z+r*Math.sin(a)],h=groundAt(...q);
   if(landAt(...q)!=='main'||townAt(...q)!=='T04'||!Number.isFinite(h))return false;
   groundSamples++;maxGap=Math.max(maxGap,bottom-h);maxIntrusion=Math.max(maxIntrusion,h-bottom);
  }
  return true;
 };
 const cells=cover(ring,sample,{step:.035,margin:.004,budget:12000});
 const contact={...evidence,geometry,groundSamples,cellSamples:cells.samples,maxGap,maxIntrusion};
 if(!cells.ok||groundSamples<1||maxGap>.14+eps||maxIntrusion>eps)return fail('actual-mesh-ground-contact-unresolved',contact);
 return {ok:true,...contact,mode:'actual-plinth-world-vertices'};
}
