// Deterministic miniature railway timetable. Pure module: testable without Three.js.
export function createTrainSchedule(stationProgress,dwellMs=3600,endToEndMs=58000){
 if(!Array.isArray(stationProgress)||stationProgress.length<2)throw Error('At least two rail stops are required');
 for(let i=1;i<stationProgress.length;i++)
  if(!(stationProgress[i]>stationProgress[i-1]))throw Error('Train stations must be strictly ordered');
 const last=stationProgress.length-1,span=stationProgress[last]-stationProgress[0];
 const itinerary=[
  ...Array.from({length:last+1},(_,i)=>i),
  ...Array.from({length:last},(_,i)=>last-i-1)
 ];
 const timetable=[];let elapsed=0;
 for(let i=0;i<itinerary.length;i++){
  const index=itinerary[i];
  const forward=i<last||i===itinerary.length-1;
  timetable.push({start:elapsed,end:elapsed+dwellMs,u:stationProgress[index],stationIndex:index,forward});
  elapsed+=dwellMs;
  if(i<itinerary.length-1){
   const next=itinerary[i+1];
   const duration=Math.abs(stationProgress[next]-stationProgress[index])/span*endToEndMs;
   timetable.push({start:elapsed,end:elapsed+duration,from:stationProgress[index],to:stationProgress[next],stationIndex:-1,forward:next>index});
   elapsed+=duration;
  }
 }
 const durationMs=elapsed;
 const pose=(time)=>{
  const clock=((time%durationMs)+durationMs)%durationMs;
  const step=timetable.find(segment=>clock>=segment.start&&clock<segment.end)||timetable[timetable.length-1];
  const stopped=step.stationIndex>=0;
  const u=stopped?step.u:step.from+(step.to-step.from)*(clock-step.start)/(step.end-step.start);
  const etaSeconds=stationIndex=>{
   if(!Number.isInteger(stationIndex)||stationIndex<0||stationIndex>last)return null;
   if(stopped&&stationIndex===step.stationIndex)return 0;
   let wait=Infinity;
   for(const item of timetable){
    if(item.stationIndex!==stationIndex)continue;
    let delta=item.start-clock;
    if(delta<0)delta+=durationMs;
    wait=Math.min(wait,delta);
   }
   return Math.ceil(wait/1000);
  };
  return {u,forward:step.forward,stopped,stationIndex:stopped?step.stationIndex:-1,etaSeconds};
 };
 return {timetable,durationMs,pose,itinerary};
}

// A clockwise scenic circuit through all listed stations.
// Unlike shuttle services, every station is served once per lap and the last
// leg closes the circuit over a dedicated scenic bridge without reversing.
export function createLoopSchedule(stationProgress,dwellMs=3600,lapTravelMs=105000){
 if(!Array.isArray(stationProgress)||stationProgress.length<2)throw Error('At least two loop stations required');
 if(!stationProgress.every(p=>Number.isFinite(p)&&p>=0&&p<1))throw Error('Loop station arc fractions must be inside [0,1)');
 for(let i=1;i<stationProgress.length;i++)
  if(!(stationProgress[i]>stationProgress[i-1]))throw Error('Loop station progression must follow route');
 if(!(dwellMs>0&&lapTravelMs>0))throw Error('Invalid train timing');
 const timetable=[];
 let elapsed=0;
 for(let index=0;index<stationProgress.length;index++){
  const current=stationProgress[index],nextIndex=(index+1)%stationProgress.length;
  const following=nextIndex===0?stationProgress[0]+1:stationProgress[nextIndex];
  timetable.push({start:elapsed,end:elapsed+dwellMs,stationIndex:index,u:current,forward:true});
  elapsed+=dwellMs;
  const duration=(following-current)*lapTravelMs;
  timetable.push({start:elapsed,end:elapsed+duration,stationIndex:-1,from:current,to:following,forward:true});
  elapsed+=duration;
 }
 const durationMs=elapsed;
 const pose=time=>{
  const clock=((time%durationMs)+durationMs)%durationMs;
  const phase=timetable.find(t=>clock>=t.start&&clock<t.end)||timetable[timetable.length-1];
  const stopped=phase.stationIndex>=0;
  const u=(stopped?phase.u:phase.from+(phase.to-phase.from)*(clock-phase.start)/(phase.end-phase.start))%1;
  const etaSeconds=stationIndex=>{
   if(!Number.isInteger(stationIndex)||stationIndex<0||stationIndex>=stationProgress.length)return null;
   if(stopped&&phase.stationIndex===stationIndex)return 0;
   const arrival=timetable[stationIndex*2].start;
   return Math.ceil(((arrival-clock+durationMs)%durationMs)/1000);
  };
  return {u,forward:true,stopped,stationIndex:stopped?phase.stationIndex:-1,etaSeconds};
 };
 return {timetable,durationMs,pose,itinerary:stationProgress.map((_,i)=>i)};
}
