import * as T from './vendor/three/build/three.module.min.js';

// Greenbelt tiles are static, translation-only children of the county scene.
// Rebase each existing Float32 translation once. The linear part is unchanged,
// so the translation error is also the error at every corner of the geometry.
export function buildTrunkGroups(scene,roots){
 const bins=new Map(),groups=[];
 for(const m of roots){
  if(m.parent!==scene||!m.isInstancedMesh||m.name!=='原創綠帶同材質樹木分區實例'||
     m.geometry.type!=='CylinderGeometry'||!m.material.isMeshStandardMaterial||
     m.material.transparent||m.instanceColor||m.morphTexture||!m.frustumCulled||
     !m.scale.equals(new T.Vector3(1,1,1))||!m.quaternion.equals(new T.Quaternion()))continue;
  const x=Math.floor(m.position.x/48)*48+24,z=Math.floor(m.position.z/48)*48+24;
  const key=[x,z,m.geometry.id,m.material.id,m.receiveShadow,m.layers.mask,m.renderOrder].join('/');
  if(!bins.has(key))bins.set(key,{x,z,tiles:[]});
  bins.get(key).tiles.push(m);
 }
 for(const {x,z,tiles} of bins.values()){
  if(tiles.length<2)continue;
  const first=tiles[0],count=tiles.reduce((sum,m)=>sum+m.count,0);
  const batch=new T.InstancedMesh(first.geometry,first.material,count);
  batch.position.set(x,0,z);
  batch.castShadow=false;batch.receiveShadow=first.receiveShadow;
  batch.layers.mask=first.layers.mask;batch.renderOrder=first.renderOrder;
  batch.frustumCulled=false;batch.visible=false;
  batch.name='鳥瞰綠帶樹幹';
  const dst=batch.instanceMatrix.array;
  let cursor=0,error=0;
  for(const m of tiles){
   const src=m.instanceMatrix.array;
   for(let i=0;i<m.count;i++,cursor+=16){
    const offset=i*16;
    dst.set(src.subarray(offset,offset+16),cursor);
    const a=src[offset+12]+m.position.x-x,b=src[offset+13]+m.position.y,c=src[offset+14]+m.position.z-z;
    dst[cursor+12]=a;dst[cursor+13]=b;dst[cursor+14]=c;
    error=Math.max(error,Math.hypot(a-dst[cursor+12],b-dst[cursor+13],c-dst[cursor+14]));
   }
  }
  if(!(error<=2e-6)){batch.dispose();continue;}
  scene.add(batch);
  groups.push({batch,tiles,error});
 }
 return groups;
}

export function mountTrunkBatches(scene,roots,renderer,camera,enabled){
 const groups=enabled?buildTrunkGroups(scene,roots):[];
 const receipt={enabled,groups:groups.length,tiles:0,instances:0,maxError:0,saved:0};
 const replacements=new Map(),view=new T.Matrix4(),frustum=new T.Frustum();
 for(const {batch,tiles,error} of groups){
  receipt.tiles+=tiles.length;receipt.instances+=batch.count;
  receipt.maxError=Math.max(receipt.maxError,error);
  for(const tile of tiles)replacements.set(tile,batch);
 }
 if(groups.length){
  // Keep the original objects in the shadow list. Only suppress a tile at
  // submission time for this specific camera when its replacement is ready.
  const direct=renderer.renderBufferDirect;
  renderer.renderBufferDirect=function(cam,sc,g,mat,obj,group){
   if(cam===camera&&sc===scene&&obj.isInstancedMesh&&replacements.get(obj)?.visible)return;
   return direct.call(this,cam,sc,g,mat,obj,group);
  };
 }
 function update(overview){
  if(!groups.length||(!overview&&!receipt.saved))return;
  if(overview){
   camera.updateMatrixWorld();
   view.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
   frustum.setFromProjectionMatrix(view,camera.coordinateSystem,camera.reversedDepth);
  }
  receipt.saved=0;
  for(const {batch,tiles} of groups){
   batch.visible=overview&&tiles.every(m=>m.visible&&m.parent===scene&&m.material.visible&&
    m.layers.test(camera.layers)&&frustum.intersectsObject(m));
   if(batch.visible)receipt.saved+=tiles.length-1;
  }
 }
 return {receipt,update};
}
