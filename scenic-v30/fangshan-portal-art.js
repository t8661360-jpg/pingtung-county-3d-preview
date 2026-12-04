import * as T from 'three';
import {sampleRoute} from './county-world-model.js';
export function addFangshanRailEntry(scene,route,portalAt){
 const p=sampleRoute(route,portalAt+.08);if(!p)return null;
 const group=new T.Group();group.name='枋山以東南迴線入山口（遊戲縮景）';group.rotation.y=p.heading;group.position.set(p.x,0,p.z);scene.add(group);
 const standard=(color)=>new T.MeshStandardMaterial({color,roughness:.95,side:T.DoubleSide});
 const block=(w,h,d,x,y,z,material)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),material);m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;group.add(m);return m;};
 const reveal=standard('#8e8f75'),lining=standard('#afa58e');
 const opening=1.18, spring=1.36, crown=2.62;
 const trim=new T.Shape();trim.moveTo(-1.44,-.01);trim.lineTo(-1.44,1.4);trim.quadraticCurveTo(-1.31,2.88,0,2.88);trim.quadraticCurveTo(1.31,2.88,1.44,1.4);trim.lineTo(1.44,-.01);trim.lineTo(opening,-.01);trim.lineTo(opening,spring);trim.quadraticCurveTo(opening*.91,crown,0,crown);trim.quadraticCurveTo(-opening*.92,crown,-opening,spring);trim.lineTo(-opening,-.01);trim.closePath();
 const face=new T.Mesh(new T.ExtrudeGeometry(trim,{depth:.085,bevelEnabled:false}),lining);face.position.z=-.102;face.castShadow=true;face.receiveShadow=true;group.add(face);
 block(.13,.81,.48,-1.42,.39,.17,reveal);block(.13,.81,.48,1.42,.39,.17,reveal);
 const shadow=new T.Shape();shadow.moveTo(-opening*.99,-.05);shadow.lineTo(opening*.99,-.05);shadow.lineTo(opening*.99,spring);shadow.quadraticCurveTo(opening*.91,crown,0,crown);shadow.quadraticCurveTo(-opening*.91,crown,-opening*.99,spring);shadow.closePath();
 const darkness=new T.Mesh(new T.ShapeGeometry(shadow),new T.MeshBasicMaterial({color:'#273330',side:T.DoubleSide}));darkness.position.z=1.32;group.add(darkness);
 const bore=new T.MeshStandardMaterial({color:'#474d42',roughness:1,side:T.DoubleSide});
 const intrados=new T.Path();
 intrados.moveTo(-opening,-.04);intrados.lineTo(-opening,spring);intrados.quadraticCurveTo(-opening*.92,crown,0,crown);intrados.quadraticCurveTo(opening*.91,crown,opening,spring);intrados.lineTo(opening,-.04);
 const railWall=intrados.getPoints(25),vertices=[],ix=[];
 for(const depth of [-.06,.28,.79,1.36])for(const v of railWall)vertices.push(v.x,v.y,depth);
 for(let j=0;j<3;j++)for(let i=0;i<railWall.length-1;i++){
  const a=j*railWall.length+i,b=a+railWall.length;ix.push(a,b,a+1,a+1,b,b+1);
 }
 const linerGeo=new T.BufferGeometry();linerGeo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));linerGeo.setIndex(ix);linerGeo.computeVertexNormals();
 const liner=new T.Mesh(linerGeo,bore);liner.receiveShadow=true;group.add(liner);
 const cut=new T.MeshStandardMaterial({color:'#938d71',roughness:.98,side:T.DoubleSide});
 // Short splayed retaining cheeks carry the real modelled hillside towards the lining.
 for(const side of [-1,1]){
  const points=[side*1.42,-.01,.30,side*1.42,1.51,.30,side*2.17,.47,-.27,side*2.51,.02,-.98,side*1.88,-.01,-.85];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.setIndex([0,1,2,0,2,4,4,2,3]);g.computeVertexNormals();
  const face=new T.Mesh(g,cut);face.receiveShadow=true;group.add(face);
 }

 // A shaped retaining wall covers the cut-to-liner joint; it is not a
 // freestanding rectangle or a second hill. The shoulders roll into DSM.
 function fittedShoulders(base,ground,reliefMaterial){
  const sin=Math.sin(p.heading),cos=Math.cos(p.heading);
  const world=(x,z)=>[p.x+x*cos+z*sin,p.z-x*sin+z*cos];
  const yAt=(f,x,z)=>f(...world(x,z));
  const paint=new T.Color('#a0b87c'), grass=new T.Color('#69854d'), upper=new T.Color('#627b58'), c=new T.Color();
  const wall=new T.Shape();
  const contour=[[-3.65,.00],[-2.8,.31],[-2.17,1.15],[-1.69,2.13],[-1.02,2.88],[-.35,3.23],[.65,3.16],[1.38,2.78],[1.96,1.91],[2.56,.86],[3.38,.29],[4.10,.00]];
  const frontCurve=new T.SplineCurve(contour.map(([x,y])=>new T.Vector2(x,y))).getPoints(150);
  wall.moveTo(frontCurve[0].x,frontCurve[0].y);for(const pt of frontCurve.slice(1))wall.lineTo(pt.x,pt.y);
  wall.lineTo(opening,-.005);wall.lineTo(opening,spring);wall.quadraticCurveTo(opening*.91,crown,0,crown);wall.quadraticCurveTo(-opening*.92,crown,-opening,spring);wall.lineTo(-opening,-.005);wall.closePath();
  const faceGeo=new T.ShapeGeometry(wall,24),front=new T.Mesh(faceGeo,standard('#9da878'));
  front.position.z=-.060;front.receiveShadow=true;group.add(front);
  const samples=81,slices=[-.065,.19,.39,.65,.98,1.35,1.75,2.24,2.83,3.54,4.28,5.15,6.65,8.2];
  const n=samples,t=Array.from({length:samples},(_,i)=>T.MathUtils.lerp(contour[0][0],contour.at(-1)[0],i/(samples-1)));
  const groundAt=x=>{
   const j=frontCurve.findIndex(q=>q.x>=x);if(j<=0)return frontCurve[Math.max(j,0)].y;
   const a=frontCurve[j-1],b=frontCurve[j];return T.MathUtils.lerp(a.y,b.y,(x-a.x)/(b.x-a.x));
  };
  const surface=(x0,z)=>{
   const f=T.MathUtils.smoothstep(z,0,6.65),x=x0*(1+.46*f);
   const edge=T.MathUtils.smoothstep(Math.abs(x0),2.09,3.56);
   const ref=Math.max(yAt(ground,x,z),yAt(base,x,z)),front=groundAt(x0);
   const close=1-T.MathUtils.smoothstep(z,.80,4.4);
   const saddle=ref+Math.max(0,front-ref)*close*(1-edge*T.MathUtils.smoothstep(z,0,1.95));
   const sealed=z<1.37&&Math.abs(x)<1.48?front-.008:0;
   const y=Math.max(z<.01?front:0,saddle,sealed);
   return [x,y,y-ref];
  };
  const xyz=[],rgb=[],tri=[],raise=[];
  for(const [i,z] of slices.entries()) for(const [j,x0] of t.entries()){
   const [x,y,h]=surface(x0,z);
   xyz.push(x,y,z);raise.push(h);
   const [wx,wz]=world(x,z),shade=.5+.17*Math.sin(wx*.87+wz*.52)+.15*Math.sin(wx*1.6-wz*1.17);
   c.copy(paint).lerp(grass,T.MathUtils.smoothstep(y,.07,1.2)*(.62+.31*shade))
    .lerp(upper,T.MathUtils.smoothstep(y,1.9,4.4)*.53);
   rgb.push(c.r,c.g,c.b);
   if(i&&j){const a=i*n+j,b=a-n;if(Math.max(raise[b-1],raise[a-1],raise[b],raise[a])>.006)tri.push(b-1,a-1,b,b,a-1,a);}
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));g.setIndex(tri);g.computeVertexNormals();
  const cover=new T.Mesh(g,reliefMaterial??new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide}));cover.name='無縫山坡接入隧道';cover.receiveShadow=true;group.add(cover);
  return (x,z)=>{
   const X=x-p.x,Z=z-p.z,u=X*cos-Z*sin,v=X*sin+Z*cos;
   if(v<.02||v>8.2)return 0;
   const scale=1+.46*T.MathUtils.smoothstep(v,0,6.65),t=u/scale;
   return t<contour[0][0]||t>contour.at(-1)[0]?0:surface(t,v)[1];
  };
 }
 return {fittedShoulders,point:[p.x,p.z],direction:p.heading,approach:[-10*Math.sin(p.heading)-5*Math.cos(p.heading),-10*Math.cos(p.heading)+5*Math.sin(p.heading)]};
}
