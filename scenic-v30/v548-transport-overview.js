import {trainSymbolRadius} from './v549-visual-model.js?v=v549';
import * as T from 'three';
import {routeSymbolSegments} from './v548-map-visibility-model.js?v=v548';
import {developerLayerVisibility} from './geography-art-v567.js?v=v567';
// Overview symbols are not road surfaces, bridges, track gauge or driving paths.
export function mountTransportOverview({scene,host,roads,rail,reference,national=[],heightAt,toggle,camera,viewportHeight=()=>720}){
 const group=new T.Group();group.name='全覽交通圖示（非實際寬度／非導航）';group.visible=false;scene.add(group);
 const cache=new Map();
 const elevation=p=>{const k=p[0]+','+p[1];if(!cache.has(k))cache.set(k,heightAt(...p));return cache.get(k);};
 const make=(paths,width,color,name,order,dashed=false)=>{
  const segments=routeSymbolSegments(paths,dashed?{dash:2.2,gap:1.25}:{}),v=[],indices=[],caps=new Map(),half=width*.5;
  let drawn=0;
  for(const [a,b] of segments){
   const ya=elevation(a),yb=elevation(b),dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
   if(!Number.isFinite(ya)||!Number.isFinite(yb)||length<1e-7)continue;
   const nx=-dz/length*half,nz=dx/length*half,o=v.length/3;
   v.push(a[0]+nx,ya+.28,a[1]+nz,a[0]-nx,ya+.28,a[1]-nz,b[0]+nx,yb+.28,b[1]+nz,b[0]-nx,yb+.28,b[1]-nz);
   indices.push(o,o+2,o+1,o+1,o+2,o+3);drawn++;
   if(!dashed){caps.set(a.join(','),[a,ya]);caps.set(b.join(','),[b,yb]);}
  }
  for(const [p,y] of caps.values()){
   const o=v.length/3;v.push(p[0],y+.28,p[1]);
   for(let k=0;k<8;k++){const angle=k*Math.PI/4;v.push(p[0]+Math.cos(angle)*half,y+.28,p[1]+Math.sin(angle)*half);}
   for(let k=0;k<8;k++)indices.push(o,o+1+k,o+1+(k+1)%8);
  }
  if(indices.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));g.setIndex(indices);
   const m=new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true,opacity:dashed?.84:.96}));
   m.name=name;m.renderOrder=order;group.add(m);
  }
  return {segments:drawn,paths:paths.length,dashed};
 };
 const stats={national:make(national,1.48,0x315e88,'國道3號來源平面參照（非橋隧／通行路面）',103,true),roads:make(roads,1.75,0x465355,'既有道路全覽圖示',105),rail:make([rail],1.02,0x9a4f37,'既有鐵道全覽圖示',106),reference:make(reference,1.2,0xb58b37,'省道來源平面參考（虛線，未核高程）',104,true)};
 const marker=new T.Mesh(new T.CircleGeometry(1.55,24),new T.MeshBasicMaterial({color:0xf7cc63,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true}));
 marker.name='列車位置圖示（非車體尺度）';marker.rotation.x=-Math.PI/2;marker.renderOrder=107;marker.visible=false;group.add(marker);
 const center=new T.Mesh(new T.CircleGeometry(.94,16),new T.MeshBasicMaterial({color:0x265b8e,side:T.DoubleSide,depthTest:false,depthWrite:false,transparent:true}));center.position.z=.01;center.renderOrder=108;marker.add(center);
 host.dataset.transportOverview=JSON.stringify({...stats,mode:'overview-symbols-only'});host.dataset.transportOverviewVisible='false';
 let enabled=false;if(toggle){toggle.checked=false;toggle.disabled=true;}
 return {setDeveloperEnabled(value){enabled=Boolean(value);if(toggle){toggle.disabled=!enabled;if(!enabled)toggle.checked=false;}if(!enabled){group.visible=false;marker.visible=false;host.dataset.transportOverviewVisible='false';}},update(overview,trainPoint,trainY){
  const show=developerLayerVisibility(enabled,Boolean(toggle?.checked),overview);if(group.visible!==show){group.visible=show;host.dataset.transportOverviewVisible=String(show);}
  marker.visible=Boolean(show&&trainPoint&&Number.isFinite(trainPoint.x)&&Number.isFinite(trainPoint.z));
  if(marker.visible){const y=Math.max(heightAt(trainPoint.x,trainPoint.z),Number.isFinite(trainY)?trainY:0);if(Number.isFinite(y)){marker.position.set(trainPoint.x,y+.48,trainPoint.z);const scale=camera?trainSymbolRadius(camera.position.distanceTo(marker.position),camera.fov,viewportHeight())/1.55:1;marker.scale.setScalar(scale);}else marker.visible=false;}
 }};
}
