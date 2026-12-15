// Qingdao Street vignette, not surveyed buildings. Keep world-space walking clearance.
export const villageScale=.30;
const houses=[[-1.84,-.5],[1.84,-.5]];
export function outsideVillage(x,z,origin,margin=.12){
 return !origin||houses.every(([u,v])=>Math.abs(x-origin[0]-u*villageScale)>1.37*villageScale+margin||
  Math.abs(z-origin[1]-v*villageScale)>1.04*villageScale+margin);
}
export function villageModel(T,mat,origin){
 const g=new T.Group();
 g.position.set(origin[0],0,origin[1]);
 g.scale.setScalar(villageScale);
 const box=(w,h,d,x,y,z,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(color));m.position.set(x,y,z);g.add(m);return m;};
 box(6.52,.075,4.05,0,.037,.05,'#b2af80');
 box(.63,.02,3.54,0,.084,.14,'#e4cfa4');
 for(const [x,z] of houses){
  box(2.50,.19,1.94,x,.13,z,'#965f43');
  box(2.29,.85,1.70,x,.645,z,'#e2cda7');
  box(2.34,.33,1.73,x,.39,z,'#7a5541');
  // Three-sided prism: local +Z points up, eaves at 1.065 and ridge at 1.50.
  const roof=new T.Mesh(new T.CylinderGeometry(1,1,2.68,3),mat('#3f3b36'));
  roof.rotation.set(-Math.PI/2,0,Math.PI/2);
  roof.scale.set(1.12,1,.29);
  roof.position.set(x,1.21,z);g.add(roof);
  box(2.62,.055,.1,x,1.51,z,'#504842');
  box(.56,.66,.05,x,.53,z+.865,'#705844');
  for(const side of [-1,1])box(.48,.35,.06,x+side*.72,.71,z+.865,'#9b8060');
  box(2.2,.25,.12,x,.195,1.72,'#995e46');
  for(const a of [-1.04,1.04])box(.16,.35,.18,x+a,.24,1.72,'#bb8460');
 }
 return g;
}
