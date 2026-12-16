// Existing source pond triangles remain unchanged. Per-pond animation is a
// stylized educational effect, not a live aerator or dry-pond inventory.
export function pondFoamPlan(id,ring,triangles){
 if(!Number.isSafeInteger(id)||!Array.isArray(ring)||ring.length<3||ring.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))||!Array.isArray(triangles))return null;
 const dist=(p,a,b)=>{const dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=n?Math.max(0,Math.min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dz)/n)):0;return Math.hypot(p[0]-a[0]-dx*t,p[1]-a[1]-dz*t);};
 const contains=p=>{let inside=false;for(let i=0,j=ring.length-1;i<ring.length;j=i++){const a=ring[i],b=ring[j];if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside;};
 let best=null;
 for(const tri of triangles){
  if(!Array.isArray(tri)||tri.length!==3||!tri.every(i=>Number.isInteger(i)&&i>=0&&i<ring.length))continue;
  const p=tri.map(i=>ring[i]).reduce((s,v)=>[s[0]+v[0]/3,s[1]+v[1]/3],[0,0]);
  if(!contains(p))continue;
  const clearance=Math.min(...ring.map((a,i)=>dist(p,a,ring[(i+1)%ring.length])));
  if(clearance>1e-7&&(!best||clearance>best.clearance))best={point:p,clearance};
 }
 if(!best)return null;
 const seed=(Math.imul(id>>>0,2654435761)>>>0)/4294967296;
 const radius=Math.min(.045,best.clearance*.72);
 return {...best,radius,phase:seed*6.283185307179586,enabled:radius>=.005&&seed<.60};
}
export function addMappedPondSurface(material,time){
 const prior=material.onBeforeCompile,key=material.customProgramCacheKey.bind(material);
 material.onBeforeCompile=function(s,r){
  prior.call(this,s,r);s.uniforms.pondSeconds=time;
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 pondVisual; varying vec4 pondFx; varying vec2 pondXZ; varying vec3 pondWorld;')
    .replace('#include <worldpos_vertex>','#include <worldpos_vertex>\npondFx=pondVisual;pondXZ=position.xz;pondWorld=(modelMatrix*vec4(transformed,1.0)).xyz;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform float pondSeconds; varying vec4 pondFx; varying vec2 pondXZ; varying vec3 pondWorld;')
    .replace('#include <color_fragment>',`#include <color_fragment>
    {
     vec3 bankColor=diffuseColor.rgb;
     vec3 viewPond=normalize(cameraPosition-pondWorld);
     float fresnelPond=pow(1.-clamp(abs(viewPond.y),0.,1.),3.);
     float longWave=.5+.5*sin(pondXZ.x*44.+pondXZ.y*27.-pondSeconds*1.8+pondFx.w);
     float visibleDetail=1.-smoothstep(.012,.065,length(fwidth(pondXZ)));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.67,.69),fresnelPond*.20);
     diffuseColor.rgb*=1.+(longWave-.5)*.09*visibleDetail;
     float radiusPond=max(pondFx.z,.0001);
     vec2 deltaPond=(pondXZ-pondFx.xy)/radiusPond;
     float dPond=length(deltaPond);
     float ripplePhase=dPond*16.-pondSeconds*4.+pondFx.w;
     float ripple=(.5+.5*sin(ripplePhase))*(1.-smoothstep(.32,1.,dPond));
     float spray=(1.-smoothstep(.10,.31,dPond))*(.68+.32*sin(pondSeconds*8.+pondFx.w));
     float aa=1.-smoothstep(.12,.7,fwidth(ripplePhase));
     float foam=(pondFx.z>0.?1.:0.)*visibleDetail*aa*clamp(spray+.32*ripple,0.,1.);
     diffuseColor.rgb=pondFx.z<0.?bankColor:mix(diffuseColor.rgb,vec3(.84,.95,.92),foam*.83);
    }`);
 };
 material.customProgramCacheKey=()=>key()+'-source-pond-ripple-bank-v596';material.needsUpdate=true;
 return material;
}
