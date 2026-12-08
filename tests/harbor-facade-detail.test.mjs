import test from 'node:test';import assert from 'node:assert/strict';
import {HARBOR_TILE_SIZE,harborFacadeStyle,harborFacadeTile,harborSideUV,identicalPositions} from '../scenic-v30/harbor-facade-detail.js';
test('three distinct opaque deterministic material tiles; no mapped facade claim',()=>{
 const styles=['garage','security','temple'];
 const tiles=styles.map(harborFacadeTile);
 for(const [i,t] of tiles.entries()){assert.equal(t.length,HARBOR_TILE_SIZE**2*4);assert.deepEqual([...t],[...harborFacadeTile(styles[i])]);for(let j=3;j<t.length;j+=4)assert.equal(t[j],255);}
 assert.notDeepEqual([...tiles[0]],[...tiles[1]]);assert.notDeepEqual([...tiles[1]],[...tiles[2]]);
 assert.equal(harborFacadeStyle('641395882'),'garage');assert.equal(harborFacadeStyle('643136275'),'security');assert.equal(harborFacadeStyle('1137160962'),'temple');assert.equal(harborFacadeStyle('other'),null);assert.equal(harborFacadeTile('toString'),null);
});
test('rotated edge gets consistent vertical floors, no UV discontinuity within quad',()=>{
 const p=[[10,20,0],[10.06,20.08,0],[10.06,20.08,.126],[10,20,.126]],before=JSON.stringify(p),q=harborSideUV(p,.126,3);
 assert.equal(q.repeat,2);assert.deepEqual(q.uv,[[0,0],[2,0],[2,3],[0,3]]);assert.equal(JSON.stringify(p),before);
 const rev=harborSideUV([p[2],p[3],p[0],p[1]],.126,3);
 assert.equal(rev.uv[0][1],3);assert.equal(rev.uv[2][1],0);assert.equal(rev.uv[0][0],rev.uv[3][0]);
});
test('tiny edge gets neutral border, invalid and out of bounds inputs fail closed',()=>{
 const p=[[0,0,0],[.005,0,0],[.005,0,.065],[0,0,.065]];
 const q=harborSideUV(p,.065);assert.equal(q.repeat,0);assert.ok(q.uv.every(x=>x[0]===.025));
 for(const bad of [null,[],p.map(x=>[...x.slice(0,2),NaN]),Array(4).fill([0,0,0])])assert.equal(harborSideUV(bad,.065),null);
 assert.equal(harborSideUV(p,0),null);assert.equal(harborSideUV(p,.01),null);assert.equal(harborSideUV(p,.065,2),null);
});
test('only identical finite geometry can replace baseline',()=>{
 const a=new Float32Array([0,.3,4,1,2,3]);assert.equal(identicalPositions(a,a.slice()),true);const b=a.slice();b[1]+=.001;assert.equal(identicalPositions(a,b),false);assert.equal(identicalPositions([NaN],[NaN]),false);assert.equal(identicalPositions([],[]),false);
});
