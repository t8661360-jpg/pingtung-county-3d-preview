import * as T from 'three';
import {firstBore} from './first-bore-model-v596.js';

export function mountFirstBore(scene,route,geo,rise){
 const plan=firstBore(route,geo,rise);
 if(!plan)return null;
 const {rows,half,spring,outer:rim,segments}=plan,vertices=[],colors=[],indices=[],innerRanges=[];
 const palette=['#393c35','#5c6253','#aca897','#d2cbbb','#888879','#a7b967','#879f50','#728c48','#776e55'].map(v=>new T.Color(v).toArray());
 const point=(r,x,y,d=0)=>[r.x+x*Math.cos(r.yaw)+d*Math.sin(r.yaw),r.y+y,r.z-x*Math.sin(r.yaw)+d*Math.cos(r.yaw)];
 function strip(a,b,tint){
  for(let j=1;j<a.length;j++){
   const k=vertices.length/3,c=palette[tint(j)];
   vertices.push(...a[j-1],...b[j-1],...a[j],...b[j]);
   colors.push(...c,...c,...c,...c);indices.push(k,k+1,k+2,k+2,k+1,k+3);
  }
 }
 const arch=(r,radius,d)=>[point(r,-radius,-.006,d),...Array.from({length:segments+1},(_,j)=>{
  const a=Math.PI*j/segments;
  return point(r,-radius*Math.cos(a),spring+radius*Math.sin(a),d);
 }),point(r,radius,-.006,d)];
 // A continuous shell over the tunnel, rolling out to the existing terrain
 // on both flanks. Ends leave room for the concrete headwalls.
 const depth=.032;
 const roof=r=>{
  const f=Math.sin(Math.PI*r.t),d=depth*(1-2*r.t);
  const ring=arch(r,rim,d);
  return ring.map((p,i)=>{
   const u=i/(segments+2),side=2*u-1;
   const flank=side*side,phase=side*6+r.t*4;
   const widen=.18*f+.09*Math.sin(phase)+.11*side;
   const x=side*(.68+widen+.14*f);
   const y=-.018+(.405+.205*f+.032*Math.sin(phase)+.018*Math.cos(side*13-r.t*8))*(1-flank);
   // Let the flanks run out into the hillside beyond each headwall.
   return point(r,x,y,d-(1-2*r.t)*flank*(.22+.08*Math.sin(phase)));
  });
 };
 for(let i=1;i<rows.length;i++){
  const a=rows[i-1],b=rows[i];
  const innerStart=indices.length;
  strip(arch(a,half,0),arch(b,half,0),()=>i<=3||i>29?1:0);
  innerRanges.push([innerStart,indices.length-innerStart]);
  strip(roof(a),roof(b),j=>j<=3||j>=20?5:j<=7||j>=17?6:7);
  strip([a,b].map(r=>point(r,-half,.005)),[a,b].map(r=>point(r,half,.005)),()=>0);
 }
 for(const [r,s] of [[rows[0],1],[rows.at(-1),-1]]){
  const lip=arch(r,rim,0),back=arch(r,rim,s*depth);
  strip(arch(r,half,0),lip,j=>j===1||j===segments+2?4:j%3===0?3:2);
  strip(lip,back,()=>4);
  const outer=roof(r);
  const bank=back.map((p,i)=>p.map((v,k)=>v+(outer[i][k]-v)*(.33+.055*Math.sin(i*1.6))));
  strip(back,bank,j=>j%4===1?4:8);
  strip(bank,outer,j=>j<5||j>18?5:6);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
 g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 g.setIndex(indices);g.computeVertexNormals();
 const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,roughness:.98,side:T.DoubleSide}));
 mesh.name='枋山一號隧道｜雙洞口與山體示意';mesh.receiveShadow=true;mesh.userData.tunnelInnerRanges=innerRanges;scene.add(mesh);
 const mid=rows[16];
 return {point:[mid.x,mid.z],base:mid.y,way:plan.way,profile:{half,crown:plan.crown,rim,depth,clearance:plan.clearance,illustrative:true},length:plan.length,errors:plan.errors,triangles:indices.length/3};
}
