import * as T from 'three';
import {pinStyle,pinBase,declutterLabels} from './audit-pin-model.js?v=v540';
// Outdoor display-only sprites. Reuse existing map gestures and CPU terrain.
// Create AFTER the legacy coastal shader patch: these coordinates are already
// in display space, and sprites must never be processed as terrain materials.
const STEM=1.35, W=196,H=40;
function badge(pin,style){
 const c=document.createElement('canvas');c.width=588;c.height=120;const ctx=c.getContext('2d');
 if(!ctx)throw Error('QA canvas unavailable');
 const w=c.width,h=c.height;
 ctx.fillStyle=style.active?'#124863':'#182f31';ctx.strokeStyle=style.color;ctx.lineWidth=6;
 ctx.beginPath();ctx.moveTo(22,5);ctx.lineTo(w-22,5);ctx.quadraticCurveTo(w-5,5,w-5,22);ctx.lineTo(w-5,h-31);ctx.quadraticCurveTo(w-5,h-14,w-22,h-14);ctx.lineTo(w/2+14,h-14);ctx.lineTo(w/2,h-2);ctx.lineTo(w/2-14,h-14);ctx.lineTo(22,h-14);ctx.quadraticCurveTo(5,h-14,5,h-31);ctx.lineTo(5,22);ctx.quadraticCurveTo(5,5,22,5);ctx.closePath();ctx.fill();ctx.stroke();
 ctx.fillStyle=style.color;ctx.beginPath();ctx.arc(29,29,10,0,Math.PI*2);ctx.fill();
 ctx.font='bold 29px system-ui,sans-serif';ctx.textBaseline='middle';ctx.fillText(pin.id+'  '+({pending:'未驗收',pass:'通過',fail:'未通過',blocked:'待圖資'})[style.status],48,31,520);
 ctx.font='600 29px system-ui,sans-serif';ctx.fillStyle='#f7efd9';let title=pin.title;
 while(ctx.measureText(title).width>536&&title.length>2)title=title.slice(0,-1);
 ctx.fillText(title===pin.title?title:title+'…',19,76,550);
 const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;tex.minFilter=T.LinearFilter;tex.magFilter=T.LinearFilter;tex.generateMipmaps=false;return tex;
}
export class AuditPins3DManager{
 constructor({scene,camera,canvas,pins,project,groundY,isWater,waterY,displayHeight,select,onLayout=()=>{}}){
  this.scene=scene;this.camera=camera;this.canvas=canvas;this.select=select;this.onLayout=onLayout;
  this.project=project;this.surface={groundY,isWater,waterY,displayHeight};
  this.group=new T.Group();this.group.name='V540 QA review pins (display only)';this.group.visible=false;scene.add(this.group);
  this.entries=new Map();this.ray=new T.Raycaster();this.ndc=new T.Vector2();this.stemGeo=new T.CylinderGeometry(.065,.045,STEM,8);this.stemGeo.translate(0,STEM/2,0);
  this.ringGeo=new T.RingGeometry(.22,.47,24);this.ringGeo.rotateX(-Math.PI/2);
  for(const pin of pins){
   const point=project(pin),base=pinBase(point,this.surface);if(!base)continue;
   const g=new T.Group();g.position.set(base.x,base.y,base.z);
   const style=pinStyle(pin),mat=()=>new T.MeshBasicMaterial({color:style.color,transparent:true,depthWrite:false});
   const stem=new T.Mesh(this.stemGeo,mat()),ring=new T.Mesh(this.ringGeo,mat());ring.material.side=T.DoubleSide;ring.position.y=.025;
   const sprite=new T.Sprite(new T.SpriteMaterial({map:badge(pin,style),transparent:true,depthTest:false,depthWrite:false,sizeAttenuation:false,toneMapped:false}));
   sprite.center.set(.5,0);sprite.position.y=STEM;sprite.renderOrder=110;g.add(stem,ring,sprite);this.group.add(g);
   this.entries.set(pin.id,{pin,point,base,g,stem,ring,sprite,style,rect:null});
  }
  // Three calls Scene.onBeforeRender before traversal. No second renderer or
  // animation loop; screen-size labels and overlap rejection share pick state.
  this.before=scene.onBeforeRender;const self=this;
  this.hook=function(renderer,sceneArg,cam,...rest){self.before?.call(this,renderer,sceneArg,cam,...rest);if(cam===camera&&self.group.visible)self.layout();};
  scene.onBeforeRender=this.hook;
 }
 refreshHeights(){for(const e of this.entries.values()){const b=pinBase(e.point,this.surface);if(b){e.base=b;e.g.position.set(b.x,b.y,b.z);}}}
 setVisible(v){this.group.visible=Boolean(v);if(!v){for(const e of this.entries.values()){e.rect=null;e.sprite.visible=false;}this.onLayout([],this.entries);}}
 syncState(state){for(const e of this.entries.values()){
  const s=pinStyle(e.pin,state);if(e.style.status!==s.status||e.style.active!==s.active){const old=e.sprite.material.map;e.sprite.material.map=badge(e.pin,s);old.dispose();e.sprite.material.needsUpdate=true;}
  e.style=s;e.stem.material.color.set(s.color);e.ring.material.color.set(s.color);e.stem.material.opacity=s.dimmed?.15:.86;e.ring.material.opacity=s.dimmed?.15:.78;e.sprite.renderOrder=s.active?120:110;
 }}
 layout(){
  const box=this.canvas.getBoundingClientRect(),w=box.width,h=box.height;if(!w||!h)return;
  const k=2*Math.tan(T.MathUtils.degToRad(this.camera.fov/2))/h;
  const candidates=[];this.group.updateMatrixWorld(true);
  for(const e of this.entries.values()){
   const anchor=new T.Vector3();e.sprite.getWorldPosition(anchor);anchor.project(this.camera);
   const mult=e.style.active?1.16:1,ww=Math.min(W,w*.48)*mult,hh=H*mult;
   e.sprite.scale.set(ww*k,hh*k,1);e.rect=null;
   const x=(anchor.x+1)*w/2,y=(1-anchor.y)*h/2;
   candidates.push({id:e.pin.id,left:x-ww/2,right:x+ww/2,top:y-hh,bottom:y,depth:anchor.z,active:e.style.active,dimmed:e.style.dimmed});
  }
  const ids=declutterLabels(candidates,w,h),visible=new Set(ids);
  for(const c of candidates){const e=this.entries.get(c.id);e.sprite.visible=visible.has(c.id);e.rect=e.sprite.visible?c:null;}
  this.group.updateMatrixWorld(true);
  this.onLayout(ids,this.entries);
 }
 pick(clientX,clientY,allow=true){
  if(!this.group.visible)return false;
  const b=this.canvas.getBoundingClientRect();if(!b.width||!b.height)return false;
  const x=clientX-b.left,y=clientY-b.top;
  const e=[...this.entries.values()].filter(e=>e.rect&&!e.style.dimmed&&x>=e.rect.left&&x<=e.rect.right&&y>=e.rect.top&&y<=e.rect.bottom).sort((a,b)=>Number(b.style.active)-Number(a.style.active)||a.rect.depth-b.rect.depth)[0];
  if(!e)return false;
  this.ndc.set(x/b.width*2-1,1-y/b.height*2);this.ray.setFromCamera(this.ndc,this.camera);
  // Raycast only visible, non-filtered label. No invisible marker can eat a walk tap.
  if(!this.ray.intersectObject(e.sprite,false).length)return false;
  if(allow)this.select(e.pin);return true;
 }
 dispose(){if(this.scene.onBeforeRender===this.hook)this.scene.onBeforeRender=this.before;this.scene.remove(this.group);for(const e of this.entries.values()){e.sprite.material.map.dispose();e.sprite.material.dispose();e.stem.material.dispose();e.ring.material.dispose();}this.stemGeo.dispose();this.ringGeo.dispose();this.entries.clear();}
}
