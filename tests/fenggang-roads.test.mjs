import test from 'node:test';
import assert from 'node:assert/strict';
import {FENGGANG_ROADS as roads,FENGGANG_ROAD_SOURCE as source} from '../scenic-v30/fenggang-official-roads.js';
import {FENGGANG_MAIN_JUNCTION,modelRoads,geo} from '../scenic-v30/county-geography.js';
test('official subset preserves the east and south forks as distinct continuous branches',()=>{
 const one=modelRoads.find(r=>r.name.startsWith('台1線'));
 const nine=modelRoads.find(r=>r.name.startsWith('台9線'));
 const coast=modelRoads.find(r=>r.name.startsWith('台26線'));
 assert.equal(source,'https://data.gov.tw/dataset/73232');
 assert(nine.points.length>=16);
 assert.deepEqual(nine.points[0],FENGGANG_MAIN_JUNCTION);
 assert(one.points.some(p=>p.join(',')===FENGGANG_MAIN_JUNCTION.join(',')));
 assert.deepEqual(one.points.at(-1),coast.points[0]);
 assert(roads.nine.at(-1)[0]>roads.nine[0][0]+.04);
 assert(roads.twentySix.at(-1)[1]<roads.twentySix[0][1]-.018);
 assert.deepEqual(geo(...roads.nine.at(-1)),nine.points.at(-1));
});
