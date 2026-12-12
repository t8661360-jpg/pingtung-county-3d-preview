import * as T from 'three';

// Source footprint only. Heights, glazing, colours and roof are illustrative.
export function addVisitorCenter(scene,ring,plan){
 const shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
 const group=new T.Group();
 group.name='青洲遊客中心｜OSM 641918269 輪廓，立面與高度示意';
 const layer=(bottom,top,color)=>{
  const geometry=new T.ExtrudeGeometry(shape,{depth:top-bottom,bevelEnabled:false});
  geometry.rotateX(-Math.PI/2);
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({color,roughness:.78}));
  mesh.position.y=bottom;mesh.receiveShadow=true;group.add(mesh);
 };
 layer(plan.base,plan.top-.024,0xe6d1aa);
 layer(plan.top-.024,plan.top-.007,0x467778);
 layer(plan.top-.007,plan.top,0xbb6042);
 scene.add(group);
}
