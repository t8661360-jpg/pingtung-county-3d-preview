import * as T from 'three';

// Render a continuous, terrain-following game-scale stream from the surveyed
// centerline. Warm riverbed, clear shallows and a dark channel make it legible
// in the original miniature landscape, without replacing roads or rail assets.
export function mountNeishiCreek(scene,creek,isLand,groundAt){
 const group=new T.Group();group.name='南勢湖溪至海岸';scene.add(group);
 const surface=creek.surface(isLand,groundAt,.055);
 // V5.96 hourly: the surveyed line ends a little inland of the drawn shore, so the
 // creek stopped on grass behind the beach. Carry the mouth straight on to open water.
 let seaMouth=null;for(const b of surface){if(b.id!=='river'||!b.slices.length)continue;const f=b.slices[0],tx=Math.sin(f.heading),tz=Math.cos(f.heading),ext=[];let dry=0;
  for(let k=1;k<=30&&dry<6;k++){const s=.055*k,q=[f.q[0]-tx*s,f.q[1]-tz*s],land=isLand(...q);if(!land){dry++;seaMouth??=q;}ext.unshift({sea:dry,d:f.d-s,q,w:f.w*(1+.7*Math.min(1,dry/6)),h:land?groundAt(...q)+.025:.022,land,heading:f.heading});}
  b.slices.unshift(...ext);}
 const stops=[-1,-.69,-.38,0,.38,.69,1];
 const c=new T.Color(),edge=new T.Color(),middle=new T.Color(),mouth=new T.Color('#78bab4');
 const sea=new T.Color('#3f9796');
 function strip(tone,edgeTone,width,offset,water){
  const vertices=[],indices=[],colors=[];
  edge.set(edgeTone);middle.set(tone);
  for(const {slices,id} of surface){
   const n=stops.length;let last=-1;
   for(const p of slices){
    if(!water&&id==='river'&&p.sea>2)continue;/* no sand bank out over the sea */
    const nx=Math.cos(p.heading),nz=-Math.sin(p.heading),at=vertices.length/3;
    const incoming=id==='river'?1-T.MathUtils.smoothstep(p.d,0,2.8):0;
    const widthScale=id==='river'?1.66:1.25;
    const bankJitter=1+.09*Math.sin(p.d*9+.4)+.055*Math.sin(p.d*22);
    for(const k of stops){
     const local=k*p.w*width*widthScale*bankJitter;
     const x=p.q[0]+local*nx,z=p.q[1]+local*nz;
     const y=(isLand(x,z)?Math.max(0,groundAt(x,z))+.027:.026)+offset;
     vertices.push(x,y,z);
     c.copy(middle).lerp(edge,T.MathUtils.smoothstep(Math.abs(k),.12,1));
     if(water)c.lerp(mouth,.52*incoming);
     if(water&&p.sea)c.lerp(sea,Math.min(1,p.sea/4));
     c.multiplyScalar(1+.045*Math.sin(p.d*8+4*k)+.028*Math.cos(p.d*25));
     colors.push(c.r,c.g,c.b);
    }
    if(last>=0)for(let j=0;j<n-1;j++)indices.push(last+j,at+j,last+j+1,last+j+1,at+j,at+j+1);
    last=at;
   }
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({
   vertexColors:true,roughness:water?.68:.94,metalness:0,side:T.DoubleSide
  }));
  mesh.receiveShadow=true;group.add(mesh);
 }
 strip('#a19770','#c0b895',1.70,0,false);
 strip('#2e7376','#8fc1af',1,.012,true);
 return {group,mouth:seaMouth,branches:surface.length,points:surface.reduce((n,x)=>n+x.slices.length,0)};
}
