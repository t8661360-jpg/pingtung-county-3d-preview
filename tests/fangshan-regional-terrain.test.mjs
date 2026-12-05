import test from 'node:test';
import assert from 'node:assert/strict';
import {pilotSurface} from '../scenic-v30/mainland-ridge-pilot.js';
import {geo} from '../scenic-v30/county-geography.js';
import {fangshanElevation} from '../scenic-v30/fangshan-elevation-field.js';
import {DEM_GRID} from '../scenic-v30/mainland-ridge-data.js';
test('dense georeferenced terrain preserves valley vs shoulder heights and rail clearance',()=>{
 const ground=(x,z)=>'main';
 const m=pilotSurface(geo,ground,[]);
 // The expanded coastal region uses four subdivisions per original cell.
 // Derive the finite mesh budget from its source grid and geographic bounds.
 const [west,dx,,north,,dy]=DEM_GRID.transform;
 const cols=Math.floor((120.719-west)/dx-.5)-Math.ceil((120.620-west)/dx-.5);
 const rows=Math.floor((22.247-north)/dy-.5)-Math.ceil((22.335-north)/dy-.5);
 const capacity=2*16*cols*rows;
 assert.ok(m.regionalFaces>9500&&m.regionalFaces<=capacity,`Fangshan regional faces ${m.regionalFaces}, budget ${capacity}`);
 assert.equal(m.regionalOwns(...geo(120.643,22.318)),1);
 assert.ok(Number.isFinite(m.heightAt(...geo(120.643,22.318))));
 assert.equal(m.regionalOwns(...geo(120.9,22.6)),0);
 assert.equal(m.regionalOwns(...geo(120.681,22.286)),1);
 assert.ok(m.normalSeam.length>220);
 assert.ok(m.normalSeam.every(([i,l,r,w])=>[i,l,r].every(j=>j>=0&&j<m.verts.length/3)&&w>=0&&w<1));
 const val=geo(120.681,22.286),datum=fangshanElevation(120.681,22.286,0);
 assert.ok(datum>140);
 assert.ok(Math.abs(m.heightAt(...val)-datum*.00331)<.16);
 const ridge=geo(120.671,22.286),low=geo(120.678,22.268);
 assert.ok(m.heightAt(...ridge)>m.heightAt(...low)+.25);
 const rail=[geo(120.679,22.285),geo(120.684,22.291)];
 const safe=pilotSurface(geo,ground,[{points:rail,halfWidth:.62,buffer:.16}]);
 assert.equal(safe.heightAt(...rail[0]),0);
 assert.equal(safe.heightAt(...rail[1]),0);
});
