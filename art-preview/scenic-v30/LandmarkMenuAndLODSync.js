// Canonical IDs shared by models, menus, LOD sprites and the existing navigator.
// Legacy IDs are aliases only; never remove a landmark unless a real replacement exists.
export const MAJOR_IDS=Object.freeze(['eluanbi','fuan','donglong','county-park','south-gate','vase-rock','nmmba','dajian-deck']);
export const LEGACY_ALIASES=Object.freeze({'LM-22':'eluanbi','LM-15':'fuan','LM-11':'donglong','LM-04':'county-park','LM-19':'south-gate','LM-14':'vase-rock','LM-17':'nmmba','LM-20':'dajian-peak'});
export const ID_ALIASES=Object.freeze({...LEGACY_ALIASES,'lm3d-eluanbi-lighthouse':'eluanbi','lm3d-checheng-fuan-temple':'fuan','lm3d-donglong-temple-arch':'donglong','lm3d-pingtung-county-park':'county-park','lm3d-hengchun-south-gate':'south-gate','lm3d-liuqiu-vase-rock':'vase-rock','lm3d-nmmba-museum':'nmmba','lm3d-dajianshan-deck':'dajian-deck'});
export const canonicalId=id=>ID_ALIASES[id]??id;
export function unifyLandmarks(base=[],bridges=[],models=[]){
 const map=new Map();
 for(const e of [...base,...bridges,...models]){
  if(!e?.id)continue;
  const id=canonicalId(e.id),old=map.get(id);
  // Prefer a mounted model; keep a useful existing reference when its replacement failed.
  if(old?.placed&&!e.placed)continue;
  if(old&&!e.placed&&old.id===id&&e.id!==id)continue;
  map.set(id,{...old,...e,id});
 }
 return [...map.values()];
}
export function menuGroups(entries){
 const byId=new Map(entries.map(e=>[e.id,e]));
 return [
  {id:'major-3d-landmarks',label:'屏東 3D 地標（遊戲縮景）',entries:MAJOR_IDS.map(id=>byId.get(id)).filter(Boolean)},
  {id:'welcome-gateways',label:'四座迎賓牌坊（遊戲原創）',entries:entries.filter(e=>e.id.startsWith('gateway-'))},
  {id:'reference-landmarks',label:'獨立地景與參考點',entries:entries.filter(e=>!MAJOR_IDS.includes(e.id)&&!e.id.startsWith('gateway-'))}
 ];
}
export function populateLandmarkMenu(select,entries,onFocus,townName=id=>id){
 if(!select)return null;
 const before=select.value,ids=new Set(entries.map(e=>e.id));
 for(const node of select.querySelectorAll('optgroup[data-landmark-group]'))node.remove();
 for(const group of menuGroups(entries)){
  if(!group.entries.length)continue;
  const optgroup=document.createElement('optgroup');optgroup.dataset.landmarkGroup=group.id;optgroup.label=group.label;
  for(const e of group.entries){
   const opt=document.createElement('option');opt.value=e.id;opt.textContent=e.name+'（'+townName(e.town)+'）'+(e.placed?'':'｜參考點');optgroup.append(opt);
  }
  select.append(optgroup);
 }
 select.value=ids.has(before)?before:'';
 // This select is dedicated to landmarks; replacing its handler is idempotent.
 select.onchange=()=>{const entry=entries.find(e=>e.id===select.value);if(entry)onFocus(entry);};
 return select;
}
// Render-space bounds include actual transformed model vertices; use a scale-adjusted
// gap rather than importing incompatible V5.40 dimensions from a different world.
export function labelGeometry(bounds){
 const [minX,minY,minZ]=bounds.min,[maxX,maxY,maxZ]=bounds.max;
 if(![...bounds.min,...bounds.max].every(Number.isFinite)||maxX<minX||maxY<minY||maxZ<minZ)return null;
 const modelHeight=maxY-minY,gap=Math.max(.18,Math.min(.42,modelHeight*.16));
 const width=Math.max(2.05,Math.min(3.5,Math.max(maxX-minX,maxZ-minZ)*1.16));
 const height=width*100/512;
 // The billboard can tilt: reserve its entire half diagonal, not just half height.
 const halfDiagonal=Math.hypot(width,height)/2;
 return {x:(minX+maxX)/2,z:(minZ+maxZ)/2,top:maxY,gap,width,height,y:maxY+gap+halfDiagonal,lowerBound:maxY+gap};
}
export function fitLandmarkFront(bounds,{fov=40,aspect=1,yaw=0,zoom=1}={}){
 const center=bounds.min.map((v,i)=>(v+bounds.max[i])/2);
 const radius=Math.max(.5,Math.hypot(...bounds.max.map((v,i)=>(v-bounds.min[i])/2)));
 const v=fov*Math.PI/360,h=Math.atan(Math.tan(v)*Math.max(.1,aspect));
 const distance=radius/Math.sin(Math.min(v,h))*1.16*Math.max(.6,zoom);
 const pitch=.20,flat=distance*Math.cos(pitch);
 return {center,x:Math.sin(yaw)*flat,z:Math.cos(yaw)*flat,height:Math.sin(pitch)*distance,distance};
}
export const intersectsRect=(a,b,pad=5)=>a.left<b.right+pad&&a.right+pad>b.left&&a.top<b.bottom+pad&&a.bottom+pad>b.top;
