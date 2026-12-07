const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
export const wrapBearing=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function applyMapOrbit(x,z,height,yaw=0,tilt=0){
 if(![x,z,height,yaw,tilt].every(Number.isFinite))return {x,z,height};
 const radius=Math.hypot(x,z);
 if(radius<.0001||(!yaw&&!tilt))return {x,z,height};
 const a=Math.atan2(x,z)+yaw,from=Math.atan2(height,radius);
 const angle=tilt?clamp(from+tilt,Math.PI*.09,Math.PI*.453):from;
 const reach=Math.hypot(radius,height),flat=reach*Math.cos(angle);
 return {x:Math.sin(a)*flat,z:Math.cos(a)*flat,height:reach*Math.sin(angle)};
}
