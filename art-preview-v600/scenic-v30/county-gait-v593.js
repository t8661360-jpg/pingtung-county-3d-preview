// Original miniature character pose, not clinical biomechanics or foot locking.
export const GAIT_CYCLE=5.6;
const UPPER=.19,LOWER=.20;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function advanceGaitPhase(phase,distance){
 if(!Number.isFinite(phase)||!Number.isFinite(distance)||distance<0)return 0;
 return ((phase+distance/GAIT_CYCLE)%1+1)%1;
}
export function solveLegPose(y,z){
 if(!Number.isFinite(y)||!Number.isFinite(z)||y>=0)return null;
 const r=Math.hypot(y,z);
 if(r>UPPER+LOWER+1e-10||r<Math.abs(UPPER-LOWER)+1e-8)return null;
 const knee=Math.acos(clamp((r*r-UPPER*UPPER-LOWER*LOWER)/(2*UPPER*LOWER),-1,1));
 const hip=Math.atan2(-z,-y)-Math.atan2(LOWER*Math.sin(knee),UPPER+LOWER*Math.cos(knee));
 return {hip,knee,ankle:-hip-knee};
}
export function countyGaitPose(phase,{moving=false,reducedMotion=false}={}){
 const p=advanceGaitPhase(phase,0),neutral={hip:0,knee:0,ankle:0};
 if(!moving||reducedMotion)return {mode:moving?'reduced-motion':'idle',phase:p,stance:[0,1],legs:[{...neutral},{...neutral}],targets:[[-.39,0],[-.39,0]]};
 const stance=p<.5?0:1,u=(p% .5)*2;
 const q=.115*Math.cos(Math.PI*u),lift=.05*Math.sin(Math.PI*u)**2;
 const targets=stance===0?[[-.368,q],[-.368+lift,-q]]:[[-.368+lift,-q],[-.368,q]];
 const legs=targets.map(([y,z])=>solveLegPose(y,z));
 if(legs.some(l=>!l))throw Error('unreachable original gait target');
 return {mode:'articulated-distance-gait-v593',phase:p,stance:[stance],legs,targets};
}
export function gaitContactReceipt(pose,contact){
 if(!pose||!Array.isArray(pose.stance)||!Array.isArray(contact?.contacts)||contact.contacts.length!==2||contact.status!=='supported')return null;
 const gaps=contact.contacts.map(c=>c.minGap);
 if(gaps.some(v=>!Number.isFinite(v)||v< -1e-8)||pose.stance.length<1||pose.stance.length>2||new Set(pose.stance).size!==pose.stance.length||pose.stance.some(i=>i!==0&&i!==1))return null;
 const swing=[0,1].filter(i=>!pose.stance.includes(i));
 return {mode:pose.mode,phase:pose.phase,stance:[...pose.stance],stanceGap:Math.max(...pose.stance.map(i=>gaps[i])),swingGap:swing.length?Math.max(...swing.map(i=>gaps[i])):null,rawWorstGap:Math.max(...gaps),penetration:Math.max(0,-Math.min(...gaps)),artistic:true};
}
