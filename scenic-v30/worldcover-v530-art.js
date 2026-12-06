import * as T from 'three';
import {planCoverScenery} from './worldcover-v530-model.js?v=v531';
const palette={10:[126,183,119],20:[170,190,133],30:[180,201,133],40:[217,211,129],50:[210,186,158],60:[212,191,155],80:[181,191,180],90:[173,196,176]};
export function coverTexture(c,geo){
 const rgba=new Uint8Array(c.grid.length*4);
 for(let i=0;i<c.grid.length;i++){const v=palette[c.grid[i]]??[180,180,180];rgba.set([...v,c.grid[i]===0?0:255],i*4);}
 const t=new T.DataTexture(rgba,c.w,c.h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const a=geo(c.west,c.north),b=geo(c.west+c.w*c.dx,c.north+c.h*c.dy);
 return {texture:t,bounds:new T.Vector4(a[0],a[1],b[0]-a[0],b[1]-a[1])};
}
export function mountCoverScenery(scene,cover,opts){
 const data=planCoverScenery(cover,opts),g=new T.Group();g.name='ESA WorldCover 2021 類別縮景（田區及建物非實測）';scene.add(g);
 const stamp=new T.Object3D(),color=new T.Color();
 const make=(geom,n,name)=>{if(!n)return null;const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:0xffffff,roughness:.93}),n);m.name=name;m.receiveShadow=true;g.add(m);return m;};
 const set=(m,i,p,sx,sy,sz,y,c,turn=0)=>{stamp.position.set(p.x,y,p.z);stamp.scale.set(sx,sy,sz);stamp.rotation.set(0,turn,0);stamp.updateMatrix();m.setMatrixAt(i,stamp.matrix);m.setColorAt(i,color.set(c));};
 const fields=make(new T.BoxGeometry(1,1,1),data.fields.length,'農地分類縮景'),rows=make(new T.BoxGeometry(1,1,1),data.fields.length*5,'示意農作紋理');
 data.fields.forEach((p,i)=>{const w=.61+.15*p.tone,d=.57+.12*(1-p.tone);set(fields,i,p,w,.018,d,p.y+.022,p.tone>.5?'#b0a65c':'#8da761',p.turn);for(let j=0;j<5;j++){const k=(j-2)*w*.16,q={...p,x:p.x+(p.turn?0:k),z:p.z+(p.turn?k:0)};set(rows,i*5+j,q,.028,.018,d*.85,p.y+.039,p.tone>.5?'#d0ba75':'#698e56',p.turn);}});
 const stems=make(new T.CylinderGeometry(.055,.075,.44,6),data.trees.length,'森林分類樹幹'),crowns=make(new T.IcosahedronGeometry(1,1),data.trees.length*2,'森林分類樹冠');
 data.trees.forEach((p,i)=>{const s=.56+.32*p.tone;set(stems,i,p,s,s,s,p.y+.17*s,'#8e7253');set(crowns,i*2,p,.28*s,.30*s,.27*s,p.y+.37*s,p.tone>.5?'#527c4b':'#456b4b');set(crowns,i*2+1,{...p,x:p.x+.08*s,z:p.z-.04*s},.23*s,.23*s,.23*s,p.y+.51*s,'#769b60');});
 const walls=make(new T.BoxGeometry(1,1,1),data.buildings.length*2,'建成區建築縮景'),roofs=make(new T.ConeGeometry(1,1,4),data.buildings.length*2,'建成區屋頂縮景');
 data.buildings.forEach((p,i)=>{for(let j=0;j<2;j++){const q={...p,x:p.x+(j-.5)*.26},h=.13+.18*p.tone;set(walls,i*2+j,q,.21,h,.25,p.y+h*.5,j?'#d2bd98':'#e0ceb0');set(roofs,i*2+j,q,.185,.095,.185,p.y+h+.048,p.tone>.5?'#a66d51':'#8c8d71',Math.PI/4);}});
 for(const m of [fields,rows,stems,crowns,walls,roofs])if(m){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
 return {fields:data.fields.length,trees:data.trees.length,buildings:data.buildings.length,footprints:[...data.buildings,...data.trees].map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-miniature'}))};
}
