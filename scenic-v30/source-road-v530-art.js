import * as T from 'three';
import {planSourceRoad,sourceRoadJoins} from './source-road-v530.js?v=v594';
import {drapeRoadJoin} from './road-turn-v573.js?v=v573';
import {drapeRoadSpan,clearanceReason} from './surface-detail-v565.js?v=v565b';
export function mountSourceRoads(scene,paths,opts){
 const vertices=[],indices=[],paint=[],paintIndices=[],edge=[],edgeIndices=[],stats=[];
 const addFaces=(dest,ix,faces)=>{for(const face of faces){const o=dest.length/3;dest.push(...face.flat());ix.push(o,o+1,o+2);}};
 for(const {name,points,halfWidth=.11,status} of paths){
  if(status==='horizontal-reference-only')continue;
  const result=planSourceRoad(points,{...opts,halfWidth});opts.onPlan?.({name,result});
  if(opts.onAccepted)for(const s of result.segments)opts.onAccepted({points:[s.p,s.q],halfWidth,buffer:.04});
  let draped=0,topFaces=0,paintFaces=0,edgeFaces=0,maxMidpointAdjustment=0;
  for(const s of result.segments){
   const patch=drapeRoadSpan(s,opts.heightAt);
   if(!patch)throw Error('accepted road span lost finite support: '+name);
   const o=vertices.length/3;vertices.push(...patch.vertices.flat());indices.push(...patch.triangles.flat().map(i=>i+o));
   addFaces(paint,paintIndices,patch.markings);addFaces(edge,edgeIndices,patch.skirts);
   draped++;topFaces+=patch.triangles.length;paintFaces+=patch.markings.length;edgeFaces+=patch.skirts.length;maxMidpointAdjustment=Math.max(maxMidpointAdjustment,patch.maxMidpointAdjustment);
  }
  const join=sourceRoadJoins(result.segments,opts.clear,opts.clearPolygon);
  let fittedJoins=0,joinFaces=0,joinPaintFaces=0,unknownJoins=0,maxJoinMidpointAdjustment=0;
  for(const face of join.joins){const patch=drapeRoadJoin(face,opts.heightAt);if(!patch){unknownJoins++;continue;}const o=vertices.length/3;vertices.push(...patch.vertices.flat());indices.push(...patch.triangles.flat().map(i=>i+o));addFaces(paint,paintIndices,patch.markings);fittedJoins++;joinFaces+=patch.triangles.length;joinPaintFaces+=patch.markings.length;maxJoinMidpointAdjustment=Math.max(maxJoinMidpointAdjustment,patch.midpointError);}
  const reasons={},obstructionLengths={};let clearancePendingLength=0;
  for(const s of result.unresolved){reasons[s.reason]=(reasons[s.reason]??0)+1;if(s.reason!=='water-or-clearance'||!opts.classifyClearance)continue;const dx=s.q[0]-s.p[0],dz=s.q[1]-s.p[1],l=Math.hypot(dx,dz);if(!(l>0))continue;const samples=[0,.5,1].flatMap(t=>[-1,0,1].map(f=>[s.p[0]+dx*t-dz/l*halfWidth*f,s.p[1]+dz*t+dx/l*halfWidth*f,.025]));const classes=clearanceReason(samples,opts.classifyClearance),polygon=[samples[2].slice(0,2),samples[8].slice(0,2),samples[6].slice(0,2),samples[0].slice(0,2)];for(const hit of opts.classifyPolygon?.(polygon)??[]){const kind=hit.startsWith('reserved-site:')?'reserved-site':'existing-object';if(!classes.includes(kind))classes.push(kind);}classes.sort();const key=classes.length?classes.join('+'):'undetermined';obstructionLengths[key]=(obstructionLengths[key]??0)+l;clearancePendingLength+=l;}
  stats.push({name,halfWidth,shown:result.shown,pending:result.pending,joins:fittedJoins,rejectedJoins:join.rejected+unknownJoins,turnSupport:{mode:'exterior-only-shared-cross-section',fittedJoins,joinFaces,joinPaintFaces,unknownJoins,maxJoinMidpointAdjustment},reasons,baseShown:result.baseShown,basePending:result.basePending,baseReasons:result.baseReasons,sourceLength:result.sourceLength,shownLength:result.shownLength,pendingLength:result.pendingLength,recoveredLength:result.recoveredLength,drape:{mode:'nine-sample-accepted-source-strip',spans:draped,topFaces,paintFaces,edgeFaces,maxMidpointAdjustment},obstructions:{clearancePendingLength,byCombinedClass:obstructionLengths},mode:'horizontal-source-surface-approximation'});
 }
 if(indices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));g.setIndex(indices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:opts.color??'#817f70',roughness:.96,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name=opts.meshName??'來源道路平面縮景（橋隧及高程待核）';scene.add(m);}
 if(edgeIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(edge,3));g.setIndex(edgeIndices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#a39b82',roughness:.95,side:T.DoubleSide}));m.name='來源道路貼地側緣（美術示意）';scene.add(m);}
 if(paintIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(paint,3));g.setIndex(paintIndices);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:0xdad7bf,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));m.name='已通過貼地道路之邊線縮景';scene.add(m);}
 return stats;
}
