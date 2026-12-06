"""V5.50 independent, bounded official road source extraction.
No runtime publication, no invented gaps, no inferred engineering elevations.
"""
import hashlib,json,pathlib,re,tempfile,urllib.request,urllib.parse,zipfile,time
import geopandas as gpd
from shapely.geometry import box,mapping
from shapely.ops import transform
from pyproj import Transformer

OUT=pathlib.Path("audit-output");OUT.mkdir(exist_ok=True)
URL="https://opdadm.moi.gov.tw/api/v1/no-auth/resource/api/dataset/03D452C9-B893-4C58-A872-A9D73B58F27F/resource/A6E0ECEB-E8D4-4A7D-B47F-AFC48734F69B/download"
SOURCE="https://data.gov.tw/dataset/73232"
REGION=(120.30,22.36,120.91,22.96)
FIELDS=("ROADSEGID","OBJECTID","ROADCLASS1","ROADCLASS2","ROADCODE","ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADALIAS","BRITUNNAME","ROADSTRUCT","COUNTY","UPD_YYYYMM")
TARGETS=("國道3號","台3線","台88線")
BRIDGES=("高屏溪斜張橋","高屏大橋","雙園大橋","里港大橋","萬大大橋")
def norm(v):
    if v is None:return ""
    return str(v).strip().upper().replace("臺","台").replace(" ","")
def explicit(s):
    m=re.fullmatch(r"(國道|國|台省道|省道|台)0*(3|88)(?:號|線)?",norm(s))
    if not m:return None
    k,n=m.groups()
    if k in ("國道","國"):return TARGETS[0] if n=="3" else None
    return TARGETS[1] if n=="3" else TARGETS[2]
def classify(v):
    cls=norm(v.get("ROADCLASS1"))
    code=re.sub(r"\.0$","",norm(v.get("ROADCODE")))
    if code.isdigit():code=code.zfill(4)
    direct=explicit(v.get("ROADNUM"))
    bycode=None
    if code=="0030":bycode=TARGETS[0] if cls in ("HW","HU") else TARGETS[1] if cls in ("1W","1U") else None
    if code=="0880" and cls=="1E":bycode=TARGETS[2]
    families={TARGETS[0]:("HW","HU"),TARGETS[1]:("1W","1U"),TARGETS[2]:("1E",)}
    if direct and ((cls and cls not in families[direct]) or (bycode and direct!=bycode)):return None,"conflict"
    if direct and re.fullmatch(r"\d{4}",code) and code!=("0880" if direct==TARGETS[2] else "0030"):return None,"conflict"
    if direct or bycode:return direct or bycode,"explicit" if direct else "class-code"
    return None,"unmatched"
def bridge(v):
    name=norm(v.get("BRITUNNAME"))
    if name=="高屏溪斜張大橋":name=BRIDGES[0]
    return name if name in BRIDGES else None
def structure(v):
    raw=re.sub(r"\.0$","",norm(v.get("ROADSTRUCT")))
    # ROADSTRUCT may not exist in the open ROAD archive; use documented
    # ROADCLASS2 mapping only for the explicit highway subclasses below.
    known={"0":"surface","1":"bridge","2":"tunnel","3":"ramp","4":"elevated","5":"ford","6":"underground"}
    if raw in known:return known[raw],"ROADSTRUCT"
    cls2=norm(v.get("ROADCLASS2"))
    lookup={"9420101":"surface","9420102":"elevated","9420103":"surface","9420104":"elevated","9420201":"surface","9420202":"elevated"}
    if cls2 in lookup:return lookup[cls2],"ROADCLASS2"
    return "unknown","missing"
def pieces(g):
    if g.geom_type=="LineString":yield g
    elif hasattr(g,"geoms"):
        for p in g.geoms:yield from pieces(p)
def selftest():
    for v,result in [({"ROADNUM":"國3","ROADCLASS1":"HW","ROADCODE":"0030"},TARGETS[0]),({"ROADNUM":"臺3","ROADCLASS1":"1W","ROADCODE":"0030"},TARGETS[1]),({"ROADNUM":"台88","ROADCLASS1":"1E","ROADCODE":"0880"},TARGETS[2]),({"ROADCODE":"0030","ROADCLASS1":"1W"},TARGETS[1]),({"ROADCODE":"0030"},None),({"ROADNUM":"國3","ROADCLASS1":"1W"},None),({"ROADCODE":"003A","ROADCLASS1":"HW"},None)]:
        assert classify(v)[0]==result,(v,result)
    assert structure({"ROADCLASS2":"9420102"})==("elevated","ROADCLASS2")
    assert structure({})==("unknown","missing")
    assert bridge({"BRITUNNAME":"雙園大橋"})=="雙園大橋"
    assert bridge({"ROADNAME":"雙園大橋"}) is None
selftest()
def run():
    receipt={"source":SOURCE,"url":URL,"boundsWGS84":REGION,"status":"candidate_only","routes":{},"bridges":{},"notes":["Rectangle includes adjacent Kaohsiung; not county-only mileage.","Independent source segments, not connected paths or driving topology.","No verified elevation or bridge structure dimensions."]}
    with tempfile.TemporaryDirectory() as temp:
        path=pathlib.Path(temp)/"roads.zip"
        h=hashlib.sha256();n=0;started=time.monotonic()
        req=urllib.request.Request(URL,headers={"User-Agent":"Pingtung road source review / public GIS"})
        with urllib.request.urlopen(req,timeout=25) as r,path.open("wb") as w:
            if urllib.parse.urlsplit(r.geturl()).scheme!="https" or not urllib.parse.urlsplit(r.geturl()).hostname.endswith(".gov.tw"):raise ValueError("unexpected redirect")
            receipt["finalUrl"]=r.geturl()
            while True:
                b=r.read(1024*1024)
                if not b:break
                n+=len(b)
                if n>160*1024*1024 or time.monotonic()-started>180:raise ValueError("download bound")
                h.update(b);w.write(b)
        receipt.update(bytes=n,archiveSha256=h.hexdigest())
        with zipfile.ZipFile(path) as z:
            if sum(v.file_size for v in z.infolist())>1024**3:raise ValueError("archive expansion bound")
            members=[v.filename for v in z.infolist() if v.filename.lower().endswith(".shp")]
        if not members:raise ValueError("no official shapefile")
        forward=Transformer.from_crs(4326,3826,always_xy=True).transform
        backward=Transformer.from_crs(3826,4326,always_xy=True).transform
        focus=transform(forward,box(*REGION));features=[];seen=set();observed=set();counts={k:{"segments":0,"lengthM":0,"structures":{}} for k in TARGETS+BRIDGES};reasons={}
        for member in members:
            frame=gpd.read_file(f"zip://{path.resolve()}!{member}")
            if frame.crs is None:raise ValueError("missing source CRS")
            observed.update(map(str,frame.columns));frame=frame.to_crs(3826)
            frame=frame[frame.geometry.notna() & frame.geometry.intersects(focus)]
            for idx,row in frame.iterrows():
                v={str(k).upper():norm(val) for k,val in row.items() if k!="geometry"}
                code,why=classify(v);name=bridge(v)
                reasons[why]=reasons.get(why,0)+1
                kind,basis=structure(v)
                if name and kind in ("surface","tunnel","ford","underground"):name=None
                for part in pieces(row.geometry.intersection(focus)):
                    if part.length<.5:continue
                    reduced=part.simplify(6,preserve_topology=True)
                    if reduced.geom_type!="LineString" or reduced.hausdorff_distance(part)>6.01:continue
                    coords=[[round(x,7),round(y,7)] for x,y,*_ in transform(backward,reduced).coords]
                    if len(coords)<2:continue
                    for label in (code,name):
                        if not label:continue
                        key=(label,tuple(map(tuple,coords)))
                        if key in seen:continue
                        seen.add(key)
                        rec=counts[label];rec["segments"]+=1;rec["lengthM"]+=part.length;rec["structures"][kind]=rec["structures"].get(kind,0)+1
                        features.append({"type":"Feature","properties":{"name":label,"structure":kind,"structureBasis":basis,"classification":why,"sourceId":v.get("ROADSEGID") or v.get("OBJECTID") or str(idx),"fields":{k:v[k] for k in FIELDS if k in v},"status":"horizontal-source-only"},"geometry":{"type":"LineString","coordinates":coords}})
        for k,rec in counts.items():
            rec["lengthM"]=round(rec["lengthM"],2);rec["status"]="source_edges" if rec["segments"] else "unresolved"
            receipt["routes" if k in TARGETS else "bridges"][k]=rec
        receipt.update(observedFields=sorted(observed),classificationReasons=reasons,sourceMembers=members)
        output=OUT/"v550-road-bridge-candidates.geojson"
        output.write_text(json.dumps({"type":"FeatureCollection","features":features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
        receipt["geometrySha256"]=hashlib.sha256(output.read_bytes()).hexdigest()
        (OUT/"v550-road-bridge-review.json").write_text(json.dumps(receipt,ensure_ascii=False,indent=2),encoding="utf-8")
        print("V550_ROAD_RECEIPT "+json.dumps(receipt,ensure_ascii=False,separators=(",",":")),flush=True)
        # Bounded log chunks allow review through the connector without ZIP access.
        for key in TARGETS+BRIDGES:
            paths=[{"p":f["geometry"]["coordinates"],"s":f["properties"]["structure"],"b":f["properties"]["structureBasis"],"id":f["properties"]["sourceId"]} for f in features if f["properties"]["name"]==key]
            for i in range(0,len(paths),20):
                print("V550_ROAD_PARTS "+json.dumps({"name":key,"offset":i,"total":len(paths),"parts":paths[i:i+20]},ensure_ascii=False,separators=(",",":")),flush=True)
        if not all(counts[k]["segments"] for k in (TARGETS[0],TARGETS[2])):raise ValueError("missing national 3 or provincial 88 source edges")
if __name__=="__main__":run()
