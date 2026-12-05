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
 // A shaped retaining wall covers the cut-to-liner joint; it is not a
 // freestanding rectangle or a second hill. The shoulders roll into DSM.
 function fittedShoulders(base,ground,reliefMaterial){
  const sin=Math.sin(p.heading),cos=Math.cos(p.heading);
  const world=(x,z)=>[p.x+x*cos+z*sin,p.z-x*sin+z*cos];
  const yAt=(f,x,z)=>f(...world(x,z));
  const paint=new T.Color('#a0b87c'), grass=new T.Color('#69854d'), upper=new T.Color('#627b58'), c=new T.Color();
  const arc=[[-3.75,0],[-2.80,.20],[-2.15,.78],[-1.68,1.52],[-1.39,2.12],[-1.02,2.62],[-.57,2.80],[0,2.94],[.48,2.87],[1.01,2.60],[1.34,2.16],[1.59,1.60],[2.01,.93],[2.48,.44],[3.29,.07],[4.06,0]];
  const outline=new T.SplineCurve(arc.map(([x,y])=>new T.Vector2(x,y))).getPoints(174);
  const groundAt=x=>{
   const j=outline.findIndex(q=>q.x>=x);if(j<=0)return j<0?outline.at(-1).y:outline[0].y;
   const a=outline[j-1],b=outline[j];return T.MathUtils.lerp(a.y,b.y,(x-a.x)/(b.x-a.x));
  };
  const span=91,slices=[-3.10,-2.85,-2.60,-2.35,-2.10,-1.85,-1.60,-1.35,-1.10,-.85,-.60,-.36,-.14,-.065,.08,.25,.45,.68,.91,1.16,1.42,1.67,1.92,2.20,2.50,2.86,3.22,3.59,3.99,4.41,4.85,5.30,5.77,6.29,6.83,7.49,8.5];
  const n=span,t=Array.from({length:n},(_,i)=>T.MathUtils.lerp(-4.20,4.42,i/(span-1)));
  const surface=(x0,z)=>{
   const f=T.MathUtils.smoothstep(z,0,7.5),x=x0*(1+.43*f);
   const side=Math.abs(x0),edge=T.MathUtils.smoothstep(side,2.08,3.65);
   const source=yAt(base,x,z),ref=Math.max(yAt(ground,x,z),source),front=groundAt(x0);
   const sNear=1-T.MathUtils.smoothstep(z,1.10,6.14);
   // Front shoulders shape a real approach cut. The central tracks are
   // never buried; the opening has only its own narrow lintel.
   const frontSide=T.MathUtils.smoothstep(side,1.03,2.11);
   const gate=z<.11?T.MathUtils.smoothstep(z,-(.16+2.69*frontSide),.015):1;
   const growth=front*gate*sNear*(1-.18*edge*T.MathUtils.smoothstep(z,0,1.95));
   const roof=side<1.22&&z>=.08&&z<1.46?Math.max(front*.992,1.55+1.32*Math.sqrt(Math.max(0,1-Math.pow(side/1.24,2)))):0;
   const clippedApproach=z<-.06&&side<1.58?ref*T.MathUtils.smoothstep(side,1.19,1.58):ref;
   const core=Math.max(clippedApproach,growth,roof);
   // Blend to exactly the common terrain at the rectangular grid edge.
   // The bore and its opening remain fully opaque and physically unchanged.
   const apronSeam=Math.min(x0+4.20,4.42-x0,(z+3.10)*.9,(8.5-z)*.75);
   const opacity=T.MathUtils.smoothstep(apronSeam,0,1.1);
   const y=T.MathUtils.lerp(source,core,opacity);
   return [x,y,opacity];
  };
  const xyz=[],rgb=[],tri=[];
  for(const [i,z] of slices.entries()) for(const [j,x0] of t.entries()){
   const [x,y,opacity]=surface(x0,z);
   xyz.push(x,y,z);
   const [wx,wz]=world(x,z),shade=.5+.17*Math.sin(wx*.87+wz*.52)+.15*Math.sin(wx*1.6-wz*1.17);
   c.copy(paint).lerp(grass,T.MathUtils.smoothstep(y,.07,1.2)*(.62+.31*shade))
    .lerp(upper,T.MathUtils.smoothstep(y,1.9,4.4)*.53);
   rgb.push(c.r,c.g,c.b,opacity);
   if(i&&j){
    const a=i*n+j,b=a-n;
    const opensIntoBore=(k)=>{
     const [X,Y,Z]=xyz.slice(k*3,k*3+3);
     if(Math.abs(X)>=1.235||Z<-.16||Z>1.52)return false;
     return Y<1.45+1.28*Math.sqrt(Math.max(0,1-Math.pow(X/1.245,2)));
    };
    for(const triad of [[b-1,a-1,b],[b,a-1,a]])if(!triad.some(opensIntoBore))tri.push(...triad);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,4));g.setIndex(tri);g.computeVertexNormals();
  const skirt=reliefMaterial?.clone()??new T.MeshStandardMaterial({vertexColors:true,roughness:.97,side:T.DoubleSide});
  skirt.transparent=true;skirt.alphaHash=false;skirt.depthWrite=false;
  skirt.polygonOffset=true;skirt.polygonOffsetFactor=-.5;skirt.polygonOffsetUnits=-.5;
  const cover=new T.Mesh(g,skirt);cover.name='無縫山坡接入隧道';cover.receiveShadow=true;group.add(cover);
  return (x,z)=>{
   const X=x-p.x,Z=z-p.z,u=X*cos-Z*sin,v=X*sin+Z*cos;
   if(v<-3.10||v>8.50||v<.12&&Math.abs(u)<1.30)return 0;
   const scale=1+.43*T.MathUtils.smoothstep(v,0,7.5),t=u/scale,tLeft=-4.2,tRight=4.42;
   return t<tLeft||t>tRight?0:surface(t,v)[1];
  };
 }
 return {fittedShoulders,point:[p.x,p.z],direction:p.heading,approach:[-10*Math.sin(p.heading)-5*Math.cos(p.heading),-10*Math.cos(p.heading)+5*Math.sin(p.heading)]};
}
