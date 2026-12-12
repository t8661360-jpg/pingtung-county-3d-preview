import assert from 'node:assert/strict';

// Use actual scene receipts in both viewport runs. Source way lengths count
// the two directions separately and never include the tagged bridge ways.
export function checkBayScene(roads,visitor){
 assert.equal(roads.length,25);
 assert.equal(new Set(roads.map(r=>r.name)).size,roads.length);
 let shown=0,pending=0,visible=0;
 for(const r of roads){
  assert.ok(r.shownLength>=0&&r.pendingLength>=0);
  assert.ok(Math.abs(r.shownLength+r.pendingLength-r.sourceLength)<1e-6);
  assert.equal(r.shown,r.drape.spans);
  shown+=r.shownLength;pending+=r.pendingLength;
  if(r.shown>0)visible++;
 }
 for(const id of [446832754,446832756]){
  const approach=roads.find(r=>r.name.endsWith(' OSM '+id));
  assert.ok(approach?.shownLength>.8,'missing paved bridge approach '+id);
 }
 for(const id of [443173720,522538888,1014326535,1014326538]){
  const link=roads.find(r=>r.name.endsWith(' OSM '+id));
  assert.ok(link?.shownLength>0&&link.pendingLength<1e-6,'underpass gap '+id);
 }
 const under=roads.find(r=>r.name.endsWith(' OSM 308058455'));
 assert.ok(under?.shownLength>3.15&&under.pendingLength<1e-6);
 assert.ok(visible>=23&&shown>=77.59);
 assert.equal(visitor.id,641918269);
 assert.equal(visitor.placed,true);
 assert.ok(visitor.plan.samples>0&&visitor.plan.base<visitor.plan.top);
 assert.equal(visitor.illustrativeHeight,true);
 return {visible,shown,pending};
}
