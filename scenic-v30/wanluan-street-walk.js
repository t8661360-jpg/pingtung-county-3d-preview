import * as T from 'three';
import {buildWanluanFacades} from './wanluan-street-facades.js?v=20261204-street-depth';
import {WANLUAN_SOURCES,WANLUAN_STREET,wanluanWalk,wanluanStep} from './wanluan-street-model.js';

export function mountWanluanStreet(onReturn,{buildWalker}={}){
 const dlg=document.createElement('dialog');dlg.className='taiwu-walk';dlg.setAttribute('aria-labelledby','wanluan-street-title');
 dlg.innerHTML='<header><div><small>萬巒 · 3D 遊戲縮景</small><h2 id="wanluan-street-title">萬巒豬腳街</h2></div><button type="button" data-return>返回縣圖</button></header><div class="taiwu-stage"></div><div class="taiwu-actions"><button type="button" data-back>← 往街口</button><button type="button" data-go>沿街往前 →</button></div><p data-here role="status"></p><p>可用方向鍵或按鈕遊覽。這是客庄飲食街區縮景，店家造型與距離是創作，並非實際店家地圖。</p>';
 const link=document.createElement('a');link.href=WANLUAN_SOURCES[0];link.target='_blank';link.rel='noopener noreferrer';link.textContent='國家文化記憶庫｜萬巒豬腳街';dlg.append(link);
 const scene=new T.Scene();scene.background=new T.Color('#c5d9c9');scene.fog=new T.Fog('#d5ddca',22,67);
 const camera=new T.PerspectiveCamera(51,1,.15,90),player=new T.Group(),world=buildWanluanFacades();
 scene.add(world,player,new T.HemisphereLight('#fff2d9','#a68c74',2.15));
 const sun=new T.DirectionalLight('#ffdfaf',2.35);sun.position.set(-6,9,5);scene.add(sun);buildWalker?.(player);
 const keys=new Set(),stage=dlg.querySelector('.taiwu-stage'),status=dlg.querySelector('[data-here]'),go=dlg.querySelector('[data-go]'),back=dlg.querySelector('[data-back]');
 const clear=()=>keys.clear();const accept=e=>{if(['ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();keys.add(e.key);}};
 const release=e=>keys.delete(e.key);let renderer,ro,frame,last=0,dist=0,stop='',returned=false;
 const cleanup=()=>{
  if(returned)return;returned=true;cancelAnimationFrame(frame);ro?.disconnect();
  removeEventListener('blur',clear);dlg.removeEventListener('keydown',accept);dlg.removeEventListener('keyup',release);
  const resources=new Set();scene.traverse(o=>{if(o.geometry)resources.add(o.geometry);for(const m of [].concat(o.material||[])){if(m.map)resources.add(m.map);resources.add(m);}});
  for(const r of resources)r.dispose();renderer?.dispose();renderer?.forceContextLoss();dlg.remove();
 };
 function update(){
  const here=wanluanWalk(dist),ahead=wanluanWalk(dist+3),sign=dist<.1?-.3:.28;
  player.position.set(here.x,.025,here.z);player.rotation.y=Math.PI;
  camera.position.set(here.x+sign,2.63,here.z+3.35);camera.lookAt(ahead.x,1.15,here.z-6.5);
  if(stop!==here.stop.label){stop=here.stop.label;status.textContent=stop+'｜'+here.stop.detail;}
  dlg.dataset.wanluanDistance=dist.toFixed(2);dlg.dataset.wanluanStop=stop;go.disabled=dist>=WANLUAN_STREET.length;back.disabled=dist<=0;
 }
 function motion(t){
  const dt=last?Math.min(.072,(t-last)/1000):0;last=t;
  dist=wanluanStep(dist,Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')),dt);
  update();renderer.render(scene,camera);frame=requestAnimationFrame(motion);
 }
 const step=sign=>{for(let i=0;i<3;i++)dist=wanluanStep(dist,sign,.19);update();};
 go.onclick=()=>step(1);back.onclick=()=>step(-1);dlg.querySelector('[data-return]').onclick=()=>dlg.close();
 dlg.addEventListener('close',()=>{cleanup();onReturn();},{once:true});
 document.body.append(dlg);
 try{
  renderer=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});renderer.setPixelRatio(Math.min(devicePixelRatio||1,1.30));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;
  renderer.domElement.setAttribute('aria-label','萬巒客庄街景與立體店屋');stage.append(renderer.domElement);
  function size(){const rect=stage.getBoundingClientRect();if(rect.width<2||rect.height<2)return;renderer.setSize(rect.width,rect.height,false);camera.aspect=rect.width/rect.height;camera.updateProjectionMatrix();}
  ro=new ResizeObserver(size);ro.observe(stage);dlg.addEventListener('keydown',accept);dlg.addEventListener('keyup',release);addEventListener('blur',clear);
  dlg.showModal();size();update();go.focus();frame=requestAnimationFrame(motion);
 }catch(error){cleanup();throw error;}
}
