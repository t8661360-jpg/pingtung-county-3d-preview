// Vertical closure only. Preserve the exact source perimeter and water elevation.
// Match the maximum edge sample spacing used by the mapped-pond terrain guard.
export function pondBankPlan({ring,y},heightAt){
 const lows=[];
 let minGap=Infinity,maxGap=-Infinity,samples=0;
 for(let i=0;i<ring.length;i++){
  const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
  const count=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.035));
  let low=Infinity;
  for(let j=0;j<=count;j++){
   const t=j/count,h=heightAt(x+(u-x)*t,z+(v-z)*t);
   if(!Number.isFinite(h)||!(y>h))throw Error('Invalid mapped pond bank height');
   minGap=Math.min(minGap,y-h);
   maxGap=Math.max(maxGap,y-h);
   low=Math.min(low,h);
   samples++;
  }
  lows.push(low);
 }
 // Both ends of each bottom edge lie below its lowest sample. Adjacent
 // faces meet at the same bottom vertex even where the grade changes.
 const feet=ring.map(([x,z],i)=>[x,Math.min(lows[i],lows.at(i-1))-.003,z]);
 return {feet,minGap,maxGap,samples};
}

export function appendPondBank(pond,plan,{positions,indices,visual,colors}){
 const {ring,y}=pond;
 for(let i=0;i<ring.length;i++){
  const j=(i+1)%ring.length,a=ring[i],b=ring[j],k=positions.length/3;
  positions.push(a[0],y,a[1],b[0],y,b[1],...plan.feet[j],...plan.feet[i]);
  indices.push(k,k+1,k+2,k,k+2,k+3);
  // Linear earth tones. Negative radius reserves the existing shader's dry faces.
  colors.push(.41,.36,.21,.41,.36,.21,.16,.13,.075,.16,.13,.075);
  for(let n=0;n<4;n++)visual.push(0,0,-1,0);
 }
}
