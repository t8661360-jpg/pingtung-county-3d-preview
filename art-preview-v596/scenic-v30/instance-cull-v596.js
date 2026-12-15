// Render-only compaction of explicitly enrolled, static WorldCover instances.
// Source meshes, attributes, instance IDs, geometry and materials remain intact.
// There is no LOD, shader replacement, new draw object, or shadow-pass culling.
import * as T from './vendor/three/build/three.module.min.js';

const MIN_MARGIN=2e-6,FLOAT_MARGIN=64*2**-23;
const objectDefaults=T.Object3D.prototype;
const finite=a=>Array.from(a).every(Number.isFinite);
const triangles=g=>Math.max(0,Math.min(g.index?.count??g.attributes.position.count,g.drawRange.start+g.drawRange.count)-g.drawRange.start)/3;

function unsupported(mesh){
 if(!mesh.isInstancedMesh||mesh.isSkinnedMesh||mesh.morphTexture||Object.keys(mesh.geometry?.morphAttributes??{}).length)return 'unsupported-mesh';
 // Compaction only remaps the built-in matrix/color pair. An additional
 // instanced geometry attribute would still read compact gl_InstanceID and
 // could change colours, alpha tests, or positions, so leave that mesh intact.
 if(Object.values(mesh.geometry.attributes).some(a=>a.isInstancedBufferAttribute||a.isInterleavedBufferAttribute&&a.data.isInstancedInterleavedBuffer))return 'instanced-geometry-attribute';
 if(mesh.castShadow)return 'casts-shadow';
 if(!mesh.frustumCulled||mesh.children.length)return 'unsupported-object-state';
 if(['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow'].some(k=>mesh[k]!==objectDefaults[k]))return 'object-render-hook';
 const m=mesh.material;
 if(!m?.isMeshStandardMaterial||Array.isArray(m)||m.transparent||m.opacity!==1||m.displacementMap||m.wireframe)return 'unsupported-material';
 const matrix=mesh.instanceMatrix,color=mesh.instanceColor,p=mesh.geometry.attributes.position;
 if(!p||p.itemSize!==3||p.isInterleavedBufferAttribute||!finite(p.array))return 'unsupported-position';
 if(!matrix?.isInstancedBufferAttribute||matrix.itemSize!==16||matrix.meshPerAttribute!==1||matrix.normalized||!(matrix.array instanceof Float32Array))return 'unsupported-matrices';
 if(color&&(!color.isInstancedBufferAttribute||color.itemSize!==3||color.meshPerAttribute!==1||color.normalized||!(color.array instanceof Float32Array)))return 'unsupported-colors';
 if(!Number.isInteger(mesh.count)||mesh.count<0||mesh.count>matrix.count||color&&mesh.count>color.count)return 'unsupported-count';
 const a=matrix.array;
 for(let i=0;i<mesh.count;i++){
  const o=i*16;
  if(a[o+3]!==0||a[o+7]!==0||a[o+11]!==0||a[o+15]!==1)return 'non-affine-instance';
  for(let j=0;j<16;j++)if(!Number.isFinite(a[o+j]))return 'non-finite-instance';
 }
 return null;
}

function binding(mesh){return {mesh,matrix:mesh.instanceMatrix,color:mesh.instanceColor,count:mesh.count};}
function restore(bindings){for(const b of bindings){b.mesh.instanceMatrix=b.matrix;b.mesh.instanceColor=b.color;b.mesh.count=b.count;}}
function visible(mesh,camera){
 if(!mesh.layers.test(camera.layers)||!mesh.material.visible)return false;
 for(let p=mesh;p;p=p.parent)if(!p.visible)return false;
 return true;
}
function sourceUnchanged(s){
 const m=s.mesh,g=m.geometry;
 return m.instanceMatrix===s.matrix&&m.instanceColor===s.color&&m.count===s.count&&g===s.geometry&&m.material===s.material&&
  s.matrix.version===s.matrixVersion&&(!s.color||s.color.version===s.colorVersion)&&
  Object.keys(g.attributes).length===s.attributes.length&&s.attributes.every(([name,a,version])=>g.attributes[name]===a&&a.version===version)&&
  g.index===s.index&&(!g.index||g.index.version===s.indexVersion)&&g.drawRange.start===s.drawStart&&g.drawRange.count===s.drawCount;
}

// Affine AABB support handles nonuniform scales and sheared ancestors exactly.
// Include both the original negative Y and its contraction towards zero, so the
// existing coastal display shader can never move a vertex outside this bound.
function updateBounds(s){
 if(s.worldValid&&s.world.equals(s.mesh.matrixWorld))return false;
 const transform=new T.Matrix4(),instance=new T.Matrix4(),c=s.center,h=s.half;
 const a=s.bounds;
 s.world.copy(s.mesh.matrixWorld);s.worldValid=true;
 for(let i=0;i<s.count;i++){
  instance.fromArray(s.matrix.array,i*16);transform.multiplyMatrices(s.world,instance);
  const e=transform.elements,o=i*6;
  const x=e[0]*c.x+e[4]*c.y+e[8]*c.z+e[12],y=e[1]*c.x+e[5]*c.y+e[9]*c.z+e[13],z=e[2]*c.x+e[6]*c.y+e[10]*c.z+e[14];
  const ie=instance.elements,w=s.world.elements;
  const local=[0,1,2].map(k=>Math.abs(ie[k])*(Math.abs(c.x)+h.x)+Math.abs(ie[k+4])*(Math.abs(c.y)+h.y)+Math.abs(ie[k+8])*(Math.abs(c.z)+h.z)+Math.abs(ie[k+12]));
  // Include the magnitudes before translation cancellation, not just the final
  // world coordinates, when padding for the two Float32 shader multiplications.
  const pad=FLOAT_MARGIN*(1+Math.max(...[0,1,2].map(k=>Math.abs(w[k])*local[0]+Math.abs(w[k+4])*local[1]+Math.abs(w[k+8])*local[2]+Math.abs(w[k+12]))));
  const hx=Math.abs(e[0])*h.x+Math.abs(e[4])*h.y+Math.abs(e[8])*h.z+pad,hy=Math.abs(e[1])*h.x+Math.abs(e[5])*h.y+Math.abs(e[9])*h.z+pad,hz=Math.abs(e[2])*h.x+Math.abs(e[6])*h.y+Math.abs(e[10])*h.z+pad;
  const low=y-hy,high=low<0?Math.max(y+hy,0):y+hy;
  a[o]=x;a[o+1]=(low+high)/2;a[o+2]=z;a[o+3]=hx;a[o+4]=(high-low)/2;a[o+5]=hz;
 }
 return true;
}

function pack(s,count){
 if(count===0||count===s.count)return;
 if(!s.drawMatrix){
  s.drawMatrix=new T.InstancedBufferAttribute(new Float32Array(s.matrix.array.length),16).setUsage(T.DynamicDrawUsage);
  if(s.color)s.drawColor=new T.InstancedBufferAttribute(new Float32Array(s.color.array.length),3).setUsage(T.DynamicDrawUsage);
 }
 // Copy words rather than converting values: preserve every Float32 bit,
 // including -0, and keep matrix and colour under the same source index.
 for(const [from,to,size] of [[s.matrix,s.drawMatrix,16],[s.color,s.drawColor,3]]){
  if(!from)continue;
  const src=new Uint32Array(from.array.buffer,from.array.byteOffset,from.array.length),dst=new Uint32Array(to.array.buffer,to.array.byteOffset,to.array.length);
  for(let i=0;i<count;i++){const at=s.kept[i]*size;for(let k=0;k<size;k++)dst[i*size+k]=src[at+k];}
  to.clearUpdateRanges();to.addUpdateRange(0,count*size);to.needsUpdate=true;
 }
}

function select(s,frustum,view,camera){
 const changedWorld=updateBounds(s),cameraSize=Math.max(...camera.matrixWorld.elements.map(Math.abs));
 if(!changedWorld&&s.view.equals(view)&&s.coordinateSystem===camera.coordinateSystem&&s.reversedDepth===camera.reversedDepth)return false;
 const a=s.bounds,planes=frustum.planes;let kept=0,changed=false;
 for(let i=0;i<s.count;i++){
  const o=i*6,x=a[o],y=a[o+1],z=a[o+2],hx=a[o+3],hy=a[o+4],hz=a[o+5];
  const margin=MIN_MARGIN+FLOAT_MARGIN*(1+cameraSize+Math.abs(x)+Math.abs(y)+Math.abs(z)+hx+hy+hz);
  let reject=-1,support=0;
  for(let k=0;k<6;k++){
   const p=planes[k],n=p.normal,d=n.x*x+n.y*y+n.z*z+p.constant+Math.abs(n.x)*hx+Math.abs(n.y)*hy+Math.abs(n.z)*hz;
   if(d < -margin){reject=k;support=d;break;}
  }
  s.rejectedBy[i]=reject;
  if(reject<0){if(s.kept[kept]!==i)changed=true;s.kept[kept++]=i;}
  if(s.diagnostics){s.support[i]=support;s.margin[i]=margin;}
 }
 changed=changed||kept!==s.keptCount;s.keptCount=kept;
 if(changed)pack(s,kept);
 s.view.copy(view);s.coordinateSystem=camera.coordinateSystem;s.reversedDepth=camera.reversedDepth;
 return true;
}

function typedBytes(a){return a?new Uint8Array(a.buffer,a.byteOffset,a.byteLength):new Uint8Array();}
async function sha256(parts){
 const bytes=parts.map(p=>typeof p==='string'?new TextEncoder().encode(p):typedBytes(p));
 const all=new Uint8Array(bytes.reduce((n,b)=>n+b.length,0));let at=0;for(const b of bytes){all.set(b,at);at+=b.length;}
 const hash=await globalThis.crypto.subtle.digest('SHA-256',all);
 return [...new Uint8Array(hash)].map(n=>n.toString(16).padStart(2,'0')).join('');
}
function sourceHashes(s,current=false){
 const mesh=s.mesh,g=current?mesh.geometry:s.geometry,attributes=current?Object.entries(g.attributes):s.attributes,index=current?g.index:s.index,matrix=current?mesh.instanceMatrix:s.matrix,color=current?mesh.instanceColor:s.color;
 const geometry=[];
 for(const [name,a] of [...attributes].sort(([a],[b])=>a.localeCompare(b))){geometry.push(JSON.stringify({name,itemSize:a.itemSize,normalized:a.normalized,type:a.array.constructor.name,count:a.count}),a.array);}
 if(index)geometry.push('index:'+index.array.constructor.name,index.array);
 geometry.push(JSON.stringify({start:current?g.drawRange.start:s.drawStart,count:String(current?g.drawRange.count:s.drawCount)}));
 return Promise.all([sha256(geometry),sha256([matrix.array]),color?sha256([color.array]):null]).then(([geometry,matrices,colors])=>({geometry,matrices,colors}));
}

function selectedAttributeAudit(s,item){
 if(!item?.keptIds)return null;
 const count=item.renderEligible?item.keptIds.length:0,compacted=item.selectionApplied&&count>0&&count<s.count;
 const matrix=compacted?s.drawMatrix:s.mesh.instanceMatrix,color=compacted?s.drawColor:s.mesh.instanceColor;
 const result={mode:'cpu-draw-attribute-prefix',compacted,selectedCount:count,matrixWords:count*16,colorWords:s.color?count*3:0,matrixMismatches:0,colorMismatches:0,mismatches:0,prefixMatchesSourceIds:true};
 for(const [source,target,size,key] of [[s.matrix,matrix,16,'matrixMismatches'],[s.color,color,3,'colorMismatches']]){
  if(!source)continue;
  const from=new Uint32Array(source.array.buffer,source.array.byteOffset,source.array.length),to=target?new Uint32Array(target.array.buffer,target.array.byteOffset,target.array.length):null;
  for(let i=0;i<count;i++)for(let k=0;k<size;k++)if(from[item.keptIds[i]*size+k]!==to?.[i*size+k])result[key]++;
 }
 result.mismatches=result.matrixMismatches+result.colorMismatches;result.prefixMatchesSourceIds=result.mismatches===0;return result;
}

export function createStaticInstanceCullPlan(scene,{enabled=false,diagnostics=false}={}){
 const states=[],seen=new Set(),stack=[];
 const receipt={mode:'conservative-worldcover-instance-subset-v596',enabled,sets:0,sourceInstances:0,sourceTriangles:0,sourceAttributeBytes:0,compactBufferBytes:0,boundsBytes:0,newDrawObjects:0,lod:false,geometryChanged:false,materialChanged:false,frames:0,selectionUpdates:0,selectionCacheHits:0,retainedReasons:{},lastFrame:null};
 let renderer=null,previousRender=null,previousBefore=null,previousAfter=null,wrappedRender=null,beforeHook=null,afterHook=null,disposed=false;
 const reason=k=>{receipt.retainedReasons[k]=(receipt.retainedReasons[k]??0)+1;};
 function addRoots(label,roots){
  if(disposed)throw Error('instance cull plan disposed');
  for(const root of roots)root.traverse(mesh=>{
   if(!mesh.isInstancedMesh||seen.has(mesh))return;seen.add(mesh);
   const skip=unsupported(mesh);if(skip){reason(skip);return;}
   // Three must not lazily compute a permanent object bound from a temporary
   // compact prefix. Establish the original full-source bound first.
   if(mesh.boundingSphere===null)mesh.computeBoundingSphere();
   const box=new T.Box3().setFromBufferAttribute(mesh.geometry.attributes.position),matrix=mesh.instanceMatrix,color=mesh.instanceColor,count=mesh.count;
   const state={mesh,id:label+'/'+states.length+'/'+mesh.name,label,count,matrix,color,matrixVersion:matrix.version,colorVersion:color?.version,geometry:mesh.geometry,material:mesh.material,parent:mesh.parent,
    attributes:Object.entries(mesh.geometry.attributes).map(([name,a])=>[name,a,a.version]),index:mesh.geometry.index,indexVersion:mesh.geometry.index?.version,drawStart:mesh.geometry.drawRange.start,drawCount:mesh.geometry.drawRange.count,
    center:box.getCenter(new T.Vector3()),half:box.getSize(new T.Vector3()).multiplyScalar(.5),bounds:new Float64Array(count*6),world:new T.Matrix4(),worldValid:false,view:new T.Matrix4(),kept:new Uint32Array(count),keptCount:-1,rejectedBy:new Int8Array(count),diagnostics,
    support:diagnostics?new Float64Array(count):null,margin:diagnostics?new Float64Array(count):null,drawMatrix:null,drawColor:null,triangles:triangles(mesh.geometry)};
   if(diagnostics)state.initialHashes=sourceHashes(state);
   states.push(state);receipt.sets++;receipt.sourceInstances+=count;receipt.sourceTriangles+=count*state.triangles;receipt.sourceAttributeBytes+=matrix.array.byteLength+(color?.array.byteLength??0);receipt.boundsBytes+=state.bounds.byteLength+state.kept.byteLength+state.rejectedBy.byteLength+(state.support?.byteLength??0)+(state.margin?.byteLength??0);
  });
  return receipt;
 }
 function capture(label,make,parent=scene){const before=new Set(parent.children),result=make();addRoots(label,parent.children.filter(m=>!before.has(m)));return result;}
 function prepare(camera,context){
  const unsupportedCamera=!camera?.isPerspectiveCamera&&!camera?.isOrthographicCamera||camera.isArrayCamera||camera.coordinateSystem!==T.WebGLCoordinateSystem||!finite(camera.projectionMatrix.elements)||!finite(camera.matrixWorldInverse.elements);
  const fallback=!enabled?'disabled':context.nested?'nested-render':unsupportedCamera?'unsupported-camera':renderer.shadowMap?.enabled&&renderer.shadowMap.type===T.VSMShadowMap?'vsm-shadow-pass':null;
  const view=new T.Matrix4(),frustum=new T.Frustum();
  if(!unsupportedCamera)view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),frustum.setFromProjectionMatrix(view,camera.coordinateSystem,camera.reversedDepth);
  const frame={frame:receipt.frames+1,cameraType:camera?.type??null,fallback,sourceInstances:0,selectedInstances:0,sourceTriangles:0,selectedTriangles:0,countScope:'planned main-pass subset before renderer object culling; not measured GPU submissions',sets:[],restored:false};
  if(diagnostics)frame.camera={projectionMatrix:camera?.projectionMatrix?.toArray(),matrixWorldInverse:camera?.matrixWorldInverse?.toArray(),matrixWorld:camera?.matrixWorld?.toArray(),coordinateSystem:camera?.coordinateSystem,reversedDepth:camera?.reversedDepth,planes:unsupportedCamera?null:frustum.planes.map(p=>[...p.normal.toArray(),p.constant])};
  for(const s of states){
   let why=fallback;
   if(!sourceUnchanged(s))why='source-changed';
   else if(s.mesh.castShadow)why='casts-shadow';
   else if(s.mesh.material.transparent||s.mesh.material.displacementMap||['onBeforeRender','onAfterRender','onBeforeShadow','onAfterShadow'].some(k=>s.mesh[k]!==objectDefaults[k]))why='unsupported-object-state';
   const renderEligible=Boolean(camera?.layers)&&visible(s.mesh,camera);
   if(!why&&!renderEligible)why='not-in-render-list';
   let count=s.mesh.count;
   if(!why){
    if(select(s,frustum,view,camera))receipt.selectionUpdates++;else receipt.selectionCacheHits++;
    count=s.keptCount;context.bindings.push(binding(s.mesh));
    if(count>0&&count<s.count){s.mesh.instanceMatrix=s.drawMatrix;s.mesh.instanceColor=s.drawColor;}
    s.mesh.count=count;
   }
   const selected=renderEligible?count:0;
   frame.sourceInstances+=s.count;frame.selectedInstances+=selected;frame.sourceTriangles+=s.count*s.triangles;frame.selectedTriangles+=selected*s.triangles;
   const item={id:s.id,sourceCount:s.count,selectedCount:selected,drawCount:count,selectionApplied:!why,renderEligible,reason:why,trianglesPerInstance:s.triangles};
   if(diagnostics){
    item.worldMatrix=s.mesh.matrixWorld.toArray();item.keptIds=why?Array.from({length:count},(_,i)=>i):Array.from(s.kept.subarray(0,count));item.excluded=[];
    if(!why)for(let i=0;i<s.count;i++)if(s.rejectedBy[i]>=0)item.excluded.push({id:i,plane:s.rejectedBy[i],maxSupport:s.support[i],margin:s.margin[i]});
   }
   frame.sets.push(item);
  }
  receipt.compactBufferBytes=states.reduce((n,s)=>n+(s.drawMatrix?.array.byteLength??0)+(s.drawColor?.array.byteLength??0),0);
  context.frame=frame;
 }
 function finishContext(context){
  const started=diagnostics&&context.frame?performance.now():0;
  restore(context.bindings);context.bindings=[];
  if(context.frame){context.frame.restored=states.every(s=>s.mesh.instanceMatrix===s.matrix&&s.mesh.instanceColor===s.color&&s.mesh.count===s.count);if(!context.nested)receipt.lastFrame=context.frame;}
  if(context.frame?.diagnosticCpuMs)context.frame.diagnosticCpuMs.restore+=performance.now()-started;
 }
 function attach(r){
  if(renderer)throw Error('instance cull plan already attached');renderer=r;
  if(!enabled&&!diagnostics)return receipt;
  previousRender=r.render;previousBefore=scene.onBeforeRender;previousAfter=scene.onAfterRender;
  beforeHook=function(...args){
   previousBefore.apply(this,args);const context=stack.at(-1);
   if(context?.scene===scene){const started=diagnostics?performance.now():0;prepare(args[2],context);if(diagnostics)context.frame.diagnosticCpuMs={prepare:performance.now()-started,restore:0};}
  };
  afterHook=function(...args){const context=stack.at(-1);if(context?.scene===scene)finishContext(context);previousAfter.apply(this,args);};
  scene.onBeforeRender=beforeHook;scene.onAfterRender=afterHook;
  wrappedRender=function(renderScene,camera,...args){
   if(renderScene!==scene&&!stack.length)return previousRender.call(this,renderScene,camera,...args);
   // Reentrant renders use original instances. Preserve the outer draw bindings
   // without changing their buffers, then resume them after the nested render.
   // WebGLBindingStates compares attribute identity and rebinds the right buffers.
   const originals=stack.flatMap(c=>c.bindings),suspended=originals.map(b=>binding(b.mesh));
   if(suspended.length)restore(originals);
   const context={scene:renderScene,nested:stack.length>0,bindings:[],frame:null};stack.push(context);
   try{return previousRender.call(this,renderScene,camera,...args);}
   finally{finishContext(context);stack.pop();if(suspended.length)restore(suspended);if(renderScene===scene&&!context.nested)receipt.frames++;}
  };
  r.render=wrappedRender;return receipt;
 }
 async function audit({vertices=true}={}){
  if(stack.length)throw Error('instance audit requires a completed render');
  const frame=receipt.lastFrame?structuredClone(receipt.lastFrame):null,summary={...receipt,lastFrame:undefined};
  // Check the compact prefix synchronously before the first hash await: another
  // animation frame must not replace its data while auditing this frame's IDs.
  const prefixes=new Map(states.map(s=>[s.id,selectedAttributeAudit(s,frame?.sets.find(e=>e.id===s.id))]));
  if(frame?.camera){const {projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth}=frame.camera;frame.camera.sha256=await sha256([JSON.stringify({projectionMatrix,matrixWorldInverse,coordinateSystem,reversedDepth})]);}
  const sources=[];
  for(const s of states){
   const current=await sourceHashes(s,true),initial=s.initialHashes?await s.initialHashes:null,unchanged=sourceUnchanged(s);
   const entry={id:s.id,name:s.mesh.name,count:s.count,triangles:s.count*s.triangles,sha256:current,initialSha256:initial,hashesUnchanged:initial?JSON.stringify(current)===JSON.stringify(initial):null,restored:unchanged,geometrySame:s.mesh.geometry===s.geometry,materialSame:s.mesh.material===s.material,parentSame:s.mesh.parent===s.parent,selectedAttributeAudit:prefixes.get(s.id)};
   const f=frame?.sets.find(e=>e.id===s.id);
   if(vertices&&f?.excluded.length&&frame.camera?.planes){
    const instance=new T.Matrix4(),world=new T.Matrix4(),parentWorld=new T.Matrix4().fromArray(f.worldMatrix),v=new T.Vector3(),p=s.geometry.attributes.position;
    const result={instances:0,vertices:0,violations:0,maxPlaneDistance:-Infinity};
    // Independently check actual source vertices, rather than reusing cached
    // AABBs. A common separating plane excludes every triangle of an instance.
    for(const e of f.excluded){
     instance.fromArray(s.matrix.array,e.id*16);world.multiplyMatrices(parentWorld,instance);const plane=frame.camera.planes[e.plane];let max=-Infinity;
     for(let i=0;i<p.count;i++){
      v.fromBufferAttribute(p,i).applyMatrix4(world);const flat=plane[0]*v.x+plane[2]*v.z+plane[3],d=flat+plane[1]*v.y;
      // Check the original vertex and the zero-height endpoint. Every allowed
      // coastal compression factor in (0, 1] lies on this segment.
      max=Math.max(max,d,v.y<0?flat:-Infinity);result.vertices++;
     }
     if(!(max < -e.margin))result.violations++;result.maxPlaneDistance=Math.max(result.maxPlaneDistance,max);result.instances++;
    }
    entry.excludedVertexAudit=result;
   }
   sources.push(entry);
  }
  return {schema:'v596-static-instance-cull-audit-v1',enabled,diagnostics,scope:'explicit-worldcover-non-shadowing-static-instances',bounds:'affine geometry-AABB support; negative world Y extended through zero',margin:{absolute:MIN_MARGIN,float32Relative:FLOAT_MARGIN},receipt:summary,sources,frame};
 }
 function dispose(){
  if(stack.length)throw Error('cannot dispose instance culling during render');
  if(renderer?.render===wrappedRender)renderer.render=previousRender;
  if(scene.onBeforeRender===beforeHook)scene.onBeforeRender=previousBefore;
  if(scene.onAfterRender===afterHook)scene.onAfterRender=previousAfter;
  disposed=true;
 }
 return {addRoots,capture,attach,audit,dispose,receipt};
}
