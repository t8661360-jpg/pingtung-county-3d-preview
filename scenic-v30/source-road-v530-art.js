import * as T from 'three';
import {planSourceRoad,sourceRoadJoins} from './source-road-v530.js?v=v556';
export function mountSourceRoads(scene,paths,opts){
 const vertices=[],indices=[],paint=[],paintIndices=[],stats=[];
 for(const {name,points,halfWidth=.11,status} of paths){
  if(status==='horizontal-reference-only')continue;
  const result=planSourceRoad(points,{...opts,halfWidth});opts.onPlan?.({name,result});
  if(opts.onAccepted)for(const s of result.segments)opts.onAccepted({points:[s.p,s.q],halfWidth,buffer:.04});
  for(const {p,q,nx,nz} of result.segments){
   const o=vertices.length/3;
   for(const v of [p,q])for(const sign of [-1,1]){const x=v[0]+sign*halfWidth*nx,z=v[1]+sign*halfWidth*nz;vertices.push(x,opts.heightAt(x,z)+.052,z);}
   indices.push(o,o+2,o+1,o+1,o+2,o+3);
   // Edge markings are decorative and confined to each accepted paved span.
   for(const sign of [-1,1]){const k=paint.length/3;for(const v of [p,q])for(const f of [.68,.80]){const x=v[0]+sign*halfWidth*nx*f,z=v[1]+sign*halfWidth*nz*f;paint.push(x,opts.heightAt(x,z)+.056,z);}paintIndices.push(k,k+2,k+1,k+1,k+2,k+3);}
  }
  const join=sourceRoadJoins(result.segments,opts.clear);
  for(const face of join.joins){const o=vertices.length/3;for(const [x,z] of face)vertices.push(x,opts.heightAt(x,z)+.052,z);indices.push(o,o+1,o+2);}
  const reasons={};for(const p of result.unresolved)reasons[p.reason]=(reasons[p.reason]??0)+1;
  stats.push({name,halfWidth,shown:result.shown,pending:result.pending,joins:join.joins.length,rejectedJoins:join.rejected,reasons,baseShown:result.baseShown,basePending:result.basePending,baseReasons:result.baseReasons,sourceLength:result.sourceLength,shownLength:result.shownLength,pendingLength:result.pendingLength,recoveredLength:result.recoveredLength,mode:'horizontal-source-surface-approximation'});
 }
 if(indices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:opts.color??'#817f70',roughness:.96,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name=opts.meshName??'來源道路平面縮景（橋隧及高程待核）';scene.add(m);}
 if(paintIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(paint,3));g.setIndex(paintIndices);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xdad7bf,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name='已通過貼地道路之邊線縮景';scene.add(m);}
 return stats;
}
