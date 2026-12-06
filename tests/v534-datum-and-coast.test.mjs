import test from 'node:test';import assert from 'node:assert/strict';
import {displayHeight,compressCoastalShader,COAST_DISPLAY_FACTOR} from '../scenic-v30/coastal-render-datum.js';
import {countyTowns} from '../scenic-v30/county-geography.js';
import {COUNTY_SHORES} from '../scenic-v30/county-v48-shore.js';
test('display datum preserves positive height and underwater ordering',()=>{
 assert.equal(COAST_DISPLAY_FACTOR,.12);assert.ok(Math.abs(displayHeight(-.73)+.0876)<1e-12);
 for(const y of [0,.025,.57,9,30])assert.equal(displayHeight(y),y);
 assert.ok(displayHeight(-.73)<displayHeight(-.717)&&displayHeight(-.717)<displayHeight(-.30));
 const s=compressCoastalShader('before\n#include <project_vertex>\n#include <worldpos_vertex>\nafter');
 assert.ok(s.includes('modelMatrix * mvPosition')&&s.includes('viewMatrix * countyDisplayPosition')&&s.includes('instanceMatrix * mvPosition'));
 assert.ok(s.includes('vec4 worldPosition = countyDisplayPosition')&&s.includes('0.120000'));
 assert.ok(s.startsWith('before')&&s.endsWith('after'));assert.equal(compressCoastalShader('no chunk'),null);
 assert.throws(()=>compressCoastalShader('#include <project_vertex>',0));
});
test('Manzhou source edge is shared by both outlines',()=>{
 const town=countyTowns.find(t=>t.id==='T24'),r=COUNTY_SHORES[0],a=r.findIndex(p=>p[0]===610.6&&p[1]===881.6),b=r.findIndex(p=>p[0]===608.1&&p[1]===875.7);
 assert.equal(b-a,35);assert.ok(town.shape.includes(r.slice(a,b+1).reverse().map(p=>p.join(',')).join('L')));
 assert.equal(countyTowns.length,33);assert.equal(COUNTY_SHORES.length,2);
});
