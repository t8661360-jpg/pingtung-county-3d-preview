import test from 'node:test';
import a from 'node:assert/strict';
import {makeDonggangMidRiver} from '../scenic-v30/donggang-mid-river-model.js';
import {donggangSurfaceDrifts,donggangGravelBars} from '../scenic-v30/donggang-water-drifts.js';
const project=(lon,lat)=>[(lon-120.54)*500,(lat-22.565)*480];
test('muted directional surface color stays entirely within the Donggang River',()=>{
 const m=makeDonggangMidRiver(project),shapes=donggangSurfaceDrifts(m);
 a(shapes.length>=20&&shapes.length<130);
 for(const {patch,gain} of shapes){
  a.equal(patch.length,6);a(gain>=.09&&gain<=.21);
  for(const [x,z] of patch)a(m.sample(x,z));
 }
});

test('inner bend sediment patches stay in the river and keep a distance apart',()=>{
 const m=makeDonggangMidRiver(project),bars=donggangGravelBars(m);
 a(bars.length>=3 && bars.length<35);
 for(const bar of bars)for(const [x,z] of bar.polygon)a(m.sample(x,z));
 a(bars.slice(1).every((b,i)=>b.distance-bars[i].distance>=3));
});
