// Game memorabilia: no government certification or real-world visit claims.
export const STAMPS=[
 ['eluanbi','鵝鑾鼻燈塔','東亞之光','燈塔'],
 ['dajian-deck','大尖山觀景平台','大尖石山','山峰'],
 ['county-park','屏東縣民公園','工業再生','煙囪'],
 ['donglong','東港東隆宮黃金牌樓','黃金牌樓','牌樓'],
 ['vase-rock','小琉球花瓶岩','珊瑚奇景','礁岩'],
 ['nmmba','國立海洋生物博物館','海洋世界','鯨魚'],
 ['south-gate','恆春古城南門','明都古城','古門'],
 ['fuan','車城福安宮','福德信仰','廟宇'],
 ['gateway-ligang','里港迎賓牌坊','屏北門戶','橋梁'],
 ['gateway-gaoping-cable','斜張橋東側迎賓牌坊','南國斜張','斜張橋'],
 ['gateway-gaoping-highway','高屏大橋迎賓牌坊','阿猴門戶','橋梁'],
 ['gateway-shuangyuan','雙園大橋迎賓牌坊','濱海門戶','河海']
].map(([id,name,motto,art])=>({id,name,motto,art}));
export const DEFAULT_NAME='屏東幸福島旅人';
export function normalizeName(v){return Array.from(String(v??'').replace(/[\u0000-\u001f\u007f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,16).join('')||DEFAULT_NAME;}
export function taipeiDate(v){const d=new Date(v);if(!Number.isFinite(d.getTime()))return '';const parts=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Taipei',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(d);const p=Object.fromEntries(parts.map(q=>[q.type,q.value]));return p.year+'.'+p.month+'.'+p.day;}
export const rank=n=>n>=12?'屏東幸福島全制霸':n>=8?'南國深度探險家':n>=4?'屏境漫遊旅人':n>=1?'屏東尋訪新鮮人':'初訪旅人';
export function validRecords(raw){let r;try{r=JSON.parse(raw??'{}');}catch{return {};}if(!r||Array.isArray(r)||typeof r!=='object')return {};return Object.fromEntries(STAMPS.filter(s=>typeof r[s.id]?.collectedAt==='string'&&taipeiDate(r[s.id].collectedAt)).map(s=>[s.id,{collectedAt:r[s.id].collectedAt}]));}
export function coverCrop(sw,sh,dw,dh){if(![sw,sh,dw,dh].every(n=>Number.isFinite(n)&&n>0))return null;const f=Math.min(sw/dw,sh/dh),w=dw*f,h=dh*f;return [(sw-w)/2,(sh-h)/2,w,h];}
export function nearestSpot(entries,p,town,records,radius=2.8){if(!town||!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return null;return entries.filter(e=>e.placed&&e.town===town&&STAMPS.some(s=>s.id===e.id)&&!records[e.id]&&Math.hypot(p[0]-e.point[0],p[1]-e.point[1])<=radius).sort((a,b)=>Math.hypot(p[0]-a.point[0],p[1]-a.point[1])-Math.hypot(p[0]-b.point[0],p[1]-b.point[1]))[0]??null;}
export function selfieDirection(p,anchor,side=1){let dx=p[0]-anchor[0],dz=p[1]-anchor[1],n=Math.hypot(dx,dz);if(n<.05){dx=0;dz=1;n=1;}const a=side*26*Math.PI/180,c=Math.cos(a),s=Math.sin(a);return [(dx*c+dz*s)/n,(-dx*s+dz*c)/n];}
