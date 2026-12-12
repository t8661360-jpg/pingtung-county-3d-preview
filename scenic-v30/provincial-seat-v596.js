// OSM Taiwan 2026-12-11 ramp way and exit node pairs. Distances are
// cartographic taper lengths within the provincial road symbol, not survey data.
const mouths=new Map([
 [742682185,[199680802,17,.084]],[2096671084,[199680822,17,.084]],
 [742682175,[852338230,17,.032]],[742682215,[1539478584,17,.032]],
 [3131259618,[368976526,27,0]]
]);

// Use the actual indexed pavement triangles in world coordinates. Restrict
// to baked, untransformed road meshes and ignore paint, shoulders and skirts.
export function pavementHeight(meshes,x,z){
 let top=-Infinity;
 for(const {geometry:g} of meshes){
  const v=g.attributes.position.array,ix=g.index.array;
  for(let i=0;i<ix.length;i+=3){
   const a=3*ix[i],b=3*ix[i+1],c=3*ix[i+2];
   if(x<Math.min(v[a],v[b],v[c])||x>Math.max(v[a],v[b],v[c])||
      z<Math.min(v[a+2],v[b+2],v[c+2])||z>Math.max(v[a+2],v[b+2],v[c+2]))continue;
   const dx=x-v[a],dz=z-v[a+2],u=v[b]-v[a],w=v[b+2]-v[a+2],s=v[c]-v[a],t=v[c+2]-v[a+2],det=u*t-w*s;
   if(Math.abs(det)<1e-12)continue;
   const l=(dx*t-dz*s)/det,m=(dz*u-dx*w)/det;
   if(l>=-1e-7&&m>=-1e-7&&l+m<=1.0000001)top=Math.max(top,v[a+1]*(1-l-m)+l*v[b+1]+m*v[c+1]);
  }
 }
 return top;
}

export function provincialSeats(scene,paths,heightAt){
 const surfaces=scene.children.filter(m=>m.name==='道路連續表面-asphalt');
 const secondary=scene.children.filter(m=>m.name==='來源道路平面縮景（橋隧及高程待核）');
 const seats=new Map();
 for(const w of paths)for(const i of [0,-1]){
  const id=w.nodes.at(i),spec=mouths.get(id);
  if(!spec||spec[0]!==w.id||w.route!=='ramp')continue;
  const [,route,run]=spec,p=w.points.at(i),q=w.points.at(i===0?1:-2);
  const len=Math.hypot(p[0]-q[0],p[1]-q[1]);
  if(!(len>0))continue;
  const dx=(p[0]-q[0])/len,dz=(p[1]-q[1])/len;
  const x=p[0]+run*dx,z=p[1]+run*dz;
  const heights=[-1,0,1].map(k=>pavementHeight(route===17?surfaces:secondary,x-k*dz*w.halfWidth,z+k*dx*w.halfWidth));
  if(!heights.every(Number.isFinite)||Math.max(...heights)-Math.min(...heights)>.002)continue;
  const target=heights[1],normal=heightAt(...p)+.052;
  if(Math.abs(target-normal)>.019)continue;
  const y=run?Math.min(normal,target+run*.19):target;
  if(y<normal-.014||Math.abs(y-target)>run*.2+1e-6)continue;
  seats.set(id,{route,run,dx,dz,y,target,heights});
 }
 return seats;
}
