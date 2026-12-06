import test from 'node:test';
import assert from 'node:assert/strict';
import {planCoastalWaterCells,trainSymbolRadius} from '../scenic-v30/v549-visual-model.js';
const cover={w:3,h:1,west:0,north:1,dx:1,dy:-1,grid:new Uint8Array([80,40,80])};
const opts={geo:(x,y)=>[x,-y],townAt:(x)=>x<2?'coast':'other',landAt:()=>'main',heightAt:()=>0,clear:()=>true,targetTowns:['coast']};
test('coastal water miniatures stay inside source class cells and target towns',()=>{const p=planCoastalWaterCells(cover,opts);assert.equal(p.cells.length,1);assert.equal(p.cells[0].i,0);assert.equal(p.cells[0].town,'coast');assert.ok(p.cells[0].x-p.cells[0].hx>0&&p.cells[0].x+p.cells[0].hx<1);assert.equal(p.status,'class-80-miniature-not-fishpond-boundary');});
test('coastal water miniatures cannot overwrite river, sea, steep ground or reserved roads',()=>{for(const o of [{landAt:()=>null},{heightAt:x=>x},{clear:()=>false},{townAt:x=>x>.6?'other':'coast'}])assert.equal(planCoastalWaterCells(cover,{...opts,...o}).cells.length,0);});
test('train marker scales for distance and mobile viewport without enlarging rolling stock',()=>{assert.ok(trainSymbolRadius(500,40,390)>trainSymbolRadius(500,40,900));assert.equal(trainSymbolRadius(2,40,900),1.55);assert.ok(trainSymbolRadius(10000,40,100)<=12);});
