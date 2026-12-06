import test from 'node:test';
import assert from 'node:assert/strict';
import {createViewLatch} from '../scenic-v30/view-latch-v555.js';
import {treeCanopyStyle} from '../scenic-v30/canopy-style-v555.js';
test('delayed frames keep the requested view pending',()=>{const l=createViewLatch(),a=l.request(),b=l.request();assert.equal(l.pending(),true);assert.equal(l.confirm(a,0),0);assert.equal(l.confirm(b,.3),0);assert.equal(l.confirm(b,NaN),0);assert.equal(l.confirm(b,0),b);assert.equal(l.pending(),false);assert.equal(l.request(),3);assert.deepEqual(l.snapshot(),{requested:3,rendered:2});});
test('two-layer crowns remain inside existing cleared footprint',()=>{for(let i=0;i<=100;i++){const p={i,j:5+i,radius:.31,tone:i/100},tree=treeCanopyStyle(p);assert.equal(tree.crowns.length,2);assert.ok(tree.stem.radius<=p.radius);for(const c of tree.crowns){assert.ok(Math.hypot(c.dx,c.dz)+Math.max(c.rx,c.rz)<=p.radius+1e-9);assert.ok(c.ry>0&&c.y>0);}}});
