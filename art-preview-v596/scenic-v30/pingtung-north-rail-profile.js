import {sampleRoute} from './county-world-model.js';
const ease=(a,b,s)=>{let x=Math.min(1,Math.max(0,(s-a)/(b-a)));return x*x*(3-2*x);};
// Miniature elevation. Station levels are verified; heights and transition distances are visual scale.
export function makeNorthRailProfile(route,spec){
 const at=name=>route.prefix[route.points.findIndex(x=>x.join(',')===spec.anchors[name].join(','))];
 const start=at('六塊厝'),town=at('屏東'),gui=at('歸來'),lin=at('麟洛'),xishi=at('西勢'),zhutian=at('竹田'),chao=at('潮州'),kanding=at('崁頂');
 if(!(start<town&&town<gui&&gui<lin&&lin<xishi&&xishi<zhutian&&zhutian<chao&&chao<kanding))throw Error('北段鐵路站序不完整');
 const riseStart=start+(town-start)*.26,riseEnd=start+(town-start)*.84;
 const plateauEnd=chao+(kanding-chao)*.19,releaseEnd=chao+(kanding-chao)*.66;
 // V5.96 proportion pass: 1.24 was ~4.6 house heights (~400 m at map scale).
 // .62 still clears the N3 (.31) and T88 (.20) decks it crosses.
 const height=at=>.62*ease(riseStart,riseEnd,at)*(1-ease(plateauEnd,releaseEnd,at));
 const section=d=>{const section=sampleRoute(route,d);return section?{...section,rise:height(d)}:null;};
 return {start,town,gui,lin,xishi,zhutian,chao,kanding,riseStart,riseEnd,plateauEnd,releaseEnd,height,section,anchors:[riseStart,riseEnd,plateauEnd,releaseEnd]};
}
