import * as T from 'three';
import {sampleRoute} from './county-world-model.js';
export function addFangshanRailEntry(scene,route,portalAt){
 // Recess the visible entrance along the existing tunnel corridor to the
 // first higher sampled ridge; the source railway and station do not move.
 const interiorOffset=.83;
 const p=sampleRoute(route,portalAt+.08+interiorOffset);if(!p)return null;
 const group=new T.Group();group.name='枋山以東南迴線入山口（遊戲縮景）';group.rotation.y=p.heading;group.position.set(p.x,0,p.z);scene.add(group);
 const throat=.58,opening=1.14,spring=1.36,crown=2.53;
 const shadow=new T.Shape();
 shadow.moveTo(-opening,-.05);shadow.lineTo(opening,-.05);shadow.lineTo(opening,spring);
 shadow.absellipse(0,spring,opening,crown-spring,0,Math.PI,false,0);
 shadow.lineTo(-opening,-.05);shadow.closePath();
 const darkness=new T.Mesh(new T.ShapeGeometry(shadow),new T.MeshBasicMaterial({color:'#242e2a',side:T.FrontSide}));darkness.position.z=3.45;darkness.rotation.y=Math.PI;group.add(darkness);
 const interiorFloor=new T.Mesh(new T.PlaneGeometry(2.27,2.52),new T.MeshStandardMaterial({color:'#384039',roughness:1}));
 interiorFloor.rotation.x=-Math.PI/2;interiorFloor.position.set(0,-.012,throat+1.60);interiorFloor.receiveShadow=true;group.add(interiorFloor);
 // No lip or liner at the face. The dark liner begins beyond the
 // cut, so an orbit cannot reveal a second freestanding outline.
 const intrados=new T.Path();
 intrados.moveTo(-opening,-.04);intrados.lineTo(-opening,spring);
 intrados.absellipse(0,spring,opening,crown-spring,Math.PI,0,true,0);
 intrados.lineTo(opening,-.04);
 const railWall=intrados.getPoints(36),vertices=[],ix=[];
 for(const depth of [1.46,1.90,2.70,3.51])for(const v of railWall)vertices.push(v.x*.98,v.y*.99,depth);
 for(let j=0;j<3;j++)for(let i=0;i<railWall.length-1;i++){
  const a=j*railWall.length+i,b=a+railWall.length;ix.push(a,b,a+1,a+1,b,b+1);
 }
 const linerGeo=new T.BufferGeometry();linerGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));linerGeo.setIndex(ix);linerGeo.computeVertexNormals();
 const liner=new T.Mesh(linerGeo,new T.MeshBasicMaterial({color:'#303b30',side:T.DoubleSide}));group.add(liner);
 // A shaped retaining wall covers the cut-to-liner joint; it is not a
 // freestanding rectangle or a second hill. The shoulders roll into DSM.
 function fittedShoulders(base,ground,reliefMaterial){
  const sin=Math.sin(p.heading),cos=Math.cos(p.heading);
  const world=(x,z)=>[p.x+x*cos+z*sin,p.z-x*sin+z*cos];
  const yAt=(f,x,z)=>f(...world(x,z));
  const paint=new T.Color('#9db87d'), grass=new T.Color('#739865'), upper=new T.Color('#567963'), cutShade=new T.Color('#52644a'), c=new T.Color();
  const span=91,slices=[-3.10,-2.85,-2.60,-2.35,-2.10,-1.85,-1.60,-1.35,-1.10,-.85,-.60,-.36,-.14,-.065,.08,.25,.45,.56,.61,.645,.68,.72,.77,.82,.86,.91,1.16,1.42,1.67,1.92,2.20,2.50,2.86,3.22,3.59,3.99,4.41,4.85,5.30,5.77,6.29,6.83,7.49,8.5,9.75,11,12.4,14,15.8,17.6,20,22,24];
  const n=span,t=Array.from({length:n},(_,i)=>T.MathUtils.lerp(-4.20,4.42,i/(span-1)));
  const surface=(x0,z)=>{
   const f=T.MathUtils.smoothstep(z,0,7.5),x=x0*(1+1.16*f);
   const side=Math.abs(x0);
   const source=yAt(base,x,z),detail=yAt(ground,x,z);
   const weight=T.MathUtils.smoothstep(z,2.33,4.84)*(1-T.MathUtils.smoothstep(z,5.1,8.2))*(1-T.MathUtils.smoothstep(side,1.3,3.5));
   const ref=source+Math.max(0,Math.min(.20,detail-source))*weight;
   // Keep the far hillside and put the rail at the foot of a recessed
   // rock cut. Only the actual crown area needs structural cover. A soft
   // graded cut replaces the independent domed profile in front.
   const corridor=1-T.MathUtils.smoothstep(side,1.30,2.80);
   const approachDepth=T.MathUtils.smoothstep(z,-3.05,-.75)*(1-T.MathUtils.smoothstep(z,throat-.18,throat+.12));
   const approach=ref*(1-corridor*approachDepth);
   // Seal the bore into the land. The forward lip is short; the rear
   // grade fades into the existing hill rather than ending in a box.
   // The center of the cut sits behind the tongues of the surrounding slope.
   // On each side, terrain begins lower and shallower toward the valley floor.
   const shoulderEdge=T.MathUtils.smoothstep(side,.65,2.5);
   const flankShift=-1.95*shoulderEdge;
   const harmonic=.34*Math.sin(x0*.89)+.12*Math.sin(x0*1.97);
   const start=throat-.36+flankShift+harmonic;
   const centerShift=.78*T.MathUtils.smoothstep(z,.1,5)+.21*Math.sin((z-1)*.48);
   const lateral=Math.abs(x0-centerShift);
   const tail=T.MathUtils.smoothstep(z,8.8,24);
   const width=T.MathUtils.lerp(3.65,4.15,f);
   const lateralGrade=Math.pow(Math.max(0,1-(lateral/width)**2),1.5);
   const shoulder=(2.67+.13*Math.cos(x0*.78+z*.29)+.36*f)*lateralGrade*(1-.85*tail);
   // Maintain the curved bore clearance only while the train is visible,
   // without extending a flat roof-width plateau into the higher ridge.
   const saveArch=(z<3.70&&lateral<1.45)?(spring+(crown-spring)*Math.sqrt(Math.max(0,1-(lateral/1.22)**2))+.14)*(1-T.MathUtils.smoothstep(z,2.78,3.70)):0;
   const blendRadius=.22,diff=Math.abs(shoulder-saveArch);
   const roll=Math.max(blendRadius-diff,0)/blendRadius;
   const cover=(Math.max(shoulder,saveArch)+roll*roll*blendRadius*.25+.055*Math.sin(z*.92+x0*1.06))*T.MathUtils.smoothstep(z,start,start+1.67+1.24*shoulderEdge);
   const k=.16,d=Math.abs(approach-cover);
   const w=Math.max(k-d,0)/k;
   const core=Math.max(approach,cover)+w*w*k*.25*T.MathUtils.smoothstep(z,-1,.6);
   // Blend to exactly the common terrain at the rectangular grid edge.
   // The bore and its opening remain fully opaque and physically unchanged.
   const apronSeam=Math.min(x0+4.20,4.42-x0,(z+3.10)*.9,(24-z)*.7);
   const opacity=T.MathUtils.smoothstep(apronSeam,0,1.1);
   const y=T.MathUtils.lerp(source,core,opacity);
   return [x,y,opacity];
  };
  // Keep all of the inner back face below the local visible hillside.
  // Scaling a solid panel up would put the top edge outside the terrain.
  const grade=(x,z)=>surface(x/(1+1.16*T.MathUtils.smoothstep(z,0,7.5)),z)[1];
  const shadowVertices=darkness.geometry.attributes.position;
  for(let i=0;i<shadowVertices.count;i++){
   const x=shadowVertices.getX(i),y=shadowVertices.getY(i);
   shadowVertices.setY(i,Math.min(y,Math.max(.1,grade(-x,darkness.position.z)-.10)));
  }
  shadowVertices.needsUpdate=true;
  darkness.geometry.computeBoundingSphere();
  const linerVertices=linerGeo.attributes.position;
  for(let i=0;i<linerVertices.count;i++){
   const x=linerVertices.getX(i),y=linerVertices.getY(i),z=linerVertices.getZ(i);
   const clamp=T.MathUtils.smoothstep(z,1.68,2.34);
   linerVertices.setY(i,T.MathUtils.lerp(y,Math.min(y,Math.max(.1,grade(x,z)-.075)),clamp));
  }
  linerVertices.needsUpdate=true;
  linerGeo.computeBoundingSphere();
  const xyz=[],rgb=[],tri=[],clip=[];
  const slot=(x,y,z)=>{
   const arch=spring+(crown-spring)*Math.sqrt(Math.max(0,1-(x/opening)**2));
   const localCeiling=arch*(1-T.MathUtils.smoothstep(z,2.63,3.28));
   return Math.max(Math.abs(x)-opening*.984,throat-1.05-z,z-3.27,y-localCeiling);
  };
  const cuts=new Map();
  function cut(a,b){
   const key=a<b?a+":"+b:b+":"+a;if(cuts.has(key))return cuts.get(key);
   const t=clip[a]/(clip[a]-clip[b]), v=xyz.length/3;
   for(let j=0;j<3;j++) xyz.push(T.MathUtils.lerp(xyz[a*3+j],xyz[b*3+j],t));
   for(let j=0;j<4;j++) rgb.push(T.MathUtils.lerp(rgb[a*4+j],rgb[b*4+j],t));
   clip.push(0);cuts.set(key,v);return v;
  }
  function clipFace(ids){
   const out=[];
   for(let i=0;i<3;i++){const a=ids[i],b=ids[(i+1)%3],openA=clip[a]<0,openB=clip[b]<0;if(!openA)out.push(a);if(openA!==openB)out.push(cut(a,b));}
   for(let j=1;j+1<out.length;j++)tri.push(out[0],out[j],out[j+1]);
  }
  for(const [i,z] of slices.entries()) for(const [j,x0] of t.entries()){
   const [x,y,opacity]=surface(x0,z);
   xyz.push(x,y,z);clip.push(slot(x,y,z));
   const [wx,wz]=world(x,z),shade=.5+.17*Math.sin(wx*.87+wz*.52)+.15*Math.sin(wx*1.6-wz*1.17);
   c.copy(paint).lerp(grass,T.MathUtils.smoothstep(y,.07,1.2)*(.62+.31*shade))
    .lerp(upper,T.MathUtils.smoothstep(y,1.9,4.4)*.53);
   const q=slot(x,y,z);
   const insideShade=(1-T.MathUtils.smoothstep(Math.abs(q),.04,.24))*T.MathUtils.smoothstep(z,.36,1.33)*(1-T.MathUtils.smoothstep(z,2.24,2.91));
   c.lerp(cutShade,.48*insideShade);
   rgb.push(c.r,c.g,c.b,opacity);
  }
  const end=n*slices.length;
  for(let i=n;i<end;i++)if(i%n){
   const a=i,b=i-n;
   clipFace([b-1,a-1,b]);clipFace([b,a-1,a]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setIndex(tri);g.computeVertexNormals();
  const skirt=reliefMaterial?.clone()??new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide});
  skirt.transparent=true;skirt.alphaHash=false;skirt.depthWrite=true;
  skirt.polygonOffset=true;skirt.polygonOffsetFactor=-.5;skirt.polygonOffsetUnits=-.5;
  const cover=new T.Mesh(g,skirt);cover.name='無縫山坡接入隧道';cover.receiveShadow=true;group.add(cover);
  const terrainHeight=(x,z)=>{
   const X=x-p.x,Z=z-p.z,u=X*cos-Z*sin,v=X*sin+Z*cos;
   if(v<-3.10||v>24||v<throat+.08&&Math.abs(u)<1.30)return 0;
   const scale=1+1.16*T.MathUtils.smoothstep(v,0,7.5),t=u/scale,tLeft=-4.2,tRight=4.42;
   return t<tLeft||t>tRight?0:surface(t,v)[1];
  };
  terrainHeight.triangles=tri.length/3;
  return terrainHeight;
 }
 return {fittedShoulders,coverDepth:throat,renderEnd:interiorOffset+3.44,point:[p.x,p.z],direction:p.heading,approach:[-10*Math.sin(p.heading)-5*Math.cos(p.heading),-10*Math.cos(p.heading)+5*Math.sin(p.heading)]};
}
