import * as T from 'three';
const std=(color,roughness=.86)=>new T.MeshStandardMaterial({color,roughness});
const place=new T.Object3D(),forward=new T.Vector3(0,0,1);
function batched(scene,items,material){
 if(!items.length)return null;
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),material,items.length);
 for(const [i,p] of items.entries()){
  place.position.set(...p.at);place.scale.set(...p.scale);
  if(p.dir)place.quaternion.setFromUnitVectors(forward,new T.Vector3(...p.dir).normalize());else place.rotation.set(0,p.yaw??0,0);
  place.updateMatrix();mesh.setMatrixAt(i,place.matrix);
 }
 mesh.castShadow=true;mesh.receiveShadow=true;mesh.instanceMatrix.needsUpdate=true;scene.add(mesh);return mesh;
}
export function plantRailSection(scene,route,profile,mayPlacePier){
 const ball=[],rails=[],ties=[],piers=[],deck=[],sides=[];
 const cut=Array.from(new Set([0,route.length,...route.prefix,profile.rampStart,profile.rampTop,profile.rampDown,profile.rampEnd,profile.riverStart,profile.riverEnd]));
 const stops=cut.sort((a,b)=>a-b);
 for(let i=1;i<stops.length;i++){
  const s=stops[i-1],t=stops[i],count=Math.max(1,Math.ceil((t-s)/1.35));
  for(let j=0;j<count;j++){
   const a=profile.section(s+(t-s)*j/count),b=profile.section(s+(t-s)*(j+1)/count);if(!a||!b)continue;
   const dx=b.x-a.x,dz=b.z-a.z,dy=b.rise-a.rise,l=Math.hypot(dx,dz,dy),flat=Math.hypot(dx,dz);
   if(l<.018||flat<.018)continue;
   const u=-dz/flat,v=dx/flat,x=(a.x+b.x)/2,z=(a.z+b.z)/2,y=(a.rise+b.rise)/2;
   const dir=[dx,dy,dz];
   ball.push({at:[x,y+.186,z],scale:[.91,.09,l+.035],dir});
   for(const sign of [-1,1])rails.push({at:[x+sign*u*.19,y+.255,z+sign*v*.19],scale:[.057,.074,l+.04],dir});
   if(y>.28){
    deck.push({at:[x,y+.054,z],scale:[1.08,.209,l+.043],dir});
    for(const sign of [-1,1])sides.push({at:[x+sign*u*.505,y+.215,z+sign*v*.505],scale:[.059,.172,l+.032],dir});
   }
  }
 }
 for(let d=.42;d<route.length;d+=.96){
  const q=profile.section(d);if(q)ties.push({at:[q.x,q.rise+.226,q.z],scale:[.80,.053,.153],yaw:q.heading});
 }
 for(let d=profile.rampStart+.62;d<profile.rampEnd;d+=1.92){
  const a=profile.section(d);if(!a||a.rise<.32||!mayPlacePier(a.x,a.z,.34))continue;
  // Leave a visible navigation span near the center of the observed bridge.
  const riverMid=(profile.riverStart+profile.riverEnd)/2;
  if(Math.abs(d-riverMid)<.58)continue;
  piers.push({at:[a.x,(a.rise+.043)/2-.07,a.z],scale:[.36,a.rise+.19,.39],yaw:a.heading});
  piers.push({at:[a.x,a.rise-.075,a.z],scale:[.93,.15,.47],yaw:a.heading});
 }
 batched(scene,ball,std('#756458'));batched(scene,rails,std('#d7d4c2',.48));
 batched(scene,ties,std('#896b4e'));batched(scene,deck,std('#bbb4a2'));
 batched(scene,sides,std('#c9c2ab'));batched(scene,piers,std('#aaa692'));
 return {ties:ties.length,piers:Math.floor(piers.length/2),deck:deck.length};
}
export function addLinbianStation(scene,profile){
 const g=new T.Group(),a=profile.section(profile.station);
 g.position.set(a.x,0,a.z);g.rotation.y=a.heading;scene.add(g);
 const block=(x,y,z,w,h,l,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),std(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;g.add(m);return m;};
 const rise=a.rise;
 block(-1.02,.13,.01,1.45,.25,2.81,'#c0b39b');
 block(-1.03,.67,.02,1.33,.89,2.60,'#ddd4bd');
 block(-1.03,rise+.21,.02,1.09,.22,2.85,'#dfccac');
 block(-1.11,rise+.99,0,1.39,.135,2.78,'#779e99');
 for(const z of [-1.09,-.35,.35,1.09])block(-1.06,rise+.68,z,.16,.64,.107,'#878d7f');
 // Alternating shallow metal tiles echo, rather than reproduce, the documented fish-scale cladding.
 const tile=new T.CylinderGeometry(.14,.14,.045,6);
 for(let row=0;row<3;row++)for(let k=0;k<9;k++){
  const m=new T.Mesh(tile,std(['#76a39d','#90b0a5','#c9bd96'][(row+k)%3]));
  m.rotation.z=Math.PI/2;m.position.set(-1.70,.46+row*.195,-1.1+k*.248+(row%2)*.095);g.add(m);
 }
 block(-1.76,.34,1.20,.075,.51,.50,'#668d88');
 const ink=document.createElement('canvas');ink.width=384;ink.height=144;const c=ink.getContext('2d');
 c.fillStyle='#265957';c.fillRect(0,0,384,144);c.fillStyle='#fff4d5';c.font='700 62px sans-serif';c.textAlign='center';c.textBaseline='middle';c.fillText('林邊站',192,72);
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(ink),depthWrite:false}));tag.position.set(-1.03,rise+1.50,.0);tag.scale.set(1.34,.50,1);g.add(tag);
 return {x:a.x,z:a.z,rise};
}
export function addBridgeWaterStudy(scene,profile){
 const a=profile.section(profile.riverStart),b=profile.section(profile.riverEnd);
 const x=(a.x+b.x)/2,z=(a.z+b.z)/2,w=Math.hypot(a.x-b.x,a.z-b.z)*.70;
 // Midstream at the official bridge center; the lower channel follows the
 // shared cartographic Linbian/Jiadong boundary to their documented mouth.
 // River widths and bank surfaces are game-scaled, not surveyed.
 const pts=[[-10.53,-12.597],[-10.842,-8.541],[x,z],[-12.051,-6.825],
  [-13.455,-5.538],[-14.82,-4.407],[-15.834,-1.833],[-16.58,-.30],[-17.33,.8]];
 const curve=new T.CatmullRomCurve3(pts.map(([x,z])=>new T.Vector3(x,0,z)));
 const mainColors=[0x7faea6,0x83b7ac,0x7eb4ad].map(c=>new T.Color(c));
 function ribbon(scale,y,base,water){
  const xyz=[],faces=[],rgb=[];
  for(let i=0;i<=48;i++){
   const f=i/48,p=curve.getPoint(f),t=curve.getTangent(f);
   const upstream=Math.min(1,.075+f*6),mouth=.88+.34*f*f;
   const reach=.5*w*scale*upstream*mouth*(1+.045*Math.sin(f*18));
   for(const sign of [-1,1]){xyz.push(p.x-t.z*sign*reach,y,p.z+t.x*sign*reach);
    if(water){const m=mainColors[Math.min(2,Math.floor(f*3))].clone().multiplyScalar(sign<0?1.025:.975);m.toArray(rgb,rgb.length);}
   }
   const n=i*2;if(i)faces.push(n-2,n,n-1,n-1,n,n+1);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setIndex(faces);g.computeVertexNormals();
  if(water)g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:base,vertexColors:water,roughness:water?.62:.95,side:T.DoubleSide}));mesh.receiveShadow=true;scene.add(mesh);
 }
 ribbon(1.31,.016,'#b8bd91',false);
 ribbon(1,.023,'#ffffff',true);
 return {x,z};
}
