// Game-unit model geometry and safe fictional ecology placement; not surveyed coordinates.
export function bridgeFrame(deck,footprint,gradeAt){
 const a=deck.at(-2),b=deck.at(-1);if(!a||!b||footprint.length<3)return null;
 const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<1e-8)return null;
 const u=[dx/l,dz/l],n=[-u[1],u[0]],p=[a[0]+dx*.57,a[1]+dz*.57];
 // Find the actual intersections of the local cross section with the archived planform.
 const hits=[];
 for(let i=0;i<footprint.length;i++){
  const c=footprint[i],d=footprint[(i+1)%footprint.length],e=[d[0]-c[0],d[1]-c[1]],det=n[0]*e[1]-n[1]*e[0];
  if(Math.abs(det)<1e-10)continue;
  const q=[c[0]-p[0],c[1]-p[1]],t=(q[0]*e[1]-q[1]*e[0])/det,s=(q[0]*n[1]-q[1]*n[0])/det;
  if(s>=-1e-8&&s<=1+1e-8)hits.push(t);
 }
 const neg=Math.max(-Infinity,...hits.filter(t=>t<0)),pos=Math.min(Infinity,...hits.filter(t=>t>0));
 if(!Number.isFinite(neg)||!Number.isFinite(pos)||pos-neg<.014)return null;
 const point=t=>[p[0]+n[0]*t,gradeAt(p[0]+n[0]*t,p[1]+n[1]*t),p[1]+n[1]*t];
 const feet=[point(neg*.62),point(pos*.62)],y=gradeAt(...p);
 const top=[p[0]+u[0]*.10,y+.58,p[1]+u[1]*.10],cables=[.14,.23,.32,.41,.49,.66,.75,.84,.93].map(t=>{const x=a[0]+dx*t,z=a[1]+dz*t;return [x,gradeAt(x,z)+.014,z];});
 if(![...feet.flat(),...top,...cables.flat()].every(Number.isFinite))return null;
 return {feet,top,cables,width:pos-neg,style:'single-tower-asymmetric-single-plane-illustrative'};
}
export function safeRing(center,rx,rz,clear,margin=.18){
 if(!Array.isArray(center)||center.length!==2||!center.every(Number.isFinite)||!(rx>0&&rz>0&&margin>=0))return false;
 for(let i=0;i<48;i++){const a=i*Math.PI/24,x=center[0]+rx*Math.cos(a),z=center[1]+rz*Math.sin(a);for(const [dx,dz] of [[0,0],[margin,0],[-margin,0],[0,margin],[0,-margin],[margin*.71,margin*.71],[-margin*.71,margin*.71],[margin*.71,-margin*.71],[-margin*.71,-margin*.71]])if(!clear(x+dx,z+dz))return false;}return true;
}
export function selectWaterDemo(anchor,clear){
 for(const d of [1.7,2.1,2.6,3.1,3.7,4.4])for(let i=0;i<24;i++){
  const a=(i+6)*Math.PI/12,p=[anchor[0]+d*Math.cos(a),anchor[1]+d*Math.sin(a)];
  if(safeRing(p,.38,.24,clear,.34))return {point:p,rx:.38,rz:.24};
 }return null;
}
export function selectLandDemo(anchor,{clear,heightAt}){
 for(const d of [0,.45,.9,1.35,1.8,2.4,3.2,4.2])for(let i=0;i<(d?20:1);i++){
  const a=i*Math.PI/10,p=[anchor[0]+Math.cos(a)*d,anchor[1]+Math.sin(a)*d];
  const probes=[p,...Array.from({length:12},(_,k)=>[p[0]+.42*Math.cos(k*Math.PI/6),p[1]+.42*Math.sin(k*Math.PI/6)])],ys=probes.map(q=>heightAt(...q));
  if(probes.every(q=>clear(...q))&&ys.every(Number.isFinite)&&Math.max(...ys)-Math.min(...ys)<=.075)return {point:p,y:heightAt(...p),maxSlope:Math.max(...ys)-Math.min(...ys)};
 }return null;
}
export function detailVisible(distance,overview,hidden,mobile){return !hidden&&!overview&&Number.isFinite(distance)&&distance<(mobile?15:22);}
