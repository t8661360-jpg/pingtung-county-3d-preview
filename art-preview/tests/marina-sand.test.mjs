import {test} from 'node:test';import a from 'node:assert/strict';
import {marinaSand} from '../bay-demo/marina-sand.js';
import {ANCHORS,signedInletDist} from '../bay-demo/lagoon-terrain.js';
const [e,n]=ANCHORS.sailingHarbor;
function edge(x,target){
 let best=[Infinity,0];for(let d=-30;d<300;d++){const err=Math.abs(signedInletDist(e+x,n+d)-target);if(err<best[0])best=[err,n+d];}
 return marinaSand(e+x,best[1]);
}
test('keeps a softly sloped sand pocket in the sheltered bay, not the ocean or dock',()=>{
 a(edge(-146,33).dry>.52);a(edge(-146,-10).dry===0);a(edge(-146,-10).ripple>.4);
 for(const pt of [edge(0,25),edge(22,-10),edge(-360,24),marinaSand(...ANCHORS.qingzhou)])a.deepEqual(pt,{sand:0,dry:0,ripple:0,berm:0});
 a(edge(-145,41).berm>0&&edge(-145,41).berm<=.42);a.equal(edge(-145,-4).berm,0);
 a(edge(-220,30).sand<edge(-160,30).sand);
});
