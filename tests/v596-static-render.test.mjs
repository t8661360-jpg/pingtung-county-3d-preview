import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {createStaticRenderPlan} from '../scenic-v30/static-render-v596.js';

const EPS=2e-6;
const mesh=(geometry,color,x=0,z=0)=>{
 const m=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.85}));m.position.set(x,.3,z);m.castShadow=m.receiveShadow=true;return m;
};
function sourceSnapshot(mesh){
 mesh.updateWorldMatrix(true,false);if(!mesh.geometry.boundingSphere)mesh.geometry.computeBoundingSphere();
 return {geometry:mesh.geometry,matrix:mesh.matrixWorld.clone(),sphere:mesh.geometry.boundingSphere.clone(),color:mesh.material.color.clone(),vertexColors:mesh.material.vertexColors};
}
function renderList(batch,scene,camera,shadow=false){
 camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 if(shadow)batch.onBeforeShadow(null,batch,camera,camera,batch.geometry,batch.material);
 else batch.onBeforeRender(null,scene,camera,batch.geometry,batch.material);
 return batch.sourceBounds.map((_,id)=>batch.getVisibleAt(id));
}
function expectedVisible(sources,camera){
 const f=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
 return sources.map(s=>f.intersectsSphere(s.sphere.clone().applyMatrix4(s.matrix)));
}
function renderWithCoarseCulling(batch,scene,camera,shadow=false){
 camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),camera.coordinateSystem,camera.reversedDepth);
 // WebGLRenderer and WebGLShadowMap both perform this actual Three.js object
 // frustum test before invoking the object's corresponding render callback.
 if(batch.frustumCulled&&!frustum.intersectsObject(batch))return {visible:batch.sourceBounds.map(()=>false),triangles:0,coarseVisible:false};
 const visible=renderList(batch,scene,camera,shadow);
 return {visible,triangles:Array.from(batch._multiDrawCounts).slice(0,batch._multiDrawCount).reduce((a,b)=>a+b,0)/3,coarseVisible:true};
}

test('coloured static parts retain every vertex, normal, colour, triangle and picking parent',()=>{
 const scene=new T.Scene(),parent=new T.Group();parent.position.set(20,2,-11);parent.rotation.y=.31;parent.scale.setScalar(1.2);scene.add(parent);
 const shared=new T.BoxGeometry(1,2,3),parts=[];
 for(let i=0;i<5;i++){
  const m=mesh(i<3?shared:new T.BoxGeometry(1+i*.2,2,3),['#92c163','#bc7e54','#f7d597'][i%3],1+i*.3,2);
  m.rotation.y=i*.2;m.scale.set(1+i*.03,1,1);m.userData.venueId='test';parent.add(m);parts.push(m);
 }
 const sources=parts.map(sourceSnapshot),plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('venue',[parent],parent);
 const receipt=plan.finish(),batch=parent.children[0];
 assert.equal(parent.children.length,1);assert.ok(batch.isBatchedMesh);assert.equal(batch.userData.venueId,'test');
 assert.equal(receipt.batchedParts,5);assert.equal(receipt.removedDrawObjects,4);assert.equal(receipt.inputTriangles,60);assert.equal(receipt.outputTriangles,60);
 assert.equal(receipt.uniqueGeometries,3);assert.ok(receipt.maxVertexError<=EPS);assert.ok(receipt.maxNormalError<=EPS);assert.ok(receipt.maxColorError<=EPS);
 scene.updateMatrixWorld(true);const a=new T.Vector3(),b=new T.Vector3(),matrix=new T.Matrix4(),c=new T.Color();
 for(let id=0;id<sources.length;id++){
  const source=sources[id],range=batch.getGeometryRangeAt(batch.getGeometryIdAt(id));batch.getMatrixAt(id,matrix);matrix.premultiply(batch.matrixWorld);batch.getColorAt(id,c);
  assert.ok(c.distanceTo?c.distanceTo(source.color)<=EPS:Math.max(Math.abs(c.r-source.color.r),Math.abs(c.g-source.color.g),Math.abs(c.b-source.color.b))<=EPS);
  const originalNormal=new T.Matrix3().getNormalMatrix(source.matrix),batchNormal=new T.Matrix3().getNormalMatrix(matrix);
  for(let j=0;j<source.geometry.attributes.position.count;j++){
   a.fromBufferAttribute(source.geometry.attributes.position,j).applyMatrix4(source.matrix);
   b.fromBufferAttribute(batch.geometry.attributes.position,range.vertexStart+j).applyMatrix4(matrix);assert.ok(a.distanceTo(b)<=EPS);
   a.fromBufferAttribute(source.geometry.attributes.normal,j).applyNormalMatrix(originalNormal);
   b.fromBufferAttribute(batch.geometry.attributes.normal,range.vertexStart+j).applyNormalMatrix(batchNormal);assert.ok(a.distanceTo(b)<=EPS);
  }
 }
 const cam=new T.PerspectiveCamera(50,1,.1,200);cam.position.set(23,3,10);cam.lookAt(23,3,-9);renderList(batch,scene,cam);
 const ray=new T.Raycaster(new T.Vector3(23,3,10),new T.Vector3(0,0,-1));
 const hits=ray.intersectObject(parent,true);assert.ok(hits.length>0);assert.ok(hits.every(hit=>hit.object.userData.venueId==='test'));
 assert.strictEqual(plan.finish(),receipt);
});

test('main and shadow passes cull exactly the same source objects across camera positions',()=>{
 const scene=new T.Scene(),parts=[];
 for(const x of [-14,-3,2,14]){const m=mesh(new T.BoxGeometry(1,2,1),'#8fbf83',x,-2);scene.add(m);parts.push(m);}
 const sources=parts.map(sourceSnapshot),plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('static',parts);plan.finish();
 const batches=scene.children.filter(m=>m.isBatchedMesh);assert.equal(batches.length,2);
 for(const camera of [new T.PerspectiveCamera(24,1,.1,100),new T.OrthographicCamera(-4,4,4,-4,.1,100)]){
  for(const x of [-14,0,14,60]){
   camera.position.set(x,1,12);camera.lookAt(x,1,-2);camera.updateMatrixWorld(true);
   const expected=expectedVisible(sources,camera),shown=[];
   for(const batch of batches){const list=renderList(batch,scene,camera,camera.isOrthographicCamera);for(let i=0;i<list.length;i++)shown.push(list[i]);}
   assert.deepEqual(shown,expected);
   const triangles=batches.reduce((n,batch)=>n+Array.from(batch._multiDrawCounts).slice(0,batch._multiDrawCount).reduce((a,b)=>a+b,0)/3,0);
   assert.equal(triangles,expected.filter(Boolean).length*12);
  }
 }
});

test('existing instanced sets remain a single unchanged draw object',()=>{
 const scene=new T.Scene(),geometry=new T.BoxGeometry(),material=new T.MeshStandardMaterial(),inst=new T.InstancedMesh(geometry,material,160),matrix=new T.Matrix4();
 for(let i=0;i<inst.count;i++)inst.setMatrixAt(i,matrix.makeTranslation(i*.5,0,0));
 const before=Array.from(inst.instanceMatrix.array);scene.add(inst);
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('existing-instances',[inst]);const receipt=plan.finish();plan.update();
 assert.equal(scene.children.length,1);assert.equal(scene.children[0],inst);assert.equal(inst.visible,true);assert.deepEqual(Array.from(inst.instanceMatrix.array),before);
 assert.equal(receipt.partitionedSets,0);assert.equal(receipt.retainedInstanced,1);assert.equal(receipt.removedDrawObjects,0);
});

test('browsers without multi-draw retain the complete original rendering objects',()=>{
 const scene=new T.Scene(),parent=new T.Group();scene.add(parent);
 const parts=[mesh(new T.BoxGeometry(),'#77aa88',1,1),mesh(new T.BoxGeometry(),'#cc8866',2,1)];parent.add(...parts);
 const original=parts.map(m=>({mesh:m,parent:m.parent,geometry:m.geometry,material:m.material,matrix:m.matrix.clone()}));
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.attach({extensions:{has:name=>{assert.equal(name,'WEBGL_multi_draw');return false;}}});
 plan.addRoots('unsupported',[parent],parent);const receipt=plan.finish();
 assert.equal(receipt.enabled,false);assert.equal(receipt.multiDrawSupported,false);assert.equal(receipt.skipReason,'webgl-multi-draw-unavailable');assert.equal(receipt.batches,0);
 assert.deepEqual(parent.children,parts);
 for(const before of original){assert.equal(before.mesh.parent,before.parent);assert.equal(before.mesh.geometry,before.geometry);assert.equal(before.mesh.material,before.material);assert.deepEqual(before.mesh.matrix,before.matrix);}
 assert.strictEqual(plan.finish(),receipt);
});

test('vertex colours and nonindexed geometry are retained without creating triangles',()=>{
 const scene=new T.Scene(),geometry=new T.BoxGeometry().toNonIndexed(),n=geometry.attributes.position.count;
 geometry.setAttribute('color',new T.BufferAttribute(Float32Array.from({length:n*3},(_,i)=>[.2,.5,.8][i%3]),3));
 const a=mesh(geometry,'#c8c8c8',2,2),b=mesh(geometry,'#eeccaa',3,2);a.material.vertexColors=true;scene.add(a,b);
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('mixed',[a,b]);const receipt=plan.finish(),batch=scene.children[0];
 assert.equal(receipt.inputTriangles,24);assert.equal(receipt.outputTriangles,24);assert.equal(receipt.uniqueGeometries,2);
 for(let id=0;id<2;id++){
  const range=batch.getGeometryRangeAt(batch.getGeometryIdAt(id)),colors=batch.geometry.attributes.color;
  for(let i=0;i<n;i++)for(let k=0;k<3;k++)assert.ok(Math.abs(colors.getComponent(range.vertexStart+i,k)-(id===0?[.2,.5,.8][k]:1))<1e-6);
 }
});

test('transparent, animated, named, invalid-transform and unenrolled meshes stay attached',()=>{
 const scene=new T.Scene(),root=new T.Group();scene.add(root);
 const named=mesh(new T.BoxGeometry(),'#ffffff');named.name='source anchor';
 const transparent=mesh(new T.BoxGeometry(),'#ffffff');transparent.material.transparent=true;
 const animated=mesh(new T.BoxGeometry(),'#ffffff');animated.onBeforeRender=()=>{};
 const shader=mesh(new T.BoxGeometry(),'#ffffff');shader.material.onBeforeCompile=()=>{};
 const negative=mesh(new T.BoxGeometry(),'#ffffff');negative.scale.x=-1;
 const hidden=mesh(new T.BoxGeometry(),'#ffffff');hidden.visible=false;
 const outside=mesh(new T.BoxGeometry(),'#ffffff');scene.add(outside);root.add(named,transparent,animated,shader,negative,hidden);
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('limited',[root]);plan.finish();
 for(const m of [named,transparent,animated,shader,negative,hidden])assert.equal(m.parent,root);
 assert.equal(outside.parent,scene);assert.equal(root.children.length,6);
});

test('material/shadow/layer/picking differences do not cross batch boundaries',()=>{
 const scene=new T.Scene(),parts=[];
 for(let i=0;i<8;i++){
  const m=mesh(new T.BoxGeometry(),i%2?'#ff0000':'#00ff00',1+i*.1,1);
  if(i>=2&&i<4)m.receiveShadow=false;
  if(i>=4&&i<6)m.layers.set(2);
  if(i>=6)m.userData.venueId='separate';
  scene.add(m);parts.push(m);
 }
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('state',parts);const receipt=plan.finish();
 assert.equal(receipt.batches,4);assert.equal(scene.children.filter(o=>o.receiveShadow===false).length,1);
 assert.equal(scene.children.filter(o=>o.layers.mask===4).length,1);assert.equal(scene.children.filter(o=>o.userData.venueId==='separate').length,1);
});

test('an initially lit visit flag remains independently toggleable below its venue',()=>{
 const scene=new T.Scene(),holder=new T.Group();holder.userData.venueId='visited';scene.add(holder);
 const a=mesh(new T.BoxGeometry(),'#ffcc44',1,1),b=mesh(new T.BoxGeometry(),'#ffcc44',2,1),flag=mesh(new T.BoxGeometry(),'#ffcc44',3,1);
 flag.userData.staticRenderSkip=true;flag.visible=true;holder.add(a,b,flag);
 const plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('venue',[holder],holder);const receipt=plan.finish();
 assert.equal(receipt.batchedParts,2);assert.equal(flag.parent,holder);assert.equal(flag.visible,true);
 flag.visible=false;assert.equal(flag.visible,false);assert.equal(holder.children.filter(o=>o.isBatchedMesh).length,1);
});

test('whole offscreen batches skip main and shadow preparation before textures change',()=>{
 const scene=new T.Scene(),parts=[mesh(new T.BoxGeometry(),'#88aa77',2,2),mesh(new T.BoxGeometry(),'#aa8877',3,2)];scene.add(...parts);
 const sources=parts.map(sourceSnapshot),plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('coarse',parts);const receipt=plan.finish(),batch=scene.children[0];
 assert.equal(batch.frustumCulled,true);assert.deepEqual(receipt.batchSizeHistogram,{'2':1});
 const version=batch._indirectTexture.version;
 for(const camera of [new T.PerspectiveCamera(24,1,.1,100),new T.OrthographicCamera(-4,4,4,-4,.1,100)]){
  camera.position.set(500,1,12);camera.lookAt(500,1,-2);
  const actual=renderWithCoarseCulling(batch,scene,camera,camera.isOrthographicCamera);
  assert.equal(actual.coarseVisible,false);assert.deepEqual(actual.visible,expectedVisible(sources,camera));assert.equal(actual.triangles,0);
  assert.equal(batch.cullWorldValid,false);assert.equal(batch._indirectTexture.version,version);
 }
});

test('coarse culling retains a source missed by a naive bound under sheared ancestors',()=>{
 const scene=new T.Scene(),outer=new T.Group(),parent=new T.Group();outer.scale.set(10,1,1);parent.rotation.y=Math.PI/4;scene.add(outer);outer.add(parent);
 const geometry=new T.SphereGeometry(1,12,8);geometry.boundingSphere=new T.Sphere(new T.Vector3(),1);
 const parts=[mesh(geometry,'#77aa88'),mesh(geometry,'#cc8866')];parts[1].position.y+=.01;
 for(const part of parts){part.rotation.y=-Math.PI/4;parent.add(part);}
 const sources=parts.map(sourceSnapshot),plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('sheared',[parent],parent);const receipt=plan.finish(),batch=parent.children[0];
 assert.equal(receipt.batches,1);scene.updateMatrixWorld(true);
 const camera=new T.OrthographicCamera(-.25,.25,.25,-.25,.1,100);camera.position.set(9,.3,20);camera.lookAt(9,.3,0);camera.updateMatrixWorld(true);
 const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const naive=new T.Sphere().makeEmpty();for(const source of batch.sourceBounds)naive.union(source.sphere.clone().applyMatrix4(source.matrix));
 assert.equal(frustum.intersectsSphere(naive.applyMatrix4(batch.matrixWorld)),false);
 assert.deepEqual(expectedVisible(sources,camera),[true,true]);assert.equal(frustum.intersectsObject(batch),true);
 const actual=renderWithCoarseCulling(batch,scene,camera,true);assert.deepEqual(actual.visible,[true,true]);assert.equal(actual.triangles,receipt.inputTriangles);
});

test('parent motion and nonuniform ancestor transforms keep coarse and source culling conservative',()=>{
 const scene=new T.Scene(),outer=new T.Group(),parent=new T.Group();scene.add(outer);outer.add(parent);
 const parts=[];
 for(let i=0;i<4;i++){const part=mesh(new T.BoxGeometry(1+i*.2,2,1),'#77aa88',2+i*2,2+i);part.rotation.set(.1*i,.23*i,0);part.scale.set(1+i*.2,.5+i*.15,1);parent.add(part);parts.push(part);}
 const sources=parts.map(sourceSnapshot),locals=parts.map(part=>part.matrix.clone()),plan=createStaticRenderPlan(scene,{enabled:true});plan.addRoots('moving',[parent],parent);const receipt=plan.finish(),batch=parent.children[0];assert.equal(receipt.batches,1);
 let transformed=0;
 for(const source of batch.sourceBounds){const apply=source.worldSphere.applyMatrix4;source.worldSphere.applyMatrix4=function(matrix){transformed++;return apply.call(this,matrix);};}
 let checked=0,skipped=0;
 const coarse=new T.Sphere(),worldSource=new T.Sphere(),target=new T.Vector3();
 for(let pose=0;pose<8;pose++){
  outer.position.set(pose*7,2-pose,-3*pose);outer.rotation.set(.13*pose,.21*pose,-.09*pose);outer.scale.set(pose===7?-4:1+pose*2,.4+pose*.3,2.5-pose*.2);
  parent.position.set(1,2,-1);parent.rotation.set(.17*pose,.31*pose,.11*pose);parent.scale.set(1+.1*pose,2-.1*pose,.7+.2*pose);
  scene.updateMatrixWorld(true);
  for(let i=0;i<sources.length;i++)sources[i].matrix.multiplyMatrices(parent.matrixWorld,locals[i]);
  coarse.copy(batch.boundingSphere).applyMatrix4(batch.matrixWorld);
  for(const source of sources){worldSource.copy(source.sphere).applyMatrix4(source.matrix);assert.ok(coarse.center.distanceTo(worldSource.center)+worldSource.radius<=coarse.radius+EPS);}
  const transformStart=transformed;
  for(const camera of [new T.PerspectiveCamera(20,1.3,.1,500),new T.OrthographicCamera(-4,4,4,-4,.1,500)]){
   for(const offset of [-160,-80,-30,-10,0,10,30,80,160]){
    target.set(5,1,4).applyMatrix4(parent.matrixWorld);camera.position.copy(target).add(new T.Vector3(offset,4,70));camera.lookAt(target.clone().add(new T.Vector3(offset,0,0)));
    const actual=renderWithCoarseCulling(batch,scene,camera,camera.isOrthographicCamera),expected=expectedVisible(sources,camera);
    assert.deepEqual(actual.visible,expected,`pose ${pose}, offset ${offset}, ${camera.type}`);
    assert.equal(actual.triangles,expected.filter(Boolean).length*12);checked++;if(!actual.coarseVisible)skipped++;
   }
  }
  assert.equal(transformed-transformStart,parts.length,'world spheres update once per changed parent, shared by all camera passes');
 }
 assert.equal(checked,144);assert.ok(skipped>0);
});
