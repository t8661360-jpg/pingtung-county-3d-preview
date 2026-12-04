import {sampleRoute} from './county-world-model.js';
const ease=(a,b,s)=>{let x=Math.min(1,Math.max(0,(s-a)/(b-a)));return x*x*(3-2*x);};
// Miniature elevation. Station levels are verified; heights and transition distances are visual scale.
export function makeNorthRailProfile(route,spec){
 const at=name=>route.prefix[route.points.findIndex(x=>x.join(',')===spec.anchors[name].join(','))];
 const start=at('六塊厝'),town=at('屏東'),gui=at('歸來'),lin=at('麟洛');
 if(!(start<town&&town<gui&&gui<lin))throw Error('北段鐵路站序不完整');
 const riseStart=start+(town-start)*.26,riseEnd=start+(town-start)*.84;
 const plateauEnd=lin+.43,releaseEnd=lin+Math.min(3.1,(route.length-lin)*.28);
 const height=at=>1.24*ease(riseStart,riseEnd,at)*(1-ease(plateauEnd,releaseEnd,at));
 const section=d=>{const section=sampleRoute(route,d);return section?{...section,rise:height(d)}:null;};
 return {start,town,gui,lin,riseStart,riseEnd,plateauEnd,releaseEnd,height,section,anchors:[riseStart,riseEnd,plateauEnd,releaseEnd]};
}
