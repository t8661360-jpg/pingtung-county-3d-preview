// Manual QA is separate from automated CI. No item auto-passes.
export function normalizeReview(pins,raw){
 const out={};for(const p of pins){const x=raw?.[p.id];if(x&&['pending','pass','fail','blocked'].includes(x.status))out[p.id]={status:x.status,note:typeof x.note==='string'?x.note.slice(0,2000):'',at:typeof x.at==='string'?x.at:null};}return out;
}
export function makeAuditReport(pins,review,build,now=new Date().toISOString()){
 const clean=normalizeReview(pins,review),results=pins.map(p=>({...p,...(clean[p.id]??{status:'pending',note:'',at:null})}));
 const summary={total:results.length,core:results.filter(p=>p.core).length,pass:0,fail:0,blocked:0,pending:0};
 for(const p of results)summary[p.status]++;
 return {version:'V5.40-QA',build,exportedAt:now,scope:'manual-model-review-not-survey',summary,results};
}
export function mountAuditPanel(root,{pins,focus,teleport,canTeleport,build,storage,onStateChange=()=>{},onVisibilityChange=()=>{}}){
 if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
 const q=s=>root.querySelector(s),key='pingtung-manual-qa:'+build;
 let state={};try{state=normalizeReview(pins,JSON.parse(storage.getItem(key)||'{}'));}catch{}
 let cat='ALL',active=null;
 const save=()=>{try{storage.setItem(key,JSON.stringify(state));q('[data-storage]').textContent='本機紀錄已儲存';}catch{q('[data-storage]').textContent='本機儲存不可用；請匯出 JSON。';}};
 const el=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
 const filtered=()=>pins.filter(p=>cat==='ALL'||p.category===cat);
 const list=q('[data-list]'),detail=q('[data-detail]'),status=q('[data-status]'),note=q('[data-note]'),go=q('[data-teleport]');
 const emit=()=>onStateChange({review:state,activePinId:active?.id??null,category:cat});
 function progress(){
  const s=makeAuditReport(pins,state,build).summary;
  q('[data-progress]').textContent=s.pass+' / '+s.total+' 人工通過 · '+s.fail+' 未通過 · '+s.blocked+' 待圖資';
  q('progress').max=s.total;q('progress').value=s.pass;
  for(const b of list.querySelectorAll('button[data-pin]')){const id=b.dataset.pin,mark=state[id]?.status||'pending';b.dataset.state=mark;b.querySelector('small').textContent=({pending:'未驗收',pass:'人工通過',fail:'未通過',blocked:'待圖資'})[mark];b.setAttribute('aria-current',String(id===active?.id));}
  emit();
 }
 function render(){
  list.replaceChildren();for(const p of filtered()){
   const b=el('button',null,'qa-pin');b.type='button';b.dataset.pin=p.id;b.append(el('span',p.id+' · '+p.title),el('small','未驗收'));b.onclick=()=>select(p);list.append(b);
  }progress();
 }
 function select(p){
  if(focus(p)===false){q('[data-storage]').textContent='目前無法切換景點（航行、騎乘或場館內）。';return false;}
  active=p;detail.replaceChildren(el('strong',p.id+' '+p.title),el('div',p.lat.toFixed(5)+', '+p.lng.toFixed(5)+'｜'+(p.coordinateStatus==='existing-admin-reference'?'既有行政參照':'候選座標，非實測')),el('p',p.action));
  status.disabled=note.disabled=false;status.value=state[p.id]?.status||'pending';note.value=state[p.id]?.note||'';go.disabled=!p.allowTeleport;progress();list.querySelector('[data-pin="'+p.id+'"]')?.scrollIntoView({block:'nearest'});
 }
 function change(){if(!active)return;state[active.id]={status:status.value,note:note.value.slice(0,2000),at:new Date().toISOString()};save();progress();}
 status.onchange=change;note.oninput=change;
 const filter=q('[data-filter]');for(const c of ['ALL',...new Set(pins.map(p=>p.category))]){const o=el('option',c==='ALL'?'全部類別':c);o.value=c;filter.append(o);}
 filter.onchange=()=>{cat=filter.value;active=null;detail.textContent='請選擇檢查點';status.disabled=note.disabled=go.disabled=true;render();};
 function step(d){const arr=filtered();if(!arr.length)return;const i=arr.findIndex(p=>p.id===active?.id);select(arr[i<0?(d<0?arr.length-1:0):(i+d+arr.length)%arr.length]);}
 q('[data-prev]').onclick=()=>step(-1);q('[data-next]').onclick=()=>step(1);
 go.onclick=()=>{if(active?.allowTeleport&&canTeleport()){if(focus(active)!==false)teleport();}else q('[data-storage]').textContent='目前無法傳送（離岸、航行、騎乘或場館內）。';};
 q('[data-export]').onclick=()=>{const report=makeAuditReport(pins,state,build),url=URL.createObjectURL(new Blob([JSON.stringify(report,null,2)],{type:'application/json'}));const a=el('a');a.href=url;a.download='pingtung-'+build+'-qa-'+report.exportedAt.slice(0,10)+'.json';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);};
 q('[data-reset]').onclick=()=>{if(!confirm('清除本版本的人工驗收狀態與備註？'))return;state={};save();if(active){status.value='pending';note.value='';}progress();};
 q('[data-toggle]').onclick=()=>{root.classList.toggle('qa-collapsed');q('[data-toggle]').setAttribute('aria-expanded',String(!root.classList.contains('qa-collapsed')));q('[data-toggle]').textContent=root.classList.contains('qa-collapsed')?'展開驗收':'收合驗收';};
 const show=q('[data-pins]');show.checked=false;show.onchange=()=>onVisibilityChange(show.checked);
 root.hidden=false;render();
 return {getReport:()=>makeAuditReport(pins,state,build),selectPin(id){const p=pins.find(p=>p.id===id);if(!p)return;if(cat!=='ALL'&&p.category!==cat){cat='ALL';filter.value=cat;render();}select(p);}};
}
