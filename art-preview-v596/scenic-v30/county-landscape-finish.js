import * as T from 'three';
import {continuousRoadRibbon,renderRoadLine} from './road-ribbon-topology.js?v=v537';
import {ribbonWidthAudit} from './unified-transport-scale.js?v=v537';
import {overpassShellSection} from './fangliao-overpass-profile.js?v=v596-rise2';
import {patchWaterRipple} from './water-ripple-v592.js?v=v592';
import {patchCoverSurfaceDetail} from './cover-surface-detail-v596.js?v=v596';

// Style pass only. Use continuous world-space materials across township polygons.
// No terrain heights, real coordinates, route geometry, or walking masks are changed.
function finish(material,style,shaderCode,header=''){
 material.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader
   .replace('#include <common>','#include <common>\nvarying vec3 countyWorld;')
   .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\ncountyWorld=(modelMatrix * vec4(transformed,1.0)).xyz;');
  shader.fragmentShader=shader.fragmentShader
   .replace('#include <common>','#include <common>\nvarying vec3 countyWorld;\n'+header)
   .replace('#include <color_fragment>','#include <color_fragment>\n'+shaderCode);
 };
 material.customProgramCacheKey=()=> 'county-landscape-'+style+'-v522-waterfront';
 return material;
}
export function landscapeMaterials({decorativeFields=true,sourceCover=null}={}){
 const waterTime={value:0};let coverPrograms=0;
 // Stable world-space value noise; all materials share one coordinate system.
 const noiseGLSL=`
 float artHash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float artNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
   return mix(mix(artHash(i),artHash(i+vec2(1.,0.)),f.x),mix(artHash(i+vec2(0.,1.)),artHash(i+vec2(1.,1.)),f.x),f.y);
 }
 float artFbm(vec2 p){return .57*artNoise(p)+.28*artNoise(p*2.03+13.7)+.15*artNoise(p*4.11-7.2);}
 `;
 const plain=finish(new T.MeshStandardMaterial({color:'#8cb866',roughness:.96}),'plains-'+Number(decorativeFields),`
   vec2 p=countyWorld.xz;
   float broad=artFbm(p*.045);
   diffuseColor.rgb*=mix(vec3(.80,.93,.78),vec3(1.06,1.05,.88),broad);
   // Irregular field-like tonal patches, deliberately not cadastral data.
   vec2 q=mat2(.94,-.342,.342,.94)*p;
   vec2 cell=floor(q/vec2(6.8,4.2));
   vec2 uv=fract(q/vec2(6.8,4.2));
   float cover=${decorativeFields?'smoothstep(.53,.70,artFbm(p*.075+19.))':'0.'};
   float edge=1.-smoothstep(.018,.065,min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y)));
   float tint=artHash(cell);
   float rows=.5+.5*sin((tint>.5?q.x:q.y)*8.1);
   float detail=1.-smoothstep(.08,.55,length(fwidth(q)));
   vec3 crop=mix(vec3(.66,.90,.58),vec3(1.16,1.10,.70),tint);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*crop,cover*.87);
   diffuseColor.rgb*=1.-cover*detail*(.10*edge+.055*rows);
   diffuseColor.rgb*=.95+.10*artNoise(p*1.8);
   // V5.96 manual: close views (phone close-ups) showed a flat single green.
   // Add fine grass mottling that fades out before it can alias further away.
   float grassFw=length(fwidth(p));
   float nearA=1.-smoothstep(.02,.07,grassFw),nearB=1.-smoothstep(.006,.022,grassFw);
   diffuseColor.rgb*=1.+nearA*(artNoise(p*9.3)-.5)*.16+nearB*(artNoise(p*23.7+3.1)-.5)*.12;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.05,1.03,.86),nearA*smoothstep(.62,.8,artNoise(p*3.1+7.7))*.5);`,noiseGLSL);
 const relief=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1}),'slopes',`
   vec2 p=countyWorld.xz;
   vec3 reliefIn=diffuseColor.rgb;
   float canopy=artFbm(p*.20+5.);
   float elevation=smoothstep(.5,3.7,countyWorld.y);
   diffuseColor.rgb*=mix(vec3(.72,.84,.75),vec3(1.16,1.10,.91),canopy);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.88,1.01,1.07),elevation*.52);
   float grain=artNoise(p*2.4);
   diffuseColor.rgb*=1.+(grain-.5)*.12*(1.-smoothstep(.12,.7,length(fwidth(p))));
   // V5.96: low slopes take the plain's colour so the edge of the relief mesh
   // no longer shows as a pale stair-stepped polygon on the flat ground.
   vec3 plainTone=vec3(.262,.479,.133)*mix(vec3(.80,.93,.78),vec3(1.06,1.05,.88),artFbm(p*.045))*(.95+.10*artNoise(p*1.8));
   // diffuseColor already holds vertex colour x cover detail here: swap the
   // vertex colour for the plain tone and keep the cover detail.
   diffuseColor.rgb=mix(reliefIn/max(vColor.rgb,vec3(.03))*plainTone,diffuseColor.rgb,smoothstep(.04,.6,countyWorld.y));
 `,noiseGLSL);
 {
  // V5.96: low slopes also take the plain's flat shading, so the cut edge of
  // the relief mesh stops showing as a lighter stair-stepped polygon.
  const prior=relief.onBeforeCompile,key=relief.customProgramCacheKey.bind(relief);
  relief.onBeforeCompile=function(sh,r){prior.call(this,sh,r);sh.fragmentShader=sh.fragmentShader.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n normal=normalize(mix(normal,normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),1.-smoothstep(.04,.6,countyWorld.y)));');};
  relief.customProgramCacheKey=()=>key()+'-flat-low-v596';
 }
 const water=finish(new T.MeshStandardMaterial({color:'#429eac',roughness:.62,metalness:.02}),'sea',`
   vec2 p=countyWorld.xz;
   float currents=artFbm(p*.025+vec2(countyWaterTime*.008,0.));
   diffuseColor.rgb*=mix(vec3(.69,.87,.96),vec3(1.10,1.13,1.05),currents);
   float phase=p.x*.48+p.y*.26-countyWaterTime*.65+artFbm(p*.16)*5.;
   float crest=smoothstep(.86,.99,.5+.5*sin(phase));
   float broken=smoothstep(.49,.82,artNoise(p*.42+vec2(countyWaterTime*.035,0.)));
   float detail=1.-smoothstep(.5,2.,length(fwidth(p)));
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.72,.88,.83),crest*broken*.095*detail);
 `,noiseGLSL+'uniform float countyWaterTime;');
 const orig=water.onBeforeCompile,waterKey=water.customProgramCacheKey.bind(water);let ripplePrograms=0;
 water.onBeforeCompile=shader=>{shader.uniforms.countyWaterTime=waterTime;orig(shader);
  const patched=patchWaterRipple(shader.fragmentShader);if(!patched)throw Error('sea normal shader hook missing');
  shader.fragmentShader=patched;ripplePrograms++;
 };
 water.customProgramCacheKey=()=>waterKey()+'-water-normal-ripple-v592';
 if(sourceCover){
  for(const material of [plain,relief]){
   const prior=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
   material.onBeforeCompile=function(s,r){prior.call(this,s,r);s.uniforms.coverMap={value:sourceCover.texture};s.uniforms.coverClassMap={value:sourceCover.classTexture};s.uniforms.coverBounds={value:sourceCover.bounds};s.uniforms.forestCanopyMap={value:sourceCover.forestCanopy};
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D coverMap;uniform sampler2D coverClassMap;uniform sampler2D forestCanopyMap;uniform vec4 coverBounds;').replace('#include <color_fragment>',`#include <color_fragment>\n vec2 coverUV=(countyWorld.xz-coverBounds.xy)/coverBounds.zw;\n if(all(greaterThanEqual(coverUV,vec2(0.)))&&all(lessThanEqual(coverUV,vec2(1.)))){vec4 landCover=texture2D(coverMap,coverUV);diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.50),vec3(1.16),landCover.rgb),landCover.a*.88);\n vec4 lc=texture2D(coverClassMap,coverUV);\n float cropMask=smoothstep(.48,.94,lc.r);\n vec2 cropP=mat2(.95,-.312,.312,.95)*countyWorld.xz;\n float cropTone=artHash(floor(cropP/vec2(.75,.58))+23.);\n float cropDetail=1.-smoothstep(.025,.17,length(fwidth(cropP)));\n float rowPhase=(cropTone>.5?cropP.x:cropP.y)*70.;\n float cropRows=mix(.5,.5+.5*sin(rowPhase),1.-smoothstep(.65,2.5,fwidth(rowPhase)));\n vec2 cropTile=fract(cropP/vec2(.75,.58));\n float cropBank=1.-smoothstep(.018,.085,min(min(cropTile.x,1.-cropTile.x),min(cropTile.y,1.-cropTile.y)));\n diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.48,.77,.39),vec3(1.12,1.05,.62),cropTone),cropMask*.78);\n diffuseColor.rgb*=1.-cropMask*cropDetail*(.15*cropRows+.16*cropBank);\n float forestMask=smoothstep(.55,.94,lc.b);\n float grove=artFbm(countyWorld.xz*.65+31.);\n vec3 forestTexel=texture2D(forestCanopyMap,countyWorld.xz/4.8).rgb;\n float forestDetail=1.-smoothstep(.12,.75,length(fwidth(countyWorld.xz)));\n vec3 crownLight=mix(vec3(.48,.58,.48),vec3(1.28,1.23,1.04),forestTexel.r);\n crownLight*=mix(vec3(.86,1.01,.90),vec3(1.16,1.05,.84),forestTexel.g);\n vec3 crownMass=mix(vec3(.76,.89,.74),vec3(1.06,1.11,.93),grove);\n diffuseColor.rgb*=mix(vec3(1.),crownMass*mix(vec3(.87,.95,.86),crownLight,forestDetail*.42),forestMask*.92);\n float urbanMask=smoothstep(.55,.94,lc.g);\n float urbanTone=artNoise(countyWorld.xz*.85+13.);\n diffuseColor.rgb*=mix(vec3(1.),mix(vec3(.88,.86,.80),vec3(1.10,1.06,.97),urbanTone),urbanMask*.38);\n float inlandWater=smoothstep(.55,.96,lc.a);\n diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.30,.52,.40),inlandWater*.34);}`);
    const detailed=patchCoverSurfaceDetail(s.fragmentShader);if(!detailed)throw Error('cover detail shader hooks missing');s.fragmentShader=detailed;coverPrograms++;
   };material.customProgramCacheKey=()=>key()+'-worldcover-v596';material.needsUpdate=true;
  }
 }
 return {plain,relief,water,forestDetailReceipt:()=>({mode:'rotated-warped-class-gated-canopy-v596',...sourceCover?.forestDetail,compiledPrograms:coverPrograms,forestTextureLookups:1,cropEdgeAntialias:true,extraMeshes:0,sourceClassificationChanged:false,geometryChanged:false,surveyedTrees:false}),setSeconds:n=>{waterTime.value=Number.isFinite(n)?n:0;},waterRippleReceipt:()=>({mode:'two-direction-visual-normal-v592',compiledPrograms:ripplePrograms,seconds:waterTime.value,maxSlope:.093,fadeFootprint:[.10,.48],maxRoughnessDelta:.055,geometryChanged:false,collisionChanged:false,weatherObserved:false})};
}
export function addRailSleepers(scene,points){
 const entries=[];
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i],x=b[0]-a[0],z=b[1]-a[1],length=Math.hypot(x,z);
  if(length<.8)continue;
  const count=Math.max(1,Math.floor(length/1.14));
  for(let j=0;j<count;j++){const u=(j+.5)/count;entries.push([a[0]+x*u,a[1]+z*u,Math.atan2(x,z)]);}
 }
 const mesh=new T.InstancedMesh(new T.BoxGeometry(.78,.047,.115),new T.MeshStandardMaterial({color:'#836b51',roughness:.95}),entries.length);
 const place=new T.Object3D(), tones=['#d6c6ae','#eee0bf','#baa791'].map(x=>new T.Color(x));
 entries.forEach(([x,z,heading],i)=>{place.position.set(x,.224,z);place.rotation.y=heading;place.updateMatrix();mesh.setMatrixAt(i,place.matrix);mesh.setColorAt(i,tones[i%tones.length]);});
 mesh.instanceMatrix.needsUpdate=true;
 scene.add(mesh);
 return entries.length;
}
export function addGroundedRoadFinish(scene,paths,elevate=()=>0,widthAt=()=>1,{arterial=false,bridgeDeckAt=()=>0,junctions=[],shoulderEdge=null}={}){
 const usable=paths.map(line=>renderRoadLine(line)).filter(x=>x.length>1),reports=[];
 const layers={shoulder:{pos:[],indices:[]},asphalt:{pos:[],indices:[]},edges:{pos:[],indices:[]},center:{pos:[],indices:[]},bridgeStructure:{pos:[],indices:[]},bridgeGuards:{pos:[],indices:[]}};
 const lerp=(a,b,t)=>a+(b-a)*t;
 for(const line of usable){
  const ribbon=continuousRoadRibbon(line,1.16,widthAt);
  reports.push({segments:ribbon.segments.length,joins:ribbon.joins.length,omitted:ribbon.omitted,pinched:ribbon.pinched,recovered:ribbon.recovered,reversals:ribbon.reversals,width:ribbonWidthAudit(ribbon,line)});
  const joins=new Map(ribbon.joins.map(j=>[j.i,j]));
  const grade=line.map((p,i)=>elevate(line,p,i)),shell=line.map(p=>overpassShellSection(bridgeDeckAt(p)));
  const row=([a,b],i)=>{const p=line[i],half=Math.hypot(a[0]-b[0],a[1]-b[1])*.5,fit=Math.min(1,half/.58),lift=.35+.65*Math.min(1,Math.max(0,widthAt(line,p,i)));return {a,b,p,half,fit,lift,grade:grade[i],shell:shell[i]};};
  const at=(r,k,y)=>[lerp(r.a[0],r.b[0],(1+k)/2),r.grade+y*r.lift,lerp(r.a[1],r.b[1],(1+k)/2)];
  // Only the outside of the shoulder can taper. Keep asphalt, lines and the center fixed.
  const edge=(layer,r,k,y)=>at(r,layer===layers.shoulder&&shoulderEdge&&Math.abs(k)===1?
   k*Math.max(.83,Math.min(1,shoulderEdge(r.p,k<0?r.a:r.b))):k,y);
  const quad=(layer,a,b,l,r,y)=>{const o=layer.pos.length/3;layer.pos.push(...edge(layer,a,l,y),...edge(layer,a,r,y),...edge(layer,b,l,y),...edge(layer,b,r,y));layer.indices.push(o,o+2,o+1,o+1,o+2,o+3);};
  const patch=(layer,a,b,k0,k1,y0,y1)=>{const o=layer.pos.length/3;layer.pos.push(...at(a,k0,a.shell[y0]),...at(a,k1,a.shell[y1]),...at(b,k0,b.shell[y0]),...at(b,k1,b.shell[y1]));layer.indices.push(o,o+2,o+1,o+1,o+2,o+3);};
  const mixRow=(a,b,t)=>({a:a.a.map((v,i)=>lerp(v,b.a[i],t)),b:a.b.map((v,i)=>lerp(v,b.b[i],t)),grade:lerp(a.grade,b.grade,t),lift:lerp(a.lift,b.lift,t)});
  let d=0;
  const joinLayer=(layer,a,b,k,y)=>{
   // Both ends are centered on the same source vertex. Fill the outer bevel
   // with a triangle; never draw a diagonal across a missing source segment.
   const center=at(a,0,y),u=edge(layer,a,k,y),v=edge(layer,b,k,y);
   const area=(u[0]-center[0])*(v[2]-center[2])-(u[2]-center[2])*(v[0]-center[0]);
   if(Math.abs(area)<1e-10)return;
   // Match the top-surface orientation for consistent lighting.
   const o=layer.pos.length/3;layer.pos.push(...center,...u,...v);layer.indices.push(...(area<0?[o,o+1,o+2]:[o,o+2,o+1]));
  };
  for(const segment of ribbon.segments){
   const i=segment.i,a=row(segment.a,i-1),b=row(segment.b,i),l=Math.hypot(b.p[0]-a.p[0],b.p[1]-a.p[1]);
   const join=joins.get(i-1);
   if(join){
    const prev=row(join.a,i-1),next=row(join.b,i-1);
    // Synchronize the corner elevation offset of the two cross-sections,
    // while retaining their own road widths away from the join.
    const jlift=Math.min(prev.lift,next.lift);
    const left={...prev,lift:jlift},right={...next,lift:jlift};
    for(const sign of [-1,1]){
     joinLayer(layers.shoulder,left,right,sign,.061);
     joinLayer(layers.asphalt,left,right,sign*.83,.082);
    }
   }
   {
    quad(layers.shoulder,a,b,-1,1,.061);
    quad(layers.asphalt,a,b,-.83,.83,.082);
    if(a.shell.weight>0||b.shell.weight>0){
     patch(layers.bridgeStructure,a,b,-1,1,'bottom','bottom');
     for(const side of [-1,1]){
      patch(layers.bridgeStructure,a,b,side,side,'bottom','shoulder');
      patch(layers.bridgeGuards,a,b,side*.91,side*.91,'shoulder','barrierTop');
      patch(layers.bridgeGuards,a,b,side*.91,side*.99,'barrierTop','barrierTop');
      patch(layers.bridgeGuards,a,b,side*.99,side*.99,'barrierTop','shoulder');
     }
    }
    const nearJunction=junctions.some(p=>Math.hypot(p[0]-a.p[0],p[1]-a.p[1])<.85||Math.hypot(p[0]-b.p[0],p[1]-b.p[1])<.85);
    if(Math.min(a.fit,b.fit)>.08&&!nearJunction){
     quad(layers.edges,a,b,-.73,-.69,.090);quad(layers.edges,a,b,.69,.73,.090);
     const period=.92;
     for(let j=Math.floor(d/period);j*period<d+l;j++){
      const u=Math.max(d,j*period),v=Math.min(d+l,j*period+.36);
      if(v-u>.008)quad(layers.center,mixRow(a,b,(u-d)/l),mixRow(a,b,(v-d)/l),-.027,.027,.091);
     }
    }
   }
   d+=l;
  }
 }
 const colors={shoulder:'#b4aa96',asphalt:'#434d52',edges:'#f2f0de',center:'#f1ca67',bridgeStructure:'#a49f8f',bridgeGuards:'#c5c0af'};
 for(const [name,{pos,indices}] of Object.entries(layers)){
  if(!indices.length)continue;const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setIndex(indices);g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color:colors[name],roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1}));mesh.name='道路連續表面-'+name;mesh.receiveShadow=true;scene.add(mesh);
 }
 return reports;
}

// Small pockets of landscaping, not a tree inventory. Test crown radius and
// flat, dry terrain at placement; reserve trunks for point-to-walk collision.
export function addCivicGreens(scene,anchor,isClear,heightAt){
 if(!anchor)return [];
 const point=(x,z,b)=>[anchor[0]+x,anchor[1]+z,b];
 const choices=[point(-8.5,11.5,1.12),point(-11.5,9.7,.95),point(-10.2,15.8,.82),point(-15.1,13.2,1.24),
  point(-16.8,10.2,.70),point(6.2,12.4,.86),point(9.0,15.5,1.14),point(7.8,10.4,.74),
  point(-8.1,-7.6,1.05),point(-10.7,-8.8,.73),point(-13.7,-7.2,1.13),point(10.3,-8.7,.95)];
 const accepted=[];
 const trunk=new T.CylinderGeometry(.065,.12,.66,8), leaves=new T.IcosahedronGeometry(.65,1);
 const stemMat=new T.MeshStandardMaterial({color:'#947557',roughness:1});
 const leafMat=new T.MeshStandardMaterial({color:'#edf0d5',roughness:.96});
 const shades=['#539765','#689c75','#7faf83','#93b36f'].map(x=>new T.Color(x));
 const stems=new T.InstancedMesh(trunk,stemMat,choices.length);
 const crowns=new T.InstancedMesh(leaves,leafMat,choices.length*4);const stamp=new T.Object3D();let t=0,l=0;
 const set=(mesh,index,x,y,z,sx,sy,sz,angle=0)=>{stamp.position.set(x,y,z);stamp.scale.set(sx,sy,sz);stamp.rotation.y=angle;stamp.updateMatrix();mesh.setMatrixAt(index,stamp.matrix);};
 for(const [x,z,s] of choices){
  const y=heightAt(x,z),r=.95*s;
  if(!Number.isFinite(y)||y>.21||!isClear(x,z,r)||accepted.some(p=>Math.hypot(x-p.x,z-p.z)<r+1.05))continue;
  accepted.push({x,z,radius:.21*s,kind:'landscape-tree'});
  set(stems,t++,x,y+.32*s,z,s,s,s);
  for(const [a,b,h,k] of [[-.29,-.15,.86,.82],[.31,-.21,1.07,.84],[0,.26,1.01,.78],[0,-.05,1.43,.67]]){
   set(crowns,l,x+a*s,y+h*s,z+b*s,s*k,s*k*.90,s*k,(t+l)*.81);crowns.setColorAt(l,shades[(t+l)%shades.length]);l++;
  }
 }
 stems.count=t;crowns.count=l;stems.instanceMatrix.needsUpdate=true;crowns.instanceMatrix.needsUpdate=true;
 stems.castShadow=true;crowns.castShadow=true;stems.receiveShadow=true;crowns.receiveShadow=true;
 scene.add(stems,crowns);
 return accepted;
}
