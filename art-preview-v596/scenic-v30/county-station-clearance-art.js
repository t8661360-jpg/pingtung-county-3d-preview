import * as T from 'three';
const colors={
 '枋寮':['#b07561','#e0bc91','#5c827e'], '枋山':['#677f59','#b4a083','#73918f'],
 '內獅':['#779781','#cba87c','#7ca29b'], '加祿':['#6a8d83','#d4b38b','#7e9a89'],
 '東海':['#6b7b86','#ceb98e','#6d8a89'], '佳冬':['#ac735c','#d5ae8b','#778c80'],
 '鎮安':['#5c8982','#ccccaa','#76998e'], '南州':['#8c6e5e','#d1ab8b','#799695'], '崁頂':['#6b8c80','#d6c4a6','#8d9d82']
};
export function addClearStation(scene,name,d,base=0,foundation=null){
 const g=new T.Group();g.name=name+'側式月台縮景';g.position.set(d.position[0],base,d.position[1]);g.rotation.y=d.heading;scene.add(g);
 const [ink,light,roof]=colors[name]??['#648782','#cdbda0','#80a1a1'];
 const mat=Object.fromEntries(Object.entries({ink,light,roof,sill:'#4d625a',border:'#f1d28a',window:'#9fd0c5'}).map(([n,color])=>[n,new T.MeshStandardMaterial({color,roughness:.83})]));
 const box=(x,y,z,w,h,l,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,l),mat[c]);m.position.set(x,y,z);g.add(m);m.castShadow=true;m.receiveShadow=true;return m;};
 // V5.96: the footing ring was sized for the old long platform and showed as a
 // loose frame around the shorter one; the platform box itself sits on the ground.
 if(false&&foundation?.length>2){
  const verts=[];
  for(let i=0;i<foundation.length;i++){
   const p=foundation[i],q=foundation[(i+1)%foundation.length],a=[p[0],.022,p[2]],b=[q[0],.022,q[2]];
   verts.push(...p,...q,...a,...q,...b,...a);
  }
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.computeVertexNormals();
  const footing=new T.Mesh(geo,new T.MeshStandardMaterial({color:'#988c68',roughness:.99,side:T.DoubleSide}));
  footing.name='內獅月台隨地形接地基座';footing.receiveShadow=true;g.add(footing);
 }
 // V5.96: side platforms drawn at the common station size (東海 source width .8).
 const w=Math.min(d.width,.3),len=Math.min(d.length,1.25),track=d.side;
 // V5.96 hourly: the platform read as a thick box (.19 tall) with a kiosk hung
 // in mid-air on a post. Now a low slab (.075) with a slim canopy; the kiosk
 // stands on the platform deck.
 const P=.075;
 box(0,P/2-.01,0,w,P+.02,len,'ink');box(0,P+.006,0,w*.96,.016,len*.965,'light');
 box(track*(w*.38),P+.017,0,.030,.008,len*.92,'border');
 const support=-track*w*.30;
 for(const tz of [-len*.34,0,len*.34])box(support,P+.15,tz,.032,.29,.032,'sill');
 const cap=box(0,P+.305,0,w*.93,.026,len*.86,'roof');cap.rotation.z=.06*track;
 box(support,P+.08,len*.31,.07,.13,.2,'ink');
 // Varied local palette is game art, not a claim of an exact current façade.
 if(name==='枋寮'||name==='佳冬'||name==='南州'){
  box(-track*.12,.31,-len*.35,.23,.28,len*.27,'ink');
  box(-track*.11,.37,-len*.32,.235,.083,len*.11,'window');
 }
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#2d5c55';ctx.fillRect(0,0,256,72);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff1d0';ctx.font='700 43px sans-serif';ctx.fillText(name+'站',128,36);
 const tag=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(canvas),depthWrite:false}));
 tag.position.set(-track*w*.4,.6,0);tag.scale.set(.78,.22,1);g.add(tag);
 // V5.96 manual: same close-view shrink as addStationTag (board over the roof).
 const at=new T.Vector3();
 tag.onBeforeRender=(r,s,camera)=>{tag.getWorldPosition(at);const k=Math.max(.3,Math.min(1,(camera.position.distanceTo(at)-1)/10));if(Math.abs(tag.scale.x-.78*k)<.002)return;tag.scale.set(.78*k,.22*k,1);tag.position.y=.42+.18*k;tag.updateMatrixWorld(true);};
 return g;
}

// Name board on a slim post for stations drawn only as map-scale source
// outlines, which are otherwise too small to find on the county map.
export function addStationTag(scene,name,[x,z],base=0,heading=null,side=1){
 const g=new T.Group();g.name=name+'站名牌（位置示意）';g.position.set(x,base,z);scene.add(g);
 // Standard small-station kit (platform, shelter, station house) so every
 // station on the line reads at one consistent size. Art only.
 let mount=g;
 if(Number.isFinite(heading)){
  const kit=new T.Group();kit.rotation.y=heading;g.add(kit);mount=kit;
  // Centre of platform + house, for close-view framing (world x,z).
  g.userData.focus=[x+Math.cos(heading)*side*.3+Math.sin(heading)*.1,z-Math.sin(heading)*side*.3+Math.cos(heading)*.1];
  const mat=c=>new T.MeshStandardMaterial({color:c,roughness:.85});
  const box=(x,y,z,w,h,d,c)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);m.castShadow=true;m.receiveShadow=true;kit.add(m);return m;};
  const o=side*.2;
  box(o,.03,0,.16,.06,1.15,'#d8ccb0');box(o-side*.05,.062,0,.012,.004,1.1,'#f1d28a');
  box(o+side*.03,.17,0,.13,.012,.62,'#6f9a95');for(const zz of [-.26,.26])box(o+side*.06,.1,zz,.014,.14,.014,'#4d625a');
  box(o+side*.22,.1,.18,.22,.2,.3,'#ead9b8');const roof=box(o+side*.22,.225,.18,.26,.05,.34,'#b5644b');roof.rotation.z=side*.08;
  box(o+side*.111,.08,.18,.004,.07,.12,'#9fd0c5');
  // V5.96 manual: close views showed a blank box; add a door, side windows,
  // a roof ridge and a plinth so the house reads at phone close-up distance.
  box(o+side*.109,.06,.06,.005,.11,.05,'#5a4636');
  for(const zz of [.08,.28])box(o+side*.331,.11,zz,.005,.05,.06,'#9fd0c5');
  box(o+side*.22,.008,.18,.235,.016,.315,'#b9ad92');
  box(o+side*.22,.252,.18,.03,.012,.35,'#8e4a38');
 }
 // V5.96 manual: the post stood on the track centre line and the board was
 // larger than the station in close views. The post now stands at the end of
 // the station house (platform side away from the track) and the board shrinks
 // when the camera comes close, keeping its map-scale size further out.
 const holder=new T.Group();mount.add(holder);
 if(mount!==g)holder.position.set(side*.42,0,.43);
 const at=new T.Vector3(),POST=.32;
 const post=new T.Mesh(new T.CylinderGeometry(.009,.013,POST,6),new T.MeshStandardMaterial({color:'#4d625a',roughness:.8}));post.position.y=POST/2;post.castShadow=true;holder.add(post);
 const canvas=document.createElement('canvas');canvas.width=256;canvas.height=72;
 const ctx=canvas.getContext('2d');ctx.fillStyle='#2d5c55';ctx.fillRect(0,0,256,72);ctx.strokeStyle='#f1d28a';ctx.lineWidth=6;ctx.strokeRect(3,3,250,66);ctx.textAlign='center';ctx.textBaseline='middle';
 ctx.fillStyle='#fff1d0';ctx.font='700 43px sans-serif';ctx.fillText(name+'站',128,37);
 const texture=new T.CanvasTexture(canvas);texture.colorSpace=T.SRGBColorSpace;
 const tag=new T.Sprite(new T.SpriteMaterial({map:texture,depthWrite:false}));tag.position.y=POST+.11;tag.scale.set(.78,.22,1);holder.add(tag);
 tag.onBeforeRender=(r,s,camera)=>{tag.getWorldPosition(at);const k=Math.max(.3,Math.min(1,(camera.position.distanceTo(at)-1)/10));if(Math.abs(tag.scale.x-.78*k)<.002)return;tag.scale.set(.78*k,.22*k,1);tag.position.y=POST+.11*k;tag.updateMatrixWorld(true);};
 return g;
}
