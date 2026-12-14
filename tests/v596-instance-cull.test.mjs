import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticInstanceCullPlan} from '../scenic-v30/instance-cull-v596.js';

const bits=a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length).slice();
const bytes=a=>Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength);
function camera(x=0,width=3){const c=new T.OrthographicCamera(-width,width,3,-3,.1,100);c.position.set(x,1,15);c.lookAt(x,1,0);c.updateMatrixWorld(true);return c;}
function fixture(positions=[[-20,1,0],[0,1,0],[20,1,0]],{enabled=true,diagnostics=true,colors=true,geometry=new T.BoxGeometry(1,1,1)}={}){
 const scene=new T.Scene(),parent=new T.Group();parent.userData.venueId='source-parent';scene.add(parent);
 const material=new T.MeshStandardMaterial({color:'#bfd3a8'}),mesh=new T.InstancedMesh(geometry,material,positions.length),matrix=new T.Matrix4();mesh.name='explicit WorldCover fixture';mesh.receiveShadow=true;parent.add(mesh);
 for(let i=0;i<positions.length;i++){mesh.setMatrixAt(i,matrix.makeTranslation(...positions[i]));if(colors)mesh.setColorAt(i,new T.Color().setRGB(i*.17,-0,.37+i*.11));}
 mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
 const plan=createStaticInstanceCullPlan(scene,{enabled,diagnostics});plan.addRoots('landcover-scenery',[parent]);
 return {scene,parent,mesh,material,geometry,plan};
}

// A lifecycle fixture, not a GPU benchmark: model the actual r180 ordering of
// scene hooks, projectObject/WebGLObjects.update's frame cache, frame++, shadow,
// then main draw. Attribute uploads have their own identity/version cache.
function lifecycleRenderer(){
 const objectFrame=new WeakMap(),gpu=new WeakMap();
 const r={info:{render:{frame:0}},shadowMap:{enabled:true,type:T.PCFSoftShadowMap},draws:[],uploads:[],beforeMain:null,afterPrepared:null};
 const upload=a=>{if(!a)return;const old=gpu.get(a);if(!old||old.version!==a.version){gpu.set(a,{version:a.version,words:bits(a)});r.uploads.push(a);}};
 const update=m=>{if(objectFrame.get(m)!==r.info.render.frame){upload(m.instanceMatrix);upload(m.instanceColor);objectFrame.set(m,r.info.render.frame);}};
 const draw=(m,c,pass)=>{
  if(m.count===0)return;
  const matrices=gpu.get(m.instanceMatrix),colors=m.instanceColor?gpu.get(m.instanceColor):null;
  assert.ok(matrices,'draw matrix attribute was uploaded before use');if(m.instanceColor)assert.ok(colors,'draw color attribute was uploaded before use');
  r.draws.push({mesh:m,camera:c,pass,count:m.count,matrix:m.instanceMatrix,color:m.instanceColor,matrices:matrices.words.slice(0,m.count*16),colors:colors?.words.slice(0,m.count*3)??null});
 };
 r.render=function(scene,c){
  scene.updateMatrixWorld();if(!c.parent)c.updateMatrixWorld();scene.onBeforeRender(this,scene,c,null);this.afterPrepared?.(scene,c);
  const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(c.projectionMatrix,c.matrixWorldInverse),c.coordinateSystem,c.reversedDepth),list=[];
  scene.traverseVisible(m=>{if(m.isInstancedMesh&&m.layers.test(c.layers)&&m.material.visible&&(!m.frustumCulled||frustum.intersectsObject(m))){update(m);list.push(m);}});
  this.info.render.frame++;
  if(this.shadowCamera){scene.traverseVisible(m=>{if(m.isInstancedMesh&&(m.castShadow||m.receiveShadow&&this.shadowMap.type===T.VSMShadowMap)){update(m);draw(m,this.shadowCamera,'shadow');}});}
  this.beforeMain?.(scene,c);for(const m of list)draw(m,c,'main');scene.onAfterRender(this,scene,c);
 };
 return r;
}
function assertSource(f,matrix,color,matrixBits,colorBits){
 assert.strictEqual(f.mesh.instanceMatrix,matrix);assert.strictEqual(f.mesh.instanceColor,color);assert.equal(f.mesh.count,matrix.count);
 assert.deepEqual(bits(matrix),matrixBits);if(color)assert.deepEqual(bits(color),colorBits);
 assert.strictEqual(f.mesh.geometry,f.geometry);assert.strictEqual(f.mesh.material,f.material);assert.strictEqual(f.mesh.parent,f.parent);
}
function assertDrawIds(draw,sourceMatrix,sourceColor,ids){
 assert.equal(draw.count,ids.length);const matrices=bits(sourceMatrix),colors=sourceColor?bits(sourceColor):null;
 for(let i=0;i<ids.length;i++){
  assert.deepEqual(draw.matrices.subarray(i*16,(i+1)*16),matrices.subarray(ids[i]*16,(ids[i]+1)*16));
  if(colors)assert.deepEqual(draw.colors.subarray(i*3,(i+1)*3),colors.subarray(ids[i]*3,(ids[i]+1)*3));
 }
}

test('a compact draw preserves source Float32 words, matrix/color pairing, geometry, material and parent',async()=>{
 const f=fixture([[-20,1,0],[.4,1,0],[20,1,0],[-.4,1,0]]),r=lifecycleRenderer(),c=camera();
 const matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor,matrixBits=bits(matrix),colorBits=bits(color),positions=Buffer.from(bytes(f.geometry.attributes.position));
 const shader=f.material.onBeforeCompile,geometryIndex=f.geometry.index;f.plan.attach(r);r.render(f.scene,c);
 assert.equal(r.draws.length,1);assertDrawIds(r.draws[0],matrix,color,[1,3]);assertSource(f,matrix,color,matrixBits,colorBits);
 assert.deepEqual(bytes(f.geometry.attributes.position),positions);assert.strictEqual(f.geometry.index,geometryIndex);assert.strictEqual(f.material.onBeforeCompile,shader);
 const audit=await f.plan.audit();assert.equal(audit.sources[0].hashesUnchanged,true);assert.equal(audit.sources[0].restored,true);assert.equal(audit.sources[0].excludedVertexAudit.violations,0);assert.deepEqual(audit.frame.sets[0].keptIds,[1,3]);
 assert.ok(Number.isFinite(audit.frame.diagnosticCpuMs.prepare));assert.ok(Number.isFinite(audit.frame.diagnosticCpuMs.restore));
 assert.equal(audit.receipt.newDrawObjects,0);assert.equal(audit.receipt.lod,false);assert.equal(audit.receipt.compactBufferBytes,matrix.array.byteLength+color.array.byteLength);
 assert.equal(audit.sources[0].selectedAttributeAudit.mismatches,0);assert.equal(audit.sources[0].selectedAttributeAudit.matrixWords,32);assert.equal(audit.sources[0].selectedAttributeAudit.colorWords,6);
 // Fault injection proves the live prefix check is independent of the still-
 // intact source hash. This is CPU attribute verification, not a GPU readback.
 const drawWords=new Uint32Array(r.draws[0].matrix.array.buffer);drawWords[12]^=1;
 const corrupt=await f.plan.audit();assert.equal(corrupt.sources[0].hashesUnchanged,true);assert.equal(corrupt.sources[0].selectedAttributeAudit.matrixMismatches,1);assert.equal(corrupt.sources[0].selectedAttributeAudit.prefixMatchesSourceIds,false);drawWords[12]^=1;
});

test('empty and fully visible subsets keep the original full bound and all original picking IDs',async()=>{
 const f=fixture(),r=lifecycleRenderer(),matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor,sphere=f.mesh.boundingSphere.clone();f.plan.attach(r);
 r.render(f.scene,camera());assert.equal(r.draws.at(-1).count,1);assert.ok(f.mesh.boundingSphere.equals(sphere));
 const ray=new T.Raycaster(new T.Vector3(20,1,5),new T.Vector3(0,0,-1)),hits=ray.intersectObject(f.parent,true);
 assert.ok(hits.length>0);assert.ok(hits.every(h=>h.instanceId===2&&h.object===f.mesh));
 r.draws.length=0;r.render(f.scene,camera(9,1));assert.equal(r.draws.length,0);assert.equal(f.plan.receipt.lastFrame.sets[0].selectedCount,0);assert.equal(f.mesh.count,3);
 r.render(f.scene,camera(0,25));assert.equal(r.draws.length,1);assert.equal(r.draws[0].count,3);assert.strictEqual(r.draws[0].matrix,matrix);assert.strictEqual(r.draws[0].color,color);assert.ok(f.mesh.boundingSphere.equals(sphere));
 assert.equal((await f.plan.audit()).frame.restored,true);
 const empty=fixture([]),er=lifecycleRenderer();empty.plan.attach(er);er.render(empty.scene,camera());assert.equal(empty.mesh.count,0);assert.equal(er.draws.length,0);
});

test('camera changes recull while unchanged views and unchanged masks reuse packed buffers',()=>{
 const f=fixture(),r=lifecycleRenderer(),c=camera(),matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor;f.plan.attach(r);
 r.render(f.scene,c);const first=r.draws.at(-1),uploads=r.uploads.length,version=first.matrix.version;
 r.render(f.scene,c);assert.equal(r.uploads.length,uploads);assert.equal(first.matrix.version,version);assert.equal(f.plan.receipt.selectionCacheHits,1);
 c.position.x=.1;c.lookAt(.1,1,0);r.render(f.scene,c);assert.equal(first.matrix.version,version);assert.equal(r.uploads.length,uploads);
 c.position.x=20;c.lookAt(20,1,0);r.render(f.scene,c);assertDrawIds(r.draws.at(-1),matrix,color,[2]);assert.ok(first.matrix.version>version);
 const perspective=new T.PerspectiveCamera(20,1,.1,100);perspective.position.set(-20,1,15);perspective.lookAt(-20,1,0);r.render(f.scene,perspective);assertDrawIds(r.draws.at(-1),matrix,color,[0]);
});

test('affine bounds remain conservative under nonuniform scales, ancestor shear and negative-Y display compression',async()=>{
 const f=fixture([[-25,-7,0],[0,-7,0],[25,-7,0]]),r=lifecycleRenderer(),ancestor=new T.Group();f.scene.remove(f.parent);ancestor.add(f.parent);f.scene.add(ancestor);
 ancestor.scale.set(3,.7,1.2);ancestor.rotation.z=.4;f.parent.matrixAutoUpdate=false;f.parent.matrix.set(1,.7,.25,0, .2,1,.3,0, .4,.1,1,0, 0,0,0,1);
 f.plan.attach(r);
 for(const turn of [0,.35,-.4]){
  ancestor.rotation.y=turn;
  for(const x of [-70,0,70]){
   const c=camera(x,8);c.position.y=-1;c.lookAt(x,-1,0);r.render(f.scene,c);const audit=await f.plan.audit(),set=audit.frame.sets[0];
   const ids=[...set.keptIds,...set.excluded.map(x=>x.id)].sort((a,b)=>a-b);assert.deepEqual(ids,[0,1,2]);
   for(const excluded of set.excluded)assert.ok(excluded.maxSupport < -excluded.margin);
   assert.equal(audit.sources[0].excludedVertexAudit?.violations??0,0);assert.equal(audit.sources[0].restored,true);
  }
 }
 // This point is visible only after the existing negative-Y display compression.
 const low=fixture([[0,-10,0],[30,-10,0]]),lr=lifecycleRenderer();low.plan.attach(lr);const c=camera(0,2);c.position.y=-1.2;c.lookAt(0,-1.2,0);lr.render(low.scene,c);
 assert.deepEqual((await low.plan.audit()).frame.sets[0].keptIds,[0]);
 const edge=fixture([[3.500001,1,0],[3.51,1,0]]),er=lifecycleRenderer();edge.plan.attach(er);er.render(edge.scene,camera());
 assert.deepEqual((await edge.plan.audit()).frame.sets[0].keptIds,[0],'the Float32 margin keeps the near-plane-boundary case conservative');
});

test('an object hidden by its parent or layers is described as ineligible, never as an actual submission',async()=>{
 const f=fixture(),r=lifecycleRenderer();f.plan.attach(r);f.parent.visible=false;r.render(f.scene,camera());
 let a=await f.plan.audit();assert.equal(a.frame.sets[0].renderEligible,false);assert.equal(a.frame.sets[0].selectedCount,0);assert.equal(a.frame.sets[0].drawCount,3);assert.equal(a.frame.sets[0].reason,'not-in-render-list');assert.equal(r.draws.length,0);
 f.parent.visible=true;f.mesh.layers.set(2);r.render(f.scene,camera());a=await f.plan.audit();assert.equal(a.frame.sets[0].renderEligible,false);assert.equal(a.sources[0].restored,true);
});

test('shadow casters and unsupported initial objects remain untouched; VSM and array cameras use original instances',async()=>{
 const f=fixture(),caster=f.mesh.clone();caster.name='shadow source';caster.castShadow=true;f.parent.add(caster);f.plan.addRoots('unaccepted',[caster]);assert.equal(f.plan.receipt.retainedReasons['casts-shadow'],1);
 const hooked=f.mesh.clone();hooked.onBeforeRender=()=>{};f.parent.add(hooked);f.plan.addRoots('unaccepted',[hooked]);assert.equal(f.plan.receipt.retainedReasons['object-render-hook'],1);
 const r=lifecycleRenderer();r.shadowCamera=camera(20);f.plan.attach(r);r.render(f.scene,camera());assert.equal(r.draws.filter(d=>d.pass==='shadow').length,1);assert.equal(r.draws.find(d=>d.mesh===caster&&d.pass==='shadow').count,3);
 r.shadowMap.type=T.VSMShadowMap;r.render(f.scene,camera());assert.equal(f.plan.receipt.lastFrame.fallback,'vsm-shadow-pass');assert.equal(r.draws.at(-1).count,3);
 r.shadowMap.type=T.PCFSoftShadowMap;const array=new T.ArrayCamera([camera()]);r.render(f.scene,array);assert.equal(f.plan.receipt.lastFrame.fallback,'unsupported-camera');assert.equal((await f.plan.audit()).sources[0].restored,true);
 const webgpu=camera();webgpu.coordinateSystem=T.WebGPUCoordinateSystem;webgpu.updateProjectionMatrix();r.render(f.scene,webgpu);assert.equal(f.plan.receipt.lastFrame.fallback,'unsupported-camera');
 f.mesh.castShadow=true;r.render(f.scene,camera());assert.equal(f.plan.receipt.lastFrame.sets[0].reason,'casts-shadow');assert.equal(r.draws.filter(d=>d.mesh===f.mesh&&d.pass==='shadow').at(-1).count,3);
});

test('changed source matrices or counts fall back without overwriting the caller data',async()=>{
 const f=fixture(),r=lifecycleRenderer();f.plan.attach(r);r.render(f.scene,camera());
 const changed=f.mesh.instanceMatrix;f.mesh.setMatrixAt(0,new T.Matrix4().makeTranslation(1,1,0));changed.needsUpdate=true;const expected=bits(changed);f.mesh.count=2;r.render(f.scene,camera());
 assert.strictEqual(f.mesh.instanceMatrix,changed);assert.equal(f.mesh.count,2);assert.deepEqual(bits(changed),expected);assert.equal(f.plan.receipt.lastFrame.sets[0].reason,'source-changed');
 const audit=await f.plan.audit();assert.equal(audit.sources[0].hashesUnchanged,false);assert.equal(audit.sources[0].restored,false);
});

test('extra instanced geometry colours including interleaved alpha retain all original instance indices',()=>{
 for(const interleaved of [false,true]){
  const geometry=new T.BoxGeometry(),values=new Float32Array([1,1,1,0, 1,1,1,1, 1,1,1,0]);
  const attribute=interleaved?new T.InterleavedBufferAttribute(new T.InstancedInterleavedBuffer(values,4,1),4,0):new T.InstancedBufferAttribute(values,4);
  geometry.setAttribute('color',attribute);const f=fixture(undefined,{geometry}),r=lifecycleRenderer(),matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor;
  f.material.vertexColors=true;f.material.alphaTest=.5;
  assert.equal(f.plan.receipt.sets,0);assert.equal(f.plan.receipt.retainedReasons['instanced-geometry-attribute'],1);
  f.plan.attach(r);r.render(f.scene,camera());
  assert.equal(r.draws[0].count,3);assert.strictEqual(r.draws[0].matrix,matrix);assert.strictEqual(r.draws[0].color,color);assert.strictEqual(f.mesh.geometry.attributes.color,attribute);
  assert.equal(attribute.getW(1),1);assert.equal(attribute.getW(0),0);assert.equal(f.mesh.count,3);
 }
});

test('render exceptions restore source attributes before control returns to application code',()=>{
 const f=fixture(),r=lifecycleRenderer(),matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor,mb=bits(matrix),cb=bits(color);f.plan.attach(r);
 r.beforeMain=()=>{throw Error('simulated draw failure');};assert.throws(()=>r.render(f.scene,camera()),/simulated draw failure/);assertSource(f,matrix,color,mb,cb);
 r.beforeMain=null;r.render(f.scene,camera());assert.equal(r.draws.at(-1).count,1);assertSource(f,matrix,color,mb,cb);
});

test('nested main-pass renders upload original buffers on the new frame and resume the intact outer compact buffers',()=>{
 const f=fixture(),r=lifecycleRenderer(),outer=camera(),inner=camera(20),matrix=f.mesh.instanceMatrix,color=f.mesh.instanceColor,mb=bits(matrix),cb=bits(color);f.plan.attach(r);let nested=false;
 r.beforeMain=(scene,c)=>{if(c===outer&&!nested){nested=true;const compact=f.mesh.instanceMatrix;assert.notStrictEqual(compact,matrix);r.render(scene,inner);assert.strictEqual(f.mesh.instanceMatrix,compact);assert.equal(f.mesh.count,1);}};
 r.render(f.scene,outer);const innerDraw=r.draws.find(d=>d.camera===inner),outerDraw=r.draws.find(d=>d.camera===outer);
 assert.strictEqual(innerDraw.matrix,matrix);assertDrawIds(innerDraw,matrix,color,[0,1,2]);assertDrawIds(outerDraw,matrix,color,[1]);assertSource(f,matrix,color,mb,cb);
});

test('nested scene-before renders and unrelated detail scenes preserve the original scene hooks and buffers',()=>{
 const f=fixture(),r=lifecycleRenderer(),outer=camera(),inner=camera(20),matrix=f.mesh.instanceMatrix;let nested=false,after=0;
 const before=function(renderer,scene,c){if(c===outer&&!nested){nested=true;renderer.render(scene,inner);}},afterHook=function(){assert.strictEqual(f.mesh.instanceMatrix,matrix);after++;};
 f.scene.onBeforeRender=before;f.scene.onAfterRender=afterHook;const originalRender=r.render;f.plan.attach(r);r.render(f.scene,outer);
 assert.equal(after,2);assert.equal(r.draws.find(d=>d.camera===inner).count,3);assert.equal(r.draws.find(d=>d.camera===outer).count,1);
 const detail=new T.Scene(),m=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),1);m.setMatrixAt(0,new T.Matrix4());detail.add(m);r.render(detail,camera());assert.equal(r.draws.at(-1).mesh,m);assert.strictEqual(f.mesh.instanceMatrix,matrix);
 f.plan.dispose();assert.strictEqual(r.render,originalRender);assert.strictEqual(f.scene.onBeforeRender,before);assert.strictEqual(f.scene.onAfterRender,afterHook);
});

test('disabled diagnostic mode exposes the identical source hashes and keeps all instance IDs',async()=>{
 const off=fixture(undefined,{enabled:false}),on=fixture(),a=lifecycleRenderer(),b=lifecycleRenderer();off.plan.attach(a);on.plan.attach(b);const c=camera();a.render(off.scene,c);b.render(on.scene,c);
 const control=await off.plan.audit(),optimized=await on.plan.audit();assert.deepEqual(control.sources.map(s=>s.sha256),optimized.sources.map(s=>s.sha256));assert.deepEqual(control.sources.map(s=>s.count),optimized.sources.map(s=>s.count));
 assert.equal(control.frame.camera.sha256,optimized.frame.camera.sha256);assert.equal(control.frame.fallback,'disabled');assert.deepEqual(control.frame.sets[0].keptIds,[0,1,2]);
 for(const report of [control,optimized])for(const s of report.sources)assert.ok(s.hashesUnchanged&&s.restored&&s.geometrySame&&s.materialSame&&s.parentSame);
 assert.equal(control.sources[0].selectedAttributeAudit.selectedCount,3);assert.equal(control.sources[0].selectedAttributeAudit.compacted,false);assert.equal(optimized.sources[0].selectedAttributeAudit.selectedCount,1);assert.equal(optimized.sources[0].selectedAttributeAudit.mismatches,0);
 const noColor=fixture(undefined,{colors:false}),nr=lifecycleRenderer();noColor.plan.attach(nr);nr.render(noColor.scene,camera());assert.equal(nr.draws.at(-1).color,null);assert.equal((await noColor.plan.audit()).sources[0].sha256.colors,null);
});
