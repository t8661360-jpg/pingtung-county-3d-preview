import * as T from 'three';
import {planCoverScenery} from './worldcover-v530-model.js?v=v531';
import {buildClassField} from './class-field-v581.js?v=v596-tone';
import {buildForestDetailTile,FOREST_DETAIL} from './cover-surface-detail-v596.js?v=v596';
import {foundationSkirt} from './ground-contact-v560.js?v=v560';
import {appendSkirt,mountSkirts} from './ground-contact-v560-art.js?v=v560';
import {fitGroundedStem,groundedAudit,recordRoot} from './grounded-vegetation-v574.js?v=v574';
import {settlementFacade} from './settlement-facade-v565.js?v=v565b';
import {REGIONS,SPECS,planRegionalSite,roofTriangles} from './regional-buildings-v568.js?v=v596-urban';
import {treeCanopyStyle} from './canopy-style-v555.js?v=v555';
import {coverTransition} from './cover-transition-v590.js?v=v590';
import {clearLakeCover} from './inland-lakes-v596.js?v=20261221-0815';
// V5.96 look pass: clearer, more saturated game palette (same classes).
const palette={10:[92,170,96],20:[146,188,108],30:[160,204,112],40:[184,210,98],50:[206,190,168],60:[216,196,150],80:[128,176,128],90:[138,186,124]};
export function coverTexture(c,geo,lakes=[]){
 const {rgba,classes,receipt:transition}=coverTransition(c.grid,c.w,c.h,palette);
 // V5.96 (U16): cells drawn as crisp lake meshes lose the blurred water tint.
 const lakeCells=clearLakeCover(rgba,classes,c,lakes),receipt=lakeCells?{...transition,inlandLakeTexelsRedrawnAsMesh:lakeCells}:transition;
 // V5.96: soften the forest / open-ground boundary on hillsides. The class
 // cells used to show as hard stair-stepped pale polygons; a small box blur of
 // the cover colour and the forest channel turns them into soft patches.
 const soften=(data,channels,radius,passes)=>{const w=c.w,h=c.h,tmp=new Float32Array(w*h);for(const ch of channels)for(let pass=0;pass<passes;pass++){for(let y=0;y<h;y++){let acc=0,n=0;for(let x=-radius;x<w;x++){const add=x+radius,rem=x-radius-1;if(add<w){acc+=data[(y*w+add)*4+ch];n++;}if(rem>=0){acc-=data[(y*w+rem)*4+ch];n--;}if(x>=0)tmp[y*w+x]=acc/n;}}for(let x=0;x<w;x++){let acc=0,n=0;for(let y=-radius;y<h;y++){const add=y+radius,rem=y-radius-1;if(add<h){acc+=tmp[add*w+x];n++;}if(rem>=0){acc-=tmp[rem*w+x];n--;}if(y>=0)data[(y*w+x)*4+ch]=Math.round(acc/n);}}}};
 soften(rgba,[0,1,2],1,2);soften(classes,[2],2,2);
 const t=new T.DataTexture(rgba,c.w,c.h,T.RGBAFormat);t.minFilter=t.magFilter=T.LinearFilter;t.generateMipmaps=false;t.needsUpdate=true;
 const classTexture=new T.DataTexture(classes,c.w,c.h,T.RGBAFormat);classTexture.minFilter=classTexture.magFilter=T.LinearFilter;classTexture.generateMipmaps=false;classTexture.needsUpdate=true;
 const tile=buildForestDetailTile();
 const forestCanopy=new T.DataTexture(tile.rgba,tile.size,tile.size,T.RGBAFormat);forestCanopy.wrapS=forestCanopy.wrapT=T.RepeatWrapping;forestCanopy.minFilter=T.LinearMipmapLinearFilter;forestCanopy.magFilter=T.LinearFilter;forestCanopy.generateMipmaps=true;forestCanopy.needsUpdate=true;
 const a=geo(c.west,c.north),b=geo(c.west+c.w*c.dx,c.north+c.h*c.dy);
 return {texture:t,classTexture,forestCanopy,forestDetail:{...FOREST_DETAIL,bytes:tile.rgba.byteLength},receipt,bounds:new T.Vector4(a[0],a[1],b[0]-a[0],b[1]-a[1])};
}
export function mountCoverScenery(scene,cover,opts){
 const data=planCoverScenery(cover,opts),g=new T.Group();g.name='ESA WorldCover 2021 類別縮景（田區及建物非實測）';scene.add(g);
 const stamp=new T.Object3D(),color=new T.Color();
 const make=(geom,n,name)=>{if(!n)return null;const m=new T.InstancedMesh(geom,new T.MeshStandardMaterial({color:0xffffff,roughness:.93}),n);m.name=name;m.receiveShadow=true;g.add(m);return m;};
 const set=(m,i,p,sx,sy,sz,y,c,turn=0)=>{stamp.position.set(p.x,y,p.z);stamp.scale.set(sx,sy,sz);stamp.rotation.set(0,turn,0);stamp.updateMatrix();m.setMatrixAt(i,stamp.matrix);m.setColorAt(i,color.set(c));};
 const fp=[],fc=[],fi=[],fieldFootprints=[],fieldAudit={mode:'source-cell-contained-draped-cropland-v581',candidates:data.fields.length,placed:0,rejected:0,reasons:{},samples:0,triangles:0,maxGap:0,maxIntrusion:0,refined:0,meshes:0,source:'ESA WorldCover 2021 v200 aggregated class 40',actualParcels:false};
 for(const p of data.fields){
  const f=buildClassField(p,cover,opts);
  if(!f.ok){fieldAudit.rejected++;fieldAudit.reasons[f.reason]=(fieldAudit.reasons[f.reason]??0)+1;continue;}
  const offset=fp.length/3;fp.push(...f.positions);fc.push(...f.colors);fi.push(...f.indices.map(i=>i+offset));fieldFootprints.push({x:p.x,z:p.z,radius:f.radius});
  fieldAudit.placed++;fieldAudit.samples+=f.samples;fieldAudit.triangles+=f.indices.length/3;fieldAudit.maxGap=Math.max(fieldAudit.maxGap,f.maxGap);fieldAudit.maxIntrusion=Math.max(fieldAudit.maxIntrusion,f.maxIntrusion);fieldAudit.refined+=Number(f.refined);
 }
 fieldAudit.meshes=Number(fi.length>0);
 if(fi.length){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(fp,3));geometry.setAttribute('color',new T.Float32BufferAttribute(fc,3));geometry.setIndex(fi);geometry.computeVertexNormals();const fields=new T.Mesh(geometry,new T.MeshStandardMaterial({vertexColors:true,roughness:.95,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-1}));fields.name='農地分類貼地縮景';fields.receiveShadow=true;/* V5.96: square patches clashed with the painted paddy pattern; footprints still reserve the cells */fieldAudit.meshes=0;fieldAudit.hiddenV596='square-patches-off';geometry.dispose();}
 const rootAudit=groundedAudit(),grounded=[];
 for(const p of data.trees){const {stem,crowns:parts}=treeCanopyStyle(p),fit=fitGroundedStem({x:p.x,z:p.z,oldBottom:p.y+stem.y-stem.height/2,top:p.y+stem.y+stem.height/2,radius:stem.radius,heightAt:opts.heightAt,landAt:opts.landAt});if(recordRoot(rootAudit,fit))grounded.push({p,stem,parts,fit});}
 const stems=make(new T.CylinderGeometry(.72,1,1,6),grounded.length,'森林分類樹幹'),crowns=make(new T.IcosahedronGeometry(1,1),grounded.length*2,'森林分類樹冠');
 grounded.forEach(({p,stem,parts,fit},i)=>{set(stems,i,p,stem.radius,fit.height,stem.radius,fit.centerY,'#81674c');parts.forEach((c,k)=>set(crowns,i*2+k,{...p,x:p.x+c.dx,z:p.z+c.dz},c.rx,c.ry,c.rz,p.y+c.y,c.color,((p.i+p.j)%9)*.7));});
 const buckets=Object.fromEntries(Object.keys(REGIONS).map(k=>[k,[]])),accepted=[],rejectedReasons={},foundationBuffer={positions:[],indices:[]},foundationAudit={checked:0,filled:0,unresolved:0,intrusion:0,maxOriginalGap:0,samples:0};
 for(const p of data.buildings){const fit=planRegionalSite(p,{...opts,foundationSkirt});if(!fit.ok){rejectedReasons[fit.reason]=(rejectedReasons[fit.reason]??0)+1;continue;}accepted.push(p);buckets[fit.style].push(...fit.houses);for(const q of fit.houses){const f=q.foundation;foundationAudit.checked++;foundationAudit.samples+=q.samples;foundationAudit.maxOriginalGap=Math.max(foundationAudit.maxOriginalGap,f.maxGap);if(f.indices.length){appendSkirt(foundationBuffer,f);foundationAudit.filled++;}}}
 const meshes=[],styles={},roofGeometries={flat:new T.BoxGeometry(1,1,1).translate(0,.5,0)};
 for(const k of ['gable','hip']){const geometry=new T.BufferGeometry();geometry.setAttribute('position',new T.Float32BufferAttribute(roofTriangles(k),3));geometry.computeVertexNormals();roofGeometries[k]=geometry;}
 for(const [style,homes] of Object.entries(buckets)){
  styles[style]=homes.length;if(!homes.length)continue;
  const walls=make(new T.BoxGeometry(1,1,1),homes.length,'分類聚落-'+style+'-牆'),roofs=make(roofGeometries[SPECS[style].form],homes.length,'分類聚落-'+style+'-屋頂');settlementFacade(walls.material);
  const previous=walls.material.onBeforeCompile,key=walls.material.customProgramCacheKey.bind(walls.material);
  walls.material.onBeforeCompile=function(s,r){previous.call(this,s,r);const pattern=style==='indigenous'?'vec2(3.,8.)':style==='hakka'?'vec2(4.,9.)':style==='urban'?'vec2(2.,4.)':'vec2(2.,3.)';s.fragmentShader=s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   {vec3 regionalN=normalize(settlementNormal);vec2 regionalUV=vec2(abs(regionalN.x)>.5?settlementLocal.z:settlementLocal.x,settlementLocal.y)+.5;vec2 regionalP=regionalUV*${pattern};regionalP.x+=.5*mod(floor(regionalP.y),2.);vec2 regionalEdge=min(fract(regionalP),1.-fract(regionalP));float regionalAA=1.-smoothstep(.10,.45,length(fwidth(regionalP)));float regionalSeam=(1.-smoothstep(.035,.10,min(regionalEdge.x,regionalEdge.y)))*(1.-step(.5,abs(regionalN.y)));diffuseColor.rgb*=1.-regionalSeam*regionalAA*${style==='indigenous'?'.19':style==='hakka'?'.10':'.04'};}`);};walls.material.customProgramCacheKey=()=>key()+'-regional-v568-'+style;
  homes.forEach((q,i)=>{set(walls,i,q,q.w,q.h,q.d,q.base+q.h*.5,q.wall,q.turn);set(roofs,i,q,q.rw,q.rh,q.rd,q.base+q.h,q.roof,q.turn);});meshes.push(walls,roofs);
 }
 mountSkirts(g,foundationBuffer,new T.MeshStandardMaterial({color:'#b0a797',roughness:.94,side:T.DoubleSide}),'分類聚落依地形取樣基座');
 for(const m of [stems,crowns,...meshes])if(m){m.instanceMatrix.needsUpdate=true;m.instanceColor.needsUpdate=true;m.computeBoundingSphere();}
 const regionalBuildings={mode:'four-regional-style-groups-on-approved-classified-sites',styles,candidateSites:data.buildings.length,placedSites:accepted.length,rejectedSites:data.buildings.length-accepted.length,rejectedReasons,houseCount:foundationAudit.checked,instancedWallRoofMeshes:meshes.length,foundationMeshes:Number(foundationBuffer.indices.length>0),unchangedCenters:true,sampleModelOnly:true};
 return {fields:fieldAudit.placed,fieldAudit,fieldFootprints,trees:grounded.length,buildings:accepted.length,foundationAudit,rootAudit,facadeStyle:'regional-v568-procedural-window-door-and-roof-forms',facadeBuildings:foundationAudit.checked,regionalBuildings,canopyStyle:'v555-bounded-two-layer',footprints:[...accepted,...grounded.map(e=>e.p)].map(p=>({x:p.x,z:p.z,radius:p.radius,kind:'cover-miniature'}))};
}
