import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticRenderPlan} from '../scenic-v30/static-render-v596.js';
register('./three-vendor-loader.mjs',import.meta.url);
const {mountCoastalDisplayDatum}=await import('../scenic-v30/coastal-render-datum-art.js');
const EPS=2e-6;
const bytes=g=>Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,0)+(g.index?.array.byteLength??0);

function fixture({prebake=true,shared=false,pointLight=false,large=false}={}){
 const scene=new T.Scene(),parent=new T.Group();parent.position.set(20,2,-11);parent.rotation.y=.31;parent.scale.set(1.2,.9,1.1);scene.add(parent);
 if(pointLight)scene.add(new T.PointLight());
 const sharedGeometry=new T.BoxGeometry(1,2,1),parts=[],sources=[];
 for(let i=0;i<3;i++){
  const g=shared?sharedGeometry:large?new T.BoxGeometry(128,2,1):i===1?new T.SphereGeometry(.6,8,6):i===2?new T.BoxGeometry(1.4,2,1).toNonIndexed():new T.BoxGeometry(1,2,1);
  if(!shared&&!large&&i!==2)g.setAttribute('color',new T.BufferAttribute(Float32Array.from({length:g.attributes.position.count*3},(_,k)=>[.23,.47,.71][k%3]),3));
  const material=new T.MeshStandardMaterial({color:['#92c163','#bc7e54','#f7d597'][i],roughness:.85,vertexColors:Boolean(g.attributes.color)}),m=new T.Mesh(g,material);
  m.position.set(large?16.000003+i:2+i*2,.3,2+i*.2);
  if(!large){m.rotation.set(.07*i,.23*i,.03*i);m.scale.set(1+.04*i,1,.95+.02*i);}
  m.castShadow=m.receiveShadow=true;m.userData.venueId='prebake-test';parent.add(m);m.updateWorldMatrix(true,false);g.computeBoundingSphere();
  sources.push({matrix:m.matrixWorld.clone(),color:material.color.clone(),vertexColors:material.vertexColors,attributes:Object.fromEntries(Object.entries(g.attributes).map(([name,a])=>[name,Array.from(a.array)]))});parts.push(m);
 }
 const plan=createStaticRenderPlan(scene,{enabled:true,prebake});plan.addRoots('prototype',[parent],parent);const receipt=plan.finish(),batch=parent.children.find(o=>o.isBatchedMesh);scene.updateMatrixWorld(true);
 return {scene,parent,parts,sources,plan,receipt,batch};
}

function render(batch,scene,camera,shadow=false){
 scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
 if(batch.frustumCulled&&!frustum.intersectsObject(batch))return {visible:batch.sourceBounds.map(()=>false),indices:[],triangles:0};
 if(shadow)batch.onBeforeShadow(null,batch,camera,camera,batch.geometry,batch.customDepthMaterial??batch.material);
 else batch.onBeforeRender(null,scene,camera,batch.geometry,batch.material);
 return {visible:batch.sourceBounds.map((_,i)=>batch.getVisibleAt(i)),indices:Array.from(batch._indirectTexture.image.data).slice(0,batch._multiDrawCount),triangles:Array.from(batch._multiDrawCounts).slice(0,batch._multiDrawCount).reduce((a,b)=>a+b,0)/3};
}

test('unique static geometry prebakes every vertex, normal and linear colour without buffer growth',()=>{
 const {scene,parent,parts,sources,receipt,batch}=fixture(),control=fixture({prebake:false});
 assert.equal(receipt.prebake.bakedBatches,1);assert.equal(receipt.prebake.bakedParts,3);assert.equal(batch.staticPrebake,true);assert.equal(batch._colorsTexture,null);
 assert.equal(receipt.prebake.bufferBytesBefore,receipt.prebake.bufferBytesAfter);assert.equal(receipt.geometryBufferBytes,bytes(batch.geometry));assert.equal(bytes(batch.geometry),bytes(control.batch.geometry));
 assert.equal(receipt.inputTriangles,receipt.outputTriangles);assert.ok(receipt.maxVertexError<=EPS&&receipt.maxNormalError<=EPS&&receipt.maxColorError<=EPS);
 const sourcePoint=new T.Vector3(),bakedPoint=new T.Vector3(),matrix=new T.Matrix4(),identity=new T.Matrix4();
 for(let id=0;id<parts.length;id++){
  const part=parts[id],source=sources[id],range=batch.getGeometryRangeAt(batch.getGeometryIdAt(id));batch.getMatrixAt(id,matrix);assert.deepEqual(matrix.elements,identity.elements);
  for(const [name,a] of Object.entries(part.geometry.attributes))assert.deepEqual(Array.from(a.array),source.attributes[name],'source attribute remains unchanged');
  const sourceNormal=new T.Matrix3().getNormalMatrix(source.matrix),batchNormal=new T.Matrix3().getNormalMatrix(batch.matrixWorld);
  for(let i=0;i<part.geometry.attributes.position.count;i++){
   sourcePoint.fromBufferAttribute(part.geometry.attributes.position,i).applyMatrix4(source.matrix);bakedPoint.fromBufferAttribute(batch.geometry.attributes.position,range.vertexStart+i).applyMatrix4(batch.matrixWorld);assert.ok(sourcePoint.distanceTo(bakedPoint)<=EPS);
   sourcePoint.fromBufferAttribute(part.geometry.attributes.normal,i).applyNormalMatrix(sourceNormal);bakedPoint.fromBufferAttribute(batch.geometry.attributes.normal,range.vertexStart+i).applyNormalMatrix(batchNormal);assert.ok(sourcePoint.distanceTo(bakedPoint)<=EPS);
   for(let k=0;k<3;k++){const original=(source.vertexColors?part.geometry.attributes.color.getComponent(i,k):1)*source.color[['r','g','b'][k]];assert.ok(Math.abs(original-batch.geometry.attributes.color.getComponent(range.vertexStart+i,k))<=EPS);}
   if(part.geometry.attributes.uv)for(let k=0;k<2;k++)assert.equal(part.geometry.attributes.uv.getComponent(i,k),batch.geometry.attributes.uv.getComponent(range.vertexStart+i,k));
  }
 }
 const camera=new T.PerspectiveCamera(60,1,.1,100);camera.position.set(25,4,15);camera.lookAt(25,3,-9);render(batch,scene,camera);
 const aim=new T.Vector3().setFromMatrixPosition(sources[0].matrix),origin=aim.clone().add(new T.Vector3(0,0,12)),ray=new T.Raycaster(origin,aim.clone().sub(origin).normalize());
 const before=ray.intersectObjects(parts,true),after=ray.intersectObject(parent,true);assert.ok(before.length&&after.length);assert.ok(before[0].point.distanceTo(after[0].point)<=EPS);assert.equal(after[0].object.userData.venueId,'prebake-test');assert.ok(Number.isInteger(after[0].batchId));
});

test('prebaked main and shadow passes keep the old source masks, sorting centres and draw ranges',()=>{
 const baked=fixture(),control=fixture({prebake:false}),a=new T.Sphere(),b=new T.Sphere(),matrix=new T.Matrix4();
 for(let id=0;id<3;id++){
  control.batch.getMatrixAt(id,matrix);control.batch.getBoundingSphereAt(control.batch.getGeometryIdAt(id),a).applyMatrix4(matrix);
  baked.batch.getBoundingSphereAt(baked.batch.getGeometryIdAt(id),b);assert.deepEqual(a.center.toArray(),b.center.toArray());
  assert.deepEqual(baked.batch.sourceBounds[id].matrix.elements,control.batch.sourceBounds[id].matrix.elements);assert.deepEqual(baked.batch.sourceBounds[id].sphere,control.batch.sourceBounds[id].sphere);
 }
 for(let pose=0;pose<3;pose++){
  for(const f of [baked,control]){f.parent.position.x=20+pose*7;f.parent.rotation.y=.31+pose*.21;f.parent.scale.set(1.2+pose,.9,1.1);}
  for(const camera of [new T.PerspectiveCamera(25,1,.1,200),new T.OrthographicCamera(-3,3,3,-3,.1,200)])for(const x of [-30,20,26,35,60]){
   camera.position.set(x,4,15);camera.lookAt(x,3,-9);
   assert.deepEqual(render(baked.batch,baked.scene,camera,camera.isOrthographicCamera),render(control.batch,control.scene,camera,camera.isOrthographicCamera));
  }
 }
});

test('identity hooks compose with the existing coastal main and depth shader chain',()=>{
 const {scene,batch}=fixture(),depth=batch.customDepthMaterial;assert.ok(depth?.isMeshDepthMaterial);assert.equal(depth.depthPacking,T.RGBADepthPacking);
 const oldMainKey=batch.material.customProgramCacheKey(),oldDepthKey=depth.customProgramCacheKey();mountCoastalDisplayDatum(scene);assert.equal(batch.customDepthMaterial,depth);
 for(const [material,shader] of [[batch.material,T.ShaderLib.standard],[depth,T.ShaderLib.depth]]){
  const compiled={vertexShader:shader.vertexShader,fragmentShader:shader.fragmentShader,uniforms:{}};material.onBeforeCompile(compiled,null);
  assert.ok(compiled.vertexShader.includes('mat4 batchingMatrix = mat4( 1.0 );'));assert.ok(!compiled.vertexShader.includes('#include <batching_vertex>'));
  assert.ok(compiled.vertexShader.includes('countyDisplayPosition'));assert.ok(compiled.vertexShader.includes('batchingMatrix * mvPosition'));
  assert.ok(material.customProgramCacheKey().includes('static-prebake-identity'));assert.ok(material.customProgramCacheKey().includes('county-display-datum'));
 }
 assert.ok(batch.material.customProgramCacheKey().startsWith(oldMainKey));assert.ok(depth.customProgramCacheKey().startsWith(oldDepthKey));assert.equal(batch._colorsTexture,null);
 // This checks the real source hook composition, not GPU active-uniform removal.
 // The latter must be measured after actual WebGL compilation in paired CI.
});

test('shared source geometry retains textured batching and its original buffer allocation',()=>{
 const {receipt,batch}=fixture({shared:true}),control=fixture({shared:true,prebake:false});
 assert.equal(receipt.prebake.bakedBatches,0);assert.equal(receipt.prebake.fallbackReasons['geometry-reuse'],1);assert.equal(batch.staticPrebake,false);assert.ok(batch._colorsTexture);assert.equal(batch.customDepthMaterial,undefined);
 assert.equal(bytes(batch.geometry),bytes(control.batch.geometry));assert.equal(receipt.prebake.bufferBytesBefore,receipt.prebake.bufferBytesAfter);
});

test('Float32 vertex error above EPS restores original geometry and textured transforms',()=>{
 const {receipt,batch}=fixture({large:true}),control=fixture({large:true,prebake:false});
 assert.equal(receipt.prebake.bakedBatches,0);assert.equal(receipt.prebake.fallbackReasons.precision,1);assert.ok(receipt.prebake.maxRejectedVertexError>EPS);assert.ok(receipt.maxVertexError<=EPS);assert.ok(batch._colorsTexture);
 for(const [name,a] of Object.entries(batch.geometry.attributes))assert.deepEqual(Array.from(a.array),Array.from(control.batch.geometry.attributes[name].array));
 assert.deepEqual(Array.from(batch.geometry.index.array),Array.from(control.batch.geometry.index.array));assert.deepEqual(Array.from(batch._matricesTexture.image.data),Array.from(control.batch._matricesTexture.image.data));
 assert.equal(receipt.prebake.bufferBytesBefore,receipt.prebake.bufferBytesAfter);assert.equal(bytes(batch.geometry),bytes(control.batch.geometry));
});

test('any existing point light keeps the established textured shadow path',()=>{
 const {receipt,batch}=fixture({pointLight:true});assert.equal(receipt.prebake.pointLights,1);assert.equal(receipt.prebake.bakedBatches,0);assert.equal(receipt.prebake.fallbackReasons['point-light-not-supported'],1);assert.ok(batch._colorsTexture);assert.equal(batch.customDistanceMaterial,undefined);assert.equal(batch.customDepthMaterial,undefined);
});
