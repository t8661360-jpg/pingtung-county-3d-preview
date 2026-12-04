import * as T from 'three';
import {VICTORY_HOUSES,clearVictoryCourtyard} from './victory-courtyard-model.js';

// Original, game-scale meshes inspired by documented historic materials, not scanned façades.
export function buildVictoryCourtyard(){
 const root=new T.Group(),houses=new T.Group(),garden=new T.Group();
 root.add(houses,garden);
 const box=new T.BoxGeometry(1,1,1),rounded=new T.IcosahedronGeometry(1,1),mats=new Map();
 const paint=color=>{if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.96}));return mats.get(color);};
 const put=(group,shape,color,x,y,z,w,h,d)=>{const mesh=new T.Mesh(shape,paint(color));group.add(mesh);mesh.position.set(x,y,z);mesh.scale.set(w,h,d);return mesh;};
 const b=(...args)=>put(args[0],box,...args.slice(1));
 b(root,0x7e8d63,0,-.13,-10.4,16.3,.24,28);
 b(root,0xc9b493,0,.007,-10.4,2.8,.03,25.8);
 const pavers=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),216);
 const marker=new T.Object3D();
 for(let row=0;row<36;row++)for(let col=0;col<6;col++){
  const i=row*6+col;
  marker.position.set(-1.19+col*.477+Math.sin(row*4+col)*.018,.025,1.9-row*.71);
  marker.scale.set(.459,.006,.659);marker.updateMatrix();pavers.setMatrixAt(i,marker.matrix);
  pavers.setColorAt(i,new T.Color([0xb6a180,0xbda889,0xc3af8f,0xc4b091,0xbba689,0xc8b696][(i*17+row)%6]));
 }
 pavers.instanceMatrix.needsUpdate=true;root.add(pavers);
 for(const side of [-1,1]){
  b(root,0xa39075,side*1.41,.029,-10.4,.065,.047,25.8);
  b(root,0x96946c,side*6.77,.13,-10.3,.1,.31,26);
 }
 const gableShape=new T.Shape();gableShape.moveTo(-.5,0);gableShape.lineTo(.5,0);gableShape.lineTo(0,1);gableShape.closePath();
 const gableMesh=new T.ExtrudeGeometry(gableShape,{depth:.12,bevelEnabled:false});
 // Low shadow strips and readably proportioned timber frames face the walking lane.
 const facade=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0xffffff,roughness:.90}),VICTORY_HOUSES.length*20);
 const shade=new T.MeshBasicMaterial({color:0x434738,transparent:true,opacity:.14,depthWrite:false});
 const tiles=new T.InstancedMesh(box,new T.MeshStandardMaterial({color:0xffffff,roughness:.87}),VICTORY_HOUSES.reduce((sum,h)=>sum+Math.ceil(h.sx/.13)*12,0));
 const stones=new T.InstancedMesh(rounded,new T.MeshStandardMaterial({color:0xffffff,roughness:1}),170);
 let ti=0,gi=0,fi=0;const dummy=new T.Object3D();
 const stamp=(mesh,i,color,p,s,rx=0)=>{dummy.position.set(...p);dummy.scale.set(...s);dummy.rotation.set(rx,0,0);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);mesh.setColorAt(i,new T.Color(color));};
 for(const [i,h] of VICTORY_HOUSES.entries()){
  if(!clearVictoryCourtyard(h))continue;
  const x=h.x,z=h.z,w=h.sx,d=h.sz,facing=x<0?1:-1,inner=x+facing*w/2;
  const body=0xcfc1a5,base=0x88867c,wood=0x635145,roof=0x4e5154;
  const g=new T.Group();g.name='眷舍 '+(i+1);houses.add(g);
  b(g,base,x,.14,z,w,.28,d);
  const contact=new T.Mesh(box,shade);
  contact.position.set(inner+facing*.12,-.003,z);
  contact.scale.set(.44,.007,d+.07);g.add(contact);
  // Fictional aged woodwork, kept within the existing eaves and porch envelope.
  const side=(color,depth,y,zz,w,h,d)=>stamp(facade,fi++,color,[inner+facing*depth,y,zz],[w,h,d]);
  for(const v of [-.25,.22]){
   const zz=z+v*d;
   side(0x63554a,.035,.98,zz,.055,.80,.79);
   side(0x495855,.067,.98,zz,.021,.64,.63);
   for(const j of [-.30,0,.30])side(0x89715a,.085,.98,zz+j,.031,.67,.040);
   side(0x8f7963,.105,.617,zz,.16,.080,.81);
   side(0x554a40,.086,1.380,zz,.12,.077,.84);
  }
  for(const [k,c] of [0x7b6d5a,0x92816a,0x9d8d76].entries())side(c,.024,.235+k*.016,z,.033,.012,d-.079);
  b(g,i%2?body:h.wall,x,.875,z,w,1.37,d);
  for(const sign of [-1,1]){
   const gable=put(g,gableMesh,i%2?body:h.wall,x+sign*w*.496,1.55,z,d,.561,.68);gable.rotation.y=Math.PI/2;
  }
  for(let v=0;v<6;v++)b(g,v%2?0x857c70:0x9d9282,x-w/2+(.4+v*(w-.8)/5),.16,z+d/2+.012,.095,.12,.036);
  for(const sign of [-1,1]){
   const q=b(g,roof,x,1.94,z+sign*d*.265,w+.38,.08,d*.59);q.rotation.x=sign*.34;
   const rows=6,cols=Math.ceil(w/.13);
   for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
    const zDist=.15+(d*.54-.15)*row/(rows-1),palette=(row+col*5+i*3)%13;
    stamp(tiles,ti++,[0x42464a,0x54585c,0x4a4f52,0x5b5f60][palette%4],
      [x-w/2+(col+.5)*w/cols,2.21-zDist*.35,z+sign*zDist],[w/cols*.87,.047,d*.13],sign*.34);
   }
  }
  b(g,0x4c4d4b,x,2.25,z,w+.26,.13,.16);
  for(const sign of [-1,1])put(g,rounded,0x4a4c4c,x+sign*(w+.22)/2,2.318,z,.155,.12,.14);
  const paneX=x+w*.24,front=z+d/2+.021;
  b(g,wood,paneX,.995,front,.78,.68,.07);
  b(g,0x505e55,paneX,.995,front+.053,.64,.54,.025);
  for(const u of [-.21,0,.21])b(g,0x91816a,paneX+u,.995,front+.071,.036,.53,.03);
  b(g,base,paneX,.64,front+.024,.94,.083,.19);
  b(g,base,paneX,1.41,front+.025,.95,.062,.21);
  b(g,wood,x-w*.24,.76,front,.64,1.17,.064);
  b(g,0xa69d86,inner+facing*.20,.088,z,.36,.175,1.08);
  for(let v=0;v<18;v++){const xx=x-w*.49+w*v/18;stamp(stones,gi++,v%3===2?0xa59c86:0x68675d,[xx,.218,front],[.05,.03,.028]);}
 }
 tiles.count=ti;stones.count=gi;tiles.instanceMatrix.needsUpdate=true;stones.instanceMatrix.needsUpdate=true;facade.count=fi;facade.instanceMatrix.needsUpdate=true;root.add(tiles,stones,facade);
 const treeX=-2.73,treeZ=-7.16;
 for(let i=0;i<5;i++){
  const shadow=new T.Mesh(new T.CircleGeometry(1,32),new T.MeshBasicMaterial({color:0x293a28,transparent:true,opacity:.045,depthWrite:false}));
  shadow.rotation.x=-Math.PI/2;shadow.position.set(treeX+.25+i*.13,.037+i*.001,treeZ-.6-i*.10);
  shadow.scale.set(1.15+i*.24,.65+i*.11,1);garden.add(shadow);
 }
 const bark=new T.CylinderGeometry(.105,.22,2.7,9);
 put(garden,bark,0x716049,treeX,1.34,treeZ,1,1,1);
 for(const [i,p] of [[0,[0,2.8,0]],[1,[-.86,3.1,.23]],[2,[.46,3.37,-.48]],[3,[-.36,3.69,-.25]],[4,[.46,3.04,.57]],[5,[-.18,2.84,-.91]],[6,[.39,3.51,.17]]]){
  const branch=put(garden,rounded,[0x586747,0x697b50,0x778859,0x86945b][i%4],treeX+p[0],p[1],treeZ+p[2],.85+i%3*.10,.50+i%2*.23,.82);branch.rotation.y=i*.61;
 }
 for(let i=0;i<7;i++)put(garden,rounded,[0x64754e,0x758760,0x839064][i%3],-6+2*i,.62,-23.75,1.38,1.04,.74);
 for(let i=0;i<15;i++){const side=i%2?1:-1,z=.1-i*1.61;put(garden,rounded,i%3?0x6f8159:0x849367,side*(2.36+i%3*.10),.13,z,.29,.19,.37);}
 root.userData.materialEvidence={houses:houses.children.length,tiles:ti,gravel:gi,facade:fi,tree:{x:treeX,z:treeZ}};
 return root;
}
