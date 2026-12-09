import * as THREE from 'three';
import {railLayoutForPoints} from './railway-route.js';

// Keep the external Three Curve API for map/landmark/terrain consumers;
// internally, every metre belongs to an exact straight or circular arc.
export function createRailAlignment(points,stations){
 const layout=railLayoutForPoints(points);
 if(!layout||stations!==layout.stations)throw Error('Expected a built railway layout and its matching stations');
 class RailAlignment extends THREE.Curve{
  getLength(){return layout.length;}
  getPoint(t,target=new THREE.Vector3()){
   const p=layout.sample(t*layout.length);return target.set(p.x,p.y,p.z);
  }
  getPointAt(t,target){return this.getPoint(t,target);}
  getTangent(t,target=new THREE.Vector3()){
   const p=layout.sample(t*layout.length);return target.set(p.tx,p.grade,p.tz).normalize();
  }
  getTangentAt(t,target){return this.getTangent(t,target);}
 }
 return new RailAlignment();
}
