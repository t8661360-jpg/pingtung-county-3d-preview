// Render-only foam, in already accepted shore bands, not measured tides.
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const smooth=(x,a,b)=>{const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const tip=u=>Math.sin(Math.PI*clamp(u,0,1))**1.15;
const weights=[.08,1,.03];
export function surfFrontLayout(lengths){
 if(!Array.isArray(lengths)||lengths.some(n=>!Number.isSafeInteger(n)||n<2||n>10000))throw Error('invalid surf lengths');
 const offsets=[],indices=[];let vertices=0;
 for(const n of lengths){
  offsets.push(vertices);
  for(let i=1;i<n;i++)for(let j=0;j<2;j++){
   const a=vertices+(i-1)*3+j,b=a+3;indices.push(a,b,b+1,a,b+1,a+1);
  }
  vertices+=n*3;
 }
 return {offsets,indices,vertices,triangles:indices.length/3};
}
export function westFoamProfile(seconds,phase,u,index,start){
 if(![seconds,phase,u,index,start].every(Number.isFinite)||u<0||u>1)return null;
 const f=((seconds*.19+phase)%1+1)%1,env=smooth(f,0,.20)*(1-smooth(f,.77,1)),roll=smooth(f,.02,.58);
 const edge=tip(u),slide=5.82-1.20*roll+.12*Math.sin(index*.68+start),width=.085+.105*edge;
 return {depths:[0,.43,1].map(t=>clamp(slide+width*t,4.1,6.2)),alpha:weights.map(t=>t*edge*env*.76)};
}
export function eastFoamProfile(seconds,phase,u){
 if(![seconds,phase,u].every(Number.isFinite)||u<0||u>1)return null;
 const h=.5+.5*Math.sin(seconds*1.3+phase),edge=tip(u),width=(.018+.252*edge)*(.35+.65*h),depth=.39+.34*(1-h);
 return {depths:[0,.43,1].map(t=>clamp(depth+width*t,0,1)),alpha:weights.map(t=>t*edge*(.24+.49*h))};
}
