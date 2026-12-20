import * as T from 'three';
export function addZhutianHeritage(scene,lot,y,heading){
 const group=new T.Group();group.name='竹田驛園木造舊站';group.position.set(lot.x,y,lot.z);group.rotation.y=heading+Math.PI/2;group.scale.setScalar(.5);/* V5.96: same miniature scale as the station houses */scene.add(group);
 const paint=Object.fromEntries(Object.entries({stone:'#b6aa8d',siding:'#6b5340',trim:'#ddcfaa',wood:'#493e32',tile:'#626463',glass:'#97a59b',plaster:'#d3c6a3',gravel:'#cabba2',ridge:'#434b4b'}).map(([k,color])=>[k,new T.MeshStandardMaterial({color,roughness:.86,side:T.DoubleSide})]));
 const box=(x,y,z,w,h,d,m)=>{const q=new T.Mesh(new T.BoxGeometry(w,h,d),paint[m]);q.position.set(x,y,z);q.castShadow=true;q.receiveShadow=true;group.add(q);return q;};
 // Low foundation, contrasting sill and horizontal siding, not a platform.
 box(0,.032,.03,2.10,.07,1.36,'gravel');
 box(-.10,.12,-.11,1.68,.18,.81,'stone');
 box(-.10,.39,-.11,1.58,.44,.72,'siding');
 box(-.10,.66,-.11,1.58,.13,.72,'plaster');
 for(let i=0;i<6;i++){
  const y=.225+i*.058;
  for(const x of [-.896,.696])box(x,y,-.11,.021,.012,.72,'wood');
  box(-.10,y,-.477,1.58,.012,.02,'wood');
  box(-.10,y,.254,1.58,.012,.02,'wood');
 }
 for(const x of [-.87,-.37,.235,.68])box(x,.415,.266,.038,.46,.032,'trim');
 for(const x of [-.56,.44]){
  box(x,.43,.276,.205,.213,.019,'wood');box(x,.43,.291,.161,.158,.015,'glass');
  box(x,.43,.301,.011,.161,.013,'trim');box(x,.43,.304,.159,.011,.013,'trim');
 }
 box(-.067,.36,.277,.233,.355,.023,'wood');box(-.067,.37,.292,.151,.309,.013,'siding');
 box(-.067,.17,.365,.33,.064,.154,'stone');
 // Four slopes and short ridge, to read as a hipped roof from both perspectives.
 const l=-1.035,r=.835,b=-.586,f=.366,e=.728,t=.994,rc=.45;
 const p=[[l,e,b],[r,e,b],[r,e,f],[l,e,f],[-.10-rc,t,-.11],[-.10+rc,t,-.11]];
 const faces=[0,1,5,0,5,4,1,2,5,2,3,4,2,4,5,3,0,4];
 const roof=new T.BufferGeometry();roof.setAttribute('position',new T.Float32BufferAttribute(faces.flatMap(i=>p[i]),3));roof.computeVertexNormals();
 const top=new T.Mesh(roof,paint.tile);top.castShadow=true;top.receiveShadow=true;group.add(top);
 box(-.10,1.005,-.11,.92,.04,.056,'ridge');
 for(let i=0;i<4;i++){
  const u=(i+.5)/5;
  for(const side of [-1,1])box(-.10,e+(t-e)*u+.012,-.11+side*.476*(1-u),1.87-.97*u,.021,.021,'ridge');
 }
 // Small stone well just off the station forecourt.
 const ring=new T.Mesh(new T.TorusGeometry(.125,.027,7,15),paint.stone);
 ring.rotation.x=Math.PI/2;ring.position.set(.74,.13,.43);ring.castShadow=true;group.add(ring);
 const well=new T.Mesh(new T.CylinderGeometry(.12,.13,.09,12),paint.wood);well.position.set(.74,.078,.43);group.add(well);
 return group;
}
