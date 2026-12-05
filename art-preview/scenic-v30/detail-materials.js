import * as THREE from 'three';

// Each finish uses the same shader per material type; no downloaded textures or texture atlas.
const patterns={
 heritage:`float g=detailNoise(p*10.0);float grit=detailNoise(p*37.0);
  float wide=detailNoise(p*1.9);float fade=1.-smoothstep(.018,.105,length(fwidth(p)));
  shade=.88+.115*wide+.08*g*fade+.07*(grit-.5)*fade;`,
 bark:`float g=detailNoise(p*vec2(36.,3.)); float s=detailNoise(p*vec2(81.,9.)); shade=.81+.17*g+.09*s;`,
 canopy:`float tone=detailNoise(p*4.); float mottles=detailNoise(p*15.); float fade=1.-smoothstep(.024,.10,length(fwidth(p)));
  shade=.84+.22*tone+.14*(mottles-.5)*fade;`,
 cliff:`float g=detailNoise(p*18.); float s=detailNoise(p*53.); shade=.82+.18*g+.12*s;`,
 plaster:`float m=detailNoise(p*12.0); float g=detailNoise(p*65.0); shade=0.92+.085*m+.07*g;`,
 stone:`vec2 c=p*vec2(3.5,4.2);c.x+=mod(floor(c.y),2.0)*.5;
  vec2 e=min(fract(c),1.-fract(c));float seam=smoothstep(.022,.085,min(e.x,e.y));
  shade=mix(.65,.91+.11*detailNoise(floor(c)),seam)+.065*detailNoise(p*31.0);`,
 tiles:`vec2 c=p*vec2(5.3,7.7);c.x+=mod(floor(c.y),2.0)*.5;
  vec2 e=min(fract(c),1.-fract(c));float seam=smoothstep(.035,.10,min(e.x,e.y));
  shade=mix(.62,.87+.18*detailNoise(floor(c)),seam)+.065*sin(c.y*6.28318);`,
 timber:`float g=sin(23.0*p.x+3.0*detailNoise(p*vec2(3.0,10.0))+p.y*.7);
  float s=smoothstep(.06,.15,min(fract(p.x*3.6),1.-fract(p.x*3.6)));
  shade=.83+.09*s+.07*g+.095*detailNoise(p*vec2(15.,3.));`,
 lane:`float speckle=detailNoise(p*46.0);float tone=detailNoise(p*3.6);
  float fade=1.-smoothstep(.016,.11,length(fwidth(p)));shade=.91+.13*tone+.10*(speckle-.5)*fade;`,
 tarmac:`shade=.83+.17*detailNoise(p*21.0)+.1*detailNoise(p*74.0);`,
 glass:`float g=sin((p.x+p.y*.51)*12.0);shade=.92+.11*g+.14*smoothstep(.7,1.,g);`,
 fabric:`float a=sin(p.x*177.0)*sin(p.y*179.0); float f=min(1.0,length(fwidth(p))*34.0);
  shade=.95+.075*a*(1.-f)+.07*detailNoise(p*27.); `,
 hair:`shade=.86+.11*sin(p.x*105.+6.0*detailNoise(p*21.))+.10*detailNoise(p*20.); `
};
export function surfaceFinish(m,type){
 if(!patterns[type])return m;
 m.customProgramCacheKey=()=>type+'-surface-v1';
 m.onBeforeCompile=shader=>{
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vSurfacePoint; varying vec3 vSurfaceNormal;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSurfacePoint = position; vSurfaceNormal = abs(normal);');
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>',`#include <common>
   varying vec3 vSurfacePoint; varying vec3 vSurfaceNormal;
   float detailHash(vec2 p){return fract(sin(dot(p,vec2(41.73,137.61)))*45758.31);}
   float detailNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(detailHash(i),detailHash(i+vec2(1.,0.)),f.x),mix(detailHash(i+vec2(0.,1.)),detailHash(i+vec2(1.)),f.x),f.y);}
   `).replace('#include <color_fragment>',`#include <color_fragment>
    vec2 p=vSurfaceNormal.y>.55?vSurfacePoint.xz:(vSurfaceNormal.x>.65?vSurfacePoint.zy:vSurfacePoint.xy);
    float shade=1.0; ${patterns[type]}
    diffuseColor.rgb*=max(.52,shade);
   `);
 };
 return m;
}

// Beveled form with real silhouette lighting, not flat outline decals.
export function roundedGeometry(w,h,d,r,n=4){
 const g=new THREE.BoxGeometry(1,1,1,n,n,n);
 const rad=Math.min(r,w*.46,h*.46,d*.46),p=g.getAttribute('position');
 for(let i=0;i<p.count;i++){
  const x=p.getX(i),y=p.getY(i),z=p.getZ(i);
  const signed=(a,max)=>Math.min(max,Math.max(-max,a));
  const xw=x*w,yh=y*h,zd=z*d;
  const cx=signed(xw,w*.5-rad),cy=signed(yh,h*.5-rad),cz=signed(zd,d*.5-rad);
  const len=Math.hypot(xw-cx,yh-cy,zd-cz)||1;
  p.setXYZ(i,cx+(xw-cx)*rad/len,cy+(yh-cy)*rad/len,cz+(zd-cz)*rad/len);
 }
 p.needsUpdate=true;g.computeVertexNormals();return g;
}
