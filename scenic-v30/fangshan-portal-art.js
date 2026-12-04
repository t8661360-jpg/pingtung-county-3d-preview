import * as T from 'three';
import {sampleRoute} from './county-world-model.js';
export function addFangshanRailEntry(scene,route,portalAt){
 const p=sampleRoute(route,portalAt+.08);if(!p)return null;
 const group=new T.Group();group.name='枋山以東南迴線入山口（遊戲縮景）';group.rotation.y=p.heading;group.position.set(p.x,0,p.z);scene.add(group);
 const standard=(color)=>new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide});
 const block=(w,h,d,x,y,z,material)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;group.add(m);return m;};
 const rock=standard('#829573'),reveal=standard('#8e8f75'),lining=standard('#c0b6a1'),shade=standard('#728f64');
 const opening=1.18, spring=1.36, crown=2.62;
 const shell=new T.Shape();
 shell.moveTo(-3.75,-.03);shell.lineTo(-2.82,1.38);shell.lineTo(-1.97,2.82);shell.lineTo(-.70,3.26);shell.lineTo(.45,3.43);shell.lineTo(1.95,3.01);shell.lineTo(3.10,1.58);shell.lineTo(3.63,-.03);
 shell.lineTo(opening,-.03);shell.lineTo(opening,spring);shell.quadraticCurveTo(opening*.91,crown,0,crown);shell.quadraticCurveTo(-opening*.92,crown,-opening,spring);shell.lineTo(-opening,-.03);shell.closePath();
 const wall=new T.Mesh(new T.ExtrudeGeometry(shell,{depth:3.3,bevelEnabled:false}),rock);wall.receiveShadow=true;wall.castShadow=true;group.add(wall);
 const trim=new T.Shape();trim.moveTo(-1.44,-.01);trim.lineTo(-1.44,1.4);trim.quadraticCurveTo(-1.31,2.88,0,2.88);trim.quadraticCurveTo(1.31,2.88,1.44,1.4);trim.lineTo(1.44,-.01);trim.lineTo(opening,-.01);trim.lineTo(opening,spring);trim.quadraticCurveTo(opening*.91,crown,0,crown);trim.quadraticCurveTo(-opening*.92,crown,-opening,spring);trim.lineTo(-opening,-.01);trim.closePath();
 const face=new T.Mesh(new T.ExtrudeGeometry(trim,{depth:.085,bevelEnabled:false}),lining);face.position.z=-.055;face.castShadow=true;face.receiveShadow=true;group.add(face);
 block(.19,1.30,1.04,-1.40,.66,.22,reveal);block(.19,1.30,1.04,1.40,.66,.22,reveal);
 const shadow=new T.Shape();shadow.moveTo(-opening*.99,-.05);shadow.lineTo(opening*.99,-.05);shadow.lineTo(opening*.99,spring);shadow.quadraticCurveTo(opening*.91,crown,0,crown);shadow.quadraticCurveTo(-opening*.91,crown,-opening*.99,spring);shadow.closePath();
 const darkness=new T.Mesh(new T.ShapeGeometry(shadow),new T.MeshBasicMaterial({color:'#273330',side:T.DoubleSide}));darkness.position.z=.69;group.add(darkness);
 const mound=new T.Mesh(new T.SphereGeometry(1,20,12),rock);mound.position.set(.12,1.13,3.60);mound.scale.set(3.77,2.58,2.68);mound.receiveShadow=true;mound.castShadow=true;group.add(mound);
 for(const [x,y,z,w,h,d] of [[-2.7,.56,2.25,1.61,1.05,2.02],[2.72,.52,2.38,1.58,1.0,1.91],[-2.3,1.91,3.1,1.37,1.27,1.83],[1.84,2.04,3.7,1.51,1.42,1.83]]){
  const hill=new T.Mesh(new T.SphereGeometry(1,16,10),shade);hill.position.set(x,y,z);hill.scale.set(w,h,d);hill.receiveShadow=true;hill.castShadow=true;group.add(hill);
 }

 return {point:[p.x,p.z],direction:p.heading,approach:[-10*Math.sin(p.heading)-5*Math.cos(p.heading),-10*Math.cos(p.heading)+5*Math.sin(p.heading)]};
}
