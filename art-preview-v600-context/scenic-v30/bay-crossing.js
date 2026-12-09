import {mountDuneGrass} from './bay-shore-grass.js';
import {bayWaterLevel,bayWaterBounds,bayWaterRings,waterTone} from './bay-water-profile.js';
import {mountOuterSurf,mountRoundedBank} from "./bay-outer-surf.js?v=swash-1537";
import {BANK_APPROACHES} from './bay-crossing-model.js?v=swash-1537';
import {mountBayShore} from './bay-shore.js';
import * as T from 'three';
import {BAY_BRIDGE,deckHeight,allowedBridgeStep,mayOpenDeck,atBayLookout,bayCrestCamera} from './bay-crossing-model.js?v=swash-1537';
import {BAY_BIKE,BAY_BIKE_MARKERS,BAY_BIKE_SOURCE,BIKE_SPEED,advanceBayBike,sampleBayBike} from './bay-bike-model.js';
import {WETLAND,mountBayWetland} from './bay-wetland.js';
export function mountBayCrossing(onClose,{buildWalker,appearance,wheelchair=false}={}){
 const pane=document.createElement('dialog');
 pane.className='bay-detail';
 pane.setAttribute('aria-labelledby','bay-bridge-title');
 pane.innerHTML='<div class="bay-title"><div><small>東港 · 立體景區原型</small><h2 id="bay-bridge-title">鵬灣跨海大橋</h2></div><button type="button" data-bay-exit>返回縣圖</button></div><div class="bay-stage" aria-label="步行跨橋模型"></div><div class="bay-controls"><button type="button" data-bay-step="-1">← 往西岸</button><button type="button" data-bay-step="1">往東岸 →</button><button type="button" data-bay-lift>看橋面開啟示意</button><button type="button" data-bay-bike>從西岸騎單車</button><button type="button" data-crest-view hidden>從橋頂望大鵬灣</button><button type="button" data-crest-direction hidden>看出海口與青洲灣</button></div><aside data-wetland-card hidden><strong>崎峰濕地</strong><p>模型裡可看到白身黑翅、長粉腳的高蹺鴴。這是參照當地調查紀錄做的縮景；實地不一定遇得到。</p></aside><p data-bay-status role="status">從岸邊上橋。可以按方向鍵或下方按鈕移動。</p><p>這座橋跨過大鵬灣單口潟湖的出海口。模型呈現弧形橋面、帆形斜張橋塔及可開橋段；不是實際道路、步道路線或開橋時間。</p>';
 const source=document.createElement('a');source.href=BAY_BRIDGE.source;source.textContent='大鵬灣國家風景區｜官方介紹';source.target='_blank';source.rel='noopener noreferrer';pane.append(source);const trail=document.createElement('a');trail.href=BAY_BIKE_SOURCE;trail.textContent='｜環灣路線';trail.target='_blank';trail.rel='noopener noreferrer';pane.append(trail);const wetLink=document.createElement('a');wetLink.href=WETLAND.source;wetLink.textContent='崎峰濕地官方介紹';wetLink.target='_blank';wetLink.rel='noopener noreferrer';const wetCard=pane.querySelector('[data-wetland-card]');wetCard.append(wetLink);document.body.append(pane);
 const crest=pane.querySelector('[data-crest-view]');
 const enterShore=document.createElement('button');enterShore.type='button';enterShore.hidden=true;enterShore.dataset.bayExplore='';enterShore.textContent='走進大鵬灣岸線';pane.querySelector('.bay-controls').append(enterShore);
 let shoreDialog=null;
 const turnCrest=pane.querySelector('[data-crest-direction]');
 let overlooking=false,crestDirection='lagoon';
 const stage=pane.querySelector('.bay-stage'),report=pane.querySelector('[data-bay-status]'),lift=pane.querySelector('[data-bay-lift]'),bikeBtn=pane.querySelector('[data-bay-bike]'),arrows=[...pane.querySelectorAll('[data-bay-step]')];
 const msg=t=>{if(report.textContent!==t)report.textContent=t;};
 pane.querySelector('[data-bay-exit]').onclick=()=>pane.close();
 let cleanup=()=>{};
 pane.addEventListener('close',()=>{shoreDialog?.close();cleanup();pane.remove();onClose();},{once:true});
 pane.showModal();
 try{
  const sc=new T.Scene();sc.background=new T.Color('#aad6dc');sc.fog=new T.Fog('#c7dcdd',68,146);
  const r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio,1.3));stage.append(r.domElement);
  const cam=new T.PerspectiveCamera(41,1,.1,170);
  sc.add(new T.HemisphereLight('#fff8df','#65765d',2.5));
  const sun=new T.DirectionalLight('#fff2ca',2.6);sun.position.set(-5,20,-8);sc.add(sun);
  const mats=new Map();const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.84}));return mats.get(c);};
  function box(w,h,d,c,x,y,z,parent=sc){const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);parent.add(m);return m;}
  function rod(a,b,radius,c,parent=sc){
   const v=new T.Vector3(...b).sub(new T.Vector3(...a));const k=new T.Mesh(new T.CylinderGeometry(radius,radius,v.length(),7),mat(c));
   k.position.copy(new T.Vector3(...a).addScaledVector(v,.5));k.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());parent.add(k);return k;
  }
  // One water surface avoids the overlapping deep and shallow meshes at the bank.
  const shallowsMat=new T.MeshStandardMaterial({vertexColors:true,roughness:.84,side:T.DoubleSide});
  const waterP=[],waterC=[],waterIdx=[],width=bayWaterBounds.length;
  const palette=bayWaterRings.map(([f,hex])=>[f,new T.Color(hex)]);
  for(const z of bayWaterBounds)for(const x of bayWaterBounds){
   waterP.push(x,bayWaterLevel,z);
   const t=waterTone(x,z),i=palette.findIndex(([f])=>f>=t),[hi,hc]=palette[i], [lo,lc]=palette[Math.max(0,i-1)];
   const color=lc.clone().lerp(hc,hi===lo?0:(t-lo)/(hi-lo));waterC.push(color.r,color.g,color.b);
  }
  for(let j=0;j<width-1;j++)for(let i=0;i<width-1;i++){
   const a=j*width+i,b=a+width;waterIdx.push(a,b,a+1,a+1,b,b+1);
  }
  const water=new T.BufferGeometry();
  water.setAttribute('position',new T.Float32BufferAttribute(waterP,3));
  water.setAttribute('color',new T.Float32BufferAttribute(waterC,3));water.setIndex(waterIdx);water.computeVertexNormals();
  sc.add(new T.Mesh(water,shallowsMat));pane.dataset.bayWaterMesh='one';
  for(const x of [-20,20]){
   const bankMaterial=mountRoundedBank(sc,x);mats.set("rounded-bank-"+x,bankMaterial);
   box(12,.1,4.5,'#acac93',x,.69,0);
  }
  const surf=mountOuterSurf(sc);pane.dataset.bayOuterSurf='qingzhou';pane.dataset.bayFoamProfile='shore-height-tapered';
  mats.set('dune-grass',mountDuneGrass(sc));pane.dataset.bayDuneGrass='yes';
  // Short approach ramps connect the rendered deck to the shore on both sides.
  for(const {from,to,yFrom,yTo} of BANK_APPROACHES){
   const mid=(from+to)/2,y=(yFrom+yTo)/2;
   const ramp=box(Math.hypot(to-from,yTo-yFrom)+.04,.2,3.74,'#777d78',mid,y,0);
   ramp.rotation.z=Math.atan2(yTo-yFrom,to-from);
   for(const z of [-1.8,1.8])rod([from,yFrom+.49,z],[to,yTo+.49,z],.037,'#e4eadc');
   for(const x of [from+.28,to-.28])for(const z of [-1.42,1.42])rod([x,-.17,z],[x,deckHeight(x)-.08,z],.17,'#cbd0bf');
  }
  for(let i=0;i<20;i++){
   const x=-11+(i*37%21)*1.05,z=3.2+(i*23%14)*.9;
   box(.95+(i%4)*.24,.02,.047,i%3?'#b8e3d7':'#d5ece2',x,.01,z);
  }
  for(const [start,end] of [[-13,.02],[3.85,13]])for(let a=start;a<end;a+=.48){
   const b=Math.min(a+.48,end);
   const y0=deckHeight(a),y1=deckHeight(b),center=(a+b)/2;
   const d=box(b-a+.045,.2,3.75,'#777d78',center,(y0+y1)/2,0);
   d.rotation.z=Math.atan2(y1-y0,b-a);
   for(const z of [-1.8,1.8]){
    rod([a,y0+.49,z],[b,y1+.49,z],.037,'#e4eadc');
    box(.05,.42,.055,'#d3e1d8',center,(y0+y1)/2+.24,z);
   }
   box(.27,.011,.045,'#eed491',center,(y0+y1)/2+.109,0);
  }
  for(const x of [-10,-6,7,10])for(const z of [-1.29,1.29]){
   rod([x,-.1,z],[x,deckHeight(x)-.08,z],.15,'#cbd0bf');
  }
  const towerX=-4.8,apex=[-6.5,10.1,0];
  for(const z of [-1.65,1.65]){
   rod([towerX,-.22,z],apex,.17,'#ecf2e5');
   for(const x of [-11.5,-10,-8.5,-7,0,4.5,6.7,8.8]) rod(apex,[x,deckHeight(x)+.13,z],.018,'#eff4e5');
  }
  const leaf=new T.Group();leaf.position.set(.02,deckHeight(1.85),0);sc.add(leaf);
  box(3.79,.21,3.72,'#777d78',1.89,0,0,leaf);
  for(const z of [-1.8,1.8]){
   box(3.79,.072,.052,'#e3eadd',1.89,.48,z,leaf);
   for(let i=0;i<5;i++)box(.05,.44,.05,'#e3eadd',i*.83+.22,.22,z,leaf);
  }
  const walker=new T.Group(),model=new T.Group();walker.add(model);sc.add(walker);
  const limbs=buildWalker?.(model);
  if(limbs){
   pane.dataset.bayAvatar='v48';pane.dataset.bayAvatarTop=appearance??'';
  }else{
   const jacket=new T.Mesh(new T.CapsuleGeometry(.25,.37,3,9),mat('#d16e43'));jacket.position.y=.56;model.add(jacket);
   const face=new T.Mesh(new T.SphereGeometry(.212,10,8),mat('#d6a077'));face.position.y=1.03;model.add(face);
  }
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const disposeAvatar=()=>{if(!limbs)return;const seen=new Set();model.traverse(obj=>{if(obj.isMesh&&obj.material&&!seen.has(obj.material)){seen.add(obj.material);obj.material.dispose();}});};
  const bike=new T.Group();sc.add(bike);bike.visible=false;
  for(const z of [-.45,.45]){const tyre=new T.Mesh(new T.TorusGeometry(.22,.028,7,16),mat('#383e3d'));tyre.rotation.y=Math.PI/2;tyre.position.set(0,.22,z);bike.add(tyre);}
  rod([0,.24,-.45],[0,.6,0],.04,'#dd8753',bike);rod([0,.6,0],[0,.24,.45],.04,'#e28d57',bike);
  box(.25,.085,.14,'#715444',0,.58,-.15,bike);
  const bankGround=new T.Group();sc.add(bankGround);bankGround.visible=false;
  // Outer bank and lane follow the same coordinates as rider movement.
  for(let i=1;i<=12;i++){
   const [a,b]=[BAY_BIKE.points[i-1],BAY_BIKE.points[i]],dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz),cx=(a[0]+b[0])/2,cz=(a[1]+b[1])/2;
   const bank=box(4.4,.42,length+.5,'#a6bc88',cx,.43,cz,bankGround);bank.rotation.y=Math.atan2(dx,dz);
   const lane=box(1.22,.04,length+.06,'#c9af83',cx,.675,cz,bankGround);lane.rotation.y=bank.rotation.y;
   const cap=new T.Mesh(new T.CylinderGeometry(2.18,2.2,.42,12),mat('#a6bc88'));cap.position.set(b[0],.43,b[1]);bankGround.add(cap);
  }
  for(const [i,m] of BAY_BIKE_MARKERS.entries()){
   if(!i||i===BAY_BIKE_MARKERS.length-1)continue;
   const [x,z]=m.point;
   box(.115,1.35,.12,'#795d49',x,.78,z+.82,bankGround);
   box(.78,.47,.14,['#d3a568','#88b0a0','#8eab8f','#c6a479','#5da7a0'][i-1],x,1.36,z+.82,bankGround);
  }
  const innerShore=mountBayShore(bankGround);
  const wetland=mountBayWetland(bankGround);
  let cycling=false,bikeDistance=0,bikeTarget=0,lastBikeMarker=null;
  bikeBtn.onclick=()=>{
   if(overlooking)return;
   if(!cycling&&x>-12.8){msg('回到西岸才能領單車。');return;}
   cycling=!cycling;wetCard.hidden=true;bankGround.visible=cycling;bike.visible=cycling;
   bikeBtn.textContent=cycling?'停止騎乘，回到西岸':'從西岸騎單車';
   arrows[0].textContent=cycling?'← 後退':'← 往西岸';
   arrows[1].textContent=cycling?'向前騎 →':'往東岸 →';
   if(cycling){bikeDistance=bikeTarget=0;lastBikeMarker=null;msg('在大鵬灣單車站準備出發。按 → 騎上環灣路線。');}
   else{msg('已下車回到西岸。可以步行，或返回縣圖。');}
  };
  let x=-14.4,target=x,opening=false,angle=0,frame=0,t0=0,buttonHeld=0,previousDock='west',onClosed=false;
  function turn(dir){if(overlooking){return;}if(cycling){bikeTarget=Math.max(0,Math.min(BAY_BIKE.length,bikeTarget+dir*8));return;}target=Math.max(-14.7,Math.min(14.7,target+dir*2.4));}
  for(const b of pane.querySelectorAll('[data-bay-step]')) b.onclick=()=>turn(Number(b.dataset.bayStep));
  lift.onclick=()=>{
   if(overlooking)return;
   if(!mayOpenDeck(cycling&&sampleBayBike(bikeDistance).z<1.1?sampleBayBike(bikeDistance).x:cycling?-13:x,opening)){msg('先走離可升起的橋段，再看開橋。');return;}
   opening=!opening;lift.textContent=opening?'放下橋面':'看橋面開啟示意';msg(opening?'橋面升起時不能走過可動橋段。':'橋面放回原位後可通行。');
  };
  crest.onclick=()=>{
   const pos=cycling?sampleBayBike(bikeDistance):{x,z:.87};
   if(!overlooking&&!atBayLookout(pos.x,pos.z))return;
   overlooking=!overlooking;buttonHeld=0;if(cycling)bikeTarget=bikeDistance;else target=x;
   crest.textContent=overlooking?'回到橋面視角':'從橋頂望大鵬灣';
   pane.dataset.bayCrestView=overlooking?'on':'off';
   crestDirection='lagoon';enterShore.hidden=!overlooking;turnCrest.hidden=!overlooking;turnCrest.textContent='看出海口與青洲灣';
   pane.dataset.bayCrestDirection=overlooking?'lagoon':'off';
   if(!overlooking)crest.focus();
   for(const item of [...arrows,lift,bikeBtn]) item.disabled=overlooking;
   msg(overlooking?'橋頂展望：橋內是潟湖，出海口外側可往青洲灣。這是遊戲景觀示意。':'已回到原位置及行進方式。');
  };
  enterShore.onclick=()=>{
   if(!overlooking||shoreDialog)return;
   const w=document.createElement('dialog');shoreDialog=w;w.className='bay-explore-dialog';w.setAttribute('aria-label','大鵬灣岸線可步行原型');
   Object.assign(w.style,{width:'min(96vw,1080px)',height:'min(94dvh,760px)',padding:'0',overflow:'hidden',background:'#f5f1df',border:'1px solid #749687',borderRadius:'12px'});
   const shell=document.createElement('div');Object.assign(shell.style,{height:'100%',display:'flex',flexDirection:'column'});
   const top=document.createElement('header');Object.assign(top.style,{padding:'3px 8px',color:'#244b3d',background:'#f5f1df',border:'0',textAlign:'left'});
   const back=document.createElement('button');back.type='button';back.textContent='返回鵬灣跨海大橋';top.append(back);
   const view=document.createElement('iframe');view.title='大鵬灣岸線步行試玩';view.style.cssText='width:100%;flex:1;min-height:0;border:0';view.src=new URL('../bay-demo/index.html?arrival=crest',import.meta.url);
   shell.append(top,view);w.append(shell);document.body.append(w);
   back.onclick=()=>w.close();w.addEventListener('close',()=>{w.remove();shoreDialog=null;if(pane.open)enterShore.focus();},{once:true});w.showModal();back.focus();
  };
  turnCrest.onclick=()=>{
   if(!overlooking)return;
   crestDirection=crestDirection==='lagoon'?'sea':'lagoon';
   pane.dataset.bayCrestDirection=crestDirection;
   turnCrest.textContent=crestDirection==='sea'?'看潟湖內側':'看出海口與青洲灣';
   msg(crestDirection==='sea'?'橋頂看出海口外側：青洲灣的淡沙與往岸的浪花。':'橋頂看潟湖內側：水面較平靜，遊戲縮景不作導航。');
  };
  function renderCrest(px,pz){
   crest.hidden=!overlooking&&!atBayLookout(px,pz);
   if(!overlooking)return false;
   const view=bayCrestCamera(px,pz,crestDirection);
   cam.position.set(...view.position);cam.lookAt(...view.look);
   r.render(sc,cam);
   return true;
  }
  pane.addEventListener('keydown',e=>{
   if(overlooking&&e.key!=='Escape')return;
   if(overlooking&&e.key==='Escape'){e.preventDefault();e.stopPropagation();crest.click();return;}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){if(e.repeat)return;e.preventDefault();buttonHeld=e.key==='ArrowLeft'?-1:1;if(cycling)bikeTarget=buttonHeld>0?BAY_BIKE.length:0;else target=x+buttonHeld*30;}
  });
  pane.addEventListener('keyup',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){buttonHeld=0;if(cycling)bikeTarget=bikeDistance;else target=x;}});
  pane.addEventListener('focusout',()=>{if(buttonHeld){buttonHeld=0;if(cycling)bikeTarget=bikeDistance;else target=x;}});
  function size(){const {width,height}=stage.getBoundingClientRect();if(!height||!width)return;r.setSize(width,height,false);cam.aspect=width/height;cam.updateProjectionMatrix();}
  const observer=new ResizeObserver(size);observer.observe(stage);size();
  function tick(t){
   if(shoreDialog?.open){frame=requestAnimationFrame(tick);return;}
   surf.frame(t/1000,reduced.matches);
   const dt=Math.min(.055,(t-(t0||t))/1000);t0=t;
   const goal=opening?Math.PI*75/180:0;
   angle+=Math.sign(goal-angle)*Math.min(Math.abs(goal-angle),dt*1.0);leaf.rotation.z=angle;pane.dataset.bayDeck=(angle*180/Math.PI).toFixed(1);
   if(cycling){
    const movement=Math.sign(bikeTarget-bikeDistance)*Math.min(Math.abs(bikeTarget-bikeDistance),dt*BIKE_SPEED);
    const next=advanceBayBike(bikeDistance,movement,angle);const p=next.position;bikeDistance=p.d;
    walker.position.set(p.x,p.y-.14,p.z);bike.position.set(p.x,p.y-.13,p.z);bike.rotation.y=p.heading;
    walker.rotation.y=Math.PI/2+p.heading;
    const marker=BAY_BIKE_MARKERS.find(m=>Math.abs(m.distance-bikeDistance)<4.5);
    const wetHere=marker?.name===WETLAND.name;wetCard.hidden=!wetHere;wetland.frame(dt);
    if(next.blocked){bikeTarget=bikeDistance;msg('橋面抬起中，請等放平，再騎過橋。');}
    else if(p.finished)msg('已完成一圈，回到大鵬灣單車站。');
    else if(marker?.name&&marker.name!==lastBikeMarker){lastBikeMarker=marker.name;msg('抵達 '+marker.name+'。可繼續往前騎。');}
    pane.dataset.bayBikeDistance=bikeDistance.toFixed(2);pane.dataset.bayBikeComplete=String(p.finished);
    if(!renderCrest(p.x,p.z)){cam.position.set(p.x+8,11,p.z+14);cam.lookAt(p.x-(wetHere?2:0),1.3,p.z-(wetHere?2:0));r.render(sc,cam);}frame=requestAnimationFrame(tick);return;
   }
   const end=Math.max(-14.7,Math.min(14.7,target));const q=x+Math.sign(end-x)*Math.min(Math.abs(end-x),dt*4.0);
   const moving=Math.abs(q-x)>.001&&allowedBridgeStep(x,q,angle);
   if(moving&&limbs)walker.rotation.y=q>x?Math.PI/2:-Math.PI/2;
   if(allowedBridgeStep(x,q,angle))x=q;
   else{target=x;msg('橋面尚未放平，請先在岸側等候。');}
   walker.position.set(x,Math.abs(x)>13?.71:deckHeight(x)+.12,.87);
   if(limbs){
    const animate=moving&&!wheelchair&&!reduced.matches;
    for(const [i,leg] of limbs.legs.entries())leg.rotation.x=animate?Math.sin(t*.011+i*Math.PI)*.42:0;
    for(const [i,arm] of limbs.arms.entries())arm.rotation.x=animate?Math.sin(t*.011+(i+1)*Math.PI)*.25:0;
   }
   const loc=x< -12.8?'西岸':x>12.8?'東岸':'橋面';
   const locState=x< -12.8?'west':x>12.8?'east':'deck';
   if(previousDock!==locState&&angle<.001){msg('目前在'+loc+'。可繼續步行，或返回縣圖。');previousDock=locState;}
   pane.dataset.bayPosition=x.toFixed(2);
   const side=cam.aspect<1.15?16:24;
   if(!renderCrest(x,.87)){cam.position.set(x*.64+2.5,side*.52,side);cam.lookAt(x*.79,2.85,0);r.render(sc,cam);}
   frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  cleanup=()=>{
   if(onClosed)return;onClosed=true;cancelAnimationFrame(frame);observer.disconnect();
   sc.traverse(obj=>obj.geometry?.dispose());for(const m of mats.values())m.dispose();for(const m of wetland.materials.values())m.dispose();innerShore.material.dispose();shallowsMat.dispose();
   disposeAvatar();surf.dispose();r.dispose();r.forceContextLoss();
  };
 }catch(e){msg('此裝置暫時不能啟用立體展景。仍可看下方官方景點資訊、或返回縣圖。');lift.disabled=true;bikeBtn.disabled=true;pane.querySelectorAll('[data-bay-step]').forEach(el=>el.disabled=true);}
 return pane;
}
