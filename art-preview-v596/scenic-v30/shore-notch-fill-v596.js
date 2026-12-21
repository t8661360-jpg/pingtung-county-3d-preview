// V5.96 art-only: the mainland coast ring south of Fangshan comes from a coarse
// raster trace, so its seaward edge reads as a staircase of small square notches
// (U51, Nanwan west).  Only the extruded sand base is touched: shallow inward
// notches are bridged so the base grows a little seaward and never cuts back
// under the township surfaces; the bridged notches get grass triangles so the
// township edge reads as the same smooth line.  Walking masks and source rings are unchanged.
export function fillShoreNotches(points,{minZ=140,depth=.45,span=1.8,passes=4}={}){
 let pts=points.slice(),area=0;
 for(let i=0;i<pts.length;i++){const a=pts[i],b=pts[(i+1)%pts.length];area+=a[0]*b[1]-b[0]*a[1];}
 const winding=Math.sign(area),triangles=[];let removed=0;
 for(let k=0;k<passes;k++){
  const out=[];let changed=false;
  for(let i=0;i<pts.length;i++){
   const a=out.length?out[out.length-1]:pts[pts.length-1],p=pts[i],b=pts[(i+1)%pts.length];
   if(p[1]>minZ){
    const turn=(p[0]-a[0])*(b[1]-p[1])-(p[1]-a[1])*(b[0]-p[0]),L=Math.hypot(b[0]-a[0],b[1]-a[1]);
    if(turn*winding<0&&L>1e-6&&L<span){
     const d=Math.abs((b[0]-a[0])*(a[1]-p[1])-(a[0]-p[0])*(b[1]-a[1]))/L;
     if(d<depth){removed++;triangles.push([a,p,b]);changed=true;continue;}
    }
   }
   out.push(p);
  }
  pts=out;if(!changed)break;
 }
 return {points:pts,removed,triangles};
}

// Flat, upward-facing triangles (world x,0,z) for the bridged notches.
export function notchFillPositions(triangles){
 const out=[];
 for(const [a,b,c] of triangles){
  const up=(b[1]-a[1])*(c[0]-a[0])-(b[0]-a[0])*(c[1]-a[1]);
  for(const q of up>=0?[a,b,c]:[a,c,b])out.push(q[0],0,q[1]);
 }
 return new Float32Array(out);
}
