import * as T from 'three';
import {locateEstuary,estuaryHeight,estuaryCutRing} from './shore-transition-model.js?v=v532';
import {fitRiverRows} from './river-ribbon-topology.js?v=v53';
import {makeGangkouRiver} from './gangkou-river-model.js?v=20261205-gangkou-course';
export function addGangkouRiver(scene,project,landAt,groundAt,{mobile=false,shoreAt=(x,z)=>landAt(x,z)==='main',clear=()=>true}={}){
 const data=makeGangkouRiver(project),slices=data.profile(mobile?.17:.11);
 const stops=[-1,-.74,-.33,0,.33,.74,1],bank=new T.Color('#90a779'),sand=new T.Color('#b5b08d'),water=new T.Color('#418b8c'),deep=new T.Color('#317374'),mouth=new T.Color('#82bfb6'),col=new T.Color();
 const group=new T.Group();group.name='港口溪連續中下游與上游可辨段';scene.add(group);
 const crossing=locateEstuary(slices,shoreAt);
 const sections=slices.map(s=>{const [x,z]=s.p,[nx,nz]=s.right,damp=Math.min(1,.15+s.d*1.35,.18+(data.route.length-s.d)*1.7);return stops.map(k=>{const spread=k*s.width*damp*(1+.065*Math.sin(s.d*8.5+.5));return [x+nx*spread,z+nz*spread];});});
 const fitted=fitRiverRows(sections,3,-1);
 const mouthRing=estuaryCutRing(fitted.rows,slices,crossing,clear),mouthCut=mouthRing.length?crossing:null;
 const pos=[],rgb=[],index=fitted.faces;
 for(const [i,s] of slices.entries()){
  const [x,z]=s.p,[nx,nz]=s.right;
  const damp=Math.min(1,.15+s.d*1.35,.18+(data.route.length-s.d)*1.7),estuary=1-T.MathUtils.smoothstep(s.d,.2,2.2);
  const row=stops.length;
  for(const [j,k] of stops.entries()){
   const spread=k*s.width*damp*(1+.065*Math.sin(s.d*8.5+.5));
   const [px,pz]=fitted.rows[i][j],scale=Math.abs(k),onLand=shoreAt(px,pz);
   const y=estuaryHeight(s.d,groundAt(px,pz),onLand,scale,mouthCut);pos.push(px,y+(onLand?(1-scale)*.008:0),pz);
   if(scale>.8)col.copy(sand).lerp(bank,.42);else if(scale>.55)col.copy(water).lerp(sand,.36);else col.copy(deep).lerp(water,scale*1.24);
   col.lerp(mouth,estuary*(1-scale)*.6).multiplyScalar(.96+.045*Math.sin(s.d*7.4+k));rgb.push(col.r,col.g,col.b);

  }
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(index);g.computeVertexNormals();
 const river=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.86,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));
 river.receiveShadow=true;group.add(river);
 return {group,samples:slices.length,mouthRing,estuary:{shoreDistance:crossing?.distance??null,shorePoint:crossing?.point??null,cutVertices:mouthRing.length,mode:'modeled-shore-transition'},topology:{narrowed:fitted.narrowed,omitted:fitted.omitted},riverMouth:slices[Math.floor(1.5/(mobile?.17:.11))]?.p,riverBend:slices[Math.floor(slices.length*.37)]?.p};
}
