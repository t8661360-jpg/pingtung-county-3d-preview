import test from 'node:test';
import assert from 'node:assert/strict';
import {fangshanElevation as h} from '../scenic-v30/fangshan-elevation-field.js';
import {FANGSHAN_RELIEF as d} from '../scenic-v30/fangshan-relief-data.js';
const base=150;
test('regional heights enter the single county mesh without displacement at grid edges',()=>{
 assert.equal(h(d.west-.01,d.north-.01,base),base);
 assert.equal(h(d.west,d.north-d.step*15,base),base);
 assert.ok(Math.abs(h(d.west+d.step*.01,d.north-d.step*50,base)-base)<.01);
 const x=66,y=53; const v=h(d.west+d.step*x,d.north-d.step*y,base);
 assert.ok(Math.abs(v-d.meters[y*d.cols+x])<.0001);
});
