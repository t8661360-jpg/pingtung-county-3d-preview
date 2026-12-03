import * as THREE from 'three';
import {JIADONG_SCENIC_COAST} from './islands.js';
import {railClear} from './terrain-rail-clearance.js';
export const JIADONG_COAST=JIADONG_SCENIC_COAST;
export function mountCoastalZones(world){
 const c=JIADONG_COAST,group=new THREE.Group();group.name='佳冬海岸生態觀察區（藝術化）';group.position.set(c.cx,0,c.cz);world.add(group);
 const make=color=>new THREE.MeshStandardMaterial({color,roughness:.9});
 const grass=make(0x719876),light=make(0x95ae80),wood=make(0x8c765b),rock=make(0x918474);
 // The shared coastline renderer supplies this unwalkable vignette's beach and surf.
 const treeCrown=new THREE.IcosahedronGeometry(.16,1);
 const trunk=new THREE.CylinderGeometry(.028,.045,.35,6);
 for(let i=0;i<13;i++){
  const theta=i*2.399963,rad=.33+.14*(i%5),x=Math.cos(theta)*rad*c.rx*.94,z=Math.sin(theta)*rad*c.rz*.9;
  if(!railClear(c.cx+x,c.cz+z,1.08))continue;
  const stick=new THREE.Mesh(trunk,wood);stick.position.set(x,.26,z);group.add(stick);
  const crown=new THREE.Mesh(treeCrown,i%2?light:grass);crown.position.set(x,.52,z);crown.scale.set(1.25,.8,1.1);group.add(crown);
 }
 for(let k=0;k<8;k++){
  const angle=k*2.399963,rad=.84+.035*Math.cos(k*3.7),x=Math.cos(angle)*rad*c.rx,z=Math.sin(angle)*rad*c.rz;
  if(!railClear(c.cx+x,c.cz+z,1.04))continue;
  const stone=new THREE.Mesh(new THREE.IcosahedronGeometry(.105,0),rock);
  stone.position.set(x,.11,z);stone.rotation.y=angle+.52;stone.scale.set(1.35+(k%3)*.18,.45+(k%3)*.08,1.1);group.add(stone);
 }
 const board=new THREE.Mesh(new THREE.BoxGeometry(.08,.55,.09),wood);board.position.set(-.8,.34,-.46);if(railClear(c.cx-.8,c.cz-.46,.95))group.add(board);
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=150;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#fff6da';ctx.fillRect(0,0,768,150);
 ctx.strokeStyle='#579a89';ctx.lineWidth=10;ctx.strokeRect(7,7,754,136);
 ctx.font='bold 55px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#286052';
 ctx.fillText('佳冬海岸 · 海豚觀察',384,72,730);
 const texture=new THREE.CanvasTexture(canvas);texture.colorSpace=THREE.SRGBColorSpace;
 const label=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthWrite:false,transparent:true}));
 label.position.set(0,1.34,0);label.scale.set(3.35,.65,1);group.add(label);
 return {group,coast:JIADONG_COAST};
}
