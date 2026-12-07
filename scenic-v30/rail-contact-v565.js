// Model-scale contact, not engineering measurements or actual river bed depths.
export function pierPlan(p,supportAt){
 if(!p||![p.x,p.z,p.rise,p.fit,p.heading].every(Number.isFinite)||!(p.fit>0)||p.rise<.32)return {status:'unresolved',reason:'invalid-pier'};
 const c=Math.cos(p.heading),s=Math.sin(p.heading),w=.36*p.fit,d=.39*p.fit,capBottom=p.rise-.15*p.fit,top=capBottom+.002*p.fit;
 const points=[[0,0],...[-1,0,1].flatMap(i=>[-1,0,1].map(j=>[i*w/2,j*d/2]))],hits=points.map(([u,v])=>supportAt(p.x+u*c+v*s,p.z-u*s+v*c));
 if(hits.some(h=>!h||!Number.isFinite(h.y)||!['ground','waterline'].includes(h.kind)))return {status:'unresolved',reason:'unknown-support'};
 if(new Set(hits.map(h=>h.kind)).size!==1)return {status:'unresolved',reason:'mixed-bank-support'};
 const kind=hits[0].kind,lo=Math.min(...hits.map(h=>h.y)),hi=Math.max(...hits.map(h=>h.y));
 if(hi>=top-.004)return {status:'unresolved',reason:'terrain-at-cap'};
 const bottom=lo-(kind==='waterline'?.045:.009),height=top-bottom;
 if(height>8||height<.004||hi-lo>.35)return {status:'unresolved',reason:'unsupported-height-or-slope'};
 return {status:kind==='ground'?'ground-fitted':'waterline-illustration',bottom,top,capBottom,samples:hits.length,shaft:{at:[p.x,(top+bottom)/2,p.z],scale:[w,height,d],yaw:p.heading},cap:{at:[p.x,p.rise-.075*p.fit,p.z],scale:[.93*p.fit,.15*p.fit,.47*p.fit],yaw:p.heading}};
}
export function wheelLocalX(side,widthScale){return side*.19/(2.05*widthScale);}
export function nominalTrainHeight(rise,fit,radius){return rise+(.2835-2.05*(.14-radius))*fit;}
export function railWheelFit(points,railAt,maxCorrection=.018){
 if(!Array.isArray(points)||points.length!==4||points.some(p=>!Array.isArray(p)||p.length!==3||!p.every(Number.isFinite)))return {status:'unresolved',matched:0,unmatched:4,shift:0};
 const gaps=points.map(p=>{const y=railAt(p[0],p[2]);return Number.isFinite(y)?p[1]-y:null;});
 const valid=gaps.filter(g=>g!==null);
 if(valid.length!==4)return {status:'unresolved',matched:valid.length,unmatched:4-valid.length,shift:0};
 const shift=-Math.min(...valid),spread=Math.max(...valid)-Math.min(...valid);
 if(Math.abs(shift)>maxCorrection||spread>.012)return {status:'unresolved',matched:4,unmatched:0,shift:0,minGap:Math.min(...valid),maxGap:Math.max(...valid)};
 return {status:'supported',matched:4,unmatched:0,shift,minGap:0,maxGap:spread};
}
