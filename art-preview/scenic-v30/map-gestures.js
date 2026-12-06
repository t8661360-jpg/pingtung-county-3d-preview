const thumb=7;
export function mountMapGestures(canvas,{tap,pan,zoom,orbit,twist}){
 const pts=new Map();let pinch=false,drag=false,start=null,right=false,maxTravel=0;
 const pair=()=>{const [a,b]=pts.values();return a&&b?{cx:(a.x+b.x)/2,cy:(a.y+b.y)/2,gap:Math.hypot(b.x-a.x,b.y-a.y),heading:Math.atan2(b.y-a.y,b.x-a.x)}:null;};
 canvas.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.button!==0&&!(e.button===2&&orbit))return;
  if(!pts.size){start={x:e.clientX,y:e.clientY};pinch=false;drag=false;maxTravel=0;right=e.pointerType==='mouse'&&e.button===2;}
  pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pts.size>1)pinch=true;
  canvas.setPointerCapture(e.pointerId);
 });
 canvas.addEventListener('pointermove',e=>{
  const before=pts.get(e.pointerId);if(!before)return;
  const old=pair(),now={x:e.clientX,y:e.clientY};pts.set(e.pointerId,now);
  if(old){const next=pair();if(next&&old.gap>7&&next.gap>7){
   const raw=next.heading-old.heading,angle=Math.atan2(Math.sin(raw),Math.cos(raw));
   if(twist&&Math.abs(angle)>.012)twist(angle);else pan(next.cx-old.cx,next.cy-old.cy);
   zoom(old.gap/next.gap);
  }return;}
  if(pinch)return;
  if(start)maxTravel=Math.max(maxTravel,Math.hypot(now.x-start.x,now.y-start.y));
  const movement=right&&orbit?orbit:pan;
  if(!drag&&start&&Math.hypot(now.x-start.x,now.y-start.y)>=thumb){drag=true;movement(now.x-start.x,now.y-start.y);}
  else if(drag)movement(now.x-before.x,now.y-before.y);
 });
 canvas.addEventListener('pointerup',e=>{
  if(!pts.delete(e.pointerId))return;
  if(start)maxTravel=Math.max(maxTravel,Math.hypot(e.clientX-start.x,e.clientY-start.y));
  if(!pts.size&&!drag&&!pinch&&!right&&start&&maxTravel<thumb)tap(e.clientX,e.clientY,{maxTravel});
 });
 for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{if(pts.delete(e.pointerId))pinch=true;});
 if(orbit)canvas.addEventListener('contextmenu',e=>e.preventDefault());
 canvas.addEventListener('wheel',e=>{
  if(!Number.isFinite(e.deltaY)||!e.deltaY)return;
  e.preventDefault();const value=e.deltaY*(e.deltaMode===1?14:e.deltaMode===2?100:1);
  zoom(Math.exp(Math.max(-120,Math.min(120,value))*.0025));
 },{passive:false});
}
