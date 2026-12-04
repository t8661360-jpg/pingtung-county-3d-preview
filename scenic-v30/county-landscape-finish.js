import * as T from 'three';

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
 material.customProgramCacheKey=()=> 'county-landscape-'+style+'-v1';
 return material;
}
export function landscapeMaterials(){
 const waterTime={value:0};
 const plain=finish(new T.MeshStandardMaterial({color:'#a1bc86',roughness:.96}),'plains',`
   vec2 p=countyWorld.xz;
   float broad=0.5+0.5*sin(p.x*.082+p.y*.048+0.76*sin(p.y*.104));
   float fieldPatch=smoothstep(.38,.68,broad)*smoothstep(.44,.68,.5+.5*sin(p.x*.147-p.y*.105));
   float furrow=(.5+.5*sin(p.y*.82+.20*sin(p.x*.19)));
   float fleck=(.5+.5*sin(p.x*1.52)*sin(p.y*1.41));
   diffuseColor.rgb=mix(diffuseColor.rgb*.87,diffuseColor.rgb*1.15,broad);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.22,1.04,.82),fieldPatch*(.39+.10*furrow));
   diffuseColor.rgb*=.97+.06*fleck;`);
 const relief=finish(new T.MeshStandardMaterial({vertexColors:true,roughness:.94,polygonOffset:true,polygonOffsetFactor:-1}),'slopes',`
   vec2 p=countyWorld.xz;
   float folded=0.5+0.5*sin(p.x*.46-p.y*.23+0.6*sin(p.y*.18));
   diffuseColor.rgb*=.91+.14*folded;
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.94,1.02,1.06),smoothstep(.5,3.7,countyWorld.y)*.71);`);
 const water=finish(new T.MeshStandardMaterial({color:'#76c7c7',roughness:.53,metalness:.03}),'sea',`
   vec2 p=countyWorld.xz;
   float currents=.5+.5*sin(p.x*.027-p.y*.049+.55*sin(p.y*.072));
   float wave=.5+.5*sin(p.x*.77+p.y*.39-countyWaterTime*.81+.60*sin(p.y*.24));
   float broken=.5+.5*sin(p.x*.37-p.y*.44+countyWaterTime*.32);
   float sparkle=smoothstep(.76,.985,wave)*smoothstep(.35,.91,broken);
   diffuseColor.rgb*=vec3(.79, .93,1.04)+vec3(.15,.11,.07)*currents;
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.81,.92,.84),sparkle*.085);`,'uniform float countyWaterTime;');
 const orig=water.onBeforeCompile;
 water.onBeforeCompile=shader=>{shader.uniforms.countyWaterTime=waterTime;orig(shader);};
 return {plain,relief,water,setSeconds:n=>{waterTime.value=Number.isFinite(n)?n:0;}};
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
export function addGroundedRoadFinish(scene,paths,elevate=()=>0,widthAt=()=>1,{arterial=false}={}){
 const usable=paths.map(line=>line.filter((p,i)=>!i||Math.hypot(p[0]-line[i-1][0],p[1]-line[i-1][1])>.008)).filter(x=>x.length>1);
 function draw(width,y,color){
  let pos=[],tri=[];
  const n=(a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],m=Math.hypot(dx,dz)||1;return [-dz/m,dx/m];};
  for(const line of usable){
   for(const [i,p] of line.entries()){
    const before=n(line[Math.max(0,i-1)],line[i||1]),after=n(line[Math.min(i,line.length-2)],line[Math.min(i+1,line.length-1)]);
    const x=before[0]+after[0],z=before[1]+after[1],m=Math.hypot(x,z);
    const mx=m>.13?x/m:after[0],mz=m>.13?z/m:after[1];
    const scale=widthAt(line,p,i);
    const delta=width*scale*.5/Math.max(.57,mx*after[0]+mz*after[1]);
    const at=pos.length/3,base=y+elevate(line,p,i);pos.push(p[0]+mx*delta,base,p[1]+mz*delta,p[0]-mx*delta,base,p[1]-mz*delta);
    if(i>0)tri.push(at-2,at,at-1,at-1,at,at+1);
   }
  }
  const meshGeometry=new T.BufferGeometry();meshGeometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));meshGeometry.setIndex(tri);meshGeometry.computeVertexNormals();
  const mesh=new T.Mesh(meshGeometry,new T.MeshStandardMaterial({color,roughness:.94,side:T.DoubleSide}));mesh.receiveShadow=true;scene.add(mesh);
 }
 // Provincial pavement uses Happiness Island's neutral road palette, not the
 // sand colour used for paths. The original crown and footprint are unchanged.
 draw(1.16,.141,arterial?'#84847a':'#bfaa89');
 draw(.91,.179,arterial?'#858985':'#e5d0ac');
 if(arterial){
  const verts=[];
  for(const line of usable){
   let travelled=0;
   for(let i=1;i<line.length;i++){
    const a=line[i-1],b=line[i],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);
    if(l<.015)continue;
    const fit=Math.min(widthAt(line,a,i-1),widthAt(line,b,i)),n=[-dz/l,dx/l];
    const ey=[elevate(line,a,i-1),elevate(line,b,i)];
    // Preserve a legible unmarked pavement on miniature sections that are
    // too narrow to support a realistic visible lane stripe.
    if(fit>.44){
     const w=.026*fit,period=1.45;
     const y=(u)=>.195+ey[0]+(ey[1]-ey[0])*u;
     for(let k=Math.floor(travelled/period);k*period<travelled+l;k++){
      const start=Math.max(travelled,k*period),end=Math.min(travelled+l,k*period+.53);
      if(end-start<.008)continue;
      const p=(u,side)=>[a[0]+dx*u+n[0]*w*side,y(u),a[1]+dz*u+n[1]*w*side];
      const u=(start-travelled)/l,v=(end-travelled)/l;
      verts.push(...p(u,-1),...p(v,-1),...p(u,1),...p(u,1),...p(v,-1),...p(v,1));
     }
    }
    travelled+=l;
   }
  }
  if(verts.length){
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(verts,3));g.computeVertexNormals();
   const m=new T.Mesh(g,new T.MeshStandardMaterial({color:'#e0c793',side:T.DoubleSide,roughness:.9}));
   m.name='省道比例標線';m.receiveShadow=true;scene.add(m);
  }
 }
 return 2;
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
