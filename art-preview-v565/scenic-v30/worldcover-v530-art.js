import * as T from 'three';
import {planCoverScenery} from './worldcover-v530-model.js?v=v531';
import {forestCanopyTile} from './forest-surface-v559.js?v=v559';
import {foundationSkirt} from './ground-contact-v560.js?v=v560';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v560';
import {treeRootFit} from './fixed-ground-v561.js?v=v561';
import {settlementFacade} from './settlement-facade-v565.js?v=v565b';
import {treeCanopyStyle} from './canopy-style-v555.js?v=v555';
const palette={10:[126,183,119],20:[170,190,133],30:[180,201,133],40:[224,211,128],50:[210,186,158],60:[212,191,155],80:[87,160,164],90:[173,196,176]};
export function coverTexture(c,geo){
 const rgba=new Uint8Array(c.grid.length*4),classes=new Uint8Array(c.grid.length*4);
 for(let i=0;i<c.grid.length;i++){const k=c.grid[i],v=palette[k]??[180,180,180];rgba.set([...v,k===0?0:255],i*4);classes.set([k===40?255:0,k===50?255:0,k===10?255:0,k===80?255:0],i*4);}
 const t=new T.DataTexture(rgba,c.w,c.h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const classTexture=new T.DataTexture(classes,c.w,c.h,T.RGBAFormat);classTexture.minFilter=classTexture.magFilter=T.LinearFilter;classTexture.generateMipmaps=false;classTexture.needsUpdate=true;
 const tile=forestCanopyTile();
 const forestCanopy=new T.DataTexture(tile.rgba,tile.size,tile.size,T.RGBAFormat);forestCanopy.wrapS=forestCanopy.wrapT=T.RepeatWrapping;forestCanopy.minFilter=T.LinearMipmapLinearFilter;forestCanopy.magFilter=T.LinearFilter;forestCanopy.generateMipmaps=true;forestCanopy.needsUpdate=true;
 const a=geo(c.west,c.north),b=geo(c.west+c.w*c.dx,c.north+c.h*c.dy);
 return {texture:t,classTexture,forestCanopy,bounds:new T.Vector4(a[0],a[1],b[0]-a[0],b[1]-a[1])};
}
export function mountCoverScenery(scene,cover,opts){
 const data=planCoverScenery(cover,opts),g=new T.Group();g.name='ESA WorldCover 2021 類別縮景（田區及建物非實測）';scene.add(g);
 const stamp=new T.Object3D(),color=new T.Color();
 const make=(geom,n,name)=>{if(!n)return null;const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:0xffffff,roughness:.93}),n);m.name=name;m.receiveShadow=true;g.add(m);return m;};
 const set=(m,i,p,sx,sy,sz,y,c,turn=0)=>{stamp.position.set(p.x,y,p.z);stamp.scale.set(sx,sy,sz);stamp.rotation.set(0,turn,0);stamp.updateMatrix();m.setMatrixAt(i,stamp.matrix);m.setColorAt(i,color.set(c));};
 const fp=[],fc=[],fi=[];
 const quad=(p,u0,v0,u1,v1,tint,lift)=>{
  const o=fp.length/3,c=color.set(tint),cs=Math.cos(p.turn),sn=Math.sin(p.turn);
  for(const [u,v] of [[u0,v0],[u1,v0],[u0,v1],[u1,v1]]){const x=p.x+cs*u+sn*v,z=p.z-sn*u+cs*v;fp.push(x,opts.heightAt(x,z)+lift,z);fc.push(c.r,c.g,c.b);}
  fi.push(o,o+2,o+1,o+1,o+2,o+3);
 };
 for(const p of data.fields){
  const w=.62+.15*p.tone,d=.57+.12*(1-p.tone),base=p.tone>.5?'#bda064':'#75994e';
  for(let j=0;j<2;j++)for(let k=0;k<2;k++)quad(p,w*(j/2-.5)+.014,d*(k/2-.5)+.014,w*((j+1)/2-.5)-.014,d*((k+1)/2-.5)-.014,(j+k)%2?base:(p.tone>.5?'#d1b875':'#638448'),.018);
  for(let j=0;j<5;j++){const u=(j-2)*w*.16;for(let k=0;k<3;k++)quad(p,u-.014,d*(k/3-.5)*.87,u+.014,d*((k+1)/3-.5)*.87,p.tone>.5?'#e0c488':'#496c42',.027);}
 }
 if(fi.length){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(fp,3));geometry.setAttribute('color',new T.Float32BufferAttribute(fc,3));geometry.setIndex(fi);geometry.computeVertexNormals();const fields=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));fields.name='農地分類貼地縮景';fields.receiveShadow=true;g.add(fields);}
 const stems=make(new T.CylinderGeometry(.72,1,1,6),data.trees.length,'森林分類樹幹'),crowns=make(new T.IcosahedronGeometry(1,1),data.trees.length*2,'森林分類樹冠');
 const rootAudit={checked:0,adjusted:0,unresolved:0,maxOriginalGap:0};
 data.trees.forEach((p,i)=>{const {stem,crowns:parts}=treeCanopyStyle(p),fit=treeRootFit(p,stem,opts.heightAt);rootAudit.checked++;
  if(!fit)rootAudit.unresolved++;else{rootAudit.adjusted++;rootAudit.maxOriginalGap=Math.max(rootAudit.maxOriginalGap,fit.maxOriginalGap);}
  set(stems,i,p,stem.radius,fit?.height??stem.height,stem.radius,fit?.centerY??(p.y+stem.y),'#81674c');parts.forEach((c,k)=>set(crowns,i*2+k,{...p,x:p.x+c.dx,z:p.z+c.dz},c.rx,c.ry,c.rz,p.y+c.y,c.color,((p.i+p.j)%9)*.7));});
 const walls=make(new T.BoxGeometry(1,1,1),data.buildings.length*2,'建成區建築縮景'),roofs=make(new T.ConeGeometry(1,1,4),data.buildings.length*2,'建成區屋頂縮景');
 if(walls)settlementFacade(walls.material);
 const foundationBuffer={positions:[],indices:[]},foundationAudit={checked:0,filled:0,unresolved:0,intrusion:0,maxOriginalGap:0};
 data.buildings.forEach((p,i)=>{for(let j=0;j<2;j++){const q={...p,x:p.x+(j-.5)*.26},h=.13+.18*p.tone,ring=[[-.105,-.125],[.105,-.125],[.105,.125],[-.105,.125]].map(([x,z])=>[q.x+x,q.z+z]);
  const heights=ring.map(a=>opts.heightAt(...a)),ground=opts.heightAt(q.x,q.z);
  foundationAudit.checked++;
  const valid=[ground,...heights].every(Number.isFinite),base=valid?Math.max(p.y,ground,...heights):p.y;
  const plan=valid?foundationSkirt(ring,base,opts.heightAt,.06):null;
  if(!plan)foundationAudit.unresolved++;
  else {foundationAudit.maxOriginalGap=Math.max(foundationAudit.maxOriginalGap,plan.maxGap);if(plan.maxIntrusion>.025)foundationAudit.intrusion++;if(plan.indices.length){appendSkirt(foundationBuffer,plan);foundationAudit.filled++;}}
  set(walls,i*2+j,q,.21,h,.25,base+h*.5,j?'#d2bd98':'#e0ceb0');set(roofs,i*2+j,q,.185,.095,.185,base+h+.0475,p.tone>.5?'#a66d51':'#8c8d71',Math.PI/4);
 }});
 mountSkirts(g,foundationBuffer,new T.MeshStandardMaterial({color:'#bdb39c',roughness:.94,side:T.DoubleSide}),'分類建物底座貼地補面');
 for(const m of [stems,crowns,walls,roofs])if(m){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
 return {fields:data.fields.length,trees:data.trees.length,buildings:data.buildings.length,foundationAudit,rootAudit,facadeStyle:'procedural-window-door-classified-boxes',facadeBuildings:data.buildings.length*2,canopyStyle:'v555-bounded-two-layer',footprints:[...data.buildings,...data.trees].map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-miniature'}))};
}
