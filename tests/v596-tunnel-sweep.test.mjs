import test from 'node:test';
import assert from 'node:assert/strict';
import {register} from 'node:module';
register('./three-vendor-loader.mjs',import.meta.url);
const T=await import('three');
const {mountOriginalCountyTrain}=await import('../scenic-v30/county-v48-train.js');
const {mountFirstBore}=await import('../scenic-v30/first-bore-art-v596.js');
const {addFangshanRailEntry}=await import('../scenic-v30/fangshan-portal-art.js');
const {plantRailSection}=await import('../scenic-v30/linbian-rail-art.js');
const {geo,railwayPoints,FANGSHAN_PORTAL_WORLD}=await import('../scenic-v30/county-geography.js');
const {measureRoute,sampleRoute}=await import('../scenic-v30/county-world-model.js');
const {firstBore}=await import('../scenic-v30/first-bore-model-v596.js');
const {portalFrame}=await import('../scenic-v30/fangshan-rail-continuation.js');
const {triangleSupportIndex}=await import('../scenic-v30/ground-contact-v560.js');
const {COUNTY_TRAIN_ENVELOPE}=await import('../scenic-v30/train-occlusion-v596.js');

const route=measureRoute(railwayPoints),frame=portalFrame(geo),fit=.1;
const portalAt=route.prefix[route.points.findIndex(p=>Math.hypot(p[0]-FANGSHAN_PORTAL_WORLD[0],p[1]-FANGSHAN_PORTAL_WORLD[1])<1e-8)];
const first=firstBore(route,geo,()=>0),root=new T.Group();
mountFirstBore(root,route,geo,()=>0);
const portal=addFangshanRailEntry(root,route,portalAt);
// Both bores are on the current flat model grade. This also exercises the
// actual inner-sleeve clamp and cut mesh rather than an ideal circular arch.
portal.fittedShoulders(()=>0,()=>0);
root.updateMatrixWorld(true);

function meshTriangles(mesh,ranges){
 const p=mesh.geometry.getAttribute('position'),index=mesh.geometry.index,triangles=[],v=new T.Vector3();
 for(const [start,count] of ranges??[[0,index.count]])for(let i=start;i<start+count;i+=3){
  triangles.push([0,1,2].map(j=>v.fromBufferAttribute(p,index.getX(i+j)).applyMatrix4(mesh.matrixWorld).toArray()));
 }
 return triangles;
}
const firstMesh=root.getObjectByName('枋山一號隧道｜雙洞口與山體示意');
const rim=root.getObjectByName('枋山隧道混凝土拱圈（微縮示意）');
const liner=root.getObjectByName('枋山隧道連續內襯（微縮示意）');
test('Fangshan No. 2 shares the first bore scale and joins the sleeve without a step',()=>{
 assert.equal(portal.opening,first.half);
 assert.equal(portal.crown,first.crown);
 const r=rim.geometry.attributes.position,l=liner.geometry.attributes.position;
 const count=l.count/portal.linerSectionCount;
 assert.equal(r.count,4*count);
 for(let i=0;i<count;i++){
  const inner=new T.Vector3().fromBufferAttribute(r,2*count+2*i);
  const outer=new T.Vector3().fromBufferAttribute(r,2*count+2*i+1);
  assert.ok(Math.abs(inner.distanceTo(outer)-(first.outer-first.half))<1e-7);
  assert.ok(inner.equals(new T.Vector3().fromBufferAttribute(l,i)));
 }
});
const ceilings=[triangleSupportIndex(meshTriangles(firstMesh,firstMesh.userData.tunnelInnerRanges),.12),
 triangleSupportIndex([...meshTriangles(rim,rim.userData.tunnelInnerRanges),...meshTriangles(liner)],.12)];
const normal=yaw=>[Math.sin(yaw),Math.cos(yaw)];
const firstStart=first.rows[0],firstEnd=first.rows.at(-1);
const gates=[{start:[firstStart.x,firstStart.z],end:[firstEnd.x,firstEnd.z],n0:normal(firstStart.yaw),n1:normal(firstEnd.yaw)},
 {start:FANGSHAN_PORTAL_WORLD,end:portal.occlusion.point,n0:normal(frame.heading),n1:normal(frame.heading)}];

function localPoints(car){
 car.updateWorldMatrix(true,true);
 const inverse=car.matrixWorld.clone().invert(),instance=new T.Matrix4(),v=new T.Vector3(),points=new Map();
 car.traverse(mesh=>{
  if(!mesh.isMesh)return;
  const base=new T.Matrix4().multiplyMatrices(inverse,mesh.matrixWorld),p=mesh.geometry.getAttribute('position');
  for(let j=0;j<(mesh.isInstancedMesh?mesh.count:1);j++){
   const matrix=base.clone();if(mesh.isInstancedMesh){mesh.getMatrixAt(j,instance);matrix.multiply(instance);}
   for(let i=0;i<p.count;i++){
    v.fromBufferAttribute(p,i).applyMatrix4(matrix);const point=v.toArray();points.set(point.map(n=>n.toFixed(9)).join(','),point);
   }
  }
 });
 return [...points.values()];
}
const onSide=(point,anchor,n)=>(point[0]-anchor[0])*n[0]+(point[2]-anchor[1])*n[1];
const scheduleStart=1+4*1.82,scheduleEnd=route.length-1;
const legTime=(scheduleEnd-scheduleStart)/2.65*1.5;
function timeAt(at,reverse=false){
 const ratio=reverse?(scheduleEnd-at)/(scheduleEnd-scheduleStart):(at-scheduleStart)/(scheduleEnd-scheduleStart);
 let a=0,b=1;for(let i=0;i<44;i++){const m=(a+b)/2;if(m*m*(3-2*m)<ratio)a=m;else b=m;}
 return (reverse?legTime+2.1:0)+legTime*(a+b)/2;
}
const railScene=new T.Group();
const built=plantRailSection(railScene,route,{surfaceEnd:portalAt+portal.railEnd,
 miniatureAt:()=>fit,scaledTrack:()=>fit,section:d=>({...sampleRoute(route,d),rise:0})},()=>false);

for(const modern of [false,true])test((modern?'modern':'steam')+' five-car mesh sweep clears both rendered bores and never drops a visible tail',()=>{
 const scene=new T.Group();
 const advance=mountOriginalCountyTrain(scene,route,()=>0,{visibleUntil:portalAt+portal.renderEnd-.02,
  occlusion:portal.occlusion,sizeAt:()=>fit,widthAt:()=>1,modern,railTop:built.railTop});
 const cars=scene.getObjectByName('縣圖五節列車').children;
 // An infinite geometric plane also passes behind parts of northern
 // Pingtung. It must not hide those trains before the actual bore segment.
 for(let at=scheduleStart;at<portalAt;at+=3.7){
  const state=advance(timeAt(at));
  assert.equal(state.tunnelOcclusion.hidden,0);
  assert.ok(cars.every(car=>car.visible),'local bore mask must not hide trains elsewhere in the county');
 }
 advance(timeAt(portalAt-.2));
 const points=cars.map(localPoints),v=new T.Vector3();
 for(const list of points)for(const p of list)for(let i=0;i<3;i++){
  assert.ok(p[i]>=COUNTY_TRAIN_ENVELOPE.min[i]-1e-6&&p[i]<=COUNTY_TRAIN_ENVELOPE.max[i]+1e-6,'handoff envelope contains every current rendered vertex');
 }
 const receipts=[];
 const project=p=>{
  let best={distance:Infinity,at:0};
  for(let i=1;i<route.points.length;i++){
   const a=route.points[i-1],b=route.points[i],dx=b[0]-a[0],dz=b[1]-a[1],l=dx*dx+dz*dz;
   const t=Math.max(0,Math.min(1,((p.x-a[0])*dx+(p.z-a[1])*dz)/l));
   const distance=Math.hypot(a[0]+t*dx-p.x,a[1]+t*dz-p.z);
   if(distance<best.distance)best={distance,at:route.prefix[i-1]+t*Math.sqrt(l)};
  }return best.at;
 };
 const limits=[[project(firstStart),project(firstEnd)],[portalAt,portalAt+portal.railEnd]];
 for(let bore=0;bore<2;bore++){
  const [start,end]=limits[bore],gate=gates[bore],receipt={bore:bore+1,frames:0,vertices:0,minCeilingGap:Infinity,minFloorGap:Infinity,missingCeiling:0,hiddenCarFrames:0,chordFits:0,maxChordShift:0};
  for(let at=start-.16;at<=end+4*1.82*fit+.16;at+=.01){
   const state=advance(timeAt(at));receipt.frames++;
   assert.ok(Math.abs(state.front-at)<1e-8);
   assert.equal(state.wheelContact.unresolvedCars,0,'all visible wheels retain rendered rail support '+JSON.stringify({bore,at,contact:state.wheelContact.entries.filter(e=>e.status!=='supported')}));
   for(const c of state.wheelContact.entries)if(c.chordShift>0){receipt.chordFits++;receipt.maxChordShift=Math.max(receipt.maxChordShift,c.chordShift);}
   for(const e of state.tunnelOcclusion.entries){
    assert.equal(cars[e.car].visible,!e.hidden);
    if(e.hidden){assert.ok(e.minDepth>=portal.occlusion.margin-1e-8);receipt.hiddenCarFrames++;}
   }
   for(let i=0;i<cars.length;i++){
    if(!cars[i].visible)continue;
    for(const p of points[i]){
     const point=v.fromArray(p).applyMatrix4(cars[i].matrixWorld).toArray();
     if(onSide(point,gate.start,gate.n0)<1e-5||onSide(point,gate.end,gate.n1)>-1e-5)continue;
     if(bore===1){
      const lateral=(point[0]-gate.start[0])*gate.n0[1]-(point[2]-gate.start[1])*gate.n0[0];
      receipt.minWallGap=Math.min(receipt.minWallGap??Infinity,portal.opening-Math.abs(lateral));
     }
     const ceiling=ceilings[bore](point[0],point[2]);
     if(!Number.isFinite(ceiling)){receipt.missingCeiling++;continue;}
     receipt.vertices++;receipt.minCeilingGap=Math.min(receipt.minCeilingGap,ceiling-point[1]);
     receipt.minFloorGap=Math.min(receipt.minFloorGap,point[1]-.005);
    }
   }
  }
  assert.equal(receipt.missingCeiling,0,'every swept vertex within the bore has an actual inner roof above it');
  assert.ok(receipt.vertices>10000);
  assert.ok(receipt.minCeilingGap>.005,JSON.stringify(receipt));
  assert.ok(receipt.minFloorGap>.01,JSON.stringify(receipt));
  if(bore===1)assert.ok(receipt.minWallGap>.01,JSON.stringify(receipt));
  receipts.push(receipt);
 }
 // The old center cutoff dropped a body still in front of the mask.
 const formerlyHidden=advance(timeAt(portalAt+portal.renderEnd-.019));
 const engine=formerlyHidden.tunnelOcclusion.entries.find(e=>e.car===0);
 assert.ok(engine.minDepth<-.05&&cars[0].visible,'former early-hide position now keeps the exposed tail visible');
 const forwardPositions=cars.map(c=>c.position.toArray());
 const reverse=advance(timeAt(portalAt+portal.renderEnd-.019,true));
 assert.equal(reverse.tunnelOcclusion.entries[0].hidden,false);
 for(let i=0;i<cars.length;i++)assert.ok(cars[i].position.distanceTo(new T.Vector3(...forwardPositions[i]))<1e-8,'reversal preserves the consist and mask transition');
 const gone=advance(timeAt(portalAt+portal.railEnd+4*1.82*fit+.16));
 assert.equal(gone.tunnelOcclusion.hidden,5);
 console.log('V5.96 swept tunnel meshes',JSON.stringify({modern,localMeshVertices:points.map(p=>p.length),receipts,formerHideMinDepth:engine.minDepth,railExtension:portal.handoff.hiddenRailLength,coverage:'current model meshes on current local flat grade; not surveyed or physical dynamic clearance'}));
});
