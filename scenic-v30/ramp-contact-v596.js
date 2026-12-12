// Only accepted street spans at a shared OSM vertex count as contact.
// Coordinates alone (e.g. two levels of a crossing) cannot create a join.
export function streetContacts(paths,plans){
 const byName=new Map(plans.map(({name,result})=>[name,result.segments]));
 const contacts=new Map();
 for(const path of paths){
  const spans=byName.get(path.name)??[];
  path.points.forEach((point,i)=>{
   const id=path.nodes[i];
   if(!spans.some(s=>[s.p,s.q].some(p=>Math.hypot(p[0]-point[0],p[1]-point[1])<1e-8)))return;
   if(!contacts.has(id))contacts.set(id,{point,ways:[]});
   contacts.get(id).ways.push(path.name);
  });
 }
 return contacts;
}

// Drape the end cross-section to match the same terrain lift as the street.
// Keep the grade solver's center and reject an excessive crossfall.
export function rampSeat(node,id,contacts,section,heightAt){
 const contact=contacts.get(id);
 if(!contact||Math.hypot(node.p[0]-contact.point[0],node.p[1]-contact.point[1])>1e-8||
  Math.abs(node.y-node.ground-.052)>1e-6)return null;
 const delta=[-1,1].map(side=>{
  const [x,y,z]=section(side);
  return heightAt(x,z)+.052-y;
 });
 if(delta.some(d=>!Number.isFinite(d)||Math.abs(d)>.012))return null;
 return {delta,section:(u,h=0)=>section(u,h+Math.abs(u)*delta[u<0?0:1])};
}
