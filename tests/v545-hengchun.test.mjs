import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {hengchunRoadReferences,HENGCHUN_ROAD_RECEIPT} from '../scenic-v30/hengchun-road-reference.js';
import {PRIMARY_ROAD_SOURCE} from '../scenic-v30/primary-road-source-v539.js';
test('Tai 26 retains independent exact source components; no inferred coastal links',()=>{
 const [west,east]=hengchunRoadReferences(),parts=PRIMARY_ROAD_SOURCE.find(r=>r.route===26).parts;
 assert.deepEqual(east.points,parts[3]);assert.deepEqual(west.points,parts[2].slice(parts[2].length-west.points.length));
 assert.ok(west.points.length>10);assert.equal(east.points.length,59);
 assert.ok(Math.min(...east.points.map(p=>p[1]))-Math.max(...west.points.map(p=>p[1]))>.12);
 assert.deepEqual(HENGCHUN_ROAD_RECEIPT.countyRoutes.map(r=>[r.code,r.status]),[['200','source-geometry-pending'],['200甲','source-geometry-pending']]);
});
test('HTML has exactly one standalone entry and local file explanation',()=>{
 const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
 assert.equal((html.match(/src="\.\/scenic-v30\/county-entry\.js/g)||[]).length,1);
 assert.ok(!html.includes('src="./scenic-v30/county-playtest.js'));
 assert.ok(html.includes('HTTP(S)'));
});
