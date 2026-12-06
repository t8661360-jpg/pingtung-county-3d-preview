// Uses the existing county projection and authoritative playable-ground sampler.
// Unlike a highest-hit raycast, this cannot land on a roof, tree or water mesh.
// All distances are game world units, not real-world metres.
export function townshipFocus(town,anchor,{geo,townAt,landAt}){
 if(anchor&&anchor.modelId===town.id&&anchor.name===town.name&&[anchor.lng,anchor.lat,anchor.cameraScale].every(Number.isFinite)){
  const point=geo(anchor.lng,anchor.lat);
  if(townAt(...point)===town.id&&landAt(...point)===(town.id==='T22'?'isle':'main'))return {point,zoom:Math.max(.7,Math.min(1.6,anchor.cameraScale)),source:'supplied-approximate-mask-checked'};
 }
 return {point:[...town.center],zoom:1,source:'existing-town-center-fallback'};
}
export function safeTeleport(target,{landAt,townAt,heightAt,clear=()=>true,requiredTown=null,maxRadius=8,step=.55,footRadius=.22,maxSlope=.75}={}){
 if(!Array.isArray(target)||target.length!==2||!target.every(Number.isFinite)||!(step>0)||!(maxRadius>=0&&maxRadius<=20)||!(footRadius>0)||!(maxSlope>0))return null;
 const wanted=requiredTown==='T22'?'isle':requiredTown?'main':landAt(...target)||null;
 const check=(x,z)=>{
  const land=landAt(x,z),town=townAt(x,z);if(!land||!town||(wanted&&land!==wanted)||(requiredTown&&town!==requiredTown)||!clear(x,z,footRadius))return null;
  const y=heightAt(x,z);if(!Number.isFinite(y))return null;
  const offsets=[[footRadius,0],[-footRadius,0],[0,footRadius],[0,-footRadius],[footRadius*.707,footRadius*.707],[-footRadius*.707,-footRadius*.707],[footRadius*.707,-footRadius*.707],[-footRadius*.707,footRadius*.707]];
  for(const [u,v] of offsets){const a=x+u,b=z+v,h=heightAt(a,b);if(landAt(a,b)!==land||townAt(a,b)!==town||!Number.isFinite(h)||Math.abs(h-y)>Math.hypot(u,v)*maxSlope)return null;}
  return {point:[x,z],y,town,land,offset:Math.hypot(x-target[0],z-target[1])};
 };
 const center=check(...target);if(center)return center;
 // Bounded nearest-ring search. Never fall back to unsafe slopes or sea.
 for(let r=Math.min(step,maxRadius);r>0&&r<=maxRadius+1e-9;r=Math.min(r+step,maxRadius)){
  const n=Math.max(12,Math.ceil(2*Math.PI*r/step));
  for(let i=0;i<n;i++){const a=i*2*Math.PI/n,q=check(target[0]+r*Math.cos(a),target[1]+r*Math.sin(a));if(q)return q;}
  if(r===maxRadius)break;
 }
 return null;
}
