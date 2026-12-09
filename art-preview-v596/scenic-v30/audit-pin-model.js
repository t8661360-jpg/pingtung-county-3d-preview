// Pure QA view helpers: no survey geometry, no automatic pass.
export const PIN_COLORS=Object.freeze({pending:'#f59e0b',pass:'#22c55e',fail:'#f87171',blocked:'#a78bfa',active:'#38bdf8'});
export function pinStyle(pin,state={}){
 const status=['pending','pass','fail','blocked'].includes(state.review?.[pin.id]?.status)?state.review[pin.id].status:'pending';
 const active=pin.id===state.activePinId,dimmed=Boolean(state.category&&state.category!=='ALL'&&state.category!==pin.category);
 return {status,active,dimmed,color:PIN_COLORS[active?'active':status]};
}
// Pin height comes from the same displayed terrain datum as the map.
export function pinBase(point,{groundY,isWater,waterY,displayHeight}){
 if(!Array.isArray(point)||point.length!==2||!point.every(Number.isFinite))return null;
 const wet=isWater(...point);const y=wet?waterY:groundY(...point);
 return Number.isFinite(y)?{x:point[0],y:displayHeight(y),z:point[1],wet}:null;
}
export function declutterLabels(candidates,width,height){
 const overlaps=(a,b)=>a.left<b.right+3&&a.right+3>b.left&&a.top<b.bottom+3&&a.bottom+3>b.top;
 const sorted=[...candidates].filter(p=>!p.dimmed&&[p.left,p.right,p.top,p.bottom,p.depth].every(Number.isFinite)&&p.depth>=-1&&p.depth<=1&&p.right>=0&&p.left<=width&&p.bottom>=0&&p.top<=height).sort((a,b)=>Number(b.active)-Number(a.active)||a.depth-b.depth||a.id.localeCompare(b.id));
 const accepted=[];for(const p of sorted)if(p.active||!accepted.some(q=>overlaps(p,q)))accepted.push(p);
 return accepted.map(p=>p.id);
}
