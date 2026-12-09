import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {countyTowns,railwayPoints} from '../scenic-v30/county-geography.js';
import {FERRY} from '../scenic-v30/county-content.js';
import {nearbyMainland} from '../scenic-v30/county-context-land.js';
import {PRIMARY_ROAD_SOURCE} from '../scenic-v30/primary-road-source-v539.js';
import {NATIONAL3_EDGES} from '../scenic-v30/national3-source-v552.js';
import {EXTRA_PROVINCIAL} from '../scenic-v30/extra-provincial-source.js';
import {TAI9_EAST} from '../scenic-v30/source-road-v530.js';
import {MAPPED_PONDS} from '../scenic-v30/mapped-ponds-v557.js';
import {loadWorldcover} from '../scenic-v30/worldcover-v530-model.js';
import {project,fromV5} from './geo.js';
import {DESIGN_LIGHT} from './design-data.js';
import {DSM,loadDSM,buildTerrain,traceOverlay} from './terrain.js';
import {makeLandMask,makeMainlandMask,fitOverview,corners} from './geometry.js';
const host=document.querySelector('#map'),status=document.querySelector('#status');
const hash=async b=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',b)),x=>x.toString(16).padStart(2,'0')).join('');
try{
 const [m,cover]=await Promise.all([loadDSM(),loadWorldcover()]);
 if(await hash(cover.grid)!=='3efc4256aa94a69d22157ac0023d5c3f0b30ec71afef1dd396d4526f2313e36c')throw Error('WorldCover checksum mismatch');
 const mask=makeLandMask(countyTowns),context=makeMainlandMask(nearbyMainland),terrain=buildTerrain(m,mask,cover.sample,DSM,context);
 if(terrain.receipt.triangles<400000||!terrain.bounds||terrain.receipt.contextTriangles<1000)throw Error('Terrain mask empty');
 const scene=new T.Scene();scene.background=new T.Color(0xdce3df);scene.fog=new T.FogExp2(DESIGN_LIGHT.fog,DESIGN_LIGHT.fogDensity);
 const renderer=new T.WebGLRenderer({antialias:innerWidth>700,alpha:false,powerPreference:'high-performance'});renderer.setPixelRatio(Math.min(devicePixelRatio,innerWidth>700?1.5:1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=DESIGN_LIGHT.exposure;host.append(renderer.domElement);
 const camera=new T.PerspectiveCamera(45,1,.2,3500),controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*.49;controls.minDistance=3;controls.maxDistance=1800;
 scene.add(new T.HemisphereLight(DESIGN_LIGHT.sky,DESIGN_LIGHT.ground,DESIGN_LIGHT.hemi));const sun=new T.DirectionalLight(DESIGN_LIGHT.sun,DESIGN_LIGHT.sunPower);sun.position.set(-220,340,140);scene.add(sun);const fill=new T.DirectionalLight(DESIGN_LIGHT.fill,DESIGN_LIGHT.fillPower);fill.position.set(200,90,-170);scene.add(fill);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(terrain.positions,3));g.setIndex(new T.BufferAttribute(terrain.indices,1));
 const palette={0:0x9baf86,10:0x668b4e,20:0x8aa263,30:0xaebd76,40:0xc4c88a,50:0xd0baa1,60:0xd6c3a2,70:0xdfded2,80:0x7cb9ba,90:0x91b3a0,95:0x719e7e,100:0xb4ac87};const rgb=new Float32Array(terrain.positions.length),c=new T.Color();
 for(let i=0;i<terrain.classes.length;i++){c.setHex(palette[terrain.classes[i]]??palette[0]);c.toArray(rgb,i*3);}
 g.setAttribute('color',new T.BufferAttribute(rgb,3));g.computeVertexNormals();
 g.addGroup(0,terrain.countyIndexCount,0);g.addGroup(terrain.countyIndexCount,terrain.contextIndexCount,1);
 const landMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.94,metalness:0});
 const contextMaterial=new T.MeshStandardMaterial({vertexColors:true,color:0xb1b9aa,roughness:.98,metalness:0});
 scene.add(new T.Mesh(g,[landMaterial,contextMaterial]));
 document.querySelector('#context').addEventListener('change',e=>contextMaterial.visible=e.target.checked);
 // The sea is only a display datum, not a coastline, bathymetry or hydrology model.
 const nw=project(DSM.west,DSM.north),se=project(DSM.west+DSM.width*DSM.step,DSM.north-DSM.height*DSM.step);
 const sea=new T.Mesh(new T.PlaneGeometry(se[0]-nw[0],se[1]-nw[1]),new T.MeshStandardMaterial({color:0x76b8c5,roughness:.75}));sea.rotation.x=-Math.PI/2;sea.position.set((nw[0]+se[0])/2,-.10,(nw[1]+se[1])/2);scene.add(sea);
 const layers={};function layer(id,sets){const group=new T.Group(),receipts=[];for(const [parts,color,fn] of sets){const r=traceOverlay(parts,fn??terrain.ground);const b=new T.BufferGeometry();b.setAttribute('position',new T.BufferAttribute(r.positions,3));group.add(new T.LineSegments(b,new T.LineBasicMaterial({color})));receipts.push(r.receipt);}scene.add(group);layers[id]=receipts;document.getElementById(id).addEventListener('change',e=>group.visible=e.target.checked);}
 const xy=p=>p.map(q=>project(...q));
 layer('roads',[[PRIMARY_ROAD_SOURCE.flatMap(r=>r.parts).map(xy),0x795a3c],[EXTRA_PROVINCIAL.map(r=>xy(r.points)).concat([xy(TAI9_EAST.points)]),0xb3814f],[NATIONAL3_EDGES.map(r=>xy(r.points)),0xbf7153]]);
 layer('rail',[[[railwayPoints.map(q=>fromV5(...q))],0x424f62]]);
 layer('ponds',[[MAPPED_PONDS.map(p=>xy([...p.ring,p.ring[0]])),0x287c87]]);
 layer('ferry',[[[xy(FERRY)],0xf7e5bd,()=>0]]);
 const towns=document.querySelector('#town');towns.add(new Option('選擇鄉鎮',''));for(const t of countyTowns)towns.add(new Option(t.name,t.id));
 let overviewMode=true,viewRevision=0;
 function setView(target,position){const damp=controls.enableDamping;controls.enableDamping=false;controls.update();controls.target.set(...target);camera.position.set(...position);controls.update();controls.enableDamping=damp;viewRevision++;}
 function aim(x,z,dist){overviewMode=false;const y=terrain.ground(x,z),target=Number.isFinite(y)?y:0;setView([x,target,z],[x-dist*.45,target+dist*.72,z+dist*.62]);}
 function overview(){overviewMode=true;const fit=fitOverview(terrain.bounds,camera.aspect,camera.fov);controls.maxDistance=fit.maxDistance;camera.far=fit.far;camera.updateProjectionMatrix();setView(fit.target,fit.position);}
 controls.addEventListener('start',()=>{overviewMode=false;});
 towns.addEventListener('change',()=>{const t=countyTowns.find(t=>t.id===towns.value);if(t)aim(...fromV5(...t.center),40);else overview();});document.querySelector('#overview').addEventListener('click',()=>{towns.value='';overview();});
 function resize(){const w=host.clientWidth,h=host.clientHeight;if(w<1||h<1)return;const next=w/h,changed=Math.abs(camera.aspect-next)>1e-6;renderer.setSize(w,h,false);camera.aspect=next;camera.updateProjectionMatrix();if(overviewMode&&changed)overview();}
 new ResizeObserver(resize).observe(host);resize();overview();
 function frameAudit(){let maxX=0,maxY=0,minZ=Infinity,maxZ=-Infinity;for(const p of corners(terrain.bounds)){const q=new T.Vector3(...p).project(camera);maxX=Math.max(maxX,Math.abs(q.x));maxY=Math.max(maxY,Math.abs(q.y));minZ=Math.min(minZ,q.z);maxZ=Math.max(maxZ,q.z);}return {overview:overviewMode,viewRevision,townId:towns.value,maxX,maxY,minZ,maxZ,position:camera.position.toArray(),target:controls.target.toArray(),aspect:camera.aspect};}
 let frames=0,last=performance.now(),times=[];const receipt={...terrain.receipt,worldcoverSha256:'3efc4256aa94a69d22157ac0023d5c3f0b30ec71afef1dd396d4526f2313e36c',towns:countyTowns.length,sourceNational3Edges:NATIONAL3_EDGES.length,sourcePonds:MAPPED_PONDS.length,layers,productionApproved:false};
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();host.dataset.state='context-lost';status.textContent='WebGL 中斷，請重新載入';});
 renderer.setAnimationLoop(()=>{if(host.dataset.state==='context-lost')return;controls.update();scene.fog.density=Math.min(DESIGN_LIGHT.fogDensity,.55/Math.max(1,camera.position.distanceTo(controls.target)));renderer.render(scene,camera);const now=performance.now();times.push(now-last);last=now;if(times.length>60)times.shift();frames++;if(frames===1){host.dataset.state='ready';status.textContent='地理骨架已載入（候選）';}if(frames%30===0){host.dataset.receipt=JSON.stringify({...receipt,frames,camera:frameAudit(),drawCalls:renderer.info.render.calls,trianglesRendered:renderer.info.render.triangles,meanFrameMs:times.reduce((a,b)=>a+b,0)/times.length});}});
}catch(e){host.dataset.state='error';status.textContent='無法載入：'+e.message;console.error(e);}
