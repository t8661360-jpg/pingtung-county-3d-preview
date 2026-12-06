"""Extract candidate route segments from named official road centerlines.
No unbounded snapping, no invented shortcut, no auto-publish. Only source
edges and <=2 m endpoint joins are allowed; verified anchors preserved."""
import json, math, pathlib, runpy, networkx as nx
import shapely
from shapely.geometry import Point, LineString, box
from shapely.ops import transform, unary_union
from scipy.spatial import cKDTree
from pyproj import Transformer
m=runpy.run_path("scripts/official-gis-comparison.py")
OUT=pathlib.Path("audit-output")
records,metadata=m["load"]("roads")
model=m["model"]
metric=m["metric"]
back=Transformer.from_crs(3826,4326,always_xy=True).transform
to_metric=m["to_metric"]
def load_js(file,key):
    text=pathlib.Path("scenic-v30",file).read_text(encoding="utf-8")
    import re
    return json.loads(re.search(r"export const "+key+r"=Object\.freeze\(([^\n]+)\);",text)[1])
dong=load_js("donggang-province1-centerline.js","DONGGANG_PROVINCE1")["road"]
lin=load_js("linbian-road17-centerline.js","LINBIAN_ROAD")["road"]
def select(n):
    return [g for row,g in records if any(m["route_number"](m["attr"](row,k))==n for k in ("ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADCODE")) and g.geom_type in ("LineString","MultiLineString")]
def pieces(g):
    if g.geom_type=="LineString":yield g
    elif hasattr(g,"geoms"):
        for x in g.geoms:yield from pieces(x)
def network(n,bounds):
    local=metric(box(*bounds));lines=[p for g in select(n) for p in pieces(g.intersection(local)) if p.length>.05]
    G=nx.Graph();ends=set()
    for line in lines:
        coords=[(round(x,2),round(y,2)) for x,y,*_ in line.coords]
        ends.update((coords[0],coords[-1]))
        for a,b in zip(coords,coords[1:]):
            d=math.dist(a,b)
            if d>0:G.add_edge(a,b,weight=d,join=False)
    # Only small endpoint rounding gaps may be joined. No shortcut across an
    # unresolved intersection, disconnected lane or river.
    ends=list(ends)
    for i,j in cKDTree(ends).query_pairs(2.0):
        a,b=ends[i],ends[j]
        if a!=b and not G.has_edge(a,b):G.add_edge(a,b,weight=math.dist(a,b),join=True)
    return G,unary_union(lines)
def route(n,start,end,bounds,start_limit=4000,end_limit=50,exact_start=False,exact_end=False):
    G,source=network(n,bounds)
    nodes=list(G);tree=cKDTree(nodes)
    p,q=to_metric(*start),to_metric(*end)
    k=min(20,len(nodes));da,ia=tree.query(p,k=k);db,ib=tree.query(q,k=k)
    starts=[(float(d),nodes[int(i)]) for d,i in zip(da,ia) if d<=start_limit]
    ends=[(float(d),nodes[int(i)]) for d,i in zip(db,ib) if d<=end_limit]
    if not starts or not ends:raise ValueError("source endpoints not matched within bounded tolerances")
    best=None
    for ds,a in starts:
        dist,paths=nx.single_source_dijkstra(G,a,weight="weight")
        for de,b in ends:
            if b not in dist:continue
            # Prefer source endpoints; don't shorten by moving to a far vertex.
            cost=dist[b]+10*(ds+de)
            if best is None or cost<best[0]:best=(cost,ds,de,paths[b])
    if not best:raise ValueError("no connected official road path")
    _,ds,de,nodes=best
    line=LineString(nodes)
    if line.length<100:raise ValueError("route unexpectedly short")
    joins=sum(G[a][b].get("join",False) for a,b in zip(nodes,nodes[1:]))
    coords=[list(back(x,y)) for x,y in line.simplify(6,preserve_topology=False).coords]
    coords=[[round(x,7),round(y,7)] for x,y in coords]
    if exact_start:
        if ds>25:raise ValueError("verified start join exceeds 25m")
        coords[0]=start
    if exact_end:
        if de>25:raise ValueError("verified end join exceeds 25m")
        coords[-1]=end
    stats=m["distances"](coords,unary_union(select(n)))
    if stats["maxM"]>30:raise ValueError("candidate deviates from official route")
    return {"points":coords,"lengthM":round(line.length,1),"startSnapM":round(ds,2),"endSnapM":round(de,2),"endpointJoins":joins,"distance":stats}
result={"source":"NLSC road SHP 1150409 or newer as recorded in metadata","metadata":metadata,"status":"candidate_only","segments":{}}
jobs=[
 ("tai1North",1,[120.455,22.681],dong[0],(120.41,22.60,120.59,22.73),4000,25,False,True),
 ("tai17North",17,[120.443,22.517],lin[0],(120.40,22.42,120.54,22.57),4000,25,False,True),
 ("tai17South",17,lin[-1],[120.603,22.421],(120.53,22.37,120.63,22.45),25,4000,True,False)
]
for name,*args in jobs:
    try:
        r=route(*args);result["segments"][name]=r
    except Exception as e:result["segments"][name]={"error":str(e)}
(OUT/"road-candidates.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
for name,r in result["segments"].items():
    print("ROAD_CANDIDATE "+name+" "+json.dumps(r,ensure_ascii=False,separators=(",",":")))


# V5.21: source-only network candidates for county-wide review. Never bridge an
# unknown gap, infer an at-grade junction from geometry, or modify game files.
from shapely.geometry import mapping
network_review={"source":"https://data.gov.tw/dataset/73232","metadata":metadata,"status":"candidate_only","crs":"EPSG:4326","metricCRS":"EPSG:3826","routes":{}}
try:
    town_rows,town_meta=m["load"]("towns")
    county=unary_union([g for _,g in town_rows])
    review_area=county.buffer(200)
    features=[]
    for number in (1,9,17,22,24,26,27,88):
        route_lines=[p for g in select(number) for p in pieces(g.intersection(review_area)) if p.length>.05]
        network_review["routes"][str(number)]={"segments":len(route_lines),"summedLaneLengthM":round(sum(p.length for p in route_lines),1),"status":"source_edges" if route_lines else "missing"}
        for p in route_lines:
            features.append({"type":"Feature","properties":{"route":number,"status":"official_source_edge_not_game_alignment"},"geometry":mapping(transform(back,p))})
    (OUT/"county-road-source-candidates.geojson").write_text(json.dumps({"type":"FeatureCollection","features":features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    network_review["townMetadata"]=town_meta
    network_review["coverageNote"]="200 m buffer of administrative polygons; source lanes may overlap; no continuity, access, coastline or route completeness claim"
except Exception as e:
    network_review["networkError"]=str(e)
# The old target was a sketch point, not the actual Shui-diliao junction.
# Use only degree-one source vertices near source Tai 1, away from clip edges.
# Preserve alternatives for manual EMAP / road junction verification.
try:
    bounds=(120.55,22.37,120.64,22.45)
    graph,_=network(17,bounds)
    clip=metric(box(*bounds))
    tai1=unary_union(select(1))
    choices=[]
    for node,degree in graph.degree:
        point=Point(node)
        if degree!=1 or clip.boundary.distance(point)<30 or tai1.distance(point)>25:
            continue
        ll=list(back(*node))
        if not (120.57<=ll[0]<=120.62 and 22.38<=ll[1]<=22.43):
            continue
        try:
            candidate=route(17,lin[-1],ll,bounds,25,2,True,False)
            candidate["tai1ProximityM"]=round(tai1.distance(point),2)
            candidate["terminalNodeWGS84"]=[round(v,7) for v in ll]
            choices.append(candidate)
        except ValueError:
            continue
    network_review["tai17Tai1Terminus"]={"status":"junction_candidates_not_verified" if choices else "unresolved","officialRouteList":"https://www.thb.gov.tw/News.aspx?PageSize=10&n=455&page=6&sms=13741","candidates":sorted(choices,key=lambda x:(x["tai1ProximityM"],-x["lengthM"]))[:12],"note":"Source-edge proximity alone cannot prove a connected at-grade junction; no automatic geometry change."}
except Exception as e:
    network_review["tai17Tai1Terminus"]={"status":"unresolved","error":str(e)}
(OUT/"county-road-network-review.json").write_text(json.dumps(network_review,ensure_ascii=False,indent=2),encoding="utf-8")
print("COUNTY_ROAD_NETWORK_REVIEW "+json.dumps(network_review,ensure_ascii=False,separators=(",",":")))


# Targeted source receipts for the missing Donggang/Yanpu waterfront.
# The fishing-port jurisdiction is not a water polygon. OSM is a separate
# ODbL reference, not automatically applied to gameplay or government data.
import urllib.request, urllib.parse, hashlib, zipfile, xml.etree.ElementTree as ET
port_report={"status":"candidate_only","officialPortIndex":"https://data.moa.gov.tw/api/FileToJson.ashx?DataId=J50&DataTable=OpenDataList","officialDataset":"https://data.gov.tw/dataset/174140","license":"https://data.gov.tw/license","osmLicense":"https://www.openstreetmap.org/copyright","market":{"coordinate":[120.44256,22.467916],"source":"https://www.dbnsa.gov.tw/zh-tw/attraction/AttractionPage?a=256"}}
def bounded_get(url,limit,hosts):
    parsed=urllib.parse.urlparse(url)
    if parsed.scheme!="https" or parsed.hostname not in hosts:raise ValueError("unapproved source")
    req=urllib.request.Request(url,headers={"User-Agent":"Pingtung map geographic review (bounded public-data query)"})
    with urllib.request.urlopen(req,timeout=25) as res:
        if urllib.parse.urlparse(res.geturl()).hostname not in hosts:raise ValueError("unexpected redirect")
        body=res.read(limit+1)
    if len(body)>limit:raise ValueError("download exceeds bound")
    return body
try:
    hostset={"data.moa.gov.tw","www.fa.gov.tw","wm.moa.gov.tw","www.moa.gov.tw"}
    payload=bounded_get(port_report["officialPortIndex"],2*1024*1024,hostset)
    index=json.loads(payload.decode("utf-8-sig"))
    port_report["officialIndexReceipt"]={"bytes":len(payload),"sha256":hashlib.sha256(payload).hexdigest()}
    def metadata_records(obj):
        if isinstance(obj,dict):
            if "FileName" in obj and "FileUrl" in obj:yield obj
            for v in obj.values():yield from metadata_records(v)
        elif isinstance(obj,list):
            for v in obj:yield from metadata_records(v)
    entries=list(metadata_records(index));port_report["publishedFiles"]=entries[:20]
    shp=[r for r in entries if "shp" in str(r["FileName"]).lower() and "114.06" in str(r["FileName"])]
    if len(shp)!=1:raise ValueError("unambiguous published SHP V114.06 not found")
    url=str(shp[0]["FileUrl"]);u=urllib.parse.urlsplit(url);url=urllib.parse.urlunsplit((u.scheme,u.netloc,urllib.parse.quote(urllib.parse.unquote(u.path),safe="/()"),urllib.parse.quote(u.query,safe="=&%+,:;/?"),""))
    raw=bounded_get(url,12*1024*1024,hostset);path=OUT/"ports.zip";path.write_bytes(raw)
    if not zipfile.is_zipfile(path):raise ValueError("port source is not ZIP")
    with zipfile.ZipFile(path) as z:
        members=[x for x in z.namelist() if x.lower().endswith(".shp")]
        if not members or sum(m.file_size for m in z.infolist())>80*1024*1024:raise ValueError("invalid port archive")
    import geopandas as gpd
    features=[]
    for member in members:
        frame=gpd.read_file(f"zip://{path.resolve()}!{member}",encoding="UTF-8")
        if frame.crs is None:raise ValueError("port SHP has no CRS")
        crs=str(frame.crs);frame=frame.to_crs(4326)
        for _,row in frame.iterrows():
            if row.geometry is None or row.geometry.is_empty or not row.geometry.intersects(box(120.42,22.44,120.47,22.50)):continue
            features.append({"type":"Feature","properties":{"sourceCRS":crs,"status":"port_jurisdiction_not_water","attributes":{str(k):str(v) for k,v in row.items() if k!="geometry"}},"geometry":mapping(row.geometry)})
    port_report["officialPortArchive"]={"url":url,"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest(),"features":len(features),"members":members}
    (OUT/"donggang-yanpu-port-reference.geojson").write_text(json.dumps({"type":"FeatureCollection","features":features},ensure_ascii=False),encoding="utf-8")
except Exception as e:port_report["officialPortError"]=str(e)
try:
    url="https://api.openstreetmap.org/api/0.6/map?bbox=120.425,22.451,120.471,22.492"
    raw=bounded_get(url,28*1024*1024,{"api.openstreetmap.org"})
    root=ET.fromstring(raw)
    nodes={n.attrib["id"]:[float(n.attrib["lon"]),float(n.attrib["lat"])] for n in root.findall("node")}
    features=[];ways={}
    for w in root.findall("way"):
        tags={t.attrib["k"]:t.attrib["v"] for t in w.findall("tag")}
        ids=[n.attrib["ref"] for n in w.findall("nd")]
        if len(ids)<2 or any(i not in nodes for i in ids):continue
        pts=[nodes[i] for i in ids];way={"id":w.attrib["id"],"version":w.attrib.get("version"),"timestamp":w.attrib.get("timestamp"),"tags":tags,"coordinates":pts};ways[way["id"]]=way
        if tags.get("natural") in ("water","coastline") or tags.get("waterway") in ("river","riverbank","canal","stream") or tags.get("man_made") in ("pier","breakwater","groyne") or "bridge" in tags or any(n in tags.get("name","") for n in ("華僑","鹽埔","東港漁港","東港大橋","進德大橋")):
            features.append(way)
    relations=[]
    for rel in root.findall("relation"):
        tags={t.attrib["k"]:t.attrib["v"] for t in rel.findall("tag")}
        if tags.get("natural")!="water" and tags.get("waterway") not in ("riverbank","river"):continue
        members=[{"type":m.attrib["type"],"ref":m.attrib["ref"],"role":m.attrib.get("role",""),"way":ways.get(m.attrib["ref"]) if m.attrib["type"]=="way" else None} for m in rel.findall("member")]
        relations.append({"id":rel.attrib["id"],"version":rel.attrib.get("version"),"timestamp":rel.attrib.get("timestamp"),"tags":tags,"members":members})
    out={"source":url,"attribution":"© OpenStreetMap contributors","license":"https://www.openstreetmap.org/copyright","crs":"EPSG:4326","status":"candidate_only","ways":features,"relations":relations}
    (OUT/"donggang-yanpu-osm-waterfront.json").write_text(json.dumps(out,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    port_report["osmReceipt"]={"url":url,"bytes":len(raw),"sha256":hashlib.sha256(raw).hexdigest(),"ways":len(features),"relations":len(relations),"note":"Relations may be incomplete at bounding box; no polygon accepted without validation."}
except Exception as e:port_report["osmError"]=str(e)
(OUT/"donggang-yanpu-source-receipts.json").write_text(json.dumps(port_report,ensure_ascii=False,indent=2),encoding="utf-8")
print("DONGGANG_YANPU_SOURCES "+json.dumps(port_report,ensure_ascii=False,separators=(",",":")))


# V5.45 county roads: exact route identifiers, independently archived.
# The suffix 甲 is significant; never coalesce 200 and 200甲 or join gaps.
import re
county_route_review={"status":"candidate_only","source":"https://data.gov.tw/dataset/73232","metadata":metadata,"routes":{}}
try:
    def county_route_code(value):
        s=str(value or "").strip().upper().replace("臺","台").replace(" ","")
        match=re.fullmatch(r"(?:縣道|縣|COUNTY)?0*(200)(?:\\.0)?(甲|A)?線?",s)
        return ("200甲" if match.group(2) else "200") if match else None
    county_features=[]
    for code in ("200","200甲"):
        lines=[part for row,g in records if any(county_route_code(m["attr"](row,k))==code for k in ("ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADCODE")) for part in pieces(g) if part.length>.05]
        county_route_review["routes"][code]={"status":"source_edges" if lines else "missing","segments":len(lines),"summedLaneLengthM":round(sum(p.length for p in lines),1)}
        for p in lines:
            county_features.append({"type":"Feature","properties":{"route":code,"status":"official_source_edge_not_game_alignment"},"geometry":mapping(transform(back,p))})
    (OUT/"hengchun-county-road-candidates.geojson").write_text(json.dumps({"type":"FeatureCollection","features":county_features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
except Exception as e:
    county_route_review["error"]=str(e)
(OUT/"hengchun-county-road-review.json").write_text(json.dumps(county_route_review,ensure_ascii=False,indent=2),encoding="utf-8")
print("HENGCHUN_COUNTY_ROADS "+json.dumps(county_route_review,ensure_ascii=False,separators=(",",":")))

# V5.49: independent route-class and named bridge source receipts.
# Do not identify national highway 3 from a bare numeric route number.
def v549_route(value):
    s=str(value or "").upper().replace("臺","台").replace(" ","")
    match=re.fullmatch(r"(國道|國|FREEWAY|NATIONALHIGHWAY|省道|台省道|台|PROVINCIALHIGHWAY)0*(3|88)(?:\.0)?(?:號|線)?",s)
    if not match:return None
    family,number=match.groups()
    if family in ("國道","國","FREEWAY","NATIONALHIGHWAY"):
        return "國道3號" if number=="3" else None
    return "台"+number+"線"

def v549_bridge(value):
    s=str(value or "").replace("臺","台").replace(" ","")
    for names,canonical in [(("高屏溪斜張橋","高屏溪斜張大橋"),"高屏溪斜張橋"),(("高屏大橋",),"高屏大橋"),(("雙園大橋",),"雙園大橋"),(("里港大橋",),"里港大橋"),(("萬大大橋",),"萬大大橋")]:
        if s in names:return canonical
    return None

assert v549_route("國道3號")=="國道3號"
assert v549_route("台3線")=="台3線"
assert v549_route("3") is None
assert v549_route("台88線")=="台88線"
assert v549_bridge("高屏溪斜張橋")=="高屏溪斜張橋"
assert v549_bridge("高屏溪鐵路橋") is None
# NLSC Taiwan EMAP specification 114.01.08, pp.3–4.
# ROADCODE is three-digit main number + one suffix. ROADCLASS1 disambiguates.
V549_FIELDS=("ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADALIAS","ROADCODE","ROADCLASS1","ROADCLASS2","ROADSTRUCT","ROADSEGID","BRITUNNAME","BRIDGENAME","BRIDGE_NAME","NAME","WIDTH","FNODE","TNODE","COUNTY","UPD_YYYYMM")
def v549_classify(v):
    cls=v.get("ROADCLASS1","").strip().upper()
    raw=v.get("ROADCODE","").strip().upper()
    raw=re.sub(r"\.0$","",raw)
    code=raw.zfill(4) if raw.isdigit() else raw
    explicit=v549_route(v.get("ROADNUM",""))
    bycode=None
    if code=="0030":
        if cls in ("HW","HU"):bycode="國道3號"
        elif cls in ("1W","1U"):bycode="台3線"
    if code=="0880" and cls=="1E":bycode="台88線"
    if explicit and bycode and explicit!=bycode:return set(),"conflict"
    if explicit and cls:
        valid={"國道3號":{"HW","HU"},"台3線":{"1W","1U"},"台88線":{"1E"}}
        if cls not in valid[explicit]:return set(),"conflict"
        expected="0880" if explicit=="台88線" else "0030"
        if re.fullmatch(r"\d{3}[0-9A-Z]",code) and code!=expected:return set(),"conflict"
    main=explicit or bycode
    shared={v549_route(v.get(k,"")) for k in ("ROADNUM1","ROADNUM2")}
    shared.discard(None)
    if main:shared.add(main)
    if shared:return shared,"explicit" if explicit else "class-code" if bycode else "shared"
    if code in ("0003","0030","0088","0880") or v.get("ROADNUM","").strip() in ("3","88"):return set(),"ambiguous"
    return set(),"unmatched"

def v549_bridge_fields(v):
    s=v.get("ROADSTRUCT","").strip()
    if s.endswith(".0"):s=s[:-2]
    structure={"0":"surface","1":"bridge","2":"tunnel","3":"ramp","4":"elevated","5":"ford","6":"underground"}.get(s,"unknown")
    names={v549_bridge(v.get(k,"")) for k in ("BRITUNNAME","BRIDGENAME","BRIDGE_NAME")}
    names.discard(None)
    if not names and structure in ("bridge","elevated"):
        names={v549_bridge(v.get(k,"")) for k in ("ROADNAME","ROADALIAS","NAME")}
        names.discard(None)
    if structure in ("surface","tunnel","ford","underground"):names=set()
    return names,structure

assert v549_classify({"ROADCLASS1":"HW","ROADCODE":"0030"})==({"國道3號"},"class-code")
assert v549_classify({"ROADCLASS1":"1W","ROADCODE":"0030"})==({"台3線"},"class-code")
assert v549_classify({"ROADCLASS1":"1E","ROADCODE":"0880"})==({"台88線"},"class-code")
assert v549_classify({"ROADCLASS1":"1W","ROADNUM":"國3","ROADCODE":"0030"})==(set(),"conflict")
assert v549_classify({"ROADCLASS1":"HW","ROADCODE":"003A"})==(set(),"unmatched")
assert v549_classify({"ROADCODE":"0030"})==(set(),"ambiguous")
assert v549_classify({"ROADCLASS1":"HU","ROADNUM":"國3","ROADCODE":"0030","ROADSTRUCT":"3"})==({"國道3號"},"explicit")
assert v549_bridge_fields({"BRITUNNAME":"雙園大橋","ROADSTRUCT":"1"})==({"雙園大橋"},"bridge")
assert v549_bridge_fields({"BRITUNNAME":"雙園大橋","ROADSTRUCT":"2"})==(set(),"tunnel")
assert v549_bridge_fields({"ROADNAME":"高屏大橋","ROADSTRUCT":"3"})==(set(),"ramp")

v549={"status":"source_candidates_only","source":"https://data.gov.tw/dataset/73232","metadata":metadata,"routes":{},"bridges":{},"ambiguousBare3":0,"conflictingClassRecords":0,"classificationReasons":{},"structureCounts":{}}
try:
    focus=metric(box(120.30,22.36,120.91,22.96))
    classes=("國道3號","台3線","台88線")
    bridges=("高屏溪斜張橋","高屏大橋","雙園大橋","里港大橋","萬大大橋")
    features=[]
    counts={k:[] for k in (*classes,*bridges)}
    fields=set()
    for row,g in records:
        if g.is_empty or not g.intersects(focus):continue
        fields.update(str(k) for k in row)
        v={k:m["attr"](row,k) for k in V549_FIELDS}
        codes,reason=v549_classify(v)
        names,structure=v549_bridge_fields(v)
        if reason=="ambiguous":v549["ambiguousBare3"]+=1
        if reason=="conflict":v549["conflictingClassRecords"]+=1
        v549["classificationReasons"][reason]=v549["classificationReasons"].get(reason,0)+1
        v549["structureCounts"][structure]=v549["structureCounts"].get(structure,0)+1
        for key in codes|names:
            for line in pieces(g.intersection(focus)):
                if line.length<=.05:continue
                counts[key].append(line.length)
                features.append({"type":"Feature","properties":{"name":key,"status":"horizontal_source_only","sourceFields":{k:s for k,s in v.items() if s},"structure":structure,"classification":reason},"geometry":mapping(transform(back,line))})
    v549["observedFields"]=sorted(fields)
    for group,keys in (("routes",classes),("bridges",bridges)):
        for k in keys:
            v549[group][k]={"segments":len(counts[k]),"summedLengthM":round(sum(counts[k]),2),"status":"source_edges" if counts[k] else "unresolved"}
    output=OUT/"v549-road-bridge-candidates.geojson"
    output.write_text(json.dumps({"type":"FeatureCollection","features":features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    v549["sha256"]=hashlib.sha256(output.read_bytes()).hexdigest()
except Exception as e:
    v549["error"]=str(e)
(OUT/"v549-road-bridge-review.json").write_text(json.dumps(v549,ensure_ascii=False,indent=2),encoding="utf-8")
print("V549_ROAD_BRIDGE_REVIEW "+json.dumps(v549,ensure_ascii=False,separators=(",",":")))
