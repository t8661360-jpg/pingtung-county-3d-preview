import {AUDIO_SETTINGS_KEY,AUDIO_VOLUME_KEY,normalizeVolume,environmentWeights,noiseLoop,masterTarget} from './ambient-audio-model.js?v=v562';
const PHRASES=[[[2550,3350,.11,.06],[3100,2700,.12,.07],[2900,3650,.15,0]],[[2200,3150,.13,.08],[2450,3550,.16,0]],[[3400,2950,.09,.05],[3250,2800,.09,.05],[2950,3450,.11,.06],[3300,2500,.17,0]],[[2750,3400,.09,.14],[2800,3480,.10,0]]];
export class PingtungAmbientAudio{
 constructor({camera,groundAt,waterAt,oceanAt=waterAt,coverAt,waterLevel=-.73,masterVolume=.52,defaultEnabled=true,onStatus=()=>{},Context=globalThis.AudioContext||globalThis.webkitAudioContext,storage,doc=globalThis.document,win=globalThis.window}){
  if(storage===undefined){try{storage=globalThis.localStorage;}catch{storage=null;}}
  Object.assign(this,{camera,groundAt,waterAt,oceanAt,coverAt,waterLevel,Context,storage,doc,win,onStatus});
  this.enabled=defaultEnabled;this.volume=normalizeVolume(masterVolume);this.ctx=null;this.nodes=[];this.sources=[];this.voices=new Set();this.weights={ocean:0,wind:0,bird:0};this.acc=.25;this.birdTimer=2.4;this.ducked=false;this.scenePaused=false;this.disposed=false;this.status='';
  try{const saved=storage?.getItem(AUDIO_SETTINGS_KEY);if(saved==='true'||saved==='false')this.enabled=saved==='true';this.volume=normalizeVolume(storage?.getItem(AUDIO_VOLUME_KEY),this.volume);}catch{}
  this.gesture=e=>{if(e.isTrusted===false||e.repeat||e.target?.id==='chk-layer-ambient-audio'||e.target?.id==='ambient-volume')return;if(this.enabled&&!this.scenePaused)void this.unlock();};
  this.visibility=()=>{this.applyMaster();if(this.doc?.hidden){this.suspendQuietly();}else if(this.enabled&&!this.scenePaused&&this.ctx)void this.unlock();this.report();};
  this.pagehide=e=>{if(e.persisted){this.setScenePaused(true);this.suspendQuietly();}else this.dispose();};
  this.pageshow=e=>{if(e.persisted){this.setScenePaused(false);if(this.enabled&&this.ctx)void this.unlock();}};
  win?.addEventListener('pointerup',this.gesture,{passive:true});win?.addEventListener('keydown',this.gesture,{passive:true});win?.addEventListener('pagehide',this.pagehide);win?.addEventListener('pageshow',this.pageshow);doc?.addEventListener('visibilitychange',this.visibility);
  this.report();
 }
 save(key,value){try{this.storage?.setItem(key,String(value));}catch{}}
 report(){
  const next=!this.Context?'unsupported':!this.enabled?'muted':this.failed?'error':this.doc?.hidden||this.scenePaused?'paused':this.ctx?.state==='running'?'playing':'waiting';
  if(this.status!==next){this.status=next;this.onStatus(next);}
 }
 node(n){this.nodes.push(n);return n;}
 source(n){this.sources.push(n);return this.node(n);}
 gain(value){const g=this.node(this.ctx.createGain());g.gain.value=value;return g;}
 mod(freq,param,depth){const o=this.source(this.ctx.createOscillator()),g=this.gain(depth);o.frequency.value=freq;o.connect(g);g.connect(param);o.start();}
 layer({warmth,type,freq,q,swell,lfo,amp,second,secondDepth,level}){
  const ctx=this.ctx,source=this.source(ctx.createBufferSource()),data=noiseLoop(ctx.sampleRate,6,warmth),b=ctx.createBuffer(1,data.length,ctx.sampleRate);b.getChannelData(0).set(data);
  source.buffer=b;source.loop=true;
  const filter=this.node(ctx.createBiquadFilter());filter.type=type;filter.frequency.value=freq;filter.Q.value=q;
  const pulse=this.gain(swell),output=this.gain(0),trim=this.gain(level);
  source.connect(filter);filter.connect(pulse);pulse.connect(output);output.connect(trim);trim.connect(this.master);
  this.mod(lfo,filter.frequency,type==='lowpass'?105:125);this.mod(lfo,pulse.gain,amp);this.mod(second,filter.frequency,secondDepth);source.start();return output;
 }
 init(){
  if(this.ctx||!this.Context||this.disposed)return;
  const ctx=new this.Context();this.ctx=ctx;
  this.master=this.gain(0);const compressor=this.node(ctx.createDynamicsCompressor());compressor.threshold.value=-20;compressor.knee.value=18;compressor.ratio.value=4;compressor.attack.value=.02;compressor.release.value=.25;this.master.connect(compressor);compressor.connect(ctx.destination);
  // Positive cutoff at every phase: ocean 390 +/- 105 +/- 45 = 240..540 Hz.
  this.ocean=this.layer({warmth:.28,type:'lowpass',freq:390,q:.75,swell:.47,lfo:.115,amp:.25,second:.19,secondDepth:45,level:.62});
  this.wind=this.layer({warmth:.62,type:'bandpass',freq:420,q:1.6,swell:.48,lfo:.073,amp:.22,second:.131,secondDepth:75,level:.68});
  this.birds=this.gain(0);this.birds.connect(this.master);
  ctx.onstatechange=()=>{if(this.disposed)return;this.applyMaster();this.report();};
  this.applyMaster();
 }
 applyMaster(){if(!this.ctx||!this.master||this.ctx.state==='closed')return;const now=this.ctx.currentTime,target=masterTarget(this.enabled,this.scenePaused||Boolean(this.doc?.hidden),this.ducked,this.volume);const g=this.master.gain;g.cancelScheduledValues(now);g.setTargetAtTime(target,now,.18);}
 suspendQuietly(){if(this.ctx?.state==='running'){try{this.ctx.suspend().catch(()=>{});}catch{}}}
 async unlock(){
  if(this.disposed||!this.enabled||this.scenePaused||this.doc?.hidden||!this.Context||this.failed)return false;
  if(this.pending)return this.pending;
  try{this.init();if(!this.ctx)return false;const ctx=this.ctx;if(ctx.state==='running'){this.applyMaster();this.report();return true;}
   const resume=ctx.resume();this.pending=Promise.resolve(resume).then(()=>{if(this.disposed)return false;this.applyMaster();this.report();if(this.doc?.hidden||this.scenePaused)this.suspendQuietly();return ctx.state==='running';}).catch(()=>{this.report();return false;}).finally(()=>{this.pending=null;});return this.pending;
  }catch{this.failed=true;this.cleanupGraph();this.report();return false;}
 }
 setEnabled(value,{gesture=false}={}){const next=Boolean(value);if(this.enabled!==next){this.enabled=next;this.save(AUDIO_SETTINGS_KEY,next);this.applyMaster();}if(next&&gesture)void this.unlock();this.report();}
 setVolume(value){const next=normalizeVolume(value,this.volume);if(next===this.volume)return;this.volume=next;this.save(AUDIO_VOLUME_KEY,next);this.applyMaster();}
 setDucking(value){const next=Boolean(value);if(next===this.ducked)return;this.ducked=next;this.applyMaster();}
 setScenePaused(value){const next=Boolean(value);if(next===this.scenePaused)return;this.scenePaused=next;this.applyMaster();this.report();if(!next&&this.enabled&&this.ctx?.state==='suspended')void this.unlock();}
 birdPhrase(){
  if(!this.ctx||this.ctx.state!=='running'||!this.birds||!this.enabled||this.ducked||this.weights.bird<.12)return;
  const ctx=this.ctx,pattern=PHRASES[Math.floor(Math.random()*PHRASES.length)],pitch=.92+Math.random()*.18,peak=.07+Math.random()*.045;
  let output=this.birds,panner=null;if(typeof ctx.createStereoPanner==='function'){panner=ctx.createStereoPanner();panner.pan.value=(Math.random()*2-1)*.72;panner.connect(output);output=panner;}
  let cursor=ctx.currentTime+.025,remaining=pattern.length;
  for(const [f0,f1,dur,gap] of pattern){const osc=ctx.createOscillator(),env=ctx.createGain(),voice={osc,env,panner};this.voices.add(voice);osc.frequency.setValueAtTime(f0*pitch,cursor);osc.frequency.exponentialRampToValueAtTime(f1*pitch,cursor+dur);env.gain.setValueAtTime(.0001,cursor);env.gain.linearRampToValueAtTime(peak,cursor+.015);env.gain.exponentialRampToValueAtTime(.0001,cursor+dur);osc.connect(env);env.connect(output);osc.onended=()=>{this.voices.delete(voice);try{osc.disconnect();env.disconnect();if(--remaining===0)panner?.disconnect();}catch{}};osc.start(cursor);osc.stop(cursor+dur+.01);cursor+=dur+gap;}
 }
 update(delta,{overview=false}={}){
  if(this.disposed||!this.enabled||this.scenePaused||this.doc?.hidden||this.ctx?.state!=='running')return;
  const dt=Math.max(0,Math.min(.1,Number(delta)||0));this.acc+=dt;
  if(this.acc>=.25){this.acc=0;const target=environmentWeights({position:this.camera.position,groundAt:this.groundAt,waterAt:this.waterAt,oceanAt:this.oceanAt,coverAt:this.coverAt,waterLevel:this.waterLevel,overview});const now=this.ctx.currentTime;this.weights=target;this.ocean.gain.setTargetAtTime(target.ocean,now,.4);this.wind.gain.setTargetAtTime(target.wind,now,.45);this.birds.gain.setTargetAtTime(target.bird,now,.25);}
  if(this.weights.bird>.12&&!this.ducked){this.birdTimer-=dt;if(this.birdTimer<=0){this.birdPhrase();this.birdTimer=2.2+Math.random()*4.3;}}
 }
 cleanupGraph(){for(const {osc,env,panner} of this.voices){try{osc.stop();osc.disconnect();env.disconnect();panner?.disconnect();}catch{}}this.voices.clear();for(const s of this.sources)try{s.stop();}catch{}for(const n of this.nodes)try{n.disconnect();}catch{}this.sources=[];this.nodes=[];if(this.ctx){this.ctx.onstatechange=null;try{this.ctx.close().catch(()=>{});}catch{}this.ctx=null;}}
 dispose(){if(this.disposed)return;this.disposed=true;this.win?.removeEventListener('pointerup',this.gesture);this.win?.removeEventListener('keydown',this.gesture);this.win?.removeEventListener('pagehide',this.pagehide);this.win?.removeEventListener('pageshow',this.pageshow);this.doc?.removeEventListener('visibilitychange',this.visibility);this.cleanupGraph();}
}
