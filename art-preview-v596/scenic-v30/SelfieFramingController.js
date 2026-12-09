import * as T from 'three';
import {selfieDirection} from './passport-model.js?v=v544';
export class SelfieFramingController{
 constructor({host,pawn,entries,position,heightAt,canEnter,prepare,passport,limbs,defaultAnchor,reduceMotion}){
 Object.assign(this,{host,pawn,entries,position,heightAt,canEnter,prepare,passport,limbs,defaultAnchor,reduceMotion});this.side=1;this.active=false;
 this.button=document.createElement('button');this.button.type='button';this.button.id='btn-hud-selfie-mode';this.button.textContent='自拍合照';passport.row.append(this.button);
 this.panel=document.createElement('div');this.panel.className='pt-selfie-panel';this.panel.id='pt-selfie-viewfinder';this.panel.hidden=true;this.panel.innerHTML='<p role="status" data-label></p><button type="button" data-flip>切換左右</button><button type="button" data-snap>立即拍照</button><button type="button" data-exit>結束自拍</button>';host.append(this.panel);
 this.button.onclick=()=>this.enter(true);this.panel.querySelector('[data-flip]').onclick=()=>{this.side*=-1;this.elapsed=0;this.auto=false;};this.panel.querySelector('[data-snap]').onclick=()=>{if(this.active)this.pending=true;};this.panel.querySelector('[data-exit]').onclick=()=>this.exit();addEventListener('keydown',e=>{if(this.active&&e.key==='Escape')this.exit();});addEventListener('pagehide',()=>this.exit());document.addEventListener('visibilitychange',()=>{if(document.hidden)this.exit();});
 }
 enter(auto){if(!this.canEnter()){this.passport.notice('請在陸地步行模式開始自拍。');return false;}if(this.active)this.exit();this.prepare();const p=this.position();this.start=[...p];this.subject=this.entries.filter(e=>e.placed&&Math.hypot(e.point[0]-p[0],e.point[1]-p[1])<=12).sort((a,b)=>Math.hypot(a.point[0]-p[0],a.point[1]-p[1])-Math.hypot(b.point[0]-p[0],b.point[1]-p[1]))[0]??null;this.arm=this.limbs()?.arms?.[0];this.savedArm=this.arm?.rotation.clone();this.savedYaw=this.pawn.rotation.y;this.elapsed=0;this.auto=auto;this.pending=false;this.active=true;this.panel.hidden=false;this.host.dataset.selfieActive='true';this.panel.querySelector('[data-label]').textContent='自拍取景 · '+(this.subject?.name??'山海風光');return true;}
 exit(){if(!this.active)return;this.active=false;this.pending=false;this.auto=false;this.pawn.rotation.y=this.savedYaw;if(this.arm&&this.savedArm)this.arm.rotation.copy(this.savedArm);this.panel.hidden=true;this.host.dataset.selfieActive='false';}
 pose(dt,moving){if(!this.active)return null;if(moving||!this.canEnter()||Math.hypot(this.start[0]-this.position()[0],this.start[1]-this.position()[1])>.04){this.exit();return null;}this.elapsed+=dt;const p=this.position(),dir=selfieDirection(p,this.subject?.point??this.defaultAnchor,this.side),y=this.pawn.position.y;let candidate=null;
 for(const d of [4.5,5.5,3.5]){const x=p[0]+dir[0]*d,z=p[1]+dir[1]*d,g=this.heightAt(x,z);if(!Number.isFinite(g)||g>y+2.5)continue;const cy=Math.max(y+1.68,g+.95);let clear=true;for(let k=1;k<8;k++){const t=k/8,hh=this.heightAt(x+(p[0]-x)*t,z+(p[1]-z)*t);if(!Number.isFinite(hh)||hh>cy+(y+.8-cy)*t-.12){clear=false;break;}}if(clear){candidate=new T.Vector3(x,cy,z);break;}}
 if(!candidate){this.exit();this.passport.notice('地形遮擋取景，請移動角色後再試。');return null;}
 const yaw=Math.atan2(dir[0],dir[1]);this.pawn.rotation.y+=Math.atan2(Math.sin(yaw-this.pawn.rotation.y),Math.cos(yaw-this.pawn.rotation.y))*Math.min(1,dt*12);if(this.arm&&this.savedArm){this.arm.rotation.z=this.savedArm.z-2.2+(this.reduceMotion()?0:Math.sin(this.elapsed*8)*.32);this.arm.rotation.x=this.savedArm.x-.18;}
 // Aim between the person and nearby model, rather than blindly targeting a far landmark.
 const bg=this.subject?.bounds?.center;const aim=new T.Vector3(p[0]-dir[0]*.5,y+1.1,p[1]-dir[1]*.5);if(Array.isArray(bg)&&bg.length===3)aim.lerp(new T.Vector3(...bg),.18);
 return {camera:candidate,aim};
 }
 afterRender(){if(!this.active||!(this.pending||this.auto&&this.elapsed>=1.05))return;this.pending=false;this.auto=false;try{this.passport.captureLive3DPhoto();}finally{this.exit();}}
}
