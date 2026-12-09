import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {getVenueGuide} from './venue-guide.js';
import {getIndoorGame} from './indoor-games.js';
import {createIndoorWorld} from './indoor-world.js';

// Each real-world service inspires an original 3D room; floorplans and props
// are explicitly game illustrations, not official facility drawings.
export function mountInterior(){
 const overlay=document.createElement('section');
 overlay.hidden=true;overlay.setAttribute('aria-label','3D 社福場館互動遊戲');
 overlay.style.cssText='position:fixed;inset:2%;z-index:120;background:#f4e9d4;border:2px solid #9eab8f;border-radius:18px;box-shadow:0 12px 70px #0009;overflow:hidden;display:none;color:#2e5243';
 const style=document.createElement('style');
 style.textContent='@media(max-width:750px){.island-indoor{inset:0!important;border-radius:0!important}.island-indoor-guide{left:8px!important;right:8px!important;top:auto!important;bottom:12px!important;width:auto!important;max-height:37vh!important}.island-indoor-hud{font-size:12px!important;max-width:80%!important}.island-indoor-header{padding:7px 9px!important}.island-indoor-controls{bottom:48px!important}.island-indoor-guide.island-guide-hidden{display:none!important}}@media(min-width:751px){.island-indoor-guide.island-guide-hidden{display:none!important}}';
 overlay.className='island-indoor';overlay.append(style);
 const header=document.createElement('header');header.className='island-indoor-header';
 header.style.cssText='position:absolute;z-index:6;top:0;left:0;right:0;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:9px 14px;background:#fff9eee9;box-shadow:0 2px 8px #0001;font:700 13px system-ui';
 const title=document.createElement('span');title.style.cssText='flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';
 const headerActions=document.createElement('div');headerActions.style.cssText='display:flex;gap:5px';
 const makeButton=(label,action,parent=headerActions)=>{
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;
  btn.style.cssText='padding:8px 9px;border:1px solid #80aa9b;border-radius:9px;background:#f4e4c9;color:#345748;font:700 12px system-ui;cursor:pointer';
  btn.onclick=action;parent.append(btn);return btn;
 };
 header.append(title,headerActions);overlay.append(header);
 const view=document.createElement('div');
 view.style.cssText='position:absolute;inset:50px 0 0;background:linear-gradient(165deg,#f5e8d8,#cfe5d9);touch-action:none';
 overlay.append(view);
 const status=document.createElement('div');status.className='island-indoor-hud';status.setAttribute('role','status');
 status.style.cssText='position:absolute;z-index:4;top:59px;left:10px;max-width:58%;padding:9px 11px;border-radius:11px;background:#fff9eaea;color:#376051;font:700 13px/1.45 system-ui;pointer-events:none;box-shadow:0 3px 11px #0002';
 overlay.append(status);
 const guide=document.createElement('aside');guide.className='island-indoor-guide';
 guide.style.cssText='position:absolute;z-index:5;top:63px;right:11px;bottom:12px;width:min(31%,330px);overflow:auto;overscroll-behavior:contain;background:#fff9edf3;border:1px solid #aacbbb;border-radius:15px;padding:13px;color:#325749;font:13px/1.5 system-ui;box-shadow:0 5px 25px #0002';
 guide.setAttribute('aria-label','場館導覽與 3D 遊戲指引');overlay.append(guide);
 const dpad=document.createElement('div');dpad.className='island-indoor-controls';dpad.hidden=true;
 dpad.style.cssText='position:absolute;z-index:5;bottom:18px;left:13px;display:grid;grid-template-columns:repeat(3,46px);grid-template-rows:repeat(3,40px);gap:3px';
 overlay.append(dpad);
 document.body.append(overlay);
 let renderer=null,scene=null,camera=null,controls=null,frame=0,world=null,raycaster=null,activeId='',activeTitle='',completeFlag=false;
 let dragging=null,downPoint=null,downToken=null,guideHidden=false,kitchenActive=false;
 const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.38),hitPoint=new THREE.Vector3();
 const addText=(parent,tag,value)=>{const el=document.createElement(tag);el.textContent=value;parent.append(el);return el};
 function renderGuide(){
  const data=getVenueGuide(activeId),config=getIndoorGame(activeId);
  guide.replaceChildren();
  addText(guide,'h3','🏛️ '+activeTitle).style.margin='0 0 5px';
  addText(guide,'p',data.intro).style.margin='5px 0';
  if(activeId==='hengchun_hall'){
   const launch=makeButton('🧅 進入 1F 好食間',async()=>{
    if(kitchenActive||overlay.hidden||activeId!=='hengchun_hall')return;
    kitchenActive=true;launch.disabled=true;
    const done=()=>{kitchenActive=false;launch.disabled=false;if(!overlay.hidden&&activeId==='hengchun_hall')launch.focus({preventScroll:true});};
    try{
     const {mountHengchunKitchen}=await import('../hengchun-kitchen.js?v=20261205-hengchun-food-stage');
     if(overlay.hidden||activeId!=='hengchun_hall'){done();return;}
     mountHengchunKitchen(done,{returnLabel:'回恆春社福館'});
    }catch(err){done();status.textContent='好食間暫時無法開啟，可以繼續玩館內原本的遊戲。';}
   },guide);
   launch.style.cssText+='display:block;margin:8px 0;min-height:44px;width:100%;';
   addText(guide,'small','原館內古城遊戲可保留進度。2026 年公開活動資料曾使用 1 樓好食間，遊戲不是現行課表。');
  }

  const list=(heading,items)=>{
   addText(guide,'strong',heading);const ul=document.createElement('ul');ul.style.cssText='padding-left:17px;margin:5px 0 11px';
   for(const item of items)addText(ul,'li',item);guide.append(ul);
  };
  list('服務特色',data.services);list('設施與空間（依個別註記）',data.facilities);
  const hr=document.createElement('hr');hr.style.cssText='border:0;border-top:1px solid #bfd5c6;margin:11px 0';guide.append(hr);
  addText(guide,'h3','🎮 '+config.title).style.margin='3px 0';
  const instructions=addText(guide,'p',config.instruction);instructions.style.cssText='padding:10px;background:#e3f2e8;border-radius:11px;font-weight:700;margin:7px 0';
  addText(guide,'p','👆 直接觸碰 3D 物件操作；需搬運時按住拖曳到目標，無需回答問題。');
  if(config.type==='robot')addText(guide,'p','🤖 可以用畫面左下方方向鍵，或鍵盤 ↑ ↓ ← → 移動機器人。');
  const note=addText(guide,'small','※ 原創 3D 示意空間，非場館真實平面圖。'+data.verified);note.style.color='#687a70';
  if(data.source){const link=document.createElement('a');link.href=data.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='查閱已公開的場館資訊';link.style.cssText='display:block;margin:9px 0';guide.append(link)}
 }
 function renderMiniGame(){
  if(!world)return;
  const state=world.getState(),config=world.spec;
  const count=Math.min(state.step,config.count);
  status.textContent=state.completed?'🏆 '+config.title+'｜完成！可按「重新遊玩」再挑戰。':'🎮 '+config.title+'｜進度 '+count+' / '+config.count+'　'+(config.type==='robot'?'使用方向鍵前進':config.type==='music'?'依序敲響亮起的 3D 音板':config.instruction);
 }
 function onProgress({state,spec}){
  renderMiniGame();
  if(state.completed&&!completeFlag){
   completeFlag=true;
   try{const key='pingtung-county-v48-indoor-badges',saved=JSON.parse(localStorage.getItem(key)||'[]');localStorage.setItem(key,JSON.stringify([...new Set([...saved,activeId])]))}catch{}
   window.dispatchEvent(new CustomEvent('happiness-indoor-game-complete',{detail:{venueId:activeId,score:spec.count,gameType:spec.type,mode:'3d'}}));
  }
 }
 function resize(){
  if(!renderer||!camera)return;
  const width=Math.max(1,view.clientWidth),height=Math.max(1,view.clientHeight);
  camera.aspect=width/height;camera.updateProjectionMatrix();renderer.setSize(width,height,false);
 }
 function getHit(event){
  if(!renderer||!world)return null;
  const rect=renderer.domElement.getBoundingClientRect();
  const x=(event.clientX-rect.left)/rect.width*2-1,y=-(event.clientY-rect.top)/rect.height*2+1;
  raycaster.setFromCamera({x,y},camera);
  const intersects=raycaster.intersectObjects(world.pickables,true);
  for(const hit of intersects){
   let node=hit.object;
   while(node&&node!==world.root){
    if(Number.isInteger(node.userData.gameIndex))return {node,index:node.userData.gameIndex};
    node=node.parent;
   }
  }
  return null;
 }
 function pointerDown(event){
  if(!renderer||!world||event.button>0)return;
  const hit=getHit(event);downPoint=[event.clientX,event.clientY];downToken=hit;
  if(world.drag&&hit&&!hit.node.userData.fixed){
   event.preventDefault();
   dragging=hit;controls.enabled=false;
   try{renderer.domElement.setPointerCapture(event.pointerId)}catch{}
  }
 }
 function pointerMove(event){
  if(!dragging||!renderer)return;
  const rect=renderer.domElement.getBoundingClientRect();
  const coords={x:(event.clientX-rect.left)/rect.width*2-1,y:-(event.clientY-rect.top)/rect.height*2+1};
  raycaster.setFromCamera(coords,camera);
  if(raycaster.ray.intersectPlane(plane,hitPoint)){
   dragging.node.position.set(THREE.MathUtils.clamp(hitPoint.x,-3.5,3.5),.37,THREE.MathUtils.clamp(hitPoint.z,-2.7,2.7));
  }
 }
 function pointerUp(event){
  const dragged=dragging;dragging=null;
  if(controls)controls.enabled=true;
  if(dragged){
   event.preventDefault();
   world?.drop(dragged.index,dragged.node.position.x,dragged.node.position.z);
   renderMiniGame();downToken=null;downPoint=null;return;
  }
  if(downToken&&downPoint&&Math.hypot(event.clientX-downPoint[0],event.clientY-downPoint[1])<13)world?.tap(downToken.index);
  downToken=null;downPoint=null;
 }
 function installInput(){
  const el=renderer.domElement;el.addEventListener('pointerdown',pointerDown);
  el.addEventListener('pointermove',pointerMove);el.addEventListener('pointerup',pointerUp);
  el.addEventListener('pointercancel',pointerUp);
 }
 function dpadRender(){
  dpad.replaceChildren();dpad.hidden=world?.spec.type!=='robot';
  if(dpad.hidden)return;
  const keys=[['','',''],['','↑',''],['←','↓','→']];const moves={'↑':[0,-1],'↓':[0,1],'←':[-1,0],'→':[1,0]};
  for(const row of keys)for(const key of row){
   const btn=document.createElement('button');btn.type='button';btn.textContent=key;
   btn.style.cssText='border-radius:9px;border:1px solid #619f91;background:#fff9deeb;color:#315a50;font:800 23px system-ui;cursor:pointer;touch-action:manipulation';
   if(!key)btn.style.visibility='hidden';
   else btn.onclick=()=>world?.move(...moves[key]);
   dpad.append(btn);
  }
 }
 function createSession(){
  scene=new THREE.Scene();
  camera=new THREE.PerspectiveCamera(49,1,.1,100);camera.position.set(5.7,5,7.3);
  scene.add(new THREE.HemisphereLight('#fff5e7','#89ad9e',2.1));
  const sun=new THREE.DirectionalLight('#fff7df',1.85);sun.position.set(-5,9,6);scene.add(sun);
  const mobile=window.matchMedia('(max-width:750px)').matches;
  renderer=new THREE.WebGLRenderer({antialias:!mobile,powerPreference:'low-power',alpha:false});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,mobile?1.25:1.5));
  renderer.outputColorSpace=THREE.SRGBColorSpace;
  renderer.domElement.style.cssText='width:100%;height:100%;display:block;touch-action:none';
  view.append(renderer.domElement);
  controls=new OrbitControls(camera,renderer.domElement);
  controls.enableDamping=true;controls.enablePan=false;controls.target.set(0,.75,.55);
  controls.minDistance=4;controls.maxDistance=12;controls.minPolarAngle=.25;controls.maxPolarAngle=1.48;
  controls.update();raycaster=new THREE.Raycaster();
  world=createIndoorWorld(scene,activeId,onProgress);
  installInput();dpadRender();resize();renderMiniGame();
  const loop=t=>{
   if(!renderer||overlay.hidden)return;
   frame=requestAnimationFrame(loop);
   if(!kitchenActive){world?.tick(t);controls?.update();renderer.render(scene,camera);}
  };frame=requestAnimationFrame(loop);
 }
 function disposeSession(){
  if(frame)cancelAnimationFrame(frame);frame=0;
  dragging=null;downToken=null;downPoint=null;
  controls?.dispose();controls=null;
  scene?.traverse(o=>{
   if(o.geometry?.dispose)o.geometry.dispose();
   const materials=Array.isArray(o.material)?o.material:[o.material];
   for(const m of materials){if(!m)continue;m.map?.dispose();m.dispose?.()}
  });
  world?.dispose();world=null;scene=null;camera=null;
  renderer?.dispose();renderer?.domElement?.remove();renderer=null;
  dpad.hidden=true;
 }
 function restart(){
  if(overlay.hidden)return;
  disposeSession();completeFlag=false;
  try{createSession()}catch(error){console.error('3D indoor game failed',error);status.textContent='目前裝置無法啟動 WebGL 互動遊戲，仍可檢視右方服務與設施介紹。';disposeSession()}
 }
 function closeInterior(){
  if(overlay.hidden)return;
  overlay.hidden=true;overlay.style.display='none';disposeSession();
  window.dispatchEvent(new Event('happiness-interior-close'));
 }
 const guideButton=makeButton('📖 導覽',()=>{
  guideHidden=!guideHidden;guide.classList.toggle('island-guide-hidden',guideHidden);
  guideButton.setAttribute('aria-expanded',String(!guideHidden));
 });
 makeButton('↻ 重玩',restart);
 makeButton('✕ 離開',closeInterior);
 document.addEventListener('keydown',event=>{
  if(overlay.hidden||kitchenActive)return;
  if(event.key==='Escape'){event.preventDefault();closeInterior();return}
  if(world?.spec.type!=='robot')return;
  const moves={ArrowUp:[0,-1],ArrowDown:[0,1],ArrowLeft:[-1,0],ArrowRight:[1,0]};
  if(moves[event.key]){event.preventDefault();world.move(...moves[event.key])}
 });
 window.addEventListener('resize',resize);
 return function openInterior(name,venueId=''){
  if(!overlay.hidden)closeInterior();
  activeId=venueId;activeTitle=name;completeFlag=false;
  // On phones the guide otherwise overlays the touchable 3D game board.
  guideHidden=window.matchMedia('(max-width:750px)').matches;
  guide.classList.toggle('island-guide-hidden',guideHidden);
  title.textContent='🏠 '+name+'｜3D 場館冒險';
  guideButton.setAttribute('aria-expanded',String(!guideHidden));
  renderGuide();
  overlay.hidden=false;overlay.style.display='block';
  window.dispatchEvent(new Event('happiness-interior'));
  try{createSession()}catch(error){
   console.error('3D indoor scene unavailable',error);
   status.textContent='裝置暫時無法啟動 3D 遊戲，右側仍可閱讀服務及設施介紹。';
   disposeSession();
  }
 };
}
