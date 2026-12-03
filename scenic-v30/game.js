import {MEADOW_Y,placementClear,marketPlot,roadFootprintClear} from './scenery-placement.js';
import {DAWU_ID,DAWU_ISLAND,DAWU_TRAIL,DAWU_SPOTS,dawuPoint,DAWU_REFERENCE} from './dawu-terrain.js';
import {mountDawuIsland} from './dawu-island.js';
import {surfaceFinish,roundedGeometry} from './detail-materials.js';
import {mountDistrictLandmarks,DISTRICT_SIGHTS} from './district-landmarks.js';
import {mountLayoutOverview} from './map-overview.js';
import {SEA_Y,shoreBays} from './coast-profile.js';
import {railClear,railFootprintClear,railPositionAt,railLength} from './terrain-rail-clearance.js';
import {mountCoastlines,mountOpenWater} from './coast-renderer.js';
import {mountCoastalZones} from './coastal-zones.js';
import {getVenueGuide} from './venue-guide.js';
import {mountChaozhouLandmarks} from './chaozhou-landmarks.js';
import {mountLandscape} from './landscape.js';
import {mountAirport} from './airport.js';
import {mountRailway,RAIL_STATIONS} from './railway.js';
import {mountWildlife} from './wildlife.js';
import {FERRY_PORTS,FERRY_BERTHS,ferryRoute} from './ferry.js';
import {STREET_ALIGNMENTS,VENUE_OFFSETS,isRoadClearance,isProtectedRoad,addBuiltRoad,clearBuiltRoads,softRoadTurns} from './roads.js';
import {findWalkingPath} from './navigation.js';
import {registerObstacle,clearObstacles,isBlocked,getObstacles} from './obstacles.js';
import {ISLANDS,BRIDGES,coastPoints,bridgeSegment,insideIsland} from './islands.js';
import {mountAvatar} from './avatar.js';
import {mountAmbience} from './environment.js';
import {mountInterior} from './interior.js';
'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const openInterior=mountInterior();
const expansionIds=new Set(['linluo','kanding','nanzhou','linbian']);
const status=document.querySelector('#map-status');
const options=document.querySelector('#extra-tools');
const context=document.querySelector('#travel-now');
const ambience=mountAmbience();moveToMenu(ambience.button);
let isFlat=false;
function moveToMenu(el){if(el)options.append(el)}
const dawuGuide=document.querySelector('#dawu-guide');
const dawuDialog=document.querySelector('#dawu-dialog');
const neipu=ISLANDS.find(a=>a.id==='neipu');
function goDawu(id){
 if(isFlat||!dawuDialog)return;
 const dest=id==='return'?{x:neipu.cx+.95,z:neipu.cz+1.2}:dawuPoint(id);
 if(id==='overlook')dest.via=[DAWU_TRAIL[0],DAWU_TRAIL[3],DAWU_TRAIL[5],DAWU_TRAIL[7]].map(([x,z])=>[DAWU_ISLAND.cx+x,DAWU_ISLAND.cz+z]);
 dawuDialog.close();
 window.dispatchEvent(new CustomEvent('happiness-walk-to',{detail:dest}));
}
function showDawu(id='overlook'){
 const spot=DAWU_SPOTS[id];
 $('#dawu-title').textContent='大武山島｜'+spot.name;
 $('#dawu-intro').textContent=spot.note;
 for(const btn of dawuDialog.querySelectorAll('[data-dawu-walk]'))btn.hidden=isFlat;
 $('#dawu-source').href=DAWU_REFERENCE;
 dawuDialog.showModal();
}
dawuGuide.onclick=()=>showDawu('trailhead');
dawuDialog.querySelectorAll('[data-dawu-walk]').forEach(b=>b.onclick=()=>goDawu(b.dataset.dawuWalk));
const qualityButton=document.querySelector('#view-2d');
const viewPref='happiness-map-view';
function rememberView(flat){try{localStorage.setItem(viewPref,flat?'flat':'3d');}catch{}}
function updateTurtleLook(){ $('#turtle-look').hidden=isFlat||$('#regionSelect').value!=='xiaoliuqiu'; }
function setViewLabel(){qualityButton.textContent=isFlat?'回到 3D':'平面模式';updateTurtleLook();}

const R=[
{id:'yanpu',name:'鹽埔區域',theme:'果園與山麓',districts:'鹽埔 高樹 里港 三地門 霧臺',phone:'08-793-0669',desc:'認識屏北活動空間與家庭支持服務。',x:0,z:-3.22,color:'#a6c776',venues:[['yanpu_hall','鹽埔社福館','鹽埔鄉勝利路193號','08-793-0669']]},
{id:'pingtung',name:'屏東區域',theme:'城市與綠園',districts:'屏東 萬丹 長治 麟洛',phone:'08-738-5188',desc:'探索親子活動與身心障礙支持資源。',x:-.93,z:-1.61,color:'#d9c386',venues:[['pingtung_hall','屏東社福綜合館','屏東市華正路95號','08-738-5188'],['disability','身心障礙福利服務中心','屏東市建豐路180巷35號','08-737-8402'],['pingtung_elder','屏東縣老人文康中心','屏東市華正路97號','08-737-0359']]},
{id:'neipu',name:'內埔區域',theme:'客庄與山城',districts:'內埔 萬巒 瑪家 泰武',phone:'08-779-0363',desc:'探索全齡共學與專業社工服務。',x:.93,z:-1.61,color:'#8fb37e',venues:[['neipu_hall','內埔社福綜合館','內埔鄉學人路627號','08-779-0363']]},
{id:'donggang',name:'東港區域',theme:'港灣與海洋',districts:'東港 新園 林邊 南州 崁頂 琉球',phone:'08-833-0958',desc:'認識跨世代服務與營運狀態的差異。',x:-1.86,z:0,color:'#94c9bb',venues:[['donggang_hall','東港社福綜合館','新館完整門牌待核實',null]]},
{id:'chaozhou',name:'潮州區域',theme:'鐵道與平原',districts:'潮州 竹田 新埤 來義',phone:'08-789-1694',desc:'分辨長者活動空間與專業社工服務。',x:0,z:0,color:'#d5be78',venues:[['chaozhou_center','潮州社福服務中心','潮州鎮光春路292號','08-789-1694']]},
{id:'fangliao',name:'枋寮區域',theme:'山海與鐵道',districts:'枋寮 佳冬 枋山 春日 獅子',phone:'08-878-8540',desc:'協助居民找到對應服務窗口。',x:0,z:1.61,color:'#94b999',venues:[['fangliao_service','枋寮中心服務標記','實際洽公地址待核實',null]]},
{id:'hengchun',name:'恆春區域',theme:'半島與古城',districts:'恆春 車城 滿州 牡丹',phone:'08-889-1233',desc:'探索親子共讀、學習課程與社區活動。',x:.93,z:3.22,color:'#bdc780',venues:[['hengchun_hall','恆春社福館','恆春鎮文化路33號','08-889-1233']]}
];
const EXTRA_REGIONS=[
{id:'jiuru',name:'九如鄉',theme:'親子與田園',districts:'九如',phone:'08-739-6011',desc:'九如社福館獨立島嶼，親子共融與家庭支持。',venues:[['jiuru','九如社福館','九如鄉九如路二段266號','08-739-6011']]},
{id:'zhutian',name:'竹田鄉',theme:'客庄與樂齡',districts:'竹田',phone:'08-778-5885',desc:'竹田老人文康中心獨立島嶼，樂齡共學與長者活動。',venues:[['zhutian','竹田老人文康中心','竹田鄉龍南路26-1號2樓','08-778-5885']]}
];R.push(...EXTRA_REGIONS);
R.push({id:'xiaoliuqiu',name:'琉球鄉',theme:'海島社福探索',districts:'琉球',phone:'',desc:'搭東港渡輪抵達。沿岸可留意綠蠵龜浮上海面換氣，牠在遊戲裡會避開船線；實地觀察請保持距離，不追逐或觸碰。社福館是遊戲示意。',venues:[['liu_explore','琉球社福探索中心（遊戲示意）','小琉球島內示意位置','']]});
const Q={
yanpu_hall:['👩‍👧','媽媽想帶孩子參加手作或親子活動，下一步怎麼做比較合適？',['直接要求社工窗口立即開班','先向場館確認活動公告、報名及使用規定','進館就能隨時使用所有設備'],1,'活動是否開辦、是否需報名及設備使用方式，都應先確認。'],
jiuru:['🧑','社區想辦家庭活動，也想詢問青少年律動空間，應先怎麼做？',['自行占用館前廣場','向場館確認空間用途、申請方式及可用時段','一定能免費借到所有空間'],1,'場地使用須確認現行規範及檔期。'],
pingtung_hall:['👨‍👧','爸爸想安排親子活動，但不確定今天的開放時段。',['先查看當日公告，必要時向場館確認','有建築就代表全天開放','先通過福利申請才能詢問'],0,'開放、預約及年齡規定以服務單位最新公告為準。'],
disability:['👩‍🦽','家中有身心障礙成員，照顧者想了解福利資源與支持服務。',['只需找休閒課程教室','向身心障礙福利服務相關窗口諮詢需求及資源','到館就保證通過所有申請'],1,'各項服務仍依資格、規定與評估結果。'],
neipu_hall:['👨‍👩‍👧','一家人想參加親子活動，同時也有家庭困難希望找社工討論。',['兩種需求完全相同','分別確認活動資訊，並聯繫社福中心諮詢家庭支持','只能選擇一種需求'],1,'活動空間與專業社工服務是不同功能。'],
chaozhou_center:['🧑‍🦱','居民最近遇到家庭困難，需要福利諮詢與專業社工支持。',['向區域社福中心說明需求並接受諮詢','把社福中心當作免預約遊樂館','先在遊戲取得資源才能求助'],0,'社福中心是專業服務據點，實際協助依需求與評估。'],
zhutian:['👴','阿公想參加銀髮健身活動，但還不知道資格及使用方式。',['直接使用所有器材','先確認資格、時段、課程及使用安全規範','年紀較長就必然符合所有條件'],1,'資格、課程、器材及預約方式都不可自行推定。'],
donggang_hall:['👩‍🍼','家長看到新館啟用消息，認為所有規劃中的托育空間都已開始收托。這樣對嗎？',['對，啟用就代表全部營運','不對，須逐項查核營運狀態、收托公告及資格','看過樓層配置就能直接報名'],1,'建築啟用、空間規劃與正式收托是不同狀態。'],
fangliao_service:['🧑','住在獅子鄉的家庭需要了解家庭支持資源，該如何開始？',['先向對應區域社福中心說明需求','一定要前往最遠的場館','到過場館就保證核發補助'],0,'補助或服務仍依規定、資格與評估，不保證核給。'],
hengchun_hall:['👩‍👦','家長想帶孩子共讀，也想了解館內近期課程。',['拿舊課表直接前往','確認最新開放、課程及報名資訊後安排','所有空間每天都有固定活動'],1,'應確認最新公告、時段、年齡限制及預約規定。']};
Q.liu_explore=['⛴️','前往小琉球參觀社福探索中心，應使用哪一種交通方式？',['直接步行穿越海面','從東港搭乘渡輪，抵達琉球碼頭後再步行','從九如島走橋樑抵達'],1,'小琉球在遊戲中僅能搭乘渡輪抵達。'];
Q.pingtung_elder=['👵','長輩想了解屏東縣老人文康中心的活動與服務，應如何安排？',['直接進館使用所有設施','先向館方確認開放時間、課程及報名方式','不必確認活動資格'],1,'實際開放與課程依場館最新公告為準。'];
const F={neipu_hall:[['games','🎲 桌樂園',1],['family','🧸 內埔親子館',2],['social','🤝 社福中心及課程空間',3],['hall','🎭 集會廳',4]],hengchun_hall:[['cook','🍳 好食間',1],['books','📖 繪本室',2],['class','🎨 綜合教室',3],['multi','🎭 多功能活動室',4]]};
const defs=[['🤝','互助'],['📚','知識'],['❤️','關懷'],['🧭','連結'],['🌱','活力']],rewards={scenario:[0,2],floor:[1,4],radar:[1,3]},venues=R.flatMap(r=>r.venues),valid=new Set(venues.flatMap(v=>['scenario','radar',...(F[v[0]]?['floor']:[])].map(m=>v[0]+':'+m))),key='pingtung-island-coast-rail-v1';
let completed=new Set(),r=R[0],v=r.venues[0],mode='scenario',selected=null,solved=false,assign={},card=null,order=[],radar=null,sceneApi=null,timer;
try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))completed=new Set(saved.filter(k=>valid.has(k)))}catch{}
function notify(t){$('#toast').textContent=t;$('#toast').classList.add('show');clearTimeout(timer);timer=setTimeout(()=>$('#toast').classList.remove('show'),3200)}
function persist(){try{localStorage.setItem(key,JSON.stringify([...completed]))}catch{notify('無法儲存進度，但仍可繼續遊玩')}}
function lit(id){return ['scenario','floor','radar'].some(m=>completed.has(id+':'+m))}function count(){return venues.filter(v=>v[0]!=='fangliao_service'&&lit(v[0])).length}
function resetMission(){selected=null;solved=false;assign={};card=null;order=[...(F[v[0]]||[])].sort(()=>Math.random()-.5);radar=makeRadar()}
function makeRadar(){const rr=R[Math.floor(Math.random()*R.length)],ds=rr.districts.split(' ');return{region:rr,district:ds[Math.floor(Math.random()*ds.length)]}}
const countable=R.flatMap(x=>x.venues).filter(v=>v[0]!=='fangliao_service').length;
$('#guide-venue-count').textContent=' '+countable+' 個';
function progress(){const n=count();$('#lit').textContent=n+' / '+countable;$('#pct').textContent=Math.round(n/countable*100)+'%';$('#fill').style.width=n/countable*100+'%';$('#score').textContent=completed.size*100;const res=[0,0,0,0,0];completed.forEach(k=>rewards[k.split(':')[1]].forEach(i=>res[i]++));$('#resources').innerHTML=defs.map((d,i)=>`<div class="resource">${d[0]}<small>${d[1]}</small><strong>${res[i]}</strong></div>`).join('');sceneApi?.update()}
function complete(m){const k=v[0]+':'+m;if(completed.has(k))return;const before=count();completed.add(k);persist();progress();$('#rewardTitle').textContent=before<countable&&count()===countable?'🏆 全島場館已點亮！':'🏅 幸福連結完成！';$('#rewardBody').innerHTML=`<p>完成「${v[1]}」挑戰，守護積分 ＋100。</p><p>${rewards[m].map(i=>defs[i][0]+' '+defs[i][1]+' ＋1').join('　')}</p><p>目前點亮 ${count()}／${countable} 個主要場館。</p><p>遊戲成就不代表取得實際福利資格。</p>`;$('#rewardDialog').showModal();renderVenues()}
function chooseRegion(id,vid,scroll=true){r=R.find(x=>x.id===id)||R[0];v=r.venues.find(x=>x[0]===vid)||r.venues[0];$('#regionSelect').value=r.id;resetMission();render();if(scroll&&innerWidth<901)$('#panel').scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
function renderVenues(){$('#venues').innerHTML=r.venues.map(x=>`<div style="display:flex;gap:6px;align-items:stretch"><button class="venue ${x===v?'active':''}" data-venue="${x[0]}" style="flex:1">${x[0]==='fangliao_service'?'🧭':'🏠'} ${x[1]} ${lit(x[0])?'✓':''}</button><button data-go="${x[0]}" style="border-radius:12px;border:1px solid #8bb7b1;background:#d8f1e8;color:#245a53;padding:6px 9px;font-weight:700" aria-label="人物自動走到${x[1]}">📍 前往</button><button data-focus="${x[0]}" style="border-radius:12px;border:1px solid #b2a4c8;background:#efe6f8;color:#52436b;padding:6px 9px;font-weight:700" aria-label="鏡頭查看${x[1]}">🔎</button><button data-enter="${x[0]}" style="border-radius:12px;border:1px solid #9ab99d;background:#f5e7c9;color:#345747;padding:6px 10px;font-weight:700;cursor:pointer" aria-label="進入${x[1]}室內示意場景">🚪 入內</button></div>`).join('');$$('[data-venue]').forEach(b=>b.onclick=()=>chooseRegion(r.id,b.dataset.venue,false));$$('[data-enter]').forEach(b=>b.onclick=()=>{const venue=r.venues.find(x=>x[0]===b.dataset.enter);if(venue)openInterior(venue[1],venue[0])});$$('[data-go]').forEach(b=>b.onclick=()=>{const venue=r.venues.find(x=>x[0]===b.dataset.go);if(venue)window.dispatchEvent(new CustomEvent('happiness-walk-venue',{detail:{regionId:r.id,venueId:venue[0],name:venue[1]}}))});$$('[data-focus]').forEach(b=>b.onclick=()=>{const venue=r.venues.find(x=>x[0]===b.dataset.focus);if(venue)window.dispatchEvent(new CustomEvent('happiness-focus-venue',{detail:{regionId:r.id,venueId:venue[0]}}))})}
// Integrated venue services and facilities, populated from the same source as indoor activities.
const venueGuideSummary=document.createElement('section');
venueGuideSummary.id='venue-service-guide';venueGuideSummary.style.cssText='margin:10px 0;padding:11px 13px;background:#f8f4e8;border:1px solid #b2cdb8;border-radius:13px;color:#355847;font:13px/1.5 system-ui';
$('#meta').insertAdjacentElement('afterend',venueGuideSummary);
function renderVenueGuide(){
 const guide=getVenueGuide(v[0]);venueGuideSummary.replaceChildren();
 const head=document.createElement('strong');head.textContent='🏛️ 服務與設施介紹';venueGuideSummary.append(head);
 const intro=document.createElement('p');intro.textContent=guide.intro;intro.style.margin='4px 0';venueGuideSummary.append(intro);
 for(const [title,items] of [['服務',guide.services],['設施',guide.facilities]]){
  const row=document.createElement('p');row.style.margin='4px 0';row.textContent=title+'：'+items.join('、');venueGuideSummary.append(row);
 }
 const note=document.createElement('small');note.textContent='※ '+guide.verified;note.style.color='#697f70';venueGuideSummary.append(note);
 const link=document.createElement('a');if(guide.source){link.href=guide.source;link.target='_blank';link.rel='noopener noreferrer';link.textContent='　參考來源';venueGuideSummary.append(link)}
}
function render(){$('#regionTitle').textContent=r.name+' · '+r.theme;$('#districts').textContent=r.districts.split(' ').join(' · ');$('#desc').textContent=r.desc;$('#meta').textContent=`${v[1]}｜📍 腳本地址：${v[2]}｜☎ 電話：${v[3]||'待核實'}`;renderVenueGuide();renderVenues();$$('[data-mode]').forEach(b=>{b.classList.toggle('active',b.dataset.mode===mode);b.setAttribute('aria-pressed',String(b.dataset.mode===mode))});mission();progress()}
function badge(m){return completed.has(v[0]+':'+m)?'<p class="note">🏅 已完成，可再次練習，不重複計分</p>':''}
function mission(){if(mode==='scenario')scenario();else if(mode==='floor')floor();else radarMission()}
function scenario(){const q=Q[v[0]];$('#mission').innerHTML=badge('scenario')+`<div class="task-title">📜 居民的委託</div><div class="npc">${q[0]}　${q[1]}</div><div class="options">${q[2].map((t,i)=>`<button class="option ${selected===i?'selected':''}" data-answer="${i}">${'ABC'[i]}. ${t}</button>`).join('')}</div><button class="primary" id="submit" ${solved?'disabled':''}>確認我的選擇</button><div id="feedback" class="feedback"></div>`;$$('[data-answer]').forEach(b=>{b.disabled=solved;b.onclick=()=>{selected=Number(b.dataset.answer);$$('[data-answer]').forEach(x=>x.classList.toggle('selected',x===b))}});$('#submit').onclick=()=>{if(selected===null)return notify('請先選擇答案');const ok=selected===q[3];$('#feedback').className='feedback '+(ok?'good':'bad');$('#feedback').textContent=ok?'✓ '+q[4]:'再想想：活動空間、專業服務及資格不能混為一談。';if(ok){solved=true;$$('[data-answer]').forEach(b=>b.disabled=true);$('#submit').disabled=true;complete('scenario')}}}
function floor(){const data=F[v[0]];if(!data){$('#mission').innerHTML='<p class="note">🏡 此據點尚未設定樓層題，不編造樓層。可玩居民委託或轄區雷達，或前往內埔、恆春。</p>';return}$('#mission').innerHTML=badge('floor')+`<div class="task-title">🏠 樓層空間配置師</div><p class="note">① 點設施卡　② 點樓層；無選卡時點已放置樓層可取回。腳本樓層待查核。</p><div class="floor-layout"><div class="building">${[4,3,2,1].map(f=>{const c=data.find(x=>x[0]===assign[f]);return `<button class="floor" data-floor="${f}" ${solved?'disabled':''}><strong>${f}F</strong><br>${c?c[1]:'＋ 放入設施卡'}</button>`}).join('')}</div><div class="cards">${order.map(c=>`<button class="facility ${card===c[0]?'selected':''}" data-card="${c[0]}" ${Object.values(assign).includes(c[0])||solved?'disabled':''}>${c[1]}</button>`).join('')}</div></div><button class="primary" id="submit" ${solved?'disabled':''}>確認配置</button><div id="feedback" class="feedback"></div>`;$$('[data-card]').forEach(b=>b.onclick=()=>{card=b.dataset.card;floor()});$$('[data-floor]').forEach(b=>b.onclick=()=>{const f=+b.dataset.floor;if(card){const prev=Object.keys(assign).find(k=>assign[k]===card);if(prev)delete assign[prev];assign[f]=card;card=null}else if(assign[f])delete assign[f];else notify('請先選設施卡');floor()});$('#submit').onclick=()=>{if(Object.keys(assign).length<4)return notify('請先配置四個樓層');const ok=data.every(c=>assign[c[2]]===c[0]);$$('[data-floor]').forEach(b=>{const c=data.find(x=>x[0]===assign[+b.dataset.floor]);b.classList.add(c?.[2]===+b.dataset.floor?'right':'error')});$('#feedback').className='feedback '+(ok?'good':'bad');$('#feedback').textContent=ok?'✓ 配置完成！':'橘色樓層需要調整，點樓層取回卡片。';if(ok){solved=true;$$('[data-floor], [data-card], #submit').forEach(b=>b.disabled=true);complete('floor')}}}
function radarMission(){$('#mission').innerHTML=badge('radar')+`<div class="task-title">🧭 轄區雷達</div><div class="npc" style="text-align:center">收到居民的諮詢訊號<h2>📍 ${radar.district}</h2></div><p class="note">依原型腳本，這個鄉鎮屬於哪個區域中心？</p><div class="radar-grid">${R.map(x=>`<button class="option" data-radar="${x.id}">${x.name}中心</button>`).join('')}</div><div id="feedback" class="feedback"></div><button class="primary" id="next" hidden>換一個鄉鎮練習</button>`;$$('[data-radar]').forEach(b=>b.onclick=()=>{if(solved)return;const ok=b.dataset.radar===radar.region.id;$('#feedback').className='feedback '+(ok?'good':'bad');$('#feedback').textContent=ok?`✓ 依腳本分區，屬於${radar.region.name}中心；腳本電話：${radar.region.phone}，實際請再查核。`:'再試一次！參考上方列出的服務鄉鎮。';if(ok){solved=true;$$('[data-radar]').forEach(x=>x.disabled=true);$('#next').hidden=false;complete('radar')}});$('#next').onclick=()=>{radar=makeRadar();solved=false;radarMission()}}
$('#regionSelect').innerHTML=R.map(x=>`<option value="${x.id}">${x.name}</option>`).join('')+ISLANDS.filter(x=>expansionIds.has(x.id)).map(x=>`<option value="${x.id}">${x.name}鄉</option>`).join('')+'<option value="dawu">大武山島</option>';$('#regionSelect').onchange=e=>{const id=e.target.value;if(R.some(x=>x.id===id))chooseRegion(id,null,false);const point=ISLANDS.find(x=>x.id===id);dawuGuide.hidden=id!==DAWU_ID;updateTurtleLook();if(point&&isFlat)ambience.setView(point.cx,point.cz,24);if(point)status.textContent=id===DAWU_ID?'大武山島：從內埔經步行橋登島，沿山麓步道到雲海觀景台。':'目前查看 '+point.name+'。點地圖上的景點可看介紹，點車站可前往。';window.dispatchEvent(new CustomEvent('happiness-focus-region',{detail:{id}}));};$$('[data-mode]').forEach(b=>b.onclick=()=>{mode=b.dataset.mode;resetMission();render()});$('#help').onclick=()=>$('#helpDialog').showModal();$('#reset').onclick=()=>{if(confirm('確定清除本瀏覽器所有遊戲進度？')){completed.clear();persist();resetMission();render();notify('進度已重設')}};$('#info').onclick=()=>{$('#infoTitle').textContent=v[1];$('#infoBody').innerHTML=`<p>📍 腳本地址：${v[2]}</p><p>☎ 場館電話：${v[3]||'待核實'}</p><p>🧭 區域：${r.name}社會福利服務中心；腳本電話：${r.phone}</p><p>轄區：${r.districts.split(' ').join('、')}</p><p>⚠ 場館資訊以主管機關最新公告為準；館內遊戲設施與場景未必代表實際空間。</p>`;$('#infoDialog').showModal()};
window.addEventListener('happiness-indoor-game-complete',e=>{const venue=R.flatMap(x=>x.venues).find(x=>x[0]===e.detail?.venueId);notify('🏆 已完成'+(venue?.[1]||'場館')+'館內探索三關！')});$$('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());resetMission();render();
// Original Pingtung-inspired miniature city: independent visual design; no third-party artwork.
async function init3D(){
try{
 const THREE=await import('three');
 const {OrbitControls}=await import('three/addons/controls/OrbitControls.js');
 window.addEventListener('happiness-venue-arrival',e=>{
  const {regionId,venueId,name}=e.detail||{};
  if(!regionId||!venueId)return;
  chooseRegion(regionId,venueId,false);
  if(confirm('已抵達「'+name+'」入口。是否進入社福館／中心參觀與遊戲？'))openInterior(name,venueId);
 });
 const host=$('#scene'), scene=new THREE.Scene();
 scene.background=new THREE.Color('#83d6ec');scene.fog=new THREE.FogExp2('#b5d8dc',.00175);
 const camera=new THREE.PerspectiveCamera(42,1,.1,940);
 const mobileScene=matchMedia('(max-width: 900px), (pointer: coarse)').matches;
 const renderer=new THREE.WebGLRenderer({antialias:!mobileScene,alpha:false,powerPreference:mobileScene?'low-power':'high-performance'});
 const initialRatio=Math.min(window.devicePixelRatio||1,mobileScene?1.18:2.0);
 renderer.setPixelRatio(initialRatio);renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=.96;
 renderer.shadowMap.enabled=!mobileScene;renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=!mobileScene;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
 host.prepend(renderer.domElement);renderer.domElement.setAttribute('aria-label','屏東幸福島微縮立體城市；可拖曳、縮放及點擊場館');
 const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.065;
 controls.maxPolarAngle=1.25;controls.minPolarAngle=.23;controls.minDistance=7;controls.maxDistance=410;
 controls.enablePan=true;controls.maxAzimuthAngle=Infinity;controls.touches.ONE=THREE.TOUCH.ROTATE;controls.touches.TWO=THREE.TOUCH.DOLLY_PAN;
 const ambient=new THREE.HemisphereLight('#f3f4ec','#65817a',1.57);scene.add(ambient);
 const sun=new THREE.DirectionalLight('#fff1df',2.28);sun.position.set(-9,18,10);sun.castShadow=true;sun.shadow.mapSize.set(mobileScene?1024:2048,mobileScene?1024:2048);
 sun.shadow.camera.left=-43;sun.shadow.camera.right=43;sun.shadow.camera.top=43;sun.shadow.camera.bottom=-43;sun.shadow.normalBias=.03;scene.add(sun);
 const world=new THREE.Group();scene.add(world);clearObstacles();
 const updateAvatar=mountAvatar(world,camera,controls);
 moveToMenu(document.querySelector('.avatar-tools'));
 for(const item of document.querySelectorAll('[data-travel-guide]')){moveToMenu(item);item.addEventListener('click',()=>$('#game-options').open=false);}
 for(const item of document.querySelectorAll('[data-travel-now]'))context.append(item);
 const hint=document.querySelector('[data-navigation-hint]');
 if(hint){hint.style.display='none';let n='';new MutationObserver(()=>{const msg=hint.textContent;if(msg!==n){n=msg;status.textContent=msg}}).observe(hint,{childList:true,characterData:true,subtree:true});}

 mountCoastalZones(world);
 const updateWildlife=mountWildlife(world);
 const railway=mountRailway(world,{mobile:mobileScene});
 const airport=mountAirport(world);
 const {visiblePonds}=mountLandscape(world,{mobile:mobileScene});
 mountChaozhouLandmarks(world);

 const mat=(c,roughness=.85)=>new THREE.MeshStandardMaterial({color:c,roughness});
 const m={ocean:mat('#568f88'),sand:mat('#d8c69e'),earth:mat('#9a835e'),grass:mat('#7b9561'),green:mat('#60855f'),pale:mat('#a3ae7c'),road:mat('#c5b493'),line:mat('#ece1c4'),trunk:mat('#766048'),leaf:mat('#436a49'),leaf2:mat('#6b8a50'),roof:mat('#9b6249'),roof2:mat('#887663'),roof3:mat('#5b7774'),wall:mat('#e1d3bc'),wall2:mat('#cbb292'),wall3:mat('#cacbc0'),window:mat('#728c8d'),door:mat('#735b4a'),white:mat('#eee6d6'),wood:mat('#8d7358'),mountain:mat('#759075'),hill:mat('#8e9f71'),stone:mat('#b6ad98'),seaFoam:mat('#c2e0d7'),gold:mat('#c8a666')};
 // World-unit detail appears on close views while shared shader variants keep draw costs bounded.
 for(const n of ['wall','wall2','wall3'])surfaceFinish(m[n],'plaster');
 for(const n of ['roof','roof2','roof3'])surfaceFinish(m[n],'tiles');
 for(const n of ['door','wood','trunk'])surfaceFinish(m[n],'timber');
 surfaceFinish(m.stone,'stone');surfaceFinish(m.road,'tarmac');
 surfaceFinish(m.window,'glass');m.window.roughness=.29;m.window.metalness=.12;
 const mesh=(parent,geo,material,x=0,y=0,z=0)=>{const a=new THREE.Mesh(geo,material);a.position.set(x,y,z);a.castShadow=true;a.receiveShadow=true;a.userData.townScenery=true;parent.add(a);return a};
 const box=(parent,w,h,d,material,x=0,y=0,z=0)=>mesh(parent,new THREE.BoxGeometry(w,h,d),material,x,y,z);
 const ball=(parent,r,material,x,y,z,detail=1)=>mesh(parent,new THREE.IcosahedronGeometry(r,detail),material,x,y,z);
 const cylinder=(parent,rt,rb,h,n,material,x=0,y=0,z=0)=>mesh(parent,new THREE.CylinderGeometry(rt,rb,h,n),material,x,y,z);
 const path=(parent,coords,radius,material)=>{const curve=new THREE.CatmullRomCurve3(coords.map(p=>new THREE.Vector3(...p)));return mesh(parent,new THREE.TubeGeometry(curve,Math.max(24,coords.length*12),radius,7,false),material)};
 // The original welfare districts sit on independent green islands with a soft sandy shelf.
 const updateOpenWater=mountOpenWater(world);
 const updateCoastlines=mountCoastlines(world,{mobile:mobileScene});
 // Bridge geometry shares the precise shoreline-to-shoreline path with collision.
 const bridgeParts=new Map(),bridgeUnit=new THREE.BoxGeometry(1,1,1),bridgeLights=new THREE.IcosahedronGeometry(.045,1);
 const deckAggregate=mat('#82847c'),deckConcrete=mat('#aba99b'),girderSteel=mat('#617273',.49),handSteel=mat('#51656a',.4);
 surfaceFinish(deckAggregate,'tarmac');surfaceFinish(deckConcrete,'stone');
 function bridgePart(g,m,x,y,z,sx,sy,sz){
  const k=g.uuid+':'+m.uuid;
  if(!bridgeParts.has(k))bridgeParts.set(k,{geometry:g,material:m,parts:[]});
  const q=new THREE.Object3D();q.position.set(x,y,z);q.scale.set(sx,sy,sz);bridgeParts.get(k).parts.push(q);return q;
 }
 const bridgeBox=(w,h,d,m,x,y,z)=>bridgePart(bridgeUnit,m,x,y,z,w,h,d);
 const bridgeLamp=(x,y,z)=>bridgePart(bridgeLights,m.gold,x,y,z,1,1,1);
 for(const [ia,ib] of BRIDGES){
  const p=bridgeSegment(ia,ib),dx=p.bx-p.ax,dz=p.bz-p.az,len=Math.hypot(dx,dz);
  const yaw=Math.atan2(dx,dz),cx=(p.ax+p.bx)/2,cz=(p.az+p.bz)/2,nx=Math.cos(yaw),nz=-Math.sin(yaw);
  bridgeBox(.71,.101,len,deckConcrete,cx,.184,cz).rotation.y=yaw;
  bridgeBox(.562,.031,len,deckAggregate,cx,.239,cz).rotation.y=yaw;
  for(const side of [-1,1]){
   const ox=nx*side,oz=nz*side;
   bridgeBox(.056,.081,len,girderSteel,cx+ox*.319,.149,cz+oz*.319).rotation.y=yaw;
   for(const [y,w] of [[.472,.038],[.365,.025]])bridgeBox(w,w,len,handSteel,cx+ox*.324,y,cz+oz*.324).rotation.y=yaw;
   const posts=Math.ceil(len/(mobileScene?1.61:1.25));
   for(let j=0;j<=posts;j++){
    const t=j/posts,x=p.ax+dx*t+ox*.323,z=p.az+dz*t+oz*.323;
    bridgeBox(.045,.216,.045,girderSteel,x,.36,z);
   }
   for(const t of [.06,.94])bridgeLamp(p.ax+dx*t+ox*.33,.499,p.az+dz*t+oz*.33);
  }
  const spans=Math.ceil(len/(mobileScene?4.45:3.6));
  for(let j=1;j<spans;j++){
   const t=j/spans,x=p.ax+dx*t,z=p.az+dz*t;
   if(ISLANDS.some((_,k)=>insideIsland(x,z,k)))continue;
   bridgeBox(.64,.09,.19,deckConcrete,x,.105,z).rotation.y=yaw;
   for(const side of [-1,1])bridgeBox(.108,.81,.135,deckConcrete,x+nx*side*.195,-.32,z+nz*side*.195).rotation.y=yaw;
   bridgeBox(.55,.12,.23,deckConcrete,x,-.66,z).rotation.y=yaw;
  }
 }
 for(const {geometry,material,parts} of bridgeParts.values()){
  const batch=new THREE.InstancedMesh(geometry,material,parts.length);batch.name='步行橋';
  parts.forEach((p,i)=>{p.updateMatrix();batch.setMatrixAt(i,p.matrix);});
  batch.instanceMatrix.needsUpdate=true;batch.receiveShadow=true;world.add(batch);
 }
 function tree(parent,x,z,size=1){parent.updateWorldMatrix(true,false);const pos=parent.localToWorld(new THREE.Vector3(x,0,z));if(isProtectedRoad(pos.x,pos.z,.49)||!railClear(pos.x,pos.z,.85+.42*size))return;registerObstacle(pos.x,pos.z,.15*size,'tree');cylinder(parent,.035*size,.05*size,.42*size,7,m.trunk,x,.22*size,z);ball(parent,.27*size,m.leaf,x,.52*size,z,1);ball(parent,.2*size,m.leaf2,x+.16*size,.59*size,z-.07*size,1)}
 function palm(parent,x,z,size=1){parent.updateWorldMatrix(true,false);const pos=parent.localToWorld(new THREE.Vector3(x,0,z));if(isRoadClearance(pos.x,pos.z,.47)||!railClear(pos.x,pos.z,.85+.57*size))return;registerObstacle(pos.x,pos.z,.15*size,'palm');const trunk=cylinder(parent,.035*size,.06*size,.67*size,8,m.trunk,x,.34*size,z);trunk.rotation.z=.12;for(let i=0;i<7;i++){const a=i*Math.PI*2/7;const leaf=mesh(parent,new THREE.ConeGeometry(.13*size,.56*size,3),i%2?m.leaf:m.leaf2,x+Math.sin(a)*.18*size,.76*size,z+Math.cos(a)*.18*size);leaf.rotation.z=Math.sin(a)*1.1;leaf.rotation.x=Math.cos(a)*1.1}}
 // Original hand-built building vocabulary.
 const hits=[],flags=new Map(),highlight=new Map(),scenicLabels=[],grounded=[];
 function makeLabel(txt,w=1.6,accent='#2f6d5b'){
  const c=document.createElement('canvas');const labelScale=mobileScene?.67:1.5;c.width=768*labelScale;c.height=180*labelScale;const ctx=c.getContext('2d');ctx.scale(labelScale,labelScale);ctx.fillStyle='#fffdf0';ctx.beginPath();ctx.roundRect(8,10,752,155,56);ctx.fill();ctx.strokeStyle='#c8e5d5';ctx.lineWidth=8;ctx.stroke();ctx.fillStyle=accent;ctx.font=mobileScene?'bold 80px sans-serif':'bold 64px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,384,86,705);
  const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;if(mobileScene){t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}
  const spr=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));spr.scale.set(w,w*180/768,1);return spr;
 }
 const contactCanvas=document.createElement('canvas');contactCanvas.width=contactCanvas.height=64;
 const contactCtx=contactCanvas.getContext('2d'),sh=contactCtx.createRadialGradient(32,32,7,32,32,29);
 sh.addColorStop(0,'rgba(34,51,40,.32)');sh.addColorStop(.62,'rgba(35,59,47,.22)');sh.addColorStop(1,'rgba(37,62,42,0)');
 contactCtx.fillStyle=sh;contactCtx.fillRect(0,0,64,64);
 const contactShadowMap=new THREE.CanvasTexture(contactCanvas);
 const contactMat=new THREE.MeshBasicMaterial({map:contactShadowMap,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1});
 const contactPlane=new THREE.PlaneGeometry(1.83,1.58);contactPlane.rotateX(-Math.PI/2);
 function building(parent,x,z,style=0,scale=1,venueId=''){
  const g=new THREE.Group();g.position.set(x,0,z);g.scale.setScalar(scale);parent.add(g);
  const shadow=new THREE.Mesh(contactPlane,contactMat);shadow.position.set(.13,.097,-.05);shadow.renderOrder=1;shadow.userData.townScenery=true;g.add(shadow);
  const floors=style===2?3:style===3?2:style===4?4:2;
  const h=.36*floors, wall=[m.wall,m.wall2,m.wall3][style%3],roof=[m.roof,m.roof2,m.roof3][style%3];
  // Continuous stone footing reaches the meadow and supports the facade.
  parent.updateWorldMatrix(true,false);
  const baseWorld=parent.localToWorld(new THREE.Vector3(x,0,z)).y;
  shadow.position.y=(MEADOW_Y+.008-baseWorld)/scale;
  const foot=(MEADOW_Y-.012-baseWorld)/scale,top=.18+.021*floors;
  const plinthRun=box(g,1.12,top-foot,.89,m.stone,0,(top+foot)*.5,0);
  plinthRun.name='貼地石基';
  grounded.push({mesh:plinthRun,kind:venueId?'venue':'house'});
  box(g,1,.32*floors,.77,wall,0,.18+h/2,0);
  const eave=.26+h;
  if(style%2===0){
   const section=new THREE.Shape();section.moveTo(-.63,0);section.lineTo(.63,0);section.lineTo(0,.32);section.closePath();
   const gable=new THREE.ExtrudeGeometry(section,{depth:.94,bevelEnabled:false});gable.translate(0,0,-.47);
   mesh(g,gable,wall,0,eave-.035,0);
   const slope=Math.atan2(.32,.63),length=Math.hypot(.63,.32)+.04;
   for(const side of [-1,1]){
    const tile=box(g,length,.048,1.03,roof,side*.315,eave+.16,0);tile.rotation.z=-side*slope;
    if(!mobileScene)for(const z of [-.43,-.31,-.19,-.07,.05,.17,.29,.41]){
     const seam=box(g,length,.025,.012,roof,side*.315,eave+.184,z);seam.rotation.z=-side*slope;
    }
   }
   box(g,.065,.055,1.06,roof,0,eave+.338,0);
  }else{
   box(g,1.12,.085,.92,roof,0,eave,0);
   box(g,.95,.027,.74,m.stone,0,eave+.055,0);
   for(const px of [-.515,.515])box(g,.046,.082,.89,roof,px,eave+.078,0);
   for(const pz of [-.423,.423])box(g,1.06,.077,.043,roof,0,eave+.078,pz);
   box(g,.22,.15,.21,m.wall3,.24,eave+.14,-.18);
  }
  box(g,.2,.35,.035,m.door,0,.28,.405);
  for(let f=0;f<floors;f++)for(const xx of [-.32,.32]){box(g,.19,.18,.025,m.window,xx,.39+f*.32,.402);box(g,.19,.18,.025,m.window,xx,.39+f*.32,-.402)}
  // Real facade relief: recessed mullions, stone lintels, roof fascia and a clean entrance step.
  const frame=m.wall3,baseTrim=m.stone;
  const plinth=mesh(g,roundedGeometry(1.14,.075,.88,.021,2),baseTrim,0,.184,0);
  for(let f=0;f<floors;f++)for(const xx of [-.32,.32]){
   const wy=.39+f*.32;
   box(g,.23,.026,.046,frame,xx,wy-.095,.419);
   box(g,.016,.169,.044,frame,xx,wy,.428);
   if(style===0||style===3){const shutter=xx<0?-.132:.132;box(g,.064,.185,.031,m.wood,xx+shutter,wy,.419);}
   if(!mobileScene)box(g,.186,.016,.044,frame,xx,wy,.426);
  }
  box(g,.27,.047,.21,m.stone,0,.185,.46);
  if(style%2===1)box(g,1.16,.048,.94,m.wood,0,.244+h,0);
  if(venueId){
   const theme=getVenueGuide(venueId).theme;
   const accents={
    forest:'#90bd8b',play:'#f3b68d',city:'#74adba',access:'#89bfc1',
    elder:'#d1bf8c',fitness:'#73b1a8',ocean:'#78bdcf',town:'#d9be94',
    hakka:'#bf917a',coast:'#89b99e',peninsula:'#d0a47f',island:'#6dbcae'
   };
   const trim=mat(accents[theme]||'#9fc5a7'),trimWhite=mat('#f7eee0'),glass=mat('#a4d9df');
   box(g,1.13,.065,.85,trim,0,.18+h+.07,0);
   box(g,1.18,.12,.39,trim,0,.88,.58);
   // Thin accessible entrance walkway and planted pots stay inside the
   // building courtyard; they are purely decorative and non-collidable.
   box(g,.43,.065,.36,trimWhite,0,.13,.56);
   for(const px of [-.46,.46]){
    box(g,.078,.65,.085,trim,px,.52,.41);
    cylinder(g,.10,.12,.16,9,m.stone,px,.20,.67);
    ball(g,.13,m.leaf2,px,.36,.67);
    for(let floor=0;floor<floors;floor++){
     box(g,.035,.21,.032,trimWhite,px,.41+floor*.32,.424);
    }
   }
   for(let floor=0;floor<floors;floor++){
    box(g,.76,.036,.042,trimWhite,0,.30+floor*.32,.427);
   }
   if(theme==='ocean'){
    // Ship-shaped Donggang-inspired horizontal ribbon, no false official facade.
    const wave=mesh(g,new THREE.TorusGeometry(.36,.027,5,22,Math.PI),glass,0,.31+h,.51);
    wave.rotation.z=Math.PI;
   }else if(theme==='fitness'){
    for(const px of [-.20,.20])box(g,.13,.055,.04,trimWhite,px,.30+h,.52);
   }else if(theme==='hakka'){
    box(g,.78,.095,.12,m.wood,0,.25+h,.49);
    for(const px of [-.24,.24])box(g,.025,.37,.035,m.wood,px,.50,.43);
   }
  }
  if(style===3){cylinder(g,.2,.2,.15,10,m.roof3,-.55,.14,.42);box(g,.1,.42,.12,m.wood,-.58,.34,.43)}
  return g;
 }
 // Region sites are positioned in a scenic continuous island city, north to south.
 const sites=Object.fromEntries(ISLANDS.map(island=>[island.id,[island.cx,island.cz]]));
 R.forEach((region,i)=>{
  const [x,z]=sites[region.id];const district=new THREE.Group();district.position.set(x,.06,z);world.add(district);
  const venues=region.venues;
  venues.forEach((venue,j)=>{
   const [gx,gz]=VENUE_OFFSETS[region.id]?.[j]||[0,0];
   const holder=new THREE.Group();holder.position.set(gx,.12,gz);holder.userData={regionId:region.id,venueId:venue[0],sceneryEnvelope:'venue'};district.add(holder);
   const apron=box(holder,.96,.043,.72,m.stone,0,-.084,.66);apron.receiveShadow=true;
   const model=building(holder,0,0,(i+j)%5,venues.length===1?.88:.78,venue[0]);registerObstacle(x+gx,z+gz,venues.length===1?.67:.54,'building');
   model.traverse(obj=>{if(obj.isMesh){Object.assign(obj.userData,{regionId:region.id,venueId:venue[0]});hits.push(obj)}});
   if(venue[0]==='jiuru'){
    // Jiuru Welfare Complex: separate building, not merged into Yanpu Hall.
    const facade=mat('#e8ddc7'),teal=mat('#71b8b6'),orange=mat('#dd9e78');
    box(holder,1.16,.16,.14,orange,0,.93,.41);
    for(const px of [-.38,0,.38])box(holder,.22,.35,.04,teal,px,.57,.5);
    box(holder,1.3,.09,.58,facade,0,.16,.53);
    for(const px of [-.48,.48]){cylinder(holder,.055,.07,.44,8,m.wood,px,.38,.72);ball(holder,.21,m.leaf2,px,.7,.72)}
    // Small outdoor storybook garden with accessible benches and a colorful play structure.
    const play=new THREE.Group();play.position.set(0,.13,1.18);holder.add(play);
    const playColors=[mat('#f0aa81'),mat('#f1d46f'),mat('#7abbb3'),mat('#c9a6d8')];
    for(let k=0;k<4;k++){const x=-.52+k*.34;box(play,.25,.07,.32,playColors[k],x,.18,0)}
    for(const x of [-.42,.42]){cylinder(play,.035,.035,.66,8,m.wood,x,.34,-.4);ball(play,.09,m.gold,x,.72,-.4)}
    const canopy=mesh(play,new THREE.ConeGeometry(.65,.34,4),playColors[0],0,.85,-.4);canopy.rotation.y=Math.PI/4;
    for(const x of [-.7,.7]){const pot=cylinder(play,.13,.16,.17,8,m.stone,x,.09,.25);ball(play,.17,m.leaf2,x,.3,.25)}
    const welcome=makeLabel('九如社福館｜親子共伴',1.6,'#a65e48');welcome.position.set(0,2.08,.18);holder.add(welcome);
    welcome.userData={regionId:region.id,venueId:venue[0]};hits.push(welcome);
   }
   // An unmistakable separate elderly center with a welcoming accessible front plaza.
   if(venue[0]==='pingtung_elder'){
    const elderStone=mat('#f2dfc5'),elderTeal=mat('#5f9b94'),elderGold=mat('#e5b46c');
    box(holder,1.25,.13,.14,elderTeal,0,.91,.43);
    box(holder,.92,.1,.5,elderStone,0,.15,.68);
    for(const px of [-.42,.42]){cylinder(holder,.05,.05,.46,8,elderGold,px,.38,.75);ball(holder,.11,m.leaf2,px,.65,.75)}
    const elderlySign=makeLabel('屏東縣老人文康中心',2.2,'#306c73');
    elderlySign.position.set(0,2.2,.1);holder.add(elderlySign);
    elderlySign.userData={regionId:region.id,venueId:venue[0]};hits.push(elderlySign);
   }
   const flag=ball(holder,.15,m.gold,.52,1.36,0);flag.visible=lit(venue[0]);flags.set(venue[0],flag);
   const halo=cylinder(holder,.67,.67,.04,24,mat('#fff5cb'),0,.04,0);halo.visible=false;highlight.set(venue[0],halo);
   const lbl=makeLabel(venue[1].replace('社福綜合館','社福館').replace('身心障礙福利服務中心','身障中心').replace('社福服務中心','社福中心'),venues.length===1?1.5:1.1);
   lbl.position.set(0,1.73,0);holder.add(lbl);lbl.userData={regionId:region.id,venueId:venue[0]};hits.push(lbl);
   scenicLabels.push({sprite:lbl,x:region.cx,z:region.cz,detail:true});
  });
  const regionName=makeLabel(region.name.replace('區域','')+' · '+region.theme,1.85,'#b57c57');regionName.position.set(0,2.4,-.4);district.add(regionName);scenicLabels.push({sprite:regionName,x:region.cx,z:region.cz,detail:false});
 });
 // One seamless pavement mesh, with no tiny 45-degree boxes or bright curb spikes.
 const roadMat=mat('#9e9f9a');surfaceFinish(roadMat,'lane');
 const roadPosition=[],roadColor=[],roadIndices=[];
 const bridgeEntries=BRIDGES.flatMap(([a,b])=>{const q=bridgeSegment(a,b);return [[q.ax,q.az],[q.bx,q.bz]];});
 const baseTint=new THREE.Color('#cdcfca'),edgeTint=new THREE.Color('#c5baa3');
 clearBuiltRoads();
 function corridorClear(a,b){
  const n=Math.max(2,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.13));
  for(let j=0;j<=n;j++){const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[1]+(b[1]-a[1])*t;if(isBlocked(x,z))return false;}
  return true;
 }
 function addRoadRibbon(points,width){
  const line=points.filter((p,i)=>!i||Math.hypot(p[0]-points[i-1][0],p[1]-points[i-1][1])>.022);
  if(line.length<2)return;
  const first=roadPosition.length/3,end=line.at(-1);
  const connects=bridgeEntries.some(([x,z])=>Math.hypot(x-end[0],z-end[1])<.01);
  for(let i=0;i<line.length;i++){
   const p=line[i],a=line[Math.max(0,i-1)],b=line[Math.min(line.length-1,i+1)];
   const vx=b[0]-a[0],vz=b[1]-a[1],length=Math.hypot(vx,vz),nx=-vz/length,nz=vx/length;
   const ramp=connects?Math.max(0,1-Math.hypot(p[0]-end[0],p[1]-end[1])/1.52):0;
   const rise=ramp*ramp*(3-2*ramp), pavedWidth=width+( .55-width)*rise;
   for(const off of [-.5,-.34,.34,.5]){
    const shade=Math.abs(off)>.4?edgeTint:baseTint;
    roadPosition.push(p[0]+nx*off*pavedWidth,.114+.135*rise+(Math.abs(off)<.4?.006:0),p[1]+nz*off*pavedWidth);
    roadColor.push(shade.r,shade.g,shade.b);
   }
   if(i)for(let k=0;k<3;k++){
    const n=first+(i-1)*4+k;roadIndices.push(n,n+1,n+4,n+1,n+5,n+4);
   }
  }
  addBuiltRoad(line);
 }
 for(const alignment of STREET_ALIGNMENTS){
  const start=alignment[0],end=alignment.at(-1);
  let line=alignment;
  if(!alignment.slice(1).every((p,i)=>corridorClear(alignment[i],p))){
   const replanned=findWalkingPath(start,end,.27);if(!replanned?.length)continue;
   // Remove grid steps wherever a straight, unobstructed chord fits the corridor.
   const visible=(a,b)=>corridorClear(a,b)&&Array.from({length:13},(_,i)=>i/12).every(t=>ISLANDS.some((_,j)=>insideIsland(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,j)));
   const clean=[replanned[0]];
   for(let i=0;i<replanned.length-1;){let j=replanned.length-1;while(j>i+1&&!visible(replanned[i],replanned[j]))j--;clean.push(replanned[j]);i=j;}
   line=softRoadTurns(clean,visible);
  }
  const wide=Math.hypot(end[0]-start[0],end[1]-start[1])>3;
  const width=wide?.51:.36;
  let piece=[];
  const flush=()=>{if(piece.length>1)addRoadRibbon(piece,width);piece=[];};
  for(let i=1;i<line.length;i++){
   const a=line[i-1],b=line[i],n=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.14));
   for(let j=i===1?0:1;j<=n;j++){
    const t=j/n,p=[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    if(railClear(p[0],p[1],.85+width*.56))piece.push(p);else flush();
   }
  }
  flush();
 }
 const roadGeometry=new THREE.BufferGeometry();roadGeometry.setAttribute('position',new THREE.Float32BufferAttribute(roadPosition,3));roadGeometry.setAttribute('color',new THREE.Float32BufferAttribute(roadColor,3));roadGeometry.setIndex(roadIndices);roadGeometry.computeVertexNormals();
 roadMat.vertexColors=true;roadMat.side=THREE.DoubleSide;
 const pavementMesh=mesh(world,roadGeometry,roadMat);pavementMesh.name='沿地形連續鋪面';delete pavementMesh.userData.townScenery;pavementMesh.castShadow=false;
 // Township walking promenades, with marked pedestrian paths and landscaped rest stops.
 // Each township is its own island; roads stop at the coast and continue only over bridges.
 for(const [index,island] of ISLANDS.entries()){
  if(island.id==='xiaoliuqiu'||island.id===DAWU_ID)continue;
  const road=new THREE.Group();road.position.set(island.cx,.14,island.cz);world.add(road);
  // Warm lanterns, planters and resting areas are kept outside pedestrian clearance.
  for(let k=0;k<8;k++){
   const a=k*Math.PI/4+.22,rx=Math.cos(a)*2.35,rz=Math.sin(a)*2.35;
   if(!placementClear(index,island.cx+rx,island.cz+rz,.14,.14,visiblePonds))continue;
   cylinder(road,.033,.045,.62,8,m.wood,rx,.26,rz);
   ball(road,.13,m.gold,rx,.64,rz);
   if(k%2===0){
    const bx=rx*.93,bz=rz*.93;
    if(!placementClear(index,island.cx+bx,island.cz+bz,.18,.08,visiblePonds))continue;
    box(road,.35,.065,.15,m.wood,bx,.125,bz);
    for(const ox of [-.11,.11])box(road,.035,.17,.05,m.trunk,bx+ox,.02,bz);
   }
  }
  if(island.id==='jiuru'||island.id==='zhutian'){
   const sign=makeLabel(island.id==='jiuru'?'九如鄉｜獨立行政島嶼':'竹田鄉｜獨立行政島嶼',2.25,'#315f5b');
   sign.position.set(-.05,2.85,-2.0);road.add(sign);
  }
 }
 // Xiaoliuqiu is a separate ferry-only island, with no bridge to Donggang.
 const liu=ISLANDS.find(a=>a.id==='xiaoliuqiu');
 const liuScene=new THREE.Group();liuScene.position.set(liu.cx,.1,liu.cz);world.add(liuScene);
 for(let j=0,n=mobileScene?7:11;j<n;j++){const a=j*Math.PI*2/n;const x=Math.cos(a)*1.8,z=Math.sin(a)*2.05;palm(liuScene,x,z,.68)}
 for(const [x,z] of [[-.8,-.45],[.9,.15],[-.2,1.05]])if(placementClear(ISLANDS.indexOf(liu),liu.cx+x,liu.cz+z,.36,.31,visiblePonds)){building(liuScene,x,z,3,.55);registerObstacle(liu.cx+x,liu.cz+z,.32,'house')}
 cylinder(liuScene,.13,.19,1.35,10,m.white,1.35,.74,-1.05);
 cylinder(liuScene,.25,.25,.14,10,m.roof,1.35,1.46,-1.05);
 box(liuScene,1.55,.12,.35,m.wood,1.8,.13,1.6);
 const liuName=makeLabel('小琉球 · 搭船抵達',2.2,'#2c756b');liuName.position.set(0,2.55,-.85);liuScene.add(liuName);
 // Visible shipping route is decorative; it is not a walkable bridge.
 path(world,ferryRoute('donggang','xiaoliuqiu').map(([x,z])=>[x,SEA_Y+.055,z]),.017,m.seaFoam);
 // Structured facility plots: one center at the core, themed park and town around it.
 const themes=[
  {id:'yanpu',label:'鹽埔森林田園',kind:'forest'},
  {id:'pingtung',label:'屏東幸福都會',kind:'city'},
  {id:'neipu',label:'內埔客庄文化',kind:'culture'},
  {id:'donggang',label:'東港海洋港灣',kind:'harbor'},
  {id:'chaozhou',label:'潮州活力生活',kind:'rail'},
  {id:'fangliao',label:'枋寮山海鐵道',kind:'coast'},
  {id:'hengchun',label:'恆春半島冒險',kind:'heritage'}
 ];
 const decorations=[];
 for(const item of themes){
  const [cx,cz]=sites[item.id];const district=new THREE.Group();district.position.set(cx,0,cz);world.add(district);
  for(const [x,z] of (item.kind==='harbor'?[[1.75,1.45],[-1.7,1.75]]:[[-1.8,-1.55],[1.8,-1.55],[-1.8,1.7],[1.8,1.7]])){
   if(!placementClear(ISLANDS.findIndex(a=>a.id===item.id),cx+x,cz+z,.38,.33,visiblePonds))continue;const holder=new THREE.Group();holder.position.set(x,.07,z);district.add(holder);building(holder,0,0,Math.abs(Math.round(x+z))%5,.56);registerObstacle(cx+x,cz+z,.37,'house');
  }
  const kind=item.kind;
  if(kind==='forest'){
   for(let i=0;i<12;i++){const x=-2.2+(i%4)*.48,z=-.4+Math.floor(i/4)*.5;tree(district,x,z,.46)}
   cylinder(district,.3,.75,.85,7,m.mountain,2.25,.42,-.3);path(district,[[2.25,.85,-.3],[2.25,.5,.1],[2.2,.1,.6]],.08,m.window);
  }
  if(kind==='culture'){
   box(district,1.6,.12,.75,m.stone,1.85,.15,.4);
   for(const x of [1.2,2.5])box(district,.12,.8,.12,m.wood,x,.56,.4);
   box(district,1.65,.18,.92,m.roof,1.85,1.03,.4);
   for(let i=0;i<4;i++)cylinder(district,.14,.14,.14,8,m.gold,-2+i*.42,.17,.6);
  }
  if(kind==='harbor'){
   // The Donggang social-welfare center remains in the middle of the island.
   // These two landmarks are artistic miniatures, not an accurate geospatial map.
   const museum=new THREE.Group();museum.position.set(-2.0,.1,-.55);district.add(museum);
   const museumGlass=mat('#8acdd0',.22),museumIvory=mat('#f9e6c8',.68);
   box(museum,1.55,.13,1.22,m.stone,0,.08,0);
   box(museum,1.37,.67,.98,museumGlass,0,.48,0);
   for(const side of [-1,1]){
    const wing=box(museum,.14,.91,1.21,museumIvory,side*.69,.56,0);
    wing.rotation.z=side*.17;
   }
   const hullRoof=mesh(museum,new THREE.CylinderGeometry(.8,.8,1.23,18,1,false,0,Math.PI),m.white,0,.92,0);
   hullRoof.rotation.x=Math.PI/2;
   for(const x of [-.42,.42])box(museum,.14,.09,1.1,m.wood,x,1.09,0);
   box(museum,.28,.46,.05,m.door,0,.34,.52);
   // Symbolic Wangye ceremonial ship in the museum's glazed central hall.
   const wangship=new THREE.Group();wangship.position.set(0,.35,-.05);museum.add(wangship);
   const boatHull=mesh(wangship,new THREE.ConeGeometry(.36,.73,4),m.wood,0,.08,0);boatHull.rotation.x=Math.PI/2;
   box(wangship,.06,.52,.06,m.gold,0,.46,0);
   const sail=mesh(wangship,new THREE.ConeGeometry(.22,.48,3),m.roof,0,.55,0);sail.rotation.z=Math.PI/2;
   const museumSign=makeLabel('屏東縣王船文化館',2.05,'#8b5a40');
   museumSign.position.set(0,1.76,0);museum.add(museumSign);
   // Bay water and the famous asymmetric, sail-shaped opening bridge.
   // Decorative landmark within Donggang: not a cross-island pedestrian shortcut.
   const lagoon=mesh(district,new THREE.CircleGeometry(1.12,32),m.ocean,1.95,.125,-1.58);
   lagoon.rotation.x=-Math.PI/2;lagoon.scale.set(1,.68,1);
   const bridgeScene=new THREE.Group();bridgeScene.position.set(1.95,-.12,-1.58);district.add(bridgeScene);
   const road=box(bridgeScene,2.55,.13,.38,m.stone,0,.35,0);
   box(bridgeScene,2.55,.025,.055,m.white,0,.425,-.11);
   for(const side of [-1,1]){
    box(bridgeScene,2.55,.07,.035,m.wood,0,.55,side*.19);
    for(let j=0;j<=8;j++)box(bridgeScene,.035,.19,.035,m.white,-1.23+j*.3075,.48,side*.19);
   }
   // Single asymmetric pylon and slanted cable stays, characteristic of Pengwan Bridge.
   const pylon=box(bridgeScene,.13,1.85,.15,m.white,-.28,1.3,-.13);pylon.rotation.z=-.2;
   const cableMat=mat('#f5f4df',.35);
   for(const x of [-1.1,-.8,-.48,.22,.55,.9,1.17]){
    const top=new THREE.Vector3(-.4,2.12,-.13);
    const end=new THREE.Vector3(x,.44,-.13);
    const d=end.clone().sub(top),length=d.length();
    const cable=mesh(bridgeScene,new THREE.CylinderGeometry(.012,.012,length,6),cableMat);
    cable.position.copy(top.add(end).multiplyScalar(.5));cable.quaternion.setFromUnitVectors(new THREE.Vector3(0,1,0),d.normalize());
   }
   const opening=box(bridgeScene,.39,.025,.4,m.roof3,.95,.43,0);
   opening.rotation.z=-.22;
   const bridgeSign=makeLabel('鵬灣跨海大橋',1.85,'#285e76');
   bridgeSign.position.set(.12,2.35,.1);bridgeScene.add(bridgeSign);
   // Landmark hit targets and verified visitor information.
   museum.traverse(obj=>{if(obj.isMesh){obj.userData.landmark='museum';hits.push(obj)}});
   bridgeScene.traverse(obj=>{if(obj.isMesh){obj.userData.landmark='bridge';hits.push(obj)}});
   museumSign.userData={landmark:'museum'};bridgeSign.userData={landmark:'bridge'};
   hits.push(museumSign,bridgeSign);
   // Working ferry pier, away from the cultural museum and bridge landmark.
   box(district,1.4,.12,.35,m.wood,1.9,.16,2.35);
   for(const x of [1.3,1.85,2.4])box(district,.075,.4,.075,m.wood,x,-.02,2.35);
   const ship=new THREE.Group();ship.position.set(2.45,.1,2.85);district.add(ship);
   box(ship,.83,.23,.38,m.roof3,0,.1,0);
   box(ship,.44,.3,.27,m.white,0,.35,0);
   box(ship,.05,.57,.05,m.wood,-.14,.67,0);
   decorations.push({o:ship,kind:'ship',base:.1});
  }
  if(kind==='rail'||kind==='coast'){
   // Avoid counterfeit duplicate stations and a static one-car "train";
   // the four genuine-named station buildings are created by railway.js.
   const plaza=new THREE.Group();plaza.position.set(2.2,.13,-.45);district.add(plaza);
   box(plaza,.68,.07,.62,m.stone,0,0,0);
   box(plaza,.54,.1,.16,m.wood,0,.23,-.19);
   for(const px of [-.2,.2])box(plaza,.045,.23,.045,m.wood,px,.12,-.19);
   ball(plaza,.14,m.leaf2,.28,.2,.18);
   if(kind==='coast')for(let i=0;i<5;i++)palm(district,-2.45+i*.55,2.15,.7);
  }
  if(kind==='heritage'){
   for(const x of [-.65,.65]){box(district,.42,1.15,.52,m.earth,x,.66,2.2);box(district,.52,.16,.58,m.roof,x,1.29,2.2)}
   box(district,1.9,.2,.6,m.roof,0,1.42,2.2);
   cylinder(district,.22,.29,1.25,10,m.white,-2.4,.72,-1.5);
   cylinder(district,.32,.32,.15,10,m.roof,-2.4,1.42,-1.5);
   for(let i=0;i<5;i++)palm(district,1.4+i*.29,2.55,.5);
  }
  const sign=makeLabel(item.label,2.25,'#345d4c');sign.position.set(0,2.95,-1.25);district.add(sign);
 }
 // Storybook details: planted trails, market stalls, lanterns and flowerbeds.
 // Keep props away from the main welfare-center plazas and bridge landings.
 const flowerPalette=[mat('#f7ad90'),mat('#f5d96d'),mat('#f5a5bd'),mat('#d6a4e8')];
 const birdMat=new THREE.MeshBasicMaterial({color:'#fffdf0',side:THREE.DoubleSide});
 const activeBirds=[],activeBoats=[],markets=[];
 for(let ii=0;ii<ISLANDS.length;ii++){
  const region=ISLANDS[ii],garden=new THREE.Group();
  garden.position.set(region.cx,.14,region.cz);world.add(garden);
  const radius=Math.min(region.rx,region.rz)*.69;
  for(let k=0,n=mobileScene?6:9;k<n;k++){
   const theta=k*2.39996+ii*.31,rad=radius*(.61+(k%4)*.10);
   const x=Math.cos(theta)*rad,z=Math.sin(theta)*rad;
   if(region.id===DAWU_ID||!placementClear(ii,region.cx+x,region.cz+z,k%4===2?.23:.21,k%4===2?.23:.21,visiblePonds))continue;
   // Small layered planters with flowers, low enough not to obscure the camera.
   if(k%4===0){
    cylinder(garden,.18,.21,.09,9,m.stone,x,-.02,z);
    for(let p=0;p<4;p++){
     const angle=p*Math.PI/2;
     ball(garden,.037,flowerPalette[(k+p)%flowerPalette.length],x+Math.cos(angle)*.11,.047,z+Math.sin(angle)*.11,0);
    }
   }else if(k%4===1){
    cylinder(garden,.025,.025,.58,6,m.wood,x,.23,z);
    const lamp=ball(garden,.11,m.gold,x,.58,z,1);
    lamp.material.emissive=new THREE.Color('#a36a23');lamp.material.emissiveIntensity=.2;
   }else if(k%4===2){
    const bench=box(garden,.4,.065,.14,m.wood,x,.125,z);bench.rotation.y=theta;
    for(const dx of [-.13,.13])box(garden,.045,.16,.045,m.earth,x+Math.cos(theta)*dx,.02,z-Math.sin(theta)*dx);
   }
  }
  const plot=ii<7?marketPlot(ii,visiblePonds):null;
  if(plot){
   // A tiny painted market stall, with canvas awning and souvenir display.
   const stall=new THREE.Group();stall.name='路旁小市集 · '+region.name;stall.position.set(plot.x-region.cx,MEADOW_Y-.14,plot.z-region.cz);garden.add(stall);
   markets.push({...plot,id:region.id});registerObstacle(plot.x,plot.z,.31,'market');
   box(stall,.64,.07,.42,m.wood,0,.37,0);
   for(const x of [-.28,.28])for(const z of [-.18,.18]){const leg=box(stall,.045,.835,.045,m.wood,x,.4075,z);grounded.push({mesh:leg,kind:'market'});}
   const canopy=box(stall,.78,.09,.56,ii%2?m.roof:m.roof2,0,.87,0);
   canopy.rotation.z=.055;
   for(let p=0;p<4;p++)ball(stall,.039,flowerPalette[p],-.24+p*.16,.44,.08,0);
  }
 }
 // Township-specific signature scenery: Jiuru orchard and Zhutian Hakka tea garden.
 for(const id of ['jiuru','zhutian']){
  const island=ISLANDS.find(x=>x.id===id),decor=new THREE.Group();
  decor.position.set(island.cx,.15,island.cz);world.add(decor);
  const fruitMat=mat('#bc8755'),bloomMat=mat('#caa79c'),teaMat=mat('#637f48');
  for(let j=0;j<9;j++){
   const angle=j*2.39996,r=1.25+(j%3)*.39,x=Math.cos(angle)*r,z=Math.sin(angle)*r;
   if(!railClear(island.cx+x,island.cz+z,1.37))continue;
   if(id==='jiuru'){
    tree(decor,x,z,.75);
    for(let k=0;k<3;k++){const a=k*Math.PI*2/3;ball(decor,.072,fruitMat,x+Math.cos(a)*.13,.65,z+Math.sin(a)*.13,0)}
   }else{
    cylinder(decor,.12,.15,.2,8,m.earth,x,.13,z);
    for(let k=0;k<3;k++)ball(decor,.16,teaMat,x+Math.cos(k*2.09)*.13,.31,z+Math.sin(k*2.09)*.13,0);
    if(j%3===0)ball(decor,.065,bloomMat,x,.5,z,0);
   }
  }
  const landmark=makeLabel(id==='jiuru'?'九如｜田園親子島':'竹田｜樂齡客庄島',2.2,id==='jiuru'?'#8d7541':'#42765b');
  landmark.position.set(0,2.9,-1.6);decor.add(landmark);
 }
 // Clickable ferry pier wayfinding; reaching the pier reveals boarding mode.
 window.addEventListener('happiness-focus-dock',e=>{
  const id=e.detail?.island==='xiaoliuqiu'?'xiaoliuqiu':'donggang';
  const [x,z]=FERRY_PORTS[id],shiftX=x-controls.target.x,shiftZ=z-controls.target.z;
  camera.position.x+=shiftX;camera.position.z+=shiftZ;controls.target.set(x,.25,z);controls.update();
 });
 for(const id of ['donggang','xiaoliuqiu']){
  const [px,pz]=FERRY_PORTS[id],[sx,sz]=FERRY_BERTHS[id];
  const label=makeLabel(id==='donggang'?'⛴ 東港新客運碼頭':'⛴ 小琉球搭船碼頭',2.1,'#2b7582');
  label.position.set(px,1.75,pz);world.add(label);
  if(id==='donggang'){
   const arrow=makeLabel('⬅ 小琉球方向｜新碼頭',2.5,'#286e87');arrow.position.set(px,2.45,pz);world.add(arrow);
  }
  label.userData={dock:id};hits.push(label);
  const pier=box(world,.64,.09,.53,m.wood,px,.15,pz);
  pier.userData={dock:id};hits.push(pier);
  // The boarding ramp ends at the coastline; the vessel itself is always offshore.
  const vx=sx-px,vz=sz-pz,angle=Math.atan2(vx,vz),length=Math.hypot(vx,vz);
  const ramp=box(world,.28,.045,Math.min(.45,length*.6),m.wood,px+vx*.22,.16,pz+vz*.22);
  ramp.rotation.y=angle;ramp.userData={dock:id};hits.push(ramp);
 }
 // Low-poly seabirds animate above water without affecting player collisions.
 for(let i=0;i<(mobileScene?3:10);i++){
  const bird=new THREE.Group();world.add(bird);
  const wingGeo=new THREE.ConeGeometry(.19,.53,3);
  const left=mesh(bird,wingGeo,birdMat,-.15,0,0),right=mesh(bird,wingGeo,birdMat,.15,0,0);
  left.rotation.z=-1.1;right.rotation.z=1.1;
  const body=ball(bird,.075,m.white,0,0,0,0);
  activeBirds.push({bird,left,right,phase:i*1.91,radius:6+(i%4)*3,alt:2.9+i%3*.65});
 }
 // Animated fishing boats remain on the water and never form walkable shortcuts.
 for(let i=0;i<(mobileScene?1:3);i++){
  const boat=new THREE.Group();world.add(boat);
  const hull=box(boat,.62,.16,.27,i%2?m.roof3:m.wood,0,0,0);
  box(boat,.3,.22,.23,m.white,0,.19,0);
  box(boat,.025,.4,.025,m.wood,-.12,.42,0);
  activeBoats.push({boat,phase:i*2.094,radius:9+i*1.6});
 }
 function home(){
  // Fit the full coastline envelope in the portrait as well as landscape viewport.
  const space=ISLANDS.flatMap(i=>[-1,1].flatMap(x=>[-1,1].flatMap(z=>[0,2.8].map(y=>new THREE.Vector3(i.cx+x*i.rx*1.28,y,i.cz+z*i.rz*1.28)))));
  const left=Math.min(...space.map(p=>p.x)),right=Math.max(...space.map(p=>p.x));
  const top=Math.min(...space.map(p=>p.z)),bottom=Math.max(...space.map(p=>p.z));
  controls.target.set((left+right)/2,.74,(top+bottom)/2);
  const angles=mobileScene?[.4,.8,1.2,1.6,2.0,2.4,2.8,3.2,3.6]:[1.12];
  let best;
  for(const angle of angles){
   const dir=new THREE.Vector3(Math.cos(angle),mobileScene?1.6:1.28,Math.sin(angle)).normalize();
   let lo=36,hi=400;
   for(let step=0;step<10;step++){
    const d=(lo+hi)/2;camera.position.copy(controls.target).addScaledVector(dir,d);
    camera.lookAt(controls.target);camera.updateMatrixWorld();
    const bound=Math.max(...space.map(p=>{const v=p.clone().project(camera);return Math.max(Math.abs(v.x)/(mobileScene?.91:.92),Math.abs(v.y)/(mobileScene?.87:.88));}));
    if(bound>1)lo=d;else hi=d;
   }
   if(!best||hi<best.distance)best={dir,distance:hi};
  }
  camera.position.copy(controls.target).addScaledVector(best.dir,best.distance);
  controls.update();
 }
 function zoom(f){const offset=camera.position.clone().sub(controls.target);offset.setLength(THREE.MathUtils.clamp(offset.length()*f,7,410));camera.position.copy(controls.target).add(offset);controls.update()}
 $('#zin').disabled=$('#zout').disabled=$('#home').disabled=false;$('#zin').onclick=()=>zoom(.82);$('#zout').onclick=()=>zoom(1.22);$('#home').onclick=home;
 function resize(){const w=host.clientWidth,h=host.clientHeight;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false)}
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(host);else window.addEventListener('resize',resize);resize();
 // Start nearer the playable area; the same clearly marked button opens the full map.
 function scenicFocus(p){
  if(p.id===DAWU_ID){
   controls.target.set(p.cx-.50,1.9,p.cz-.75);
   camera.position.copy(controls.target).add(new THREE.Vector3(6.5,mobileScene?12.6:12,mobileScene?24.7:21));controls.update();return;
  }
  const bay=shoreBays(p.id)[0],theta=(bay?.[0]??1.20)+(p.id==='pingtung'?.29:0);
  const sx=Math.cos(theta),sz=Math.sin(theta),size=Math.max(p.rx,p.rz);
  const coastNudge=bay?size*(mobileScene?.14:.09):0;
  controls.target.set(p.cx+sx*coastNudge,.31,p.cz+sz*coastNudge);
  const fit=Math.max(17,size*(mobileScene?3.48:2.85));
  camera.position.copy(controls.target).addScaledVector(new THREE.Vector3(sx,1.06,sz).normalize(),fit);
  controls.update();
 }
 $('#turtle-look').onclick=()=>{
  if(isFlat)return;
  const p=updateWildlife.observeTurtle(performance.now());if(!p)return;
  controls.target.set(p.x,.06,p.z);camera.position.copy(controls.target).add(new THREE.Vector3(2.35,4.8,5.1));controls.update();
  $('#scene').scrollIntoView({block:'nearest'});
  status.textContent='綠蠵龜正接近水面。安靜觀察牠換氣，再游回海裡。';
 };
 scenicFocus(ISLANDS.find(a=>a.id==='pingtung'));
 window.addEventListener('happiness-focus-region',e=>{
  if(isFlat)return;
  const p=ISLANDS.find(a=>a.id===e.detail.id);if(p)scenicFocus(p);
 });
 // One final world-space envelope check catches eaves and branches from all
 // hand-built town layers, including rotated primitives and roadside fixtures.
 world.updateMatrixWorld(true);
 const trimBounds=new THREE.Box3();
 let trimmedTownMeshes=0,visibleTownMeshes=0;
 world.traverse(o=>{
  if(!o.isMesh||!o.userData.townScenery)return;
  if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
  trimBounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
  const x=(trimBounds.min.x+trimBounds.max.x)*.5,z=(trimBounds.min.z+trimBounds.max.z)*.5;
  const hx=(trimBounds.max.x-trimBounds.min.x)*.5,hz=(trimBounds.max.z-trimBounds.min.z)*.5;
  if(!railFootprintClear(x,z,hx,hz,0,.82)){o.visible=false;trimmedTownMeshes++;}else visibleTownMeshes++;
 });
 if(new URLSearchParams(location.search).has('debug')){
  const verify=()=>{
   let collisions=0,venueParts=0;
   world.traverse(o=>{
    if(!o.isMesh||!o.visible||!o.userData.townScenery)return;
    const b=trimBounds.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld);
    if(!railFootprintClear((b.min.x+b.max.x)/2,(b.min.z+b.max.z)/2,(b.max.x-b.min.x)/2,(b.max.z-b.min.z)/2))collisions++;
    if(o.userData.venueId)venueParts++;
   });
   const deck=roadPosition;
   const floats=grounded.filter(({mesh})=>mesh.visible&&trimBounds.copy(mesh.geometry.boundingBox).applyMatrix4(mesh.matrixWorld).min.y>MEADOW_Y+.013).length;
   return {collisions,venueParts,roadVertices:deck.length/3,visibleTownMeshes,trimmedTownMeshes,railLength, floats,checkedBases:grounded.length, markets:markets.map(p=>({...p,clear:roadFootprintClear(p.x,p.z,.43,.32)}))};
  };
  window.happinessSoundscape=ambience.inspect;
  window.happinessRailClearance={verify,viewStation(id){
   const station=RAIL_STATIONS.find(s=>s.id===id);if(!station)return false;
   const p=railPositionAt(station.distance-1.6);
   controls.target.set(p.x,p.y+.32,p.z);
   const inward=new THREE.Vector3(station.platformX-station.x,0,station.platformZ-station.z).normalize();
   camera.position.copy(controls.target).addScaledVector(inward,4.4).add(new THREE.Vector3(-p.tx*3.6,2.35,-p.tz*3.6));controls.update();
   return true;
  }};
 }
 const mountain=mountDawuIsland(world,{mobile:mobileScene});
 hits.push(...mountain.hits);
 const detailedSights=mountDistrictLandmarks(world,{mobile:mobileScene});
 hits.push(...detailedSights.hits);
 const railHitMaterial=new THREE.MeshBasicMaterial({visible:false});
 for(const st of RAIL_STATIONS){
  const base=new THREE.Mesh(new THREE.BoxGeometry(2.1,1.9,2.0),railHitMaterial);
  base.position.set(st.x,.66,st.z);base.userData.station=st.id;world.add(base);hits.push(base);
 }
 // Keep labels readable without scaling them into billboards that obscure
 // the railway and rooftops during close camera visits.
 const mapLabels=[],labelPosition=new THREE.Vector3();
 world.traverse(o=>{if(o.isSprite&&o.material?.map?.isCanvasTexture)mapLabels.push([o,o.scale.x,o.scale.y]);});
 // Internal visual inspection is opt-in; normal play never allocates debug geometry.
 if(new URLSearchParams(location.search).has('debug')){
  const btn=document.createElement('button');btn.type='button';btn.textContent='檢視道路／障礙';host.append(btn);
  const layer=new THREE.Group();layer.visible=false;world.add(layer);
  const red=new THREE.MeshBasicMaterial({color:'#e95158',transparent:true,opacity:.43,depthWrite:false,side:THREE.DoubleSide});
  for(const o of getObstacles()){const disk=new THREE.Mesh(new THREE.CircleGeometry(o.r,24),red);disk.rotation.x=-Math.PI/2;disk.position.set(o.x,.32,o.z);layer.add(disk);}
  btn.onclick=()=>{layer.visible=!layer.visible;btn.textContent=layer.visible?'關閉碰撞檢視':'檢視道路／障礙'};
 }
 let down=null,multitouch=false;const pointers=new Set(),ray=new THREE.Raycaster();
 let lastHandledTap=0,touchStart=null;
 function venueDestination(regionId,venueId){
  const site=sites[regionId],rr=R.find(item=>item.id===regionId),idx=rr?.venues.findIndex(v=>v[0]===venueId)??-1;
  if(!site||idx<0)return null;
  const [gx,gz]=VENUE_OFFSETS[regionId]?.[idx]??[0,0];
  return {x:site[0]+gx,z:site[1]+gz+.95,venue:{regionId,venueId,name:rr.venues[idx][1]}};
 }
 window.addEventListener('happiness-walk-venue',e=>{
  const dest=venueDestination(e.detail?.regionId,e.detail?.venueId);
  if(dest)window.dispatchEvent(new CustomEvent('happiness-walk-to',{detail:dest}));
 });
 window.addEventListener('happiness-focus-venue',e=>{
  const dest=venueDestination(e.detail?.regionId,e.detail?.venueId);
  if(!dest)return;
  const target=new THREE.Vector3(dest.x,.45,dest.z-.55),delta=target.clone().sub(controls.target);
  controls.target.add(delta);camera.position.add(delta);camera.position.sub(controls.target).setLength(11).add(controls.target);controls.update();
 });
 renderer.domElement.style.touchAction='none';
 renderer.domElement.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1){down={id:e.pointerId,x:e.clientX,y:e.clientY,t:performance.now()};multitouch=false}else multitouch=true},{capture:true});
 renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);down=null});
 function navigateFromScreen(clientX,clientY){
  const e={clientX,clientY};
 if(!Number.isFinite(clientX)||!Number.isFinite(clientY))return;
 const rect=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new THREE.Vector2((e.clientX-rect.left)/rect.width*2-1,-(e.clientY-rect.top)/rect.height*2+1),camera);
 const h=ray.intersectObjects(hits,false).find(hit=>hit.object.visible);if(h){
  const {regionId,venueId,landmark,dock,station,districtSight,dawuSpot}=h.object.userData;
  if(dawuSpot){showDawu(dawuSpot);}
  else if(regionId){const dest=venueDestination(regionId,venueId);if(dest)window.dispatchEvent(new CustomEvent('happiness-walk-to',{detail:dest}));}
  else if(station){window.dispatchEvent(new CustomEvent('happiness-walk-station',{detail:{id:station}}));}
  else if(dock){window.dispatchEvent(new CustomEvent('happiness-visit-dock',{detail:{island:dock}}))}
  else if(landmark||districtSight){
   const sight=districtSight?DISTRICT_SIGHTS[districtSight]:null;
   const data=sight?{title:sight.name,description:sight.description+'（遊戲縮尺示意）',url:sight.source}:landmark==='museum'
    ?{title:'屏東縣王船文化館',description:'以東港迎王文化為主題，展示王船工藝及海洋信仰。地址：屏東縣東港鎮船頭路9號。',url:'https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=608'}
    :{title:'鵬灣跨海大橋',description:'大鵬灣的開啟式斜張景觀橋，橋塔造型呼應帆船；遊戲模型為縮尺示意，並非實際通行路線。',url:'https://www.dbnsa.gov.tw/zh-TW/attraction/AttractionPage?a=198'};
   const panel=document.createElement('div');
   panel.style.cssText='position:fixed;z-index:90;left:50%;top:50%;transform:translate(-50%,-50%);max-width:min(380px,90vw);padding:22px;border-radius:20px;background:#fff9eb;color:#304f4c;box-shadow:0 16px 65px #102e4480;font:15px/1.7 system-ui';
   const heading=document.createElement('h3');heading.textContent=data.title;panel.append(heading);
   const para=document.createElement('p');para.textContent=data.description;panel.append(para);
   const link=document.createElement('a');link.href=data.url;link.target='_blank';link.rel='noopener noreferrer';link.textContent='查看官方景點資料';panel.append(link);
   const close=document.createElement('button');close.type='button';close.textContent='關閉';close.style.cssText='display:block;margin-top:16px;padding:7px 16px;border-radius:10px;border:1px solid #b5b7a4;background:#f4dfb9;cursor:pointer';close.onclick=()=>panel.remove();panel.append(close);
   document.querySelector('[data-landmark-panel]')?.remove();panel.dataset.landmarkPanel='true';document.body.append(panel);
  }
 }else{
  // Pointer/touch selects a ground location. Ray/plane intersection is independent of scenery meshes.
  const destination=new THREE.Vector3();
  const ground=new THREE.Plane(new THREE.Vector3(0,1,0),-.22);
  if(ray.ray.intersectPlane(ground,destination))window.dispatchEvent(new CustomEvent('happiness-walk-to',{detail:{x:destination.x,z:destination.z}}));
 }
 }
 renderer.domElement.addEventListener('pointerup',e=>{
  pointers.delete(e.pointerId);
  if(!down||down.id!==e.pointerId||multitouch||pointers.size||Math.hypot(e.clientX-down.x,e.clientY-down.y)>20||performance.now()-down.t>1100){if(!pointers.size)down=null;return}
  down=null;lastHandledTap=performance.now();navigateFromScreen(e.clientX,e.clientY);
 },{capture:true});
 // Real touch events are handled directly; no synthetic PointerEvent dependency.
 document.addEventListener('touchstart',e=>{
  if(e.touches.length===1&&e.target===renderer.domElement){const p=e.touches[0];touchStart={x:p.clientX,y:p.clientY,t:performance.now()}}else touchStart=null;
 },{capture:true,passive:true});
 document.addEventListener('touchend',e=>{
  if(!touchStart||e.changedTouches.length!==1)return;
  const p=e.changedTouches[0],start=touchStart;touchStart=null;
  if(Math.hypot(p.clientX-start.x,p.clientY-start.y)>20||performance.now()-start.t>1100)return;
  if(performance.now()-lastHandledTap<180)return;
  lastHandledTap=performance.now();navigateFromScreen(p.clientX,p.clientY);
 },{capture:true,passive:true});
 renderer.domElement.addEventListener('click',e=>{if(performance.now()-lastHandledTap<300)return;lastHandledTap=performance.now();navigateFromScreen(e.clientX,e.clientY)},{capture:true});
 sceneApi={update(){highlight.forEach((h,id)=>h.visible=id===v[0]);flags.forEach((f,id)=>f.visible=lit(id))}};sceneApi.update();$('#message').hidden=true;
 let visible=!document.hidden,onscreen=true,lost=false,indoorOpen=false,slowFrames=0;
 window.addEventListener('happiness-interior',()=>indoorOpen=true);
 window.addEventListener('happiness-interior-close',()=>indoorOpen=false);
 document.addEventListener('visibilitychange',()=>visible=!document.hidden);
 if('IntersectionObserver' in window)new IntersectionObserver(es=>onscreen=es[0].isIntersecting).observe(host);
 const mapMessage=$('#message');
 function switchToFlat(reason=''){
  isFlat=true;setViewLabel();mapMessage.hidden=false;mapMessage.replaceChildren();
  mountLayoutOverview(mapMessage,{reason});
  status.textContent=reason||'已切換到平面模式，社福場館任務仍可操作。';
  for(const id of ['#home','#zin','#zout'])$(id).disabled=true;
 }
 function restore3D(){
  if(lost){status.textContent='3D 尚未恢復，可以先繼續使用平面圖。';return;}
  isFlat=false;setViewLabel();mapMessage.hidden=true;mapMessage.replaceChildren();
  for(const id of ['#home','#zin','#zout'])$(id).disabled=false;
  status.textContent='點地面移動；拖曳轉向，雙指縮放。';
 }
 qualityButton.onclick=()=>{if(isFlat){if(!lost)rememberView(false);restore3D();}else{rememberView(true);switchToFlat();}};
 renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;switchToFlat('3D 暫停，已切換到平面圖，進度保留。');});
 renderer.domElement.addEventListener('webglcontextrestored',()=>{lost=false;status.textContent='3D 已恢復；可從「遊戲選項」切回。';});
 const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;let last=0,pulse=0,lastAudioFrame=-Infinity;
 const audioRight=new THREE.Vector3();
 renderer.setAnimationLoop(t=>{
  const delta=t-last;
  if(!visible||!onscreen||lost||indoorOpen||isFlat){last=t;slowFrames=0;return;}
  if(delta<(mobileScene?(initialRatio>.70&&slowFrames<4?41:49):33))return;
  last=t;
  if(mobileScene&&t>2200&&t-pulse>1000){
   slowFrames=delta>132&&delta<1200?slowFrames+1:Math.max(0,slowFrames-1);
   if(slowFrames>=4&&renderer.getPixelRatio()>.83){renderer.setPixelRatio(renderer.getPixelRatio()>.97?.95:.82);slowFrames=0;pulse=t;}
  }
  updateAvatar(t);updateWildlife(t);railway.update(t);airport.update(t);controls.update();
  const distance=camera.position.distanceTo(controls.target);
  if(t-lastAudioFrame>=230){
   lastAudioFrame=t;audioRight.setFromMatrixColumn(camera.matrixWorld,0);
   ambience.setView(controls.target.x,controls.target.z,distance,audioRight.x,audioRight.z);
  }
  for(const {sprite,x,z,detail} of scenicLabels){
   const focus=Math.hypot(controls.target.x-x,controls.target.z-z);
   sprite.visible=detail?distance<(mobileScene?19.5:22)&&focus<9:distance<55&&focus<14;
  }
  for(const [label,w,h] of mapLabels){
   label.getWorldPosition(labelPosition);
   const factor=Math.min(1,camera.position.distanceTo(labelPosition)/(mobileScene?19:15));
   label.scale.set(w*factor,h*factor,1);
  }
  if(!reduced){
  updateCoastlines(t*.001);updateOpenWater(t*.001);mountain.update(t*.001);
  for(const {o,kind,base} of decorations)if(kind==='ship')o.position.y=base+Math.sin(t*.0018)*.045;
  for(const b of activeBirds){
   const angle=t*.00017+b.phase;
   b.bird.position.set(Math.cos(angle)*b.radius,b.alt+Math.sin(t*.0017+b.phase)*.16,Math.sin(angle)*b.radius);
   b.bird.rotation.y=-angle;
   b.left.rotation.z=-1.1+Math.sin(t*.008+b.phase)*.22;
   b.right.rotation.z=1.1-Math.sin(t*.008+b.phase)*.22;
  }
  for(const b of activeBoats){
   const angle=t*.00012+b.phase;
   b.boat.position.set(Math.cos(angle)*b.radius,SEA_Y+.13+Math.sin(t*.002+b.phase)*.035,Math.sin(angle)*b.radius);
   b.boat.rotation.y=-angle;
  }
 }
 renderer.render(scene,camera)});
}catch(e){console.error('3D city failed:',e);$('#message').replaceChildren();mountLayoutOverview($('#message'));isFlat=true;updateTurtleLook();qualityButton.hidden=true;status.textContent='目前裝置使用平面圖，社福場館任務仍可玩。'}
}
let prefersFlat=false;try{prefersFlat=localStorage.getItem(viewPref)==='flat';}catch{}
if(prefersFlat){
 isFlat=true;setViewLabel();$('#message').replaceChildren();mountLayoutOverview($('#message'));
 status.textContent='目前使用平面模式，社福場館任務仍可操作。';
 qualityButton.onclick=()=>{rememberView(false);isFlat=false;setViewLabel();qualityButton.disabled=true;$('#message').textContent='正在載入 3D…';init3D().finally(()=>qualityButton.disabled=false);};
}else init3D();
