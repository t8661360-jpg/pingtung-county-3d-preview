import * as T from 'three';
const ROUTE_SOURCE='https://www.thb.gov.tw/News.aspx?PageSize=200&n=107&page=1&sms=13789';
// Endpoints from existing source components, intermediate anchors approximate
// user-supplied place references. Not NLSC centerlines, pavement or navigation.
export function countyCorridorAnchors(references){
 const nearestEnd=(points,at)=>[points[0],points.at(-1)].sort((a,b)=>Math.hypot(a[0]-at[0],a[1]-at[1])-Math.hypot(b[0]-at[0],b[1]-at[1]))[0];
 const west=references.find(r=>r.component===2),east=references.find(r=>r.component===3);
 if(!west?.points?.length||!east?.points?.length)return [];
 const port=nearestEnd(west.points,[120.8425,21.9865]),gang=nearestEnd(east.points,[120.8855,22.1365]);
 const junction=[120.8345,22.0085];
 return [{code:'200',points:[[120.7438,22.0042],junction,[120.8385,22.0212],[120.8645,22.0825],gang]},{code:'200甲',points:[junction,port]}];
}
export function mountCountyCorridors({scene,host,geo,heightAt,landAt,displayHeight,references}){
 const group=new T.Group();group.name='縣道200與200甲｜聯絡走廊示意（不供導航）';group.visible=false;scene.add(group);
 const stats=[];
 for(const route of countyCorridorAnchors(references)){
  const material=new T.LineDashedMaterial({color:route.code==='200'?0x56884d:0x9ba55a,dashSize:1.15,gapSize:.65,transparent:true,opacity:.85,depthTest:false,depthWrite:false});
  let run=[],sections=0,vertices=0;
  const flush=()=>{if(run.length>1){const line=new T.Line(new T.BufferGeometry().setFromPoints(run),material);line.name='縣道'+route.code+'示意';line.computeLineDistances();line.renderOrder=104;group.add(line);sections++;vertices+=run.length;}run=[];};
  for(let i=1;i<route.points.length;i++){const a=geo(...route.points[i-1]),b=geo(...route.points[i]);const count=Math.max(1,Math.ceil(Math.hypot(b[0]-a[0],b[1]-a[1])/.35));for(let j=i===1?0:1;j<=count;j++){const t=j/count,x=T.MathUtils.lerp(a[0],b[0],t),z=T.MathUtils.lerp(a[1],b[1],t),y=heightAt(x,z);if(landAt(x,z)!=='main'||!Number.isFinite(y)){flush();continue;}run.push(new T.Vector3(x,displayHeight(y)+.20,z));}}
  flush();if(!sections)material.dispose();stats.push({code:route.code,sections,vertices,status:'schematic-only'});
 }
 host.dataset.countyCorridors=JSON.stringify({source:ROUTE_SOURCE,status:'approximate-not-drivable',routes:stats});
 return group;
}
const MOODS={
 sunny:{name:'晴空',sky:'#c0dcd7',sun:'#ffe3bc',fill:'#e6f4ff',ground:'#8b9d78',sunPower:3.15,fillPower:1.85,exposure:1.06,sunOffset:[-9,18,10],fogScale:1},
 sunset:{name:'夕陽',sky:'#edbc93',sun:'#ffc080',fill:'#c4c6e8',ground:'#a28b75',sunPower:2.7,fillPower:1.28,exposure:.98,sunOffset:[-20,9,9],fogScale:1.08},
 mist:{name:'晨嵐',sky:'#c5d7df',sun:'#f1ddc6',fill:'#d5e7fa',ground:'#8caba0',sunPower:1.85,fillPower:1.58,exposure:1.02,sunOffset:[10,13,-15],fogScale:2.4}
};
const GROUPS=[
 ['townships','行政聚落（33鄉鎮）',[],true],
 ['coast','海岸與河口',['fangliao-harbor-view','gaoping-junction-view','gaoping-mouth-view','donggang-market-view','dapeng-lagoon-view','donggang-estuary-view','mapped-ponds-view','baisha-coast-view','southwest-shore-view','jialeshui-shore-view','gangkou-river-view','gangkou-bend-view','neishi-mouth-view','nanwan-main-view','nanwan-swash-view','linbian-river-view','qingzhou-swash-view']],
 ['transport','鐵道與交通',['south-corridor-view','gaoping-bridges-view','fenggang-road-view','fangshan-rail-view','pingtung-rail-view','chaozhou-rail-view','zhutian-heritage-view','fangliao-overpass-view','fangliao-station-view','linbian-rail-view','donggang-mid-river-view']],
 ['nature','山林與離島',['inner-lion-foothills-view','linbian-upper-view','hengchun-dsm-view','dawu-ridge-view','art-field-view','art-forest-view','offshore-admin-view']],
];
const COPY={
 'eluanbi':'鵝鑾鼻燈塔位於恆春半島南端，為南國海岸的代表性地標。',
 'dajian-deck':'大尖山是墾丁醒目的山形地標；本觀景平台為遊戲設計，非實際設施或登山路線。',
 'county-park':'屏東縣民公園以舊工業場域轉型為公共休憩空間。',
 'donglong':'東港東隆宮以溫王信仰及迎王文化聞名。',
 'vase-rock':'花瓶岩是小琉球具代表性的珊瑚礁地形景觀。',
 'nmmba':'國立海洋生物博物館位於車城，展示海洋生態與研究成果。',
 'south-gate':'恆春古城南門是保存古城城牆與城門文化的地標。',
 'fuan':'車城福安宮是地方重要的福德信仰中心。'
};
function element(tag,text){const n=document.createElement(tag);if(text)n.textContent=text;return n;}
function group(panel,id,label,open=false){const d=element('details');d.className='v547-group';d.dataset.travelGroup=id;d.open=open;const body=element('div');body.className='v547-group-body';d.append(element('summary',label),body);panel.append(d);return body;}
function organizeTools(panel){
 const byId=id=>document.getElementById(id);
 const descriptions=[...panel.children].filter(e=>e.tagName==='SMALL'&&!e.classList.contains('v547-corridor-note'));
 for(const [id,label,ids,open] of GROUPS){const body=group(panel,id,label,open);if(id==='townships'){for(const node of [panel.querySelector('label[for=town]'),byId('town'),descriptions[0],...panel.querySelectorAll('button[id^="region-T"]')])if(node)body.append(node);}
 for(const bid of ids){const b=byId(bid);if(!b)continue;const old=b.textContent.trim();b.title=b.title||old;
 // Offshore warnings and unbuilt statuses must remain visible, not just hover.
 if(bid!=='offshore-admin-view')b.textContent=old.replace(/^查看|^近看/g,'').replace(/（定位）|（岸線近似）/g,'');body.append(b);}
 if(id==='coast'&&descriptions[1])body.append(descriptions[1]);
 if(id==='transport'&&descriptions[2])body.append(descriptions[2]);}
 const nav=panel.querySelector('.audit-views'),dev=group(panel,'review','資料來源與進階校對');if(nav)dev.append(nav);
}
export function mountTravelPolish({host,passport,ambientAudio,scene,renderer,sun,skyFill,qaRoot,corridors,getLocation}){
 const panel=host.querySelector('#play-tools .tool-panel'),qa=document.getElementById('v547-qa-toggle'),route=document.getElementById('v547-corridor-toggle');
 organizeTools(panel);
 qaRoot.classList.add('qa-dormant');qa.addEventListener('change',()=>{qaRoot.classList.toggle('qa-dormant',!qa.checked);if(!qa.checked){const pins=qaRoot.querySelector('[data-pins]');if(pins.checked){pins.checked=false;pins.dispatchEvent(new Event('change'));}qaRoot.classList.add('qa-collapsed');const b=qaRoot.querySelector('[data-toggle]');b.textContent='展開驗收';b.setAttribute('aria-expanded','false');}});qa.disabled=!(Number(host.dataset.qaPins)>0);
 route.checked=false;route.disabled=true;route.addEventListener('change',()=>{corridors.visible=Boolean(qa.checked&&route.checked);host.dataset.countyCorridorsVisible=String(corridors.visible);});host.dataset.countyCorridorsVisible='false';
 const controls=passport.row;controls.classList.add('v547-travel-controls');
 const mood=element('select');mood.id='v547-lighting';mood.setAttribute('aria-label','光影氛圍');for(const [id,style] of Object.entries(MOODS)){const o=element('option',style.name);o.value=id;mood.append(o);}controls.prepend(mood);
 let current=MOODS.sunny;
 const applyMood=id=>{current=MOODS[id]??MOODS.sunny;scene.background.set(current.sky);scene.fog.color.set(current.sky);sun.color.set(current.sun);sun.intensity=current.sunPower;skyFill.color.set(current.fill);skyFill.groundColor.set(current.ground);skyFill.intensity=current.fillPower;renderer.toneMappingExposure=current.exposure;sun.position.set(...current.sunOffset);host.dataset.lightingMood=id;};mood.onchange=()=>applyMood(mood.value);applyMood('sunny');
 const button=element('button','景點解說');button.type='button';button.id='v547-guide-open';controls.prepend(button);
 const dialog=element('dialog');dialog.id='v547-landmark-guide';dialog.className='pt-passport-dialog v547-guide';dialog.setAttribute('aria-label','景點語音導覽解說卡');
 const header=element('header'),title=element('h2'),close=element('button','關閉');close.type='button';header.append(title,close);const status=element('p');status.id='v547-guide-status';status.setAttribute('role','status');const desc=element('p'),source=element('a','景點資料來源');source.target='_blank';source.rel='noopener noreferrer';
 const tools=element('div');tools.className='v547-guide-actions';const speak=element('button','朗讀解說'),stop=element('button','停止朗讀'),rate=element('select');speak.id='v547-guide-speak';stop.id='v547-guide-stop';speak.type=stop.type='button';rate.id='v547-guide-rate';rate.setAttribute('aria-label','語音速度');for(const n of [.8,1,1.2]){const o=element('option',n+' 倍速');o.value=String(n);rate.append(o);}rate.value='1';tools.append(speak,stop,rate);dialog.append(header,desc,source,tools,status);document.body.append(dialog);
 let utterance=null,speaking=false,revision=0,reading='';
 const synth=globalThis.speechSynthesis,supported=Boolean(synth&&globalThis.SpeechSynthesisUtterance);
 function setSpeaking(flag,message){speaking=flag;host.dataset.guideSpeaking=String(flag);ambientAudio.setDucking(flag);speak.disabled=!supported||flag;stop.disabled=!flag;if(message)status.textContent=message;}
 function stopGuide(){if(!utterance&&!speaking)return;revision++;utterance=null;synth?.cancel();setSpeaking(false,'已停止朗讀。');}
 button.onclick=()=>{const loc=getLocation();const name=String(loc.name||'屏東幸福島');title.textContent=name;const text=loc.description||COPY[loc.id]||(loc.id?.startsWith('gateway-')?'迎賓牌坊為遊戲設計，非現地已查證建築。':'此處為景點或行政聚落縮景。');desc.textContent=(loc.preview?'目前為鏡頭預覽，角色尚未抵達。 ':'')+text+(loc.placed===false?' 此地標仍為參考點，未開放打卡。':'');reading=name+'。'+desc.textContent;const url=typeof loc.source==='string'&&loc.source.startsWith('https://')?loc.source:null;source.hidden=!url;if(url)source.href=url;else source.removeAttribute('href');if(!dialog.open)dialog.showModal();setSpeaking(false,supported?'按下朗讀即可聆聽；環境音會自動降低。':'此瀏覽器不支援語音朗讀，仍可閱讀文字。');};
 speak.onclick=()=>{if(!supported||speaking)return;const token=++revision,u=new SpeechSynthesisUtterance(reading);utterance=u;u.lang='zh-TW';u.rate=Number(rate.value);const voice=synth.getVoices().find(v=>v.lang.toLowerCase()==='zh-tw');if(voice)u.voice=voice;const finish=msg=>{if(token!==revision)return;utterance=null;setSpeaking(false,msg);};u.onstart=()=>{if(token===revision)setSpeaking(true,'正在朗讀，環境音已降低。');};u.onend=()=>finish('朗讀完成。');u.onerror=()=>finish('語音未能播放，請確認裝置語音服務或改閱讀文字。');try{setSpeaking(true,'準備語音朗讀…');synth.speak(u);}catch{finish('語音無法啟動。');}};
 stop.onclick=stopGuide;close.onclick=()=>dialog.close();dialog.addEventListener('close',stopGuide);document.addEventListener('visibilitychange',()=>{if(document.hidden)stopGuide();});addEventListener('pagehide',stopGuide);setSpeaking(false);
 return {get mood(){return current;},isSpeaking:()=>speaking,stopGuide};
}
