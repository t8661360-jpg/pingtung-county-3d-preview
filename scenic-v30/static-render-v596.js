// Explicitly enrolled static objects only. Keep the source object's culling
// boundary for both colour and shadow passes; never split an existing draw.
import * as T from './vendor/three/build/three.module.min.js';

const EPS=2e-6,CELL=32,MAX_VERTICES=120000;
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

function geometryBytes(g){return Object.values(g.attributes).reduce((n,a)=>n+a.array.byteLength,0)+(g.index?.array.byteLength??0);}

function identityBatchShader(material){
 const before=material.onBeforeCompile,key=material.customProgramCacheKey();
 material.onBeforeCompile=function(shader,renderer){
  before.call(this,shader,renderer);
  const include='#include <batching_vertex>';
  if(shader.vertexShader.split(include).length!==2)throw Error('prebaked static shader requires one batching_vertex include');
  shader.vertexShader=shader.vertexShader.replace(include,'#ifdef USE_BATCHING\n mat4 batchingMatrix = mat4( 1.0 );\n#endif');
 };
 material.customProgramCacheKey=()=>key+'-v596-static-prebake-identity';
 return material;
}

// The packed buffers already belong to this batch. Transform only their unique
// ranges in place: no expanded vertex/index allocation or source mutation.
// Original geometry records remain available for a complete precision fallback.
function bakeUniqueRanges(batch,records){
 const beforeBytes=geometryBytes(batch.geometry),p=batch.geometry.attributes.position,n=batch.geometry.attributes.normal,c=batch.geometry.attributes.color;
 const v=new T.Vector3(),read=new T.Vector3(),normalMatrix=new T.Matrix3();
 let error=0,normalError=0,colorError=0;
 for(const {mesh,source,matrix,decoded} of records){
  const g=source.geometry,range=batch.getGeometryRangeAt(source.id),start=range.vertexStart,count=g.attributes.position.count,rgb=[mesh.material.color.r,mesh.material.color.g,mesh.material.color.b];
  normalMatrix.getNormalMatrix(matrix);
  for(let i=0;i<count;i++){
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(matrix);p.setXYZ(start+i,v.x,v.y,v.z);
   read.fromBufferAttribute(p,start+i);error=Math.max(error,v.distanceTo(read));
   v.fromBufferAttribute(g.attributes.normal,i).applyNormalMatrix(normalMatrix);n.setXYZ(start+i,v.x,v.y,v.z);
   read.fromBufferAttribute(n,start+i).normalize();normalError=Math.max(normalError,v.distanceTo(read));
   for(let k=0;k<3;k++){
    const value=g.attributes.color.getComponent(i,k)*rgb[k];
    c.setComponent(start+i,k,value);colorError=Math.max(colorError,Math.abs(value-c.getComponent(start+i,k)));
   }
  }
  const baked=new T.BufferGeometry();
  for(const [key,a] of Object.entries(batch.geometry.attributes))baked.setAttribute(key,new T.BufferAttribute(a.array.subarray(start*a.itemSize,(start+count)*a.itemSize),a.itemSize));
  baked.setIndex(g.index);baked.boundingBox=new T.Box3().setFromBufferAttribute(baked.attributes.position);
  // Keep the old Float32-matrix sorting centre exactly. Pad only its radius to
  // contain every stored vertex; source culling still uses the original bounds.
  baked.boundingSphere=g.boundingSphere.clone().applyMatrix4(decoded);
  let radius=baked.boundingSphere.radius;
  for(let i=0;i<count;i++)radius=Math.max(radius,read.fromBufferAttribute(p,start+i).distanceTo(baked.boundingSphere.center));
  baked.boundingSphere.radius=radius+EPS;batch.setGeometryAt(source.id,baked);baked.dispose();
 }
 const afterBytes=geometryBytes(batch.geometry);
 const reason=!Number.isFinite(error+normalError+colorError)?'non-finite-bake':error>EPS||normalError>EPS||colorError>EPS?'precision':afterBytes>beforeBytes?'buffer-byte-increase':null;
 if(reason)for(const {source} of records)batch.setGeometryAt(source.id,source.geometry);
 return {baked:reason===null,reason,error,normalError,colorError,beforeBytes,afterBytes:geometryBytes(batch.geometry)};
}

function buildBatch(parts,anchor,{prebake=false,pointLights=0}={}){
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
 const got=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3(),nm=new T.Matrix3(),readNm=new T.Matrix3(),readColor=new T.Color(),records=[];
 let error=0,normalError=0,colorError=0,triangles=0;
 for(const {mesh,local} of parts){
  const source=geometries.get(mesh.geometry).get(Boolean(mesh.material.vertexColors));
  const id=batch.addInstance(source.id),matrix=local.clone();
  matrix.elements[12]-=anchor.x;matrix.elements[13]-=anchor.y;matrix.elements[14]-=anchor.z;
  batch.setMatrixAt(id,matrix);batch.getMatrixAt(id,got);
  colorError=Math.max(colorError,...['r','g','b'].map(k=>Math.abs(mesh.material.color[k]-Math.fround(mesh.material.color[k]))));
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
  records.push({mesh,source,id,matrix,decoded:got.clone()});
  triangles+=triangleCount(mesh.geometry);
 }
 if(!Number.isFinite(error+normalError+colorError)||error>EPS||normalError>EPS||colorError>EPS){batch.dispose();material.dispose();return null;}
 const beforeBytes=geometryBytes(batch.geometry);
 let bake={baked:false,reason:prebake?(pointLights?'point-light-not-supported':new Set(parts.map(p=>p.mesh.geometry)).size!==parts.length?'geometry-reuse':null):'disabled',error:0,normalError:0,colorError:0,beforeBytes,afterBytes:beforeBytes};
 if(prebake&&!bake.reason)bake=bakeUniqueRanges(batch,records);
 if(bake.baked){
  const identity=new T.Matrix4();for(const {id} of records)batch.setMatrixAt(id,identity);
  identityBatchShader(material);
  // The county currently has directional shadows. The existing coastal pass
  // chains this hook on both materials, preserving the same display datum.
  if(batch.castShadow)batch.customDepthMaterial=identityBatchShader(new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:material.side}));
  error=bake.error;normalError=bake.normalError;colorError=bake.colorError;
 }else{
  for(const {id,mesh} of records){batch.setColorAt(id,mesh.material.color);batch.getColorAt(id,readColor);colorError=Math.max(colorError,...['r','g','b'].map(k=>Math.abs(mesh.material.color[k]-readColor[k])));}
 }
 batch.staticPrebake=bake.baked;
 batch.computeBoundingSphere();
 return {mesh:batch,error,normalError,colorError,triangles,bake,bufferBytes:geometryBytes(batch.geometry),uniqueGeometries:[...geometries.values()].reduce((n,m)=>n+m.size,0)};
}

export function createStaticRenderPlan(scene,{enabled=false,profile=false,prebake=false}={}){
 const scopes=[],labels=new WeakMap(),seen=new Set();let finished=false;
 const receipt={enabled,mode:'source-culled-color-batches-v596',cell:CELL,enrolled:0,eligible:0,batchedParts:0,mergedParts:0,instanceParts:0,removedDrawObjects:0,batches:0,colorBatches:0,batchSizeHistogram:{},geometryBufferBytes:0,prebake:{requested:prebake,shadowSupport:'directional-depth-only; any existing point light retains textured batching',pointLights:0,evaluatedBatches:0,bakedBatches:0,bakedParts:0,bufferBytesBefore:0,bufferBytesAfter:0,bakedBatchSizeHistogram:{},fallbackReasons:{},maxRejectedVertexError:0,maxRejectedNormalError:0,maxRejectedColorError:0},unchangedTriangles:0,inputTriangles:0,outputTriangles:0,maxVertexError:0,maxNormalError:0,maxColorError:0,partitionedSets:0,partitionedInstances:0,lodSets:0,retained:0,retainedInstanced:0,uniqueGeometries:0,multiDrawSupported:null,scopes:{}};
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
  if(receipt.multiDrawSupported===false){receipt.enabled=false;receipt.skipReason='webgl-multi-draw-unavailable';return receipt;}
  let pointLights=0;if(prebake)scene.traverse(o=>{if(o.isPointLight)pointLights++;});receipt.prebake.pointLights=pointLights;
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
    const x=Math.floor(position.x/CELL),z=Math.floor(position.z/CELL),key=state(m)+'|'+x+','+z;
    if(!groups.has(key))groups.set(key,{parts:[],anchor:new T.Vector3((x+.5)*CELL,0,(z+.5)*CELL)});
    groups.get(key).parts.push({mesh:m,local});receipt.eligible++;stat.eligible++;
   });}
   const install=(parts,anchor)=>{
    if(parts.length<2){receipt.retained+=parts.length;return;}
    const data=buildBatch(parts,anchor,{prebake,pointLights});
    if(!data){receipt.retained+=parts.length;return;}
    const sum=parts.reduce((n,p)=>n+triangleCount(p.mesh.geometry),0);
    if(data.triangles!==sum){data.mesh.dispose();data.mesh.material.dispose();data.mesh.customDepthMaterial?.dispose();receipt.retained+=parts.length;return;}
    const batch=data.mesh;batch.name='static batch '+label;parent.add(batch);batch.updateWorldMatrix(true,false);labels.set(batch,label);
    for(const p of parts)p.mesh.removeFromParent();
    receipt.batchedParts+=parts.length;receipt.removedDrawObjects+=parts.length-1;receipt.batches++;receipt.colorBatches+=Number(batch._colorsTexture!==null);receipt.uniqueGeometries+=data.uniqueGeometries;receipt.geometryBufferBytes+=data.bufferBytes;
    receipt.batchSizeHistogram[parts.length]=(receipt.batchSizeHistogram[parts.length]??0)+1;
    if(prebake){
     const p=receipt.prebake,b=data.bake;p.evaluatedBatches++;p.bufferBytesBefore+=b.beforeBytes;p.bufferBytesAfter+=b.afterBytes;
     if(b.baked){p.bakedBatches++;p.bakedParts+=parts.length;p.bakedBatchSizeHistogram[parts.length]=(p.bakedBatchSizeHistogram[parts.length]??0)+1;}
     else{p.fallbackReasons[b.reason]=(p.fallbackReasons[b.reason]??0)+1;p.maxRejectedVertexError=Math.max(p.maxRejectedVertexError,b.error);p.maxRejectedNormalError=Math.max(p.maxRejectedNormalError,b.normalError);p.maxRejectedColorError=Math.max(p.maxRejectedColorError,b.colorError);}
    }
    receipt.unchangedTriangles+=sum;receipt.inputTriangles+=sum;receipt.outputTriangles+=data.triangles;
    receipt.maxVertexError=Math.max(receipt.maxVertexError,data.error);receipt.maxNormalError=Math.max(receipt.maxNormalError,data.normalError);receipt.maxColorError=Math.max(receipt.maxColorError,data.colorError);
    stat.removed+=parts.length-1;stat.batches++;
   };
   for(const {parts,anchor} of groups.values()){
    let bucket=[],vertices=0;
    // Conservative allocation limit; buildBatch also deduplicates geometries.
    for(const p of parts){const n=p.mesh.geometry.attributes.position.count;if(vertices+n>MAX_VERTICES){install(bucket,anchor);bucket=[];vertices=0;}bucket.push(p);vertices+=n;}
    install(bucket,anchor);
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
