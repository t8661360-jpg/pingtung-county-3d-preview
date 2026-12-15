import * as T from 'three';
import {bounds,pointRingDistance} from './footprint-support-v566.js?v=v566';

// Only these meshes are emitted by addGroundedRoadFinish. Include the actual
// shoulders, bevel joins, bridge slabs and guards, not just a nominal half width.
const ROAD_LAYERS=new Set(['shoulder','asphalt','edges','center','bridgeStructure','bridgeGuards'].map(name=>'道路連續表面-'+name));
const EPS=1e-9;

export function renderedMainRoadClearance(scene,{cell=1}={}){
 if(!(Number.isFinite(cell)&&cell>0))throw Error('invalid road footprint cell');
 const bins=new Map(),layers={},v=new T.Vector3();let triangles=0,meshes=0,valid=true;
 const key=(x,z)=>x+','+z;
 scene.updateMatrixWorld(true);
 scene.traverse(mesh=>{
  if(!ROAD_LAYERS.has(mesh.name))return;
  const p=mesh.geometry?.getAttribute('position'),ix=mesh.geometry?.index;
  if(!mesh.isMesh||mesh.isInstancedMesh||mesh.isBatchedMesh||!p){valid=false;return;}
  const count=ix?.count??p.count;
  if(count%3){valid=false;return;}
  meshes++;layers[mesh.name]=(layers[mesh.name]??0)+1;
  for(let i=0;i<count;i+=3){
   const ring=[];
   for(let j=0;j<3;j++){
    v.fromBufferAttribute(p,ix?ix.getX(i+j):i+j).applyMatrix4(mesh.matrixWorld);
    ring.push([v.x,v.z]);
   }
   if(ring.some(p=>!p.every(Number.isFinite))){valid=false;continue;}
   // A vertical wall projects to a segment; retaining it also covers the outer
   // edge of its slab. Never discard it because its projected area is zero.
   const box=bounds(ring),triangle={ring,box};triangles++;
   for(let x=Math.floor(box[0]/cell);x<=Math.floor(box[2]/cell);x++)
    for(let z=Math.floor(box[1]/cell);z<=Math.floor(box[3]/cell);z++){
     const k=key(x,z);if(!bins.has(k))bins.set(k,[]);bins.get(k).push(triangle);
    }
  }
 });
 const available=valid&&meshes>0&&triangles>0;
 function clear([x,z],radius=0){
  if(!available||![x,z,radius].every(Number.isFinite)||radius<0)return false;
  const r=radius+EPS,seen=new Set();
  for(let i=Math.floor((x-r)/cell);i<=Math.floor((x+r)/cell);i++)
   for(let j=Math.floor((z-r)/cell);j<=Math.floor((z+r)/cell);j++)
    for(const triangle of bins.get(key(i,j))??[]){
     if(seen.has(triangle))continue;seen.add(triangle);
     const [left,top,right,bottom]=triangle.box;
     if(x+r<left||x-r>right||z+r<top||z-r>bottom)continue;
     if(pointRingDistance([x,z],triangle.ring)<=r)return false;
    }
  return true;
 }
 return {available,clear,receipt:{mode:'actual-rendered-main-road-triangles-v596',available,meshes,triangles,layers,cell,worldSpace:true,includesShouldersAndJoins:true,includesBridgeOuterEdges:true}};
}

// Replace only the explicitly supplied main-road reservations for source pond
// placement. Rail, ferries, paths and every other route keep their old envelope.
export function sourcePondTransportClearance({legacyClear,otherClear,roadMesh}){
 if(typeof legacyClear!=='function'||typeof otherClear!=='function')throw Error('invalid pond transport guards');
 return (point,radius)=>roadMesh?.available?
  otherClear(point,radius)&&roadMesh.clear(point,radius):legacyClear(point,radius);
}

// Preserve the previous pond margins and rejection order verbatim. Geometry
// recovery must never bypass water, source buildings, scenery or reserved sites.
export function sourcePondBlocker({transportClear,dryClear,footprints,reserved}){
 return (x,z,r)=>!transportClear([x,z],r+.025)?'transport-envelope':
  !dryClear(x,z,r)?'water-or-hydrographic-envelope':
  !footprints.every(f=>Math.hypot(x-f.x,z-f.z)>r+f.radius+.025)?'existing-scene-footprint':
  !reserved.every(f=>Math.hypot(x-f.point[0],z-f.point[1])>r+f.radius+.025)?'reserved-location':null;
}
