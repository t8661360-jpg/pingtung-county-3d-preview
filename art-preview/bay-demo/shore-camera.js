// Camera gestures only. A tap is returned to the existing path selector.
const clamp=(v,lo,hi)=>Math.max(lo,Math.min(hi,v));
export function shoreCamera(){
 const live=new Map();
 let yaw=0,lift=0,zoom=1,wasGesture=false;
 function reset(){live.clear();yaw=0;lift=0;zoom=1;wasGesture=false;}
 function start(id,x,y){if(!live.size)wasGesture=false;live.set(id,{x,y,sx:x,sy:y});if(live.size>1)wasGesture=true;}
 function adjustZoom(r){if(Number.isFinite(r)&&r>0)zoom=clamp(zoom*r,.62,1.85);}
 function move(id,x,y){
  const p=live.get(id);if(!p)return false;
  const other=[...live].find(([k])=>k!==id)?.[1];
  const dx=x-p.x,dy=y-p.y;
  if(other){
   const prev=Math.hypot(p.x-other.x,p.y-other.y),next=Math.hypot(x-other.x,y-other.y);
   if(prev>=12&&next>=12)adjustZoom(prev/next);
  } else if(Math.hypot(x-p.sx,y-p.sy)>8||wasGesture){
   if(!wasGesture){yaw-=(x-p.sx)*.007;lift-=(y-p.sy)*.004;}
   else {yaw-=dx*.007;lift-=dy*.004;}
   yaw=(yaw+Math.PI)%(2*Math.PI);if(yaw<0)yaw+=2*Math.PI;yaw-=Math.PI;
   lift=clamp(lift,-.23,.56);wasGesture=true;
  }
  p.x=x;p.y=y;
  return wasGesture;
 }
 function end(id,x,y){
  if(!live.has(id))return false;
  move(id,x,y);const tap=live.size===1&&!wasGesture;
  live.delete(id);return tap;
 }
 function cancel(id){if(live.delete(id))wasGesture=true;}
 function wheel(delta){if(Number.isFinite(delta))adjustZoom(Math.exp(clamp(delta,-200,200)*.002));}
 function offset(x,y,z){
  const d=Math.hypot(x,y,z)*zoom,az=Math.atan2(x,z)+yaw,el=clamp(Math.atan2(y,Math.hypot(x,z))+lift,.16,1.18),flat=d*Math.cos(el);
  return [Math.sin(az)*flat,d*Math.sin(el),Math.cos(az)*flat];
 }
 return {reset,start,move,end,cancel,wheel,offset};
}
