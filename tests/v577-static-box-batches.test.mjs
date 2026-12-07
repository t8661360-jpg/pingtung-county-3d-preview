import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';import {groupStaticBoxes,batchCounts} from '../scenic-v30/static-box-batches-v577.js';
function verify(){
 const checks=[],ok=(n,v)=>{if(!v)throw Error(n);checks.push(n);};
 const a={color:1},b={color:1},t={transparent:true},box=(material,center=[0,0,0],size=[1,2,3])=>({material,center,size});
 const input=[box(a,[1,2,3]),box(a,[-1,2,3],[.2,4,5]),box(b),box(t),box(t)];
 const g=groupStaticBoxes(input),count=batchCounts(g);
 ok('exact material identity',g.length===4&&g[0].material===a&&g[1].material===b);
 ok('transparent sort preserved',g[2].boxes.length===1&&g[3].boxes.length===1);
 ok('all five boxes retained',count.boxes===5&&count.batches===4&&count.removedBoxMeshes===1);
 ok('triangle count preserved',count.triangles===60);
 ok('only repeated opaque boxes instanced',count.instances===2);
 ok('center preserved',g[0].boxes[1].center.join(',')==='-1,2,3');
 ok('dimensions preserved',g[0].boxes[1].size.join(',')==='0.2,4,5');
 input[0].center[0]=100;ok('independent transforms',g[0].boxes[0].center[0]===1);
 ok('empty list',batchCounts(groupStaticBoxes([])).boxes===0);
 for(const [name,v] of [['zero size',box(a,[0,0,0],[1,0,1])],['nonfinite position',box(a,[NaN,0,0])],['missing material',box(null)]]){let threw=false;try{groupStaticBoxes([v]);}catch{threw=true;}ok(name,threw);}
 return checks;
}
test('material-safe static local box batching preserves primitives',()=>assert.equal(verify().length,12));
test('browser arrival receipt is checked only after initialization',()=>{const s=readFileSync(new URL('../scripts/browser-smoke.mjs',import.meta.url),'utf8');assert.ok(s.indexOf('const groundArrival=await waitGround()')>=0);assert.ok(s.indexOf('checkContact(groundArrival)')>s.indexOf('const groundArrival=await waitGround()'));assert.equal(s.split('checkContact(groundArrival)').length,2);});
