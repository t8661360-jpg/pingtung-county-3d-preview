const finite=n=>typeof n==='number'&&Number.isFinite(n);
// Return a fitted apron using actual samples beneath the platform rim. Keep
// the model footprint and track gauge unchanged; only the foundation conforms.
export function fitCountyPlatform(d,ground,base){
 if(!d||typeof ground!=='function'||!finite(base))return null;
 const w=d.width*.49,l=d.length*.49,pts=[];
 for(let i=0;i<4;i++)pts.push([-w,-l+2*l*i/4]);
 for(let i=0;i<3;i++)pts.push([-w+2*w*i/3,l]);
 for(let i=0;i<4;i++)pts.push([w,l-2*l*i/4]);
 for(let i=0;i<3;i++)pts.push([w-2*w*i/3,-l]);
 const c=Math.cos(d.heading),s=Math.sin(d.heading);
 const sample=([x,z])=>ground(d.position[0]+x*c+z*s,d.position[1]-x*s+z*c);
 const inside=[0,.25,.5,.75,1].flatMap(t=>[-w,0,w].map(x=>[x,(2*t-1)*l]));
 const h=[...pts,...inside].map(sample);
 if(!h.every(finite))return null;
 const top=Math.max(base,Math.max(...h)+.017);
 if(top-base>.35||Math.max(...h)-Math.min(...h)>.52)return null;
 return {top,ring:pts.map(([x,z],i)=>[x,h[i]-top-.028,z])};
}
