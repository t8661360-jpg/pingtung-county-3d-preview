import test from 'node:test';
import assert from 'node:assert/strict';
import {deckClearance,bayContactPaths} from '../scenic-v30/underpass-v596.js';
import {sourceLayers} from '../scenic-v30/county-osm-v596.js';
import {geo} from '../scenic-v30/county-geography.js';
const road=(route,y)=>({w:{route,halfWidth:.019},line:[{p:[-.02,.99],y},{p:[1.2,.99],y:.31}]});
test('underpass includes adjacent grid cells and tests the lower deck end',()=>{
 const clear=deckClearance({roads:[road('t88',.15)]},()=>0);
 assert.equal(clear(.5,1.01,.025),false);
 assert.equal(clear(.5,1.05,.025),true);
 assert.equal(clear(.5,.99,.05),false);
});
test('require finite terrain and clearance under every overlapping mainline',()=>{
 const high=road('n3',.31),low=road('t88',.13);
 assert.equal(deckClearance({roads:[high]},()=>0)(0,.99,.025),true);
 assert.equal(deckClearance({roads:[high,low]},()=>0)(0,.99,.025),false);
 assert.equal(deckClearance({roads:[high]},()=>NaN)(0,.99,.025),false);
});
test('bay approach nodes match exact source coordinates and reject a shifted line',()=>{
 const way=sourceLayers.bay.find(s=>s.id===308058455);
 const path={name:'大鵬灣環灣道路 OSM '+way.id,points:way.points.map(p=>geo(...p))};
 const [matched]=bayContactPaths([path],geo);
 assert.ok(matched.nodes.includes(5103354300));
 path.points[0][0]+=.01;
 assert.deepEqual(bayContactPaths([path],geo),[]);
});
