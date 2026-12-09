import * as T from 'three';
import {packStaticPrimitives} from './static-primitive-pack-v587.js';
// Only explicitly enrolled, same-parent opaque primitive meshes. Preserve
// original material, shadow flags, exact local vertex order and UVs.
export function batchWaterfrontPrimitives(parent,meshes,name){
 const count=meshes.length,fail=reason=>({name,original:count,batches:count,removed:0,status:'retained',reason});
 if(count<2)return fail('fewer-than-two');
 const first=meshes[0],material=first.material,anchor=first.position.clone();
 if(new Set(meshes).size!==count||!material||material.transparent||Array.isArray(material)||
   meshes.some(m=>m.parent!==parent||m.material!==material||m.castShadow!==first.castShadow||m.receiveShadow!==first.receiveShadow||
    m.customDepthMaterial||m.customDistanceMaterial||m.renderOrder!==first.renderOrder||m.visible!==first.visible||
    m.layers.mask!==first.layers.mask||m.geometry.morphAttributes.position||
    !m.geometry.index||Object.keys(m.geometry.attributes).sort().join(',')!=='normal,position,uv'||
    m.geometry.drawRange.start!==0||m.geometry.drawRange.count<m.geometry.index.count))return fail('unsupported-mesh-state');
 const transformed=[],expected=[],expectedNormals=[],v=new T.Vector3(),nm=new T.Matrix3();let triangles=0;
 for(const mesh of meshes){
  mesh.updateMatrix();
  const g=mesh.geometry,p=g.attributes.position,n=g.attributes.normal,uv=g.attributes.uv,ix=g.index;
  if(p.itemSize!==3||n.itemSize!==3||uv.itemSize!==2||p.count!==n.count||p.count!==uv.count)return fail('attribute-shape');
  const local=mesh.matrix.clone();local.elements[12]-=anchor.x;local.elements[13]-=anchor.y;local.elements[14]-=anchor.z;
  nm.getNormalMatrix(mesh.matrix);
  for(let i=0;i<p.count;i++){
   v.fromBufferAttribute(p,i).applyMatrix4(mesh.matrix);expected.push(v.x,v.y,v.z);
   v.fromBufferAttribute(n,i).applyNormalMatrix(nm);expectedNormals.push(v.x,v.y,v.z);
  }
  const baked=g.clone();baked.applyMatrix4(local);
  transformed.push({position:baked.attributes.position.array,normal:baked.attributes.normal.array,uv:baked.attributes.uv.array,index:baked.index.array});
  triangles+=ix.count/3;baked.dispose();
 }
 const packed=packStaticPrimitives(transformed);
 if(!packed||packed.triangles!==triangles)return fail('invalid-packed-topology');
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(packed.position,3));g.setAttribute('normal',new T.BufferAttribute(packed.normal,3));g.setAttribute('uv',new T.BufferAttribute(packed.uv,2));g.setIndex(new T.BufferAttribute(packed.index,1));
 const batch=new T.Mesh(g,material);batch.position.copy(anchor);batch.castShadow=first.castShadow;batch.receiveShadow=first.receiveShadow;batch.visible=first.visible;batch.renderOrder=first.renderOrder;batch.layers.mask=first.layers.mask;batch.name=name;batch.updateMatrix();
 let maxVertexError=0,maxNormalError=0;
 for(let i=0;i<packed.vertices;i++){
  v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(batch.matrix);maxVertexError=Math.max(maxVertexError,Math.hypot(v.x-expected[i*3],v.y-expected[i*3+1],v.z-expected[i*3+2]));
  v.fromBufferAttribute(g.attributes.normal,i);maxNormalError=Math.max(maxNormalError,Math.hypot(v.x-expectedNormals[i*3],v.y-expectedNormals[i*3+1],v.z-expectedNormals[i*3+2]));
 }
 if(!Number.isFinite(maxVertexError)||!Number.isFinite(maxNormalError)||maxVertexError>2e-6||maxNormalError>2e-6){g.dispose();return fail('transformed-vertex-or-normal-mismatch');}
 g.computeBoundingBox();g.computeBoundingSphere();
 parent.add(batch);
 for(const mesh of meshes){parent.remove(mesh);mesh.geometry.dispose();}
 return {name,original:count,batches:1,removed:count-1,status:'batched',triangles,vertices:packed.vertices,maxVertexError,maxNormalError,castShadow:batch.castShadow,receiveShadow:batch.receiveShadow,sameMaterial:true};
}
