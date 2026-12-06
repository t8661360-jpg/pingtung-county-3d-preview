import * as T from 'three';
import {planSourceRoad,sourceRoadJoins} from './source-road-v530.js?v=v533';
export function mountSourceRoads(scene,paths,opts){
 const vertices=[],indices=[],stats=[];
 for(const {name,points,halfWidth=.11,status} of paths){
  if(status==='horizontal-reference-only')continue;
  const result=planSourceRoad(points,{...opts,halfWidth});
  if(opts.onAccepted)for(const s of result.segments)opts.onAccepted({points:[s.p,s.q],halfWidth,buffer:.04});
  for(const {p,q,nx,nz} of result.segments){
   const o=vertices.length/3;
   for(const v of [p,q])for(const sign of [-1,1]){const x=v[0]+sign*halfWidth*nx,z=v[1]+sign*halfWidth*nz;vertices.push(x,opts.heightAt(x,z)+.052,z);}
   indices.push(o,o+2,o+1,o+1,o+2,o+3);
  }
  const join=sourceRoadJoins(result.segments,opts.clear);
  for(const face of join.joins){const o=vertices.length/3;for(const [x,z] of face)vertices.push(x,opts.heightAt(x,z)+.052,z);indices.push(o,o+1,o+2);}
  const reasons={};for(const p of result.unresolved)reasons[p.reason]=(reasons[p.reason]??0)+1;
  stats.push({name,halfWidth,shown:result.shown,pending:result.pending,joins:join.joins.length,rejectedJoins:join.rejected,reasons,mode:'horizontal-source-surface-approximation'});
 }
 if(indices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:opts.color??'#817f70',roughness:.96,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name=opts.meshName??'來源道路平面縮景（橋隧及高程待核）';scene.add(m);}
 return stats;
}
