// Local-only, quiet wind texture. No file, microphone, network, or autoplay.
export function makeTaiwuWind(Context=globalThis.AudioContext||globalThis.webkitAudioContext){
 let ctx=null,source=null,gain=null,pan=null,closed=false,enabled=false,waiting=null,place=0;
 const update=(at,moving)=>{
  place=Math.max(0,Math.min(1,Number(at)/31||0));
  if(!enabled||!ctx||!gain)return;
  const now=ctx.currentTime;
  gain.gain.setTargetAtTime(.035+.027*place+(moving?.003:0),now,.30);
  if(pan)pan.pan.setTargetAtTime(-.17+.34*place,now,.4);
 };
 const stop=()=>{enabled=false;if(gain&&ctx)gain.gain.setTargetAtTime(0,ctx.currentTime,.035);};
 async function start(){
  if(closed||!Context)return false;
  if(enabled)return true;
  if(waiting)return waiting;
  waiting=(async()=>{
   try{
    if(!ctx){
     ctx=new Context();gain=ctx.createGain();gain.gain.value=0;
     const b=ctx.createBuffer(1,ctx.sampleRate*4,ctx.sampleRate),a=b.getChannelData(0);
     let rng=31,state=0;for(let i=0;i<a.length;i++){
      rng=(Math.imul(1664525,rng)+1013904223)>>>0;
      state=.955*state+.045*(rng/2147483648-1);a[i]=state*.64;
     }
     // Ease the seam so repeating the local buffer has no click.
     const seam=Math.min(2048,Math.floor(a.length/4)),first=a[0];
     for(let k=0;k<seam;k++){const i=a.length-seam+k,t=k/(seam-1);a[i]=a[i]*(1-t)+first*t;}
     source=ctx.createBufferSource();source.buffer=b;source.loop=true;
     const filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=640;filter.Q.value=.32;
     source.connect(filter);filter.connect(gain);
     pan=typeof ctx.createStereoPanner==='function'?ctx.createStereoPanner():null;
     if(pan){gain.connect(pan);pan.connect(ctx.destination);}else gain.connect(ctx.destination);
     source.start();
    }
    if(ctx.state!=='running')await ctx.resume();
    if(closed||ctx.state!=='running')return false;
    enabled=true;update(place*31,false);return true;
   }catch{return false;}
  })();
  try{return await waiting;}finally{waiting=null;}
 }
 function dispose(){
  if(closed)return;closed=true;stop();try{source?.stop();source?.disconnect();}catch{}
  const closing=ctx?.close();closing?.catch?.(()=>{});
 }
 return {start,stop,update,dispose,get enabled(){return enabled;}};
}
