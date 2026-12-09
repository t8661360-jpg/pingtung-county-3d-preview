// Original miniature rolling stock model; station names are real, not this train.
// Parts share geometry and material batches so fine detail does not require one
// draw call per rivet, window, step or brake fitting.
export const COACH_SPACING=1.34;
const halfPI=Math.PI/2;
export function mountDetailedConsist(THREE,train){
 const metal=(color,metalness=.35,roughness=.46)=>new THREE.MeshStandardMaterial({color,metalness,roughness});
 const chassis=metal(0x293339,.28,.62),coal=metal(0x1f2124,.06,.87);
 const steel=metal(0x67767b,.72),iron=metal(0x3c4349,.52,.48);
 const brass=metal(0xe0b564,.68,.38),bronze=metal(0x9d684b,.61,.51);
 const red=metal(0xa94038,.28,.54),forest=metal(0x294b49,.25,.54);
 const cream=metal(0xffecd0,.12,.63),slate=metal(0x495862,.25,.72);
 const slateBlue=metal(0x455968,.27,.58),teak=metal(0x7f5340,.18,.64);
 const russet=metal(0x8e4a43,.20,.62),glass=metal(0x426879,.24,.29);
 const amber=metal(0xd0b080,.23,.47);
 const headlight=new THREE.MeshStandardMaterial({color:0xffdfac,emissive:0xe8a450,emissiveIntensity:.9,roughness:.42});
 const tailLight=new THREE.MeshStandardMaterial({color:0xe46054,emissive:0x701b14,emissiveIntensity:.63,roughness:.62});
 const box=new THREE.BoxGeometry(1,1,1);
 const barrel=new THREE.CylinderGeometry(1,1,1,14);
 const drum=new THREE.CylinderGeometry(1,1,1,9);
 const oval=new THREE.SphereGeometry(1,10,7);
 const crystal=new THREE.ConeGeometry(1,1,10);
 const ember=new THREE.IcosahedronGeometry(1,0);
 const surfaces={
  painted:metal(0xffffff,.19,.64),machined:metal(0xffffff,.60,.44),
  glass:metal(0xffffff,.24,.32)
 };
 const surfaceOf=m=>m===headlight||m===tailLight?m:m===glass?surfaces.glass:m.metalness>.44?surfaces.machined:surfaces.painted;
 const temp=new THREE.Object3D();
 function queue(batches,geometry,material,x,y,z,sx,sy,sz,rx=0,ry=0,rz=0){
  let byMaterial=batches.get(geometry);
  if(!byMaterial){byMaterial=new Map();batches.set(geometry,byMaterial)}
  const surface=surfaceOf(material);
  let places=byMaterial.get(surface);
  if(!places){places=[];byMaterial.set(surface,places)}
  temp.position.set(x,y,z);temp.scale.set(sx,sy,sz);temp.rotation.set(rx,ry,rz);temp.updateMatrix();
  places.push({matrix:temp.matrix.clone(),color:surface===material?null:material.color});
 }
 function flush(batches,parent){
  for(const [geometry,byMaterial] of batches)for(const [material,places] of byMaterial){
   const mesh=new THREE.InstancedMesh(geometry,material,places.length);
   for(let i=0;i<places.length;i++){
    mesh.setMatrixAt(i,places[i].matrix);
    if(places[i].color)mesh.setColorAt(i,places[i].color);
   }
   mesh.instanceMatrix.needsUpdate=true;
   if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
   parent.add(mesh);
  }
 }
 function kit(batches){
  return {
   box:(m,x,y,z,w,h,d,rx=0,ry=0,rz=0)=>queue(batches,box,m,x,y,z,w,h,d,rx,ry,rz),
   cylinder:(m,x,y,z,r,len,axis='y',geom=barrel)=>queue(batches,geom,m,x,y,z,r,len,r,axis==='z'?halfPI:0,0,axis==='x'?halfPI:0),
   dome:(m,x,y,z,w,h,d)=>queue(batches,oval,m,x,y,z,w,h,d),
   cone:(m,x,y,z,r,h)=>queue(batches,crystal,m,x,y,z,r,h,r),
   coal:(m,x,y,z,s,angle)=>queue(batches,ember,m,x,y,z,s,s*.78,s,0,angle,angle*.5)
  };
 }
 function arch(w,h,d){
  const s=new THREE.Shape();
  s.moveTo(-w/2,0);s.quadraticCurveTo(-w*.41,h,0,h);
  s.quadraticCurveTo(w*.41,h,w/2,0);s.lineTo(-w/2,0);
  const g=new THREE.ExtrudeGeometry(s,{depth:d,curveSegments:4,bevelEnabled:false});
  g.translate(0,0,-d/2);return g;
 }
 const engineRoof=arch(.80,.13,.48),coachRoof=arch(.81,.125,1.28);
 const driverPivots=[],rods=[];
 const carriages=[];
 function drivingWheels(car,base){
  // Outer spokes stay visible, while the wheel rim and hub are reduced to two
  // shared instances. The connecting rod follows the driving-wheel crank.
  const spinParts=new Map(),spoke=kit(spinParts);
  for(let i=0;i<7;i++){
   const a=i*Math.PI*2/7;
   spoke.box(steel,0,Math.cos(a)*.090,Math.sin(a)*.090,.018,.130,.015,a);
  }
  for(const side of [-1,1]){
   const axis=side*.322;
   base.box(chassis,side*.245,.173,.04,.065,.08,1.08);
   base.cylinder(iron,side*.322,.080,-.54,.091,.073,'x');
   base.cylinder(steel,side*.365,.080,-.54,.043,.010,'x');
   for(const z of [-.31,.02,.35]){
    base.cylinder(iron,axis,.151,z,.156,.065,'x');
    base.cylinder(chassis,side*.357,.151,z,.127,.014,'x');
    base.cylinder(steel,side*.362,.151,z,.034,.015,'x',drum);
    const pivot=new THREE.Group();pivot.position.set(side*.371,.151,z);car.add(pivot);flush(spinParts,pivot);driverPivots.push(pivot);
   }
   const rod=new THREE.Mesh(box,bronze);rod.scale.set(.020,.025,.71);rod.position.x=side*.388;car.add(rod);rods.push(rod);
  }
 }
 function underframe(k,engine){
  k.box(chassis,0,.215,0,.61,.13,1.16);
  k.box(iron,0,.157,0,.43,.07,.78);
  for(const side of [-1,1]){
   k.box(chassis,side*.31,.265,0,.055,.07,1.20);
   for(const z of [-.52,.52]){
    k.box(iron,side*.26,.244,z,.12,.16,.12);
    k.box(steel,side*.36,.214,z,.07,.022,.15);
    k.cylinder(iron,side*.215,.204,z,.030,.17,'z',drum);
   }
  }
  for(const z of [-.59,.59]){
   k.box(iron,0,.21,z,.64,.088,.075);
   for(const x of [-.234,.234]){
    k.cylinder(iron,x,.204,z*1.08,.046,.082,'z',drum);
    k.cylinder(bronze,x,.204,z*1.15,.047,.018,'z',drum);
   }
   k.box(chassis,0,.175,z*1.17,.079,.045,.10);
  }
  if(engine)return;
  for(const z of [-.40,.40]){
   k.box(chassis,0,.14,z,.60,.096,.25);
   for(const dz of [-.08,.08])for(const side of [-1,1]){
    k.cylinder(iron,side*.311,.094,z+dz,.097,.063,'x');
    k.cylinder(steel,side*.347,.094,z+dz,.035,.012,'x',drum);
   }
  }
 }
 function locomotive(car,batches){
  const k=kit(batches);
  underframe(k,true);
  drivingWheels(car,k);
  // Water-tank steam locomotive, short bunker and full-depth smokebox.
  k.box(forest,0,.37,.16,.64,.21,.74);
  k.cylinder(iron,0,.515,-.21,.231,.715,'z');
  k.cylinder(chassis,0,.511,-.51,.246,.29,'z');
  k.cylinder(steel,0,.511,-.663,.202,.038,'z');
  k.cylinder(iron,0,.511,-.692,.187,.028,'z');
  k.cylinder(bronze,0,.516,-.714,.048,.035,'z',drum);
  for(const z of [-.455,-.21,.045]){
   k.cylinder(steel,0,.515,z,.236,.024,'z');
   k.cylinder(iron,0,.515,z-.012,.230,.024,'z');
  }
  k.box(red,0,.241,-.673,.73,.094,.08);
  for(const dx of [-.30,-.22,-.14,-.06,.06,.14,.22,.30])
   k.box(iron,dx,.184,-.704,.025,.038,.106,.31,0,0);
  for(const x of [-.245,.245]){
   k.cylinder(steel,x,.272,-.452,.107,.24,'z');
   k.cylinder(iron,x,.273,-.573,.079,.034,'z');
   k.cylinder(brass,x*1.07,.719,-.326,.018,.55,'z',drum);
   k.cylinder(bronze,x*1.05,.388,-.032,.020,.75,'z',drum);
   k.box(brass,x*1.34,.620,.17,.016,.049,.23);
   k.box(iron,x*1.40,.397,.13,.025,.249,.48);
  }
  k.cylinder(iron,0,.818,-.46,.089,.235);
  k.cylinder(steel,0,.935,-.46,.099,.045);
  k.cylinder(coal,0,.963,-.46,.080,.012, 'y', drum);
  k.dome(brass,0,.763,-.081,.106,.079,.105);
  k.cylinder(bronze,0,.736,-.081,.102,.045);
  k.dome(steel,0,.768,.087,.075,.069,.076);
  k.cylinder(brass,-.076,.838,.133,.017,.102,'y',drum);
  k.cylinder(brass,.076,.824,.133,.016,.074,'y',drum);
  k.box(iron,0,.328,-.691,.26,.049,.14);
  k.cylinder(iron,0,.359,-.730,.080,.094,'z');
  k.cylinder(brass,0,.360,-.784,.075,.026,'z');
  k.cylinder(headlight,0,.360,-.802,.056,.019,'z');
  k.box(forest,0,.534,.355,.667,.44,.39);
  k.box(iron,0,.747,.355,.727,.044,.415);
  const roof=new THREE.Mesh(engineRoof,iron);roof.position.set(0,.763,.355);car.add(roof);
  for(const side of [-1,1]){
   const x=side*.340;
   k.box(brass,x,.618,.365,.016,.186,.23);
   k.box(glass,x*1.023,.621,.365,.019,.149,.189);
   k.box(steel,x*1.048,.622,.365,.019,.151,.018);
   k.box(forest,x*1.075,.472,.392,.017,.071,.212);
   k.cylinder(brass,side*.365,.397,.495,.016,.26,'y',drum);
   k.box(iron,side*.393,.226,.495,.15,.029,.184);
   k.box(steel,side*.407,.173,.518,.105,.028,.15);
  }
  k.box(chassis,0,.415,.600,.54,.18,.24);
  k.box(iron,0,.504,.600,.58,.025,.25);
  for(let i=0;i<16;i++)k.coal(coal,((i%4)-1.5)*.108,.526+(i%3)*.018,.56+Math.floor(i/4)*.036,.039+(i%4)*.015,i*.71);
  k.box(brass,0,.61,.555,.33,.031,.020);
 }
 const liveries=[null,teak,forest,russet,slateBlue];
 function carriage(car,batches,index){
  const k=kit(batches),body=liveries[index],tail=index===4;
  underframe(k,false);
  k.box(body,0,.515,0,.677,.480,1.18);
  k.box(slate,0,.755,0,.753,.063,1.245);
  const roof=new THREE.Mesh(coachRoof,slate);roof.position.y=.783;car.add(roof);
  k.box(slate,0,.890,0,.081,.022,.97);
  for(const z of [-.39,0,.39])k.box(iron,0,.905,z,.102,.043,.073);
  for(const side of [-1,1]){
   const x=side*.346;
   k.box(cream,x,.594,0,.017,.253,1.107);
   k.box(brass,side*.357,.457,0,.016,.022,1.137);
   k.box(iron,side*.351,.335,0,.025,.061,1.130);
   k.box(slate,side*.390,.755,0,.028,.038,1.25);
   for(const z of [-.405,-.205,0,.205,.405]){
    const pane=tail&&Math.abs(z)>.32?.105:.144;
    k.box(iron,side*.360,.620,z,.020,.185,pane);
    k.box(glass,side*.374,.632,z,.015,.145,pane-.020);
    k.box(amber,side*.383,.581,z,.010,.041,pane-.027);
    k.box(brass,side*.387,.626,z,.015,.157,.013);
    k.box(steel,side*.361,.520,z,.018,.013,pane+.007);
   }
   for(const z of [-.502,.502]){
    k.box(body,side*.371,.474,z,.021,.162,.136);
    k.box(bronze,side*.391,.482,z,.015,.022,.060);
    k.box(steel,side*.403,.225,z,.114,.032,.155);
   }
  }
  for(const z of [-.602,.602]){
   k.box(iron,0,.477,z,.322,.393,.069);
   k.box(chassis,0,.496,z*1.08,.262,.354,.112);
   k.box(steel,0,.651,z*1.12,.28,.036,.038);
   k.box(glass,0,.550,z*1.14,.109,.154,.015);
   k.box(iron,0,.214,z*1.13,.324,.046,.106);
  }
  if(tail){
   k.box(slateBlue,0,.393,.643,.625,.108,.044);
   for(const side of [-1,1]){
    k.cylinder(iron,side*.227,.392,.683,.041,.030,'z',drum);
    k.cylinder(tailLight,side*.227,.392,.710,.028,.022,'z',drum);
    k.cylinder(brass,side*.20,.433,.700,.010,.19,'y',drum);
   }
  }
 }
 for(let i=0;i<5;i++){
  const car=new THREE.Group();
  car.name=i===0?'山海蒸汽機關車':i===4?'海景瞭望車廂':'木紋客車 '+i;
  car.rotation.order='YXZ';train.add(car);carriages.push(car);
  const parts=new Map();
  if(i===0)locomotive(car,parts);else carriage(car,parts,i);
  flush(parts,car);
 }
 let angle=-1;
 const updateMechanics=arc=>{
  const spin=-arc/.156;
  if(spin===angle)return;
  angle=spin;
  for(const pivot of driverPivots)pivot.rotation.x=spin;
  const y=.151+Math.cos(spin)*.070,z=.02+Math.sin(spin)*.070;
  for(const rod of rods){rod.position.y=y;rod.position.z=z}
 };
 return {carriages,updateMechanics};
}
