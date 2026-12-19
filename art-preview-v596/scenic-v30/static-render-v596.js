// Explicitly enrolled static objects only. Keep the source object's culling
// boundary for both colour and shadow passes; never split an existing draw.
import * as T from './vendor/three/build/three.module.min.js';

const EPS=2e-6,CELL=32,MAX_VERTICES=120000,PORTABLE_CELL=8,PORTABLE_MERGE_CELL=16,PORTABLE_MIN_PARTS=2,PORTABLE_MERGE_INSTANCE_MIN=8;
const defaults=new T.MeshStandardMaterial();
const materialKeys=new WeakMap();
const triangleCount=g=>(g.index?.count??g.attributes.position.count)/3;
const noMaterialHooks=m=>m.onBeforeCompile===defaults.onBeforeCompile&&m.customProgramCacheKey===defaults.customProgramCacheKey;

function materialKey(m){
 if(!m?.isMeshStandardMaterial||m.type!=='MeshStandardMaterial'||m.transparent||m.alphaTest!==0||m.opacity!==1||!noMaterialHooks(m)||Object.keys(m.userData).length||m.clippingPlanes?.length||m.wireframe)return null;
 if(Object.values(m).some(v=>v?.isTexture))return null;
 if(materialKeys.has(m))return materialKeys.get(m);
 const j=m.toJSON();
 // Diffuse colour is stored as a linear batch colour; source vertex colour is
 // copied (or filled with white) before geometries enter the shared buffer.
 for(const k of ['metadata','uuid','name','color','vertexColors'])delete j[k];
 const key=JSON.stringify(j);materialKeys.set(m,key);return key;
}

function eligible(m){
 const g=m.geometry;
 return m.isMesh&&!m.isInstancedMesh&&!m.isSkinnedMesh&&!m.isBatchedMesh&&!m.children.length&&m.visible&&m.frustumCulled&&!Array.isArray(m.material)&&!m.customDepthMaterial&&!m.customDistanceMaterial&&!m.name&&!m.userData.staticRenderSkip&&
 m.onBeforeRender===T.Object3D.prototype.onBeforeRender&&m.onAfterRender===T.Object3D.prototype.onAfterRender&&m.onBeforeShadow===T.Object3D.prototype.onBeforeShadow&&m.onAfterShadow===T.Object3D.prototype.onAfterShadow&&
 g&&Object.keys(g.morphAttributes).length===0&&g.drawRange.start===0&&g.drawRange.count>=(g.index?.count??g.attributes.position?.count??Infinity)&&
 Object.entries(g.attributes).every(([k,a])=>['position','normal','uv','color'].includes(k)&&a.array instanceof Float32Array&&!a.normalized&&!a.isInterleavedBufferAttribute)&&
 g.attributes.position?.itemSize===3&&g.attributes.normal?.itemSize===3&&(!g.attributes.uv||g.attributes.uv.itemSize===2)&&(!g.attributes.color||g.attributes.color.itemSize===3)&&
 Object.values(g.attributes).every(a=>a.count===g.attributes.position.count)&&Number.isInteger(triangleCount(g))&&(!g.index||Array.from(g.index.array).every(i=>Number.isInteger(i)&&i>=0&&i<g.attributes.position.count))&&Boolean(materialKey(m.material));
}

function state(m){return JSON.stringify([materialKey(m.material),m.castShadow,m.receiveShadow,m.layers.mask,m.renderOrder,m.userData]);}
function inherit(dst,src){dst.castShadow=src.castShadow;dst.receiveShadow=src.receiveShadow;dst.layers.mask=src.layers.mask;dst.renderOrder=src.renderOrder;dst.userData={...src.userData};return dst;}

function matrixError(a,b){return Math.max(...a.elements.map((x,i)=>Math.abs(x-b.elements[i])));}
function trs(m){
 const p=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3();m.decompose(p,q,s);
 return m.determinant()>0&&s.x>0&&s.y>0&&s.z>0&&matrixError(m,new T.Matrix4().compose(p,q,s))<1e-9;
}

// BatchedMesh normally culls in its own coordinate system. Reuse each source
// mesh's world-space sphere instead, including its original scale, so joining
// objects does not draw extra off-screen triangles or discard their shadows.
class SourceCulledBatch extends T.BatchedMesh{
 constructor(count,vertices,indices,material){
  super(count,vertices,indices,material);
  this.perObjectFrustumCulled=false;this.frustumCulled=true;
  this.sourceBounds=[];this.cullFrustum=new T.Frustum();this.cullProjection=new T.Matrix4();this.cullWorld=new T.Matrix4();this.cullMatrixWorld=new T.Matrix4();this.cullWorldValid=false;
 }
 computeBoundingSphere(){
  this.boundingSphere??=new T.Sphere();this.boundingSphere.makeEmpty();
  const sphere=new T.Sphere();
  // Use the original double-precision transforms, not the texture's Float32
  // copies. For any ancestor transform B, ||B||2 <= sqrt(3)*maxColumn(B).
  // Inflating the local union by sqrt(3) therefore contains every original
  // world-space source sphere even when nested nonuniform scales cause shear.
  for(const source of this.sourceBounds)this.boundingSphere.union(sphere.copy(source.sphere).applyMatrix4(source.matrix));
  if(!this.boundingSphere.isEmpty())this.boundingSphere.radius=Math.sqrt(3)*(this.boundingSphere.radius+EPS);
 }
 onBeforeRender(renderer,scene,camera,geometry,material,group){
  this.cullProjection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  this.cullFrustum.setFromProjectionMatrix(this.cullProjection,camera.coordinateSystem,camera.reversedDepth);
  // Main and shadow cameras share these world spheres. Only a parent/world
  // transform change requires the matrix multiplication and sphere transform.
  if(!this.cullWorldValid||!this.cullMatrixWorld.equals(this.matrixWorld)){
   for(const source of this.sourceBounds){
    this.cullWorld.multiplyMatrices(this.matrixWorld,source.matrix);
    source.worldSphere.copy(source.sphere).applyMatrix4(this.cullWorld);
   }
   this.cullMatrixWorld.copy(this.matrixWorld);this.cullWorldValid=true;
  }
  for(let id=0;id<this.sourceBounds.length;id++){
   const source=this.sourceBounds[id];
   this.setVisibleAt(id,this.cullFrustum.intersectsSphere(source.worldSphere));
  }
  super.onBeforeRender(renderer,scene,camera,geometry,material,group);
 }
}

function normalizedGeometry(g,usesColor){
 const result=new T.BufferGeometry(),n=g.attributes.position.count;
 result.setAttribute('position',g.attributes.position);result.setAttribute('normal',g.attributes.normal);
 result.setAttribute('uv',g.attributes.uv??new T.BufferAttribute(new Float32Array(n*2),2));
 result.setAttribute('color',usesColor&&g.attributes.color?g.attributes.color:new T.BufferAttribute(new Float32Array(n*3).fill(1),3));
 result.setIndex(g.index??new T.BufferAttribute(Uint32Array.from({length:n},(_,i)=>i),1));
 if(!g.boundingSphere)g.computeBoundingSphere();if(!g.boundingBox)g.computeBoundingBox();
 result.boundingBox=g.boundingBox.clone();result.boundingSphere=g.boundingSphere.clone();
 return result;
}

function buildBatch(parts,anchor){
 const first=parts[0].mesh,geometries=new Map();let vertices=0,indices=0;
 for(const p of parts){
  if(!trs(p.local))return null;
  let byColor=geometries.get(p.mesh.geometry);if(!byColor)geometries.set(p.mesh.geometry,byColor=new Map());
  const colors=Boolean(p.mesh.material.vertexColors);
  if(!byColor.has(colors)){
   const geometry=normalizedGeometry(p.mesh.geometry,colors);byColor.set(colors,{geometry,id:null});
   vertices+=geometry.attributes.position.count;indices+=geometry.index.count;
  }
 }
 if(vertices>MAX_VERTICES)return null;
 const material=first.material.clone();material.color.setRGB(1,1,1);material.vertexColors=true;
 const batch=inherit(new SourceCulledBatch(parts.length,vertices,indices,material),first);batch.position.copy(anchor);
 for(const byColor of geometries.values())for(const record of byColor.values())record.id=batch.addGeometry(record.geometry);
 const got=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3(),nm=new T.Matrix3(),readNm=new T.Matrix3(),readColor=new T.Color();
 let error=0,normalError=0,colorError=0,triangles=0;
 for(const {mesh,local} of parts){
  const source=geometries.get(mesh.geometry).get(Boolean(mesh.material.vertexColors));
  const id=batch.addInstance(source.id),matrix=local.clone();
  matrix.elements[12]-=anchor.x;matrix.elements[13]-=anchor.y;matrix.elements[14]-=anchor.z;
  batch.setMatrixAt(id,matrix);batch.getMatrixAt(id,got);
  batch.setColorAt(id,mesh.material.color);batch.getColorAt(id,readColor);
  colorError=Math.max(colorError,...['r','g','b'].map(k=>Math.abs(mesh.material.color[k]-readColor[k])));
  const {min,max}=source.geometry.boundingBox;
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
   v.set(x,y,z).applyMatrix4(local);w.set(x,y,z).applyMatrix4(got).add(anchor);error=Math.max(error,v.distanceTo(w));
  }
  nm.getNormalMatrix(matrix);readNm.getNormalMatrix(got);
  const normals=source.geometry.attributes.normal;
  for(let i=0;i<normals.count;i++){
   v.fromBufferAttribute(normals,i).applyNormalMatrix(nm);w.fromBufferAttribute(normals,i).applyNormalMatrix(readNm);normalError=Math.max(normalError,v.distanceTo(w));
  }
  batch.sourceBounds.push({matrix,sphere:source.geometry.boundingSphere.clone(),worldSphere:new T.Sphere()});
  triangles+=triangleCount(mesh.geometry);
 }
 if(!Number.isFinite(error+normalError+colorError)||error>EPS||normalError>EPS||colorError>EPS){batch.dispose();material.dispose();return null;}
 batch.computeBoundingSphere();
 return {mesh:batch,error,normalError,colorError,triangles,uniqueGeometries:[...geometries.values()].reduce((n,m)=>n+m.size,0)};
}

// Optional portable fallback for browsers without WEBGL_multi_draw: one
// InstancedMesh per small spatial cell, render state and byte-identical source
// geometry. Original matrices, linear diffuse colours, vertex colours, shadow
// flags and materials are retained; no geometry, LOD or culling-shape edits.
const geometryKeys=new WeakMap();
function hashArray(h,arr){
 const u=new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength);
 for(let i=0;i<u.length;i++){h^=u[i];h=Math.imul(h,16777619);}
 return h>>>0;
}
function portableGeometryKey(mesh){
 const g=mesh.geometry;
 // Geometry groups are ignored for single-material meshes.
 let key=geometryKeys.get(g);
 if(key===undefined){
  const names=Object.keys(g.attributes).sort();let h=2166136261;
  for(const k of names)h=hashArray(h,g.attributes[k].array);
  if(g.index)h=hashArray(h,g.index.array);
  key=[names.join('+'),g.attributes.position.count,g.index?.count??'-',g.index?.array.constructor.name??'-',h.toString(36)].join(':');
  geometryKeys.set(g,key);
 }
 return key+'|vc'+Number(Boolean(mesh.material.vertexColors));
}
function sameGeometry(a,b){
 if(a===b)return true;
 const same=(x,y)=>x.constructor===y.constructor&&x.length===y.length&&x.every((v,i)=>Object.is(v,y[i]));
 const keys=Object.keys(a.attributes);
 return keys.length===Object.keys(b.attributes).length&&Boolean(a.index)===Boolean(b.index)&&(!a.index||same(a.index.array,b.index.array))&&keys.every(k=>b.attributes[k]&&a.attributes[k].itemSize===b.attributes[k].itemSize&&same(a.attributes[k].array,b.attributes[k].array));
}
function buildPortableInstances(parts,anchor){
 const first=parts[0].mesh;
 if(parts.length<PORTABLE_MIN_PARTS||parts.some(p=>Boolean(p.mesh.material.vertexColors)!==Boolean(first.material.vertexColors)||!sameGeometry(first.geometry,p.mesh.geometry)))return null;
 const material=first.material.clone();material.color.setRGB(1,1,1);
 const batch=inherit(new T.InstancedMesh(first.geometry,material,parts.length),first);
 batch.position.copy(anchor);
 const decoded=new T.Matrix4(),readColor=new T.Color(),v=new T.Vector3(),w=new T.Vector3(),n=new T.Vector3(),rn=new T.Vector3(),a=new T.Matrix3(),b=new T.Matrix3();
 if(!first.geometry.boundingBox)first.geometry.computeBoundingBox();
 const {min,max}=first.geometry.boundingBox,normals=first.geometry.attributes.normal;
 let error=0,normalError=0,colorError=0;
 for(const [i,{mesh,local}] of parts.entries()){
  const matrix=local.clone();matrix.elements[12]-=anchor.x;matrix.elements[13]-=anchor.y;matrix.elements[14]-=anchor.z;
  batch.setMatrixAt(i,matrix);batch.setColorAt(i,mesh.material.color);batch.getMatrixAt(i,decoded);batch.getColorAt(i,readColor);
  colorError=Math.max(colorError,Math.abs(mesh.material.color.r-readColor.r),Math.abs(mesh.material.color.g-readColor.g),Math.abs(mesh.material.color.b-readColor.b));
  for(const x of [min.x,max.x])for(const y of [min.y,max.y])for(const z of [min.z,max.z]){
   v.set(x,y,z).applyMatrix4(local);w.set(x,y,z).applyMatrix4(decoded).add(anchor);error=Math.max(error,v.distanceTo(w));
  }
  a.getNormalMatrix(matrix);b.getNormalMatrix(decoded);
  for(let j=0;j<normals.count;j++){
   n.fromBufferAttribute(normals,j);rn.copy(n).applyNormalMatrix(b);normalError=Math.max(normalError,n.applyNormalMatrix(a).distanceTo(rn));
  }
 }
 if(!Number.isFinite(error+normalError+colorError)||Math.max(error,normalError,colorError)>EPS){batch.dispose();material.dispose();return null;}
 batch.instanceMatrix.needsUpdate=true;batch.instanceColor.needsUpdate=true;batch.computeBoundingSphere();
 return {mesh:batch,error,normalError,colorError,triangles:parts.length*triangleCount(first.geometry),uniqueGeometries:1};
}
// Second opt-in level: the parts that remain single in a cell (unique shapes)
// are baked into one mesh per cell and render state. Positions and normals are
// transformed in double precision and checked after Float32 storage; vertex
// colour becomes source vertex colour x linear diffuse colour. Triangles,
// winding and material settings are unchanged. Culling becomes per cell.
function buildPortableMerge(parts,anchor){
 if(parts.length<2)return null;
 let vertices=0,indices=0;
 for(const {mesh} of parts){const g=mesh.geometry;vertices+=g.attributes.position.count;indices+=g.index?.count??g.attributes.position.count;}
 if(vertices>MAX_VERTICES)return null;
 const position=new Float32Array(vertices*3),normal=new Float32Array(vertices*3),uv=new Float32Array(vertices*2),color=new Float32Array(vertices*3),index=new Uint32Array(indices);
 const v=new T.Vector3(),nm=new T.Matrix3(),c=new T.Color();
 let vo=0,io=0,error=0,normalError=0,colorError=0,triangles=0;
 for(const {mesh,local} of parts){
  const g=mesh.geometry,P=g.attributes.position,N=g.attributes.normal,U=g.attributes.uv,C=mesh.material.vertexColors?g.attributes.color:null,n=P.count;
  const matrix=local.clone();matrix.elements[12]-=anchor.x;matrix.elements[13]-=anchor.y;matrix.elements[14]-=anchor.z;
  nm.getNormalMatrix(matrix);const diffuse=mesh.material.color;
  for(let i=0;i<n;i++){
   const o=(vo+i)*3;
   v.fromBufferAttribute(P,i).applyMatrix4(matrix);position[o]=v.x;position[o+1]=v.y;position[o+2]=v.z;
   error=Math.max(error,Math.abs(position[o]-v.x),Math.abs(position[o+1]-v.y),Math.abs(position[o+2]-v.z));
   v.fromBufferAttribute(N,i).applyNormalMatrix(nm);normal[o]=v.x;normal[o+1]=v.y;normal[o+2]=v.z;
   normalError=Math.max(normalError,Math.abs(normal[o]-v.x),Math.abs(normal[o+1]-v.y),Math.abs(normal[o+2]-v.z));
   if(U){uv[(vo+i)*2]=U.getX(i);uv[(vo+i)*2+1]=U.getY(i);}
   if(C)c.setRGB(C.getX(i),C.getY(i),C.getZ(i));else c.setRGB(1,1,1);
   const r=c.r*diffuse.r,gg=c.g*diffuse.g,b=c.b*diffuse.b;color[o]=r;color[o+1]=gg;color[o+2]=b;
   colorError=Math.max(colorError,Math.abs(color[o]-r),Math.abs(color[o+1]-gg),Math.abs(color[o+2]-b));
  }
  if(g.index)for(let i=0;i<g.index.count;i++)index[io+i]=g.index.getX(i)+vo;
  else for(let i=0;i<n;i++)index[io+i]=vo+i;
  io+=g.index?.count??n;vo+=n;triangles+=triangleCount(g);
 }
 if(!Number.isFinite(error+normalError+colorError)||Math.max(error,normalError,colorError)>EPS)return null;
 const geometry=new T.BufferGeometry();
 geometry.setAttribute('position',new T.BufferAttribute(position,3));geometry.setAttribute('normal',new T.BufferAttribute(normal,3));
 geometry.setAttribute('uv',new T.BufferAttribute(uv,2));geometry.setAttribute('color',new T.BufferAttribute(color,3));geometry.setIndex(new T.BufferAttribute(index,1));
 geometry.computeBoundingBox();geometry.computeBoundingSphere();
 const material=parts[0].mesh.material.clone();material.color.setRGB(1,1,1);material.vertexColors=true;
 const mesh=inherit(new T.Mesh(geometry,material),parts[0].mesh);mesh.position.copy(anchor);
 return {mesh,error,normalError,colorError,triangles,uniqueGeometries:0,merged:true};
}
export function createStaticRenderPlan(scene,{enabled=false,profile=false,portableFallback=false,portableMerge=false,portableCell=portableMerge?PORTABLE_MERGE_CELL:PORTABLE_CELL}={}){
 const scopes=[],labels=new WeakMap(),seen=new Set();let finished=false;
 const receipt={enabled,mode:'source-culled-color-batches-v596',cell:CELL,enrolled:0,eligible:0,batchedParts:0,mergedParts:0,instanceParts:0,removedDrawObjects:0,batches:0,colorBatches:0,batchSizeHistogram:{},unchangedTriangles:0,inputTriangles:0,outputTriangles:0,maxVertexError:0,maxNormalError:0,maxColorError:0,portableFallback,portableMerge,portableCell,portableBatches:0,portableMergedBatches:0,partitionedSets:0,partitionedInstances:0,lodSets:0,retained:0,retainedInstanced:0,uniqueGeometries:0,multiDrawSupported:null,scopes:{}};
 function addRoots(label,roots,parent=scene){
  if(finished)throw Error('static enrollment already finalized');
  scopes.push({label,roots:[...roots],parent});for(const root of roots)root.traverse(o=>labels.set(o,label));
 }
 function capture(label,fn){const before=new Set(scene.children),result=fn();addRoots(label,scene.children.filter(o=>!before.has(o)));return result;}
 function finish(){
  if(finished)return receipt;finished=true;if(!enabled)return receipt;
  // Three can emulate BatchedMesh with one draw per source when this extension
  // is absent. Keep the original objects instead of paying texture/culling
  // overhead with no draw-call reduction on those browsers. A null capability
  // is reserved for geometry-only tests; the player attaches its renderer first.
  const portable=receipt.multiDrawSupported===false&&portableFallback;
  if(receipt.multiDrawSupported===false&&!portable){receipt.enabled=false;receipt.skipReason='webgl-multi-draw-unavailable';return receipt;}
  for(const {label,roots,parent} of scopes){
   const groups=new Map();parent.updateWorldMatrix(true,false);const inv=parent.matrixWorld.clone().invert();
   const stat=receipt.scopes[label]??(receipt.scopes[label]={eligible:0,removed:0,batches:0});
   for(const root of roots){root.updateWorldMatrix(true,true);root.traverseVisible(m=>{
    if(seen.has(m)||!m.isMesh)return;seen.add(m);receipt.enrolled++;
    // One existing instance set is already one draw per pass. Splitting it
    // into visible tiles caused the previous candidate's local regressions.
    if(m.isInstancedMesh){receipt.retained++;receipt.retainedInstanced++;return;}
    if(!eligible(m)){receipt.retained++;return;}
    let p=m.parent,unsupportedOrder=false;
    while(p&&p!==parent){if(p.renderOrder!==0)unsupportedOrder=true;p=p.parent;}
    if(p!==parent||unsupportedOrder){receipt.retained++;return;}
    const local=inv.clone().multiply(m.matrixWorld),position=new T.Vector3().setFromMatrixPosition(local);
    if(!local.elements.every(Number.isFinite)||!trs(local)){receipt.retained++;return;}
    const cell=portable?portableCell:CELL,x=Math.floor(position.x/cell),z=Math.floor(position.z/cell),key=state(m)+'|'+x+','+z;
    if(!groups.has(key))groups.set(key,{parts:[],anchor:new T.Vector3((x+.5)*cell,0,(z+.5)*cell)});
    groups.get(key).parts.push({mesh:m,local,geometryKey:portable?portableGeometryKey(m):''});receipt.eligible++;stat.eligible++;
   });}
   // Returns false when the parts stay as their original objects.
   const install=(parts,anchor,build)=>{
    if(parts.length<2){receipt.retained+=parts.length;return false;}
    const data=build(parts,anchor);
    if(!data){receipt.retained+=parts.length;return false;}
    const sum=parts.reduce((n,p)=>n+triangleCount(p.mesh.geometry),0);
    if(data.triangles!==sum){data.mesh.geometry.dispose();data.mesh.material.dispose();data.mesh.dispose?.();receipt.retained+=parts.length;return false;}
    const batch=data.mesh;batch.name='static batch '+label;parent.add(batch);batch.updateWorldMatrix(true,false);labels.set(batch,label);
    for(const p of parts)p.mesh.removeFromParent();
    receipt.batchedParts+=parts.length;receipt.removedDrawObjects+=parts.length-1;receipt.batches++;receipt.colorBatches++;if(data.merged){receipt.portableMergedBatches++;receipt.mergedParts+=parts.length;}else if(portable){receipt.portableBatches++;receipt.instanceParts+=parts.length;}receipt.uniqueGeometries+=data.uniqueGeometries;
    receipt.batchSizeHistogram[parts.length]=(receipt.batchSizeHistogram[parts.length]??0)+1;
    receipt.unchangedTriangles+=sum;receipt.inputTriangles+=sum;receipt.outputTriangles+=data.triangles;
    receipt.maxVertexError=Math.max(receipt.maxVertexError,data.error);receipt.maxNormalError=Math.max(receipt.maxNormalError,data.normalError);receipt.maxColorError=Math.max(receipt.maxColorError,data.colorError);
    stat.removed+=parts.length-1;stat.batches++;return true;
   };
   // Conservative allocation limit; buildBatch also deduplicates geometries.
   const installBuckets=(parts,anchor,build)=>{
    let bucket=[],vertices=0;
    for(const p of parts){const n=p.mesh.geometry.attributes.position.count;if(bucket.length&&vertices+n>MAX_VERTICES){install(bucket,anchor,build);bucket=[];vertices=0;}bucket.push(p);vertices+=n;}
    install(bucket,anchor,build);
   };
   for(const {parts,anchor} of groups.values()){
    if(!portable){installBuckets(parts,anchor,buildBatch);continue;}
    const shapes=new Map(),singles=[];
    for(const p of parts){if(!shapes.has(p.geometryKey))shapes.set(p.geometryKey,[]);shapes.get(p.geometryKey).push(p);}
    for(const same of shapes.values()){
     if(same.length>=(portableMerge?PORTABLE_MERGE_INSTANCE_MIN:PORTABLE_MIN_PARTS)){
      // install counts failures as retained; undo that when merging retries them.
      const before=receipt.retained;
      if(!install(same,anchor,buildPortableInstances)){receipt.retained=before;singles.push(...same);}
     }else singles.push(...same);
    }
    if(portableMerge)installBuckets(singles,anchor,buildPortableMerge);else receipt.retained+=singles.length;
   }
  }
  return receipt;
 }
 function update(){} // SourceCulledBatch handles both main and shadow cameras.
 let active=false,mainCamera=null,main={},other={};
 function attach(renderer){
  receipt.multiDrawSupported=Boolean(renderer.extensions?.has?.('WEBGL_multi_draw'));
  if(!profile)return;const original=renderer.renderBufferDirect;
  renderer.renderBufferDirect=function(camera,sc,geometry,material,object,group){
   if(!active)return original.call(this,camera,sc,geometry,material,object,group);
   const before=this.info.render.calls,tri=this.info.render.triangles,result=original.call(this,camera,sc,geometry,material,object,group);
   let label=labels.get(object),p=object;while(!label&&p){label=labels.get(p)||p.name;p=p.parent;}
   const table=camera===mainCamera?main:other,key=label||object.type;
   const row=table[key]??(table[key]={calls:0,triangles:0});row.calls+=Math.max(0,this.info.render.calls-before);row.triangles+=Math.max(0,this.info.render.triangles-tri);return result;
  };
 }
 function start(camera){if(!profile)return;main={};other={};mainCamera=camera;active=true;}
 function end(){active=false;return {main,other};}
 return {capture,addRoots,finish,update,attach,start,end,receipt};
}
