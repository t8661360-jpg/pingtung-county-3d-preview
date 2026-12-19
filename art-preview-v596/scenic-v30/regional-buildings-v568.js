// Illustrative regional styles, not actual house census or ethnicity.
export const REGIONS={"urban":["T01","T02","T03"],"hakka":["T05","T06","T07","T08","T09","T10","T11","T12","T13","T14","T15","T18","T20","T21"],"indigenous":["T26","T27","T28","T29","T30","T31","T32","T33"],"southern":["T04","T16","T17","T19","T22","T23","T24","T25"]};
export const SPECS={"urban":{"walls":["#f1e9d8","#e9dcc6","#f4efe4","#dfe6e4"],"roofs":["#b5644b","#6f8f98","#c9935f","#5f8c84"],"height":[0.18,0.3],"roof":[0.035,0.05],"form":"flat"},"hakka":{"walls":["#ead8bc","#d9b69a","#f0e4d2","#e1c7a5"],"roofs":["#a84935","#ba6242","#944434"],"height":[0.13,0.2],"roof":[0.065,0.1],"form":"gable"},"indigenous":{"walls":["#77766e","#62696b","#89867d","#575f60"],"roofs":["#4b5151","#41494c","#606463"],"height":[0.105,0.16],"roof":[0.043,0.067],"form":"gable"},"southern":{"walls":["#f1eada","#fff5dc","#e5ece4","#f3dfb9"],"roofs":["#ce9668","#e4cdb0","#56869a","#bc7954"],"height":[0.12,0.21],"roof":[0.045,0.07],"form":"hip"}};
export function regionalStyle(id){return Object.keys(REGIONS).find(k=>REGIONS[k].includes(id))??null;}
export function planRegionalSite(p,{townAt,landAt,heightAt,foundationSkirt}){
 if(![p.x,p.z,p.y,p.radius,p.tone].every(Number.isFinite)||p.radius<=0||p.tone<0||p.tone>1)return {ok:false,reason:'invalid-site'};
 const town=townAt(p.x,p.z),style=regionalStyle(town),land=landAt(p.x,p.z),s=SPECS[style];if(!s||!land)return {ok:false,reason:'unclassified-or-water'};
 const houses=[];
 for(let j=0;j<2;j++){
  const x=p.x+(j-.5)*.26,z=p.z,w=.19,d=.23,rw=.21,rd=.25,turn=0;
  const h=s.height[0]+(s.height[1]-s.height[0])*(j?p.tone:1-p.tone),rh=s.roof[0]+(s.roof[1]-s.roof[0])*p.tone;
  const point=(u,v)=>[x+u,z+v],ring=[[-w/2,-d/2],[w/2,-d/2],[w/2,d/2],[-w/2,d/2]].map(([u,v])=>point(u,v));
  const samples=[];for(let a=0;a<=4;a++)for(let b=0;b<=4;b++)samples.push(point((a/4-.5)*rw,(b/4-.5)*rd));
  if(samples.some(([a,b])=>Math.hypot(a-p.x,b-p.z)>p.radius+1e-8||landAt(a,b)!==land))return {ok:false,reason:'outside-approved-dry-envelope'};
  const ys=samples.map(q=>heightAt(...q));if(!ys.every(Number.isFinite))return {ok:false,reason:'invalid-ground'};
  let base=Math.max(...ys)+.002;
  const first=foundationSkirt(ring,base,heightAt,.04);if(!first)return {ok:false,reason:'invalid-foundation'};
  base+=Math.max(0,first.maxIntrusion);
  const skirt=foundationSkirt(ring,base,heightAt,.04);
  if(!skirt||skirt.maxIntrusion>1e-7||base-Math.min(...ys)>.14||skirt.maxGap>.14)return {ok:false,reason:'excess-slope'};
  const tone=(p.tone*.71+j*.27+(p.i??0)*.017+(p.j??0)*.013)%1;
  houses.push({x,z,base,w,d,rw,rd,h,rh,turn,wall:s.walls[Math.floor(tone*s.walls.length)],roof:s.roofs[Math.floor((1-tone)*.999999*s.roofs.length)],foundation:skirt,samples:samples.length+skirt.samples,footprint:ring});
 }
 return {ok:true,style,town,point:[p.x,p.z],houses};
}
export function roofTriangles(form){
 if(!['gable','hip'].includes(form))return null;
 const v=[[-.5,0,-.5],[.5,0,-.5],[.5,0,.5],[-.5,0,.5],[0,1,form==='gable'?-.5:-.22],[0,1,form==='gable'?.5:.22]];
 const faces=[[0,1,4],[1,2,5],[1,5,4],[2,3,5],[3,0,4],[3,4,5],[0,3,2],[0,2,1]],pos=[],inner=[0,.22,0];
 for(let face of faces){const [a,b,c]=face.map(i=>v[i]),u=b.map((n,i)=>n-a[i]),w=c.map((n,i)=>n-a[i]),n=[u[1]*w[2]-u[2]*w[1],u[2]*w[0]-u[0]*w[2],u[0]*w[1]-u[1]*w[0]],dot=n.reduce((s,q,i)=>s+q*(a[i]-inner[i]),0);if(Math.hypot(...n)<1e-9)throw Error('degenerate roof');if(dot<0)face=[face[0],face[2],face[1]];for(const i of face)pos.push(...v[i]);}return pos;
}
