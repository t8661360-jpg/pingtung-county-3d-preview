// A visual-only transition over dry cover classes. Source cell codes, geometry,
// water/NoData texels and all CPU placement/clearance rules remain unchanged.
const dry=new Set([10,20,30,40,50,60]);
export function coverTransition(grid,w,h,palette,mix=.36){
 if(!grid||!Number.isSafeInteger(w)||!Number.isSafeInteger(h)||w<1||h<1||grid.length!==w*h||!Number.isFinite(mix)||mix<0||mix>.36)throw Error('invalid cover transition');
 const rgba=new Uint8Array(grid.length*4),classes=new Uint8Array(grid.length*4);
 const color=k=>palette[k]??[180,180,180];
 const mask=k=>[k===40?255:0,k===50?255:0,k===10?255:0,k===80?255:0];
 let dryCells=0,protectedCells=0,blendedCells=0;
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const n=j*w+i,k=grid[n],c=color(k),m=mask(k);let v=c,a=m;
  if(dry.has(k)){
   dryCells++;let weight=0,changed=false;const sum=[0,0,0],ms=[0,0,0,0];
   for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++){
    if((dx===0&&dy===0)||i+dx<0||i+dx>=w||j+dy<0||j+dy>=h)continue;
    const q=grid[(j+dy)*w+i+dx];if(!dry.has(q))continue;
    const t=dx===0||dy===0?2:1,cc=color(q),mm=mask(q);weight+=t;changed=changed||q!==k;
    for(let p=0;p<3;p++)sum[p]+=t*cc[p];for(let p=0;p<4;p++)ms[p]+=t*mm[p];
   }
   if(weight&&changed&&mix>0){v=c.map((x,p)=>Math.round(x*(1-mix)+mix*sum[p]/weight));a=m.map((x,p)=>Math.round(x*(1-mix)+mix*ms[p]/weight));blendedCells++;}
  }else protectedCells++;
  rgba.set([...v,k===0?0:255],n*4);classes.set(a,n*4);
 }
 return {rgba,classes,receipt:{mode:'dry-cover-visual-transition-v590',sourceCells:grid.length,dryCells,protectedCells,blendedCells,mix,neighbourRadius:1,sourceGridUnchanged:true,waterAndNoDataTexelsUnchanged:true,geographyChanged:false}};
}
