// Shared render-only sun rig. Artistic moods are not live weather or astronomy.
export function countyLightRig(focus,height,mood,overview=false){
 if(!Array.isArray(focus)||focus.length!==2||!focus.every(Number.isFinite)||!Number.isFinite(height)||
 !Array.isArray(mood?.sunOffset)||mood.sunOffset.length!==3||!mood.sunOffset.every(Number.isFinite)||
 mood.sunOffset[1]<=0||!Number.isFinite(mood.fogScale)||mood.fogScale<=0)return null;
 const length=Math.hypot(...mood.sunOffset);
 if(!Number.isFinite(length)||length<=1e-8)return null;
 const target=[focus[0],overview?0:height,focus[1]],position=target.map((x,i)=>x+mood.sunOffset[i]);
 const direction=mood.sunOffset.map(x=>x/length),fogTarget=(overview?.00032:.00085)*mood.fogScale;
 if(!position.every(Number.isFinite)||!Number.isFinite(fogTarget))return null;
 return {target,position,direction,fogTarget,mode:overview?'overview':'local',artistic:true};
}
export function sunHazeLobe(view,direction){
 if(![view,direction].every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite)))return 0;
 const a=Math.hypot(...view),b=Math.hypot(...direction);
 if(!Number.isFinite(a)||!Number.isFinite(b)||a<=1e-8||b<=1e-8)return 0;
 const cosine=view.reduce((n,x,i)=>n+x/a*direction[i]/b,0);
 return Math.max(0,Math.min(1,cosine))**4;
}
