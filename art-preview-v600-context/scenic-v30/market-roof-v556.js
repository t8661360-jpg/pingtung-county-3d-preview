// Gable profile clipped to triangles of the existing mapped market footprint; no surveyed roof height.
export function marketRoof(ring,triangles,eave=.112,rise=.045){
 if(ring.length<3)return {faces:[],axis:null};
 let longest=0,axis=[1,0];for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],l=Math.hypot(dx,dz);if(l>longest){longest=l;axis=[dx/l,dz/l];}}
 const t=p=>-axis[1]*p[0]+axis[0]*p[1],lo=Math.min(...ring.map(t)),hi=Math.max(...ring.map(t)),mid=(lo+hi)/2;
 if(!(hi-lo>1e-8))return {faces:[],axis};
 const y=p=>eave+rise*Math.max(0,1-Math.abs(t(p)-mid)/((hi-lo)/2));
 const point=(a,b)=>{const k=(mid-t(a))/(t(b)-t(a));return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k];};
 const clip=(poly,sign)=>{const out=[];for(let i=0;i<poly.length;i++){const a=poly[i],b=poly[(i+1)%poly.length],ai=sign*(t(a)-mid)>=-1e-10,bi=sign*(t(b)-mid)>=-1e-10;if(ai)out.push(a);if(ai!==bi&&Math.abs(t(b)-t(a))>1e-10)out.push(point(a,b));}return out;};
 const faces=[],edgeFaces=[],v=p=>[p[0],y(p),p[1]],base=p=>[p[0],eave,p[1]];
 const area=(a,b,c)=>Math.abs((b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]));
 for(const tr of triangles)for(const sign of [-1,1]){const p=clip(tr.map(i=>ring[i]),sign);for(let k=1;k+1<p.length;k++)if(area(p[0],p[k],p[k+1])>1e-12)faces.push([v(p[0]),v(p[k]),v(p[k+1])]);}
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],cuts=(t(a)-mid)*(t(b)-mid)<-1e-14?[a,point(a,b),b]:[a,b];for(let j=1;j<cuts.length;j++){const p=cuts[j-1],q=cuts[j];if(y(p)>eave+1e-8||y(q)>eave+1e-8)edgeFaces.push([base(p),v(p),v(q)],[base(p),v(q),base(q)]);}}
 return {faces,edgeFaces,axis,eave,rise,center:[ring.reduce((n,p)=>n+p[0],0)/ring.length,ring.reduce((n,p)=>n+p[1],0)/ring.length]};
}
