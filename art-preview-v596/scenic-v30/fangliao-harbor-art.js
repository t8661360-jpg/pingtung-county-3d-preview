import * as T from 'three';
import {harborSurfaceIndex} from './fangliao-vessel-support-v582.js';
import {hullFootprint,fitDecorativeBerth} from './fangliao-berth-clearance-v582.js';
// Apply the union of water masks. The CPU walking exclusion and exact basin
// can now be shared by the visible top, relief and raised display base.
// Additional masks retain the existing sea-side and revetment cuts.
export function clipFangliaoBasin(material,model,...additional){
 const previous=material.onBeforeCompile,oldKey=material.customProgramCacheKey.bind(material);
 const masks=[model,...additional].map(({rim,bounds})=>{
  if(!Array.isArray(rim)||rim.length<3||!rim.every(p=>p.length===2&&p.every(Number.isFinite))||bounds.length!==4||!bounds.every(Number.isFinite))throw new Error('Invalid Fangliao water mask');
  return {rim:rim.map(([x,z])=>new T.Vector2(x,z)),bounds:new T.Vector4(...bounds)};
 });
 const declarations=masks.map(({rim},i)=>`uniform vec2 fangliaoRim${i}[${rim.length}];\nuniform vec4 fangliaoBounds${i};`).join('\n');
 const cuts=masks.map(({rim},i)=>`
if(all(greaterThanEqual(harborSite,fangliaoBounds${i}.xy))&&all(lessThanEqual(harborSite,fangliaoBounds${i}.zw))){
 bool cut=false;
 vec2 last=fangliaoRim${i}[${rim.length-1}];
 for(int j=0;j<${rim.length};j++){
  vec2 next=fangliaoRim${i}[j];
  if((next.y>harborSite.y)!=(last.y>harborSite.y) &&
      harborSite.x<(last.x-next.x)*(harborSite.y-next.y)/(last.y-next.y)+next.x)cut=!cut;
  last=next;
 }
 if(cut)discard;
}`).join('\n');
 material.onBeforeCompile=function(shader,renderer){
  previous.call(this,shader,renderer);
  masks.forEach(({rim,bounds},i)=>{
   shader.uniforms['fangliaoRim'+i]={value:rim};
   shader.uniforms['fangliaoBounds'+i]={value:bounds};
  });
  shader.vertexShader=shader.vertexShader
    .replace('#include <common>','#include <common>\nvarying vec2 harborSite;')
    .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nharborSite=(modelMatrix*vec4(transformed,1.0)).xz;');
  shader.fragmentShader=shader.fragmentShader
    .replace('#include <common>',`#include <common>\nvarying vec2 harborSite;\n${declarations}`)
    .replace('#include <clipping_planes_fragment>',`#include <clipping_planes_fragment>\n${cuts}`);
 };
 material.customProgramCacheKey=()=>oldKey()+'-fangliao-union-v517-'+masks.map(m=>m.rim.length).join('-');
 material.userData.fangliaoMaskCount=masks.length;
 return material;
}

export function addFangliaoHarbor(scene,m,sharedWater){
 // Match the county's stylised raised terrain with a continuous, gently
 // blended display water surface, not an isolated raised pool. The center
 // stays level and each ring returns to the same world sea plane.
 const sea=-.73,portWater=-.22, rings=12,sectors=72,radius=5.4;
 const wet=[m.center[0],portWater,m.center[1]],wetIx=[];
 for(let j=1;j<=rings;j++){
  const dist=j/rings*radius,t=Math.max(0,Math.min(1,(dist-1.22)/(radius-1.22)));
  const y=portWater+(sea-portWater)*t*t*(3-2*t)+(j===rings?0:.002);
  for(let i=0;i<sectors;i++){
   const a=i*Math.PI*2/sectors;
   wet.push(m.center[0]+Math.cos(a)*dist,y,m.center[1]+Math.sin(a)*dist);
   if(j===1)wetIx.push(0,1+(i+1)%sectors,1+i);
   else{
    const inner=1+(j-2)*sectors+i,innerNext=1+(j-2)*sectors+(i+1)%sectors;
    const outer=inner+sectors,outerNext=innerNext+sectors;
    wetIx.push(inner,innerNext,outer,outer,innerNext,outerNext);
   }
  }
 }
 const wg=new T.BufferGeometry();
 wg.setAttribute('position',new T.Float32BufferAttribute(wet,3));wg.setIndex(wetIx);wg.computeVertexNormals();
 const sheet=new T.Mesh(wg,sharedWater);sheet.name='枋寮漁港：與外海連續的水面';sheet.receiveShadow=true;scene.add(sheet);

 // Rebuild this edge as a narrow coastal revetment, not the broad county
 // presentation bevel, which otherwise fills narrow charted slips.
 const ribbon=[],rgb=[],ix=[],bands=[[0,.002,'#c9c0ab'],[-.028,-.04,'#d3c9b5'],[-.042,-.58,'#aaa797'],[-.069,-.76,'#8e9a8c']];
 const tints=bands.map(([, ,c])=>new T.Color(c));
 for(let i=0;i<m.coastWall.length;i++){
  const p=m.coastWall[i],a=m.coastWall[Math.max(0,i-1)],b=m.coastWall[Math.min(i+1,m.coastWall.length-1)];
  const dx=b[0]-a[0],dz=b[1]-a[1],d=Math.hypot(dx,dz)||1;
  for(const [j,[w,y]] of bands.entries()){ribbon.push(p[0]+w*dz/d,y,p[1]-w*dx/d);const c=tints[j];rgb.push(c.r,c.g,c.b);}
  if(i)for(let j=1;j<bands.length;j++){const k=(i-1)*bands.length+j-1,v=k+bands.length;ix.push(k,v,k+1,k+1,v,v+1);}
 }
 const geom=new T.BufferGeometry();
 geom.setAttribute('position',new T.Float32BufferAttribute(ribbon,3));geom.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geom.setIndex(ix);geom.computeVertexNormals();
 const rimFace=new T.Mesh(geom,new T.MeshStandardMaterial({vertexColors:true,roughness:.88,side:T.DoubleSide}));rimFace.receiveShadow=true;scene.add(rimFace);
 const group=new T.Group();group.name='枋寮漁港：港池、防波堤與漁船';scene.add(group);
 const materials={};
 const mat=c=>materials[c]??=(new T.MeshStandardMaterial({color:c,roughness:.86}));
 const box=(root,w,h,d,x,y,z,c)=>{
  const mesh=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));mesh.position.set(x,y,z);mesh.castShadow=true;mesh.receiveShadow=true;root.add(mesh);return mesh;
 };
 const bar=([x,z],[u,v],width,height,y,c)=>{
  const mesh=box(group,width,height,Math.hypot(u-x,v-z)+width*.36,(x+u)/2,y,(z+v)/2,c);
  mesh.rotation.y=Math.atan2(u-x,v-z);return mesh;
 };
 // Hatch the quay rather than bridging the entrance with a mesh.
 // The inner faces rise from a continuous sea surface; the quay cap stays at ground.
 const bank='#a39b88',concrete='#e0d4b7';
 for(const [route,w] of [[m.outer,.083],[m.inner,.077]]){
  for(let i=1;i<route.length;i++){
   const a=route[i-1],b=route[i];bar(a,b,w*1.35,.30,portWater+.087,bank);bar(a,b,w,.038,portWater+.237,concrete);
   if(route===m.outer){
    const l=Math.hypot(b[0]-a[0],b[1]-a[1]);const phase=i*.39;const k=Math.max(1,Math.floor(l/.14));
    for(let j=0;j<k;j++){
     const t=(j+.48)/k,nx=(b[1]-a[1])/l,nz=-(b[0]-a[0])/l,sz=.031+(.008*Math.sin(j*2.9+phase));
     const rock=new T.Mesh(new T.DodecahedronGeometry(sz,0),mat(j%3===0?'#91987e':'#747d6b'));
     rock.position.set(a[0]+(b[0]-a[0])*t+nx*.061,portWater+.005,a[1]+(b[1]-a[1])*t+nz*.061);
     rock.scale.set(1.28,.92,1);rock.rotation.set(j*.72,j*1.3,phase+j);group.add(rock);
    }
   }
  }
 }
 for(const dock of m.docks)for(let i=1;i<dock.length;i++){
  const a=dock[i-1],b=dock[i],l=Math.hypot(b[0]-a[0],b[1]-a[1]);
  bar(a,b,.058,.22,portWater+.049,'#a9977f');bar(a,b,.066,.024,portWater+.153,'#b59a79');
  const n=Math.max(1,Math.floor(l/.17));
  for(let j=0;j<n;j++){
   const t=(j+.45)/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;
   box(group,.018,.040,.018,x,portWater+.175,z,'#435856');
  }
 }
 const surfaceAt=harborSurfaceIndex(wg.attributes.position.array,wg.index.array),vessels=[];
 const projectedFootprint=root=>{root.updateWorldMatrix(true,true);const pts=[];root.traverse(o=>{if(!o.isMesh)return;const p=o.geometry.attributes.position;for(let i=0;i<p.count;i++){const v=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(o.matrixWorld);pts.push([v.x,v.z]);}});return hullFootprint(pts);};
 const obstacles=group.children.map(projectedFootprint).filter(Boolean),fixedObstacleCount=obstacles.length;
 let used=0;
 for(const [[x,z],[u,v]] of m.boats){
  const cx=(x+u)/2,cz=(z+v)/2,length=Math.hypot(u-x,v-z);
  if(!m.water(cx,cz)||length<.075){vessels.push({placed:false,point:[cx,cz],reason:'source-water-or-length'});continue;}
  const g=new T.Group();
  const l=Math.min(.32,length*1.62),w=l*.28;
  const outline=new T.Shape([[-.73,-.5],[.73,-.5],[1,.2],[.53,.38],[0,.57],[-.53,.38],[-1,.2]].map(([a,b])=>new T.Vector2(a*w/2,-b*l)));
  const geom=new T.ExtrudeGeometry(outline,{depth:.044,bevelEnabled:true,bevelSegments:1,bevelSize:.012,bevelThickness:.01,steps:1});geom.rotateX(-Math.PI/2);
  geom.computeBoundingBox();const {min,max}=geom.boundingBox;
  const hull=new T.Mesh(geom,mat(['#a24f46','#345f62','#596f93'][used%3]));hull.castShadow=true;g.add(hull);
  box(g,w*.78,.011,l*.73,0,.05,-l*.020,'#d9d0ae');
  box(g,w*.62,.048,l*.25,0,.078,-l*.23,'#f0e6ce');
  box(g,w*.51,.012,.008,0,.079,-l*.099,'#455c58');
  box(g,.009,.10,.009,-w*.1,.118,-l*.22,'#768472');
  box(g,w*.49,.014,l*.29,0,.064,l*.15,'#857f68');
  const localRing=projectedFootprint(g);
  const fit=fitDecorativeBerth({point:[cx,cz],heading:Math.atan2(u-x,v-z),bounds:{min:min.toArray(),max:max.toArray()},localRing,waterRing:m.rim,waterAt:(x,z)=>m.water(x,z),surfaceAt,obstacles});
  if(!fit.placed){g.traverse(o=>{if(o.isMesh)o.geometry.dispose();});vessels.push(fit);continue;}
  g.position.set(fit.point[0],fit.y,fit.point[1]);g.rotation.y=fit.heading;g.scale.setScalar(fit.scale);group.add(g);
  hull.updateWorldMatrix(true,false);const bounds=new T.Box3().setFromObject(hull,true);const error=Math.max(Math.abs(bounds.min.y-fit.bottom),Math.abs(bounds.max.y-fit.top));
  if(!Number.isFinite(error)||error>2e-5){g.removeFromParent();vessels.push({...fit,placed:false,reason:'actual-hull-height-mismatch',error});continue;}
  const actualRing=projectedFootprint(g);if(!actualRing){g.removeFromParent();vessels.push({...fit,placed:false,reason:'missing-actual-boat-footprint'});continue;}
  obstacles.push(actualRing);vessels.push({...fit,actualBottom:bounds.min.y,actualTop:bounds.max.y,error,actualFootprintVertices:actualRing.length});used++;
 }
 return {boats:used,waterVertices:m.rim.length,vesselSupport:{mode:'rendered-water-triangle-hull-envelope',sourceCandidates:m.boats.length,placed:used,unresolved:m.boats.length-used,waterTriangles:wg.index.count/3,entries:vessels,fixedObstacleCount,berthAdjustmentLimit:.09,engineeringSurvey:false}};
}
