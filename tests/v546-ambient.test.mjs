import test from 'node:test';
import assert from 'node:assert/strict';
import {environmentWeights,noiseLoop,masterTarget,normalizeVolume} from '../scenic-v30/ambient-audio-model.js';
import {PingtungAmbientAudio} from '../scenic-v30/PingtungAmbientAudio.js';
const weights=(ground,water,cover,y,overview=false)=>environmentWeights({position:{x:0,y,z:0},groundAt:()=>ground,waterAt:()=>water,coverAt:()=>cover,overview});
test('spatial weights use water masks, foliage and scaled model altitude',()=>{
 const sea=weights(0,1,80,10),forest=weights(6,0,10,18),city=weights(0,0,50,18),plain=weights(0,0,40,18),high=weights(0,1,80,300,true);
 assert.ok(sea.ocean>.8);assert.equal(sea.bird,0);assert.equal(plain.ocean,0);assert.ok(forest.wind>city.wind);assert.ok(forest.bird>city.bird);assert.equal(high.bird,0);assert.ok(high.ocean<.01);assert.ok(high.wind>.7);
 for(const w of [sea,forest,city,plain,high])assert.ok(Object.values(w).every(v=>Number.isFinite(v)&&v>=0&&v<=1));
});
test('bounded audio buffers and repeatable loop length',()=>{let seed=42;const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};const a=noiseLoop(8000,6,.28,rand);assert.equal(a.length,48000);assert.ok(a.every(v=>Number.isFinite(v)&&Math.abs(v)<=.8));assert.ok(a.some(v=>Math.abs(v)>.015));assert.ok(Math.abs(a[0]-a.at(-1))<.1);});
test('mute, ducking, volume and unavailable browser are safe',()=>{assert.equal(masterTarget(true,false,true,.5),.16);assert.equal(masterTarget(false,false,false,.52),0);assert.equal(masterTarget(true,true,false,.52),0);assert.equal(normalizeVolume('bad'),.52);assert.equal(normalizeVolume('2'),1);
 const storage={getItem:()=>null,setItem:()=>{throw Error('blocked');}},statuses=[];const a=new PingtungAmbientAudio({Context:null,storage,doc:null,win:null,onStatus:s=>statuses.push(s)});assert.deepEqual(statuses,['unsupported']);a.setEnabled(false);a.setVolume(.25);a.setDucking(true);a.update(.1);a.dispose();a.dispose();assert.equal(a.volume,.25);
});
test('ducking is edge-triggered, not a per-frame AudioParam reset',()=>{const a=new PingtungAmbientAudio({Context:null,storage:null,doc:null,win:null});let calls=0;a.applyMaster=()=>calls++;a.setDucking(false);a.setDucking(true);a.setDucking(true);a.setDucking(false);assert.equal(calls,2);a.dispose();});
