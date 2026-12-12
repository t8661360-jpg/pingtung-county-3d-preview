import test from 'node:test';
import assert from 'node:assert/strict';
import {sourceLayers as layers,baySites} from '../scenic-v30/county-osm-v596.js';
import {FANGSHAN_PORTAL,FANGSHAN_GAME_APPROACH,APPROACH_WAYS} from '../scenic-v30/fangshan-rail-continuation.js';

test('December comparison retains way versions and separate, finite horizontal lines',()=>{
 for(const [key,count] of Object.entries({bay:41,bike:16,rail:159,n3:69,t88:20,shore:69,river:103})){
  const lines=layers[key];
  assert.equal(lines.length,count);
  assert.equal(new Set(lines.map(w=>w.id)).size,count);
  for(const w of lines){
   assert.ok(w.v>0&&w.points.length>1);
   w.points.forEach(([x,y],i)=>{
    assert.ok(x>120.3&&x<121&&y>21.85&&y<23);
    if(i)assert.notDeepEqual([x,y],w.points[i-1]);
   });
  }
 }
});
test('bay preserves six sections, bridge tags, and independently anchored sites',()=>{
 assert.equal(layers.bay.filter(w=>w.kind==='bridge').length,16);
 for(const section of '一二三四五六')assert.ok(layers.bay.some(w=>w.name==='鵬灣大道'+section+'段'&&w.kind==='line'));
 assert.equal(new Set(baySites.map(s=>s.id)).size,10);
 assert.equal(baySites.filter(s=>s.type==='node').length,4);
 for(const {point:[x,y]} of baySites)assert.ok(x>120.45&&x<120.50&&y>22.43&&y<22.46);
});
test('continuous eastbound alignment reaches No. 2 west portal without skipping No. 1',()=>{
 const tunnel=layers.rail.find(w=>w.id===107157284);
 assert.equal(tunnel.name,'枋山二號隧道');
 assert.deepEqual(FANGSHAN_PORTAL,tunnel.points.at(-1));
 assert.ok(APPROACH_WAYS.includes(107157358));
 assert.deepEqual(FANGSHAN_GAME_APPROACH[0],[120.659669,22.267211]);
 assert.ok(FANGSHAN_GAME_APPROACH.every(([x],i,a)=>!i||x>a[i-1][0]));
});
