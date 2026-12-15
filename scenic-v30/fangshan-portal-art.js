import {firstBoreProfile} from './first-bore-model-v596.js';
import * as T from 'three';
import {TRANSPORT_STYLE} from './unified-transport-scale.js?v=v537';
import {sampleRoute} from './county-world-model.js';
import {geo} from './county-geography.js?v=v579';
import {portalFrame} from './fangshan-rail-continuation.js?v=20261205-fangshan-continuation';
import {portalMeshSupport} from './fangshan-portal-support-v580.js';
import {tunnelTrainHandoff} from './train-occlusion-v596.js';
export function addFangshanRailEntry(scene,route,portalAt){
 // Pin the front rim to the same control point as the track. Keep the
 // dark screen inside the tunnel and the liner overlap hidden behind it.
 const p=portalFrame(geo),entry=sampleRoute(route,portalAt);
 if(!entry||Math.hypot(entry.x-p.x-p.front*Math.sin(p.heading),entry.z-p.z-p.front*Math.cos(p.heading))>1e-6)
  throw Error('Fangshan west portal does not match the game track');
 const renderEnd=p.length-.08;
 const group=new T.Group();group.name='枋山以東南迴線入山口（遊戲縮景）';group.rotation.y=p.heading;group.position.set(p.x,0,p.z);scene.add(group);
 // Match the first bore at the current train scale, preserving the OSM west end.
 const miniatureScale=TRANSPORT_STYLE.railScale;
 const handoff=tunnelTrainHandoff(p,miniatureScale);
 if(!handoff)throw Error('Invalid Fangshan train handoff');
 // This is a local bore mask, not a half-plane hiding trains elsewhere in
 // the county. Only the mapped rail segment after this portal may use it.
 handoff.occlusion.startAt=portalAt;
 const section=firstBoreProfile(TRANSPORT_STYLE);
 if(!section)throw Error('Fangshan portal cannot clear current train profile');
 const {half:opening,spring,crown,outer}=section;
 const front=p.front,throat=front+.018,linerStart=front+.064;

 const shadow=new T.Shape();
 shadow.moveTo(-opening,-.05);shadow.lineTo(opening,-.05);shadow.lineTo(opening,spring);
 shadow.absellipse(0,spring,opening,crown-spring,0,Math.PI,false,0);
 shadow.lineTo(-opening,-.05);shadow.closePath();
 const darkness=new T.Mesh(new T.ShapeGeometry(shadow),new T.MeshBasicMaterial({color:'#242e2a',side:T.FrontSide}));darkness.position.z=p.front+renderEnd+.01;darkness.rotation.y=Math.PI;group.add(darkness);
 // V5.14: cover the previously exposed interval between the arch and
 // interior sleeve. This is a miniature material/mesh correction, not a
 // surveyed tunnel cross-section. Keep the source route and rail height.
 const linerEnd=3.51;
 // Lift the floor just above the meadow, below the sleepers. Fade into the bore.
 const floorStart=p.front,floorEnd=darkness.position.z,floorLength=floorEnd-floorStart;
 const interiorFloor=new T.Mesh(new T.PlaneGeometry(opening*2,floorLength),new T.MeshStandardMaterial({vertexColors:true,roughness:1}));
 const near=new T.Color('#66665a').toArray(),far=new T.Color('#242e2a').toArray();
 interiorFloor.geometry.setAttribute('color',new T.Float32BufferAttribute([...near,...near,...far,...far],3));
 interiorFloor.rotation.x=-Math.PI/2;interiorFloor.position.set(0,.005,floorStart+floorLength/2);interiorFloor.receiveShadow=true;group.add(interiorFloor);
 // Open-bottom sleeve starts at the rear edge of the concrete arch.
 // Do not create an opaque panel or threshold across the entrance.
 const intrados=new T.Path();
 intrados.moveTo(-opening,-.04);intrados.lineTo(-opening,spring);
 intrados.absellipse(0,spring,opening,crown-spring,Math.PI,0,true,0);
 intrados.lineTo(opening,-.04);
 const railWall=intrados.getPoints(40),vertices=[],ix=[];
 const linerSections=[linerStart,.96,1.22,1.46,1.90,2.70,linerEnd];
 for(const depth of linerSections)for(const v of railWall)vertices.push(v.x,v.y,depth);
 for(let j=0;j<linerSections.length-1;j++)for(let i=0;i<railWall.length-1;i++){
  const a=j*railWall.length+i,b=a+railWall.length;ix.push(a,b,a+1,a+1,b,b+1);
 }
 const linerGeo=new T.BufferGeometry();linerGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));linerGeo.setIndex(ix);linerGeo.computeVertexNormals();
 const liner=new T.Mesh(linerGeo,new T.MeshStandardMaterial({color:'#303733',roughness:1,side:T.DoubleSide}));liner.name='枋山隧道連續內襯（微縮示意）';group.add(liner);
 // Reject inverted depth ordering or accidental missing/extra index spans.
 if(linerSections.some((d,i)=>i>0&&d<=linerSections[i-1])||ix.length!==(linerSections.length-1)*(railWall.length-1)*6)throw new Error('Fangshan portal liner topology regression');
 // An explicitly miniature engineered portal, not an as-built architectural survey.
 // The opening must clear the scaled train; the outer arch is embedded in the
 // same fitted mountain, rather than a decorative freestanding tunnel box.
 const rimWidth=outer-opening,outerTop=crown+rimWidth;
 // Open-bottom ring made from a consistent arch strip: no threshold across the track.
 const profile=railWall,rimV=[],rimI=[];
 for(const z of [front,linerStart])for(const v of profile){
   const nx=v.y<spring?(v.x<0?-1:1):v.x/opening;
   const ny=v.y<spring?0:(v.y-spring)/(crown-spring);
   const n=Math.hypot(nx,ny)||1;
   rimV.push(v.x,v.y,z,v.x+rimWidth*nx/n,v.y+rimWidth*ny/n,z);
 }
 const stride=profile.length*2;
 for(let i=0;i<profile.length-1;i++){
  const a=i*2,b=a+2;
  rimI.push(a,b,a+1,a+1,b,b+1,stride+a,stride+a+1,stride+b,stride+a+1,stride+b+1,stride+b,
    a,stride+a,b,b,stride+a,stride+b,a+1,b+1,stride+a+1,b+1,stride+b+1,stride+a+1);
 }
 const ringGeo=new T.BufferGeometry();ringGeo.setAttribute('position',new T.Float32BufferAttribute(rimV,3));ringGeo.setIndex(rimI);ringGeo.computeVertexNormals();
 const rim=new T.Mesh(ringGeo,new T.MeshStandardMaterial({color:'#aaa99b',roughness:.94,side:T.DoubleSide}));rim.name='枋山隧道混凝土拱圈（微縮示意）';rim.castShadow=true;rim.receiveShadow=true;
 rim.userData.tunnelInnerRanges=Array.from({length:profile.length-1},(_,i)=>[i*24+12,6]);group.add(rim);
 // A shaped retaining wall covers the cut-to-liner joint; it is not a
 // freestanding rectangle or a second hill. The shoulders roll into DSM.
 function fittedShoulders(base,ground,reliefMaterial){
  const sin=Math.sin(p.heading),cos=Math.cos(p.heading);
  const world=(x,z)=>[p.x+x*cos+z*sin,p.z-x*sin+z*cos];
  const yAt=(f,x,z)=>f(...world(x,z));
  const paint=new T.Color('#a9b878'), grass=new T.Color('#739551'), upper=new T.Color('#305f47'), cutShade=new T.Color('#8e8876'), c=new T.Color();
  const slices=[-3.10,-2.85,-2.60,-2.35,-2.10,-1.85,-1.60,-1.35,-1.10,-.85,-.60,-.36,-.14,-.065,.08,.25,.38,.44,.48,.50,.51,.52,.53,.54,.55,.56,.57,.58,.59,.60,.61,.645,.68,.72,.77,.82,.86,.91,1.16,1.42,1.67,1.92,2.20,2.50,2.86,3.22,3.59,3.99,4.41,4.85,5.30,5.77,6.29,6.83,7.49,8.5,9.75,11,12.4,14,15.8,17.6,20,22,24];
  // Give the narrow arch its own dense cut, keeping the outer terrain grid.
  const t=Array.from({length:91},(_,i)=>T.MathUtils.lerp(-4.20,4.42,i/90)).filter(x=>Math.abs(x)>.34);
  for(let i=-32;i<=32;i++)t.push(i*.01);
  t.sort((a,b)=>a-b);
  const n=t.length;
  // Track the curved approach, not the straight axis extended out of the bore.
  const approachLine=route.points.map(([x,z])=>[(x-p.x)*cos-(z-p.z)*sin,(x-p.x)*sin+(z-p.z)*cos])
   .filter(([x,z])=>Math.abs(x)<2&&z>=-4&&z<=.52);
  function lateralToRail(x,z){
   for(let i=1;i<approachLine.length;i++){
    const [u,v]=approachLine[i-1],[a,b]=approachLine[i];
    if(v<=z&&z<=b&&b>v)return Math.abs(x-u-(a-u)*(z-v)/(b-v));
   }
   return Math.abs(x);
  }
  const surface=(x0,z)=>{
   const f=T.MathUtils.smoothstep(z,0,7.5),x=x0*(1+1.16*f);
   const side=Math.abs(x0);
   const source=yAt(base,x,z),detail=yAt(ground,x,z);
   const weight=T.MathUtils.smoothstep(z,2.33,4.84)*(1-T.MathUtils.smoothstep(z,5.1,8.2))*(1-T.MathUtils.smoothstep(side,1.3,3.5));
   const ref=source+Math.max(0,Math.min(.20,detail-source))*weight;
   // Keep the far hillside and put the rail at the foot of a recessed
   // rock cut. Only the actual crown area needs structural cover. A soft
   // graded cut replaces the independent domed profile in front.
   const corridor=1-T.MathUtils.smoothstep(side,opening+.12,2.45);
   const approachDepth=T.MathUtils.smoothstep(z,-3.05,-.75)*(1-T.MathUtils.smoothstep(z,throat-.18,throat+.12));
   const approach=ref*(1-corridor*approachDepth);
   // Seal the bore into the land. The forward lip is short; the rear
   // grade fades into the existing hill rather than ending in a box.
   // The center of the cut sits behind the tongues of the surrounding slope.
   // On each side, terrain begins lower and shallower toward the valley floor.
   const shoulderEdge=T.MathUtils.smoothstep(side,.65,2.5);
   const flankShift=-1.95*shoulderEdge;
   const harmonic=.34*Math.sin(x0*.89)+.12*Math.sin(x0*1.97);
   const start=throat-.14+flankShift+harmonic;
   const centerShift=.78*T.MathUtils.smoothstep(z,.1,5)+.21*Math.sin((z-1)*.48);
   const lateral=Math.abs(x0-centerShift);
   const tail=T.MathUtils.smoothstep(z,8.8,24);
   const width=T.MathUtils.lerp(3.65,4.15,f);
   const lateralGrade=Math.pow(Math.max(0,1-(lateral/width)**2),1.5);
   const shoulder=(.86+1.16*T.MathUtils.smoothstep(z,.50,3.3)+.16*Math.cos(x0*.78+z*.29)+.31*f)*lateralGrade*(1-.85*tail);
   // Maintain the curved bore clearance only while the train is visible,
   // without extending a flat roof-width plateau into the higher ridge.
   const saveArch=(z<3.70&&Math.abs(x)<outer+.06)?(spring+(outerTop-spring)*Math.sqrt(Math.max(0,1-(x/(outer+.035))**2))+.055)*(1-T.MathUtils.smoothstep(z,2.78,3.70)):0;
   const blendRadius=.22,diff=Math.abs(shoulder-saveArch);
   const roll=Math.max(blendRadius-diff,0)/blendRadius;
   const cover=(Math.max(shoulder,saveArch)+roll*roll*blendRadius*.25+.055*Math.sin(z*.92+x0*1.06))*T.MathUtils.smoothstep(z,start,start+1.67+1.24*shoulderEdge);
   const k=.16,d=Math.abs(approach-cover);
   const w=Math.max(k-d,0)/k;
   const faceBacking=saveArch*T.MathUtils.smoothstep(z,front+.005,linerStart-.005);
   const core=Math.max(approach,cover,faceBacking)+w*w*k*.25*T.MathUtils.smoothstep(z,-1,.6);
   // Blend to exactly the common terrain at the rectangular grid edge.
   // The bore and its opening remain fully opaque and physically unchanged.
   const apronSeam=Math.min(x0+4.20,4.42-x0,(z+3.10)*.9,(24-z)*.7);
   const opacity=T.MathUtils.smoothstep(apronSeam,0,1.1);
   const texture=.055*Math.sin(x0*4.8+z*1.7)*Math.sin(z*3.5-x0*2.1)+.028*Math.sin(x0*9.2+z*4.1);
   const y=T.MathUtils.lerp(source,Math.max(0,core+texture*T.MathUtils.smoothstep(core,.3,1.2)*T.MathUtils.smoothstep(Math.abs(x0),outer+.10,outer+.65)),opacity);
   const blend=z<=front?T.MathUtils.smoothstep(lateralToRail(x,z),.14,.5):1;
   return [x,y*blend,opacity];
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
   return Math.max(Math.abs(x)-opening*.984,front-.025-z,z-3.27,y-localCeiling);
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
   const insideShade=(1-T.MathUtils.smoothstep(Math.abs(q),.06,.46))*T.MathUtils.smoothstep(z,.10,.70)*(1-T.MathUtils.smoothstep(z,2.24,2.91));
   c.lerp(cutShade,(.56+.18*Math.sin(wx*8.4+wz*4.6))*insideShade);
   rgb.push(c.r,c.g,c.b,opacity);
  }
  const end=n*slices.length;
  for(let i=n;i<end;i++)if(i%n){
   const a=i,b=i-n;
   clipFace([b-1,a-1,b]);clipFace([b,a-1,a]);
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setIndex(tri);g.computeVertexNormals();
  const skirt=reliefMaterial?.clone()??new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide});
  if(reliefMaterial){skirt.onBeforeCompile=reliefMaterial.onBeforeCompile;skirt.customProgramCacheKey=()=>reliefMaterial.customProgramCacheKey()+'-portal';}
  skirt.transparent=true;skirt.alphaHash=false;skirt.depthWrite=true;
  skirt.polygonOffset=true;skirt.polygonOffsetFactor=-.5;skirt.polygonOffsetUnits=-.5;
  const cover=new T.Mesh(g,skirt);cover.name='無縫山坡接入隧道';cover.receiveShadow=true;group.add(cover);
  // Use the exact mesh buffers after bore clipping, not the uncut analytic hill.
  // World-to-local matches the group's rotation and position. Existing broad
  // terrain is still supplied by the caller; a missing local face is not land.
  const indexed=portalMeshSupport(g.attributes.position.array,g.index.array,{x:p.x,z:p.z,heading:p.heading,analytic:grade});
  const terrainHeight=indexed.heightAt;
  terrainHeight.triangles=tri.length/3;
  terrainHeight.receipt=indexed.receipt;
  return terrainHeight;
 }
 return {fittedShoulders,opening,crown,miniatureScale,spring,linerStart,linerEnd,linerSectionCount:linerSections.length,coverDepth:throat,renderEnd,railEnd:handoff.railEnd,occlusion:handoff.occlusion,handoff,point:[p.x,p.z],direction:p.heading,approach:[-2.6*Math.sin(p.heading)+.54*Math.cos(p.heading),-2.6*Math.cos(p.heading)-.54*Math.sin(p.heading)]};
}
