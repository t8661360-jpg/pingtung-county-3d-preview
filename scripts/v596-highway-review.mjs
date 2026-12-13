import assert from 'node:assert/strict';
export function checkHighways(status){
 const x=JSON.parse(status.expressways);
 assert.equal(x.main,101);
 assert.deepEqual(x.bayTerminals.map(t=>t.id).sort(),[1826935059,8226862348]);
 assert.ok(x.bayTerminals.every(t=>Math.abs(t.lift-.052)<1e-7));
 assert.equal(x.ramps,155);
 assert.equal(x.taggedBridges,123);
 assert.equal(x.crossings,34);
 assert.ok(x.minDeckGap>=.093-1e-7);
 assert.ok(x.piers>0&&x.spans>0);
 assert.equal(x.openRampEnds,41);
 assert.equal(x.unmatchedGrade,0);
 assert.equal(new Set(x.seats.map(s=>s.id)).size,41);
 const joined=x.seats.filter(s=>s.delta);
 const paved=x.seats.filter(s=>s.provincial);
 assert.equal(joined.length+paved.length,41);
 for(const id of [742682185,2096671084,742682175,742682215,3131259618]){
  const seam=paved.find(s=>s.id===id)?.provincial;
  assert.equal(seam?.route,id===3131259618?27:17);
  assert.equal(seam.heights.length,3);
  assert.ok(seam.heights.every(y=>Number.isFinite(y)&&Math.abs(y-seam.target)<1e-6));
  assert.ok(Math.abs(seam.approach-seam.target)<=seam.run*.2+1e-6);
 }
 assert.ok(joined.length>=36);
 for(const id of [2335445711,2335445708,2335445663,640047182,2335445649,2335445661,5103354300])
  assert.ok(joined.some(s=>s.id===id),'missing underpass street contact '+id);
 assert.ok(joined.every(s=>s.street.length&&s.delta.length===2&&s.delta.every(d=>Number.isFinite(d)&&Math.abs(d)<=.012)));
 for(const name of ['長治交流道','九如交流道'])assert.equal(joined.filter(s=>s.name===name).length,4);
 assert.equal(JSON.parse(status.national3Ground).rendered,false);
 assert.deepEqual(JSON.parse(status.venueHighwayConflicts),[]);
 assert.equal(JSON.parse(status.venueLayouts).flatMap(v=>v.ids??[]).length,12);
 const streets=JSON.parse(status.junctionStreets);
 assert.equal(streets.length,68);
 assert.ok(streets.every(s=>Math.abs(s.shownLength+s.pendingLength-s.sourceLength)<1e-6));
 const pt75=streets.filter(s=>s.name.startsWith('屏75 OSM '));
 assert.equal(pt75.length,9);
 assert.ok(pt75.every(s=>s.pendingLength===0&&s.shownLength>0));
 const crossings=JSON.parse(status.pt75Crossings);
 assert.deepEqual(crossings.map(c=>c.node),[8571552809,8571552810]);
 for(const c of crossings){
  assert.ok(c.offset<.003&&c.pending===0&&c.ground===0);
  assert.equal(c.contacts.length,2);
  for(const {pavement,railTop} of c.contacts){
   assert.ok(Math.abs(pavement-.0267)<1e-6&&Math.abs(railTop-.02835)<1e-6);
  }
 }
 const jiuru=streets.filter(s=>s.name.startsWith('九如路三段 OSM '));
 assert.equal(jiuru.length,8);
 assert.ok(jiuru.every(s=>s.shownLength>0));
 const ties=JSON.parse(status.bayDeckTies);
 assert.deepEqual(ties.map(t=>t.way).sort(),[430892180,446832754,446832756,560222952]);
 assert.ok(ties.every(t=>t.span>0&&t.span<=.24&&t.cap.every(Number.isFinite)));
}
