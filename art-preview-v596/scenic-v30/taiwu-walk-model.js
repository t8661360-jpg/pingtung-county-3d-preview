// Stylized mainland trail detail. Distances below are game units, not geodata.
export const TAIWU_TRAIL_SOURCE='https://recreation.forest.gov.tw/Trail/RT?tr_id=119&typ=0';
export const TAIWU_MARKER=Object.freeze([120.7145,22.6245]); // Published old trailhead, lon / lat.
export const TAIWU_STOPS=Object.freeze([
 Object.freeze({distance:0,label:'北大武山舊登山口',note:'從泰武的舊登山口展開縮景步行。'}),
 Object.freeze({distance:15,label:'林間坡道',note:'沿樹林中的遊戲步道緩步往高處。'}),
 Object.freeze({distance:31,label:'喜多麗斷崖展望點',note:'參照官方所列步道展望點。這裡是遊戲縮景，不是真實步程。'})
]);
export const TAIWU_WALK_END=31;
const P=Object.freeze([[0,.05,0],[1.8,.23,-4],[.9,.55,-8],[-2.2,.88,-12],[-3.3,1.27,-16],[-2,1.72,-20],[1.6,2.07,-24],[3.1,2.6,-28],[3.05,2.85,-31]].map(Object.freeze));
const clip=(n,a,b)=>Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;
function cubic(a,b,c,d,t){return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*(b-c)+d-a)));}
export function sampleTaiwuWalk(distance){
 const at=clip(distance,0,TAIWU_WALK_END);
 const i=Math.min(P.length-2,Math.floor(at/4)),a=P[Math.max(0,i-1)],b=P[i],c=P[i+1],d=P[Math.min(i+2,P.length-1)];
 const t=clip((at-i*4)/(i===P.length-2?3:4),0,1);
 return {at,x:cubic(a[0],b[0],c[0],d[0],t),y:cubic(a[1],b[1],c[1],d[1],t),z:-at};
}
export function advanceTaiwuWalk(distance,direction,delta,{mobility='walking'}={}){
 const at=clip(distance,0,TAIWU_WALK_END);
 if(mobility!=='walking'&&mobility!=='accessible-preview')return at;
 const step=Math.sign(Number(direction)||0)*clip(delta,0,.25)*(mobility==='walking'?2.4:1.8);
 return clip(at+step,0,TAIWU_WALK_END);
}
export function taiwuStopAt(distance){
 const at=clip(distance,0,TAIWU_WALK_END);
 return [...TAIWU_STOPS].reverse().find(x=>at>=x.distance)||TAIWU_STOPS[0];
}
export function clearTaiwuTrail(x,z,radius=0){
 if(![x,z,radius].every(Number.isFinite)||radius<0)return false;
 const at=clip(-z,0,TAIWU_WALK_END);
 for(const d of [-radius,0,radius]){
  const pt=sampleTaiwuWalk(at+d);
  if(Math.hypot(x-pt.x,z-pt.z)<1.15+radius)return false;
 }
 return true;
}
