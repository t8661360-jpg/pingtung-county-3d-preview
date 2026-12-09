import * as T from 'three';
import {BAY_BIKE,BAY_BIKE_MARKERS} from './bay-bike-model.js';
import {hasClearFootprint} from './county-world-model.js';
export const WETLAND={
 name:'崎峰濕地',species:'高蹺鴴',source:'https://www.dbnsa.gov.tw/zh-TW/attraction/AttractionPage?a=194',
 point:BAY_BIKE_MARKERS.find(m=>m.name==='崎峰濕地')?.point??[25,32]
};
export function mountBayWetland(scene){
 const group=new T.Group();scene.add(group);
 const mats=new Map();
 const mat=c=>{if(!mats.has(c))mats.set(c,new T.MeshStandardMaterial({color:c,roughness:.82}));return mats.get(c);};
 const mesh=(g,c,x,y,z,p=group)=>{const o=new T.Mesh(g,mat(c));o.position.set(x,y,z);p.add(o);return o;};
 const box=(a,b,c,color,x,y,z,p)=>mesh(new T.BoxGeometry(a,b,c),color,x,y,z,p);
 const rod=(a,b,r,c,p=group)=>{
  const v=new T.Vector3(...b).sub(new T.Vector3(...a)),o=mesh(new T.CylinderGeometry(r,r,v.length(),6),c,0,0,0,p);
  o.position.copy(new T.Vector3(...a).addScaledVector(v,.5));
  o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),v.normalize());
 };
 // Round, terraced mudflat separated from the cycle lane, not an island or a public footpath map.
 const outline=[[19.8,25.2],[21.4,24.0],[23.6,24.4],[24.1,26.0],[23.0,27.4],[21.0,28.5],[19.5,27.6],[18.7,26.4]];
 const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)));
 const mud=new T.ShapeGeometry(shape);mud.rotateX(-Math.PI/2);
 mesh(mud,'#9dbc9b',0,.025,0);
 for(const [x,z,rx,rz] of [[19.7,25.3,.9,.45],[22.3,26.8,1.35,.52],[21.45,24.65,.84,.4]]){
  const pond=mesh(new T.CircleGeometry(1,26),'#74b7bb',x,.035,z);
  pond.rotation.x=-Math.PI/2;pond.scale.set(rx,rz,1);
 }
 const range=[{points:BAY_BIKE.points,halfWidth:.61,buffer:.27}];
 for(let k=0;k<23;k++){
  const x=19.3+(k*19%21)*.20,z=24.3+(k*17%19)*.20;
  if(!hasClearFootprint([x,z],.19,range))continue;
  for(let j=0;j<3;j++)rod([x,0,z],[x+(j-1)*.13,.25+((k+j)%5)*.08,z+.08],.024,k%3?'#3f8262':'#557953');
 }
 const tower=[20.5,28.4];
 if(hasClearFootprint(tower,.98,range)){
  const [x,z]=tower;
  for(const [dx,dz] of [[-.59,-.47],[.59,-.47],[-.59,.47],[.59,.47]])rod([x+dx,.035,z+dz],[x+dx,1.6,z+dz],.055,'#82614c');
  box(1.6,.13,1.34,'#b79169',x,1.24,z);
  box(1.81,.11,1.56,'#6d7960',x,1.7,z);
  for(let k=0;k<6;k++){
   const y=.14+k*.17,stairZ=z+.60+(5-k)*.16;
   box(.64,.085,.18,'#a98766',x-.32,y,stairZ);
   if(k%2===0)for(const dx of [-.58,-.07])rod([x+dx,-.14,stairZ],[x+dx,y-.018,stairZ],.035,'#81624d');
  }
  box(.91,.38,.48,'#a48d67',x-.33,-.05,z+1.40);
  for(const dx of [-.72,.72])rod([x+dx,1.39,z-.62],[x+dx,1.39,z+.62],.035,'#c0a280');
 }
 const plover=new T.Group();group.add(plover);
 for(const x of [-.071,.07]){rod([x,.025,0],[x,.3,-.032],.017,'#d78191',plover);rod([x,.028,0],[x,.026,.075],.015,'#d78191',plover);}
 mesh(new T.SphereGeometry(.12,11,8),'#fff4e5',0,.335,0,plover).scale.set(.91,.78,1.35);
 mesh(new T.SphereGeometry(.11,11,8),'#263839',0,.38,-.028,plover).scale.set(.88,.66,1.28);
 mesh(new T.SphereGeometry(.077,10,8),'#fff3e8',0,.45,.095,plover);
 rod([0,.435,.13],[.002,.43,.295],.012,'#283936',plover);
 let t=0;
 function frame(dt){
  t+=dt;
  plover.position.set(20.8+Math.sin(t*.35)*.17,.03,25.4+Math.cos(t*.31)*.11);
  plover.rotation.y=Math.PI*.68+Math.sin(t*.39)*.32;
 }
 return {group,frame,materials:mats};
}
