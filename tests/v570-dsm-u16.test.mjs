import test from 'node:test';
import assert from 'node:assert/strict';
import {createDsmSampler,fetchDsmSampler} from '../scenic-v30/dsm-u16-v570.js';
import {createHash,webcrypto} from 'node:crypto';
function fixture(heights=[-1,257,1024,2048,4096,null]){
 const width=3,height=2,transform=[.01,0,120.3,0,-.02,23];
 const binary={encoding:'uint16le-offset-metres',offsetMeters:-32768,stepMeters:1,noDataCode:0,bytes:12};
 const buffer=new ArrayBuffer(12),v=new DataView(buffer);
 heights.forEach((h,i)=>v.setUint16(i*2,h===null?0:h+32768,true));
 return {asset:{width,height,transform,binary},buffer};
}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-7, String(a)+' != '+b);
const f=fixture(),s=createDsmSampler(f.asset,f.buffer);
test('negative and little-endian source values',()=>{near(s.sample(120.305,22.99),-1);near(s.sample(120.315,22.99),257)});
test('north-up pixel centers and bilinear sampling',()=>{near(s.sample(120.305,22.97),2048);near(s.sample(120.31,22.98),(-1+257+2048+4096)/4)});
test('nodata remains absent, never substituted with sea',()=>{assert.equal(s.sample(120.325,22.97),null);assert.equal(s.sample(120.32,22.97),null);near(s.sample(120.315,22.97),4096)});
test('extent and edge policy',()=>{assert.equal(s.sample(120.29,22.99),null);assert.equal(s.sample(120.34,22.99),null);assert.equal(s.sample(120.31,22.95),null);near(s.sample(120.3,23),-1);assert.equal(s.sample(NaN,22.98),null)});
test('invalid byte lengths, rotation and metadata rejected',()=>{assert.throws(()=>createDsmSampler(f.asset,new ArrayBuffer(10)));assert.throws(()=>createDsmSampler({...f.asset,transform:[.01,1,120.3,0,-.02,23]},f.buffer));assert.throws(()=>createDsmSampler({...f.asset,binary:{...f.asset.binary,encoding:'uint16be'}},f.buffer))});
test('fetch respects project subpath and authenticates bytes',async()=>{const manifestUrl='https://example.test/project/terrain/manifest.json';const sha256=createHash('sha256').update(new Uint8Array(f.buffer)).digest('hex');const asset={...f.asset,binary:{...f.asset.binary,file:'height.bin',sha256}};const manifest={crs:'EPSG:4326',elevationAssets:[asset]};let requested;const fetcher=async url=>{if(String(url)===manifestUrl)return {ok:true,url:manifestUrl,json:async()=>manifest};requested=String(url);return {ok:true,arrayBuffer:async()=>f.buffer}};const loaded=await fetchDsmSampler(manifestUrl,{fetcher,cryptoProvider:webcrypto});assert.equal(requested,'https://example.test/project/terrain/height.bin');near(loaded.sample(120.305,22.99),-1);asset.binary.sha256='0'.repeat(64);await assert.rejects(()=>fetchDsmSampler(manifestUrl,{fetcher,cryptoProvider:webcrypto}),/SHA-256 mismatch/)});
