/* Original procedural outdoor soundscape. No downloads, samples, recording,
   worker, microphone or analytics. The visitor explicitly enables sound. */
import {ISLANDS,coastRadius} from './islands.js';
import {DAWU_ISLAND} from './dawu-terrain.js';

const TWO_PI=2*Math.PI;
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v));
const ease=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t);};
const forestPoints=[
 [DAWU_ISLAND.cx-.2,DAWU_ISLAND.cz-1.2,12.5,1],
 ...ISLANDS.filter(a=>a.id!=='dawu'&&['yanpu','neipu','chaozhou','hengchun'].includes(a.id)).map(a=>[a.cx,a.cz,a.rx*.73,.38])
];
export function soundField(x,z,zoom=20){
 let shoreDistance=Infinity,shoreVector=[0,0],forest=0,forestVector=[0,0];
 for(const [i,a] of ISLANDS.entries()){
  const dx=x-a.cx,dz=z-a.cz,len=Math.hypot(dx,dz);
  const ux=len>.01?dx/len:1,uz=len>.01?dz/len:0,r=coastRadius(i,ux,uz);
  const dist=Math.abs(len-r);
  if(dist<shoreDistance){shoreDistance=dist;shoreVector=[a.cx+ux*r-x,a.cz+uz*r-z];}
 }
 for(const [cx,cz,r,m] of forestPoints){
  const dx=cx-x,dz=cz-z,d=Math.hypot(dx,dz),strength=m*(1-ease(r*.49,r*1.35,d));
  if(strength>forest){forest=strength;forestVector=[dx,dz];}
 }
 const afar=ease(28,100,zoom);
 // Keep the near-field foliage distinct from the broad ridgeline wind.
 const rustleVector=[DAWU_ISLAND.cx+3.34-x,DAWU_ISLAND.cz+3.44-z];
 const rustle=.30*(1-ease(.55,6.2,Math.hypot(...rustleVector)))*(1-ease(16,38,zoom));
 const strength=(1-ease(.30,12,shoreDistance))*(1-.78*forest);
 return {surf:(.07+strength*.68)*(1-.82*afar),wind:(.045+forest*.83)*(1-.86*afar),shoreVector,forestVector,rustle,rustleVector};
}
export function generateAmbient(rate,kind,lengthSeconds=12){
 const buffer=new Float32Array(Math.floor(rate*lengthSeconds));
 let seed=kind==='surf'?8159:kind==='leaves'?21371:17003,lo=0,mid=0,hi=0;
 const slow=1-Math.exp(-TWO_PI*120/rate),medium=1-Math.exp(-TWO_PI*520/rate),high=1-Math.exp(-TWO_PI*1150/rate);
 for(let i=0;i<buffer.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const n=seed/2147483648-1,p=i/buffer.length;
  lo+=slow*(n-lo);mid+=medium*(n-mid);hi+=high*(n-hi);
  const swell=.22+.52*Math.pow(.5-.5*Math.cos(TWO_PI*(2*p+.075*Math.sin(TWO_PI*p))),2)+.18*Math.pow(.5-.5*Math.cos(TWO_PI*(3*p+.41)),3);
  const gust=.25+.30*(.5+.5*Math.sin(TWO_PI*(p+.16)))+.27*Math.pow(.5-.5*Math.cos(TWO_PI*(3*p+.62)),2);
  // Soft bounded seams prevent clicks while alternating small, uneven pulses.
  const seam=ease(0,.012,p)*(1-ease(.988,1,p));
  const leaf=kind==='leaves';
  const flutter=leaf?.13+.49*Math.pow(.5+.5*Math.sin(TWO_PI*(11*p+.51*Math.sin(TWO_PI*p))),4):0;
  buffer[i]=leaf?clamp((hi-mid)*flutter*2.85*seam,-.48,.48):kind==='surf'?clamp((.68*lo+.55*hi)*swell*3.25*seam,-.78,.78):clamp((lo*.69+(hi-mid)*.60)*gust*2.9*seam,-.73,.73);
 }
 return buffer;
}
function axisPan(vector,basis){
 return clamp((vector[0]*basis[0]+vector[1]*basis[1])/(Math.hypot(...vector)+1.8)*.48,-.48,.48);
}
// Decorative, original two-note chime and short brake brush; not a real station signal.
export function railCueLevel(distance,zoom,inside=false){
 if(inside||!Number.isFinite(distance)||!Number.isFinite(zoom))return 0;
 return .56*(1-ease(2.6,11.0,distance))*(1-ease(11,29,zoom));
}
export function generateRailCue(rate){
 const size=Math.round(rate*.87),data=new Float32Array(size);let seed=43827,air=0,mid=0;
 for(let i=0;i<size;i++){
  const t=i/rate;
  seed=(Math.imul(seed,1664525)+1013904223)>>>0;
  const n=seed/2147483648-1;air+=.029*(n-air);mid+=.17*(n-mid);
  const brush=(mid-air)*.73*Math.exp(-t*7)*ease(0,.038,t);
  const note=(hz,at)=>{const d=t-at;if(d<=0)return 0;return ease(0,.018,d)*Math.exp(-d*8.0)*(.90*Math.sin(TWO_PI*hz*d)+.10*Math.sin(TWO_PI*hz*2.02*d));};
  data[i]=clamp((brush+.27*note(494,.11)+.21*note(659,.29))*(1-ease(.71,.87,t)),-.48,.48);
 }
 return data;
}
const bambooScale=[440,493.883,554.365,659.255,739.989];
export function generateBambooNote(rate,index){
 const hz=bambooScale[index];
 if(!Number.isFinite(hz)||!Number.isFinite(rate)||rate<8000||rate>192000)return new Float32Array();
 const data=new Float32Array(Math.round(rate*.48));
 for(let i=0;i<data.length;i++){
  const t=i/rate,f=TWO_PI*hz*t,attack=ease(0,.006,t),tail=1-ease(.36,.48,t);
  data[i]=attack*tail*(.57*Math.sin(f)*Math.exp(-t*10)+.22*Math.sin(f*2.006)*Math.exp(-t*19)+.20*Math.sin(f*3.91)*Math.exp(-t*38));
 }
 return data;
}
export function mountAmbience(){
 const button=document.createElement('button');button.type='button';button.id='environment-audio';
 button.textContent='🔇 開啟環境音';button.setAttribute('aria-pressed','false');button.title='海岸浪聲、大武山林間風聲和葉聲、列車及館內音板；預設靜音';
 let audio=null,master=null,enabled=false,indoor=false,pending=false,sources=[],filtered=null,lastMix=null,railCue=null,railHits=0,lastRailStation=null,hasTrainState=false,lastRailTime=-Infinity;
 const bambooBuffers=new Map();
 let view={x:ISLANDS[1].cx,z:ISLANDS[1].cz,zoom:21,right:[1,0]};
 function mix(){
  if(!audio||!master)return;
  const now=audio.currentTime,on=enabled&&!document.hidden,profile=soundField(view.x,view.z,view.zoom);
  master.gain.setTargetAtTime(on?.43:0,now,on?.24:.06);
  const levels=indoor?[profile.surf*.08,profile.wind*.09,0]:[profile.surf,profile.wind,profile.rustle];
  for(let i=0;i<sources.length;i++){
   const layer=sources[i],vector=[profile.shoreVector,profile.forestVector,profile.rustleVector][i];
   layer.gain.gain.setTargetAtTime(levels[i],now,.29);
   if(layer.pan)layer.pan.pan.setTargetAtTime(axisPan(vector,view.right),now,.31);
  }
  filtered.frequency.setTargetAtTime(indoor?500:4300,now,.17);
  lastMix={surf:levels[0],wind:levels[1],rustle:levels[2],enabled,indoor,audible:on};
 }
 function setup(){
  if(audio)return;
  const Context=window.AudioContext||window.webkitAudioContext;
  if(!Context)throw Error('Web Audio is unavailable');
  audio=new Context();
  filtered=audio.createBiquadFilter();filtered.type='lowpass';filtered.frequency.value=4300;
  master=audio.createGain();master.gain.value=0;
  filtered.connect(master);master.connect(audio.destination);
  sources=['surf','wind','leaves'].map(kind=>{
   const wave=generateAmbient(audio.sampleRate,kind,kind==='leaves'?7:12),buffer=audio.createBuffer(1,wave.length,audio.sampleRate);
   buffer.getChannelData(0).set(wave);
   const source=audio.createBufferSource();source.buffer=buffer;source.loop=true;
   const tone=audio.createBiquadFilter();tone.type='lowpass';tone.frequency.value=kind==='surf'?1420:kind==='leaves'?2150:850;
   const gain=audio.createGain();gain.gain.value=0;
   const pan=typeof audio.createStereoPanner==='function'?audio.createStereoPanner():null;
   source.connect(tone);tone.connect(gain);
   if(pan){gain.connect(pan);pan.connect(filtered);}else gain.connect(filtered);
   source.start();
   return {source,gain,pan};
  });
 }
 function railwayArrival({detail:d}){
  if(!d||!Number.isFinite(d.time))return;
  const station=d.stopped&&typeof d.stationId==='string'?d.stationId:null;
  const fresh=hasTrainState&&station&&station!==lastRailStation;
  hasTrainState=true;lastRailStation=station;
  if(!fresh||!enabled||document.hidden||!audio||audio.state!=='running'||d.time-lastRailTime<6800)return;
  if(!Number.isFinite(d.x)||!Number.isFinite(d.z))return;
  const dx=d.x-view.x,dz=d.z-view.z,amount=railCueLevel(Math.hypot(dx,dz),view.zoom,indoor);
  if(amount<.012)return;
  if(!railCue){const wave=generateRailCue(audio.sampleRate);railCue=audio.createBuffer(1,wave.length,audio.sampleRate);railCue.getChannelData(0).set(wave);}
  const source=audio.createBufferSource(),gain=audio.createGain();
  source.buffer=railCue;gain.gain.value=amount;source.connect(gain);
  if(typeof audio.createStereoPanner==='function'){
   const p=audio.createStereoPanner();p.pan.value=axisPan([dx,dz],view.right);gain.connect(p);p.connect(master);source.onended=()=>{source.disconnect();gain.disconnect();p.disconnect();};
  }else{gain.connect(master);source.onended=()=>{source.disconnect();gain.disconnect();};}
  lastRailTime=d.time;railHits++;source.start();
 }
 function chime(freq){
  if(!enabled||document.hidden||!audio||audio.state!=='running')return;
  const osc=audio.createOscillator(),level=audio.createGain(),at=audio.currentTime;
  osc.type='sine';osc.frequency.setValueAtTime(freq,at);
  osc.frequency.exponentialRampToValueAtTime(freq*1.19,at+.21);
  level.gain.setValueAtTime(.0001,at);level.gain.exponentialRampToValueAtTime(.21,at+.045);
  level.gain.exponentialRampToValueAtTime(.0001,at+.42);
  osc.connect(level);level.connect(master);osc.start(at);osc.stop(at+.44);
 }
 button.onclick=async()=>{
  if(pending)return;
  if(enabled){enabled=false;mix();}
  else {
   pending=true;
   try{setup();await audio.resume();if(audio.state!=='running')throw Error('Web Audio context not running');enabled=true;mix();}
   catch{enabled=false;button.title='瀏覽器未能開啟音效，請再點一次或檢查裝置靜音。';}
   finally{pending=false;}
  }
  button.textContent=enabled?'🔊 關閉環境音':'🔇 開啟環境音';button.setAttribute('aria-pressed',String(enabled));
 };
 const setView=(x,z,zoom,rightX=1,rightZ=0)=>{
  if(![x,z,zoom,rightX,rightZ].every(Number.isFinite))return;
  if(Math.hypot(x-view.x,z-view.z)<.36&&Math.abs(zoom-view.zoom)<.8&&Math.hypot(rightX-view.right[0],rightZ-view.right[1])<.06)return;
  view={x,z,zoom,right:[rightX,rightZ]};
  if(enabled)mix();
 };
 window.addEventListener('happiness-train-tick',railwayArrival);
 window.addEventListener('happiness-ferry',()=>chime(440));
 window.addEventListener('happiness-interior',()=>{indoor=true;mix();chime(538)});
 window.addEventListener('happiness-indoor-note',({detail:d})=>{
  if(d?.venueId!=='zhutian'||!enabled||document.hidden||!audio||audio.state!=='running'||!indoor)return;
  const index=d.index;
  if(!Number.isInteger(index)||index<0||index>=bambooScale.length)return;
  if(!bambooBuffers.has(index)){
   const wave=generateBambooNote(audio.sampleRate,index),b=audio.createBuffer(1,wave.length,audio.sampleRate);
   b.copyToChannel(wave,0);bambooBuffers.set(index,b);
  }
  const source=audio.createBufferSource(),gain=audio.createGain();
  source.buffer=bambooBuffers.get(index);gain.gain.value=.37;source.connect(gain);gain.connect(master);
  source.onended=()=>{source.disconnect();gain.disconnect()};source.start();
 });
 window.addEventListener('happiness-interior-close',()=>{indoor=false;mix();});
 document.addEventListener('visibilitychange',mix);
 return {button,setView,inspect:()=>({allocated:audio!==null,state:audio?.state??'off',target:lastMix,railHits})};
}
