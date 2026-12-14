// Exact V4.8 locomotive and passenger-car geometry, with a county-track adapter.
import * as THREE from 'three';
import {makeCountyShuttle} from './v541-train-motion.js';
import {sampleRoute} from './county-world-model.js';
import {wheelLocalX,nominalTrainHeight} from './rail-contact-v565.js?v=v565';
import {treadPolygon,fitRailTreads,axleHeadingDelta,preferRailPose} from './rail-tread-v576.js?v=v576';
import {groupStaticBoxes,batchCounts} from './static-box-batches-v577.js?v=v577';
import {occlusionDepths} from './train-occlusion-v596.js';
export function mountOriginalCountyTrain(world,route,trackRise=()=>0,{visibleUntil=Infinity,occlusion=null,widthAt=()=>1,sizeAt=()=>1,stations=[],modern=false,railTop=()=>NaN}={}) {
 const metal=new THREE.MeshStandardMaterial({color:0x536c71,metalness:.48,roughness:.43});
 const sleepers=new THREE.MeshStandardMaterial({color:0x9b775a,roughness:.91});
 const concrete=new THREE.MeshStandardMaterial({color:0xd8d4bf,roughness:.83});
 const ballast=new THREE.MeshStandardMaterial({color:0xb9ae94,roughness:.98});
 const gold=new THREE.MeshStandardMaterial({color:0xe6b96c,roughness:.7});
 const cream=new THREE.MeshStandardMaterial({color:0xfff4d7,roughness:.8});
 const teal=new THREE.MeshStandardMaterial({color:0x3d9a91,roughness:.55});
 const glass=new THREE.MeshStandardMaterial({color:0x84cbd7,metalness:.1,roughness:.28});
 const red=new THREE.MeshStandardMaterial({color:0xcf6c57,roughness:.7});
 const blue=new THREE.MeshStandardMaterial({color:0x2563a6,roughness:.52}),silver=new THREE.MeshStandardMaterial({color:0xe1e8e6,roughness:.46,metalness:.20}),lamp=new THREE.MeshBasicMaterial({color:0xffedba});
 const stationWood=new THREE.MeshStandardMaterial({color:0x956a4e,roughness:.87});
 const slate=new THREE.MeshStandardMaterial({color:0x63778a,roughness:.78});
 const parkGreen=new THREE.MeshStandardMaterial({color:0x7ead83,roughness:.92});
 const add=(parent,geo,material,x=0,y=0,z=0)=>{const m=new THREE.Mesh(geo,material);m.position.set(x,y,z);parent.add(m);return m};
 const boxPlans=new Map(),unitBox=new THREE.BoxGeometry(1,1,1),stamp=new THREE.Object3D(),staticCounts=[];
 const cube=(p,w,h,d,m,x=0,y=0,z=0)=>{if(!boxPlans.has(p))boxPlans.set(p,[]);boxPlans.get(p).push({material:m,size:[w,h,d],center:[x,y,z]});};
 function mountCarBoxes(car){
  const groups=groupStaticBoxes(boxPlans.get(car)??[]),stats=batchCounts(groups);
  for(const {material,boxes} of groups){
   if(boxes.length===1){const {size,center}=boxes[0],mesh=new THREE.Mesh(unitBox,material);mesh.position.set(...center);mesh.scale.set(...size);car.add(mesh);continue;}
   const mesh=new THREE.InstancedMesh(unitBox,material,boxes.length);mesh.name='train-body-static-box-batch';
   boxes.forEach(({size,center},i)=>{stamp.position.set(...center);stamp.scale.set(...size);stamp.updateMatrix();mesh.setMatrixAt(i,stamp.matrix);});
   mesh.instanceMatrix.needsUpdate=true;mesh.computeBoundingSphere();car.add(mesh);
  }
  boxPlans.delete(car);staticCounts.push(stats);
 }
 // Five-part steam consist: one steam locomotive and four passenger carriages.
 const train=new THREE.Group();train.name='縣圖五節列車';world.add(train);
 const carriages=[],wheels=[],wheelSets=[],wheelVector=new THREE.Vector3();
 const charcoal=new THREE.MeshStandardMaterial({color:0x333e42,metalness:.2,roughness:.7});
 const copper=new THREE.MeshStandardMaterial({color:0xa87042,metalness:.45,roughness:.5});
 const smokeMat=new THREE.MeshStandardMaterial({color:0xe4e3d7,transparent:true,opacity:.52,depthWrite:false});
 const smoke=[];
 for(let i=0;i<5;i++){
  const car=new THREE.Group();train.add(car);carriages.push(car);
  const isEngine=i===0,isTender=false,carWheels=[];wheelSets.push(carWheels);
  if(modern){
   cube(car,.46,.42,.74,silver,0,.35,0);cube(car,.51,.085,.79,slate,0,.605,0);cube(car,.468,.09,.735,blue,0,.29,0);cube(car,.472,.026,.73,gold,0,.235,0);cube(car,.29,.045,.31,silver,0,.667,.05);for(const z of [-.05,.04,.13])cube(car,.20,.007,.022,charcoal,0,.692,z);cube(car,.49,.045,.74,charcoal,0,.145,0);
   for(const x of [-.237,.237]){for(const z of [-.22,0,.22])cube(car,.015,.145,.132,glass,x,.43,z);for(const z of [-.30,.30]){cube(car,.016,.25,.085,blue,x,.36,z);cube(car,.019,.095,.049,glass,x,.43,z);}for(const z of [-.20,.20])cube(car,.018,.08,.10,charcoal,x,.17,z);}
   if(i===0||i===4){const end=i===0?-1:1;cube(car,.40,.23,.024,blue,0,.42,end*.378);cube(car,.32,.13,.028,glass,0,.47,end*.394);cube(car,.32,.024,.031,gold,0,.35,end*.395);for(const x of [-.13,.13])cube(car,.055,.052,.025,lamp,x,.28,end*.407);}
  }else if(isEngine){
   cube(car,.46,.34,.7,charcoal,0,.34,0);
   const boiler=add(car,new THREE.CylinderGeometry(.20,.20,.58,12),charcoal,0,.44,-.08);boiler.rotation.x=Math.PI/2;
   cube(car,.46,.39,.23,teal,0,.49,.32);
   cube(car,.51,.075,.32,gold,0,.74,.32);
   cube(car,.16,.3,.16,charcoal,0,.77,-.20);
   add(car,new THREE.ConeGeometry(.16,.17,10),copper,0,.93,-.20);
   cube(car,.38,.15,.11,red,0,.25,-.43);
   add(car,new THREE.SphereGeometry(.08,9,7),gold,0,.42,-.46);
  }else if(isTender){
   cube(car,.44,.30,.65,teal,0,.34,0);
   cube(car,.40,.11,.5,charcoal,0,.56,0);
   for(const z of [-.17,0,.17])add(car,new THREE.SphereGeometry(.11,8,6),charcoal,0,.65,z);
  }else{
   cube(car,.46,.42,.74,i%2?cream:teal,0,.35,0);
   cube(car,.51,.1,.79,i%2?teal:gold,0,.62,0);
   for(const x of [-.237,.237])for(const z of [-.22,0,.22])cube(car,.015,.16,.14,glass,x,.43,z);
   cube(car,.49,.045,.74,copper,0,.18,0);
  }
  for(const z of [-.25,.25])for(const x of [-.245,.245]){
   const wheel=add(car,new THREE.CylinderGeometry((isEngine&&!modern)?.13:.09,(isEngine&&!modern)?.13:.09,.05,12),charcoal,x,.14,z);
   wheel.rotation.z=Math.PI/2;wheels.push(wheel);carWheels.push({mesh:wheel,side:Math.sign(x),radius:(isEngine&&!modern)?.13:.09,tread:treadPolygon((isEngine&&!modern)?.13:.09,12)});
  }
  if(i<4)cube(car,.09,.055,.14,metal,0,.20,.44);
  mountCarBoxes(car);
 }

 // Capture bounds from the actual rendered meshes once, before carriage scale
 // and animation. Instanced body boxes must participate in visibility too.
 const localBounds=carriages.map(car=>{
  car.updateWorldMatrix(true,true);
  const inverse=car.matrixWorld.clone().invert(),box=new THREE.Box3(),local=new THREE.Matrix4(),instance=new THREE.Matrix4();
  car.traverse(mesh=>{
   if(!mesh.isMesh||!mesh.geometry)return;
   mesh.geometry.computeBoundingBox();
   local.multiplyMatrices(inverse,mesh.matrixWorld);
   if(mesh.isInstancedMesh)for(let j=0;j<mesh.count;j++){
    mesh.getMatrixAt(j,instance);box.union(mesh.geometry.boundingBox.clone().applyMatrix4(local.clone().multiply(instance)));
   }else box.union(mesh.geometry.boundingBox.clone().applyMatrix4(local));
  });
  const min=box.min.toArray(),max=box.max.toArray();
  return {min,max,radius:Math.hypot(...max.map((n,i)=>Math.max(Math.abs(n),Math.abs(min[i]))))};
 });
 if(occlusion&&(!Number.isFinite(occlusion.startAt)||!occlusionDepths(localBounds[0],new THREE.Matrix4().elements,occlusion)))throw Error('Invalid train occlusion plane');
 if(occlusion){const length=Math.hypot(...occlusion.normal);occlusion={...occlusion,normal:occlusion.normal.map(n=>n/length),margin:occlusion.margin??0};}
 const staticBodyBatching={mode:'per-car-exact-material-local-boxes',carriages:staticCounts.length,entries:staticCounts,...Object.fromEntries(['boxes','batches','removedBoxMeshes','triangles','instances'].map(k=>[k,staticCounts.reduce((n,s)=>n+s[k],0)])),wheelMeshes:wheels.length,positionsUnchanged:true};
 for(const car of carriages)car.scale.setScalar(2.05);
 const gap=1.82,span=gap*4,travel=Math.max(0,route.length-span-2);
 const schedule=makeCountyShuttle(route,stations,{start:1+span,end:1+span+travel,speed:2.65});
 return clock=>{
  const pose=schedule?.pose(clock)??{at:1+span,direction:1,station:null,next:null};
  const front=pose.at;
  // Keep consist order and orientation fixed on the track, including reversals.
  // Reversing the locomotive direction must not teleport the passenger cars.
  let at=front;const contact=[],occlusionEntries=[];
  for(const [i,car] of carriages.entries()){
   if(i){const prior=at,first=prior-gap*sizeAt(prior);at=prior-gap*(sizeAt(prior)+sizeAt(first))*.5;}
   const p=sampleRoute(route,at);if(!p||(!occlusion&&at>visibleUntil)){car.visible=false;continue;}
   const fit=sizeAt(at),w=widthAt(at),set=wheelSets[i],radius=set[0].radius;car.visible=true;car.scale.set(2.05*w*fit,2.05*fit,2.05*fit);
   for(const entry of set)entry.mesh.position.x=wheelLocalX(entry.side,w);
   const axle=.25*2.05*fit,frontRise=trackRise(Math.min(route.length,at+axle)),backRise=trackRise(Math.max(0,at-axle)),pitch=Math.atan2(frontRise-backRise,2*axle);
   car.position.set(p.x,nominalTrainHeight(trackRise(at),fit,radius),p.z);car.rotation.set(pitch,p.heading+Math.PI,0,'YXZ');
   // Far behind the mask, the bounding sphere is independent of wheel-fit yaw
   // and all possible body orientations. Skip unnecessary hidden tread work.
   if(occlusion&&at>=occlusion.startAt){
    const bounds=localBounds[i],sphere=2.05*fit*Math.max(1,w)*bounds.radius+.12*fit;
    const centerDepth=(p.x-occlusion.point[0])*occlusion.normal[0]+(p.z-occlusion.point[1])*occlusion.normal[1];
    if(centerDepth-sphere>=occlusion.margin){
     car.updateWorldMatrix(true,true);
     const depth=occlusionDepths(bounds,car.matrixWorld.elements,occlusion);car.visible=false;occlusionEntries.push({car:i,at,...depth});continue;
    }
   }
   const assess=()=>{car.updateWorldMatrix(true,true);const groups=set.map(({mesh,tread})=>tread.map(q=>{wheelVector.set(...q).applyMatrix4(mesh.matrixWorld);return [wheelVector.x,wheelVector.y,wheelVector.z];}));return fitRailTreads(groups,railTop,{band:Math.min(.012,Math.max(.002,.025*fit))});};
   let evidence=assess();const initialStatus=evidence.status,initialMatched=evidence.matched,initialMaxGap=evidence.maxGap??null;let yawCorrection=0,chordShift=0;
   if(evidence.status!=='supported'||evidence.maxGap>.002){
    const back=sampleRoute(route,Math.max(0,at-axle)),forward=sampleRoute(route,Math.min(route.length,at+axle)),delta=axleHeadingDelta(p.heading,back,forward);
    if(Math.abs(delta)>.001){car.rotation.set(pitch,p.heading+Math.PI+delta,0,'YXZ');const trial=assess();
     if(preferRailPose(evidence,trial)){evidence=trial;yawCorrection=delta;}else{car.rotation.set(pitch,p.heading+Math.PI,0,'YXZ');car.updateWorldMatrix(true,true);}
    }
    // A rigid wheelbase spans the chord of a curved track. Yaw alone leaves
    // both axles beside a narrow rail head when the body stays on the arc.
    // Try the actual axle midpoint, with a bounded displacement, and retain
    // it only when all four rendered treads gain a better supported fit.
    const sx=(back.x+forward.x)*.5-p.x,sz=(back.z+forward.z)*.5-p.z;
    const offset=Math.hypot(sx,sz),savedYaw=car.rotation.y;
    if(offset>1e-7&&offset<=.12*fit){
     car.position.x=p.x+sx;car.position.z=p.z+sz;car.rotation.set(pitch,p.heading+Math.PI+delta,0,'YXZ');
     const trial=assess();
     if(preferRailPose(evidence,trial)){evidence=trial;yawCorrection=delta;chordShift=offset;}
     else{car.position.x=p.x;car.position.z=p.z;car.rotation.set(pitch,savedYaw,0,'YXZ');car.updateWorldMatrix(true,true);}
    }
   }
   if(evidence.status==='supported'){car.position.y+=evidence.shift;car.updateWorldMatrix(true,true);}
   if(occlusion&&at>=occlusion.startAt){
    const depth=occlusionDepths(localBounds[i],car.matrixWorld.elements,occlusion);
    car.visible=!depth.hidden;occlusionEntries.push({car:i,at,...depth});
    if(!car.visible)continue;
   }
   contact.push({car:i,...evidence,initialStatus,initialMatched,initialMaxGap,yawCorrection,chordShift});
  }
  return {front,staticBodyBatching,frontY:carriages[0].visible?carriages[0].position.y:nominalTrainHeight(trackRise(front),sizeAt(front),modern?.09:.13),visible:carriages.some(c=>c.visible),direction:pose.direction,station:pose.station,next:pose.next,tunnelOcclusion:occlusion?{mode:'whole-rendered-car-bounds',hidden:occlusionEntries.filter(e=>e.hidden).length,entries:occlusionEntries}:null,wheelContact:{mode:'rendered-railhead-faceted-tread-v576',cars:contact.length,wheels:contact.length*4,matched:contact.reduce((n,c)=>n+c.matched,0),unmatched:contact.reduce((n,c)=>n+c.unmatched,0),supportedCars:contact.filter(c=>c.status==='supported').length,unresolvedCars:contact.filter(c=>c.status!=='supported').length,entries:contact}};
 };
}
