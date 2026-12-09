// Photo-informed ORIGINAL wall art; no surveyed facade, height or entrance.
export const MARKET_FACADE_COLORS=Object.freeze({
 plinth:'#aaa492',column:'#e7ddc3',opening:'#394d4c',sill:'#a9b8ae',
 canopy:'#c7c3aa',upper:'#d9bd56',vent:'#58676a',sign:'#6cacc9',trim:'#e9e3cd'
});
export function marketFacadePlan(ring,bottom=.012,top=.112){
 if(!Array.isArray(ring)||ring.length<3||ring.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||!Number.isFinite(bottom)||!Number.isFinite(top)||top<=bottom)return null;
 const edges=ring.map((a,i)=>{const b=ring[(i+1)%ring.length];return {a,b,length:Math.hypot(b[0]-a[0],b[1]-a[1]),i};});
 if(edges.some(e=>e.length<=1e-8))return null;
 const longest=Math.max(...edges.map(e=>e.length)),h=top-bottom;
 const quads=[],details={bays:0,signPanels:0,edges:edges.length},kinds={};
 const add=(e,u,v,y0,y1,kind)=>{
  const point=(s,t)=>[e.a[0]+(e.b[0]-e.a[0])*s,bottom+h*t,e.a[1]+(e.b[1]-e.a[1])*s];
  const vertices=[point(u,y0),point(v,y0),point(v,y1),point(u,y1)];
  quads.push({edge:e.i,vertices,kind,area:e.length*(v-u)*h*(y1-y0)});kinds[kind]=(kinds[kind]??0)+1;
 };
 for(const e of edges){
  const n=Math.max(1,Math.ceil(e.length/.047));details.bays+=n;
  for(let j=0;j<n;j++){
   const a=j/n,b=(j+1)/n,lo=a+(b-a)*.14,hi=b-(b-a)*.14;
   add(e,a,b,0,.10,'plinth');
   add(e,a,lo,.10,.90,'column');add(e,hi,b,.10,.90,'column');
   add(e,lo,hi,.10,.20,'sill');
   add(e,lo,hi,.20,.51,'opening'); // painted shading, not a physical aperture
   add(e,lo,hi,.51,.61,'canopy');
   const sign=e.length>=longest*.40&&j===Math.floor(n/2);
   add(e,lo,hi,.61,.80,sign?'sign':'upper');if(sign)details.signPanels++;
   add(e,lo,hi,.80,.90,'vent');add(e,a,b,.90,1,'trim');
  }
 }
 const wallArea=edges.reduce((s,e)=>s+e.length*h,0),panelArea=quads.reduce((s,q)=>s+q.area,0);
 return {quads,kinds,...details,wallArea,panelArea,areaError:Math.abs(wallArea-panelArea),bottom,top,mode:'photo-informed-two-level-painted-wall-v586',sourceRingUnchanged:true,engineeringSurvey:false};
}
