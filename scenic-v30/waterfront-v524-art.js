import * as T from 'three';
const mat=color=>new T.MeshStandardMaterial({color,roughness:.88});
export function waterfrontMask(rings){
 const all=rings.flat(),x=Math.min(...all.map(p=>p[0]))-.12,z=Math.min(...all.map(p=>p[1]))-.12,w=Math.max(...all.map(p=>p[0]))-x+.12,h=Math.max(...all.map(p=>p[1]))-z+.12;
 const cv=document.createElement('canvas');cv.width=cv.height=2048;const c=cv.getContext('2d');c.fillStyle='#000';c.fillRect(0,0,2048,2048);c.fillStyle='#fff';
 for(const ring of rings){c.beginPath();ring.forEach(([a,b],i)=>c[i?'lineTo':'moveTo']((a-x)/w*2048,(b-z)/h*2048));c.closePath();c.fill();}
 const tex=new T.CanvasTexture(cv);tex.minFilter=tex.magFilter=T.NearestFilter;tex.generateMipmaps=false;
 return m=>{const old=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(s,r){old.call(this,s,r);s.uniforms.wfTex={value:tex};s.uniforms.wfBox={value:new T.Vector4(x,z,w,h)};
 s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 wfXZ;').replace('#include <worldpos_vertex>','#include <worldpos_vertex>\nwfXZ=(modelMatrix*vec4(transformed,1.)).xz;');
 s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec2 wfXZ;uniform sampler2D wfTex;uniform vec4 wfBox;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nvec2 wfUV=(wfXZ-wfBox.xy)/wfBox.zw;if(all(greaterThanEqual(wfUV,vec2(0.)))&&all(lessThanEqual(wfUV,vec2(1.)))&&texture2D(wfTex,vec2(wfUV.x,1.-wfUV.y)).r>.5)discard;');};m.customProgramCacheKey=()=>key()+'-wf524';m.needsUpdate=true;return m;};
}
const shape=r=>new T.Shape(r.map(([x,z])=>new T.Vector2(x,-z)));
function flat(g,r,y,material,name){const geo=new T.ShapeGeometry(shape(r));geo.rotateX(-Math.PI/2);const m=new T.Mesh(geo,material);m.position.y=y;m.name=name;m.receiveShadow=true;g.add(m);}
function beam(g,a,b,y,w,h,material){const dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l<.001)return;const m=new T.Mesh(new T.BoxGeometry(w,h,l+.003),material);m.position.set((a[0]+b[0])/2,y,(a[1]+b[1])/2);m.rotation.y=Math.atan2(dx,dz);g.add(m);}
function wall(g,ring,y,closed,material,skip=()=>false){const pos=[],ix=[];for(const [x,z] of ring)pos.push(x,.003,z,x,y,z);for(let i=0;i<ring.length-(closed?0:1);i++){const j=(i+1)%ring.length,a=ring[i],b=ring[j];if(skip((a[0]+b[0])/2,(a[1]+b[1])/2))continue;ix.push(i*2,j*2,i*2+1,i*2+1,j*2,j*2+1);}const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();g.add(new T.Mesh(geo,material));}
function segmentedWall(g,segments,y,material,name){
 const pos=[],ix=[];
 for(const [a,b] of segments){const k=pos.length/3;pos.push(a[0],.003,a[1],a[0],y,a[1],b[0],.003,b[1],b[0],y,b[1]);ix.push(k,k+2,k+1,k+1,k+2,k+3);}
 if(!ix.length)return;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(ix);geo.computeVertexNormals();const mesh=new T.Mesh(geo,material);mesh.name=name;g.add(mesh);
}
function sign(g,p,name){const cv=document.createElement('canvas');cv.width=512;cv.height=112;const c=cv.getContext('2d');c.fillStyle='#f9efd5';c.fillRect(0,0,512,112);c.strokeStyle='#496e65';c.lineWidth=6;c.strokeRect(3,3,506,106);c.fillStyle='#344b42';c.font='bold 43px system-ui';c.textAlign='center';c.textBaseline='middle';c.fillText(name,256,56,490);const tx=new T.CanvasTexture(cv);tx.colorSpace=T.SRGBColorSpace;const s=new T.Sprite(new T.SpriteMaterial({map:tx,depthWrite:false}));s.position.set(p[0],.55,p[1]);s.scale.set(1.05,.23,1);g.add(s);}
export function mountWaterfront(scene,m,bay,geo){
 const g=new T.Group();g.name='東港溪及雙港來源水岸';scene.add(g);
 flat(g,m.river.ring,-.30,mat('#4e9497'),'東港溪下游');
 const stone=new T.MeshStandardMaterial({color:'#b4ae95',side:T.DoubleSide,roughness:.96});
 segmentedWall(g,m.coastWalls,-.73,stone,'雙港海岸外緣');
 segmentedWall(g,m.riverWalls,-.30,stone,'東港溪外緣');
 segmentedWall(g,m.lagoonWalls,-.73,stone,'潟湖外緣（排除連通水道）');
 const concrete=mat('#c5c0ad'),quay=mat('#d5c9aa'),deck=mat('#797f79'),red=mat('#a65b43');
 for(const line of m.breakwaters)for(let i=1;i<line.length;i++)beam(g,line[i-1],line[i],-.27,.055,.46,concrete);
 for(const r of m.piers)flat(g,r,.012,quay,'碼頭來源輪廓');
 for(const b of m.bridges){for(let i=1;i<b.line.length;i++)beam(g,b.line[i-1],b.line[i],.10,.15,.08,deck);if(b.arch){const a=b.line[0],z=b.line.at(-1),dx=z[0]-a[0],dz=z[1]-a[1],l=Math.hypot(dx,dz)||1;for(const s of [-.055,.055]){const curve=new T.CatmullRomCurve3(Array.from({length:17},(_,i)=>{const t=i/16;return new T.Vector3(a[0]+dx*t-dz/l*s,.17+.28*Math.sin(Math.PI*t),a[1]+dz*t+dx/l*s);}));g.add(new T.Mesh(new T.TubeGeometry(curve,24,.014,6,false),red));}sign(g,[(a[0]+z[0])/2,(a[1]+z[1])/2],b.name);}}
 // The actual mapped footprint replaces the invented rectangular market.
 const roof=new T.ExtrudeGeometry(shape(m.market),{depth:.10,bevelEnabled:false});roof.rotateX(-Math.PI/2);const building=new T.Mesh(roof,mat('#d8c3a0'));building.position.y=.012;g.add(building);flat(g,m.market,.12,mat('#9a6950'),'華僑市場屋頂縮景');
 sign(g,geo(120.43733,22.47047),'鹽埔漁港');sign(g,geo(120.4442,22.4669),'東港漁港');
 return {coast:m.coast.length,bridges:m.bridges.length,piers:m.piers.length,breakwaters:m.breakwaters.length,market:m.market.length};
}
