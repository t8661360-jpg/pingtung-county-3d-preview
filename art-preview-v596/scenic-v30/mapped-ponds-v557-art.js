import * as T from 'three';
import {MAPPED_PONDS,planMappedPonds} from './mapped-ponds-v557.js?v=v585';
import {pondFoamPlan,addMappedPondSurface} from './pond-surface-v567.js?v=v567';
export function mountMappedPonds(scene,opts){
 const p=planMappedPonds(MAPPED_PONDS,opts),positions=[],colors=[],indices=[],edges=[],visual=[],time={value:0};let effectPonds=0;
 // V5.96 hourly: calmer shades (the old four-tone palette read as a noisy mosaic) and a pale dike rim.
 const palette=['#3f8d90','#468f8b','#3c8890','#4b9692'].map(x=>new T.Color(x)),rim=[],rimW=.022;
 for(const pond of p.ponds){
  const o=positions.length/3,c=palette[pond.id%palette.length],ring=pond.ring;
  const triangles=T.ShapeUtils.triangulateShape(ring.map(q=>new T.Vector2(q[0],-q[1])),[]);
  const effect=pondFoamPlan(pond.id,ring,triangles);if(effect?.enabled)effectPonds++;
  const [cx,cz]=effect?.point??[pond.x,pond.z];for(const [x,z] of ring){positions.push(x,pond.y,z);colors.push(c.r,c.g,c.b);visual.push(cx,cz,effect?.enabled?effect.radius:0,effect?.phase??0);}
  for(const t of triangles)indices.push(...t.map(i=>o+i));
  {let ar=0;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];ar+=a[0]*b[1]-b[0]*a[1];}const sg=ar>0?1:-1,n=ring.length;
   const outer=ring.map((p,i)=>{const a=ring[(i-1+n)%n],b=ring[(i+1)%n],e1=[p[0]-a[0],p[1]-a[1]],e2=[b[0]-p[0],b[1]-p[1]],l1=Math.hypot(...e1)||1,l2=Math.hypot(...e2)||1,n1=[e1[1]/l1*sg,-e1[0]/l1*sg],n2=[e2[1]/l2*sg,-e2[0]/l2*sg];let mx=n1[0]+n2[0],mz=n1[1]+n2[1];const ml=Math.hypot(mx,mz)||1;mx/=ml;mz/=ml;const k=Math.min(1.8,1/Math.max(.35,mx*n1[0]+mz*n1[1]));return [p[0]+mx*rimW*k,p[1]+mz*rimW*k];});
   for(let i=0;i<n;i++){const j=(i+1)%n,A=ring[i],B=ring[j],C=outer[i],D=outer[j],y=pond.y+.001;rim.push(A[0],y,A[1],C[0],y,C[1],B[0],y,B[1],B[0],y,B[1],C[0],y,C[1],D[0],y,D[1]);}}
  for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length];edges.push(a[0],pond.y+.003,a[1],b[0],pond.y+.003,b[1]);}
 }
 if(indices.length){
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('pondVisual',new T.Float32BufferAttribute(visual,4));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,addMappedPondSurface(new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.02,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}),time));mesh.name='OSM 養殖池來源輪廓縮景（非實測高程）';scene.add(mesh);
  const eg=new T.BufferGeometry();eg.setAttribute('position',new T.Float32BufferAttribute(edges,3));const edge=new T.LineSegments(eg,new T.LineBasicMaterial({color:0xb9b58e}));edge.name='養殖池來源邊緣';scene.add(edge);
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(rim,3));rg.computeVertexNormals();const dike=new T.Mesh(rg,new T.MeshStandardMaterial({color:'#cdbf95',roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));dike.name='養殖池堤岸（美術示意）';dike.receiveShadow=true;scene.add(dike);
 }
 return {setSeconds:n=>{time.value=Number.isFinite(n)?n:0;},surfaceDetail:{mode:'source-polygon-contained-animated-ripple-and-reflection',effectPonds,originalFootprint:true,extraWaterMeshes:0,illustrative:true},source:p.source,rejected:p.rejected,rendered:p.rendered,clearanceAudit:p.clearanceAudit,ledger:p.ledger,reasons:p.reasons,mode:p.mode,footprints:p.ponds.map(q=>({x:q.x,z:q.z,radius:q.radius,kind:'mapped-pond'}))};
}
