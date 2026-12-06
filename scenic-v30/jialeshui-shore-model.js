// Stylized sandstone on the existing county silhouette, not survey depths.
// Stable source coordinates, not array offsets (which shift with unrelated coast edits).
export const JIALESHUI_ARC=Object.freeze({start:[569,926.8],end:[592.2,906.4]});
const mix=(a,b,t)=>a+(b-a)*t,clamp=x=>Math.max(0,Math.min(1,x));
const smooth=x=>(x=clamp(x),x*x*(3-2*x));
export function makeJialeshuiLedge(ring,project,estuary,landAt,{spacing=.24}={}){
 const find=anchor=>ring.findIndex(p=>p[0]===anchor[0]&&p[1]===anchor[1]);
 const start=find(JIALESHUI_ARC.start),end=find(JIALESHUI_ARC.end);
 if(start<0||end<=start||end-start>150)return [];
 const points=ring.slice(start,end+1).map(p=>project(...p)),line=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/spacing));
  for(let j=0;j<n;j++)line.push([mix(a[0],b[0],j/n),mix(a[1],b[1],j/n)]);
 }
 if(points.length)line.push(points.at(-1));
 let along=0;
 return line.map((p,i)=>{
  const q=line[Math.max(0,i-5)],r=line[Math.min(line.length-1,i+5)];
  const d=Math.hypot(q[0]-r[0],q[1]-r[1])||1;
  const normal=[(q[1]-r[1])/d,(r[0]-q[0])/d];
  if(i)along+=Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1]);
  const taper=smooth(i/7)*smooth((line.length-1-i)/7)*smooth((Math.hypot(p[0]-estuary[0],p[1]-estuary[1])-1.8)/1.2);
  const relief=.94+.10*Math.sin(along*1.7)+.04*Math.cos(along*3.6);
  const bands=[[-.18,.04],[.06,.03],[.49,-.05],[.58,-.26],[1.15,-.29],[1.23,-.52],[1.88,-.56],[2.14,-.74],[2.38,-.79]];
  const rows=bands.map(([offset,y])=>{
   const span=offset<0?offset:offset*taper*relief;
   return [p[0]+normal[0]*span,mix(-.08,y,taper),p[1]+normal[1]*span];
  });
  return {p,along,taper,rows,wet:rows.slice(4).every(([x,,z])=>!landAt(x,z))};
 });
}
