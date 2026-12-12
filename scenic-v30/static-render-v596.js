// V5.96 review candidate: explicit static enrollment, exact render-state grouping.
import * as T from './vendor/three/build/three.module.min.js';
const EPS=2e-6,CELL=16,MAX_VERTICES=120000;
const defaults=new T.MeshStandardMaterial();
const noHooks=m=>m.onBeforeCompile===defaults.onBeforeCompile&&m.customProgramCacheKey===defaults.customProgramCacheKey;
function materialKey(m){
 if(!m?.isMeshStandardMaterial||m.type!=='MeshStandardMaterial'||m.transparent||m.alphaTest!==0||m.opacity!==1||!noHooks(m)||Object.keys(m.userData).length||m.clippingPlanes?.length)return null;
 if(Object.values(m).some(v=>v?.isTexture))return null;
 const j=m.toJSON();delete j.metadata;delete j.uuid;delete j.name;return JSON.stringify(j);
}
function eligible(m){
 return m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!m.isBatchedMesh&&!m.children.length&&m.visible&&m.frustumCulled&&!Array.isArray(m.material)&&!m.customDepthMaterial&&!m.customDistanceMaterial&&
 !m.name&&m.onBeforeRender===T.Object3D.prototype.onBeforeRender&&m.onAfterRender===T.Object3D.prototype.onAfterRender&&m.onBeforeShadow===T.Object3D.prototype.onBeforeShadow&&m.onAfterShadow===T.Object3D.prototype.onAfterShadow&&
 m.geometry&&Object.keys(m.geometry.morphAttributes).length===0&&m.geometry.drawRange.start===0&&m.geometry.drawRange.count>=(m.geometry.index?.count??m.geometry.attributes.position?.count??Infinity)&&
 Object.entries(m.geometry.attributes).every(([k,a])=>['position','normal','uv','color'].includes(k)&&a.array instanceof Float32Array&&!a.normalized&&!a.isInterleavedBufferAttribute)&&
 m.geometry.attributes.position?.itemSize===3&&m.geometry.attributes.normal?.itemSize===3&&Boolean(materialKey(m.material));
}
function state(m){return JSON.stringify([materialKey(m.material),m.castShadow,m.receiveShadow,m.layers.mask,m.renderOrder,JSON.stringify(m.userData),Object.entries(m.geometry.attributes).sort().map(([k,a])=>[k,a.itemSize])]);}
function inherit(dst,src){dst.castShadow=src.castShadow;dst.receiveShadow=src.receiveShadow;dst.layers.mask=src.layers.mask;dst.renderOrder=src.renderOrder;dst.userData={...src.userData};return dst;}
function conservative(o,zeroY=0){
 if(o.isInstancedMesh){o.computeBoundingBox();o.boundingBox.min.y=Math.min(o.boundingBox.min.y,zeroY);o.boundingBox.max.y=Math.max(o.boundingBox.max.y,zeroY);o.boundingSphere=o.boundingBox.getBoundingSphere(new T.Sphere());}
 else{o.geometry.computeBoundingBox();o.geometry.boundingBox.min.y=Math.min(o.geometry.boundingBox.min.y,zeroY);o.geometry.boundingBox.max.y=Math.max(o.geometry.boundingBox.max.y,zeroY);o.geometry.boundingSphere=o.geometry.boundingBox.getBoundingSphere(new T.Sphere());}
}
function triangles(g){return (g.index?.count??g.attributes.position.count)/3;}
function matrixError(a,b){return Math.max(...a.elements.map((x,i)=>Math.abs(x-b.elements[i])));}
function trs(m){const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();m.decompose(p,q,s);return m.determinant()>0&&matrixError(m,new T.Matrix4().compose(p,q,s))<1e-9;}
function instance(parts,anchor){
 const first=parts[0].mesh,g=first.geometry;
 if(parts.some(p=>!trs(p.local)))return null;
 g.computeBoundingBox();const box=g.boundingBox,v=new T.Vector3(),w=new T.Vector3(),got=new T.Matrix4();
 const result=inherit(new T.InstancedMesh(g,first.material,parts.length),first);result.position.copy(anchor);
 let error=0;
 for(let i=0;i<parts.length;i++){
  const p=parts[i],m=p.local.clone();m.elements[12]-=anchor.x;m.elements[13]-=anchor.y;m.elements[14]-=anchor.z;
  result.setMatrixAt(i,m);result.getMatrixAt(i,got);
  for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z]){
   v.set(x,y,z).applyMatrix4(p.local);w.set(x,y,z).applyMatrix4(got).add(anchor);error=Math.max(error,v.distanceTo(w));
  }
 }
 if(!Number.isFinite(error)||error>EPS){result.dispose();return null;}
 result.instanceMatrix.needsUpdate=true;return {mesh:result,error,normalError:0,triangles:parts.length*triangles(g)};
}
function merge(parts,anchor){
 const first=parts[0].mesh,keys=Object.keys(first.geometry.attributes),total=parts.reduce((s,p)=>s+p.mesh.geometry.attributes.position.count,0);
 if(total>MAX_VERTICES)return null;
 const arrays=Object.fromEntries(keys.map(k=>[k,new Float32Array(total*first.geometry.attributes[k].itemSize)]));
 const index=new Uint32Array(parts.reduce((s,p)=>s+(p.mesh.geometry.index?.count??p.mesh.geometry.attributes.position.count),0));
 const v=new T.Vector3(),w=new T.Vector3(),nm=new T.Matrix3();let offset=0,ix=0,error=0,normalError=0;
 for(const {mesh,local} of parts){
  const g=mesh.geometry,n=g.attributes.position.count;
  if(local.determinant()<=0||Object.values(g.attributes).some(a=>a.count!==n))return null;
  const baked=local.clone();baked.elements[12]-=anchor.x;baked.elements[13]-=anchor.y;baked.elements[14]-=anchor.z;
  nm.getNormalMatrix(local);
  for(const k of keys){const a=g.attributes[k],out=arrays[k],item=a.itemSize;
   for(let i=0;i<n;i++){
    const at=(offset+i)*item;
    if(k==='position'||k==='normal'){
     v.fromBufferAttribute(a,i);if(k==='position'){w.copy(v).applyMatrix4(local);v.applyMatrix4(baked);}else{v.applyNormalMatrix(nm);w.copy(v);}
     out[at]=v.x;out[at+1]=v.y;out[at+2]=v.z;
     v.set(out[at],out[at+1],out[at+2]);if(k==='position')error=Math.max(error,v.add(anchor).distanceTo(w));else normalError=Math.max(normalError,v.distanceTo(w));
    }else for(let j=0;j<item;j++)out[at+j]=a.array[i*item+j];
   }
  }
  const count=g.index?.count??n;if(count%3)return null;
  for(let i=0;i<count;i++){const j=g.index?g.index.getX(i):i;if(j<0||j>=n)return null;index[ix++]=offset+j;}offset+=n;
 }
 if(!Number.isFinite(error)||!Number.isFinite(normalError)||error>EPS||normalError>EPS)return null;
 const geo=new T.BufferGeometry();for(const k of keys)geo.setAttribute(k,new T.BufferAttribute(arrays[k],first.geometry.attributes[k].itemSize));
 geo.setIndex(new T.BufferAttribute(index,1));const result=inherit(new T.Mesh(geo,first.material),first);result.position.copy(anchor);
 return {mesh:result,error,normalError,triangles:index.length/3};
}
export function createStaticRenderPlan(scene,{enabled=false,profile=false}={}){
 const scopes=[],labels=new WeakMap(),tiles=[],lods=[],seen=new Set();
 const receipt={enabled,mode:'explicit-static-tiled-v596',cell:CELL,enrolled:0,eligible:0,mergedParts:0,instanceParts:0,removedDrawObjects:0,batches:0,unchangedTriangles:0,maxVertexError:0,maxNormalError:0,partitionedSets:0,partitionedInstances:0,lodSets:0,retained:0,scopes:{}};
 function addRoots(label,roots,parent=scene){scopes.push({label,roots:[...roots],parent});for(const root of roots)root.traverse(o=>labels.set(o,label));}
 function capture(label,fn){const before=new Set(scene.children);const result=fn();addRoots(label,scene.children.filter(o=>!before.has(o)));return result;}
 function registerLod(o){
  if(!o.isInstancedMesh||!o.geometry.userData.perfDecorativeCrown||lods.some(x=>x.mesh===o))return;
  const matrix=new T.Matrix4(),scale=new T.Vector3();let maxScale=0;
  for(let i=0;i<o.count;i++){o.getMatrixAt(i,matrix);scale.setFromMatrixScale(matrix);maxScale=Math.max(maxScale,scale.x,scale.y,scale.z);}
  const high=o.geometry,low=new T.IcosahedronGeometry(high.parameters.radius,1);
  lods.push({mesh:o,high,low,radius:high.parameters.radius*maxScale});receipt.lodSets++;
 }
 function partition(m,label){
  // Preserve original broad view, exact instance matrices and colors for local culling.
  if(!m.isInstancedMesh||m.count<128||!m.visible||m.children.length||!m.frustumCulled||!materialKey(m.material)||m.customDepthMaterial||m.customDistanceMaterial||m.morphTexture)return;
  const groups=new Map(),matrix=new T.Matrix4(),pos=new T.Vector3();m.updateWorldMatrix(true,false);
  for(let i=0;i<m.count;i++){m.getMatrixAt(i,matrix);pos.setFromMatrixPosition(matrix).applyMatrix4(m.matrixWorld);const key=Math.floor(pos.x/CELL)+','+Math.floor(pos.z/CELL);if(!groups.has(key))groups.set(key,[]);groups.get(key).push(i);}
  if(groups.size<3||groups.size>128)return;
  const out=[],color=new T.Color();
  for(const ids of groups.values()){
   const t=inherit(new T.InstancedMesh(m.geometry,m.material,ids.length),m);
   t.position.copy(m.position);t.quaternion.copy(m.quaternion);t.scale.copy(m.scale);t.matrix.copy(m.matrix);t.matrixAutoUpdate=m.matrixAutoUpdate;
   for(let i=0;i<ids.length;i++){m.getMatrixAt(ids[i],matrix);t.setMatrixAt(i,matrix);if(m.instanceColor){m.getColorAt(ids[i],color);t.setColorAt(i,color);}}
   t.instanceMatrix.needsUpdate=true;if(t.instanceColor)t.instanceColor.needsUpdate=true;
   t.name='perf tile '+label;t.visible=false;m.parent.add(t);t.updateWorldMatrix(true,false);
   // Conservative render-only sea datum; transform world zero into local space.
   conservative(t,new T.Vector3(0,0,0).applyMatrix4(t.matrixWorld.clone().invert()).y);
   labels.set(t,label);out.push(t);registerLod(t);
  }
  tiles.push({original:m,tiles:out});receipt.partitionedSets++;receipt.partitionedInstances+=m.count;registerLod(m);
 }
 function finish(){
  if(!enabled)return receipt;
  for(const {label,roots,parent} of scopes){
   const groups=new Map();parent.updateWorldMatrix(true,false);const inv=parent.matrixWorld.clone().invert();
   const stat=receipt.scopes[label]??(receipt.scopes[label]={eligible:0,removed:0});
   for(const root of roots){root.updateWorldMatrix(true,true);root.traverseVisible(m=>{
    if(seen.has(m)||!m.isMesh)return;seen.add(m);receipt.enrolled++;
    if(m.isInstancedMesh){registerLod(m);partition(m,label);return;}
    if(!eligible(m)){receipt.retained++;return;}
    const local=inv.clone().multiply(m.matrixWorld),p=new T.Vector3().setFromMatrixPosition(local);
    if(!Number.isFinite(local.determinant())||local.determinant()<=0){receipt.retained++;return;}
    const x=Math.floor(p.x/CELL),z=Math.floor(p.z/CELL),key=state(m)+'|'+x+','+z;
    if(!groups.has(key))groups.set(key,{parts:[],anchor:new T.Vector3((x+.5)*CELL,0,(z+.5)*CELL)});
    groups.get(key).parts.push({mesh:m,local});receipt.eligible++;stat.eligible++;
   });}
   const install=(parts,anchor,kind)=>{
    if(parts.length<2)return false;
    const data=kind==='instance'?instance(parts,anchor):merge(parts,anchor);
    if(!data)return false;
    const sum=parts.reduce((n,p)=>n+triangles(p.mesh.geometry),0);if(data.triangles!==sum){data.mesh.dispose?.();if(kind==='merge')data.mesh.geometry.dispose();return false;}
    const o=data.mesh;o.name='perf '+kind+' '+label;parent.add(o);o.updateWorldMatrix(true,false);
    conservative(o,new T.Vector3().applyMatrix4(o.matrixWorld.clone().invert()).y);
    labels.set(o,label);for(const p of parts)p.mesh.removeFromParent();
    receipt[kind==='instance'?'instanceParts':'mergedParts']+=parts.length;
    receipt.removedDrawObjects+=parts.length-1;stat.removed+=parts.length-1;receipt.batches++;receipt.unchangedTriangles+=sum;
    receipt.maxVertexError=Math.max(receipt.maxVertexError,data.error);receipt.maxNormalError=Math.max(receipt.maxNormalError,data.normalError);registerLod(o);return true;
   };
   for(const {parts,anchor} of groups.values()){
    const same=new Map(),rest=[];
    for(const p of parts){const g=p.mesh.geometry;if(!same.has(g))same.set(g,[]);same.get(g).push(p);}
    for(const set of same.values())if(!install(set,anchor,'instance'))rest.push(...set);
    let bucket=[],vertices=0;
    for(const p of rest){const n=p.mesh.geometry.attributes.position.count;if(vertices+n>MAX_VERTICES){install(bucket,anchor,'merge');bucket=[];vertices=0;}bucket.push(p);vertices+=n;}
    install(bucket,anchor,'merge');
   }
  }
  return receipt;
 }
 function update(camera,renderer,{overview=false,tier}={}){
  if(!enabled)return;
  for(const {original,tiles:parts} of tiles){original.visible=overview;for(const m of parts)m.visible=!overview;}
  // Only the explicitly marked decorative crown, never source geometry.
  for(const x of lods){const m=x.mesh;if(!m.visible)continue;m.updateWorldMatrix(true,false);
   const sphere=m.boundingSphere?.clone().applyMatrix4(m.matrixWorld);if(!sphere)continue;
   const scale=new T.Vector3().setFromMatrixScale(m.matrixWorld),d=Math.max(.001,camera.position.distanceTo(sphere.center)-sphere.radius);
   const px=x.radius*Math.max(scale.x,scale.y,scale.z)*renderer.domElement.height/(2*d*Math.tan(camera.fov*Math.PI/360));
   const low=tier==='LOW_MOBILE'&&px<(m.geometry===x.low?1.75:1.25);
   m.geometry=low?x.low:x.high;
  }
 }
 // Count real renderBufferDirect submissions, not scene-node counts. Main and shadow passes separate.
 let active=false,mainCamera=null,main={},other={};
 function attach(renderer){
  if(!profile)return;const original=renderer.renderBufferDirect;
  renderer.renderBufferDirect=function(camera,sc,geometry,material,object,group){
   if(!active)return original.call(this,camera,sc,geometry,material,object,group);
   const before=this.info.render.calls,tri=this.info.render.triangles;
   const result=original.call(this,camera,sc,geometry,material,object,group);
   let label=labels.get(object),p=object;while(!label&&p){label=labels.get(p)||p.name;p=p.parent;}
   const table=camera===mainCamera?main:other,key=label||object.type;
   const row=table[key]??(table[key]={calls:0,triangles:0});row.calls+=Math.max(0,this.info.render.calls-before);row.triangles+=Math.max(0,this.info.render.triangles-tri);return result;
  };
 }
 function start(camera){if(!profile)return;main={};other={};mainCamera=camera;active=true;}
 function end(){active=false;return {main,other};}
 return {capture,addRoots,finish,update,attach,start,end,receipt};
}
