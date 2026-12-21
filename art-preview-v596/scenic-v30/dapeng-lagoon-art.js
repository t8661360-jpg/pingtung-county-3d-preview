import * as T from 'three';
import {medianFrame} from './bay-deck-ties-v596.js';
import {bridgeFrame} from './county-world-v562-model.js?v=v562';
import {WATER_LEVEL,isMouthSegment} from './dapeng-v530-source.js?v=v596-round';
const color=(c)=>new T.Color(c);
export function addDapengLagoon(scene,model,geo){
 const group=new T.Group();group.name='大鵬灣主地圖：單口潟湖與跨海橋';scene.add(group);
 const ring=model.outline,shape=new T.Shape(ring.map(([x,z])=>new T.Vector2(x,-z)));
 const basin=new T.ShapeGeometry(shape);basin.rotateX(-Math.PI/2);
 const edgeDistance=(x,z)=>Math.min(...ring.map((a,i)=>{
  const b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],k=Math.max(0,Math.min(1,((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz)));
  return Math.hypot(x-a[0]-k*dx,z-a[1]-k*dz);
 }));
 const vat=new T.MeshStandardMaterial({color:'#4c9b95',roughness:.69,metalness:.06,polygonOffset:true,polygonOffsetFactor:-1});
 vat.onBeforeCompile=s=>{
  const m=model.oceanMouth,sea=color('#71c2c8'),bank=color('#8cc5a8');
  s.uniforms.bayMouth={value:new T.Vector2(...m)};s.uniforms.baySea={value:sea};s.uniforms.bayBank={value:bank};
  s.vertexShader=s.vertexShader
   .replace('#include <common>','#include <common>\nvarying vec2 lakeWorld;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nlakeWorld=(modelMatrix*vec4(transformed,1.0)).xz;');
  s.fragmentShader=s.fragmentShader
   .replace('#include <common>','#include <common>\nvarying vec2 lakeWorld;uniform vec2 bayMouth; uniform vec3 baySea;uniform vec3 bayBank;')
   .replace('#include <color_fragment>',`#include <color_fragment>
    float mouth=1.0-smoothstep(.22,2.10,distance(lakeWorld,bayMouth));
    float bed=0.5+0.5*sin(lakeWorld.x*.71+lakeWorld.y*.77+.4*cos(lakeWorld.y*1.30));
    vec3 waterBed=mix(diffuseColor.rgb*.89,bayBank,smoothstep(.26,.98,bed)*.48);
    float satin=pow(.5+.5*sin(lakeWorld.x*11.0+lakeWorld.y*6.1+sin(lakeWorld.y*4.8)),6.0);
    diffuseColor.rgb=mix(waterBed,baySea,mouth)+vec3(.010,.018,.015)*satin;`);
 };
 vat.customProgramCacheKey=()=> 'main-dapeng-water-v1';
 const body=new T.Mesh(basin,vat);
 body.position.y=WATER_LEVEL;body.receiveShadow=true;group.add(body);
 // The natural reed / shallow shelf follows the interior shore; the entrance
 // throat is deliberately left clear rather than outlining it with foam.
 for(const [offset,tint,dy,alpha] of [[.06,'#c7d7ac',WATER_LEVEL+.012,.89],[.12,'#9bcfc1',WATER_LEVEL+.011,.79]]){
  const verts=[],faces=[];
  for(let i=0;i<ring.length;i++){
   const p=ring[i],prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
   const nx=-(next[1]-prev[1]),nz=next[0]-prev[0],length=Math.hypot(nx,nz)||1;
   const candidate=[p[0]+nx*offset/length,p[1]+nz*offset/length],reverse=[p[0]-nx*offset/length,p[1]-nz*offset/length];
   const inshore=model.water(...candidate)?candidate:model.water(...reverse)?reverse:p;
   verts.push(p[0],dy,p[1],inshore[0],dy,inshore[1]);
   if(i<ring.length-1&&!isMouthSegment(p,next,model.mouth)){const a=i*2;faces.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const meshGeo=new T.BufferGeometry();meshGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));meshGeo.setIndex(faces);meshGeo.computeVertexNormals();
  const m=new T.Mesh(meshGeo,new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,transparent:true,opacity:alpha,depthWrite:false}));group.add(m);
 }
 // Build the mapped bridge planform instead of the former oversized deck.
 const bridgeShape=new T.Shape(model.footprint.map(([x,z])=>new T.Vector2(x,-z)));
 const deckGeo=new T.ShapeGeometry(bridgeShape);deckGeo.rotateX(-Math.PI/2);
 const pos=deckGeo.getAttribute('position');for(let i=0;i<pos.count;i++)pos.setY(i,model.gradeAt(pos.getX(i),pos.getZ(i)));
 pos.needsUpdate=true;deckGeo.computeVertexNormals();
 const bridgeMesh=new T.Mesh(deckGeo,new T.MeshStandardMaterial({color:'#797d75',roughness:.88,side:T.DoubleSide}));bridgeMesh.name='跨海大橋來源平面輪廓（橋高示意）';group.add(bridgeMesh);
 const steel=new T.MeshStandardMaterial({color:'#eeeccd',roughness:.62});
 // Open the two end cross-sections for the approach lanes. Keep each
 // side stripe on its actual triangulated deck edge, not above the roadway.
 const border=[];
 for(let i=0;i<model.footprint.length;i++){
  if(i===0||i===15)continue;
  for(const [x,z] of [model.footprint[i],model.footprint[(i+1)%model.footprint.length]]){
   border.push(new T.Vector3(x,model.gradeAt(x,z)+.002,z));
  }
 }
 const curb=new T.LineSegments(new T.BufferGeometry().setFromPoints(border),new T.LineBasicMaterial({color:0xf1e4c8}));group.add(curb);
 // Source coordinates anchor the recognizable silhouette; mast height and
 // cable geometry are explicitly illustrative, not an engineering survey.
 const deckTriangles=[];
 for(let i=0;i<deckGeo.index.count;i+=3){
  deckTriangles.push([0,1,2].map(j=>new T.Vector3().fromBufferAttribute(pos,deckGeo.index.getX(i+j)).toArray()));
 }
 const original=bridgeFrame(model.deck,model.footprint,model.gradeAt);
 const adjusted=geo&&medianFrame(original,model.deck,geo,deckTriangles);
 const frame=adjusted??original;
 const frameReceipt={style:'single-tower-asymmetric-single-plane-illustrative',source:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=198',officialDimensionsM:{length:579,width:30,towerAboveWater:71,clearance:17,openingSpan:20},mastFeet:0,cables:0,deckSideFaces:0,engineeringSurvey:false,medianClearance:adjusted?.clearance};
 const tube=(a,b,r,material=steel)=>{const v=new T.Vector3(...b).sub(new T.Vector3(...a)),m=new T.Mesh(new T.CylinderGeometry(r,r,v.length(),8),material);m.position.copy(new T.Vector3(...a)).lerp(new T.Vector3(...b),.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());group.add(m);};
 if(frame){for(const foot of frame.feet)tube(foot,frame.top,frame.mastRadius??Math.min(.026,frame.width*.14));frameReceipt.mastFeet=frame.feet.length;for(const q of frame.cables)tube(frame.top,q,frame.cableRadius??.0055);frameReceipt.cables=frame.cables.length;}
 const sides=[],sideIndices=[];for(let i=0;i<model.footprint.length;i++){const a=model.footprint[i],b=model.footprint[(i+1)%model.footprint.length],ya=model.gradeAt(...a),yb=model.gradeAt(...b),o=sides.length/3;sides.push(a[0],ya,a[1],a[0],ya-.035,a[1],b[0],yb,b[1],b[0],yb-.035,b[1]);sideIndices.push(o,o+1,o+2,o+2,o+1,o+3);}
 if(sideIndices.length){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(sides,3));g.setIndex(sideIndices);g.computeVertexNormals();const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#c1ba9f',roughness:.83,side:T.DoubleSide}));m.name='來源橋面輪廓側緣縮景';group.add(m);frameReceipt.deckSideFaces=sideIndices.length/3;}

 const marks=new Float32Array(56*6);let n=0;
 let rand=57;const next=()=>{rand=(rand*1664525+1013904223)>>>0;return rand/4294967296;};
 for(let j=0;j<220&&n<56;j++){
  const [west,north,east,south]=model.bounds,x=west+(east-west)*next(),z=north+(south-north)*next();
  if(!model.water(x,z)||edgeDistance(x,z)<.35||Math.hypot(x-model.deck[2][0],z-model.deck[2][1])<1)continue;
  const len=.04+next()*.15;marks.set([x,WATER_LEVEL+.013,z,x+len,WATER_LEVEL+.013,z-.019],n*6);n++;
 }
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(marks.slice(0,n*6),3));const glints=new T.LineSegments(r,new T.LineBasicMaterial({color:color('#d0ebe0'),transparent:true,opacity:.39}));group.add(glints);
 return {shoreVertices:ring.length,shadeCount:n,frameReceipt,deckTriangles};
}
