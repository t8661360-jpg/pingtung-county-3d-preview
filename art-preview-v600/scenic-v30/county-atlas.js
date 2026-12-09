import {TOWNS,COAST,project} from './county-geometry.js';
import {ATLAS_PROFILE, FERRY_INFO,RAIL_INFO,COUNTY_BOUNDS,WELFARE_INFO,GUIDE,VENUES,VENUE_PINS,STATIONS,ROAD_SKETCH,FERRY,BEACHES,SPECIES,LOCAL_SIGHTS} from './county-content.js';
import {DISTRICT_SIGHTS} from './district-landmark-layout.js';

const root=document.querySelector('#county-atlas');
if(root){
 const find=s=>root.querySelector(s);
 const outline=new Map(TOWNS.map(x=>[x[0],x]));
 const svgLine=points=>points.map((p,i)=>{
  const a=project(p[0],p[1]);
  if(!i)return 'M'+a.join(',');
  if(i===points.length-1)return 'L'+a.join(',');
  const b=project(points[i+1][0],points[i+1][1]);
  return 'Q'+a.join(',')+' '+[(a[0]+b[0])/2,(a[1]+b[1])/2].join(',');
 }).join(' ');
 const point=(x,y)=>project(x,y).map(a=>+a.toFixed(1));
 const color={'平原':'grass','山麓':'foothill','山地':'range','海岸':'coastal','半島':'cape','離島':'isle'};
 const labelOffsets={T05:[-8,14],T07:[22,-10],T14:[15,14],T17:[-8,-6],T18:[-8,14],T19:[-8,9],T20:[22,-10],T22:[-16,18]};
 const glyph={山林:'M-7,3l4-8 3,4 3-5 4,9z',天空:'M-8,2l5-4 3,2 3-2 5,4-5-2-3,4-3-4z',海洋:'M-7,-1q4-5 9-3l4,3-4,4q-5,1-9-2zm13,0 3-3v6z'};
 const road=ROAD_SKETCH.map(d=>'<path class="atlas-road" d="'+svgLine(d.points)+'"><title>'+d.name+'（遊戲示意）</title></path>').join('');
 const rail=svgLine(STATIONS.map(x=>[x[1],x[2]]));
 const ferry=svgLine(FERRY);
 root.innerHTML=`
 <div class="atlas-heading"><span>屏東山海圖誌 · 縣域探索</span><h2 id="county-title">從大武山，走到海邊。</h2><p>33 鄉鎮市依真實地理位置連成一張圖。點一個鄉鎮，找景點、社福館、車站或生態；小琉球從東港搭船。</p></div>
 <div class="atlas-layout">
  <div class="atlas-stage">
   <div class="atlas-plate"><span>PT / 33</span> <b>屏東縣・鄉鎮導覽</b></div>
   <div class="atlas-toggles" role="group" aria-label="地圖顯示圖層">
    <button type="button" data-layer="routes" aria-pressed="true">交通</button>
    <button type="button" data-layer="venues" aria-pressed="true">場館</button>
    <button type="button" data-layer="nature" aria-pressed="true">生態</button>
   </div>
   <svg class="atlas-map" viewBox="38 28 596 992" role="group" aria-label="屏東縣三十三鄉鎮市互動地圖">
   <defs>
    <linearGradient id="aSea" x2="1" y2="1"><stop stop-color="#e0ede7"/><stop offset=".62" stop-color="#b5d5d0"/><stop offset="1" stop-color="#8cb8b5"/></linearGradient>
    <linearGradient id="aTerrain" x1="0" x2="1" y1="1" y2="0"><stop stop-color="#7c9c72"/><stop offset="1" stop-color="#4b745e"/></linearGradient>
    <pattern id="aWater" width="31" height="31" patternUnits="userSpaceOnUse"><path d="M2 11q4 2 9 0M16 23q4 2 9 0" stroke="#fff" fill="none" opacity=".48"/></pattern>
    <pattern id="aContour" width="23" height="26" patternUnits="userSpaceOnUse"><path d="M-2 26C1 6 14 0 25 0M8 30C12 18 15 13 26 11" stroke="#214936" fill="none" opacity=".18"/></pattern>
   </defs>
   <rect width="710" height="1070" fill="url(#aSea)"/><rect width="710" height="1070" fill="url(#aWater)"/>
   <path class="atlas-coast-haze" d="${COAST}"/>
   <path class="atlas-coast" d="${COAST}"/>
   <g class="atlas-towns">${TOWNS.map(([id,name,d])=>`<path class="atlas-town ${color[GUIDE[id][0]]}" data-town="${id}" fill-rule="evenodd" role="button" tabindex="-1" aria-label="${name}" aria-pressed="false" d="${d}"><title>${name}</title></path>`).join('')}</g>
   <g class="atlas-relief" pointer-events="none">${TOWNS.filter(x=>GUIDE[x[0]][0]==='山地').map(x=>`<path d="${x[2]}" fill="url(#aContour)" fill-rule="evenodd"/>`).join('')}</g>
   <g class="atlas-route-layer" data-visible-layer="routes" pointer-events="none">
    ${road}<path class="atlas-rail-under" d="${rail}"/><path class="atlas-rail" d="${rail}"/>
    <path class="atlas-ferry" d="${ferry}"/>
    <g class="atlas-train" aria-hidden="true"><rect x="-7" y="-3" width="14" height="6" rx="2" fill="#b24637" stroke="#fff3d9"/><path d="M-4 -1h3m2 0h3" stroke="#f6dcaf"/><animateMotion dur="24s" path="${rail}" rotate="auto" repeatCount="indefinite" calcMode="linear" keyPoints="0;1;0" keyTimes="0;.5;1"/></g>
   </g>
   <g class="atlas-station-layer" data-visible-layer="routes">${STATIONS.map(([name,lon,lat,id])=>{const [x,y]=point(lon,lat);return `<g class="atlas-marker atlas-rail-marker" data-town="${id}" aria-label="${name}車站"><title>${name}車站</title><circle cx="${x}" cy="${y}" r="4"/></g>`;}).join('')}</g>
   <g class="atlas-venue-layer" data-visible-layer="venues">${VENUE_PINS.map(([id,lon,lat])=>{const [x,y]=point(lon,lat);return `<g class="atlas-marker atlas-welfare" data-town="${id}" transform="translate(${x} ${y})"><title>${VENUES[GUIDE[id][3]]}</title><rect x="-7" y="-7" width="14" height="14" rx="4"/><path d="M-4 0L0-3l4 3M-3 0v4h6V0"/></g>`;}).join('')}</g>
   <g class="atlas-heritage-layer">${Object.entries(LOCAL_SIGHTS).map(([id,o])=>{const [x,y]=point(...o.at);return `<g class="atlas-marker atlas-heritage" data-town="${id}" transform="translate(${x} ${y})"><title>${o.name}</title><rect x="-6" y="-6" width="12" height="12" rx="3"/><path d="M-3.8-1.2L0-3.8l3.8 2.6M-3 0v3.5h6V0M0 .5v3"/></g>`}).join('')}</g>
   <g class="atlas-nature-layer" data-visible-layer="nature">
    ${BEACHES.map(o=>`<g class="atlas-beach" data-town="${o.town}"><title>${o.name}</title><path class="atlas-swash" d="${svgLine(o.points)}"/><path class="atlas-sand" d="${svgLine(o.points)}"/></g>`).join('')}
    ${SPECIES.map(o=>{const [x,y]=point(...o.at);return `<g class="atlas-marker atlas-species" data-town="${o.town}" transform="translate(${x} ${y})"><title>${o.name}</title><circle r="11"/><path d="${glyph[o.kind]}"/></g>`;}).join('')}
   </g>
   <g class="atlas-labels" pointer-events="none">${TOWNS.map(([id,name,,[x,y]])=>{const [dx,dy]=labelOffsets[id]||[0,0];return `<text class="atlas-label" x="${x+dx}" y="${y+dy}">${name.slice(0,-1)}</text>`;}).join('')}
   <text class="atlas-seal" x="548" y="95">北</text><path class="atlas-north" d="M556 109l-7 18 7-4 7 4z"/>
   <text class="atlas-water-label" x="126" y="701">臺 灣 海 峽</text><text class="atlas-water-label" x="491" y="932">太 平 洋</text>
   <text class="atlas-water-label" x="109" y="967">屏 東 ・ P I N G T U N G</text>
   </g>
   </svg>
   <div class="atlas-legend"><span class="atlas-l-road">道路</span><span class="atlas-l-rail">鐵道</span><span class="atlas-l-ferry">渡輪</span><span class="atlas-l-nature">生態</span></div>
  </div>
  <aside class="atlas-sidebar">
   <label for="county-town">前往鄉鎮</label>
   <select id="county-town" aria-label="選擇屏東縣鄉鎮市">${TOWNS.map(([id,name])=>`<option value="${id}">${name}</option>`).join('')}</select>
   <div class="atlas-card" id="county-card" aria-live="polite"></div>
   <a class="atlas-mapback" href="#county-atlas">回到全縣地圖</a>
   <a class="atlas-return" href="#scenic-explore">回到 3D 探索與館內遊戲</a>
   <details class="atlas-source"><summary>圖資與服務資訊</summary><p>地圖引用國土測繪中心界線資料，經簡化繪製；道路、站點及生物位置為遊戲圖誌示意，不可作導航、班表、開放或洽公依據。</p><a href="${COUNTY_BOUNDS}">鄉鎮市區界線資料</a> · <a href="${RAIL_INFO}">台鐵站名</a> · <a href="${WELFARE_INFO}">社福中心名錄</a><br><a href="./county-atlas-license.txt">界線整理工具授權</a></details>
  </aside>
 </div>`;
 let selected='T01'; const card=find('#county-card');
 function show(id){
  const item=outline.get(id);if(!item)return;
  selected=id;
  const [zone,theme,scene,service]=GUIDE[id], name=item[1];
  find('#county-town').value=id;
  root.querySelectorAll('.atlas-town').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.town===id)));
  const sight=LOCAL_SIGHTS[id]||DISTRICT_SIGHTS[scene|| (id==='T22'?'xiaoliuqiu':'')];
  const spec=SPECIES.find(o=>o.town===id);
  const stations=STATIONS.filter(a=>a[3]===id).map(a=>a[0]);
  const part=BEACHES.filter(o=>o.town===id);
  card.innerHTML=`<div class="atlas-card-kicker">${id.slice(1)} / 33 <span>${zone}</span></div><h3>${name}</h3><p class="atlas-card-theme">${theme}</p>
  ${sight?`<div class="atlas-field"><b>地方景點</b><a href="${sight.source}">${sight.name}</a><p>${sight.description}</p></div>`:`<div class="atlas-field"><b>地方風貌</b><a href="${ATLAS_PROFILE}">瀏覽屏東鄉鎮介紹</a></div>`}
  ${spec?`<div class="atlas-field"><b>${spec.kind}觀察</b><a href="${spec.url}">${spec.name}</a><p>${spec.note}</p></div>`:''}
  ${part.length?`<div class="atlas-field"><b>海岸</b>${part.map(o=>`<a href="${o.url}">${o.name}</a>`).join('　')}</div>`:''}
  ${stations.length?`<div class="atlas-field"><b>鐵道</b><a href="${RAIL_INFO}">${stations.join('、')}</a></div>`:''}
  ${service?`<div class="atlas-field"><b>遊戲服務據點</b><span>${VENUES[service]}</span><p>區域遊戲入口，非即時洽公資料。</p></div>`:''}
  ${id==='T22'?`<div class="atlas-field atlas-dock"><b>渡輪限定</b><p>東港碼頭 ⇄ 白沙觀光港。不設道路、橋樑、鐵軌或瞬間傳送。</p><a href="${FERRY_INFO}">官方乘船資訊</a><button type="button" class="atlas-primary" data-county-action="ferry">前往碼頭／搭船往返</button></div>`:''}
  ${id!=='T22'&&scene?`<button type="button" class="atlas-primary" data-county-action="scene">${id==='T29'?'前往大武山遊戲場景':'查看現有 3D 景點'}</button>`:''}
  ${service?`<button type="button" class="atlas-secondary" data-county-action="hall">查看區域場館與遊戲</button>`:''}`;
 }
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const map=find('.atlas-map');
 if(motion.matches)map.pauseAnimations?.();
 motion.addEventListener?.('change',()=>motion.matches?map.pauseAnimations?.():map.unpauseAnimations?.());
 function gameScroll(id){document.getElementById(id)?.scrollIntoView({block:'start',behavior:motion.matches?'instant':'smooth'});}
 function selectScene(id){
  const el=document.querySelector('#regionSelect');
  if(el&&Array.from(el.options).some(o=>o.value===id)){el.value=id;el.dispatchEvent(new Event('change',{bubbles:true}));}
 }
 find('#county-town').addEventListener('change',e=>show(e.target.value));
 root.addEventListener('click',e=>{
  const town=e.target.closest('[data-town]');if(town){show(town.dataset.town);if(matchMedia('(max-width:740px)').matches)gameScroll('county-town');return;}
  const toggle=e.target.closest('[data-layer]');
  if(toggle){const enabled=toggle.getAttribute('aria-pressed')!=='true';
   toggle.setAttribute('aria-pressed',String(enabled));
   root.querySelectorAll('[data-visible-layer="'+toggle.dataset.layer+'"]').forEach(n=>n.style.display=enabled?'':'none');return;
  }
  const action=e.target.closest('[data-county-action]')?.dataset.countyAction;
  if(action==='ferry'){
   const guide=document.getElementById('happiness-ferry-guide');
   gameScroll('scene');
   const flat=document.querySelector('#view-2d')?.textContent.includes('回到 3D');
   if(guide&&!flat){guide.click();return;}
   // The flat map is informational: only the 3D ferry can move the character.
   document.querySelector('#map-status').textContent=flat?'平面模式僅顯示航線。從「遊戲選項」切回 3D 後，再使用搭船功能。':'小琉球只能從東港搭船。請等 3D 地圖載入後再使用搭船功能。';
  }else if(action==='hall'){
   selectScene(GUIDE[selected][3]);gameScroll('panel');
  }else if(action==='scene'){
   selectScene(GUIDE[selected][2]);gameScroll('scene');
   if(selected==='T29'){const b=document.getElementById('dawu-guide');if(b&&!b.hidden)b.click();}
  }
 });
 show('T01');
}
