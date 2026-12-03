import {SEA_Y} from './coast-profile.js';
import {AVATAR_OPTIONS,AVATAR_DEFAULTS,normalizeAvatar} from './avatar-wardrobe.js';
import {buildAvatarModel} from './avatar-model.js';
import {RAIL_STATIONS,railStationWalkPosition,followRailRide} from './railway.js';
import {FERRY_PORTS,FERRY_BERTHS,ferryRoute,ferryGuideOrigin} from './ferry.js';
import {isBlocked} from './obstacles.js';
import {walkable,ISLANDS,BRIDGES,insideIsland,onDonggangScenicBridge} from './islands.js';
import * as THREE from 'three';
import {findWalkingPath} from './navigation.js';
// The animation loop never reruns pathfinding just to look for another likely
// endpoint. Check land/obstacles and inter-island reachability first.
const walkGroups=ISLANDS.map((_,j)=>j);
for(const [a,b] of BRIDGES){
 const from=walkGroups[b],to=walkGroups[a];
 for(let j=0;j<walkGroups.length;j++)if(walkGroups[j]===from)walkGroups[j]=to;
}
const coastComponent=(x,z)=>walkGroups[ISLANDS.findIndex((_,j)=>insideIsland(x,z,j))];
const usable=(x,z)=>walkable(x,z)&&!isBlocked(x,z);
const scanAngles=Array.from({length:16},(_,i)=>[Math.cos(i*Math.PI/8),Math.sin(i*Math.PI/8)]);
export function planAvatarWalk(from,x,z,search=findWalkingPath){
 if(!usable(...from))return null;
 const fromGroup=coastComponent(...from);
 function pick(tx,tz){
  if(!usable(tx,tz))return null;
  const toGroup=coastComponent(tx,tz);
  return fromGroup===undefined||toGroup===undefined||fromGroup===toGroup?[tx,tz]:null;
 }
 let goal=pick(x,z);
 if(!goal){
  searchGoal:for(const radius of [.24,.48,.75,1.05])for(const [dx,dz] of scanAngles){
   goal=pick(x+dx*radius,z+dz*radius);
   if(goal)break searchGoal;
  }
 }
 if(!goal)return null;
 const dist=Math.hypot(goal[0]-from[0],goal[1]-from[1]);
 if(dist<3.5){
  const n=Math.ceil(dist/.10);
  let direct=true;
  for(let i=1;i<n;i++){
   const f=i/n;
   if(!usable(from[0]+(goal[0]-from[0])*f,from[1]+(goal[1]-from[1])*f)){direct=false;break}
  }
  if(direct)return {path:[from,goal],goal};
 }
 // One full search per tap, not one search for every alternate endpoint.
 const path=search(from,goal,.28);
 return path?.length>1?{path,goal}:null;
}
/* Original low-poly player system for Pingtung Happiness Island V2. */
export function mountAvatar(world,camera,controls){
 const css=document.createElement('style');css.textContent=`
.avatar-tools{position:fixed;left:14px;bottom:16px;z-index:30;display:flex;gap:7px;align-items:center;flex-wrap:wrap}.avatar-tools button,.avatar-sheet button{border:1px solid #8bb9a5;background:#fffef5;color:#23594b;border-radius:12px;padding:9px 13px;font-weight:700;cursor:pointer;box-shadow:0 3px 12px #0002}.avatar-sheet{position:fixed;z-index:50;inset:8% auto auto 50%;transform:translateX(-50%);width:min(94vw,470px);max-height:83vh;overflow:auto;padding:20px;background:#fffdf5;border:2px solid #78ae95;border-radius:20px;box-shadow:0 15px 80px #0006;color:#294c42}.avatar-sheet[hidden]{display:none}.avatar-sheet h2{margin:0 0 8px;color:#674c3d;font-size:24px}.avatar-sheet p{font-size:12px;color:#8d7868;line-height:1.65}.avatar-sheet{background:linear-gradient(145deg,#fff4e3,#f3e5d1);border-color:#d8b99b;box-shadow:0 24px 70px #42302570}.avatar-fields label{padding:10px;border-radius:14px;background:#fffaf2;border:1px solid #e8d5bd;box-shadow:0 3px 8px #745c3710}.avatar-fields select:focus,.avatar-fields input:focus{outline:2px solid #cb956c}.avatar-sheet button{background:#f5d2aa;border-color:#cba77f;color:#6b4730}.avatar-fields{display:grid;grid-template-columns:1fr 1fr;gap:10px}.avatar-fields label{font-size:13px;font-weight:700}.avatar-fields input,.avatar-fields select{display:block;width:100%;padding:8px;border:1px solid #aac5b6;border-radius:9px;background:white;color:#203f34}.avatar-actions{display:flex;justify-content:space-between;margin-top:16px}.avatar-pad{position:fixed;z-index:29;right:15px;bottom:16px;display:grid;grid-template-columns:repeat(3,43px);gap:3px;touch-action:none}.avatar-pad button{background:#f6fff1e8;border:1px solid #86ad9a;border-radius:10px;height:42px;font-weight:800;color:#245748;touch-action:none}.avatar-pad .empty{visibility:hidden}@media(max-width:650px){.avatar-tools{bottom:172px;left:10px}.avatar-pad{bottom:12px}.avatar-sheet{top:4%;max-height:91vh}}`;document.head.append(css);
 const options=AVATAR_OPTIONS;
 const defaults=AVATAR_DEFAULTS;
 let state={...defaults};
 try{state=normalizeAvatar(JSON.parse(localStorage.getItem('happiness-avatar-v3')||localStorage.getItem('happiness-avatar-v2')||'{}'))}catch{state={...defaults}}
 const fields=[['name','角色名字'],['gender','性別選擇'],['skin','膚色'],['body','體型'],['face','臉部風格'],['eyeColor','眼睛顏色'],
 ['hair','髮型'],['hairColor','髮色'],['top','上衣色彩'],['outfit','服裝款式'],['bottom','褲裝／裙裝'],
 ['hat','帽子'],['shoes','鞋子'],['accessory','配件'],['mobility','移動方式']];
 const sheet=document.createElement('section');sheet.className='avatar-sheet';sheet.hidden=true;sheet.setAttribute('aria-label','人物造型設定');sheet.innerHTML='<h2>🧑‍🎨 我的幸福探險家</h2><p>全新 3D 角色設計｜性別不限制服裝；可自由搭配髮型、髮色、臉型、體型、服飾及配件。設定僅儲存在本機。</p><div class="avatar-fields">'+fields.map(([k,label])=>'<label>'+label+(k==='name'?'<input data-avatar="'+k+'" maxlength="18">':'<select data-avatar="'+k+'">'+options[k].map(x=>'<option>'+x+'</option>').join('')+'</select>')+'</label>').join('')+'</div><div class="avatar-actions"><button data-avatar-close>關閉</button><button data-avatar-save>儲存並套用</button></div>';document.body.append(sheet);
 const tools=document.createElement('div');tools.className='avatar-tools';tools.innerHTML='<button data-avatar-open>🧑‍🎨 自訂人物</button><button data-avatar-center>📍 跟隨角色</button>';document.body.append(tools);
 const navigationHint=document.createElement('div');navigationHint.dataset.navigationHint='';navigationHint.textContent='👆 點選島嶼或橋樑，人物自動前往';navigationHint.style.cssText='position:fixed;bottom:12px;right:12px;z-index:25;background:#fff9e9e8;padding:8px 11px;border-radius:12px;color:#315a4a;font:600 12px system-ui;pointer-events:none';document.body.append(navigationHint);
 const group=new THREE.Group();const startIsland=ISLANDS.find(i=>i.id==='pingtung');group.position.set(startIsland.cx+2.25,.22,startIsland.cz+1.25);world.add(group);
 function renderAvatar(){buildAvatarModel(group,state)}

 renderAvatar();
 function sync(){sheet.querySelectorAll('[data-avatar]').forEach(el=>el.value=state[el.dataset.avatar])}
 tools.querySelector('[data-avatar-open]').onclick=()=>{sync();sheet.hidden=false};sheet.querySelector('[data-avatar-close]').onclick=()=>sheet.hidden=true;
 sheet.querySelector('[data-avatar-save]').onclick=()=>{
  const entry={};sheet.querySelectorAll('[data-avatar]').forEach(el=>entry[el.dataset.avatar]=el.value);
  state=normalizeAvatar(entry);try{localStorage.setItem('happiness-avatar-v3',JSON.stringify(state))}catch{}
  renderAvatar();sheet.hidden=true;
 };
 // Fast outfit presets that still keep the selected gender, skin tone and face.
 const presets=document.createElement('div');
 presets.style.cssText='display:flex;flex-wrap:wrap;gap:5px;margin:12px 0';
 const outfits=[
  ['🌿 森林探險',{outfit:'探索背心',top:'森林綠',bottom:'工作褲',hat:'漁夫帽',shoes:'棕色短靴'}],
  ['🧥 韓系正式',{outfit:'正式西裝',top:'炭灰',bottom:'黑色褲',hair:'韓系微捲',shoes:'黑色球鞋'}],
  ['🏃 運動日',{outfit:'運動服',top:'天空藍',bottom:'運動短褲',shoes:'白色球鞋'}],
  ['🌸 客庄花布',{outfit:'客家花布',top:'櫻花粉',bottom:'格紋裙',hair:'編髮'}],
  ['🌊 海風水手',{outfit:'水手風',top:'海洋藍',bottom:'白長褲',hat:'遮陽帽'}]
 ];
 for(const [label,fieldsPreset] of outfits){
  const btn=document.createElement('button');btn.type='button';btn.textContent=label;
  btn.style.cssText='padding:7px 8px;border-radius:10px;border:1px solid #c4a481;background:#fff7e8;color:#70503a;font-size:12px';
  btn.onclick=()=>{for(const [key,value] of Object.entries(fieldsPreset)){const select=sheet.querySelector('[data-avatar="'+key+'"]');if(select)select.value=value}};
  presets.append(btn);
 }
 sheet.querySelector('.avatar-fields').after(presets);
 tools.querySelector('[data-avatar-center]').onclick=()=>{controls.target.copy(group.position).add(new THREE.Vector3(0,.6,0));camera.position.copy(controls.target).add(new THREE.Vector3(5,7,10));controls.update()};
 let route=[],routeIndex=0,pendingVenue=null,boarding=null,replans=0,finalDestination=null,pendingFerry=null;
 const routeMark=new THREE.Mesh(new THREE.RingGeometry(.13,.18,24),new THREE.MeshBasicMaterial({color:'#ffe36e',side:THREE.DoubleSide,depthTest:false}));
 routeMark.rotation.x=-Math.PI/2;routeMark.visible=false;world.add(routeMark);
 function setDestination(x,z,venue=null,via=[]){
  if(boarding||trainRiding)return false;
  if(!walkable(group.position.x,group.position.z)||isBlocked(group.position.x,group.position.z)){
   let recovered=false;for(let radius=.3;radius<=2.4&&!recovered;radius+=.3)for(let k=0;k<24;k++){
    const a=k*Math.PI/12,nx=group.position.x+Math.cos(a)*radius,nz=group.position.z+Math.sin(a)*radius;
    if(walkable(nx,nz)&&!isBlocked(nx,nz)){group.position.x=nx;group.position.z=nz;recovered=true;break}
   }
 }
  let start=[group.position.x,group.position.z],next;
  const waypoints=Array.isArray(via)?via.slice(0,4).filter(p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite)):[];
  const joined=[];
  for(const [rx,rz] of [...waypoints,[x,z]]){
   const leg=planAvatarWalk(start,rx,rz);if(!leg){next=null;break;}
   joined.push(...(joined.length?leg.path.slice(1):leg.path));start=leg.goal;next={goal:leg.goal,path:joined};
  }
  if(!next){
   navigationHint.textContent='⚠️ 此處沒有可步行路線；請點選道路、橋樑或搭船碼頭';
   route=[];routeIndex=0;routeMark.visible=false;return false;
  }
  pendingVenue=venue;finalDestination=next.goal;replans=0;route=next.path;routeIndex=1;
  routeMark.position.set(next.goal[0],.28,next.goal[1]);routeMark.visible=true;
  navigationHint.textContent='🚶 已設定目的地，人物正在自動前往';return true;
 }
 window.addEventListener('happiness-walk-to',e=>{const {x,z}=e.detail||{};if(Number.isFinite(x)&&Number.isFinite(z))setDestination(x,z,e.detail?.venue||null,e.detail?.via)});
 window.addEventListener('blur',()=>{route=[];routeMark.visible=false});
 // Rail service: walking, accurate platform ETA, boarding and disembarking.
 const trainPanel=document.createElement('section');trainPanel.id='happiness-train-boarding';trainPanel.dataset.travelNow='train';
 trainPanel.setAttribute('aria-label','蒸汽火車站候車資訊');
 trainPanel.style.cssText='position:fixed;right:12px;bottom:264px;z-index:64;max-width:min(85vw,330px);background:#fff9e9f2;border:2px solid #679b88;border-radius:15px;padding:10px;color:#254b42;box-shadow:0 7px 25px #0003;font:600 13px system-ui';
 trainPanel.hidden=true;document.body.append(trainPanel);
 const trainGuide=document.createElement('button');trainGuide.id='happiness-train-guide';trainGuide.dataset.travelGuide='train';
 trainGuide.type='button';trainGuide.textContent='🚂 前往火車站';
 trainGuide.style.cssText='position:fixed;right:14px;bottom:225px;z-index:61;padding:10px 12px;border:2px solid #80b6a5;border-radius:13px;background:#fff4dc;color:#28574b;font-weight:800;cursor:pointer';
 document.body.append(trainGuide);
 let trainDestination=null,trainRiding=false,trainPending=null,lastStation=null,stopFollowing=null;
 let stationCheckX=NaN,stationCheckZ=NaN,nearPlatform=null;
 const stationIndex=new Map(RAIL_STATIONS.map(st=>[st.id,st]));
 const stationById=id=>stationIndex.get(id);
 const platformPosition=railStationWalkPosition;
 const nearestStation=()=>{
  const {x,z}=group.position;
  let best=RAIL_STATIONS[0],min=Infinity;
  for(const st of RAIL_STATIONS){
   const dist=(x-st.x)**2+(z-st.z)**2;
   if(dist<min){min=dist;best=st}
  }
  return best;
 };
 const atPlatform=()=>{
  const {x,z}=group.position;
  if(x===stationCheckX&&z===stationCheckZ)return nearPlatform;
  stationCheckX=x;stationCheckZ=z;nearPlatform=null;
  let best=1.3**2;
  for(const station of RAIL_STATIONS){
   const dist=(x-station.platformX)**2+(z-station.platformZ)**2;
   if(dist<best){best=dist;nearPlatform=station}
  }
  return nearPlatform;
 };
 const walkToStation=(st)=>{
  if(!st||trainRiding||boarding)return;
  const [x,z]=platformPosition(st);
  pendingFerry=null;trainPending=null;trainDestination=null;
  if(!setDestination(x,z)){navigationHint.textContent='⚠️ 無法步行至'+st.name+'，請先靠近該島嶼或使用相連橋樑';return}
  navigationHint.textContent='🚶 正步行前往'+st.name;
 };
 trainGuide.onclick=()=>walkToStation(nearestStation());
 window.addEventListener('happiness-walk-station',e=>walkToStation(stationById(e.detail?.id)));
 const trainTitle=document.createElement('div');trainTitle.style.fontWeight='800';
 const trainSelect=document.createElement('select');trainSelect.setAttribute('aria-label','選擇目的地車站');
 trainSelect.style.cssText='margin:8px 5px 8px 0;padding:8px;max-width:100%;border-radius:8px';
 trainSelect.onchange=()=>{trainDestination=trainSelect.value};
 const trainBoard=document.createElement('button');trainBoard.type='button';
 trainBoard.style.cssText='padding:8px;border-radius:9px;background:#bce1cf;border:1px solid #659b85;font-weight:800;cursor:pointer';
 trainBoard.onclick=()=>{
  const st=atPlatform();if(!st||!trainSelect.value)return;
  trainDestination=trainSelect.value;trainPending=st.id;
  navigationHint.textContent='🚉 等候'+st.name+'列車進站，將前往'+stationById(trainDestination).name;
  trainBoard.textContent='✅ 已候車，進站自動上車';
 };
 trainPanel.append(trainTitle,trainSelect,trainBoard);
 const setText=(node,value)=>{if(node.textContent!==value)node.textContent=value};
 function hideTrainPanel(){
  if(!trainPanel.hidden)trainPanel.hidden=true;
  lastStation=null;
 }
 function advanceRider({x,y,z,heading,stopped,stationId}){
  const shiftX=x-group.position.x,shiftY=y-group.position.y,shiftZ=z-group.position.z;
  group.position.set(x,y,z);group.rotation.y=heading;
  camera.position.x+=shiftX;camera.position.y+=shiftY;camera.position.z+=shiftZ;
  controls.target.x+=shiftX;controls.target.y+=shiftY;controls.target.z+=shiftZ;
  if(!stopped||stationId!==trainDestination)return;
  const dest=stationById(trainDestination),[sx,sz]=platformPosition(dest);
  stopFollowing?.();stopFollowing=null;
  trainRiding=false;trainDestination=null;group.visible=true;
  const dx=sx-x,dy=.22-y,dz=sz-z;
  group.position.set(sx,.22,sz);camera.position.x+=dx;camera.position.y+=dy;camera.position.z+=dz;
  controls.target.x+=dx;controls.target.y+=dy;controls.target.z+=dz;
  hideTrainPanel();trainGuide.hidden=false;
  navigationHint.textContent='🚉 已抵達'+dest.name+'，人物已下車';
 }
 window.addEventListener('happiness-train-tick',({detail:state})=>{
  if(!state||boarding||trainRiding)return;
  const st=atPlatform();
  if(!st){hideTrainPanel();return}
  // Arrivals publish instantly, not only on the throttled ETA interval.
  if(trainPending===st.id&&trainDestination&&state.stopped&&state.stationId===st.id){
   trainRiding=true;trainPending=null;pendingFerry=null;pendingVenue=null;route=[];routeIndex=0;routeMark.visible=false;
   stopFollowing=followRailRide(world,advanceRider);
   group.visible=false;hideTrainPanel();trainGuide.hidden=true;
   navigationHint.textContent='🚂 已在'+st.name+'上車，目的地：'+stationById(trainDestination).name;
   return;
  }
  if(trainPanel.hidden)trainPanel.hidden=false;
  if(lastStation!==st.id){
   lastStation=st.id;trainSelect.replaceChildren();
   for(const station of RAIL_STATIONS){
    if(station.id===st.id)continue;
    const option=document.createElement('option');option.value=station.id;option.textContent=station.name;trainSelect.append(option);
   }
   if(trainDestination&&trainDestination!==st.id)trainSelect.value=trainDestination;
  }
  const eta=state.stations?.find(x=>x.id===st.id)?.etaSeconds;
  setText(trainTitle,'🚉 '+st.name+'｜遊戲模擬：'+(state.stopped&&state.stationId===st.id?'列車已進站':Number.isFinite(eta)?'約 '+eta+' 秒進站':'等待班次資訊'));
  setText(trainBoard,trainPending===st.id?'✅ 已候車，進站自動上車':'🚂 選擇目的地並候車');
 });
 const dong=ISLANDS.find(x=>x.id==='donggang'),liu=ISLANDS.find(x=>x.id==='xiaoliuqiu');
 const landing=FERRY_PORTS;
 const ferryButton=document.createElement('button');ferryButton.id='happiness-ferry-board';ferryButton.dataset.travelNow='ferry';ferryButton.type='button';ferryButton.hidden=true;
 ferryButton.style.cssText='position:fixed;right:14px;bottom:115px;z-index:60;padding:12px 15px;border:2px solid #78acaa;border-radius:14px;background:#fff7d7;color:#245a59;font-weight:800;box-shadow:0 4px 18px #0004;cursor:pointer';
 document.body.append(ferryButton);
 const ferryGuide=document.createElement('button');ferryGuide.id='happiness-ferry-guide';ferryGuide.dataset.travelGuide='ferry';ferryGuide.type='button';ferryGuide.textContent='⛴️ 前往小琉球／搭船';ferryGuide.style.cssText='position:fixed;right:14px;bottom:170px;z-index:61;padding:12px 14px;border:2px solid #7db4c3;border-radius:14px;background:#e7f8ff;color:#24546c;font-weight:800;box-shadow:0 4px 18px #0004;cursor:pointer';document.body.append(ferryGuide);
 const boat=new THREE.Group();boat.visible=false;world.add(boat);
 const hull=new THREE.Mesh(new THREE.BoxGeometry(.92,.21,.52),new THREE.MeshStandardMaterial({color:'#d18456'}));boat.add(hull);
 const cabin=new THREE.Mesh(new THREE.BoxGeometry(.48,.32,.4),new THREE.MeshStandardMaterial({color:'#f7e8cd'}));cabin.position.set(0,.26,0);boat.add(cabin);
 const mast=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,.8,8),new THREE.MeshStandardMaterial({color:'#faf4e6'}));mast.position.set(-.23,.51,0);boat.add(mast);
 const sail=new THREE.Mesh(new THREE.ConeGeometry(.22,.5,3),new THREE.MeshStandardMaterial({color:'#f5c86f'}));sail.position.set(-.23,.66,0);sail.rotation.z=Math.PI/2;boat.add(sail);
 const nearby=a=>(group.position.x-landing[a.id][0])**2+(group.position.z-landing[a.id][1])**2<.85**2;
 let offerX=NaN,offerZ=NaN,ferryOffer=null;
 function offerFerry(){
  if(boarding||trainRiding)return;
  const {x,z}=group.position;
  if(x===offerX&&z===offerZ)return;
  offerX=x;offerZ=z;
  const origin=nearby(dong)?dong:nearby(liu)?liu:null;
  if(origin===ferryOffer)return;
  ferryOffer=origin;
  if(!origin){ferryButton.hidden=true;return}
  setText(ferryButton,'⛴️ 搭船前往'+(origin===dong?liu:dong).name);
  ferryButton.hidden=false;
 }
 ferryButton.onclick=()=>{if(ferryOffer)startFerry(ferryOffer,ferryOffer===dong?liu:dong)};
 ferryGuide.onclick=()=>{
  if(boarding||trainRiding)return;
  const atDock=nearby(liu)?liu:nearby(dong)?dong:null;
  if(atDock){startFerry(atDock,atDock===dong?liu:dong);return}
  const id=ferryGuideOrigin(group.position.x,group.position.z),origin=id===liu.id?liu:dong;
  const [x,z]=landing[id];
  pendingFerry=origin;
  if(!setDestination(x,z)){
   pendingFerry=null;
   navigationHint.textContent=id===liu.id?'⛴️ 請點小琉球碼頭附近的步道，再前往搭船':'⛴️ 請先移動至東港島，再使用搭船功能';
   window.dispatchEvent(new CustomEvent('happiness-focus-dock',{detail:{island:id}}));
  }else navigationHint.textContent='🚶 正在前往'+(id===liu.id?'小琉球':'東港')+'碼頭，抵達後自動登船';
 };
 function startFerry(origin,destination){
  if(boarding||trainRiding)return;
  route=[];routeIndex=0;pendingVenue=null;pendingFerry=null;routeMark.visible=false;ferryButton.hidden=true;ferryGuide.disabled=true;
  const from=FERRY_BERTHS[origin.id],to=FERRY_BERTHS[destination.id];
  const points=ferryRoute(origin.id,destination.id),segments=[];let length=0;
  for(let i=1;i<points.length;i++){
   const a=points[i-1],b=points[i],dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz);
   segments.push({x:a[0],z:a[1],dx,dz,from:length,to:length+len,len,heading:Math.atan2(dx,dz)});
   length+=len;
  }
  boarding={from,to,segments,length,index:0,start:performance.now(),duration:Math.max(12000,Math.min(23000,length*1400)),destination};
  ferryOffer=null;offerX=offerZ=NaN;hideTrainPanel();
  boat.position.set(from[0],SEA_Y+.10,from[1]);boat.visible=true;group.visible=true;
  // Boarding cut: move the passenger onto the offshore boat deck before sailing.
  const cameraShiftX=from[0]-group.position.x,cameraShiftZ=from[1]-group.position.z;
  group.position.set(from[0],SEA_Y+.14,from[1]);
  camera.position.x+=cameraShiftX;camera.position.z+=cameraShiftZ;
  controls.target.x+=cameraShiftX;controls.target.z+=cameraShiftZ;
  controls.update();
  window.dispatchEvent(new Event('happiness-ferry'));
  navigationHint.textContent='⛴️ 航行中：人物已登船，正在前往'+destination.name;
 }
 window.addEventListener('happiness-visit-dock',e=>{
  const island=e.detail?.island==='xiaoliuqiu'?liu:dong;
  const [x,z]=landing[island.id];pendingFerry=island;const ok=setDestination(x,z);if(!ok)pendingFerry=null;
 });
 let prev=0,gaitRecovery=0;return function update(t){
  const dt=Math.min(Math.max((t-prev)/1000||0,0),.07);prev=t;
  if(trainRiding)return;
  if(boarding){
   const p=Math.min(1,(performance.now()-boarding.start)/boarding.duration),e=p*p*(3-2*p);
   const traveled=e*boarding.length;
   while(boarding.index+1<boarding.segments.length&&traveled>=boarding.segments[boarding.index].to)boarding.index++;
   const {x:bx,z:bz,dx,dz,from,len,heading}=boarding.segments[boarding.index],f=(traveled-from)/len;
   const x=bx+dx*f,z=bz+dz*f,bob=Math.sin(t*.003)*.025;
   boat.position.set(x,SEA_Y+.10+bob,z);
   boat.rotation.y=heading;
   group.position.set(x,SEA_Y+.14+bob,z);group.rotation.y=boat.rotation.y;
   const cx=x-(boarding.lastX??boarding.from[0]),cz=z-(boarding.lastZ??boarding.from[1]);
   camera.position.x+=cx;camera.position.z+=cz;controls.target.x+=cx;controls.target.z+=cz;
   boarding.lastX=x;boarding.lastZ=z;
   if(p>=1){const destination=boarding.destination;const [shoreX,shoreZ]=landing[destination.id];const shiftX=shoreX-group.position.x,shiftZ=shoreZ-group.position.z;group.position.set(shoreX,.22,shoreZ);camera.position.x+=shiftX;camera.position.z+=shiftZ;controls.target.x+=shiftX;controls.target.z+=shiftZ;boat.visible=false;boarding=null;ferryGuide.disabled=false;ferryGuide.textContent=destination===liu?'⛴️ 返回東港／搭船':'⛴️ 前往小琉球／搭船';navigationHint.textContent='🏝️ 已抵達'+destination.name+'，人物自動上岸';offerFerry()}
   return;
  }
  offerFerry();
  if(!sheet.hidden||routeIndex>=route.length){
   if(gaitRecovery>0){
    const factor=--gaitRecovery===0?0:.78;
    const arms=group.userData.walkArms,legs=group.userData.walkLegs;
    if(arms)for(const arm of arms)arm.rotation.x*=factor;
    if(legs)for(const leg of legs)leg.rotation.x*=factor;
   }
   return;
  }
  const target=route[routeIndex],dx=target[0]-group.position.x,dz=target[1]-group.position.z,dist=Math.hypot(dx,dz);
  if(dist<.09){routeIndex++;if(routeIndex>=route.length){routeMark.visible=false;navigationHint.textContent='📍 已抵達目的地';route=[];routeIndex=0;if(pendingVenue){const venue=pendingVenue;pendingVenue=null;window.dispatchEvent(new CustomEvent('happiness-venue-arrival',{detail:venue}))}if(pendingFerry&&nearby(pendingFerry)){const origin=pendingFerry;pendingFerry=null;startFerry(origin,origin===dong?liu:dong)}else offerFerry()}return}
  const step=Math.min(dist,2.15*dt);if(step===0)return;
  const sx=dx/dist*step,sz=dz/dist*step,nx=group.position.x+sx,nz=group.position.z+sz;
  const safe=usable(nx,nz)&&(step<=.075||usable(group.position.x+sx*.5,group.position.z+sz*.5));
  if(!safe){const retry=replans++<1&&finalDestination?findWalkingPath([group.position.x,group.position.z],finalDestination,.22):null;if(retry?.length>1){route=retry;routeIndex=1;navigationHint.textContent='🚶 已繞開障礙物，繼續前進';return}route=[];routeIndex=0;routeMark.visible=false;navigationHint.textContent='⚠️ 目前路線受阻，請點選道路上的新位置';return}
  // Subtle alternating arm/leg gait and ground contact, disabled for wheelchair users.
  if(state.mobility!=='輪椅'){
   const gait=Math.sin(t*.013)*.22,arms=group.userData.walkArms,legs=group.userData.walkLegs;
   gaitRecovery=12;
   if(arms)for(let k=0;k<arms.length;k++)arms[k].rotation.x=k?gait:-gait;
   if(legs)for(let k=0;k<legs.length;k++)legs[k].rotation.x=k?-gait:gait;
  }
  group.position.set(nx,onDonggangScenicBridge(nx,nz)?.34:.22,nz);group.rotation.y=Math.atan2(dx,dz);
  if(controls.target.distanceToSquared(group.position)<49){controls.target.x+=sx;controls.target.z+=sz;camera.position.x+=sx;camera.position.z+=sz}
 };

}
