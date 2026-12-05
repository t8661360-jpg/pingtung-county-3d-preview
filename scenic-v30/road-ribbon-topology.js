// Keep the route centerline immutable. Reduce only the visual miter width where
// a short sharp turn would fold a road face. This is a mesh repair, not surveying.
const area=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
const normal=(a,b)=>{const x=b[0]-a[0],z=b[1]-a[1],l=Math.hypot(x,z)||1;return [-z/l,x/l];};
export function roadRibbon(line,width,widthAt=()=>1){
 if(line.length<2)return {pairs:[],faces:[],narrowed:0,omitted:0};
 const base=line.map((p,i)=>{
  const a=normal(line[Math.max(0,i-1)],line[i||1]),b=normal(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
  const x=a[0]+b[0],z=a[1]+b[1],m=Math.hypot(x,z),n=m>.13?[x/m,z/m]:b;
  const half=width*Math.max(0,widthAt(line,p,i))*.5/Math.max(.57,n[0]*b[0]+n[1]*b[1]);
  return {p,n,half};
 });
 const factors=base.map(()=>1);
 const pair=i=>{const {p,n,half}=base[i],d=half*factors[i];return [[p[0]+n[0]*d,p[1]+n[1]*d],[p[0]-n[0]*d,p[1]-n[1]*d]];};
 const valid=(a,b)=>area(a[0],b[0],a[1])<-1e-10&&area(a[1],b[0],b[1])<-1e-10;
 for(let pass=0;pass<24;pass++){
  const bad=new Set();for(let i=1;i<line.length;i++)if(!valid(pair(i-1),pair(i))){bad.add(i-1);bad.add(i);}
  if(!bad.size)break;
  for(const i of bad)factors[i]*=.7;
 }
 const pairs=base.map((_,i)=>pair(i)),faces=[];let omitted=0;
 for(let i=1;i<line.length;i++){
  if(!valid(pairs[i-1],pairs[i])){omitted++;continue;}
  const a=2*i;faces.push(a-2,a,a-1,a-1,a,a+1);
 }
 return {pairs,faces,narrowed:factors.filter(v=>v<1).length,omitted};
}
