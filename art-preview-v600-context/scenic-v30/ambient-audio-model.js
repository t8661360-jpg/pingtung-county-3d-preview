// Procedural game ambience, not a recording or identification of local species.
export const clamp=(n,min=0,max=1)=>Math.min(max,Math.max(min,n));
export function smooth(a,b,x){const t=clamp((x-a)/(b-a));return t*t*(3-2*t);}
export const AUDIO_SETTINGS_KEY='pingtung_ambient_audio_enabled_v1';
export const AUDIO_VOLUME_KEY='pingtung_ambient_audio_volume_v1';
export function normalizeVolume(value,fallback=.52){if(value===null||value===undefined||value==='')return fallback;const n=Number(value);return Number.isFinite(n)?clamp(n):fallback;}
// World units are compressed game geometry, not metres of real elevation.
// Coast probes: near shore 6 and wider view 18 units. Only center needs height.
const PROBES=[[0,0,3],[6,0,1],[-6,0,1],[0,6,1],[0,-6,1],[12.73,12.73,.65],[-12.73,12.73,.65],[12.73,-12.73,.65],[-12.73,-12.73,.65]];
const HABITAT={10:1,20:.83,30:.76,40:.49,50:.18,60:.05,70:0,80:0,90:.78,95:.86,100:.15,0:.24};
export function environmentWeights({position,groundAt,waterAt,oceanAt=waterAt,coverAt,waterLevel=-.73,overview=false}){
 const {x,y,z}=position??{};if(![x,y,z].every(Number.isFinite))return {ocean:0,wind:0,bird:0};
 let wet=0,sum=0;for(const [dx,dz,w] of PROBES){const v=Number(oceanAt(x+dx,z+dz));wet+=w*(Number.isFinite(v)?clamp(v):0);sum+=w;}
 const centerWater=clamp(Number(waterAt(x,z))||0),raw=Number(groundAt(x,z)),ground=centerWater>.9?waterLevel:Number.isFinite(raw)?Math.max(waterLevel,raw):waterLevel;
 const altitude=Math.max(0,y-ground),cover=Number(coverAt(x,z)),habitat=HABITAT[cover]??0.16;
 const coast=wet/sum,ocean=clamp(coast*1.25)*(1-smooth(35,230,altitude))*(overview?.06:1)*.90;
 const wind=clamp(.13+Math.max(.70*smooth(1.2,8.0,ground-waterLevel),.72*smooth(40,240,altitude))+.12*coast,0,.92);
 const bird=centerWater>.25||overview?0:habitat*(1-smooth(28,115,altitude))*(1-smooth(.65,.96,coast))*(1-.55*smooth(8,14,ground-waterLevel))*.83;
 return {ocean,wind,bird};
}
// Generate N+F samples; replace first F by a tail-to-head crossfade. The
// final sample N-1 is adjacent to the original sample N at the loop seam.
export function noiseLoop(sampleRate,seconds=6,warmth=.35,random=Math.random){
 const n=Math.max(2,Math.floor(sampleRate*seconds)),fade=Math.max(1,Math.min(n>>2,Math.floor(sampleRate*.15))),a=new Float32Array(n+fade);
 let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0,brown=0;warmth=clamp(warmth);
 for(let i=0;i<a.length;i++){const w=random()*2-1;b0=.99886*b0+w*.0555179;b1=.99332*b1+w*.0750759;b2=.969*b2+w*.153852;b3=.8665*b3+w*.3104856;b4=.55*b4+w*.5329522;b5=-.7616*b5-w*.016898;const pink=(b0+b1+b2+b3+b4+b5+b6+w*.5362)*.065;b6=w*.115926;brown=(brown+.02*w)/1.02;a[i]=clamp(pink*(1-warmth)+brown*1.6*warmth,-.8,.8);}
 for(let i=0;i<fade;i++){const t=i/Math.max(1,fade-1);a[i]=a[n+i]*(1-t)+a[i]*t;}
 return a.slice(0,n);
}
export function masterTarget(enabled,paused,ducked,volume){return !enabled||paused?0:normalizeVolume(volume)*(ducked?.32:1);}
