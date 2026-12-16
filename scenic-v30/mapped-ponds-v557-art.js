import {pondBankPlan,appendPondBank} from './pond-bank-v596.js';
import * as T from 'three';
import {MAPPED_PONDS,planMappedPonds} from './mapped-ponds-v557.js?v=v585';
import {pondFoamPlan,addMappedPondSurface} from './pond-surface-v567.js?v=v567';
export function mountMappedPonds(scene,opts){
 const p=planMappedPonds(MAPPED_PONDS,opts),positions=[],colors=[],indices=[],edges=[],visual=[],time={value:0};let effectPonds=0;
 const banks={ponds:0,faces:0,samples:0,minGap:Infinity,maxGap:0};
 const palette=['#428c90','#528f83','#367c86','#619d91'].map(x=>new T.Color(x));
 for(const pond of p.ponds){
  const o=positions.length/3,c=palette[pond.id%palette.length],ring=pond.ring;
  const triangles=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(q[0],-q[1])),[]);
  const effect=pondFoamPlan(pond.id,ring,triangles);if(effect?.enabled)effectPonds++;
  const [cx,cz]=effect?.point??[pond.x,pond.z];for(const [x,z] of ring){positions.push(x,pond.y,z);colors.push(c.r,c.g,c.b);visual.push(cx,cz,effect?.enabled?effect.radius:0,effect?.phase??0);}
  for(const t of triangles)indices.push(...t.map(i=>o+i));
  const bank=pondBankPlan(pond,opts.heightAt);
  banks.ponds++;banks.faces+=ring.length;banks.samples+=bank.samples;
  banks.minGap=Math.min(banks.minGap,bank.minGap);
  banks.maxGap=Math.max(banks.maxGap,bank.maxGap);
  appendPondBank(pond,bank,{positions,indices,colors,visual});
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];edges.push(a[0],pond.y+.003,a[1],b[0],pond.y+.003,b[1]);}
 }
 if(indices.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('pondVisual',new T.Float32BufferAttribute(visual,4));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,addMappedPondSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.02,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),time));mesh.name='OSM 養殖池來源輪廓縮景（非實測高程）';scene.add(mesh);
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(edges,3));const edge=new T.LineSegments(eg,new T.LineBasicMaterial({color:0xb9b58e}));edge.name='養殖池來源邊緣';scene.add(edge);
 }
 return {banks,setSeconds:n=>{time.value=Number.isFinite(n)?n:0;},surfaceDetail:{mode:'source-polygon-contained-animated-ripple-and-reflection',effectPonds,originalFootprint:true,extraWaterMeshes:0,illustrative:true},source:p.source,rejected:p.rejected,rendered:p.rendered,clearanceAudit:p.clearanceAudit,ledger:p.ledger,reasons:p.reasons,mode:p.mode,footprints:p.ponds.map(q=>({x:q.x,z:q.z,radius:q.radius,kind:'mapped-pond'}))};
}
