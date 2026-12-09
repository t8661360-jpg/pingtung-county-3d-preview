import * as THREE from 'three';
import {dawuHeight} from './dawu-terrain.js';

export const SEROW_SOURCE='https://kgonline.forest.gov.tw/introduction/index.php?parent_id=192';
export const SEROW_TAXON='https://www.tbn.org.tw/taxa/c6b50b1a-8e3b-4729-ba20-73faaf3d9250';
export const SEROW_SHELF=Object.freeze([2.55,-1.17]);

// Original low-poly animal, not a real-world wildlife viewing route.
export function buildDawuSerow(){
 const animal=new THREE.Group();animal.name='臺灣長鬃山羊';
 const [x,z]=SEROW_SHELF;animal.position.set(x,Math.max(dawuHeight(x,z),dawuHeight(x-.17,z),dawuHeight(x+.17,z))+.026,z);
 animal.rotation.y=-.68;
 const matte=c=>new THREE.MeshStandardMaterial({color:c,roughness:.93,metalness:0});
 const coat=matte('#513d35'), mane=matte('#302925'), face=matte('#654e42'), throat=matte('#b4a896'), horn=matte('#272520'), eye=matte('#130d0a');
 const put=(g,m,x,y,z,sx=1,sy=1,sz=1)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.scale.set(sx,sy,sz);o.receiveShadow=true;animal.add(o);return o;};
 const ell=new THREE.SphereGeometry(1,10,7);
 put(ell,coat,0,.39,0,.37,.165,.13);
 put(ell,mane,-.13,.50,0,.245,.055,.103);
 put(ell,coat,.25,.39,0,.115,.15,.11);
 const neck=put(ell,face,-.255,.48,0,.12,.185,.09);neck.rotation.z=-.58;
 put(ell,throat,-.311,.474,0,.058,.103,.084);
 put(ell,face,-.37,.60,0,.133,.091,.082);
 put(ell,coat,-.454,.57,0,.061,.054,.068);
 put(ell,eye,-.505,.576,0,.025,.030,.046);
 const tail=put(ell,coat,.354,.423,0,.09,.047,.034);tail.rotation.z=.56;
 for(const d of [-1,1]){
  const e=put(ell,coat,-.30,.677,d*.062,.095,.030,.035);e.rotation.set(.52*d,0,-.60);
  const h=put(new THREE.ConeGeometry(.036,.149,7),horn,-.340,.725,d*.042);h.rotation.z=-.37;
  put(ell,eye,-.407,.622,d*.072,.016,.012,.0065);
  for(const a of [-.222,.24]){
   const y=d<0?.193:.175,ankle=a+(a>0?-.012:-.009);
   put(new THREE.CylinderGeometry(.036,.025,.29,7),coat,a,y,d*.084).rotation.z=a>0?.12:-.048;
   put(ell,mane,ankle,.027,d*.085,.055,.029,.034);
  }
 }
 return animal;
}
