import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {isDeepStrictEqual} from 'node:util';

// Current route hash from both local WebGL viewports (audit/v596-pt27-village.md).
// Prior fingerprints came from 28 matching real samples per
// revision. The revised station hash is from both local WebGL viewports
// (audit/v596-station-fit.md). These pin expected data, not a waiver
// of the new candidate's complete browser/paired evidence requirements.
export const STATION_ROAD_KEYS=['stationGroundAudit','sourceRoadGapLedger'];
export const STATION_ROAD_FINGERPRINTS={
 stationGroundAudit:{before:'1967ed3c220e12ac85cae63d07fc459381ff81a64f5c887f1632a86c7de515d9',after:'bb6750b4e16a7010b47a39709806ebef4656a6365c48f4426b02e8dff1cfaa8f'},
 sourceRoadGapLedger:{before:'110b5830bb5d2fcac8abec242b476916a092741e1f8d1e738babe365cba4ae19',after:'a30d4bef19bff65326c9adfcd5737e90313469e1d843c311bcc988a9cfe5c3db'}
};
const digest=value=>createHash('sha256').update(JSON.stringify(value)).digest('hex');

export function validateStationRoadReceipts(keys){
 for(const key of STATION_ROAD_KEYS)for(const side of ['before','after']){
  const value=keys[key]?.[side];
  assert.ok(value&&typeof value==='object'&&!Array.isArray(value),'complete '+key+' '+side+' receipt is required');
  assert.equal(digest(value),STATION_ROAD_FINGERPRINTS[key][side],'unreviewed '+key+' '+side+' receipt');
 }
 const station=keys.stationGroundAudit,roads=keys.sourceRoadGapLedger;
 for(const receipt of [station.before,station.after]){
  assert.equal(receipt.checked,61);assert.equal(receipt.entries.length,61);assert.equal(receipt.unresolved,0);
 }
 const changedStations=station.before.entries.map((entry,index)=>isDeepStrictEqual(entry,station.after.entries[index])?null:index).filter(index=>index!==null);
 assert.deepEqual(changedStations,[0,1,2,3,4,5,6,16,17,18,43,44,45,46,48,49,50,51,54,55,56],'station changes exceed the seven Pingtung pads three Liukuaicuo floating-point results and eleven reviewed station translations');
 assert.equal(roads.before.routes.length,roads.after.routes.length);
 const changedRoutes=roads.before.routes.filter((entry,index)=>!isDeepStrictEqual(entry,roads.after.routes[index])).map(entry=>entry.name);
 assert.deepEqual(changedRoutes,['台27線'],'other source road routes changed');
 const before=roads.before.routes.find(route=>route.name==='台27線'),after=roads.after.routes.find(route=>route.name==='台27線');
 assert.equal(before.spans.length,8);assert.equal(after.spans.length,8);
 assert.equal(before.pendingLength,20.738048680798794);assert.equal(after.pendingLength,11.383614677333414);
 return {changedStationIndices:changedStations,changedRoutes,pendingLengthBefore:before.pendingLength,pendingLengthAfter:after.pendingLength};
}
