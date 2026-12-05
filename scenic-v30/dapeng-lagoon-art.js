import * as T from 'three';
const color=(c)=>new T.Color(c);
export function addDapengLagoon(scene,model){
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
 body.position.y=-.15;body.receiveShadow=true;group.add(body);
 // The natural reed / shallow shelf follows the interior shore; the entrance
 // throat is deliberately left clear rather than outlining it with foam.
 for(const [offset,tint,dy,alpha] of [[.06,'#c7d7ac',-.138,.89],[.12,'#9bcfc1',-.139,.79]]){
  const verts=[],faces=[];
  for(let i=0;i<ring.length;i++){
   const p=ring[i],prev=ring[(i+ring.length-1)%ring.length],next=ring[(i+1)%ring.length];
   const nx=-(next[1]-prev[1]),nz=next[0]-prev[0],length=Math.hypot(nx,nz)||1;
   const candidate=[p[0]+nx*offset/length,p[1]+nz*offset/length],reverse=[p[0]-nx*offset/length,p[1]-nz*offset/length];
   const inshore=model.water(...candidate)?candidate:model.water(...reverse)?reverse:p;
   verts.push(p[0],dy,p[1],inshore[0],dy,inshore[1]);
   if(i<ring.length-1&&i>2&&i<ring.length-5){const a=i*2;faces.push(a,a+1,a+2,a+1,a+3,a+2);}
  }
  const meshGeo=new T.BufferGeometry();meshGeo.setAttribute('position',new T.Float32BufferAttribute(verts,3));meshGeo.setIndex(faces);meshGeo.computeVertexNormals();
  const m=new T.Mesh(meshGeo,new T.MeshBasicMaterial({color:tint,side:T.DoubleSide,transparent:true,opacity:alpha,depthWrite:false}));group.add(m);
 }
 const line=new T.CatmullRomCurve3(model.deck.map(([x,z])=>new T.Vector3(x,model.deckY(x,z),z)));
 const stations=line.getPoints(22),lanes=[],ix=[],curbs=[[],[]];
 for(let k=0;k<stations.length;k++){
  const p=stations[k],t=line.getTangent(k/(stations.length-1)),nx=-t.z,nz=t.x,d=Math.hypot(nx,nz)||1;
  for(let sign of [-1,1]){
   lanes.push(p.x+sign*nx/d*.30,p.y,p.z+sign*nz/d*.30);
   curbs[(sign+1)/2].push(new T.Vector3(p.x+sign*nx/d*.29,p.y+.076,p.z+sign*nz/d*.29));
  }
  if(k<stations.length-1){const a=k*2;ix.push(a,a+2,a+1,a+1,a+2,a+3);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lanes,3));g.setIndex(ix);g.computeVertexNormals();
 group.add(new T.Mesh(g,new T.MeshStandardMaterial({color:'#9a9183',roughness:.86,side:T.DoubleSide})));
 const steel=new T.MeshStandardMaterial({color:'#eeeccd',roughness:.62});
 const railOf=(points,r)=>{const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(points),Math.max(12,points.length+4),r,6,false),steel);m.castShadow=true;group.add(m);};
 curbs.forEach(p=>railOf(p,.032));
 // A single slanted mast and cable fan reflect the landmark's recognizable
 // asymmetry; elevations are miniature art, not a span or opening survey.
 const base=curbs[1][10],top=base.clone().add(new T.Vector3(.30,1.06,-.12));
 railOf([base,base.clone().lerp(top,.25),top],.071);
 for(const k of [3,6,13,16,19]){
  const target=curbs[1][k];railOf([top.clone().lerp(base,.27+Math.abs(k-9)*.017),top.clone().lerp(target,.54),target],.012);
 }
 const marks=new Float32Array(56*6);let n=0;
 let rand=57;const next=()=>{rand=(rand*1664525+1013904223)>>>0;return rand/4294967296;};
 for(let j=0;j<220&&n<56;j++){
  const [west,north,east,south]=model.bounds,x=west+(east-west)*next(),z=north+(south-north)*next();
  if(!model.water(x,z)||edgeDistance(x,z)<.35||Math.hypot(x-model.deck[2][0],z-model.deck[2][1])<1)continue;
  const len=.04+next()*.15;marks.set([x,-.137,z,x+len,-.137,z-.019],n*6);n++;
 }
 const r=new T.BufferGeometry();r.setAttribute('position',new T.Float32BufferAttribute(marks.slice(0,n*6),3));const glints=new T.LineSegments(r,new T.LineBasicMaterial({color:color('#d0ebe0'),transparent:true,opacity:.39}));group.add(glints);
 return {shoreVertices:ring.length,shadeCount:n};
}
