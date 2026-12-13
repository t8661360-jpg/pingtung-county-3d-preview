// A shared two-way seam needs one transverse edge, even when the OSM
// ways are digitized in opposite directions. Never stitch by proximity.
export function deckSeams(roads){
 const ends=new Map(),vectors=new Map(),joins=[];
 for(const {w,line} of roads){
  for(const i of [0,line.length-1]){
   const n=line[i];
   if(n.next.length!==2||n.terminal||n.seat)continue;
   const q=line[i?i-1:1].p,dx=q[0]-n.p[0],dz=q[1]-n.p[1],len=Math.hypot(dx,dz);
   if(!(len>1e-8))continue;
   if(!ends.has(n))ends.set(n,[]);
   ends.get(n).push({line,i,w,id:w.nodes.at(i?-1:0),x:dx/len,z:dz/len,len});
  }
 }
 for(const list of ends.values()){
  if(list.length!==2)continue;
  const [a,b]=list;
  if(a.id==null||a.id!==b.id||a.line===b.line||a.w.route!==b.w.route||a.w.halfWidth!==b.w.halfWidth)continue;
  const den=1-a.x*b.x-a.z*b.z;
  if(den<1.5)continue;
  const dx=(a.x-b.x)/den,dz=(a.z-b.z)/den;
  const width=a.w.halfWidth;
  const overhang=width*Math.abs(dx*a.z-dz*a.x);
  if(overhang>.35*Math.min(a.len,b.len))continue;
  const gap=width*Math.hypot(a.x+b.x,a.z+b.z);
  if(gap<1e-8)continue;
  for(const end of list){
   const sign=(end===a?1:-1)*(end.i?-1:1);
   if(!vectors.has(end.line))vectors.set(end.line,new Map());
   vectors.get(end.line).set(end.i,[sign*dx,sign*dz]);
  }
  joins.push({node:a.id,ways:[a.w.id,b.w.id],route:a.w.route,gap,overhang});
 }
 return {vectors,joins};
}
