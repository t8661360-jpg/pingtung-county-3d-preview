# One-off: open building footprints and places (Overture) and freely licensed street photos (Wikimedia Commons) for Pingtung City
import json,os,re,sys,time,gzip,io,subprocess,html,urllib.parse,collections,traceback
import requests
from PIL import Image,ImageDraw
BB=(120.430,22.625,120.550,22.725); OUT='data/'; os.makedirs(OUT+'photo',exist_ok=True); LOG=[]
def log(*a): s=' '.join(str(x) for x in a); print(s,flush=True); LOG.append(s)
# ---------------- Overture
def fallback(t,f): # straight from the public bucket when the command line tool does not work
    try:
        import duckdb; x=requests.get('https://overturemaps-us-west-2.s3.amazonaws.com/?list-type=2&prefix=release/&delimiter=/',timeout=60).text; rel=sorted(re.findall(r'<Prefix>release/([^/<]+)/</Prefix>',x))[-1]; th={'building':'buildings','building_part':'buildings','place':'places','address':'addresses'}[t]; log('fallback',t,rel)
        c=duckdb.connect(); c.execute("INSTALL spatial; LOAD spatial; INSTALL httpfs; LOAD httpfs; SET s3_region='us-west-2'"); R=c.execute("SELECT * EXCLUDE (geometry), ST_AsGeoJSON(geometry) AS g FROM read_parquet('s3://overturemaps-us-west-2/release/%s/theme=%s/type=%s/*',hive_partitioning=1) WHERE bbox.xmin<%f AND bbox.xmax>%f AND bbox.ymin<%f AND bbox.ymax>%f"%(rel,th,t,BB[2],BB[0],BB[3],BB[1])); col=[d[0] for d in R.description]
        with open(f,'w',encoding='utf8') as o:
            for r in R.fetchall(): q=dict(zip(col,r)); g=json.loads(q.pop('g')); o.write(json.dumps(dict(type='Feature',geometry=g,properties=q),ensure_ascii=False,default=str)+'\n')
    except Exception: log('fallback failed',traceback.format_exc()[-600:])
def overture():
    for t in ('building','building_part','place','address'):
        f='/tmp/ov-%s.geojsonl'%t
        for k in range(3):
            r=subprocess.run(['overturemaps','download','--bbox=%s,%s,%s,%s'%BB,'-f','geojsonseq','--type='+t,'-o',f],capture_output=True,text=True)
            if r.returncode==0 and os.path.exists(f): break
            log('overture',t,'try',k,r.returncode,r.stderr[-300:]); time.sleep(5)
        if not os.path.exists(f): fallback(t,f)
        if not os.path.exists(f): continue
        n=0; src=collections.Counter(); hgt=0
        with open(f,encoding='utf8') as a, gzip.open(OUT+'ov-%s.geojsonl.gz'%t,'wt',encoding='utf8',compresslevel=9) as b:
            for l in a:
                l=l.strip().lstrip('\x1e')
                if not l: continue
                q=json.loads(l); p=q.get('properties',{}); n+=1
                for s in p.get('sources') or []: src[s.get('dataset')]+=1
                hgt+=1 if p.get('height') or p.get('num_floors') else 0; b.write(json.dumps(q,ensure_ascii=False,separators=(',',':'))+'\n')
        log('overture',t,n,dict(src),'with height',hgt)
# ---------------- Commons
S=requests.Session(); S.headers['User-Agent']='PingtungSceneData/1.0 (https://github.com/t8661360-jpg/pingtung-county-3d-preview; one-off)'
API='https://commons.wikimedia.org/w/api.php'
def api(**k):
    k.update(format='json',formatversion=2,maxlag=5)
    for i in range(6):
        try:
            r=S.get(API,params=k,timeout=60); 
            if r.status_code==200:
                j=r.json()
                if 'error' in j and j['error'].get('code')=='maxlag': time.sleep(4); continue
                return j
        except Exception as e: log('api',e)
        time.sleep(3+i*3)
    return {}
BAD0=re.compile(r'選舉|競選|參訪|致詞|合影|典禮|開幕|遊行|表演|記者|婚|空軍|陸軍|國軍|軍機|軍人|基地|飛機|機場|戰機|戰車|portrait|people|politic|election|president|minister|ceremony|concert|festival|parade|wedding|soldier|army|air ?force|air base|airport|aircraft|airplane|logo|map of|maps of|地圖|flag|coat of arms|seal of|alumni|births|deaths|players|food|dish|料理|bus route|locomotive|EMU|DMU|E\d{3}|EMC|train at|列車',re.I)
PERSON=re.compile(r'總統|縣長|議員|立委|市長|主席|mayor'); HOUSE=re.compile(r'官邸|公館|故居|之屋|宿舍|眷村|residence|house',re.I)
class _B:
    def search(s,t): return BAD0.search(t) or (PERSON.search(t) and not HOUSE.search(t))
BAD=_B()
GOOD=re.compile(r'路|街|巷|站|宮|廟|殿|市場|夜市|公園|館|大樓|百貨|縣政府|議會|學校|國小|國中|高中|書院|教堂|醫院|橋|溪|村|屋|宅|店|樓|building|road|street|station|temple|park|library|school|hall|market|store|house|village|church|hospital|bridge|plaza|mall|museum|center|centre',re.I)
def cats(root,depth,cap=1200):
    seen={};q=[(root,0)];files={}
    while q and len(files)<cap:
        c,d=q.pop(0)
        if c in seen: continue
        seen[c]=1; cont={}
        while True:
            j=api(action='query',list='categorymembers',cmtitle=c,cmlimit=500,cmtype='file|subcat',**cont)
            for m in j.get('query',{}).get('categorymembers',[]):
                if m['ns']==14:
                    if d<depth and not BAD.search(m['title']): q.append((m['title'],d+1))
                else: files.setdefault(m['title'],c)
            cont=j.get('continue') or {}
            if not cont: break
        time.sleep(.1)
    return files
def geo(lat,lon,r):
    j=api(action='query',list='geosearch',gscoord='%s|%s'%(lat,lon),gsradius=r,gsnamespace=6,gslimit=500); return {m['title']:'geo' for m in j.get('query',{}).get('geosearch',[])}
def search(q,n):
    j=api(action='query',list='search',srnamespace=6,srsearch=q+' filetype:bitmap',srlimit=n); return {m['title']:'search '+q for m in j.get('query',{}).get('search',[])}
def info(titles):
    T=list(titles); R={}
    for i in range(0,len(T),40):
        j=api(action='query',titles='|'.join(T[i:i+40]),prop='imageinfo|coordinates|categories',iiprop='url|size|mime|extmetadata|user|timestamp',iiurlwidth=1920,cllimit=500,colimit=500,iiextmetadatafilter='Artist|LicenseShortName|LicenseUrl|ImageDescription|DateTimeOriginal|UsageTerms|Credit|AttributionRequired')
        for p in j.get('query',{}).get('pages',[]):
            if not p.get('imageinfo'): continue
            f=p['imageinfo'][0]; m={k:re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>','',str(v.get('value','')))))[:300] for k,v in (f.get('extmetadata') or {}).items()}; c=(p.get('coordinates') or [{}])[0]
            R[p['title']]=dict(w=f['width'],h=f['height'],mime=f['mime'],url=f['url'],thumb=f.get('thumburl') or f['url'],page=f.get('descriptionurl'),user=f.get('user'),meta=m,lat=c.get('lat'),lon=c.get('lon'),cats=[q['title'][9:] for q in p.get('categories',[])])
        time.sleep(.2)
    return R
def free(m): l=(m.get('LicenseShortName') or '').lower(); return any(k in l for k in('cc by','cc0','cc-by','public domain','pd','gfdl','attribution','ogdl','fal')) and 'nc' not in l and 'nd' not in l
def grab(u):
    for i in range(4):
        try:
            r=S.get(u,timeout=90)
            if r.status_code==200: return r.content
            if r.status_code==429: time.sleep(15)
        except Exception as e: log('get',e)
        time.sleep(2+2*i)
def commons():
    A={}
    for c,d in(('Category:Pingtung City',4),('Category:Streets in Pingtung',2),('Category:Roads in Pingtung County',1),('Category:Pingtung Station',1),('Category:Pingtung Railway Station',1)): 
        f=cats(c,d); log(c,len(f)); [A.setdefault(k,v) for k,v in f.items()]
    g=geo(22.6735,120.487,3500); log('geosearch',len(g)); [A.setdefault(k,v) for k,v in g.items()]
    for q in('屏東市 路','屏東市 街','屏東 民族路 夜市','屏東車站','屏東 慈鳳宮','屏東公園','屏東縣立圖書館','勝利星村','勝利新村 屏東','屏東縣政府','屏東 中央市場','屏東 太平洋百貨','萬年溪 屏東','Pingtung City street','Pingtung night market'):
        f=search(q,40); [A.setdefault(k,v) for k,v in f.items()]
    B={}
    for c,d in(('Category:Townhouses in Taiwan',2),('Category:Apartment buildings in Taiwan',1),('Category:Apartment buildings in Taipei',0),('Category:Residential buildings in Kaohsiung',2),('Category:Residential buildings in Tainan',2),('Category:Arcades in Taiwan',2),('Category:Arcades in Taipei City',0),('Category:Shophouses in Taiwan',1),('Category:Buildings in Pingtung County',1),('Category:Streets in Kaohsiung',1),('Category:Window grilles in Taiwan',1),('Category:Alleys in Taiwan',1)):
        f=cats(c,d,300); log(c,len(f)); [B.setdefault(k,v) for k,v in f.items() if k not in A]
    for q in('透天厝','透天 街屋','老公寓','鐵窗花 公寓','騎樓 機車','頂樓加蓋','鐵皮屋','高雄 街道 住宅','台南 巷弄 住宅','屏東 街屋','潮州鎮 街道','東港鎮 街道','Taiwan townhouse street','Taiwan apartment building facade','Taiwan residential alley scooters','Taiwan street shop signs'):
        f=search(q,40); [B.setdefault(k,v) for k,v in f.items() if k not in A]
    A={k:v for k,v in A.items() if not BAD.search(k)}; B={k:v for k,v in B.items() if not BAD.search(k)}; log('candidates',len(A),len(B))
    I=info(A); J=info(B); IDX={}
    ok=lambda t,q:q['mime'] in('image/jpeg','image/png') and free(q['meta']) and min(q['w'],q['h'])>=900 and not any(BAD.search(c) for c in q['cats'] if not re.search(r'CC|Self|Uploaded|Photograph|Files|Taken|Pages',c))
    def rank(D,src,cap,per):
        G=collections.defaultdict(list)
        for t in sorted(D,key=lambda t:(0 if GOOD.search(t) or any(GOOD.search(c) for c in D[t]['cats']) else 1,-min(D[t]['w'],3000),t)):
            if ok(t,D[t]): G[src[t]].append(t)
        lim=lambda s:140 if s=='Category:Pingtung City' else 90 if s=='geo' else 30 if s in('Category:Streets in Pingtung','Category:Roads in Pingtung County') else per; w=lambda s:4 if s=='Category:Pingtung City' else 3 if s=='geo' else 2 if 'in Pingtung' in s else 1
        P={s:L[:lim(s)] for s,L in G.items()}; O=[]
        while len(O)<cap and any(P.values()):
            for s in sorted(P):
                for _ in range(w(s)):
                    if P[s]: O.append(P[s].pop(0))
        log('groups',{s:len(L) for s,L in sorted(G.items(),key=lambda q:-len(q[1]))[:60]}); return O[:cap]
    LA=rank(I,A,190,6); LB=rank(J,B,110,7); log('chosen',len(LA),len(LB)); tot=0; k=0
    for grp,L,D,mx,lim,ql in(('p',LA,I,1500,33e6,68),('f',LB,J,1600,49e6,72)):
        for t in L:
            if tot>lim: break
            b=grab(D[t]['thumb']); 
            if not b: continue
            try: im=Image.open(io.BytesIO(b)).convert('RGB')
            except Exception as e: log('bad image',t,e); continue
            im.thumbnail((mx,mx),Image.LANCZOS); n='%s%03d'%(grp,k); k+=1; f=OUT+'photo/%s.webp'%n; im.save(f,quality=ql,method=6); tot+=os.path.getsize(f); IDX[n]=dict(title=t,size=im.size,src=(A.get(t) or B.get(t)),**{a:D[t][a] for a in('w','h','page','user','meta','lat','lon','cats')}); time.sleep(.25)
    log('photos',len(IDX),'bytes',tot)
    json.dump(IDX,open(OUT+'photos.json','w'),ensure_ascii=False,indent=0)
    rest=[(t,D[t]) for D,L in((I,set(LA)),(J,set(LB))) for t in D if t not in L and D[t]['mime']=='image/jpeg' and free(D[t]['meta'])]; json.dump({t:dict(page=q['page'],w=q['w'],h=q['h'],lic=q['meta'].get('LicenseShortName'),by=q['meta'].get('Artist')) for t,q in rest},open(OUT+'more.json','w'),ensure_ascii=False,indent=0); log('not taken',len(rest))
for f in(overture,commons):
    try: f()
    except Exception: log(f.__name__,traceback.format_exc()[-1500:])
open(OUT+'receipt2.txt','w').write('\n'.join(LOG)+'\n')
