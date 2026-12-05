import * as T from 'three';
import {fitRiverRows} from './river-ribbon-topology.js?v=v53';
import {makeGangkouRiver} from './gangkou-river-model.js?v=20261205-gangkou-course';
export function addGangkouRiver(scene,project,landAt,groundAt,{mobile=false}={}){
 const data=makeGangkouRiver(project),slices=data.profile(mobile?.17:.11);
 const stops=[-1,-.74,-.33,0,.33,.74,1],bank=new T.Color('#90a779'),sand=new T.Color('#b5b08d'),water=new T.Color('#418b8c'),deep=new T.Color('#317374'),mouth=new T.Color('#82bfb6'),col=new T.Color();
 const group=new T.Group();group.name='港口溪連續中下游與上游可辨段';scene.add(group);
 const clamp=x=>Math.max(0,Math.min(1,x));
 const heights=(x,z,d)=>landAt(x,z)==='main'?groundAt(x,z)+.092:d<3?T.MathUtils.lerp(-.714,.092,T.MathUtils.smoothstep(d,0,.38)):-.70;
 const sections=slices.map(s=>{const [x,z]=s.p,[nx,nz]=s.right,damp=Math.min(1,.15+s.d*1.35,.18+(data.route.length-s.d)*1.7);return stops.map(k=>{const spread=k*s.width*damp*(1+.065*Math.sin(s.d*8.5+.5));return [x+nx*spread,z+nz*spread];});});
 const fitted=fitRiverRows(sections,3,-1);
 const pos=[],rgb=[],index=fitted.faces;
 for(const [i,s] of slices.entries()){
  const [x,z]=s.p,[nx,nz]=s.right;
  const damp=Math.min(1,.15+s.d*1.35,.18+(data.route.length-s.d)*1.7),estuary=1-T.MathUtils.smoothstep(s.d,.2,2.2);
  const row=stops.length;
  for(const [j,k] of stops.entries()){
   const spread=k*s.width*damp*(1+.065*Math.sin(s.d*8.5+.5));
   const [px,pz]=fitted.rows[i][j],y=heights(px,pz,s.d);
   const scale=Math.abs(k);pos.push(px,y+(1-scale)*.017,pz);
   if(scale>.8)col.copy(sand).lerp(bank,.42);else if(scale>.55)col.copy(water).lerp(sand,.36);else col.copy(deep).lerp(water,scale*1.24);
   col.lerp(mouth,estuary*(1-scale)*.6).multiplyScalar(.96+.045*Math.sin(s.d*7.4+k));rgb.push(col.r,col.g,col.b);

  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeVertexNormals();
 const river=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 river.receiveShadow=true;group.add(river);
 return {group,samples:slices.length,topology:{narrowed:fitted.narrowed,omitted:fitted.omitted},riverMouth:slices[Math.floor(1.5/(mobile?.17:.11))]?.p,riverBend:slices[Math.floor(slices.length*.37)]?.p};
}
