import * as THREE from 'three';
import {roundedGeometry,surfaceFinish} from './detail-materials.js';

// Game-fiction layout inspired by the county's documented 桌樂園 activity.
export const TABLETOP=Object.freeze({type:'memory',title:'桌樂園｜翻牌找朋友',instruction:'點翻兩張木牌，找出圖案相同的夥伴。共四組，不限時間。鍵盤可按 1–8。',count:4});
export const TABLETOP_ORDER=Object.freeze([0,2,1,3,1,0,3,2]);
export function initialTabletop(){return {first:null,second:null,miss:false,done:[],step:0,completed:false};}
export function tabletopTap(input,index){
 if(input.completed||!Number.isInteger(index)||index<0||index>=TABLETOP_ORDER.length||input.done.includes(index)||(!input.miss&&index===input.first))return input;
 if(input.miss||input.first===null)return {...input,first:index,second:null,miss:false};
 if(TABLETOP_ORDER[input.first]!==TABLETOP_ORDER[index])return {...input,second:index,miss:true};
 const done=[...input.done,input.first,index],step=done.length/2;
 return {first:null,second:null,miss:false,done,step,completed:step===TABLETOP.count};
}
const forms=['circle','triangle','square','star'];
export function createTabletopWorld(scene,onProgress){
 const root=new THREE.Group();root.name='內埔社福館｜桌樂園（遊戲縮景）';scene.add(root);
 scene.background=new THREE.Color('#d7e6dc');scene.fog=null;
 const material=(color,finish)=>{
  let m=new THREE.MeshStandardMaterial({color,roughness:.83,metalness:.03});
  if(finish)m=surfaceFinish(m,finish);return m;
 };
 const oak=material('#8d6748','timber'),edge=material('#553e31','timber'),floor=material('#ad9375','timber'),porcelain=material('#ddd1b7','plaster'),sage=material('#758d79','fabric'),dark=material('#4b655f'),rim=material('#b9a683','stone'),white=material('#eee3ce');
 const tablefelt=material('#607b70','fabric'),glass=material('#accdcc','glass'),frame=material('#6b7b69');
 const paint=['#ce8f62','#93a77d','#89aabb','#be8790'].map(c=>material(c,'timber'));
 const add=(p,g,m,x,y,z)=>{const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.receiveShadow=true;p.add(o);return o;};
 const cube=(p,w,h,d,m,x,y,z)=>add(p,new THREE.BoxGeometry(w,h,d),m,x,y,z);
 const group=(x,y,z)=>{const g=new THREE.Group();g.position.set(x,y,z);root.add(g);return g;};
 const unitBoard=roundedGeometry(.71,.105,.59,.067,2);
 const plaque=(text,x,y,z,width=2.6,height=.43)=>{
  const canvas=document.createElement('canvas');canvas.width=640;canvas.height=112;const g=canvas.getContext('2d');
  g.fillStyle='#425e52';g.fillRect(0,0,640,112);g.strokeStyle='#bdac88';g.lineWidth=8;g.strokeRect(5,5,630,102);
  g.fillStyle='#f9efe3';g.font='bold 45px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(text,320,58,600);
  const tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
  const sign=new THREE.Sprite(new THREE.SpriteMaterial({map:tex,depthWrite:false}));sign.position.set(x,y,z);sign.scale.set(width,height,1);root.add(sign);
 };
 cube(root,9.6,.18,7.12,floor,0,-.091,0);
 cube(root,9.6,3.1,.17,porcelain,0,1.55,-3.54);
 cube(root,.17,3.1,7.20,porcelain,-4.79,1.55,0);
 cube(root,.17,2.91,7.20,porcelain,4.79,1.45,0);
 for(let i=-5;i<=5;i++)cube(root,.028,.004,7.06,edge,i*.82,.002,0);
 for(const x of [-2.85,-.75,1.36,3.44]){
  cube(root,1.44,1.32,.085,frame,x,1.90,-3.428);
  cube(root,1.29,1.16,.051,glass,x,1.90,-3.367);
  cube(root,.034,1.23,.054,rim,x,1.90,-3.337);
  cube(root,1.35,.038,.05,rim,x,1.90,-3.337);
  for(let j=0;j<4;j++)cube(root,1.31,.033,.072,white,x,2.10+j*.10,-3.301);
 }
 const lightwash=new THREE.MeshBasicMaterial({color:'#f5dfaa',transparent:true,opacity:.11,depthWrite:false,side:THREE.DoubleSide});
 for(const x of [-2.75,-.45,1.8]){
  const patch=add(root,new THREE.PlaneGeometry(.74,2.9),lightwash,x,.014,-1.25);patch.rotation.set(-Math.PI/2,0,.27);
 }
 add(root,roundedGeometry(5.55,.05,3.79,.035,2),sage,0,.025,.30);
 // Shared tabletop with rounded corners, open edges, civic-library storage.
 add(root,roundedGeometry(4.1,.15,2.17,.072,3),oak,0,.93,.24);
 add(root,roundedGeometry(3.84,.024,1.92,.011,3),tablefelt,0,1.017,.24);
 for(const x of [-1.75,1.75])for(const z of [-.57,1.04])cube(root,.10,.79,.11,edge,x,.49,z);
 for(const x of [-1.03,1.03])for(const z of [-1.23,1.73]){
  const s=group(x,0,z);
  add(s,roundedGeometry(.56,.10,.46,.045,2),sage,0,.45,0);
  cube(s,.55,.45,.083,dark,0,.68,z<0?-.22:.22);
  for(const xx of [-.21,.21])for(const zz of [-.16,.16])cube(s,.052,.42,.052,edge,xx,.22,zz);
 }
 for(const x of [-3.94,3.94]){
  cube(root,.91,1.63,.45,oak,x,.82,-2.71);
  for(const y of [.35,.84,1.30]){
   cube(root,.93,.06,.50,edge,x,y,-2.68);
   for(let k=0;k<4;k++)cube(root,.113,.18,.23,paint[k],x-.27+k*.18,y+.17,-2.61);
  }
 }
 for(const x of [-3.37,3.35]){
  const pot=add(root,new THREE.CylinderGeometry(.22,.17,.38,10),rim,x,.21,2.19);
  for(let k=0;k<4;k++){
   const leaf=add(root,new THREE.SphereGeometry(.22,8,6),sage,x+.13*Math.cos(k*1.57),.53+k*.03,2.19+.13*Math.sin(k*1.57));leaf.scale.set(.63,1.18,.68);
  }
 }
 plaque('桌樂園 · 一起玩一起想',0,2.69,-3.30,3.28);
 plaque('四組圖案 · 不限時間',0,1.36,-2.04,2.15,.35);

 const pickables=[],tiles=[];
 let state=initialTabletop();
 for(let i=0;i<TABLETOP_ORDER.length;i++){
  const k=TABLETOP_ORDER[i],tile=group((i%4-1.5)*.86,1.082,i<4?-.21:.69);
  tile.userData.gameIndex=i;tile.userData.gameKind='tap';
  const shell=add(tile,unitBoard,oak,0,0,0);
  const lid=add(tile,roundedGeometry(.59,.027,.48,.012,2),edge,0,.059,0);
  cube(tile,.39,.015,.024,rim,0,.078,0).rotation.y=Math.PI/4;
  cube(tile,.39,.015,.024,rim,0,.078,0).rotation.y=-Math.PI/4;
  const glyphGeometry=k===0?new THREE.CylinderGeometry(.137,.137,.025,22):k===1?new THREE.CylinderGeometry(.169,.169,.025,3):k===2?new THREE.BoxGeometry(.215,.025,.215):new THREE.IcosahedronGeometry(.145,0);
  const flap=add(tile,roundedGeometry(.59,.025,.48,.012,2),white,0,-.063,0);
  const glyph=add(tile,glyphGeometry,paint[k],0,-.091,0);
  if(k===2)glyph.rotation.y=.26;
  tile.name='木牌 '+(i+1)+' '+forms[k];tiles.push(tile);pickables.push(tile);
 }
 return {spec:TABLETOP,root,pickables,drag:false,getState:()=>state,
   tap(index){const next=tabletopTap(state,index);if(next===state)return false;state=next;onProgress({state,spec:TABLETOP});return true;},
   drop:()=>false,move:()=>false,tick(t){
    const reduced=typeof window!=='undefined'&&window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    tiles.forEach((tile,i)=>{
     const face=state.done.includes(i)||state.first===i||state.second===i;
     const goal=face?Math.PI:0;
     tile.rotation.x=reduced?goal:tile.rotation.x+(goal-tile.rotation.x)*.21;
     tile.position.y=1.082+(reduced?0:Math.sin(tile.rotation.x)*.31);
    });
   },dispose(){}
 };
}
