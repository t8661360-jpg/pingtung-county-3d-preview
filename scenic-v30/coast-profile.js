// Radial terrain profile. The playable plateau retains the original y=.08 height.
// Beyond it, an eased beach descends through the ocean surface to the seabed.
export const SEA_Y=-.26;
export const COAST_PROFILE=[
 [.14,.08,'meadow'],[.43,.08,'meadow'],[.61,.08,'meadow'],[.72,.08,'meadow'],
 [.80,.08,'meadow'],[.865,.076,'meadow'],[.898,.070,'dunes'],[.925,.061,'dunes'],[.951,.055,'dunes'],[.971,.049,'sand'],[.98,.045,'sand'],
 [1.024,.035,'sand'],[1.06,.011,'sand'],[1.108,-.018,'sand'],[1.146,-.046,'wet'],[1.17,-.079,'wet'],[1.22,-.165,'wet'],
 [1.243,-.222,'wet'],
 [1.26,SEA_Y,'waterline'],[1.32,-.335,'underwater'],[1.40,-.47,'underwater']
];
export const WALKABLE_RIM=.98,WATERLINE_RADIUS=1.26,MIN_CHANNEL_WIDTH=1.55;
export const FOAM_RANGE={near:1.125,far:1.465};
export const SWASH_HEAD_STOP=.60,SWASH_RECEDES=.68;
export const COAST_SAMPLE_COUNT={desktop:112,mobile:80};

// Limit just the outward shelf in a narrow channel; the inland plateau never changes.
// Retain an open strip even when two headlands project toward one another.
export function narrowShelfStretch(outline,otherOutlines){
 return outline.map(([x,z,rx,rz])=>{
  let d2=Infinity;
  for(const other of otherOutlines)for(const [ox,oz] of other){
   const ds=(x-ox)**2+(z-oz)**2;if(ds<d2)d2=ds;
  }
  const shelf=(WATERLINE_RADIUS-WALKABLE_RIM)*Math.hypot(rx,rz);
  const distance=Math.sqrt(d2);
  return Math.min(1,.42*distance/shelf,Math.max(0,(distance-MIN_CHANNEL_WIDTH)*.5)/shelf);
 });
}
export const shoreRadius=(r,stretch)=>r<=WALKABLE_RIM?r:WALKABLE_RIM+(r-WALKABLE_RIM)*stretch;

// Broad warm beaches are deliberately limited to maritime destinations. Inland
// islets instead meet the sea through low green promontories and muted rock.
export const BEACH_BAYS={
 donggang:[[1.66,.92,.96]],fangliao:[[1.57,1.04,1]],hengchun:[[1.30,1.10,1],[2.73,.44,.56]],
 xiaoliuqiu:[[1.83,.97,.98],[.48,.39,.59]],jiadong:[[1.52,.91,.93]]
};
// Short pocket strands on the inland islands don't become an outline; their
// small asymmetrical beaches occupy much less coast than the broad sea bays.
export const POCKET_STRANDS={
 dawu:[[2.19,.36,.69]],yanpu:[[2.45,.40,.71]],pingtung:[[1.43,.87,.89]],neipu:[[.94,.46,.72]],
 chaozhou:[[2.12,.50,.70]],jiuru:[[2.45,.43,.71]],zhutian:[[1.14,.38,.70]],
 linluo:[[1.74,.42,.68]],kanding:[[.93,.45,.71]],nanzhou:[[.86,.55,.76]],linbian:[[1.32,.63,.80]]
};
export const shoreBays=id=>BEACH_BAYS[id]||POCKET_STRANDS[id]||[];
export const saturate=n=>Math.max(0,Math.min(1,n));
export function smooth(a,b,x){
 const t=saturate((x-a)/(b-a));return t*t*(3-2*t);
}
export function wrapAngle(angle){return Math.atan2(Math.sin(angle),Math.cos(angle))}
export function coastCharacter(islandId,theta,index){
 let bay=0;
 for(const [center,span,strength] of shoreBays(islandId)){
  const d=wrapAngle(theta-center),asymmetric=span*(d>0?.88:1.13);
  const angularDistance=Math.abs(d);
  const edge=smooth(.26,1,angularDistance/asymmetric);
  bay=Math.max(bay,(1-edge)*strength);
 }
 // Different cape widths per island; the deeper pocket interrupts the outline.
 const promontory=.5+.26*Math.cos(theta*3+.73*index)+.15*Math.sin(theta*5-1.19*index)+.09*Math.cos(theta*8+.81*index);
 const shelter=.5+.35*Math.sin(theta*2-.43*index)+.12*Math.cos(theta*7+.79*index);
 return {bay,promontory,shelter,stretch:saturate(.44+.46*promontory+.025*bay+.033*Math.sin(theta*11+.49*index)+.045*bay*Math.sin(theta*13-.73*index))};
}

export function coastalRoughness(theta,index,bay){
 return (.012*Math.sin(theta*6+index)+.010*Math.cos(theta*10-index))*(1-.65*bay);
}
export function rampRipple(r,roughness){
 if(r<=WALKABLE_RIM||r>=WATERLINE_RADIUS)return 0;
 return Math.sin((r-WALKABLE_RIM)*Math.PI/(WATERLINE_RADIUS-WALKABLE_RIM))*roughness;
}
export function coastY(r,roughness=0){
 if(r<COAST_PROFILE[0][0])return COAST_PROFILE[0][1];
 for(let i=1;i<COAST_PROFILE.length;i++){
  const [b,yb]=COAST_PROFILE[i],[a,ya]=COAST_PROFILE[i-1];
  if(r<=b)return ya+(yb-ya)*(r-a)/(b-a)+rampRipple(r,roughness);
 }
 return COAST_PROFILE.at(-1)[1];
}
export function swashHeadRadius(phase,reach,bend=0){
 return FOAM_RANGE.far+(reach+bend-FOAM_RANGE.far)*smooth(.06,SWASH_HEAD_STOP,phase)
  +(FOAM_RANGE.far-reach)*.57*smooth(SWASH_RECEDES,1,phase);
}
