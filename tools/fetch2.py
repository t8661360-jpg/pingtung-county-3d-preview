# One-off: open satellite-derived data for Pingtung City, cut to the scene and laid on the scene's own grid
#  1. tree canopy height at about 1 m (Meta and World Resources Institute, CC BY 4.0)
#  2. Sentinel-2 L2A images at 10 m (Copernicus, free and open)
# (the building outlines and addresses fetched earlier today are already the latest release, so they are not fetched again)
import json,os,re,sys,time,math,traceback,collections,urllib.parse
import xml.etree.ElementTree as ET
import numpy as np, requests, rasterio
from rasterio.warp import reproject,Resampling
from rasterio.transform import Affine
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
OUT='data/sat/'; LOG=[]; T0=time.time(); TEST=os.environ.get('FETCH2_TEST')
def log(*a): s='%4.0fs '%(time.time()-T0)+' '.join(str(x) for x in a); print(s,flush=True); LOG.append(s)
# the scene: local metres, x east, y north, from this origin
LON0,LAT0=120.4870,22.6735; KX=111320*math.cos(math.radians(LAT0)); KY=110745.0
CITY=(-3040,3520,-3040,3200); WIDE=(-28000,28000,-28000,28000)
def lonlat(x,y): return LON0+x/KX,LAT0+y/KY
def bbox(b): a=lonlat(b[0],b[2]); c=lonlat(b[1],b[3]); return (a[0],a[1],c[0],c[1])
def grid(res,b): w=int(round((b[1]-b[0])/res)); h=int(round((b[3]-b[2])/res)); return w,h,Affine(res/KX,0,LON0+b[0]/KX,0,-res/KY,LAT0+b[3]/KY)
ENV=dict(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',CPL_VSIL_CURL_ALLOWED_EXTENSIONS='.tif,.TIF,.tiff,.jp2',GDAL_HTTP_MAX_RETRY='6',GDAL_HTTP_RETRY_DELAY='3',AWS_NO_SIGN_REQUEST='YES',GDAL_HTTP_MULTIRANGE='YES',GDAL_HTTP_MERGE_CONSECUTIVE_RANGES='YES',VSI_CACHE='TRUE',GDAL_CACHEMAX=512,CPL_VSIL_CURL_CHUNK_SIZE='1048576')
def warp(href,res,b,rs=Resampling.bilinear,ovr=None):
    w,h,tr=grid(res,b)
    with rasterio.Env(**ENV):
        try: s=rasterio.open(href,overview_level=ovr) if ovr is not None else rasterio.open(href)
        except Exception:
            if ovr is None: raise
            s=rasterio.open(href)
        with s:
            dst=np.zeros((h,w),'float32'); reproject(rasterio.band(s,1),dst,dst_transform=tr,dst_crs='EPSG:4326',resampling=rs,src_nodata=s.nodata,dst_nodata=0,num_threads=2)
            meta=dict(crs=str(s.crs),res=[float(v) for v in s.res],nodata=s.nodata,dtype=s.dtypes[0],size=[s.width,s.height],scales=list(s.scales),offsets=list(s.offsets),tags={k:str(v)[:200] for k,v in list(s.tags().items())[:20]})
    return dst,meta
def quadkey(lon,lat,z):
    n=2**z; x=int((lon+180)/360*n); y=int((1-math.log(math.tan(math.radians(lat))+1/math.cos(math.radians(lat)))/math.pi)/2*n); q=''
    for i in range(z,0,-1): m=1<<(i-1); q+=str((1 if x&m else 0)+(2 if y&m else 0))
    return q
NS='{http://s3.amazonaws.com/doc/2006-03-01/}'
def s3ls(bucket,prefix,delim='/',limit=1000):
    keys=[];pre=[];tok=None
    while True:
        u='https://%s.s3.amazonaws.com/?list-type=2&max-keys=1000&prefix=%s'%(bucket,urllib.parse.quote(prefix))+('&delimiter='+urllib.parse.quote(delim) if delim else '')+('&continuation-token='+urllib.parse.quote(tok,safe='') if tok else '')
        r=requests.get(u,timeout=90); r.raise_for_status(); x=ET.fromstring(r.content)
        keys+=[(c.find(NS+'Key').text,int(c.find(NS+'Size').text)) for c in x.findall(NS+'Contents')]; pre+=[c.find(NS+'Prefix').text for c in x.findall(NS+'CommonPrefixes')]
        tok=x.findtext(NS+'NextContinuationToken')
        if not tok or len(keys)+len(pre)>=limit: break
    return keys,pre
def head(u):
    try: r=requests.head(u,timeout=60); return int(r.headers.get('Content-Length',0)) if r.status_code==200 else 0
    except Exception as e: log('head',u,e); return 0
# ---------------- 1. canopy height
BK='dataforgood-fb-data'; BASE='https://%s.s3.amazonaws.com/'%BK; CB=bbox(CITY); PTS=[(CB[0],CB[1]),(CB[0],CB[3]),(CB[2],CB[1]),(CB[2],CB[3]),((CB[0]+CB[2])/2,(CB[1]+CB[3])/2)]
def covers(name): return bool(re.fullmatch(r'[0-3]{4,14}',name)) and any(quadkey(lo,la,len(name))==name for lo,la in PTS)
def _flat(c):
    if c and isinstance(c[0],(int,float)): return [c[:2]]
    o=[]
    for q in c: o+=_flat(q)
    return o
def inbox(f): # does this feature touch the scene
    c=np.array(_flat((f.get('geometry') or {}).get('coordinates',[])),float).reshape(-1,2)
    return bool(len(c) and c[:,0].max()>CB[0] and c[:,0].min()<CB[2] and c[:,1].max()>CB[1] and c[:,1].min()<CB[3]),c
def dates(tag,urls): # when the pictures behind the model were taken
    for u in urls:
        try:
            r=requests.get(u,timeout=240)
            if r.status_code!=200: log('canopy',tag,'no dates file',r.status_code,u); continue
            keep=[]
            for f in r.json().get('features',[]):
                ok,c=inbox(f)
                if ok: keep.append(dict(properties=f.get('properties'),bounds=[float(c[:,0].min()),float(c[:,1].min()),float(c[:,0].max()),float(c[:,1].max())]))
            json.dump(keep,open(OUT+'canopy_%s_dates.json'%tag,'w'),ensure_ascii=False); log('canopy',tag,'date records here',len(keep),str([k['properties'] for k in keep[:3]])[:600]); return
        except Exception: log('canopy',tag,'dates failed',u,traceback.format_exc()[-300:])
def canopy(tag,urls,meta_urls=()):
    acc=None; info=[]
    for u in urls:
        try:
            a,m=warp(u,1.0,CITY); a=np.nan_to_num(a,nan=0.,posinf=0.,neginf=0.); info.append(dict(url=u,**m)); acc=a if acc is None else np.maximum(acc,a); log('canopy',tag,u.split('/')[-1],m['dtype'],m['crs'],m['res'],'nodata',m['nodata'],'max',float(a.max()),'mean',round(float(a.mean()),3),'over 3:',round(float((a>3).mean()),3))
        except Exception: log('canopy',tag,'failed',u,traceback.format_exc()[-500:])
    if acc is None: return False
    k=4. if info[0]['dtype'].startswith('float') else 1.; Image.fromarray(np.clip(np.round(acc*k),0,255).astype('uint8')).save(OUT+'canopy_%s.png'%tag,compress_level=9)
    json.dump(dict(tag=tag,unit_per_value=1/k,note='value x %g = what the source holds (canopy height); grid: 1 m cells, x from %d to %d east, y from %d to %d north of lon %s lat %s, first row is the north edge'%(1/k,CITY[0],CITY[1],CITY[2],CITY[3],LON0,LAT0),sources=info,licence='CC BY 4.0. Meta and World Resources Institute (WRI). High Resolution Canopy Height Maps (CHM). Source imagery for CHM (c) Maxar.'),open(OUT+'canopy_%s.json'%tag,'w'),indent=1)
    dates(tag,meta_urls); return True
def do_canopy():
    qs=sorted({quadkey(lo,la,9) for lo,la in PTS}); log('canopy tiles wanted',qs)
    p1='forests/v1/alsgedi_global_v6_float/'; ok=[u for u in [BASE+p1+'chm/%s.tif'%q for q in qs] if head(u)]; log('canopy v1 found',len(ok))
    if not ok:
        try: k,p=s3ls(BK,p1); log('v1 layout',k[:10],p[:10])
        except Exception: log('v1 list failed',traceback.format_exc()[-300:])
    else: canopy('v1',ok,[BASE+p1+'metadata/%s.geojson'%q for q in qs])
    p2='forests/v2/global/dinov3_global_chm_v2_ml3/'
    try:
        keys,pre=s3ls(BK,p2); log('canopy v2 layout: files',keys[:15],'folders',pre[:25]); tifs=[];other=[];names=set(qs)
        if not keys and not pre:
            for up in('forests/v2/global/','forests/v2/','forests/'):
                k,p=s3ls(BK,up); log('  layout of',up,k[:10],p[:20])
        for k,sz in keys: # an index of tiles, if there is one
            if k.endswith(('.geojson','.json')) and sz<250e6:
                try:
                    hit=[f.get('properties') for f in requests.get(BASE+k,timeout=300).json().get('features',[]) if inbox(f)[0]]; log('  index',k,'tiles here',str(hit[:6])[:500])
                    for h in hit: names.update(str(v) for v in (h or {}).values() if isinstance(v,(str,int)) and 3<len(str(v))<40)
                except Exception: log('  index failed',k,traceback.format_exc()[-200:])
        for sub in [p2]+pre[:14]:
            got=[]
            for nm in sorted(names):
                try: got+=s3ls(BK,sub+nm.split('/')[-1].split('.')[0],delim=None,limit=50)[0]
                except Exception: pass
            if not got and sub!=p2:
                try: k,p=s3ls(BK,sub); log('  layout of',sub,k[:8],p[:8])
                except Exception: pass
            for k,sz in got: (tifs if k.lower().endswith(('.tif','.tiff')) else other).append((k,sz))
        log('canopy v2 tiles',tifs,'other',other[:8]); chm=[k for k,sz in tifs if 'chm' in k.lower().split('/')[-2:][0] or '/chm' in k.lower()] or [k for k,sz in tifs]
        if chm: canopy('v2',[BASE+k for k in chm][:4],[BASE+k for k,sz in other if k.endswith(('.geojson','.json')) and sz<250e6][:3])
    except Exception: log('canopy v2 failed',traceback.format_exc()[-600:])
# ---------------- 2. Sentinel-2
STAC='https://earth-search.aws.element84.com/v1/search'
NAMES=dict(B02='blue',B03='green',B04='red',B08='nir',B11='swir16',B12='swir22',SCL='scl')
def href(it,b):
    a=it['assets'].get(NAMES[b]) or it['assets'].get(b) or {}; h=a.get('href')
    if h and h.startswith('s3://'): p=h[5:].split('/',1); h='https://%s.s3.us-west-2.amazonaws.com/%s'%(p[0],p[1])
    return h
def tile(it): m=re.search(r'_T?(\d\d[A-Z]{3})_',it['id']); return m.group(1) if m else str(it['properties'].get('grid:code'))
def day(it): return it['properties']['datetime'][:10]
def search(bb,dt,cc):
    out=[]
    for col in('sentinel-2-l2a','sentinel-2-c1-l2a'):
        body=dict(collections=[col],bbox=list(bb),datetime=dt,query={'eo:cloud_cover':{'lt':cc}},limit=100); got=[]
        for page in range(8):
            try: r=requests.post(STAC,json=body,timeout=120); r.raise_for_status(); j=r.json()
            except Exception as e: log('search',col,'failed',str(e)[:200]); break
            fs=j.get('features',[]); got+=fs; nx=[l for l in j.get('links',[]) if l.get('rel')=='next']
            if not fs or not nx or not nx[0].get('body'): break
            body={**body,**nx[0]['body']}
        for f in got: f['_col']=col
        log('search',col,len(got),'newest',max([day(f) for f in got],default=None),'tiles',dict(collections.Counter(tile(f) for f in got))); out+=got
    best={}
    for f in out:
        if all(href(f,b) for b in NAMES): best.setdefault((day(f),tile(f)),f)
    return list(best.values())
def do_s2():
    end=time.strftime('%Y-%m-%dT23:59:59Z',time.gmtime()); start=time.strftime('%Y-%m-%dT00:00:00Z',time.gmtime(time.time()-430*86400))
    its=search(CB,start+'/'+end,40); its.sort(key=lambda i:i['properties'].get('eo:cloud_cover',100)); log('sentinel-2 scenes to look at',len(its),start[:10],end[:10]); cand=[]
    for it in its[:70]:
        try:
            scl,_=warp(href(it,'SCL'),20.,CITY,Resampling.nearest); n=scl.size; bad=float(np.isin(scl,(1,3,8,9,10,11)).sum())/n; nod=float((scl==0).sum())/n; p=it['properties']
            log('  ',it['id'],day(it),'cloud',p.get('eo:cloud_cover'),'here: bad %.3f empty %.3f'%(bad,nod))
            if nod<.002: cand.append((bad,it))
        except Exception: log('scl failed',it.get('id'),traceback.format_exc()[-300:])
    cand.sort(key=lambda z:(round(z[0],2),z[1]['properties'].get('eo:cloud_cover',100))); seen=set(); pick=[]
    for bad,it in cand: # one a day, the clearest first, no more than two a month so that the seasons are spread
        d=day(it)
        if d in seen or bad>.12 or sum(1 for _,x in pick if day(x)[:7]==d[:7])>=2: continue
        seen.add(d); pick.append((bad,it))
        if len(pick)>=10: break
    log('sentinel-2 picked',[(i['id'],round(b,4)) for b,i in pick]); meta=[]
    for n,(bad,it) in enumerate(pick):
        try:
            A={}
            for b in('B02','B03','B04','B08','B11','B12'): A[b]=np.clip(np.round(warp(href(it,b),10.,CITY,Resampling.bilinear)[0]),0,65535).astype('uint16')
            A['SCL']=warp(href(it,'SCL'),10.,CITY,Resampling.nearest)[0].astype('uint8'); np.savez_compressed(OUT+'s2_%02d.npz'%n,**A); p=it['properties']
            meta.append(dict(n=n,id=it['id'],collection=it.get('_col'),datetime=p.get('datetime'),cloud=p.get('eo:cloud_cover'),bad_here=bad,tile=tile(it),boa_offset_applied=p.get('earthsearch:boa_offset_applied'),baseline=p.get('s2:processing_baseline'),platform=p.get('platform'),raster=(it['assets'].get('red') or {}).get('raster:bands'),mean={b:float(A[b].mean()) for b in A})); log('  saved',n,it['id'],meta[-1]['boa_offset_applied'],meta[-1]['raster'],{b:round(v) for b,v in meta[-1]['mean'].items()})
        except Exception: log('scene failed',it.get('id'),traceback.format_exc()[-400:])
    # the country around, 40 m cells, from the clearest days; neighbouring tiles of the same day fill each other in
    wide=[]
    try:
        byday=collections.defaultdict(list)
        for cc in(10,25):
            for it in search(bbox(WIDE),start+'/'+end,cc): byday[day(it)].append(it)
            if len(byday)>=3: break
        days=sorted(byday,key=lambda d:(-len({tile(i) for i in byday[d]}),np.mean([i['properties'].get('eo:cloud_cover',100) for i in byday[d]]))); log('wide days',[(d,sorted({tile(i) for i in byday[d]})) for d in days[:8]])
        for d in days[:5]:
            if len(wide)>=2: break
            try:
                W={}
                for b in('B02','B03','B04','B08'):
                    acc=None
                    for it in byday[d]: a=warp(href(it,b),40.,WIDE,Resampling.bilinear,ovr=1)[0]; acc=a if acc is None else np.where(acc>0,acc,a)
                    W[b]=np.clip(np.round(acc),0,65535).astype('uint16')
                np.savez_compressed(OUT+'s2wide_%d.npz'%len(wide),**W); wide.append(dict(n=len(wide),day=d,ids=[i['id'] for i in byday[d]],collection=[i.get('_col') for i in byday[d]],cloud=[i['properties'].get('eo:cloud_cover') for i in byday[d]],boa_offset_applied=[i['properties'].get('earthsearch:boa_offset_applied') for i in byday[d]],raster=(byday[d][0]['assets'].get('red') or {}).get('raster:bands'),filled=float((W['B04']>0).mean()))); log('  wide',d,wide[-1]['ids'],'filled',round(wide[-1]['filled'],3))
            except Exception: log('wide failed',d,traceback.format_exc()[-400:])
    except Exception: log('wide search failed',traceback.format_exc()[-400:])
    json.dump(dict(city=dict(res=10,bounds=CITY,scenes=meta),wide=dict(res=40,bounds=WIDE,days=wide),origin=[LON0,LAT0],note='arrays: first row is the north edge; values are the L2A digital numbers as served (see boa_offset_applied and raster); SCL is the scene classification',licence='Contains modified Copernicus Sentinel data, processed by ESA; served by Element 84 Earth Search (AWS Open Data).'),open(OUT+'s2.json','w'),indent=1)
if __name__=='__main__' and not TEST:
    os.makedirs(OUT,exist_ok=True)
    for f in(do_canopy,do_s2):
        try: f()
        except Exception: log(f.__name__,'failed',traceback.format_exc()[-900:])
    open(OUT+'receipt3.txt','w',encoding='utf8').write('fetched '+time.strftime('%Y-%m-%dT%H:%M:%SZ',time.gmtime())+'\n'+'\n'.join(LOG)+'\n')
