import * as T from 'three';
import {distanceToRoute} from './county-world-model.js';
const std=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.87,...o});
const sm=(x,a,b)=>T.MathUtils.smoothstep(x,a,b);
const rows=112,cols=120,w=37;
function curveBuffer(strips=cols){
 const g=new T.BufferGeometry(),a=new Float32Array((strips+1)*2*3),tri=[];
 for(let i=0;i<strips;i++){const v=2*i;tri.push(v,v+1,v+2,v+2,v+1,v+3);}
 g.setAttribute('position',new T.BufferAttribute(a,3));g.setIndex(tri);return g;
}
export function makeNanwanReliefArt(m){
 const sc=new T.Scene();sc.background=new T.Color('#a9d7d6');sc.fog=new T.FogExp2('#b6dddb',.012);
 const cam=new T.PerspectiveCamera(41,1,.08,126);
 sc.add(new T.HemisphereLight('#fff3d4','#7dac97',2.25));const sun=new T.DirectionalLight('#fff2d9',2.1);sun.position.set(-14,15,11);sc.add(sun);
 const open=new T.Mesh(new T.PlaneGeometry(210,210),std('#408b98'));open.rotation.x=-Math.PI/2;open.position.y=-1.18;sc.add(open);
 const land=new T.PlaneGeometry(w*2,42,cols,rows),pos=land.attributes.position;
 const rgb=new Float32Array(pos.count*3),c=new T.Color();
 const green=new T.Color('#a6ba81'),forest=new T.Color('#719965'),dry=new T.Color('#ead7a6'),wet=new T.Color('#c2ac7d'),stone=new T.Color('#a69d83');
 const shallow=new T.Color('#77c7bd'),mid=new T.Color('#57aaa9'),deep=new T.Color('#428995');
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),t=(pos.getY(i)+21)/42,z=m.coastZ(x)+t*64-43,d=m.coastZ(x)-z,h=m.height(x,z),s=m.sandFactor(x);
  pos.setXYZ(i,x,h,z);
  if(d>=0){
   const upland=sm(d,1.1+s*.9,2.6+s*1.1),rock=sm(h,.2,2.9);
   c.copy(stone).lerp(wet,s).lerp(dry,sm(d,.13,1.3)*s).lerp(green,upland).lerp(forest,upland*rock*.64);
  }else c.copy(shallow).lerp(mid,sm(-d,.40,4.6)).lerp(deep,sm(-d,3.2,19.2)).lerp(wet,(1-sm(-d,0,.63))*s*.62);
  c.multiplyScalar(1+.049*Math.sin(x*.74+z*.39)*Math.cos(z*1.07)+.018*Math.sin(x*9.7+z*7.1));c.toArray(rgb,i*3);
 }
 // PlaneGeometry's original index orientation is reversed by mapping its old y
 // onto the horizontal z axis. Use two sides, retaining real surface normals.
 land.setAttribute('color',new T.BufferAttribute(rgb,3));land.computeVertexNormals();
 sc.add(new T.Mesh(land,std('#ffffff',{vertexColors:true,side:T.DoubleSide})));
 const curve=m.road.map(([x,z])=>new T.Vector3(x,0,z)),path=new T.CatmullRomCurve3(curve,false,'centripetal');
 const road=(width,y,material)=>{
  const n=120,g=curveBuffer(n),p=g.attributes.position;
  for(let i=0;i<=n;i++){
   const t=i/n,q=path.getPointAt(t),v=path.getTangentAt(t);
   for(let j=0;j<2;j++){const off=width*(j-.5)*2,x=q.x-v.z*off,z=q.z+v.x*off;
    p.setXYZ(2*i+j,x,m.height(x,z)+y,z);
   }
  }
  g.computeVertexNormals();sc.add(new T.Mesh(g,material));
 };
 road(.50,.04,std('#c3b48f',{side:T.DoubleSide}));road(.383,.057,std('#777f74',{side:T.DoubleSide}));
 road(.012,.068,std('#ecd7a0',{side:T.DoubleSide}));
 const leaves=new T.IcosahedronGeometry(.37,2),trunk=new T.CylinderGeometry(.035,.055,.48,7),pose=new T.Object3D();
 const stems=new T.InstancedMesh(trunk,std('#826a47'),230),crowns=new T.InstancedMesh(leaves,std('#e1e8bb'),690);let n=0;
 const roadPositions=path.getSpacedPoints(95).map(p=>[p.x,p.z]),palette=['#62936b','#81a467','#618961','#92a968'].map(x=>new T.Color(x));
 for(let i=0;i<410&&n<230;i++){
  const x=27*Math.sin(i*56.717+.97),z=23*Math.sin(i*9.784+1.21)-9;
  const d=m.coastZ(x)-z,h=m.height(x,z),s=.72+.33*Math.sin(i*7.13);
  if(d<2.8+m.sandFactor(x)*1.2||distanceToRoute([x,z],roadPositions)<1.25||h>4.60)continue;
  pose.rotation.set(0,i,0);pose.position.set(x,h+.24*s,z);pose.scale.setScalar(s);pose.updateMatrix();stems.setMatrixAt(n,pose.matrix);
  for(let j=0;j<3;j++){pose.position.set(x+(j===1?.19:-.095)*s,h+(.62+j*.105)*s,z+(j-1)*.145*s);
   pose.scale.set(1.20*s,1.05*s,s);pose.updateMatrix();crowns.setMatrixAt(n*3+j,pose.matrix);crowns.setColorAt(n*3+j,palette[(i+j)%4]);}
  n++;
 }
 stems.count=n;crowns.count=n*3;stems.instanceMatrix.needsUpdate=true;crowns.instanceMatrix.needsUpdate=true;crowns.instanceColor.needsUpdate=true;sc.add(stems,crowns);
 // Water foam is a moving ribbon over the relief, not the edge of a flat box.
 const waves=Array.from({length:4},(_,i)=>{
  const g=curveBuffer(),mat=new T.MeshBasicMaterial({color:i?'#def6e9':'#fbfff1',transparent:true,opacity:.55,depthWrite:false,side:T.DoubleSide});
  const q=new T.Mesh(g,mat);q.frustumCulled=false;q.renderOrder=2+i;sc.add(q);return q;
 });
 function wave(time){
  waves.forEach((q,k)=>{
   const f=((time*.25+k*.249)%1),p=q.geometry.attributes.position;
   for(let i=0;i<=cols;i++){const x=-21+40*i/cols,z0=m.coastZ(x),width=m.sandFactor(x),advance=(1-f)*2.7+.10*Math.sin(x*.84-time*.58+k);
    const a=Math.sin(Math.PI*i/cols)**.68*(.12+.88*width);
    for(let j=0;j<2;j++){const z=z0+(advance+.37)*(width*.66+.34)+j*.19*a;
     p.setXYZ(i*2+j,x,m.height(x,z)+.012+Math.sin(Math.PI*f)*a*.045,z);
    }
   }
   q.material.opacity=.48*Math.sin(Math.PI*f)**1.32;p.needsUpdate=true;
  });
 }
 let az=.08,tilt=.66;
 return {rotate(dx,dy){az-=dx*.007;tilt=T.MathUtils.clamp(tilt+dy*.004,.42,1.18);},
  render(r,aspect,zoom,mobile,clock){cam.aspect=aspect;cam.updateProjectionMatrix();const d=(mobile?35:28)*T.MathUtils.clamp(zoom/.78,.59,1.72);
   cam.position.set(2+Math.sin(az)*Math.cos(tilt)*d,Math.sin(tilt)*d,3+Math.cos(az)*Math.cos(tilt)*d);cam.lookAt(2,.35,2.1);wave(clock);r.render(sc,cam);
  }};
}
