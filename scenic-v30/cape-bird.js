import * as T from 'three';
const mat=(color)=>new T.MeshStandardMaterial({color,roughness:.9});
export const CAPE_BIRD_INFO=Object.freeze({
 name:'烏頭翁',
 note:'臺灣特有留鳥，恆春半島有紀錄。黑頭、白頰和嘴角橙斑是辨識線索；遊戲縮景不保證現地遇見。',
 url:'https://www.taiwan.nps.gov.tw/home/zh-tw/eco-gallery/21310'
});
/** A miniature bird on a planted perch; park-scale gesture, not a population simulation. */
export function placeCapeBird(scene,point,groundY=0){
 const shrub=new T.Group();shrub.position.set(point[0],groundY,point[1]);scene.add(shrub);
 function part(owner,geo,color,x,y,z,sx=1,sy=1,sz=1){
  const m=new T.Mesh(geo,mat(color));m.scale.set(sx,sy,sz);m.position.set(x,y,z);owner.add(m);return m;
 }
 const ball=new T.SphereGeometry(1,10,8);
 const rod=new T.CylinderGeometry(.038,.06,.8,6);
 const branch=part(shrub,rod,'#876d51',0,.4,0);branch.rotation.z=-.42;
 const leaves=part(shrub,new T.IcosahedronGeometry(1,1),'#748b53',-.3,.48,-.17,.55,.38,.41);
 part(shrub,new T.IcosahedronGeometry(1,0),'#4f754c',.28,.28,.21,.39,.27,.38);
 const bird=new T.Group();bird.position.set(.16,.80,0);shrub.add(bird);
 const torso=part(bird,ball,'#7b7956',0,.19,0,.153,.145,.258);
 part(bird,ball,'#e8e3cf',0,.16,.060,.131,.116,.197);
 const head=new T.Group();head.position.set(0,.28,.19);bird.add(head);
 part(head,ball,'#272e2a',0,.007,.003,.103,.105,.108);
 part(head,ball,'#e7e4cf',0,-.042,.015,.099,.055,.080);
 const beak=part(head,new T.ConeGeometry(.036,.109,7),'#3f443d',0,-.006,.140);beak.rotation.x=Math.PI/2;
 for(const d of [-1,1]){
  part(head,ball,'#fff4dc',d*.074,-.017,.031,.025,.049,.064);
  part(head,ball,'#e5983d',d*.039,-.018,.098,.017,.016,.018);
  part(head,ball,'#141d19',d*.086,.025,.057,.016,.016,.012);
  const wing=part(bird,ball,'#59634e',d*.118,.177,-.055,.050,.092,.207);wing.rotation.y=d*.10;
  part(bird,new T.CylinderGeometry(.014,.014,.075,5),'#323b2e',d*.06,.037,0);
 }
 const tail=part(bird,ball,'#555f49',0,.177,-.245,.102,.033,.19);tail.rotation.x=-.17;
 function update(clock,near,reduced){
  shrub.visible=near;
  if(!near)return;
  bird.rotation.y=reduced?.24:.24+Math.sin(clock*.58)*.17;
  head.rotation.y=reduced?0:Math.sin(clock*.92)*.20;
  head.rotation.x=reduced?0:Math.sin(clock*.7)*.06;
  torso.scale.y=reduced?.145:.145+Math.sin(clock*2.4)*.006;
 }
 return {update};
}
