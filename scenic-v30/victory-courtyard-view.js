import * as T from 'three';
import {mountMapGestures} from './map-gestures.js';
import {VICTORY_COURTYARD_SOURCES,VICTORY_WALK,VICTORY_STOPS,victoryCourtyardAt} from './victory-courtyard-model.js';
import {buildVictoryCourtyard} from './victory-courtyard-art.js?v=20261204-courtyard-facing-woodwork';
export function mountVictoryCourtyard(onReturn,{buildWalker}={}){
 const dlg=document.createElement('dialog');dlg.className='taiwu-walk';dlg.setAttribute('aria-labelledby','victory-courtyard-title');
 dlg.innerHTML='<header><div><small>屏東市・可走進的遊戲縮景</small><h2 id="victory-courtyard-title">勝利星村・眷舍庭院</h2></div><button type="button" data-return>返回縣圖</button></header><div class="taiwu-stage"></div><p data-here role="status"></p><div class="victory-stops" aria-label="庭院解說點"></div><p>點步道就走；拖曳移鏡頭、雙指或滾輪縮放。這是眷舍與庭院的縮景，不是實際店家或開放位置。</p>';
 const link=document.createElement('a');link.href=VICTORY_COURTYARD_SOURCES[0];link.target='_blank';link.rel='noopener noreferrer';link.textContent='交通部觀光署｜勝利星村';dlg.append(link);
 const container=dlg.querySelector('.taiwu-stage'),stopbar=dlg.querySelector('.victory-stops'),status=dlg.querySelector('[data-here]');
 const sc=new T.Scene(),world=buildVictoryCourtyard(),pawn=new T.Group();
 sc.background=new T.Color('#becdbb');sc.fog=new T.Fog('#becdbb',16,51);
 sc.add(world,pawn,new T.HemisphereLight('#fff0c9','#666756',2.05));buildWalker?.(pawn);
 const sun=new T.DirectionalLight('#ffdbaa',2.4);sun.position.set(-3,10,7);sc.add(sun);
 const cam=new T.PerspectiveCamera(54,1,.08,72),ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),-.02);
 const targetRing=new T.Mesh(new T.RingGeometry(.12,.2,30),new T.MeshBasicMaterial({color:0xfff0ae,side:T.DoubleSide}));
 targetRing.rotation.x=-Math.PI/2;targetRing.visible=false;sc.add(targetRing);
 let start=0,progress=0,destination=null,zoom=1,lookX=0,lookZ=0,frame=0,renderer,ro,closed=false,stepLabel='';
 const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
 function choose(n){destination=clamp(n,0,VICTORY_WALK.length);const h=victoryCourtyardAt(destination);targetRing.position.set(h.x,.042,h.z);targetRing.visible=true;}
 for(const b of VICTORY_STOPS){const e=document.createElement('button');e.type='button';e.textContent=b.title;e.onclick=()=>choose(b.at);stopbar.append(e);}
 function update(ms){
  const d=start?Math.min(.08,(ms-start)/1000):0;start=ms;
  if(destination!==null){const delta=destination-progress;progress+=Math.sign(delta)*Math.min(Math.abs(delta),d*5.1);if(Math.abs(destination-progress)<.025){progress=destination;destination=null;targetRing.visible=false;}}
  const h=victoryCourtyardAt(progress);
  pawn.position.set(h.x,.032,h.z);pawn.rotation.y=Math.PI;
  const x=h.x+.67+lookX,z=h.z+(2.7+lookZ)*zoom;
  cam.position.set(x,2.45*zoom,z);cam.lookAt(h.x+lookX-.46,.97,h.z+lookZ-6.3*zoom);
  if(h.stop.title!==stepLabel){stepLabel=h.stop.title;status.textContent=h.stop.title+'｜'+h.stop.detail;}
  dlg.dataset.victoryDistance=progress.toFixed(2);dlg.dataset.victoryZoom=zoom.toFixed(3);dlg.dataset.victoryLook=[lookX,lookZ].map(n=>n.toFixed(2)).join(',');
  renderer.render(sc,cam);frame=requestAnimationFrame(update);
 }
 function destroy(){
  if(closed)return;closed=true;cancelAnimationFrame(frame);ro?.disconnect();
  const res=new Set();sc.traverse(o=>{if(o.geometry)res.add(o.geometry);for(const m of [].concat(o.material||[])){if(m.map)res.add(m.map);res.add(m);}});
  for(const g of res)g.dispose();renderer?.dispose();renderer?.forceContextLoss();dlg.remove();
 }
 dlg.querySelector('[data-return]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{destroy();onReturn();},{once:true});
 document.body.append(dlg);
 try{
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.28));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-label','可點步道的勝利星村眷舍庭院');renderer.domElement.style.touchAction='none';container.append(renderer.domElement);
  function size(){const rect=container.getBoundingClientRect();if(rect.width<2||rect.height<2)return;renderer.setSize(rect.width,rect.height,false);cam.aspect=rect.width/rect.height;cam.fov=cam.aspect<.9?65:55;cam.updateProjectionMatrix();}
  mountMapGestures(renderer.domElement,{tap:(x,y)=>{
   const r=renderer.domElement.getBoundingClientRect();ray.setFromCamera({x:(x-r.left)/r.width*2-1,y:1-(y-r.top)/r.height*2},cam);
   const hit=ray.ray.intersectPlane(plane,new T.Vector3());
   if(!hit||Math.abs(hit.x)>VICTORY_WALK.clearHalfWidth+.18||hit.z<.85-VICTORY_WALK.length-.1||hit.z>1.5)return;
   choose(.85-hit.z);
  },pan:(x,y)=>{lookX=clamp(lookX-x*.011*zoom,-3,3);lookZ=clamp(lookZ-y*.018*zoom,-6,6);},zoom:k=>{zoom=clamp(zoom*k,.58,1.8);}});
  ro=new ResizeObserver(size);ro.observe(container);dlg.showModal();size();frame=requestAnimationFrame(update);
 }catch(error){destroy();throw error;}
}
