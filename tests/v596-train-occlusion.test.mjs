import test from 'node:test';
import assert from 'node:assert/strict';
import {occlusionDepths,tunnelTrainHandoff,COUNTY_TRAIN_ENVELOPE} from '../scenic-v30/train-occlusion-v596.js';
import {portalFrame} from '../scenic-v30/fangshan-rail-continuation.js';
import {geo} from '../scenic-v30/county-geography.js';

const identity=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
test('hide only after the whole transformed carriage is behind the mask',()=>{
 const plane={point:[0,1],normal:[0,1],margin:.006};
 const bounds={min:[-.2,0,-.5],max:[.2,1,.5]};
 const at=z=>{const matrix=[...identity];matrix[14]=z;return occlusionDepths(bounds,matrix,plane);};
 assert.equal(at(1.01).hidden,false,'a center behind the mask does not hide the visible tail');
 assert.ok(at(1.01).minDepth<0);
 assert.equal(at(1.51).hidden,true);
 const yaw90=[0,0,-1,0,0,1,0,0,1,0,0,0,0,0,1.21,1];
 assert.equal(occlusionDepths(bounds,yaw90,plane).hidden,true);
 assert.equal(occlusionDepths(bounds,identity,{...plane,normal:[0,0]}),null);
 assert.equal(occlusionDepths(bounds,identity,{...plane,point:[NaN,0]}),null);
});

test('hidden rail handoff stays behind the existing mask without shifting its source portal',()=>{
 const frame=portalFrame(geo),handoff=tunnelTrainHandoff(frame,.1);
 assert.ok(handoff.railEnd>frame.length&&handoff.railEnd<frame.length+.4);
 assert.ok(handoff.hiddenRailLength>.2&&handoff.hiddenRailLength<.4);
 const depth=(handoff.occlusion.point[0]-frame.x)*Math.sin(frame.heading)+(handoff.occlusion.point[1]-frame.z)*Math.cos(frame.heading);
 assert.ok(Math.abs(depth-(frame.front+frame.length-.07))<1e-10);
 assert.equal(tunnelTrainHandoff(frame,0),null);
 assert.equal(tunnelTrainHandoff({...frame,length:NaN},.1),null);
 assert.equal(COUNTY_TRAIN_ENVELOPE.max[1],1.015);
});
