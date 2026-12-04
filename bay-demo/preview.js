import {mooredSailboats} from './bay-boats.js';
import {sailingMarina,marinaRails,marinaEndRail,marinaApproach} from './bay-marina.js';
import {surfExposure} from './bay-surf.js';
import * as T from '../scenic-v30/vendor/three/build/three.module.min.js';
import {buildAvatarModel} from './avatar-model.js';
import {readShoreAvatar} from './shore-avatar.js';
import {shoreCamera} from './shore-camera.js';
import {dockWings,marinaWalkGraph} from './marina-walk-graph.js';
import {marinaSand} from './marina-sand.js';
import {ANCHORS as A,terrain,waterDistance,signedSeaDist,signedInletDist} from './lagoon-terrain.js';
import {sampleTrail,trailMovement} from './bay-trail.js';
import {bridgeBlockout,sailFrame,bridgeApproaches,dryApproachStrips,bridgeWalkProfile,canEnterAtCrest} from './bay-bridge.js';
import {makeVerge,marinaVerge} from './bay-verge.js';
import {bankStyle} from './bay-material.js';
import {bikeContact} from './bike-contact.js';
const scene=new T.Scene(), white=0xfbf3df;scene.background=new T.Color(0xbeebeb);
const cam=new T.PerspectiveCamera(37,1,.15,460);
const renderer=new T.WebGLRenderer({antialias:true,alpha:false});
renderer.setPixelRatio(Math.min(1.4,devicePixelRatio));renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;document.body.append(renderer.domElement);
scene.add(new T.HemisphereLight(white,0x72a597,2.3));
const sun=new T.DirectionalLight(0xffe8aa,2.5);sun.position.set(-25,72,45);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-36,right:36,top:36,bottom:-36,near:1,far:135});sun.shadow.bias=-.00045;sun.shadow.normalBias=.055;scene.add(sun);
const scale=.027, elevation=.065;
const X=(e,n)=>[e*scale,-n*scale];
const ground=new T.PlaneGeometry(5920*scale,3970*scale,196,132);
ground.rotateX(-Math.PI/2);ground.translate(820*scale,0,800*scale);
const attr=ground.attributes.position,cs=new Float32Array(attr.count*3), c=new T.Color();
const marinaInlet=new Float32Array(attr.count),marinaSeaSeparation=new Float32Array(attr.count);
const coastMix=new T.Color();
const wetMarinaSand=new T.Color('#b7a587'), dryMarinaSand=new T.Color('#e9d9b2');
const sand=new T.Color('#f0dda9'),green=new T.Color('#85bf80'),forest=new T.Color('#68a77b'),deep=new T.Color('#41989e'),sea=new T.Color('#438fa8'),shallow=new T.Color('#a9e0d9'),reed=new T.Color('#789669'),stone=new T.Color('#b0a18e'),tidal=new T.Color('#9a946c');
for(let i=0;i<attr.count;i++){
 const e=attr.getX(i)/scale,n=-attr.getZ(i)/scale,d=waterDistance(e,n);
 const pocket=marinaSand(e,n),lagoon=signedInletDist(e,n);
 marinaInlet[i]=lagoon;marinaSeaSeparation[i]=signedSeaDist(e,n)-lagoon;
 attr.setY(i,(terrain(e,n)+pocket.berm)*elevation);
 const zone=bankStyle(e,n);
 // Resolve the underlying bank close to the waterline before water zoning.
 const bank=d<0&&d>-52?bankStyle(e,n,true):zone;
 const toe=bank==='outer pocket sand'?sand:bank==='sailing basin'||bank==='inlet stone'?stone:bank==='wetland bank'?tidal:reed;
 if(d<0)c.copy(shallow).lerp(zone==='open water'?sea:deep,T.MathUtils.clamp(-d/195,0,1));
 else if(d<115)c.copy(toe).lerp(green,T.MathUtils.smoothstep(d,37,114));
 else c.copy(zone==='wetland inland'?reed:green).lerp(forest,.25+.21*Math.sin(e/160+n/172)+.16*Math.cos(e/170-n/199));
 // Fade into the same shoreline color on both sides rather than assigning
 // contrasting colors to adjacent vertices across the distance threshold.
 if(Math.abs(d)<52)c.lerp(coastMix.copy(shallow).lerp(toe,bank==='outer pocket sand'?.56:.43),1-T.MathUtils.smoothstep(Math.abs(d),0,52));
 cs[i*3]=c.r;cs[i*3+1]=c.g;cs[i*3+2]=c.b;
}
ground.setAttribute('color',new T.BufferAttribute(cs,3));ground.computeVertexNormals();
ground.setAttribute('marinaInlet',new T.BufferAttribute(marinaInlet,1));
ground.setAttribute('marinaSeaSeparation',new T.BufferAttribute(marinaSeaSeparation,1));
const landPalette=new T.MeshStandardMaterial({vertexColors:true,roughness:1});
landPalette.onBeforeCompile=shader=>{
 shader.uniforms.marinaWet={value:wetMarinaSand};shader.uniforms.marinaDry={value:dryMarinaSand};
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 attribute float marinaInlet;
 attribute float marinaSeaSeparation;
 varying float marinaX;
 varying float marinaY;
 varying float marinaBank;
 varying float marinaBasin;`).replace('#include <begin_vertex>',`#include <begin_vertex>
 marinaX=position.x/${scale}-${A.sailingHarbor[0].toFixed(1)};
 marinaY=-position.z/${scale};
 marinaBank=marinaInlet;
 marinaBasin=marinaSeaSeparation;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 uniform vec3 marinaWet;
 uniform vec3 marinaDry;
 varying float marinaX;
 varying float marinaY;
 varying float marinaBank;
 varying float marinaBasin;`).replace('#include <color_fragment>',`#include <color_fragment>
 float beachT=clamp((marinaX+248.0)/217.0,0.0,1.0);
 float sandSpan=pow(max(0.,sin(3.14159265*beachT)),.76);
 float bankBack=21.0+(54.0+7.0*sin((marinaX+95.0)/26.0))*sandSpan;
 float sandMix=sandSpan*smoothstep(55.0,155.0,marinaBasin)*
  smoothstep(-25.0,-4.0,marinaBank)*(1.0-smoothstep(bankBack*.51,bankBack,marinaBank));
 vec3 sandTone=mix(marinaWet,marinaDry,smoothstep(5.0,38.0,marinaBank));
 sandTone*=.985+.025*sin(marinaX*.81+marinaY*.93)*sin(marinaY*1.03);
 diffuseColor.rgb=mix(diffuseColor.rgb,sandTone,sandMix*.94);`);
};
scene.add(new T.Mesh(ground,landPalette));
// Interpolate signed shoreline distance within each triangle instead of dropping
// whole triangles at the waterline. Land-side fragments contribute zero color.
const water=ground.clone(),wa=water.attributes.position;
const boundary=new Float32Array(wa.count),exposure=new Float32Array(wa.count),coveRipple=new Float32Array(wa.count);
const surfTime={value:0};
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');let lastSurfDraw=0;
for(let i=0;i<wa.count;i++){
 const e=wa.getX(i)/scale,n=-wa.getZ(i)/scale;
 boundary[i]=waterDistance(e,n);exposure[i]=surfExposure(e,n);coveRipple[i]=marinaSand(e,n).ripple;
 wa.setY(i,0);
}
water.setAttribute('signedShore',new T.BufferAttribute(boundary,1));
water.setAttribute('surfExposure',new T.BufferAttribute(exposure,1));
water.setAttribute('coveRipple',new T.BufferAttribute(coveRipple,1));
wa.needsUpdate=true;water.computeVertexNormals();
const waterTint=new T.MeshStandardMaterial({color:'#80cdda',transparent:true,opacity:.32,depthWrite:false,roughness:.28});
waterTint.onBeforeCompile=shader=>{
 shader.uniforms.surfTime=surfTime;
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
attribute float signedShore;
attribute float surfExposure;
attribute float coveRipple;
varying float shoreM;
varying float surfMask;
varying float shelteredMask;
varying float coastalX;`).replace('#include <begin_vertex>',`#include <begin_vertex>
shoreM=signedShore;
surfMask=surfExposure;
shelteredMask=coveRipple;
coastalX=position.x;`);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
uniform float surfTime;
varying float shoreM;
varying float surfMask;
varying float shelteredMask;
varying float coastalX;`).replace('#include <alphatest_fragment>',`
if (shoreM >= -2.0) discard;
float d=-shoreM;
float surfRange=smoothstep(2.0,7.0,d)*(1.0-smoothstep(29.0,53.0,d));
float phase=d*.34+surfTime*2.25+.27*sin(coastalX*1.3)+.13*sin(coastalX*5.1);
float crest=smoothstep(.73,.99,cos(phase));
float broken=.48+.52*smoothstep(-.45,.8,sin(coastalX*3.1+sin(coastalX*7.8)));
float foam=clamp(surfRange*surfMask*crest*broken,0.,1.);
float ripple=shelteredMask*smoothstep(.70,.97,cos(d*.51+surfTime*.76+.19*sin(coastalX*3.1)));
diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.88,.98,.95),max(foam*.87,ripple*.26));
diffuseColor.a=diffuseColor.a*smoothstep(2.0,21.0,d)+foam*.33+ripple*.085;
#include <alphatest_fragment>`);
};
scene.add(new T.Mesh(water,waterTint));
const trail=sampleTrail(),trailPositions=[],trailIndex=[];
for(let i=0;i<trail.length;i++){
 const prev=trail[Math.max(i-1,0)],next=trail[Math.min(i+1,trail.length-1)],a=trail[i];
 const de=next.e-prev.e,dn=next.n-prev.n,k=Math.hypot(de,dn);
 for(const sign of [-1,1]){
  const e=a.e-sign*5*dn/k,n=a.n+sign*5*de/k,[x,z]=X(e,n);
  trailPositions.push(x,terrain(e,n)*elevation+.028,z);
 }
 if(i>0){const k=i*2;trailIndex.push(k-2,k-1,k,k-1,k+1,k);}
}
const trailGeo=new T.BufferGeometry();trailGeo.setAttribute('position',new T.Float32BufferAttribute(trailPositions,3));trailGeo.setIndex(trailIndex);trailGeo.computeVertexNormals();
const trailMat=new T.MeshStandardMaterial({color:'#b4a47e',roughness:.97,side:T.DoubleSide});
scene.add(new T.Mesh(trailGeo,trailMat));
function box(w,h,d,color,e,n,base){const [x,z]=X(e,n),m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.76}));m.position.set(x,base+h/2,z);scene.add(m);}
const bridge=bridgeBlockout(), bdPos=[],bdI=[], guardA=[],guardB=[];
for(let i=0;i<bridge.length;i++){
 const p=bridge[i],a=bridge[Math.max(0,i-1)],b=bridge[Math.min(i+1,bridge.length-1)];
 const de=b.e-a.e,dn=b.n-a.n,len=Math.hypot(de,dn);
 for(const side of [-1,1]){
  const [x,z]=X(p.e-side*5.2*dn/len,p.n+side*5.2*de/len);const y=p.deckY*elevation+.034;
  bdPos.push(x,y,z);(side<0?guardA:guardB).push(new T.Vector3(x,y+.072,z));
  if(i%4===0)box(.027,.076,.027,0xded0b4,x/scale,-z/scale,y+.001);
 }
 if(i>0){const j=i*2;bdI.push(j-2,j-1,j,j-1,j+1,j);}
}
const bdG=new T.BufferGeometry();bdG.setIndex(bdI);bdG.setAttribute('position',new T.Float32BufferAttribute(bdPos,3));bdG.computeVertexNormals();
const deckMesh=new T.Mesh(bdG,new T.MeshStandardMaterial({color:'#aa9c86',side:T.DoubleSide,roughness:.9}));scene.add(deckMesh);
const bridgeWalkMeshes=[deckMesh];
for(const pts of [guardA,guardB]){
 const line=new T.CatmullRomCurve3(pts);
 scene.add(new T.Mesh(new T.TubeGeometry(line,64,.013,5,false), new T.MeshStandardMaterial({color:'#f0dfbe',roughness:.83})));
}

const beamMat=new T.MeshStandardMaterial({color:'#eaddcb',roughness:.72}),stayMat=new T.MeshStandardMaterial({color:'#ccbda8',roughness:.64});
function span([a,b],radius,mat){
 const v=p=>{const [x,z]=X(p.e,p.n);return new T.Vector3(x,p.deckY*elevation+.034,z);};
 const x=v(a),y=v(b),axis=y.clone().sub(x),mesh=new T.Mesh(new T.CylinderGeometry(radius,radius,axis.length(),6),mat);
 mesh.position.copy(x).addScaledVector(axis,.5);
 mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());
 scene.add(mesh);
}
const sail=sailFrame();for(const arm of sail.arms)span(arm,.055,beamMat);for(const stay of sail.stays)span(stay,.010,stayMat);
const abutMat=new T.MeshStandardMaterial({color:'#b8aa90',roughness:.92});
for(const p of bridgeApproaches()){
 const [x,z]=X(p.e,p.n),base=p.base*elevation,top=p.top*elevation+.035;
 const m=new T.Mesh(new T.BoxGeometry(.28,top-base,.14),abutMat);
 m.position.set(x,(top+base)/2,z);m.rotation.y=-p.heading;scene.add(m);
}
const approachMat=new T.MeshStandardMaterial({color:'#938771',roughness:.95,side:T.DoubleSide});
for(const strip of dryApproachStrips()){
 const vert=[],faces=[];
 for(let i=0;i<strip.length;i++){
  for(const p of strip[i]){const [x,z]=X(p.e,p.n);vert.push(x,p.y*elevation+.035,z);}
  if(i>0){const j=2*i;faces.push(j-2,j-1,j,j-1,j+1,j);}
 }
 const g=new T.BufferGeometry();g.setIndex(faces);g.setAttribute('position',new T.Float32BufferAttribute(vert,3));g.computeVertexNormals();const mesh=new T.Mesh(g,approachMat);scene.add(mesh);bridgeWalkMeshes.push(mesh);
}
const quayWalkMeshes=[];
const marina=sailingMarina(),pylons=new T.MeshStandardMaterial({color:'#82776a',roughness:.96}),planks=new T.MeshStandardMaterial({color:'#b49370',roughness:.86});
function dockBlock(e,n,we,wn,bottom,top,material){
 const m=new T.Mesh(new T.BoxGeometry(we*scale,(top-bottom)*elevation,wn*scale),material);
 const [x,z]=X(e,n);m.position.set(x,(bottom+top)*elevation*.5,z);scene.add(m);return m;
}
quayWalkMeshes.push(dockBlock(marina.e,(marina.rampEnd+marina.end)/2,marina.width,marina.end-marina.rampEnd,marina.deck-.32,marina.deck,planks));
quayWalkMeshes.push(dockBlock(marina.e,marina.cantilever,dockWings.halfWidth*2,dockWings.halfDepth*2,marina.deck-.32,marina.deck,planks));
for(const p of marina.posts)dockBlock(p.e,p.n,1.5,1.5,p.bottom,p.top-.1,pylons);
const plazaVertices=[],plazaIndices=[],entry=marinaApproach(marina);
for(let i=0;i<entry.length;i++){
 const {e,n,y,width}=entry[i];
 for(const dir of [-1,1]){const [x,z]=X(e+dir*width*.5,n);plazaVertices.push(x,y*elevation+.002,z);}
 if(i){const j=2*(i-1);plazaIndices.push(j,j+2,j+1,j+1,j+2,j+3);}
}
const entryGeom=new T.BufferGeometry();entryGeom.setIndex(plazaIndices);entryGeom.setAttribute('position',new T.Float32BufferAttribute(plazaVertices,3));entryGeom.computeVertexNormals();
const entryMat=new T.MeshStandardMaterial({color:'#c1aa86',roughness:.95,side:T.DoubleSide});
const marinaEntry=new T.Mesh(entryGeom,entryMat);scene.add(marinaEntry);quayWalkMeshes.push(marinaEntry);
const rampVert=[],rampInd=[0,2,1,1,2,3];
for(const [nn,hh] of [[marina.start,marina.root+.015],[marina.rampEnd,marina.deck]]){
 for(const dx of [-1,1]){const [x,z]=X(marina.e+dx*marina.width*.5,nn);rampVert.push(x,hh*elevation,z);}
}
const rampGeo=new T.BufferGeometry();rampGeo.setIndex(rampInd);rampGeo.setAttribute('position',new T.Float32BufferAttribute(rampVert,3));rampGeo.computeVertexNormals();planks.side=T.DoubleSide;const dockRamp=new T.Mesh(rampGeo,planks);scene.add(dockRamp);quayWalkMeshes.push(dockRamp);
const [e,n]=A.sailingHarbor;
const safetyRailMat=new T.MeshStandardMaterial({color:'#e9e0ce',roughness:.83});
for(const rail of marinaRails(marina)){
 for(const pn of rail.posts)dockBlock(rail.e,pn,.25,.25,rail.base,rail.y,safetyRailMat);
 dockBlock(rail.e,(rail.start+rail.end)*.5,.22,rail.end-rail.start,rail.y-.16,rail.y,safetyRailMat);
}
// Leave the trunk clear at the junction; the wings have guardrails along
// their edges and at the tips, with no copy of the former center spine rail.
for(const side of [-1,1]){
 const base=marina.deck, top=base+1.02,xa=marina.e+side*(marina.width*.5+.10),xb=marina.e+side*(dockWings.halfWidth-.22);
 const depth=dockWings.halfDepth-.19;
 for(const nz of [marina.cantilever-depth,marina.cantilever+depth]){
  for(let i=0;i<=6;i++)dockBlock(xa+(xb-xa)*i/6,nz,.24,.24,base,top,safetyRailMat);
  for(const y of [top,top-.48])dockBlock((xa+xb)*.5,nz,Math.abs(xb-xa),.21,y-.13,y,safetyRailMat);
 }
 dockBlock(xb,marina.cantilever,.21,depth*2,top-.13,top,safetyRailMat);
 dockBlock(xb,marina.cantilever,.21,depth*2,top-.61,top-.48,safetyRailMat);
}
const endRail=marinaEndRail(marina);
for(const ep of endRail.posts)dockBlock(ep,endRail.n,.25,.25,endRail.base,endRail.y,safetyRailMat);
for(const dy of [0,.53])dockBlock((endRail.start+endRail.end)*.5,endRail.n,endRail.end-endRail.start,.22,endRail.y-dy-.13,endRail.y-dy,safetyRailMat);
const hutE=e+16,hutN=n+17,hutBase=terrain(hutE,hutN),hutHeight=3.7;
const whiteWall=new T.MeshStandardMaterial({color:'#f4efd9',roughness:.91});
const greyBlueGlass=new T.MeshStandardMaterial({color:'#90bdba',roughness:.42});
const awningMat=new T.MeshStandardMaterial({color:'#788f8b',roughness:.86});
const pierStone=new T.MeshStandardMaterial({color:'#9a927c',roughness:.98});
const shadedTrim=new T.MeshStandardMaterial({color:'#526c68',roughness:.84});
// Anchor within the existing footprint, below the lowest sampled ground.
// Keep all facade trim under the already-rendered eaves; no navigation changes.
const hutLand=[];
for(const u of [-7.5,-3.75,0,3.75,7.5])for(const v of [-4.5,-2.25,0,2.25,4.5])hutLand.push(terrain(hutE+u,hutN+v));
dockBlock(hutE,hutN,15,9,Math.min(hutBase-.25,...hutLand)-.18,hutBase+.28,pierStone);
dockBlock(hutE,hutN,15,9,hutBase+.27,hutBase+hutHeight,whiteWall);
dockBlock(hutE,hutN+.35,16.2,10.1,hutBase+hutHeight,hutBase+hutHeight+.25,awningMat);
dockBlock(hutE-7.52,hutN-1.4,.20,3.5,hutBase+.95,hutBase+2.43,greyBlueGlass);
dockBlock(hutE-7.53,hutN+2.55,.20,1.25,hutBase+.06,hutBase+2.5,greyBlueGlass);
dockBlock(hutE-8.8,hutN+.4,2.5,7.8,hutBase+2.75,hutBase+2.90,awningMat);
// Sink the window frames into the side and use shaded mullions for scale.
for(const v of [-3.19,-1.40,.39])dockBlock(hutE-7.645,hutN+v,.17,.13,hutBase+.92,hutBase+2.47,shadedTrim);
for(const y of [.94,2.43])dockBlock(hutE-7.64,hutN-1.4,.19,3.64,hutBase+y-.065,hutBase+y+.065,shadedTrim);
dockBlock(hutE-7.68,hutN+.4,2.43,.18,hutBase+2.62,hutBase+2.76,pierStone);
// Original wayfinding artwork on the harbor hut; no downloaded logos or fonts.
const plaqueCanvas=document.createElement('canvas');plaqueCanvas.width=512;plaqueCanvas.height=192;
const ink=plaqueCanvas.getContext('2d');ink.fillStyle='#244943';ink.fillRect(0,0,512,192);ink.strokeStyle='#efd9a4';ink.lineWidth=5;ink.strokeRect(14,14,484,164);
ink.fillStyle='#fbefd0';ink.font='700 66px sans-serif';ink.textBaseline='middle';ink.textAlign='center';ink.fillText('濱灣碼頭',291,81);
ink.font='600 28px sans-serif';ink.fillText('帆船水域',290,141);
ink.beginPath();ink.moveTo(76,56);ink.lineTo(76,118);ink.lineTo(120,118);ink.closePath();ink.fill();
ink.beginPath();ink.moveTo(48,128);ink.lineTo(127,128);ink.lineTo(104,151);ink.lineTo(68,151);ink.closePath();ink.fill();
const signTex=new T.CanvasTexture(plaqueCanvas);signTex.colorSpace=T.SRGBColorSpace;signTex.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy());
const marinaSign=new T.Mesh(new T.PlaneGeometry(7.2*scale,1.6*elevation),new T.MeshStandardMaterial({map:signTex,roughness:.86}));
const [signX,signZ]=X(hutE-7.67,hutN-.2);marinaSign.position.set(signX,(hutBase+3.13)*elevation,signZ);marinaSign.rotation.y=-Math.PI/2;scene.add(marinaSign);
// Mark the front elevation too so the plaque reads from the approach.
const fascia=marinaSign.clone();
const [fasciaX,fasciaZ]=X(hutE+2.35,hutN-4.55);fascia.position.set(fasciaX,(hutBase+2.85)*elevation,fasciaZ);fascia.rotation.y=0;scene.add(fascia);
const hullMat=new T.MeshStandardMaterial({color:'#f2eee2',roughness:.71}),mastMat=new T.MeshStandardMaterial({color:'#79796e',roughness:.8}),deckCabinMat=new T.MeshStandardMaterial({color:'#dfd4b3',roughness:.8}),ropeMat=new T.LineBasicMaterial({color:'#99978b'});
for(const boat of mooredSailboats(marina)){
 const len=boat.length*scale,w=boat.beam*scale,mast=boat.mastHeight*scale;
 const outline=new T.Shape();outline.moveTo(-w*.40,-len*.45);outline.quadraticCurveTo(-w*.61,0,0,len*.53);outline.quadraticCurveTo(w*.61,0,w*.40,-len*.45);outline.closePath();
 const hullShape=new T.ExtrudeGeometry(outline,{depth:.052,steps:1,bevelEnabled:true,bevelThickness:.012,bevelSize:.008,bevelSegments:1,curveSegments:8});
 const vessel=new T.Group();
 const hull=new T.Mesh(hullShape,hullMat);hull.rotation.x=-Math.PI/2;hull.position.y=-.024;vessel.add(hull);
 const stripe=new T.Mesh(new T.BoxGeometry(w*.62,.011,len*.58),new T.MeshStandardMaterial({color:boat.stripe,roughness:.77}));stripe.position.set(0,.033,.005);vessel.add(stripe);
 const cabin=new T.Mesh(new T.BoxGeometry(w*.62,.035,len*.25),deckCabinMat);cabin.position.set(0,.044,-len*.10);vessel.add(cabin);
 const pole=new T.Mesh(new T.CylinderGeometry(.003,.004,mast,5),mastMat);pole.position.set(0,.042+mast*.5,len*.05);vessel.add(pole);
 const rigGeo=new T.BufferGeometry().setFromPoints([new T.Vector3(0,mast+.040,len*.05),new T.Vector3(-w*.42,.032,-len*.31),new T.Vector3(0,mast+.040,len*.05),new T.Vector3(w*.42,.032,-len*.31)]);
 vessel.add(new T.LineSegments(rigGeo,ropeMat));
 const [x,z]=X(boat.e,boat.n);vessel.position.set(x,boat.waterline,z);vessel.rotation.y=boat.yaw;scene.add(vessel);
}
const [ve,vn]=A.visitorCenter;box(1,.5,.6,0xf9d996,ve,vn,.15);
const trunkMat=new T.MeshStandardMaterial({color:'#79614a',roughness:.95}),canopyMats=['#42674c','#7c9153','#5f844f','#578561','#afb069'].map(color=>new T.MeshStandardMaterial({color,roughness:.95}));
const canopy=new T.SphereGeometry(1,7,6), trunk=new T.CylinderGeometry(.017,.026,.3,5);
for(const p of [...makeVerge(),...marinaVerge(marina)]){
 const [x,z]=X(p.e,p.n),y=p.height*elevation,r=p.radius*scale*p.scale;
 if(p.type===0||p.type===3){
  const stem=new T.Mesh(trunk,trunkMat);stem.position.set(x,y+.15,z);scene.add(stem);
  for(const [dx,dz,up,s] of [[0,0,.33,1],[.065,-.033,.39,.66],[-.058,.035,.32,.64]]){
   const leaf=new T.Mesh(canopy,canopyMats[p.type]);leaf.position.set(x+dx,y+up,z+dz);leaf.scale.set(r*s,r*.82*s,r*.88*s);scene.add(leaf);
  }
 }else{
  const leaf=new T.Mesh(canopy,canopyMats[p.type]);leaf.position.set(x,y+r*.46,z);leaf.scale.set(r,r*.62,r*.72);scene.add(leaf);
 }
}
const poses={wide:[48,120,139,26,0,21],bridge:[10,7.8,16,-.45,0.15,1.2],quay:[63,4.8,36.4,54.4,.10,31.1]};
function draw(key){const p=poses[key];cam.position.set(...p.slice(0,3));cam.lookAt(...p.slice(3));cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight);renderer.render(scene,cam);document.body.dataset.view=key;document.body.dataset.drawn=String(renderer.info.render.calls>0);}
let key='wide',at=0,goal=0,mode='walk',last=performance.now(),crestOrigin=null;
const shoreView=shoreCamera();
const trailMover=trailMovement(trail),bridgeMover=trailMovement(bridgeWalkProfile(),{useProfile:true,pickRadius:6}),hint=document.querySelector('#hint'), ray=new T.Raycaster();
const quayMover=marinaWalkGraph(marina);
const walkingView=k=>['trail','bridgewalk','quaywalk'].includes(k);
const moverFor=k=>k==='bridgewalk'?bridgeMover:k==='quaywalk'?quayMover:trailMover;
const clickLabel=k=>k==='bridgewalk'?'點橋面及引道':k==='quaywalk'?'點碼頭步道或兩側木棧道前進':'點步道移動';
const avatar=new T.Group(),rider=new T.Group(),bicycle=new T.Group();
const shoreAvatar=readShoreAvatar(()=>window.localStorage);
const usesWheelchair=shoreAvatar.mobility==='輪椅',motionLabel=mode=>mode==='bike'?'單車':usesWheelchair?'輪椅':'走路';
const riderJoints=buildAvatarModel(rider,shoreAvatar);rider.scale.multiplyScalar(.36);avatar.add(rider,bicycle);
document.body.dataset.avatarTop=shoreAvatar.top;document.body.dataset.avatarMobility=shoreAvatar.mobility;
if(usesWheelchair)document.querySelector('#walk').textContent='輪椅移動';
const frameMat=new T.MeshStandardMaterial({color:'#74a99a',roughness:.73}),rubberMat=new T.MeshStandardMaterial({color:'#4b514e',roughness:.98});
const wheelGroups=[];
for(const z of [-.235,.235]){
 const wheel=new T.Group();wheel.position.set(0,.092,z);
 const rim=new T.Mesh(new T.TorusGeometry(.08,.011,6,18),rubberMat);rim.rotation.y=Math.PI/2;wheel.add(rim);
 for(let i=0;i<6;i++){const spoke=new T.Mesh(new T.BoxGeometry(.008,.125,.006),frameMat);spoke.rotation.x=i*Math.PI/6;wheel.add(spoke);}
 wheelGroups.push(wheel);bicycle.add(wheel);
}
function bar(a,b,r=.010,mat=frameMat){
 const x=new T.Vector3(...a),y=new T.Vector3(...b),axis=y.clone().sub(x);
 const part=new T.Mesh(new T.CylinderGeometry(r,r,axis.length(),6),mat);
 part.position.copy(x).addScaledVector(axis,.5);part.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),axis.normalize());bicycle.add(part);
}
const seat=[0,.248,-.085],crank=[0,.11,-.035],fork=[0,.22,.174],rear=[0,.092,-.235],front=[0,.092,.235];
for(const [a,b] of [[seat,fork],[crank,fork],[seat,crank],[rear,crank],[rear,seat],[front,fork],[fork,[0,.295,.146]]])bar(a,b);
bar([-.080,.295,.146],[.080,.295,.146],.012,rubberMat);
bar([0,.255,-.115],[0,.255,-.052],.019,rubberMat);
avatar.traverse(o=>{if(o.isMesh)o.castShadow=true;});
scene.traverse(o=>{if(o.isMesh){o.receiveShadow=true;if(o.geometry===trunk||o.geometry===canopy)o.castShadow=true;}});
deckMesh.receiveShadow=true;scene.add(avatar);avatar.visible=false;
function show(k){
 if(key!==k)shoreView.reset();
 if(walkingView(k)&&key!==k){at=0;goal=0;mode='walk';}
 key=k;document.querySelector('#returnCrest').hidden=!(key==='trail'&&crestOrigin!==null);
 if(key!=='bridgewalk')document.querySelector('#enterCrest').hidden=true;
 const moving=walkingView(k);avatar.visible=moving;
 for(const id of ['walk','bike','hint','resetShoreCamera'])document.getElementById(id).hidden=!moving||(id==='bike'&&(k==='quaywalk'||usesWheelchair));
 if(!moving){draw(k);return;}
 hint.textContent=clickLabel(k)+'｜'+motionLabel(mode)+'；拖曳轉視角，雙指／滾輪縮放。';
 document.body.dataset.view=k;document.body.dataset.drawn='true';
}
function tick(now){
 const secs=(now-last)/1000;last=now;
 surfTime.value=reducedMotion.matches?0:now*.001;
 if(walkingView(key)){
  const mover=moverFor(key);
  const cycling=mode==='bike'&&key!=='quaywalk'&&!usesWheelchair;
  const limits=cycling?bikeContact(at,goal,mover,scale,elevation):null;
  if(limits)at=limits.progress;
  at=mover.step(at,limits?.destination??goal,secs,mode);
  const contact=cycling?bikeContact(at,goal,mover,scale,elevation):null;
  document.querySelector('#enterCrest').hidden=!(key==='bridgewalk'&&canEnterAtCrest(at,bridgeMover.length));document.body.dataset.trailDistance=at.toFixed(3);document.body.dataset.trailMode=mode;
  const pt=mover.point(at),next=mover.point(key==='quaywalk'?quayMover.peek(at,goal,12):Math.min(mover.length,at+12));
  const [x,z]=X(pt.e,pt.n),[nx,nz]=X(next.e,next.n),y=(contact?.altitude??pt.y*elevation)+(key==='bridgewalk'?.039:key==='quaywalk'?.004:0);
  bicycle.visible=cycling;rider.position.y=cycling?.12:0;rider.position.z=cycling?-.045:0;
  riderJoints.legs.forEach((leg,i)=>{leg.rotation.x=cycling?(.35*Math.sin(at*1.5+i*Math.PI)):(!usesWheelchair&&Math.abs(goal-at)>.15?.18*Math.sin(at*3+i*Math.PI):0);});
  riderJoints.arms.forEach((arm,i)=>{arm.rotation.x=cycling?-.48:(!usesWheelchair&&Math.abs(goal-at)>.15?.15*Math.sin(at*3+i*Math.PI):0);});
  if(cycling)wheelGroups.forEach(w=>{w.rotation.x=-at*.027/.08;});
  document.body.dataset.bikeVisible=String(cycling);
  avatar.position.set(x,y,z);
  if(contact){
   avatar.rotation.set(0,Math.atan2(contact.front.e-contact.rear.e,-(contact.front.n-contact.rear.n)),0);
   avatar.rotateX(-contact.pitch);
  }else if(Math.hypot(nx-x,nz-z)>.0001)avatar.rotation.set(0,Math.atan2(nx-x,nz-z),0);
  const [cx,cy,cz]=shoreView.offset(...(key==='quaywalk'?[-.95,1.22,2.65]:[-2.5,2.5,3.8]));
  cam.position.set(x+cx,y+cy,z+cz);
  cam.lookAt((x+nx)/2,y+.22,(z+nz)/2);
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
  if(renderer.domElement.style.width!==innerWidth+'px'||renderer.domElement.style.height!==innerHeight+'px')renderer.setSize(innerWidth,innerHeight);
  renderer.render(scene,cam);
  if(location.hostname==='bayqa.test'&&location.search.includes('test=1')){
   const pt=mover.point(Math.min(mover.length,at+(key==='quaywalk'?24:36))),[tx,tz]=X(pt.e,pt.n);
   const p=new T.Vector3(tx,pt.y*elevation+.04,tz).project(cam);
   document.body.dataset.testTrailPointer=[(p.x+1)*innerWidth/2,(1-p.y)*innerHeight/2].join(',');
   if(key==='quaywalk'){const p2=new T.Vector3(tx+.55,0,tz-.2).project(cam);document.body.dataset.testWaterPointer=[(p2.x+1)*innerWidth/2,(1-p2.y)*innerHeight/2].join(',');}
  }

 }else if(!reducedMotion.matches&&key!=='wide'&&!document.hidden&&now-lastSurfDraw>83){
  lastSurfDraw=now;renderer.render(scene,cam);
 }
 requestAnimationFrame(tick);
}
const toolsButton=document.querySelector('#tools'),controlsPanel=document.querySelector('#controls');
function toggleTools(open){
 controlsPanel.hidden=!open;toolsButton.setAttribute('aria-expanded',String(open));
}
toolsButton.onclick=()=>toggleTools(controlsPanel.hidden);
addEventListener('keydown',e=>{if(e.key==='Escape'&&!controlsPanel.hidden){toggleTools(false);toolsButton.focus();}});
for(const k of Object.keys(poses))document.getElementById(k).onclick=()=>show(k);
document.querySelector('#trail').onclick=()=>show('trail');
document.querySelector('#bridgewalk').onclick=()=>show('bridgewalk');
document.querySelector('#quaywalk').onclick=()=>show('quaywalk');
document.querySelector('#enterCrest').onclick=()=>{
 if(key!=='bridgewalk'||!canEnterAtCrest(at,bridgeMover.length))return;
 crestOrigin={at,mode};show('trail');mode=crestOrigin.mode;
};
document.querySelector('#returnCrest').onclick=()=>{
 if(key!=='trail'||crestOrigin===null)return;
 const origin=crestOrigin;crestOrigin=null;show('bridgewalk');at=goal=origin.at;mode=origin.mode;
};
// Only the intercepted local QA host can set an initial bridge position for integration tests.
if(location.hostname==='bayqa.test'&&new URLSearchParams(location.search).get('fixture')==='crest'){
 document.querySelector('#bridgewalk').onclick=()=>{show('bridgewalk');at=goal=bridgeMover.length*.51;};
}

for(const k of ['walk','bike'])document.getElementById(k).onclick=()=>{if(k==='bike'&&(key==='quaywalk'||usesWheelchair))return;mode=k;hint.textContent=clickLabel(key)+'｜'+motionLabel(mode)+'；拖曳轉視角，雙指／滾輪縮放。';};
document.querySelector('#resetShoreCamera').onclick=()=>shoreView.reset();
renderer.domElement.addEventListener('pointerdown',e=>{
 if(!walkingView(key)||e.button!==0)return;
 shoreView.start(e.pointerId,e.clientX,e.clientY);
 renderer.domElement.setPointerCapture(e.pointerId);
});
renderer.domElement.addEventListener('pointermove',e=>shoreView.move(e.pointerId,e.clientX,e.clientY));
for(const type of ['pointercancel','lostpointercapture'])renderer.domElement.addEventListener(type,e=>shoreView.cancel(e.pointerId));
renderer.domElement.addEventListener('wheel',e=>{
 if(!walkingView(key))return;
 e.preventDefault();shoreView.wheel(e.deltaY*(e.deltaMode===1?16:e.deltaMode===2?innerHeight:1));
},{passive:false});
renderer.domElement.addEventListener('pointerup',e=>{
 if(!walkingView(key)||!shoreView.end(e.pointerId,e.clientX,e.clientY))return;
 ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),cam);
 const mover=moverFor(key);
 const hit=(key==='bridgewalk'?ray.intersectObjects(bridgeWalkMeshes):key==='quaywalk'?ray.intersectObjects(quayWalkMeshes):ray.intersectObject(scene.children.find(o=>o.geometry===ground)))[0];
 if(!hit)return;
 const d=mover.pick(hit.point.x/scale,-hit.point.z/scale);if(d!==null){goal=d;document.body.dataset.trailGoal=d.toFixed(3);}
});
addEventListener('resize',()=>show(key));
const firstView=new URLSearchParams(location.search).get('arrival')==='crest'?'trail':'wide';
show(firstView);requestAnimationFrame(tick);
