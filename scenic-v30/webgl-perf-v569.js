// Renderer wall-clock intervals, not clamped simulation delta; no GPU fingerprinting.
export const TIERS=[{"name":"LOW_MOBILE","ratio":0.7,"drawCallTarget":45},{"name":"MEDIUM","ratio":0.85,"drawCallTarget":80},{"name":"HIGH","ratio":1,"drawCallTarget":120}];
export function tierPixelRatio(base,tier){if(!Number.isFinite(base)||base<=0)throw Error('invalid base DPR');return Math.min(base,Math.max(.05,Math.floor(base*tier.ratio*20+1e-8)/20));}
export class FrameGovernor{
 constructor({mobile=false,onChange=()=>{}}={}){this.index=mobile?1:2;this.ceiling=this.index;this.onChange=onChange;this.manual=false;this.reason='initial';this.transitions=0;this.reset();}
 get tier(){return TIERS[this.index];}
 reset(){this.last=null;this.samples=[];this.lowMs=0;this.highMs=0;}
 change(index,reason){if(index===this.index){this.reason=reason;this.reset();return false;}this.index=index;this.reason=reason;this.transitions++;this.reset();this.onChange(this.tier,reason);return true;}
 force(name){const index=TIERS.findIndex(x=>x.name===name);if(index<0)return false;this.manual=true;this.change(index,'qa-manual');return true;}
 auto(){this.manual=false;this.change(Math.min(this.ceiling,this.index),'automatic');}
 recovered(){this.manual=false;this.change(0,'context-restored');}
 observe(now,info,active=true){
  if(!active||!Number.isFinite(now)){this.reset();return null;}if(this.last===null){this.last=now;return null;}
  const dt=now-this.last;this.last=now;if(dt<=0){this.reset();return null;}
  this.samples.push(dt);if(this.samples.length>60)this.samples.shift();
  const frames=this.samples.length,avg=this.samples.reduce((s,x)=>s+x,0)/frames,fps=1000/avg,sorted=[...this.samples].sort((a,b)=>a-b),p95=sorted[Math.ceil(frames*.95)-1];
  const calls=Number(info?.render?.calls),triangles=Number(info?.render?.triangles),textures=Number(info?.memory?.textures),geometries=Number(info?.memory?.geometries);
  if(!this.manual&&frames>=5){this.lowMs=fps<28?this.lowMs+dt:0;this.highMs=fps>54?this.highMs+dt:0;if(this.lowMs>=3500&&this.index>0)this.change(this.index-1,'sustained-low-fps');else if(this.highMs>=10000&&this.index<this.ceiling)this.change(this.index+1,'sustained-recovery');}
  return {mode:'actual-render-frame-wall-clock',fps,frameMs:dt,averageFrameMs:avg,p95FrameMs:p95,samples:frames,tier:this.tier.name,drawCallTarget:this.tier.drawCallTarget,drawCalls:Number.isFinite(calls)?calls:null,triangles:Number.isFinite(triangles)?triangles:null,textures:Number.isFinite(textures)?textures:null,geometries:Number.isFinite(geometries)?geometries:null,overDrawTarget:Number.isFinite(calls)?calls>this.tier.drawCallTarget:null,manual:this.manual,reason:this.reason,transitions:this.transitions,adaptation:'dpr-only; actual geometry retained'};
 }
}
