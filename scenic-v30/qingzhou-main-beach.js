import * as T from 'three';
import {wetRows,shorePoint,shoreHeight,swashProfile} from './qingzhou-main-beach-layout.js';
const strips=40;
function ribbon(rows){
 const shape=new T.BufferGeometry(),pos=new Float32Array((strips+1)*rows*3),ids=[];
 for(let i=0;i<strips;i++)for(let j=0;j<rows-1;j++){const a=i*rows+j,b=a+rows;ids.push(a,b,a+1,b,b+1,a+1);}
 shape.setAttribute('position',new T.BufferAttribute(pos,3));shape.setIndex(ids);return shape;
}
export function mountQingzhouMainBeach(scene,shore,dryAndClear){
 const colors=new Float32Array((strips+1)*wetRows.length*4),ground=ribbon(wetRows.length);
 const positions=ground.attributes.position;
 for(let i=0;i<=strips;i++){
  const u=i/strips;
  for(const [j,row] of wetRows.entries()){
   const idx=i*wetRows.length+j,p=shorePoint(shore,u,row.depth);
   positions.setXYZ(idx,p[0],row.y,p[1]);
   const color=new T.Color(row.color).multiplyScalar(.98+.02*Math.sin(u*19+j*.53));
   color.toArray(colors,idx*4);colors[idx*4+3]=row.a*Math.min(1,Math.sin(Math.PI*u)*5);
  }
 }
 ground.setAttribute('color',new T.BufferAttribute(colors,4));
 const group=new T.Group();group.name='青洲灣：乾沙、濕沙與浪花';
 const beach=new T.Mesh(ground,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-2}));
 beach.renderOrder=2;group.add(beach);scene.add(group);
 // Low clumped leaves on the dry side only, at the surface; no collision or water nodes.
 const tufts=new T.InstancedMesh(new T.ConeGeometry(.026,.19,4),new T.MeshStandardMaterial({color:'#75965e',roughness:1}),105);
 const item=new T.Object3D();let count=0;
 for(let i=0;i<21;i++){
  const u=.09+i*.04+Math.sin(i*1.2)*.009;
  for(let k=0;k<5;k++){
   const p=shorePoint(shore,u+k*.004,-1.02-(i%5)*.24-k*.039);
   if((k===0&&i%4===0)||!dryAndClear(...p))continue;
   item.position.set(p[0]+Math.sin(i+k*7)*.024,.064,p[1]+Math.cos(i+k*7)*.024);
   item.rotation.set(Math.cos(i+k*2)*.36,i+k,Math.sin(i-k*3)*.32);
   item.scale.set(.65+(i+k)%3*.18,.64+(i+k)%5*.13,.65);
   item.updateMatrix();tufts.setMatrixAt(count++,item.matrix);
  }
 }
 tufts.count=count;group.add(tufts);
 // Lighter, shallow swash; two crests advance inland and dissolve independently.
 const waves=Array.from({length:2},()=>{
  const geometry=ribbon(2),alpha=new Float32Array((strips+1)*2);
  geometry.setAttribute('aFoam',new T.BufferAttribute(alpha,1));
  const material=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`
   attribute float aFoam; varying float f;
   void main(){f=aFoam; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}
   `,fragmentShader:`
   varying float f;
   void main(){gl_FragColor=vec4(.97,1.,.96,f);}
   `});
  const mesh=new T.Mesh(geometry,material);mesh.frustumCulled=false;mesh.renderOrder=3;group.add(mesh);return geometry;
 });
 const animate=(time,freeze=false)=>{
  for(const [band,g] of waves.entries()){
   for(let i=0;i<=strips;i++){
    const u=i/strips,{depth,width,alpha}=swashProfile(freeze?1.45:time,u,band);
    for(let j=0;j<2;j++){const p=shorePoint(shore,u,depth+j*width),at=i*2+j;g.attributes.position.setXYZ(at,p[0],shoreHeight(depth+j*width)+.022,p[1]);g.attributes.aFoam.setX(at,alpha*(j?1:.32));}
   }
   g.attributes.position.needsUpdate=true;g.attributes.aFoam.needsUpdate=true;
  }
 };
 animate(1.45,true);return animate;
}
