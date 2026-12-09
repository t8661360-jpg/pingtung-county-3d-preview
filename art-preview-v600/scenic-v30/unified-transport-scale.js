// Consistent cartographic symbols; not measured pavement, track gauge or structure widths.
// Main road and rail half envelopes total .141, below previously observed .15
// model separation in the close parallel southern corridor (not a survey).
export const TRANSPORT_STYLE=Object.freeze({roadScale:.15,railScale:.10,roadFull:1.16*.15,railBallastFull:.91*.10,railGauge:.38*.10,railDeckFull:1.08*.10,secondaryHalf:.072});
export const roadScale=()=>TRANSPORT_STYLE.roadScale;
export const railScale=()=>TRANSPORT_STYLE.railScale;
export function ribbonWidthAudit(ribbon,line){
 let min=Infinity,max=0,invalid=0;
 for(const s of ribbon.segments){const a=line[s.i-1],b=line[s.i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
  if(!(len>0)){invalid++;continue;}
  for(const pair of [s.a,s.b]){const w=Math.abs((pair[0][0]-pair[1][0])*(-dz/len)+(pair[0][1]-pair[1][1])*(dx/len));min=Math.min(min,w);max=Math.max(max,w);if(!Number.isFinite(w))invalid++;}
 }
 return {min:Number.isFinite(min)?min:0,max,invalid};
}
