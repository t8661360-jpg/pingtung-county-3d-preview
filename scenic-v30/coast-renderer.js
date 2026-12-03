import * as THREE from 'three';
import {ISLANDS,BRIDGES,coastPointsForIsland} from './islands.js';
import {JIADONG_COAST} from './coastal-zones.js';
import {railClear} from './terrain-rail-clearance.js';
import {SEA_Y,COAST_PROFILE,FOAM_RANGE,COAST_SAMPLE_COUNT,narrowShelfStretch,shoreRadius,coastCharacter,smooth,shoreBays,wrapAngle,coastalRoughness,rampRipple,coastY,WATERLINE_RADIUS,WALKABLE_RIM,SWASH_HEAD_STOP,SWASH_RECEDES} from './coast-profile.js';

const palettes={
 yanpu:['#609a51','#8fb25e'],pingtung:['#548b4a','#86ad62'],neipu:['#6c9448','#9aaa56'],
 donggang:['#588a59','#8cb575'],chaozhou:['#528f55','#80aa60'],fangliao:['#638a43','#91a851'],
 hengchun:['#5c9949','#98af54'],jiuru:['#669047','#9eae55'],zhutian:['#568c49','#87aa60'],
 xiaoliuqiu:['#588f4c','#91ad60'],linluo:['#598e49','#8aaa55'],kanding:['#6f9946','#9eb053'],
 nanzhou:['#568752','#86a464'],linbian:['#5d8c4c','#8caa56'],dawu:['#69835a','#869b6e'],jiadong:['#50895c','#88af6c']
};
// Gentle material changes reveal sand, vegetation, and water instead of an outlining stripe.
const material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.95});
material.onBeforeCompile=shader=>{
 shader.vertexShader=shader.vertexShader.replace('#include <common>',`#include <common>
 attribute vec3 coastalMaterial;
 varying vec2 vCoastSoil;
 varying vec3 vTerrain;
 `).replace('#include <begin_vertex>',`#include <begin_vertex>
 vCoastSoil = (modelMatrix * vec4(position,1.0)).xz;
 vTerrain = coastalMaterial;
 `);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
 varying vec2 vCoastSoil;
 varying vec3 vTerrain;
 float soilHash(vec2 p){
  vec3 h=fract(vec3(p.xyx)*.1031);
  h+=dot(h,h.yzx+33.33);return fract((h.x+h.y)*h.z);
 }
 float soilNoise(vec2 p){
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(soilHash(i),soilHash(i+vec2(1.,0.)),f.x),
   mix(soilHash(i+vec2(0.,1.)),soilHash(i+1.),f.x),f.y);
 }
 `).replace('#include <color_fragment>',`#include <color_fragment>
 float sand=vTerrain.x,wet=vTerrain.y,rock=vTerrain.z;
 float low=soilNoise(vCoastSoil*.57);
 float mid=soilNoise(vCoastSoil*3.7);
 float fine=soilHash(floor(vCoastSoil*58.0));
 float foot=length(fwidth(vCoastSoil));
 float lod=1.-smoothstep(.036,.175,foot);
 vec2 w=vCoastSoil*vec2(13.5,8.9);
 // Small wind-ripple crests and lee faces break against local drift patches.
 // Fade subpixel grain before zooming out, rather than aliased stippling.
 float grain=sin(w.x+w.y+(low-.5)*6.9+1.3*sin(w.y*.31+w.x*.16));
 float crest=smoothstep(.63,.97,grain)-.65*smoothstep(.42,.89,-grain);
 float duneMask=smoothstep(.26,.62,mid)*(.049+.088*low);
 float sandContour=(sand*(1.-.51*wet))*duneMask*crest*lod;
 float soilShade=mix(.87+.15*low+.11*mid,.88+.13*low+.071*mid,sand);
 float specks=(fine-.44)*(.020+.042*rock+.023*sand)*lod;
 float seaWrack=sand*wet*smoothstep(.69,.98,mid)*.076;
 diffuseColor.rgb*=soilShade+specks+sandContour-seaWrack;
 `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
 roughnessFactor = mix(roughnessFactor, .77, vTerrain.x*vTerrain.y*.52);
 `);
};
const color=c=>new THREE.Color(c);
const warmSand=color('#eadab8'),damp=color('#a28d6a');
const paleDune=color('#f3e5c9'),waterMark=color('#897454');
const intertidal=color('#4b6a60'),stoneShade=color('#635f54'),stoneFace=color('#8f8876');
const greenShore=color('#577c52'),submerged=color('#537368');
function surfaceGeometry(island,i,steps,points,factors,coastal){
 const p=[],rgb=[],uv=[],surface=[],ix=[];
 const [grassA,grassB]=(palettes[island.id]||['#79a963','#a1bd72']).map(color);
 const carry=grassA.clone(),face=grassA.clone(),sand=grassA.clone(),coast=grassA.clone();
 const push=(x,y,z,c,u,v,s=0,w=0,k=0)=>{p.push(x,y,z);rgb.push(c.r,c.g,c.b);uv.push(u,v);surface.push(s,w,k)};
 push(0,.08,0,grassA,.5,0);
 for(let j=0;j<COAST_PROFILE.length;j++){
  const [r,y]=COAST_PROFILE[j];
  for(let n=0;n<steps;n++){
   const [x,z]=points[n],a=n*2*Math.PI/steps,{bay,promontory,shelter}=coastal[n];
   const blend=.48+.18*Math.cos(a*3+i*.6)+.12*Math.sin(a*9+i)+.05*Math.cos(a*31);
   const ground=carry.copy(grassA).lerp(grassB,blend);
   // Grass reaches the foot of the low rocky slopes, while one curved pocket
   // opens like an estuary strand instead of all beaches following a ring.
   const sandFront=1.013-.30*bay+.023*Math.sin(a*8+i)+.019*Math.cos(a*17-i);
   const sandy=smooth(.16,.69,bay)*smooth(sandFront,sandFront+.065,r);
   const rocky=smooth(1.03+.08*shelter,1.21+.035*promontory,r);
   const finger=.015*Math.sin(a*14-i*.85)+.009*Math.cos(a*31+i*.76)+.008*Math.sin(a*46+i);
   const wetStart=1.116+.034*shelter+finger,wetEnd=1.235+finger*.40;
   const drying=smooth(wetStart,wetEnd,r),waterLine=smooth(1.230,1.292,r);
   const mottling=.53+.23*Math.sin(a*12+i*2)+.18*Math.cos(a*19+i);
   coast.copy(greenShore).lerp(stoneShade,smooth(.75,1.25,r)*.55);
   face.copy(stoneFace).lerp(stoneShade,mottling).lerp(intertidal,smooth(1.19,1.29,r)*.70);
   const c=ground.lerp(coast,smooth(.86,1.14,r)*.59).lerp(face,rocky*(1-.35*bay));
   const rivulet=(.017+.017*Math.sin(a*34+i*.7))*(.42+.66*drying);
   const duneSpurs=.54+.24*Math.sin(a*13+i*.45)+.21*Math.cos(a*19-i*.66);
   sand.copy(warmSand).lerp(paleDune,duneSpurs*(1-drying))
       .lerp(damp,drying*.91).lerp(waterMark,waterLine*.66).multiplyScalar(1-rivulet);
   c.lerp(sand,sandy).lerp(submerged,smooth(1.245,1.40,r));
   c.multiplyScalar(.99+.027*Math.sin(a*5+j*2)+.032*Math.cos(a*21+j*.4));
   // Keep existing traversable ground and align the sea-level vertex at SEA_Y.
   // Add low irregular shoulders only beyond the existing footpaths.
   const duneBump=.032*sandy*(.43+.57*duneSpurs)*smooth(.84,.931,r)*(1-smooth(.951,1.045,r));
   const bump=rampRipple(r,coastalRoughness(a,i,bay))+duneBump;
   const radius=shoreRadius(r,factors[n]);
   push(x*radius,y+bump,z*radius,c,n/steps,r,sandy,drying,rocky*(1-sandy));
   const a0=1+j*steps+n,b0=1+j*steps+(n+1)%steps;
   if(j===0)ix.push(0,b0,a0);
   else{const inner=a0-steps,innerNext=b0-steps;ix.push(inner,innerNext,b0,inner,b0,a0)}
  }
 }
 const geo=new THREE.BufferGeometry();
 geo.setAttribute('position',new THREE.Float32BufferAttribute(p,3));
 geo.setAttribute('color',new THREE.Float32BufferAttribute(rgb,3));
 geo.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));geo.setAttribute('coastalMaterial',new THREE.Float32BufferAttribute(surface,3));geo.setIndex(ix);geo.computeVertexNormals();
 return geo;
}

// One GPU mesh contains the waves for every island. The marine animation is procedural;
// no per-frame object creation, geometry rebuild, per-island timers or image downloads.
const grid=(arr,u)=>{
 const v=(((u%1)+1)%1)*arr.length,i=Math.floor(v),f=v-i;
 return [i,(i+1)%arr.length,f];
};
const lerp=(a,b,t)=>a+(b-a)*t;
// Real swash vertices follow the same radial sand ramp used by the terrain.
// Generate GLSL interpolation directly from the CPU profile so the foam stays
// above the water offshore and lies on the wet sand as it rolls up the beach.
const n6=n=>Number(n).toFixed(6);
const swashStart=COAST_PROFILE.findIndex(([r])=>r>1.09);
const swashEnd=COAST_PROFILE.findIndex(([r])=>r===WATERLINE_RADIUS);
const surfProfile=COAST_PROFILE.slice(swashStart,swashEnd+1);
const swashHeightGLSL=surfProfile.slice(1).map(([b,yb],idx)=>{
 const [a,ya]=surfProfile[idx];
 return `if(r <= ${n6(b)})return mix(${n6(ya)},${n6(yb)},clamp((r-${n6(a)})/${n6(b-a)},0.0,1.0));`;
}).join('\n');
function buildSurf(coasts,shapes,factors,steps,small){
 const pos=[],flow=[],swash=[],pulse=[],idx=[],packets=small?7:11,samples=small?8:10,rows=[0,.24,1];
 for(let i=0;i<coasts.length;i++){
  const island=coasts[i],shape=shapes[i],favorite=shoreBays(island.id)[0],broad=favorite?.[1]>.65;
  const wetRuns=broad?5:3;
  for(let band=0;band<packets+2;band++){
   const hash=(Math.sin((i+1)*143.1+(band+1)*289.1)*41621.513)%1;
   const seed=hash<0?hash+1:hash;
   const deliberate=band<wetRuns&&!!favorite;
   const lane=band===0?0:band===1?0:band===2?-.31:band===3?.30:.07;
   const center=deliberate?(favorite[0]+lane*favorite[1]+.12*(seed-.50))/(2*Math.PI):(band*.618034+(i+1)*.133+seed*.027)%1;
   const feature=coastCharacter(island.id,center*2*Math.PI,i);
   const arc=.015+seed*.028+feature.bay*.054+(deliberate?.012:0);
   const body=.031+.030*seed+.057*feature.bay;
   const opacity=.20+.36*feature.bay+.09*feature.promontory+(deliberate?.13:0);
   const speed=deliberate?.167:.124+.061*seed;
   const reach=lerp(1.263,FOAM_RANGE.near,Math.pow(Math.max(0,feature.bay),.56));
   const phase=deliberate?(i*.173+band*(broad?.22:.33))%1:((seed+.617*band+.13*i)%1);
   const base=pos.length/3;
   for(let n=0;n<=samples;n++){
    const u=n/samples,at=center+(u-.5)*arc,theta=at*2*Math.PI;
    const [l,h,f]=grid(shape,at),[x0,z0]=shape[l],[x1,z1]=shape[h];
    const x=lerp(x0,x1,f),z=lerp(z0,z1,f),factor=lerp(factors[i][l],factors[i][h],f);
    const crown=Math.sin(Math.PI*u);
    const bend=(.029+.081*seed)*(1-crown)+(.006+seed*.028)*(2*u-1)+.012*Math.sin(u*12.0+seed*7);
    const roughness=coastalRoughness(theta,i,coastCharacter(island.id,theta,i).bay);
    for(const edge of rows){
     pos.push(island.cx+x*WALKABLE_RIM,SEA_Y+.010+band*.00013,z*WALKABLE_RIM+island.cz);
     flow.push(x*factor,z*factor);
     swash.push(u,edge,roughness,bend+body*(.40+.60*crown)*edge);
     pulse.push(phase,speed,opacity,reach);
    }
    if(n<samples)for(let j=0;j<rows.length-1;j++){
     const o=base+n*rows.length+j;idx.push(o,o+rows.length,o+1,o+1,o+rows.length,o+rows.length+1);
    }
   }
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));
 g.setAttribute('flow',new THREE.Float32BufferAttribute(flow,2));
 g.setAttribute('swash',new THREE.Float32BufferAttribute(swash,4));
 g.setAttribute('pulse',new THREE.Float32BufferAttribute(pulse,4));
 g.setIndex(idx);
 const m=new THREE.ShaderMaterial({
  transparent:true,depthWrite:false,side:THREE.DoubleSide,
  uniforms:{time:{value:0}},
  vertexShader:`
   uniform float time;
   attribute vec2 flow; attribute vec4 swash; attribute vec4 pulse;
   varying vec4 vFoam;
   const float oceanY=${n6(SEA_Y)};
   const float rim=${n6(WALKABLE_RIM)};
   const float waterline=${n6(WATERLINE_RADIUS)};
   float sandY(float r){
    ${swashHeightGLSL}
    return oceanY;
   }
   void main(){
    float p=fract(time*pulse.y+pulse.x);
    float incoming=smoothstep(.06,${n6(SWASH_HEAD_STOP)},p);
    float pulling=smoothstep(${n6(SWASH_RECEDES)},1.,p);
    float outer=${n6(FOAM_RANGE.far)};
    float front=mix(outer,pulse.w,incoming)+(outer-pulse.w)*.57*pulling;
    float r=front+swash.w+swash.y*.020*pulling;
    vec3 spot=position;
    spot.xz+=flow*(r-rim);
    float ripple=sin((clamp(r,rim,waterline)-rim)*3.14159265/(waterline-rim))*swash.z;
    float above=max(0.,sandY(r)+ripple-oceanY);
    spot.y+=above;
    vFoam=vec4(swash.xy,p,pulse.z);
    gl_Position=projectionMatrix*modelViewMatrix*vec4(spot,1.);
   }
  `,
  fragmentShader:`
   varying vec4 vFoam;
   float foamHash(vec2 p){
    vec3 h=fract(vec3(p.xyx)*.11369);
    h+=dot(h,h.yzx+19.39);return fract((h.x+h.y)*h.z);
   }
   float aeration(vec2 p){
    vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);
    return mix(mix(foamHash(i),foamHash(i+vec2(1.,0.)),q.x),
      mix(foamHash(i+vec2(0.,1.)),foamHash(i+1.),q.x),q.y);
   }
   void main(){
    float x=vFoam.x,y=vFoam.y,p=vFoam.z;
    float tips=smoothstep(.005,.21,x)*(1.-smoothstep(.76,.996,x));
    float line=aeration(vec2(x*10.-p*2.5,3.7+p*1.9));
    float air=aeration(vec2(x*33.+p*5.,y*8.5+p*4.0));
    float slip=.19+.20*(line-.5)+.05*sin(x*21.-p*9.);
    float softCrest=1.-smoothstep(.10,.29,abs(y-slip));
    float whiteEdge=1.-smoothstep(.026,.091,abs(y-slip));
    float bubbles=smoothstep(.24,.65,air);
    float runup=smoothstep(.32,.59,p)*(1.-smoothstep(.64,.87,p));
    float feather=softCrest*bubbles*mix(.38,1.,smoothstep(.25,.72,line));
    // Landward accent is brief and broken along the strand, not a full rim.
    float breaker=whiteEdge*runup*smoothstep(.26,.71,line)*mix(.38,1.,bubbles);
    float lace=(1.-smoothstep(.24,.77,y))*smoothstep(.53,.80,air)*.57;
    float retract=smoothstep(.62,.95,p);
    float foam=(feather+lace)*(1.-.56*retract)+breaker*.53;
    float film=smoothstep(.008,.15,y)*(1.-smoothstep(.27,.98,y));
    float age=smoothstep(.07,.26,p)*(1.-smoothstep(.82,.997,p));
    float alpha=min(.64,(foam*.99+film*.16)*tips*age*vFoam.w);
    vec3 sheet=mix(vec3(.46,.70,.68),vec3(.98,.98,.935),min(1.,foam*1.34));
    gl_FragColor=vec4(sheet,alpha);
   }
  `
 });
 const surf=new THREE.Mesh(g,m);surf.name='沿濕沙上湧並退去的海浪';surf.frustumCulled=false;surf.renderOrder=3;
 return {surf,m};
}
function buildShallows(coasts,shapes,factors,features,steps){
 const points=[],values=[],ix=[];
 for(let i=0;i<coasts.length;i++){
  const a=coasts[i],shape=shapes[i],offset=points.length/3;
  for(let k=0;k<=steps;k++){
   const n=k%steps,[x,z]=shape[n];
   const {bay,promontory,shelter}=features[i][n];
   for(let j=0;j<=2;j++){
    const uv=j/2,extent=.14+.34*bay+.10*shelter;
    const r=shoreRadius(1.203+extent*uv,factors[i][n]);points.push(a.cx+x*r,SEA_Y+.005,a.cz+z*r);
    values.push(uv,bay,.11+.89*bay+.13*shelter-.06*promontory);
   }
   if(k<steps)for(let j=0;j<2;j++){const p=offset+k*3+j;ix.push(p,p+3,p+1,p+1,p+3,p+4);}
  }
 }
 const g=new THREE.BufferGeometry();
 g.setAttribute('position',new THREE.Float32BufferAttribute(points,3));
 g.setAttribute('coastUV',new THREE.Float32BufferAttribute(values,3));g.setIndex(ix);
 const m=new THREE.ShaderMaterial({
  uniforms:{time:{value:0}},transparent:true,side:THREE.DoubleSide,depthWrite:false,
  vertexShader:`attribute vec3 coastUV;varying vec3 vCoast;varying vec2 vWater;
  void main(){vCoast=coastUV;vWater=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform float time;varying vec3 vCoast;varying vec2 vWater;
  void main(){
   // Only a depth-graded body of shallow water. No bright geometric caustic
   // ribbon—crests are the separate animated swash over the slope.
   float edge=smoothstep(.008,.20,vCoast.x)*(1.-smoothstep(.29,.98,vCoast.x));
   float colourShifts=.5+.5*sin(vWater.x*.31+vWater.y*.47+sin(vWater.y*.213-vWater.x*.17)*1.25+time*.09);
   vec3 quiet=mix(vec3(.17,.44,.47),vec3(.27,.60,.54),vCoast.y);
   quiet=mix(quiet,vec3(.094,.36,.50),smoothstep(.18,.98,vCoast.x));
   quiet+=vec3(.026,.045,.034)*(colourShifts-.39)*vCoast.y;
   gl_FragColor=vec4(quiet,edge*min(1.,vCoast.z)*.77);
  }`
 });
 const mesh=new THREE.Mesh(g,m);mesh.name='各灣深淺不同的海水';mesh.frustumCulled=false;mesh.renderOrder=2;
 return {mesh,m};
}

// Small clusters instead of ordered rings: low sea-worn boulders at cape
// shoulders and pale blade tufts set back from the edge of the wash.
function placeCoastDetails(coasts,shapes,factors,features,small){
 const group=new THREE.Group();group.name='海岬岩石與沙丘草叢';
 const capacity=coasts.length*(small?28:40),dummy=new THREE.Object3D();
 const boulders=new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.25,0),new THREE.MeshStandardMaterial({color:'#fff',roughness:.97}),capacity);
 const blades=[],seeded=(k,a)=>((Math.sin(k*127.1+a*319.7)*42758.547)%1+1)%1;
 for(let k=0;k<8;k++){
  const angle=k*.83,px=.046*Math.sin(2.7*k),pz=.048*Math.cos(1.9*k),rise=.145+(k%3)*.042,lean=.07+(k%4)*.019;
  const dx=Math.cos(angle),dz=Math.sin(angle),alongX=-dz,alongZ=dx;
  blades.push(px+dx*.019,0,pz+dz*.019,px-dx*.019,0,pz-dz*.019,px+alongX*lean,rise,pz+alongZ*lean);
 }
 const leafGeo=new THREE.BufferGeometry();leafGeo.setAttribute('position',new THREE.Float32BufferAttribute(blades,3));leafGeo.computeVertexNormals();
 const tufts=new THREE.InstancedMesh(leafGeo,new THREE.MeshStandardMaterial({color:'#fff',roughness:.93,side:THREE.DoubleSide}),capacity);
 const rockPal=['#655e51','#9a8971','#a49880','#52655e'].map(color),grassPal=['#a3a872','#89915a','#a7a874'].map(color);
 const shellPal=['#cabb9d','#d0c9ab','#998972'].map(color);
 const ferryPair=['donggang','xiaoliuqiu'];let usedR=0,usedT=0;
 for(let i=0;i<coasts.length;i++){
  const a=coasts[i],path=shapes[i],angles=[];
  for(const [u,v] of BRIDGES){
   if(u!==i&&v!==i)continue;
   const b=ISLANDS[u===i?v:u];angles.push(Math.atan2(b.cz-a.cz,b.cx-a.cx));
  }
  if(ferryPair.includes(a.id)){
   const b=ISLANDS.find(x=>ferryPair.includes(x.id)&&x.id!==a.id);
   angles.push(Math.atan2(b.cz-a.cz,b.cx-a.cx));
  }
  for(let k=0;k<(small?25:36);k++){
   const v=seeded(k+7,i+3),u=seeded(k+23,i+5);
   const sp=Math.floor(path.length*((.61803*k+.237*i+u*.065)%1)),theta=sp/path.length*2*Math.PI,feature=features[i][sp];
   if(angles.some(t=>Math.abs(wrapAngle(t-theta))<.22))continue;
   const [sx,sz]=path[sp],roughness=coastalRoughness(theta,i,feature.bay);
   if(feature.bay>.32&&v>.44&&usedT<capacity){
    const t=1.003+u*.064;
    const r=shoreRadius(t,factors[i][sp]),scale=.70+.84*v;
    const x=a.cx+sx*r,z=a.cz+sz*r,objectRadius=.27*scale*1.30;
    if(!railClear(x,z,objectRadius+.85))continue;
    dummy.position.set(x,coastY(t,roughness)+.008,z);
    dummy.rotation.set(.04,theta+u*3,.06);dummy.scale.set(scale*1.20,scale,scale*1.30);dummy.updateMatrix();
    tufts.setMatrixAt(usedT,dummy.matrix);tufts.setColorAt(usedT++,grassPal[k%3]);
   }else if(feature.bay>.62&&v>.24&&usedR+3<capacity){
    // Tiny shell and pebble specks only in selected dry coves.
    for(let j=0;j<2;j++){
     const tt=1.075+u*.067+j*.010,rr=shoreRadius(tt,factors[i][sp]),ss=.12+.10*v;
     const x=a.cx+sx*rr+Math.sin(theta)*j*.105,z=a.cz+sz*rr-Math.cos(theta)*j*.105;
     if(!railClear(x,z,.31*ss+.85))continue;
     dummy.position.set(x,coastY(tt,roughness)+.008,z);
     dummy.rotation.set(.21,theta+j*1.76,.03);dummy.scale.set(ss*1.18,ss*.45,ss*.73);dummy.updateMatrix();
     boulders.setMatrixAt(usedR,dummy.matrix);boulders.setColorAt(usedR++,shellPal[(k+j)%3]);
    }
   }else if(feature.bay<.44&&v>.49&&feature.promontory>.26&&usedR+3<capacity){
    const cluster=1+Math.floor(3*u);
    for(let j=0;j<cluster;j++){
     const t=1.054+.101*v+j*.015,r=shoreRadius(t,factors[i][sp]),scale=.45+u*.50-.08*j;
     const x=a.cx+sx*r+Math.sin(theta)*j*.14,z=a.cz+sz*r-Math.cos(theta)*j*.14;
     const sxRock=scale*(1.60+.44*v),syRock=scale*(.47+.38*u),szRock=scale*(.91+.42*v);
     if(!railClear(x,z,.25*Math.max(sxRock,syRock,szRock)+.85))continue;
     dummy.position.set(x,coastY(t,roughness)+.006*scale,z);
     dummy.rotation.set(.21*v,theta+j+.6*v,.16*u);
     dummy.scale.set(sxRock,syRock,szRock);dummy.updateMatrix();
     boulders.setMatrixAt(usedR,dummy.matrix);boulders.setColorAt(usedR++,rockPal[(k+j)%4]);
    }
   }
  }
 }
 for(const [batch,n] of [[boulders,usedR],[tufts,usedT]]){
  batch.count=n;batch.instanceMatrix.needsUpdate=true;
  if(batch.instanceColor)batch.instanceColor.needsUpdate=true;
  group.add(batch);
 }
 return group;
}

export function mountOpenWater(world){
 const material=new THREE.ShaderMaterial({
 uniforms:{time:{value:0}},
 vertexShader:`varying vec2 vSea; varying vec3 vWorldWater;
 void main(){vSea=position.xz;vWorldWater=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`varying vec2 vSea; varying vec3 vWorldWater; uniform float time;
 void main(){
  // Two differently oriented ripples make the reflection break into flecks,
  // rather than drawing parallel bright stripes across the entire map.
  vec2 d1=normalize(vec2(.83,.55)), d2=normalize(vec2(-.56,.83));
  float warp=sin(dot(vSea,vec2(.225,.37)) + time*.13);
  float phase1=dot(vSea,d1)*1.77-time*.76+warp*.55;
  float phase2=dot(vSea,d2)*3.29+time*.49+cos(dot(vSea,d1)*.77-time*.35)*.95;
  float footprint=length(fwidth(vSea));
  float fine=1.-smoothstep(.16,.50,footprint);
  vec2 slope=d1*cos(phase1)*.094+d2*cos(phase2)*.060*fine;
  vec3 normal=normalize(vec3(-slope.x,1.,-slope.y));
  vec3 view=normalize(cameraPosition-vWorldWater);
  vec3 light=normalize(vec3(-.45,.69,.58));
  vec3 halfway=normalize(light+view);
  float ndh=max(0.,dot(normal,halfway));
  float angle=1.-clamp(dot(view,normal),0.,1.);
  float reflection=angle*angle*(.48+.52*angle);
  float grazing=smoothstep(.03,.29,view.y);
  float broad=.5+.5*sin(vSea.x*.051-vSea.y*.078+time*.034);
  float glimmerMask=smoothstep(-.45,.78,sin(vSea.x*.46-vSea.y*.37+warp*.65+time*.17));
  float gleam=pow(ndh,mix(65.,150.,fine))*(.17+.83*glimmerMask)*grazing;
  float flecks=smoothstep(.30,.89,sin(phase2+.43*sin(phase1)))*smoothstep(-.33,.59,cos(vSea.x*.69+vSea.y*.48+warp*.65));
  float tiny=smoothstep(.26,.88,sin(phase1+phase2*.34))*glimmerMask*flecks*(.34+.66*fine);
  vec3 open=mix(vec3(.052,.278,.445),vec3(.105,.420,.498),.24+.53*broad);
  vec3 sky=mix(vec3(.105,.362,.508),vec3(.248,.545,.610),.22+.24*broad);
  vec3 water=mix(open,sky,reflection*.76);
  water+=vec3(.110,.198,.202)*tiny*.25 + vec3(.31,.31,.23)*gleam*.57;
  gl_FragColor=vec4(water,1.0);
 }`
 });
 const geometry=new THREE.PlaneGeometry(2000,2000);geometry.rotateX(-Math.PI/2);
 const sea=new THREE.Mesh(geometry,material);sea.name='開闊海面';sea.position.y=SEA_Y;world.add(sea);
 return t=>material.uniforms.time.value=t;
}

export function mountCoastlines(world,{mobile=false}={}){
 const shore=new THREE.Group();shore.name='擴大海島與緩坡沙灘';world.add(shore);
 const steps=mobile?COAST_SAMPLE_COUNT.mobile:COAST_SAMPLE_COUNT.desktop;
 const coasts=[...ISLANDS,JIADONG_COAST],shapes=coasts.map(a=>coastPointsForIsland(a,steps));
 const inlandEdges=shapes.map((s,i)=>s.map(([x,z])=>[coasts[i].cx+x*.98,coasts[i].cz+z*.98,x,z]));
 const features=coasts.map((a,i)=>Array.from({length:steps},(_,k)=>coastCharacter(a.id,k*2*Math.PI/steps,i)));
 const factors=inlandEdges.map((s,i)=>narrowShelfStretch(s,inlandEdges.filter((_,j)=>i!==j)).map((cap,k)=>cap*features[i][k].stretch));
 for(let i=0;i<coasts.length;i++){
  const a=coasts[i],ground=new THREE.Mesh(surfaceGeometry(a,i,steps,shapes[i],factors[i],features[i]),material);
  ground.name=a.name+'綠地與沙灘';ground.position.set(a.cx,0,a.cz);ground.receiveShadow=true;shore.add(ground);
 }
 const shallow=buildShallows(coasts,shapes,factors,features,steps),waves=buildSurf(coasts,shapes,factors,steps,mobile);
 shore.add(placeCoastDetails(coasts,shapes,factors,features,mobile),shallow.mesh,waves.surf);
 return seconds=>{if(Number.isFinite(seconds)){shallow.m.uniforms.time.value=seconds;waves.m.uniforms.time.value=seconds;}};
}
