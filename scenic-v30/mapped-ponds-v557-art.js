import * as T from 'three';
import {MAPPED_PONDS,planMappedPonds} from './mapped-ponds-v557.js?v=v563';
export function mountMappedPonds(scene,opts){
 const p=planMappedPonds(MAPPED_PONDS,opts),positions=[],colors=[],indices=[],edges=[];
 const palette=['#428c90','#528f83','#367c86','#619d91'].map(x=>new T.Color(x));
 for(const pond of p.ponds){
  const o=positions.length/3,c=palette[pond.id%palette.length],ring=pond.ring;
  const triangles=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(q[0],-q[1])),[]);
  for(const [x,z] of ring){positions.push(x,pond.y,z);colors.push(c.r,c.g,c.b);}
  for(const t of triangles)indices.push(...t.map(i=>o+i));
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];edges.push(a[0],pond.y+.003,a[1],b[0],pond.y+.003,b[1]);}
 }
 if(indices.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.02,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));mesh.name='OSM 養殖池來源輪廓縮景（非實測高程）';scene.add(mesh);
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(edges,3));const edge=new T.LineSegments(eg,new T.LineBasicMaterial({color:0xb9b58e}));edge.name='養殖池來源邊緣';scene.add(edge);
 }
 return {source:p.source,rejected:p.rejected,rendered:p.rendered,clearanceAudit:p.clearanceAudit,mode:p.mode,footprints:p.ponds.map(q=>({x:q.x,z:q.z,radius:q.radius,kind:'mapped-pond'}))};
}
