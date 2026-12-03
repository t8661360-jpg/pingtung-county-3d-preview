import * as T from 'three';
import {makeTaiwuWind} from './taiwu-trail-audio.js';
import {TAIWU_TRAIL_SOURCE,TAIWU_WALK_END,sampleTaiwuWalk,advanceTaiwuWalk,taiwuStopAt,clearTaiwuTrail} from './taiwu-walk-model.js';
const wave=(n)=>{const v=Math.sin(n*12.9898+4.96)*43758.5453;return v-Math.floor(v)};
const height=(x,z)=>{
 const s=sampleTaiwuWalk(-z),off=Math.abs(x-s.x);
 return s.y-.04+Math.max(0,off-1.1)*(x<0?.22:-.19)+.18*Math.sin(x*1.2-z*.4)*Math.min(1,Math.max(0,off-1.2));
};
export function mountTaiwuWalk(onReturn,{buildWalker,wheelchair=false}={}){
 const dlg=document.createElement('dialog');dlg.className='taiwu-walk';dlg.setAttribute('aria-labelledby','taiwu-title');
 dlg.innerHTML='<header><div><small>泰武 · 3D 遊戲縮景</small><h2 id="taiwu-title">北大武山步道</h2></div><button type="button" data-taiwu-exit>返回縣圖</button></header><div class="taiwu-stage"></div><div class="taiwu-actions"><button type="button" data-taiwu-step="-1">← 往登山口</button><button type="button" data-taiwu-step="1">往展望點 →</button><button type="button" data-taiwu-audio aria-pressed="false">開啟山風音效</button></div><p data-taiwu-status role="status"></p><p>可用方向鍵或按鈕沿步道前進。不用車輛。這是遊戲縮景，不代表實際距離、路面、開放情形或無障礙條件。</p>';
 const link=document.createElement('a');link.href=TAIWU_TRAIL_SOURCE;link.target='_blank';link.rel='noopener noreferrer';link.textContent='林業保育署｜北大武山步道';dlg.append(link);document.body.append(dlg);
 const stage=dlg.querySelector('.taiwu-stage'),status=dlg.querySelector('[data-taiwu-status]'),go=dlg.querySelector('[data-taiwu-step="1"]'),back=dlg.querySelector('[data-taiwu-step="-1"]');
 const wind=makeTaiwuWind(),sound=dlg.querySelector('[data-taiwu-audio]');
 let visibleAudioBusy=false;
 sound.onclick=async()=>{
  if(visibleAudioBusy)return;
  if(wind.enabled){wind.stop();sound.setAttribute('aria-pressed','false');sound.textContent='開啟山風音效';return;}
  visibleAudioBusy=true;const ok=await wind.start();visibleAudioBusy=false;
  if(!dlg.isConnected)return;
  sound.setAttribute('aria-pressed',String(ok));sound.textContent=ok?'關閉山風音效':'音效未開啟，點此重試';
 };
 const sc=new T.Scene();sc.background=new T.Color('#bacec4');sc.fog=new T.FogExp2('#c3d6ca',.039);
 let r,frame,ro;const keys=new Set(),motion=matchMedia('(prefers-reduced-motion: reduce)');
 const kd=e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();keys.add(e.key);}};
 const ku=e=>keys.delete(e.key);const clear=()=>keys.clear();
 function dispose(){
  wind.dispose();cancelAnimationFrame(frame);ro?.disconnect();removeEventListener('blur',clear);dlg.removeEventListener('keydown',kd);dlg.removeEventListener('keyup',ku);
  const all=new Set();sc.traverse(o=>{if(o.geometry)all.add(o.geometry);for(const m of [].concat(o.material||[])){if(m.map)all.add(m.map);all.add(m);}});all.forEach(x=>x.dispose());r?.dispose();r?.forceContextLoss();dlg.remove();
 }
 dlg.addEventListener('close',()=>{dispose();onReturn();},{once:true});
 dlg.querySelector('[data-taiwu-exit]').onclick=()=>dlg.close();
 try{
  r=new T.WebGLRenderer({antialias:true,powerPreference:'low-power'});r.setPixelRatio(Math.min(devicePixelRatio||1,1.30));
  r.outputColorSpace=T.SRGBColorSpace;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.04;
  r.domElement.setAttribute('aria-label','立體森林步道與展望點');stage.append(r.domElement);
  const cam=new T.PerspectiveCamera(44,1,.1,100);
  sc.add(new T.HemisphereLight('#fff3d7','#5e786b',2.2));const sun=new T.DirectionalLight('#ffe9bd',2.5);sun.position.set(4,15,9);sc.add(sun);
  const terrain=new T.PlaneGeometry(36,50,84,104);terrain.rotateX(-Math.PI/2);terrain.translate(0,0,-15);
  const points=terrain.getAttribute('position'),tones=new Float32Array(points.count*3),c=new T.Color(),dark=new T.Color('#496657'),pale=new T.Color('#96a981');
  for(let i=0;i<points.count;i++){const x=points.getX(i),z=points.getZ(i);points.setY(i,height(x,z));c.copy(dark).lerp(pale,.32+.22*Math.sin(x*.23-z*.31)+.15*Math.sin(x*1.1+z*.7)).toArray(tones,3*i);}
  terrain.setAttribute('color',new T.BufferAttribute(tones,3));terrain.computeVertexNormals();sc.add(new T.Mesh(terrain,new T.MeshStandardMaterial({vertexColors:true,roughness:.95})));
  // Color the existing path surface, not the collision model. Edges fade into the forest floor.
  const p=[],rgb=[],idx=[],lanes=[-.77,-.56,-.21,.21,.56,.77];
  const worn=new T.Color('#c0a487'),amber=new T.Color('#b29c79'),forest=new T.Color('#708264'),trackColor=new T.Color();
  for(let i=0;i<=124;i++){
   const at=TAIWU_WALK_END*i/124,s=sampleTaiwuWalk(at),prev=sampleTaiwuWalk(at-.1),next=sampleTaiwuWalk(at+.1),
     dx=next.x-prev.x,dz=next.z-prev.z,d=Math.hypot(dx,dz)||1,variation=.08+.10*wave(i*.34);
   for(let j=0;j<lanes.length;j++){
    const side=lanes[j],edge=Math.abs(side)/.77;
    p.push(s.x+side*dz/d,s.y+.048,s.z-side*dx/d);
    trackColor.copy(worn).lerp(amber,variation+.14*Math.abs(Math.sin(i*.33+j*.71))).lerp(forest,.68*edge**3).toArray(rgb,j*3+i*lanes.length*3);
    if(i&&j){const k=i*lanes.length+j,o=k-lanes.length;idx.push(o-1,o,k-1,k-1,o,k);}
   }
  }
  const trail=new T.BufferGeometry();
  trail.setAttribute('position',new T.Float32BufferAttribute(p,3));trail.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  trail.setIndex(idx);trail.computeVertexNormals();
  const mesh=new T.Mesh(trail,new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide}));
  sc.add(mesh);dlg.dataset.taiwuTrailMaterial='color-graded-forest-edge';
  // Stylized foothill silhouettes, beyond the playable plateau; not a topographic claim.
  for(const [j,palette] of ['#587f72','#759990','#9bb6b4'].entries()){
   const verts=[],ix=[],z=-41-j*10;
   for(let i=0;i<=40;i++){
    const x=-31+i*1.55,ridge=2.2+j*.30+2.4*Math.sin(i*.30+j*.81)**2+1.85*Math.sin(i*.105+.8*j)**2,
      face=z+Math.sin(i*.22+j)*2.8;
    verts.push(x,-5,face+3.2,x,ridge,face,x,-4,face-6);
    if(i){const k=i*3;ix.push(k-3,k,k-2,k,k+1,k-2,k-2,k+1,k-1,k+1,k+2,k-1);}
   }
   const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(ix);geo.computeVertexNormals();
   sc.add(new T.Mesh(geo,new T.MeshStandardMaterial({color:palette,roughness:.99,side:T.DoubleSide})));
  }
  // A low valley mist layer, not clouds attached to the camera.
  const fogSize=48,pixels=new Uint8Array(4*fogSize*fogSize);
  for(let j=0;j<fogSize;j++)for(let i=0;i<fogSize;i++){
   const x=2*i/(fogSize-1)-1,y=2*j/(fogSize-1)-1,k=4*(j*fogSize+i),soft=Math.max(0,1-x*x-y*y);
   pixels[k]=238;pixels[k+1]=248;pixels[k+2]=241;pixels[k+3]=Math.round(152*soft**2*(.72+.28*Math.cos(x*5+y*2)**2));
  }
  const cloudTexture=new T.DataTexture(pixels,fogSize,fogSize);cloudTexture.needsUpdate=true;cloudTexture.colorSpace=T.SRGBColorSpace;cloudTexture.magFilter=T.LinearFilter;
  const valleyFog=[[-12,1.6,-39],[3,2.1,-45],[11,1.9,-50],[-5,2.6,-55]].map(([x,y,z],i)=>{
   const sprite=new T.Sprite(new T.SpriteMaterial({map:cloudTexture,transparent:true,opacity:.52+i*.055,depthWrite:false}));
   sprite.position.set(x,y,z);sprite.scale.set(12+i*3,1.6+i*.25,1);sc.add(sprite);return {sprite,x};
  });

  const box=(w,h,d,x,y,z,color)=>{const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color,roughness:.91}));m.position.set(x,y,z);sc.add(m);return m;};
  const end=sampleTaiwuWalk(TAIWU_WALK_END);
  box(3.6,.145,2.8,end.x,end.y-.05,end.z-.15,'#ae8c5d');
  for(let i=0;i<9;i++)box(3.55,.042,.291,end.x,end.y+.044,end.z-1.36+i*.30,i%3===0?'#b4986c':'#c5ad80');
  for(const side of [-1,1]){box(.11,.76,2.65,end.x+side*1.67,end.y+.4,end.z-.15,'#735845');for(const z of [end.z-1.37,end.z+1.04])box(.17,.98,.17,end.x+side*1.67,end.y+.45,z,'#735845');}
  box(3.4,.10,.12,end.x,end.y+.74,end.z-1.44,'#735845');
  const trunk=new T.InstancedMesh(new T.CylinderGeometry(.068,.115,1,6),new T.MeshStandardMaterial({color:'#665241'}),120);
  const crowns=new T.InstancedMesh(new T.ConeGeometry(1,1,7),new T.MeshStandardMaterial({color:0xffffff}),240);
  const prop=new T.Object3D();let n=0;for(let i=0;i<540&&n<120;i++){const x=wave(i*2)*30-15,z=-wave(i*2+1)*37+2;
   if(!clearTaiwuTrail(x,z,.95)||Math.hypot(x-end.x,z-end.z)<2.8)continue;
   const y=height(x,z),h=1.32+2*wave(i+413),radius=.44+h*.13;
   prop.position.set(x,y+h*.44,z);prop.scale.set(1,h,1);prop.updateMatrix();trunk.setMatrixAt(n,prop.matrix);
   for(let j=0;j<2;j++){prop.position.set(x,y+h*(.68+j*.22),z);prop.scale.set(radius*(1-j*.27),h*.69,radius*(1-j*.27));prop.updateMatrix();crowns.setMatrixAt(n*2+j,prop.matrix);crowns.setColorAt(n*2+j,new T.Color(j?'#759775':'#476f57').multiplyScalar(.8+.3*wave(i)));}
   n++;
  }
  trunk.count=n;crowns.count=n*2;trunk.instanceMatrix.needsUpdate=true;crowns.instanceMatrix.needsUpdate=true;if(crowns.instanceColor)crowns.instanceColor.needsUpdate=true;sc.add(trunk,crowns);
  const player=new T.Group();sc.add(player);buildWalker?.(player);player.rotation.y=Math.PI;
  const cfg={mobility:wheelchair?'accessible-preview':'walking'};let distance=0,last=0,label='';
  const step=d=>{for(let i=0;i<3;i++)distance=advanceTaiwuWalk(distance,d,.25,cfg);};
  go.onclick=()=>step(1);back.onclick=()=>step(-1);
  dlg.addEventListener('keydown',kd);dlg.addEventListener('keyup',ku);addEventListener('blur',clear);
  const resize=()=>{const b=stage.getBoundingClientRect();if(b.width<2||b.height<2)return;r.setSize(b.width,b.height,false);cam.aspect=b.width/b.height;cam.updateProjectionMatrix();};ro=new ResizeObserver(resize);ro.observe(stage);
  dlg.showModal();resize();go.focus();
  function tick(ms){const dt=last?Math.min(.07,(ms-last)/1000):0;last=ms;distance=advanceTaiwuWalk(distance,Number(keys.has('ArrowUp'))-Number(keys.has('ArrowDown')),dt,cfg);
   const s=sampleTaiwuWalk(distance),ahead=sampleTaiwuWalk(distance+3),at=taiwuStopAt(distance);
   player.position.set(s.x,s.y+.05,s.z);player.rotation.y=Math.atan2(ahead.x-s.x,ahead.z-s.z||-.01);
   cam.position.set(s.x+3.7,s.y+3.15,s.z+6.8);cam.lookAt(ahead.x,ahead.y+1.02,ahead.z-1.15);
   if(label!==at.label){label=at.label;status.textContent=at.label+'｜'+at.note;dlg.dataset.taiwuStop=at.label;}
   if(wind.enabled&&Math.floor(ms/300)!==Math.floor((ms-dt*1000)/300))wind.update(distance,keys.size>0);
   dlg.dataset.taiwuDistance=distance.toFixed(2);go.disabled=distance>=TAIWU_WALK_END;back.disabled=distance<=0;
   valleyFog.forEach(({sprite,x},i)=>{sprite.position.x=x+(motion.matches?0:1.25*Math.sin(ms*.00025+i*.82));});
   r.render(sc,cam);frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
 }catch(err){if(dlg.open)dlg.close();else dispose();throw err;}
}
