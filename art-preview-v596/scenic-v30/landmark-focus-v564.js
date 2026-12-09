// A source point is not a surveyed gate outline. Preserve x/z and fit only the illustrative model.
export function planGateAtAnchor(anchor,{heightAt,landAt,townAt,clear,skirt}){
 if(!Array.isArray(anchor)||anchor.length!==2||!anchor.every(Number.isFinite)||landAt(...anchor)!=='main'||townAt(...anchor)!=='T03')return {placed:false,reason:'source-anchor-not-dry-donggang'};
 // Width 3.6, depth 2.42 is the old illustrative plinth. Keep the
 // existing decorative geometry at the recorded anchor, not a real footprint.
 for(const scale of [.4,.32,.25,.20,.16]){
  const hw=1.80*scale,hd=1.21*scale,radius=Math.hypot(hw,hd)+.012;
  if(!clear(...anchor,radius))continue;
  const ring=[[-hw,-hd],[hw,-hd],[hw,hd],[-hw,hd]].map(([x,z])=>[anchor[0]+x,anchor[1]+z]);
  const n=6,heights=[];
  let safe=true;
  for(let i=0;i<=n;i++)for(let j=0;j<=n;j++){
   const p=[anchor[0]+hw*(2*i/n-1),anchor[1]+hd*(2*j/n-1)],y=heightAt(...p);
   if(landAt(...p)!=='main'||townAt(...p)!=='T03'||!Number.isFinite(y)){safe=false;continue;}heights.push(y);
  }
  if(!safe||!heights.length||Math.max(...heights)-Math.min(...heights)>.10)continue;
  const y=Math.max(...heights),initial=skirt(ring,y,heightAt,.025);
  if(!initial||!Number.isFinite(initial.maxIntrusion)||initial.maxIntrusion>.04)continue;
  const top=y+initial.maxIntrusion,foundation=skirt(ring,top,heightAt,.025);
  if(!foundation||foundation.maxIntrusion>1e-6||foundation.maxGap>.14)continue;
  return {placed:true,anchor:[...anchor],point:[...anchor],scale,radius,y:top,ring,foundation,offset:0,mode:'fixed-point-illustrative-gateway'};
 }
 return {placed:false,reason:'source-anchor-footprint-or-support-conflict'};
}
export function ecologyFocusAllowed(id,placed,overview,hidden){return typeof id==='string'&&id.startsWith('eco-')&&placed===true&&!overview&&!hidden;}
