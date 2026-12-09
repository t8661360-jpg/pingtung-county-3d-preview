// Model coordinates, not engineering elevations. No new source coordinates.
export function fixedSitePolicy(spec){return ['county-park','nmmba','south-gate','fuan'].includes(spec.id);}
export function anchoredMiniature(spec,{geo,townAt,landAt,heightAt,clear}){
 const anchor=geo(...spec.at);
 if(!Array.isArray(anchor)||anchor.length!==2||!anchor.every(Number.isFinite)||landAt(...anchor)!=='main'||townAt(...anchor)!==spec.town)return null;
 const y=heightAt(...anchor);if(!Number.isFinite(y))return null;
 for(const scale of [1,.8,.65,.5,.4,.32]){
  const radius=spec.radius*scale;if(!(radius>0)||!clear(...anchor,radius))continue;
  const probes=[anchor,...Array.from({length:16},(_,j)=>[anchor[0]+radius*Math.cos(j*Math.PI/8),anchor[1]+radius*Math.sin(j*Math.PI/8)])];
  if(probes.every(q=>{const h=heightAt(...q);return townAt(...q)===spec.town&&landAt(...q)==='main'&&Number.isFinite(h)&&Math.abs(h-y)<=.18;}))return {point:[...anchor],anchor:[...anchor],y,scale,radius,offset:0,placementMode:'fixed-source-anchor'};
 }
 return null;
}
export function footprintRects(kind){
 if(kind==='park')return [[0,0,3,2.35]];
 if(kind==='museum')return [[0,0,3.2,2.14]];
 if(kind==='temple')return [[0,0,2.9,2.36]];
 if(kind==='oldgate')return [[-.6575,0,.535,.72],[.6575,0,.535,.72]];
 return [];
}
export function treeRootFit(p,stem,heightAt){
 const center=heightAt(p.x,p.z),r=stem.radius;
 if(![center,p.y,r,stem.height,stem.y].every(Number.isFinite)||r<=0||stem.height<=0)return null;
 const samples=[center,...Array.from({length:12},(_,i)=>heightAt(p.x+r*Math.cos(i*Math.PI/6),p.z+r*Math.sin(i*Math.PI/6)))];
 if(!samples.every(Number.isFinite))return null;
 const oldBottom=p.y+stem.y-stem.height/2,top=p.y+stem.y+stem.height/2;
 const bottom=Math.min(oldBottom,...samples)-.008;
 const maxGap=Math.max(0,oldBottom-Math.min(...samples));
 if(top<=bottom||Math.max(...samples)>top)return null;
 return {height:top-bottom,centerY:(top+bottom)/2,bottom,top,maxOriginalGap:maxGap,samples:samples.length};
}
