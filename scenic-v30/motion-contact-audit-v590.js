// Observe actual moving frames, not teleports or elapsed time estimates.
// The model support is not a physical accessibility/safety assessment.
export function createMotionContactAudit(mode){
 const expected=mode==='wheelchair'?4:2;
 const out={mode,frames:0,supported:0,unresolved:0,distance:0,samples:0,worstContactGap:null,maxEnvelopeGap:null,minGap:null,first:null,last:null,firstIssue:null,gaitFrames:0,gaitMissing:0,stanceWorstGap:null,swingMaxGap:null,chairFrames:0,chairMissing:0,chairEvaluated:0,chairMaxEvaluated:0,chairInvalid:0,chairBaseWorstGap:null};
 const isPoint=p=>Array.isArray(p)&&p.length===2&&p.every(Number.isFinite);
 return {
  observe(from,to,contact){
   if(!isPoint(from)||!isPoint(to))return;
   const d=Math.hypot(to[0]-from[0],to[1]-from[1]);if(d<=.002)return;
   out.frames++;out.distance+=d;out.first??=[...from];out.last=[...to];
   const c=contact,groups=c?.contacts;
   const valid=c?.mode===mode&&c.status==='supported'&&c.contactMeshes===expected&&Array.isArray(groups)&&groups.length===expected&&
    groups.every(g=>Number.isFinite(g.minGap)&&Number.isFinite(g.maxGap)&&g.minGap>=-1e-8&&g.maxGap>=g.minGap-1e-8&&Number.isSafeInteger(g.samples)&&g.samples>0)&&
    Number.isSafeInteger(c.samples)&&c.samples===groups.reduce((n,g)=>n+g.samples,0)&&
    Number.isFinite(c.minGap)&&Math.abs(c.minGap)<1e-6&&Number.isFinite(c.maxGap)&&Number.isFinite(c.worstContactGap)&&
    Math.abs(c.worstContactGap-Math.max(...groups.map(g=>g.minGap)))<1e-8&&Math.abs(c.maxGap-Math.max(...groups.map(g=>g.maxGap)))<1e-8;
   if(!valid){out.unresolved++;out.firstIssue??={from:[...from],to:[...to],status:c?.status??'missing',reportedMode:c?.mode??null};return;}
   out.supported++;out.samples+=c.samples;
   if(mode==='wheelchair'){
    const f=c.chairFit,ok=f?.refinement==='bounded-sampled-search-v593'&&Number.isSafeInteger(f.evaluated)&&f.evaluated>=0&&f.evaluated<=9&&Number.isSafeInteger(f.invalid)&&f.invalid>=0&&f.invalid<=f.evaluated&&Number.isFinite(f.baseGap)&&Math.abs(f.residual-c.worstContactGap)<1e-8&&f.residual<=f.baseGap+1e-8;
    if(ok){out.chairFrames++;out.chairEvaluated+=f.evaluated;out.chairMaxEvaluated=Math.max(out.chairMaxEvaluated,f.evaluated);out.chairInvalid+=f.invalid;out.chairBaseWorstGap=Math.max(out.chairBaseWorstGap??0,f.baseGap);}else out.chairMissing++;
   }
   if(mode==='walk'){
    const g=c.gait,ids=g?.stance,validGait=g?.mode==='articulated-distance-gait-v593'&&g.artistic===true&&Number.isFinite(g.phase)&&g.phase>=0&&g.phase<1&&Array.isArray(ids)&&ids.length===1&&(ids[0]===0||ids[0]===1)&&Number.isFinite(g.stanceGap)&&Number.isFinite(g.swingGap)&&Math.abs(g.stanceGap-groups[ids[0]].minGap)<1e-8&&Math.abs(g.swingGap-groups[1-ids[0]].minGap)<1e-8&&Math.abs(g.rawWorstGap-c.worstContactGap)<1e-8&&g.penetration===0;
    if(validGait){out.gaitFrames++;out.stanceWorstGap=Math.max(out.stanceWorstGap??0,g.stanceGap);out.swingMaxGap=Math.max(out.swingMaxGap??0,g.swingGap);}else out.gaitMissing++;
   }
   out.worstContactGap=Math.max(out.worstContactGap??0,c.worstContactGap);out.maxEnvelopeGap=Math.max(out.maxEnvelopeGap??0,c.maxGap);out.minGap=Math.min(out.minGap??Infinity,c.minGap);
  },
  snapshot(){return {...JSON.parse(JSON.stringify(out)),coverage:'moving-rendered-frame-model-support',stationaryExcluded:true,engineeringSurvey:false,stanceThresholdMet:mode==='walk'&&out.frames>=3&&out.distance>=1&&out.unresolved===0&&out.gaitFrames===out.frames&&out.stanceWorstGap<=.004,thresholdMet:out.frames>=3&&out.distance>=1&&out.unresolved===0&&out.worstContactGap<=.004};}
 };
}
