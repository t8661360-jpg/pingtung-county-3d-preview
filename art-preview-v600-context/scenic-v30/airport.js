import * as THREE from 'three';
import {ISLANDS,insideIsland} from './islands.js';

// Stylized fictional airport on Hengchun island. Flights are game events, not live schedules.
const island=ISLANDS.find(i=>i.id==='hengchun');
export const AIRPORT={id:'hengchun-airport',name:'恆春幸福機場',x:island.cx+1.55,z:island.cz+1.15,runwayLength:2.8};
export const FLIGHT_CYCLE_MS=46000;
const mat=(color,extra={})=>new THREE.MeshStandardMaterial({color,roughness:.74,...extra});
export function flightPose(t){
 const cycle=((t%FLIGHT_CYCLE_MS)+FLIGHT_CYCLE_MS)%FLIGHT_CYCLE_MS;
 // Arrival: approach from sea, descend and taxi. Departure: accelerate and climb.
 if(cycle<14000){const u=cycle/14000;return {phase:'landing',z:4.8-5.85*u,y:.72+Math.pow(1-u,2)*4.4,visible:true};}
 if(cycle<21000)return {phase:'taxi',z:-1.05+1.7*((cycle-14000)/7000),y:.72,visible:true};
 if(cycle<26000)return {phase:'waiting',z:.65,y:.72,visible:true};
 if(cycle<41000){const u=(cycle-26000)/15000;return {phase:'takeoff',z:.65-5.6*u,y:.72+Math.pow(Math.max(0,(u-.22)/.78),1.7)*5.0,visible:true};}
 return {phase:'hidden',z:-5,y:4,visible:false};
}
export function mountAirport(world){
 const airport=new THREE.Group();airport.name='恆春幸福機場';airport.position.set(AIRPORT.x,0,AIRPORT.z);world.add(airport);
 const asphalt=mat(0x6f8385),stripe=mat(0xfaf5df),grass=mat(0x92bc82),wall=mat(0xffe8cb),roof=mat(0x5b9996),glass=mat(0x87c7d5,{metalness:.15,roughness:.26}),orange=mat(0xf0ae71),metal=mat(0x6e8a95,{metalness:.3}),dark=mat(0x384c56),green=mat(0x4c9d78);
 const add=(p,geo,m,x=0,y=0,z=0)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o};
 const box=(p,w,h,d,m,x=0,y=0,z=0)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 // Runway aligned north/south. Elevated painted surface avoids cutting island walkability.
 box(airport,.69,.045,AIRPORT.runwayLength,asphalt,0,.18,0);
 for(let k=-5;k<=5;k++)box(airport,.045,.007,.14,stripe,0,.208,k*.23);
 for(const x of [-.30,.30])for(let k=-6;k<=6;k++)box(airport,.028,.008,.09,stripe,x,.21,k*.2);
 for(const z of [-1.16,1.16])for(const x of [-.21,-.1,.1,.21])box(airport,.055,.009,.13,stripe,x,.21,z);
 // Terminal is offset from runway and faces the apron.
 box(airport,.78,.46,.63,wall,1.02,.38,.22);
 box(airport,.88,.09,.74,roof,1.02,.66,.22);
 for(const z of [-.02,.19,.4])box(airport,.028,.21,.13,glass,.615,.41,z);
 box(airport,.23,.26,.03,glass,1.02,.36,.54);
 box(airport,.28,.045,.45,asphalt,.57,.19,.2);
 // Control tower with glass observation cabin and beacon.
 box(airport,.25,.88,.25,wall,1.5,.55,-.63);
 box(airport,.46,.24,.46,glass,1.5,1.1,-.63);
 box(airport,.52,.08,.52,roof,1.5,1.27,-.63);
 const beacon=add(airport,new THREE.SphereGeometry(.07,10,7),orange,1.5,1.36,-.63);
 // Apron hangar, parked service cart, runway lights and wind sock.
 box(airport,.64,.37,.52,wall,1.58,.34,1.48);
 box(airport,.72,.08,.62,roof,1.58,.56,1.48);
 box(airport,.46,.25,.025,glass,1.58,.31,1.21);
 box(airport,.17,.11,.25,orange,.78,.26,1.18);
 for(const x of [-.34,.34])for(let k=-5;k<=5;k++){
  const lamp=add(airport,new THREE.SphereGeometry(.025,7,5),k>2?orange:glass,x,.24,k*.25);
  lamp.material.emissive=new THREE.Color(k>2?0x51310c:0x163f45);
 }
 box(airport,.035,.55,.035,metal,1.97,.46,-.92);
 const windsock=add(airport,new THREE.ConeGeometry(.13,.4,7),orange,2.14,.74,-.92);
 windsock.rotation.z=-Math.PI/2;
 // Luggage trolley and palm-like landscaping.
 box(airport,.24,.13,.16,orange,1.31,.25,.79);
 for(const x of [.71,1.62]){
  add(airport,new THREE.CylinderGeometry(.035,.05,.42,7),metal,x,.38,1.12);
  add(airport,new THREE.SphereGeometry(.18,9,6),green,x,.65,1.12);
 }
 // A lightweight three-dimensional aircraft, separate from the airport static geometry.
 const airplane=new THREE.Group();world.add(airplane);airplane.name='恆春起降飛機';
 add(airplane,new THREE.CapsuleGeometry(.12,.55,4,8),wall,0,0,0).rotation.x=Math.PI/2;
 box(airplane,.92,.045,.18,roof,0,-.035,0);
 box(airplane,.38,.025,.12,roof,0,.015,.37);
 box(airplane,.055,.19,.11,orange,0,.12,.41);
 add(airplane,new THREE.SphereGeometry(.075,9,7),glass,0,.075,-.31);
 for(const x of [-.32,.32]){const engine=add(airplane,new THREE.CylinderGeometry(.055,.055,.19,8),metal,x,-.12,-.02);engine.rotation.x=Math.PI/2;}
 const wheelMat=dark;
 for(const [x,z] of [[-.13,.12],[.13,.12],[0,-.28]]){const wheel=add(airplane,new THREE.CylinderGeometry(.045,.045,.035,8),wheelMat,x,-.19,z);wheel.rotation.z=Math.PI/2;}
 // Airport identification sign uses the same low-cost sprite technique as the stations.
 const c=document.createElement('canvas');c.width=384;c.height=96;const ctx=c.getContext('2d');
 ctx.fillStyle='#fff4dc';ctx.fillRect(0,0,384,96);ctx.fillStyle='#2c6767';ctx.font='bold 36px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('✈ 恆春幸福機場',192,48);
 const texture=new THREE.CanvasTexture(c);texture.colorSpace=THREE.SRGBColorSpace;
 const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:texture,depthWrite:false}));sign.position.set(1.05,1.55,.5);sign.scale.set(2.2,.55,1);airport.add(sign);
 return {group:airport,airplane,update(t){
  const p=flightPose(t);airplane.visible=p.visible;
  if(!p.visible)return;
  airplane.position.set(AIRPORT.x,p.y,AIRPORT.z+p.z);
  airplane.rotation.set(p.phase==='landing'?-.12:p.phase==='takeoff'?.13:0,0,0);
  beacon.material.emissive=new THREE.Color(Math.floor(t/650)%2?0x8a4e12:0x000000);
 }};
}
