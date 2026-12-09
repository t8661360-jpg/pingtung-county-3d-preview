// Existing model geometry only. Never infer surveyed station footprint or rail level.
export function stationPad({name,kind,origin,heading,x=0,z=0,width,length,bottom,top}){
 if(!Array.isArray(origin)||origin.length!==2||![...origin,heading,x,z,width,length,bottom,top].every(Number.isFinite)||width<=0||length<=0||top<=bottom)return null;
 const c=Math.cos(heading),s=Math.sin(heading),world=(u,v)=>[origin[0]+u*c+v*s,origin[1]-u*s+v*c];
 return {name,kind,point:world(x,z),ring:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>world(x+i*width/2,z+j*length/2)),bottom,top};
}
export function planStationPad(p,{groundAt,clear,landAt,cover,skirt,footprintCheck}){
 if(!p||!Array.isArray(p.ring))return {status:'unresolved',reason:'invalid-pad'};
 const geometry=footprintCheck?.(p)??null;
 if(geometry&&!geometry.ok)return {status:'unresolved',reason:'pad-transport-conflict',geometry};
 const heights=[];let supportFailure=null;
 const safe=(x,z,r)=>{
  if(!clear(x,z,r)){supportFailure='water-or-other-clearance';return false;}
  for(let i=0;i<9;i++){
   const a=i*Math.PI/4,q=i===8?[x,z]:[x+r*Math.cos(a),z+r*Math.sin(a)],h=groundAt(...q);
   if(landAt(...q)!=='main'){supportFailure='no-dry-physical-support';return false;}if(!Number.isFinite(h)){supportFailure='nonfinite-support-height';return false;}heights.push(h);
  }
  return true;
 };
 const cells=cover(p.ring,safe,{step:footprintCheck?.call ? .055:.10,margin:.004,budget:footprintCheck ?24000:2400});
 if(!cells.ok||!heights.length)return {status:'unresolved',reason:'pad-'+cells.reason,samples:cells.samples,supportFailure,failedPoint:cells.failedPoint??null,geometry};
 const hi=Math.max(...heights),lo=Math.min(...heights);
 // Never move the deck or station, or create a tall wall where a pier is
 // actually missing. Embedded bottoms are normal if the top remains exposed.
 if(hi>p.top-.008)return {status:'unresolved',reason:'ground-above-pad-top',maxIntrusion:hi-p.bottom,samples:cells.samples};
 if(p.bottom-lo>.52)return {status:'unresolved',reason:'unsupported-span',maxGap:p.bottom-lo,samples:cells.samples};
 const plan=skirt(p.ring,p.bottom,groundAt,.045);
 if(!plan||plan.maxGap>.52||plan.maxIntrusion>p.top-p.bottom-.008)return {status:'unresolved',reason:'rim-support-unresolved',samples:cells.samples};
 return {status:plan.indices.length?'skirt-fitted':'contact-or-embedded',maxGap:Math.max(0,p.bottom-lo,plan.maxGap),maxIntrusion:Math.max(0,hi-p.bottom,plan.maxIntrusion),samples:cells.samples,foundationSamples:plan.samples,foundation:plan,geometry,supportMode:footprintCheck?'exact-ring-and-physical-dry-support':'legacy-disc'};
}
