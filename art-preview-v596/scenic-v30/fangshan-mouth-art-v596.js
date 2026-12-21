import * as T from 'three';

// Model-space river widths, gravel bars and deck elevation are illustrative.
export function mountFangshanMouth(scene,m,ground){
 const {rows,bridge,edge}=m,verts=[],colors=[],ix=[];
 const palette=['#bea780','#dfcb9c','#91c6b9','#53a9aa','#438d9b','#80c1c4'].map(h=>new T.Color(h).toArray());
 function join(a,b,fade=0){
  for(let j=0;j<a.length-1;j++){
   const n=verts.length/3,c=palette[[0,1,2,3,4,3,2,1,0][j]];
   verts.push(...a[j],...a[j+1],...b[j],...b[j+1]);
   const tint=c.map((v,k)=>v+(palette[5][k]-v)*fade);
   colors.push(...tint,...tint,...tint,...tint);ix.push(n,n+1,n+2,n+1,n+3,n+2);
  }
 }
 let prior,top=0;
 for(const r of rows){
  const f=Math.max(0,(r.t-.87)/.13),yaw=r.yaw+f*(-Math.PI/2+edge.yaw-r.yaw);
  const x=r.x+f*(edge.q[0]-rows.at(-1).x),z=r.z+f*(edge.q[1]-rows.at(-1).z);
  const shift=.14*Math.sin(13*r.t)*(1-f),bank=1.46+.28*Math.sin(17*r.t)+.3*f;
  const row=[-bank-.14,-bank,-1,shift-.77,shift-.37,shift+.22,shift+.7,1,1.62,1.76].map((u,i)=>{
   const a=x+Math.cos(yaw)*u*r.half,b=z-Math.sin(yaw)*u*r.half;
   // V5.96 hourly (:31 U65): upstream of the fan the OSM river ribbon (wider, drawn on top) covers this
   // channel; its raised sand banks poked through that water as a long V-shaped sand spit. Keep the banks
   // just under the ribbon's water there and rise to the original bank heights across the fan.
   const hi=[.004,.036,.028,.027,.027,.027,.027,.028,.039,.004][i],lo=[.004,.022,.022,.022,.022,.022,.022,.022,.022,.004][i];
   const y=ground(a,b)+lo+(hi-lo)*f;
   if(Math.hypot(a-bridge.x,b-bridge.z)<.32)top=Math.max(top,y);
   return [a,y,b];
  });
  if(prior)join(prior,row);
  prior=row;
 }
 const lip=prior;
 // Join both sides to the actual extruded coast, following every base bend.
 // Use a common outward direction so adjacent bands cannot fold at corners.
 for(const sign of [-1,1]){
  const end=sign<0?lip[0]:lip.at(-1);
  const path=[[end[0],end[2]]];
  let length=0;
  for(let k=sign<0?edge.index-1:edge.index;length<2.55&&m.base[k];k+=sign){
   const [x,z]=path.at(-1),dx=m.base[k][0]-x,dz=m.base[k][1]-z;
   const count=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.095));
   for(let j=1;j<=count&&length<2.55;j++){
    path.push([x+dx*j/count,z+dz*j/count]);length+=Math.hypot(dx,dz)/count;
   }
  }
  let last;
  for(let i=0;i<path.length;i++){
   const [x,z]=path[i],f=i/(path.length-1);
   const band=[];
   for(let k=0;k<=14;k++){
    const t=k/14,wide=(1-f*f)*(.78+.055*Math.sin(f*16))+.015*f*f;
    const a=x-Math.cos(edge.yaw)*t*wide+(end[0]-edge.q[0])*t*.62*(1-f);
    const b=z+Math.sin(edge.yaw)*t*wide+(end[2]-edge.q[1])*t*.62*(1-f);
    band.push([a,end[1]-(end[1]+.745)*t**(.78+.27*Math.sin(f*3.14)),b]);
   }
   if(last)for(let k=1;k<band.length;k++){
    const n=verts.length/3,c=palette[k<5?1:k<10?0:5];
    verts.push(...last[k-1],...band[k-1],...last[k],...band[k]);
    colors.push(...c,...c,...c,...c);ix.push(n,n+1,n+2,n+1,n+3,n+2);
   }
   last=band;
  }
 }
 for(let i=1;i<=14;i++){
  const t=i/14;
  const row=lip.map(([x,y,z])=>[x-Math.cos(edge.yaw)*t*.78+(x-edge.q[0])*t*.62,
   y-(y+.745)*t**.78,z+Math.sin(edge.yaw)*t*.78+(z-edge.q[1])*t*.62]);
  join(prior,row,t*t);prior=row;
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(ix);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.85}));
 mesh.name='枋山溪下游｜淺灘及入海坡面示意';scene.add(mesh);
 const posts=new T.InstancedMesh(new T.BoxGeometry(.158,1,.048),new T.MeshStandardMaterial({color:'#bcaf95'}),2);
 const stamp=new T.Object3D();
 for(const [i,s] of [-.39,.39].entries()){
  const x=bridge.x+s*Math.sin(bridge.yaw),z=bridge.z+s*Math.cos(bridge.yaw);
  const low=ground(x,z)-.01,high=.215;
  stamp.position.set(x,(low+high)/2,z);stamp.rotation.y=bridge.yaw;stamp.scale.y=high-low;
  stamp.updateMatrix();posts.setMatrixAt(i,stamp.matrix);
 }
 posts.name='枋山溪台1線橋台示意';scene.add(posts);
 return {way:477689057,sections:rows.length,baseGap:edge.error,shoreGap:m.shore.error,
  waterTop:top,deckRise:m.rise(bridge.x,bridge.z),point:[bridge.x,bridge.z]};
}
