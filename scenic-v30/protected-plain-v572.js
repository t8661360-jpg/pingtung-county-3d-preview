// Separate lowland visual candidate only, never a DTM or surveyed roadway.
export function smoothPlain({height,width,rows,protection,pixelX,pixelY,sigmaM=140,maxDeltaM=3}){
 const n=width*rows;
 if(!Number.isSafeInteger(width)||!Number.isSafeInteger(rows)||width<3||rows<3||height.length!==n||protection.length!==n||![pixelX,pixelY,sigmaM,maxDeltaM].every(x=>Number.isFinite(x)&&x>0)||maxDeltaM>3)throw Error('invalid smoothing grid');
 const rx=Math.ceil(3*sigmaM/pixelX),ry=Math.ceil(3*sigmaM/pixelY);
 if(rx>32||ry>32)throw Error('unsupported kernel');
 const kernel=(r,p)=>Array.from({length:2*r+1},(_,i)=>Math.exp(-0.5*((i-r)*p/sigmaM)**2));
 const kx=kernel(rx,pixelX),ky=kernel(ry,pixelY),wx=kx.reduce((a,b)=>a+b,0),wy=ky.reduce((a,b)=>a+b,0);
 const eligible=new Uint8Array(n),stride=width+1,prefix=new Uint32Array(stride*(rows+1));
 for(let y=0;y<rows;y++)for(let x=0;x<width;x++){const i=y*width+x,h=height[i];eligible[i]=!protection[i]&&Number.isFinite(h)&&h>0&&h<65?1:0;const j=(y+1)*stride+x+1;prefix[j]=1-eligible[i]+prefix[j-1]+prefix[j-stride]-prefix[j-stride-1];}
 const horizontal=new Float64Array(n);
 for(let y=0;y<rows;y++)for(let x=rx;x<width-rx;x++){let s=0;for(let j=-rx;j<=rx;j++)s+=height[y*width+x+j]*kx[j+rx];horizontal[y*width+x]=s/wx;}
 const delta=new Int16Array(n);let changed=0,eligibleCount=0,accepted=0,maxAbsCm=0,sumAbsCm=0,protectedCount=0;
 for(let i=0;i<n;i++){eligibleCount+=eligible[i];protectedCount+=Boolean(protection[i]);}
 const smoothstep=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t);};
 for(let y=ry;y<rows-ry;y++)for(let x=rx;x<width-rx;x++){
  const left=x-rx,right=x+rx+1,top=y-ry,bottom=y+ry+1;
  if(prefix[bottom*stride+right]-prefix[top*stride+right]-prefix[bottom*stride+left]+prefix[top*stride+left])continue;
  const i=y*width+x,h=height[i];accepted++;
  let avg=0;for(let j=-ry;j<=ry;j++)avg+=horizontal[(y+j)*width+x]*ky[j+ry];avg/=wy;
  const weight=1-smoothstep((h-35)/30);
  const correction=Math.max(-maxDeltaM,Math.min(maxDeltaM,(avg-h)*weight));
  const cm=Math.max(Math.ceil((.01-h)*100),Math.min(Math.floor((65-h)*100),Math.round(correction*100)));
  delta[i]=cm;if(cm!==0){changed++;sumAbsCm+=Math.abs(cm);maxAbsCm=Math.max(maxAbsCm,Math.abs(cm));}
 }
 return {delta,receipt:{width,rows,eligibleCount,protectedCount,fullKernelCount:accepted,changed,maxAbsCm,meanAbsChangedCm:changed?sumAbsCm/changed:0,sigmaM,kernelRadiusPixels:[rx,ry],maxDeltaM,sceneApplied:false}};
}
export function protectionGrid({width,rows,transform,cover,pondRings,routeLines,marginM=250}){
 const [dx,b,west,d,dy,north]=transform,[cx,cb,cwest,cd,cy,cnorth]=cover.transform;
 if(![dx,dy,west,north,cx,cy,cwest,cnorth,marginM].every(Number.isFinite)||dx<=0||dy>=0||cx<=0||cy>=0||b||d||cb||cd||marginM<0||cover.grid.length!==cover.width*cover.height)throw Error('invalid georeferencing');
 const mask=new Uint8Array(width*rows);
 for(let y=0;y<rows;y++)for(let x=0;x<width;x++){
  const lon=west+(x+.5)*dx,lat=north+(y+.5)*dy,ix=Math.floor((lon-cwest)/cx),iy=Math.floor((lat-cnorth)/cy);
  const code=ix>=0&&ix<cover.width&&iy>=0&&iy<cover.height?cover.grid[iy*cover.width+ix]:0;
  if(code!==40&&code!==50)mask[y*width+x]|=1;
 }
 const lonPad=marginM/100000,latPad=marginM/110000;
 function markBox(minLon,minLat,maxLon,maxLat,bit){
  const x0=Math.max(0,Math.floor((minLon-lonPad-west)/dx)),x1=Math.min(width-1,Math.floor((maxLon+lonPad-west)/dx));
  const y0=Math.max(0,Math.floor((maxLat+latPad-north)/dy)),y1=Math.min(rows-1,Math.floor((minLat-latPad-north)/dy));
  for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++)mask[y*width+x]|=bit;
 }
 function validate(line,min){if(!Array.isArray(line)||line.length<min||line.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<119||p[0]>122||p[1]<20||p[1]>24))throw Error('invalid source line or ring');}
 for(const ring of pondRings){validate(ring,3);markBox(Math.min(...ring.map(p=>p[0])),Math.min(...ring.map(p=>p[1])),Math.max(...ring.map(p=>p[0])),Math.max(...ring.map(p=>p[1])),2);}
 for(const line of routeLines){validate(line,2);for(let i=1;i<line.length;i++){const a=line[i-1],b=line[i],steps=Math.max(1,Math.ceil(Math.hypot((b[0]-a[0])*112000,(b[1]-a[1])*112000)/100));for(let j=0;j<steps;j++){const f=j/steps,g=(j+1)/steps,x=a[0]+(b[0]-a[0])*f,y=a[1]+(b[1]-a[1])*f,X=a[0]+(b[0]-a[0])*g,Y=a[1]+(b[1]-a[1])*g;markBox(Math.min(x,X),Math.min(y,Y),Math.max(x,X),Math.max(y,Y),4);}}}
 return mask;
}
