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


// Every segment uses its exact perpendicular cross-section; fill turns with
// bounded bevel joins instead of width-amplifying miters. Keep legacy diagnostics.
export function continuousRoadRibbon(line,width,widthAt=()=>1){
 const sizes=line.map((p,i)=>width*Math.max(0,widthAt(line,p,i))*.5);
 const old=roadRibbon(line,width,(_,p,i)=>sizes[i]*2/width);
 const valid=new Set();for(let i=0;i<old.faces.length;i+=6)valid.add(old.faces[i+1]/2);
 const half=pair=>Math.hypot(pair[0][0]-pair[1][0],pair[0][1]-pair[1][1])*.5;
 const pair=(p,n,r)=>[[p[0]+n[0]*r,p[1]+n[1]*r],[p[0]-n[0]*r,p[1]-n[1]*r]];
 const segments=[],joins=[];let omitted=0,recovered=0,pinched=0,reversals=0;
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],length=Math.hypot(b[0]-a[0],b[1]-a[1]);
  if(length<1e-9||!Number.isFinite(length)||!(sizes[i-1]>0&&sizes[i]>0)){omitted++;continue;}
  const fold=!valid.has(i),pinch=half(old.pairs[i-1])<sizes[i-1]*.45||half(old.pairs[i])<sizes[i]*.45;
  const fallback=fold||pinch,n=normal(a,b);
  if(fold)recovered++;if(pinch)pinched++;
  const segment={i,a:pair(a,n,sizes[i-1]),b:pair(b,n,sizes[i]),fallback};
  const previous=segments.at(-1);
  if(previous&&previous.i===i-1){
   const p=line[i-2],q=line[i],dot=(a[0]-p[0])*(q[0]-a[0])+(a[1]-p[1])*(q[1]-a[1]),den=Math.hypot(a[0]-p[0],a[1]-p[1])*length;
   if(den>0&&dot/den<-.995)reversals++;
   if(previous.b.some((p,k)=>Math.hypot(p[0]-segment.a[k][0],p[1]-segment.a[k][1])>1e-9))joins.push({i:i-1,a:previous.b,b:segment.a});
  }
  segments.push(segment);
 }
 return {segments,joins,omitted,recovered,pinched,reversals,legacyOmitted:old.omitted,legacyNarrowed:old.narrowed};
}
export function renderRoadLine(points,minStep=.008){
 const out=[];for(const p of points)if(!out.length||Math.hypot(p[0]-out.at(-1)[0],p[1]-out.at(-1)[1])>minStep)out.push(p);
 // Retain the exact source end, replacing a redundant penultimate sample.
 if(out.length>1&&out.at(-1)!==points.at(-1))out[out.length-1]=points.at(-1);
 return out;
}
