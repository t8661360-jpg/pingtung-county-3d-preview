// Keep both wheels inside the chosen route and follow its height profile.
export function bikeContact(at,goal,mover,sceneScale,heightScale){
 const half=.235/sceneScale;
 const min=Math.min(half,mover.length/2),max=Math.max(min,mover.length-half);
 const clamp=d=>Math.max(min,Math.min(max,d));
 const progress=clamp(at),destination=clamp(goal);
 const rear=mover.point(progress-min),front=mover.point(progress+min);
 const run=Math.hypot(front.e-rear.e,front.n-rear.n)*sceneScale;
 const lift=(front.y-rear.y)*heightScale;
 return {progress,destination,altitude:(rear.y+front.y)*heightScale/2,pitch:Math.atan2(lift,run),rear,front};
}
