const thumb=7;
export function mountMapGestures(canvas,{tap,pan,zoom}){
 const pts=new Map();let pinch=false,drag=false,start=null;
 const pair=()=>{const [a,b]=pts.values();return a&&b?{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,gap:Math.hypot(b.x-a.x,b.y-a.y)}:null;};
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(!pts.size){start={x:e.clientX,y:e.clientY};pinch=false;drag=false;}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size>1)pinch=true;
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  const before=pts.get(e.pointerId);if(!before)return;
  const old=pair(),now={x:e.clientX,y:e.clientY};pts.set(e.pointerId,now);
  if(old){const next=pair();if(next&&old.gap>7&&next.gap>7){pan(next.cx-old.cx,next.cy-old.cy);zoom(old.gap/next.gap);}return;}
  if(!drag&&start&&Math.hypot(now.x-start.x,now.y-start.y)>=thumb){drag=true;pan(now.x-start.x,now.y-start.y);}
  else if(drag||pinch)pan(now.x-before.x,now.y-before.y);
 });
 canvas.addEventListener('pointerup',e=>{
  if(!pts.delete(e.pointerId))return;
  if(!pts.size&&!drag&&!pinch&&start&&Math.hypot(e.clientX-start.x,e.clientY-start.y)<thumb)tap(e.clientX,e.clientY);
 });
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pts.delete(e.pointerId))pinch=true;});
 canvas.addEventListener('wheel',e=>{
  if(!Number.isFinite(e.deltaY)||!e.deltaY)return;
  e.preventDefault();const value=e.deltaY*(e.deltaMode===1?14:e.deltaMode===2?100:1);
  zoom(Math.exp(Math.max(-120,Math.min(120,value))*.0025));
 },{passive:false});
}
