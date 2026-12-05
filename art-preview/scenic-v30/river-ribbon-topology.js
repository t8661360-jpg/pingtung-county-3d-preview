// Reject reversed or degenerate triangles in a river ribbon, keeping the
// channel centerline immutable. Expected winding depends on row orientation.
// This adjusts illustrative mesh widths, never surveyed hydrography.
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
export function fitRiverRows(rows,centerIndex,sign){
 if(rows.length<2)return {rows,faces:[],narrowed:0,omitted:0};
 const stride=rows[0].length,scale=rows.map(()=>1);
 const row=i=>rows[i].map(p=>{const c=rows[i][centerIndex];return [c[0]+(p[0]-c[0])*scale[i],c[1]+(p[1]-c[1])*scale[i]];});
 const cells=(a,b,j)=>[[a[j-1],b[j-1],b[j]],[a[j-1],b[j],a[j]]];
 // At a tapered endpoint the width may be zero. Do not treat zero-area
 // triangles as folds; filter them when producing final indices.
 for(let pass=0;pass<22;pass++){
  const bad=new Set();
  for(let i=1;i<rows.length;i++){const a=row(i-1),b=row(i);for(let j=1;j<stride;j++)if(cells(a,b,j).some(t=>area(...t)*sign< -1e-10)){bad.add(i-1);bad.add(i);}}
  if(!bad.size)break;for(const i of bad)scale[i]*=.72;
 }
 const fitted=rows.map((_,i)=>row(i)),faces=[];let omitted=0;
 for(let i=1;i<rows.length;i++)for(let j=1;j<stride;j++){
  const n=i*stride+j,p=n-stride;
  const triangles=[[p-1,n-1,n],[p-1,n,p]];
  for(const [k,t] of cells(fitted[i-1],fitted[i],j).entries()){
   const v=area(...t);if(v*sign<=1e-10){omitted++;continue;}
   const [a,b,c]=triangles[k];faces.push(...(v<0?[a,b,c]:[a,c,b]));
  }
 }
 return {rows:fitted,faces,narrowed:scale.filter(s=>s<1).length,omitted};
}
