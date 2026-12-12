import {FANGSHAN_RELIEF as dem} from './fangshan-relief-data.js';
import {distanceToRoute} from './county-world-model.js';
const ease=(v)=>{const t=Math.max(0,Math.min(1,v));return t*t*(3-2*t);};
export function makeFangshanRelief(project,isLand,base,portal,protectedRoutes){
 const {west,north,step,cols,rows,meters}=dem;
 const [x0,z0]=project(west,north),[x1,z1]=project(west+step*(cols-1),north-step*(rows-1));
 const dx=(x1-x0)/(cols-1),dz=(z1-z0)/(rows-1);
 const verts=new Float32Array(rows*cols*3),raised=new Uint8Array(rows*cols),weights=new Float32Array(rows*cols),faces=[];
 const dir=[Math.sin(portal.direction),Math.cos(portal.direction)],center=portal.point;
 const local=(x,z)=>{const X=x-center[0],Z=z-center[1];return [X*dir[0]+Z*dir[1],X*dir[1]-Z*dir[0]];};
 const pad=Math.hypot(dx,dz);
 for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const k=i*cols+j,x=x0+j*dx,z=z0+i*dz,background=base(x,z),[along,side]=local(x,z);
  let sampled=0;
  if(isLand(x,z)){
   const border=ease(Math.min(i,j,rows-1-i,cols-1-j)/24);
   const road=protectedRoutes.reduce((v,r)=>r.exposedApproach&&along>.14?v:Math.min(v,distanceToRoute([x,z],r.points)-r.halfWidth-r.buffer),12);
   const openCut=1-ease((along-.12)/1.35)*(1-ease((Math.abs(side)-1.3)/1.15));
   const approaches=along<1.5?1-ease((1.9-Math.abs(side))/1.17)*(1-ease((along-.18)/1.1))*ease((along+7)/4):1;
   const metres=meters[k];
   const natural=Math.max(0,metres)*.00331*ease((metres-24)/121);
   // Fade the added relief into the base before the western edge, including a grid-cell margin.
   const portalOnly=ease((along+4.7)/1.2)*(1-ease((Math.abs(along-1)-3.5)/3.2))*(1-ease((Math.abs(side)-2.9)/2.5));
   const blend=border*ease((road-pad)/1.15)*approaches*portalOnly;
   // Use the same height scale as the whole county. The extra mesh only
   // contributes a bounded high-frequency refinement, not a second hill.
   sampled=background+Math.max(0,Math.min(.34,natural-background))*blend;
   weights[k]=blend;
   // Preserve a visible open approach in front and avoid relief rising through the mouth.
   if(along<.75&&along>-5.7&&Math.abs(side)<1.6)sampled=background+(sampled-background)*ease((Math.abs(side)-1.05)/.56);
   // At the bore back wall, top terrain is uninterrupted. Lower terrain remains the cut.
   if(along>.12&&along<1.5&&Math.abs(side)<2.5)sampled*=1-.2*openCut;
   // Broad asymmetric headland shoulders. Only the bore stays clear.
   // Adjust contours into the sampled hills over several grid cells rather
   // than leaving a portal-height slab at a single plane.
   const abs=Math.abs(side);
   // Join the roof rearward into an actual hillside rather than raising
   // a freestanding hill around the visible portal. Foreground support is
   // left to the smooth grade derived from the same county DEM.
   const behind=ease((along-.38)/3.08)*(1-ease((along-7.4)/2.90));
   const across=1-ease((abs-1.18)/4.02);
   const bedCut=ease((abs-1.32)/1.58)*(1-ease((abs-3.34)/1.85));
   const cliff=ease((along+2.3)/2.55)*(1-ease((along-2.8)/5.14));
   const flankHeight=(side>=0?1.49:.68)*bedCut*cliff;
   const roof=along>.52&&along<2.38?2.87*ease((along-.50)/.25)*(1-ease((along-1.48)/.88))*(1-ease((abs-.83)/.85)):0;
   const gridBoundary=border>0&&(along>-3&&along<10.6&&abs<5.32);
   if(road>-.09&&gridBoundary)sampled=Math.max(sampled,flankHeight,roof,(2.84+.07*Math.sin(side*.52))*behind*across);


  }
  const y=Math.max(background,sampled);
  verts.set([x,y,z],k*3);raised[k]=y>background+.012?1:0;
 }
 for(let i=0;i<rows-1;i++)for(let j=0;j<cols-1;j++){
  const a=i*cols+j,b=a+1,c=a+cols,d=c+1;
  const ok=(k)=>isLand(verts[k*3],verts[k*3+2]);
  // Leave a genuine opening below the visible crown; the mesh and liner are separate.
  const mouth=(u,v,w)=>{
   for(const index of [u,v,w]){
    const off=index*3,[forward,lateral]=local(verts[off],verts[off+2]);
    if(forward>-.14&&forward<1.53&&Math.abs(lateral)<1.23&&verts[off+1]<2.62)return true;
   }
   return false;
  };
  // Let a denser approach mesh own the portal surface, not two overlaying
  // meshes. It samples this exact 30 m source at its outer edge.
  const underCollar=(u,v,w)=>{
   const X=(verts[u*3]+verts[v*3]+verts[w*3])/3,Z=(verts[u*3+2]+verts[v*3+2]+verts[w*3+2])/3;
   const [along,side]=local(X,Z);
   return along>-2.65&&along<6.25&&side>-4.05&&side<4.27;
  };
  if((raised[a]||raised[b]||raised[c])&&ok(a)&&ok(b)&&ok(c)&&!mouth(a,b,c)&&!underCollar(a,b,c))faces.push(a,c,b);
  if((raised[b]||raised[c]||raised[d])&&ok(b)&&ok(c)&&ok(d)&&!mouth(b,c,d)&&!underCollar(b,c,d))faces.push(b,c,d);
 }
 function heightAt(x,z){
  if(x<x0||x>=x1||z<z0||z>=z1||!isLand(x,z))return 0;
  const xx=(x-x0)/dx,zz=(z-z0)/dz,j=Math.floor(xx),i=Math.floor(zz),f=xx-j,g=zz-i;
  const a=i*cols+j,b=a+1,c=a+cols,d=c+1,at=k=>verts[k*3+1];
  const relative=f+g<1?at(a)*(1-f-g)+at(b)*f+at(c)*g:at(d)*(f+g-1)+at(c)*(1-f)+at(b)*(1-g);
  return relative;
 }
 return {verts,faces:Uint32Array.from(faces),heightAt,local,weights};
}
