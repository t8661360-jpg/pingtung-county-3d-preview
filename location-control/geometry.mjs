export function toLL(p){if(!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite))return null;return [120.30+(p[0]/.42+312-88)/872,22.90-(p[1]/.42+532-66)/945];}
export function meters(a,b){if(!Array.isArray(a)||!Array.isArray(b)||a.length!==2||b.length!==2||![...a,...b].every(Number.isFinite))return Infinity;const lat=(a[1]+b[1])*.5*Math.PI/180;return Math.hypot((a[0]-b[0])*111320*Math.cos(lat),(a[1]-b[1])*110900);}
export function distLine(p,parts){if(!p)return Infinity;let best=Infinity;const xscale=111320*Math.cos(p[1]*Math.PI/180),zscale=110900;for(const part of parts)for(let i=1;i<part.length;i++){const a=part[i-1],b=part[i];if(!a||!b)continue;const ax=(a[0]-p[0])*xscale,az=(a[1]-p[1])*zscale,dx=(b[0]-a[0])*xscale,dz=(b[1]-a[1])*zscale,t=Math.max(0,Math.min(1,-(ax*dx+az*dz)/(dx*dx+dz*dz||1)));best=Math.min(best,Math.hypot(ax+t*dx,az+t*dz));}return best;}
export function auditPoint(expected,actual,threshold){const m=meters(expected,actual);return {expected,actual,offsetM:Number.isFinite(m)?Math.round(m*100)/100:null,thresholdM:threshold,status:!Number.isFinite(m)?"missing":m<=threshold?"within-review-threshold":"review-required"};}

// Independent release-side check: never substitute a label or requested placement for actual model geometry.
export function auditLighthouseWorld(expected,diagnostics){
 const missing=(reason,details={})=>({expected,actual:null,offsetM:null,thresholdM:30,status:'missing',reason,...details});
 const failed=(reason,details={})=>({expected,actual:null,offsetM:null,thresholdM:30,status:'review-required',reason,...details});
 let d;try{d=JSON.parse(diagnostics?.lighthousePlacement??'null')}catch{return missing('invalid-lighthouse-receipt')}
 if(!d||d.placed!==true||d.modelGrounded!==true)return missing('actual-model-not-placed');
 const w=d.worldReceipt;if(!w||w.ok!==true||w.mode!=='actual-plinth-world-vertices')return missing('actual-world-vertex-receipt-missing');
 const valid=c=>Array.isArray(c)&&c.length===4&&c.every(p=>Array.isArray(p)&&p.length===3&&p.every(Number.isFinite));
 if(!valid(w.bottomCorners)||!valid(w.topCorners))return missing('invalid-world-vertices');
 const b=w.bottomCorners,t=w.topCorners,avg=(a,j)=>a.reduce((s,p)=>s+p[j],0)/4,center=[avg(b,0),avg(b,2)],actual=toLL(center),p=auditPoint(expected,actual,30);
 const err=2e-5,finiteWithin=(v,max)=>Number.isFinite(v)&&v>=0&&v<=max,near=(x,y)=>Number.isFinite(x)&&Number.isFinite(y)&&Math.abs(x-y)<=err,near2=(a,b)=>Array.isArray(a)&&a.length===2&&Array.isArray(b)&&b.length===2&&a.every((x,i)=>near(x,b[i])),count=n=>Number.isSafeInteger(n)&&n>=0,positive=n=>count(n)&&n>0;
 const width=3.1*d.scale,height=.22*d.scale,by=avg(b,1),ty=avg(t,1);
 const square=Number.isFinite(d.scale)&&d.scale>0&&b.every((v,i)=>near(v[0],center[0]+([-1,1,1,-1][i])*width/2)&&near(v[2],center[1]+([-1,-1,1,1][i])*width/2)&&near(v[1],by)&&near(t[i][0],v[0])&&near(t[i][2],v[2])&&near(t[i][1],ty))&&near(ty-by,height);
 const transforms=square&&near2(center,d.anchor)&&near2(center,d.point)&&near2(center,w.center)&&near(by,w.bottom)&&near(ty,w.top)&&finiteWithin(w.positionError,err)&&finiteWithin(w.cornerError,err)&&finiteWithin(w.verticalError,err);
 const supported=w.geometry?.ok===true&&positive(w.groundSamples)&&positive(w.cellSamples)&&w.groundSamples===9*w.cellSamples&&finiteWithin(w.maxGap,.14002)&&finiteWithin(w.maxIntrusion,err)&&count(w.skirtTriangles)&&count(w.expectedSkirtTriangles)&&count(w.skirtVertices)&&count(w.expectedSkirtVertices)&&w.skirtTriangles===w.expectedSkirtTriangles&&w.skirtVertices===w.expectedSkirtVertices&&((w.skirtTriangles===0&&w.skirtVertices===0)||(w.skirtTriangles>0&&w.skirtVertices>0));
 if(!transforms||!supported)return failed(!transforms?'actual-world-transform-inconsistent':'actual-world-support-inconsistent',{actual,offsetM:p.offsetM,worldCenter:center});
 return {...p,reason:p.status==='within-review-threshold'?'actual-world-plinth-within-threshold':'actual-world-plinth-source-offset',worldCenter:center,groundSamples:w.groundSamples,cellSamples:w.cellSamples,maxGap:w.maxGap,maxIntrusion:w.maxIntrusion,skirtTriangles:w.skirtTriangles};
}
