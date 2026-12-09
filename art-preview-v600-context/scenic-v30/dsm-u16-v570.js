// V5.70: read-only source elevation, never a gameplay/engineering ground sampler.
function validateDsmAsset(asset) {
  const {width,height,transform,binary}=asset??{};
  if(!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<2||height<2||width*height>20000000)throw Error('Invalid DSM dimensions');
  if(!Array.isArray(transform)||transform.length!==6||!transform.every(Number.isFinite)||transform[0]<=0||transform[4]>=0||transform[1]!==0||transform[3]!==0)throw Error('Expected north-up EPSG:4326 pixel-corner transform');
  if(!binary||binary.encoding!=='uint16le-offset-metres'||binary.offsetMeters!==-32768||binary.stepMeters!==1||binary.noDataCode!==0||binary.bytes!==width*height*2)throw Error('Invalid DSM binary metadata');
  return {width,height,transform,binary};
}
export function createDsmSampler(asset,buffer) {
  const {width,height,transform:[dx,,west,,dy,north],binary}=validateDsmAsset(asset);
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength!==binary.bytes)throw Error('DSM byte length mismatch');
  const view=new DataView(buffer);
  const code=(x,y)=>view.getUint16(2*(y*width+x),true);
  const at=(x,y)=>{const q=code(x,y);return q===0?null:q-32768;};
  const east=west+width*dx,south=north+height*dy;
  function sample(lon,lat){
    if(!Number.isFinite(lon)||!Number.isFinite(lat)||lon<west||lon>=east||lat>north||lat<=south)return null;
    const x=Math.max(0,Math.min(width-1,(lon-west)/dx-.5));
    const y=Math.max(0,Math.min(height-1,(lat-north)/dy-.5));
    const x0=Math.floor(x),x1=Math.min(width-1,x0+1),y0=Math.floor(y),y1=Math.min(height-1,y0+1);
    const fx=x-x0,fy=y-y0;
    const points=[[x0,y0,(1-fx)*(1-fy)],[x1,y0,fx*(1-fy)],[x0,y1,(1-fx)*fy],[x1,y1,fx*fy]];
    let sum=0,total=0;
    for(const [ix,iy,w] of points){if(w<=1e-9)continue;const value=at(ix,iy);if(value===null)return null;sum+=value*w;total+=w;}
    return total>0?sum/total:null;
  }
  return {sample,bounds:[west,south,east,north],width,height};
}
export async function fetchDsmSampler(manifestUrl,{assetIndex=0,fetcher=globalThis.fetch,cryptoProvider=globalThis.crypto}={}){
  const response=await fetcher(manifestUrl);
  if(!response.ok)throw Error('DSM manifest HTTP '+response.status);
  const manifest=await response.json();
  if(manifest.crs!=='EPSG:4326'||!Array.isArray(manifest.elevationAssets))throw Error('Unsupported DSM source CRS');
  const asset=manifest.elevationAssets[assetIndex];
  const {binary}=validateDsmAsset(asset);
  if(typeof binary.file!=='string'||!(/^[a-zA-Z0-9_.-]+\.bin$/).test(binary.file)||!(/^[a-f0-9]{64}$/).test(binary.sha256))throw Error('Invalid DSM binary filename or checksum');
  if(!cryptoProvider?.subtle)throw Error('DSM SHA-256 verification unavailable; use HTTPS or localhost');
  const absoluteManifest=new URL(response.url||manifestUrl,globalThis.location?.href);
  const result=await fetcher(new URL(binary.file,absoluteManifest));
  if(!result.ok)throw Error('DSM binary HTTP '+result.status);
  const buffer=await result.arrayBuffer();
  if(buffer.byteLength!==binary.bytes)throw Error('DSM byte length mismatch');
  const digest=await cryptoProvider.subtle.digest('SHA-256',buffer);
  const actual=Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
  if(actual!==binary.sha256)throw Error('DSM SHA-256 mismatch');
  return {manifest,asset,...createDsmSampler(asset,buffer)};
}
