"""Compare existing simplified game geometry with downloaded official geometry.
Read only explicitly declared CRS; no inferred projections or automatic relocation."""
import csv, io, json, pathlib, re, statistics, zipfile
import geopandas as gpd
import shapely
from shapely.geometry import Point, Polygon, LineString, box
from shapely.ops import transform, unary_union
from pyproj import CRS, Transformer
OUT=pathlib.Path("audit-output")
model=json.loads((OUT/"model.json").read_text(encoding="utf-8"))
receipts=json.loads((OUT/"official-inputs.json").read_text(encoding="utf-8"))
result={"status":"partial_external_comparison","metricCRS":"EPSG:3826","layers":{},"limitations":["existing model geometry is approximate","nearest distances are not survey certification","county administrative boundary is not independent tidal coastline","land use samples are not polygons"]}
to_metric=Transformer.from_crs(4326,3826,always_xy=True).transform
region=transform(to_metric,box(120.30,21.86,121.02,22.94))
def metric(g):return transform(to_metric,g)
def clean(v):return str(v or "").strip()
def load(layer):
    p=OUT/(layer+".zip")
    if not p.exists():raise ValueError("official archive not received")
    with zipfile.ZipFile(p) as z:
        members=z.namelist()
        shp=[m for m in members if m.lower().endswith(".shp")]
        if shp:
            frames=[]
            for m in shp:
                uri=f"zip://{p.resolve()}!{m}"
                if layer=="towns":
                    # A correct county code is insufficient if DBF text was
                    # decoded with the wrong code page. Select only the
                    # interpretation matching all 33 known Chinese names.
                    expected={t["name"] for t in model["towns"]}
                    attempts=[]; best=None
                    for encoding in (None,"UTF-8","CP950","BIG5"):
                        try:
                            frame=gpd.read_file(uri,**({"encoding":encoding} if encoding else {}))
                            names=set()
                            for _,r in frame.iterrows():
                                row=dict(r.drop(labels=["geometry"]))
                                county=attr(row,"COUNTYNAME","COUNTY_NAME","縣市名稱","縣市")
                                code=attr(row,"COUNTYCODE","COUNTYID","COUNTY_CODE")
                                if county in ("屏東縣","屏東") or code in ("10013","T"):
                                    names.add(attr(row,"TOWNNAME","TOWN_NAME","鄉鎮市區名稱","鄉鎮市區"))
                            score=len(names & expected)
                            attempts.append({"encoding":encoding,"matchingNames":score,"sample":sorted(names)[:3]})
                            if best is None or score>best[0]:best=(score,frame)
                            if score==33:break
                        except Exception as e:attempts.append({"encoding":encoding,"error":str(e)})
                    print("TOWN_ENCODING "+json.dumps(attempts,ensure_ascii=False))
                    if best is None or best[0]!=33:raise ValueError("33 official names not matched; no geometry guessed")
                    g=best[1]
                else:g=gpd.read_file(uri)
                if g.crs is None:raise ValueError("SHP missing CRS")
                g=g.to_crs(3826)
                g=g[g.geometry.notna() & g.geometry.intersects(region)]
                if len(g):frames.extend((dict(r.drop(labels=["geometry"])),r.geometry) for _,r in g.iterrows())
            return frames,{"format":"SHP","members":shp}
        tables=[m for m in members if m.lower().endswith(".csv")]
        if not tables:raise ValueError("no supported SHP or CSV/WKT")
        records=[];crs_codes=set();counts={}
        for m in tables:
            data=z.read(m)
            for encoding in ("utf-8-sig","cp950"):
                try:s=data.decode(encoding);break
                except UnicodeDecodeError:continue
            else:raise ValueError("unrecognized CSV encoding")
            reader=csv.DictReader(io.StringIO(s))
            if not reader.fieldnames:continue
            names={n.strip().lower():n for n in reader.fieldnames}
            geom=next((names[n] for n in ("wkt_geom","wkt","geometry","geom") if n in names),None)
            code=next((names[n] for n in ("epsgcode","epsg_code","epsg") if n in names),None)
            if not geom:continue
            if not code:raise ValueError("WKT table lacks explicit EPSG column")
            converters={}
            for row in reader:
                if not row.get(geom):continue
                value=clean(row.get(code))
                match=re.fullmatch(r"(?:EPSG\s*:\s*)?(\d{4,5})(?:\.0)?",value,re.I)
                if not match:raise ValueError("invalid EPSG declaration: "+value)
                epsg=int(match.group(1))
                if epsg not in converters:converters[epsg]=Transformer.from_crs(CRS.from_epsg(epsg),3826,always_xy=True).transform
                g=transform(converters[epsg],shapely.from_wkt(row[geom]))
                if g.is_empty or not g.intersects(region):continue
                crs_codes.add(epsg);records.append(({k:v for k,v in row.items() if k!=geom},g));counts[m]=counts.get(m,0)+1
        if not records:raise ValueError("no supported declared-CRS geometry in target region")
        return records,{"format":"CSV/WKT","sourceEPSG":sorted(crs_codes),"featureCounts":counts}
def attr(row,*keys):
    low={str(k).lower().strip():v for k,v in row.items()}
    return next((clean(low[k.lower()]) for k in keys if k.lower() in low and clean(low[k.lower()])), "")
def stats(d):
    d=sorted(float(x) for x in d)
    if not d:raise ValueError("no comparison samples")
    return {"samples":len(d),"medianM":round(statistics.median(d),2),"p95M":round(d[min(len(d)-1,int(.95*(len(d)-1)))],2),"maxM":round(d[-1],2),"over100M":sum(x>100 for x in d)}
def distances(coords,target):
    line=metric(LineString(coords));n=max(1,int(line.length/100))
    return stats([line.interpolate(i/n,normalized=True).distance(target) for i in range(n+1)])
def route_number(value):
    s=clean(value).upper().replace("臺","台").replace(" ","")
    m=re.fullmatch(r"(?:台|省道|台省道)?0*(\d+)(?:\.0)?線?",s)
    return int(m.group(1)) if m else None
def run(layer,fn):
    try:
        records,metadata=load(layer)
        result["layers"][layer]={"status":"comparison_computed","metadata":metadata,"featureCount":len(records),"comparison":fn(records)}
    except Exception as e:result["layers"][layer]={"status":"not_validated","error":str(e)}
def towns(records):
    groups={}
    for row,g in records:
        county=attr(row,"COUNTYNAME","COUNTY_NAME","縣市名稱","縣市")
        name=attr(row,"TOWNNAME","TOWN_NAME","鄉鎮市區名稱","鄉鎮市區")
        code=attr(row,"COUNTYCODE","COUNTYID","COUNTY_CODE")
        if county not in ("屏東縣","屏東") and code not in ("10013","T"):continue
        groups.setdefault(name,[]).append(g)
    if len(groups)!=33:raise ValueError("expected 33 named Pingtung towns; found "+str(len(groups))+"; field sample="+str(list(records[0][0].items())[:20]) if records else "empty records")
    out=[]
    for t in model["towns"]:
        if t["name"] not in groups:raise ValueError("name mismatch "+t["name"])
        official=unary_union([shapely.make_valid(g) for g in groups[t["name"]]])
        game=Polygon()
        for ring in t["rings"]:
            game=game.symmetric_difference(shapely.make_valid(metric(Polygon(ring))))
        out.append({"name":t["name"],"officialCoversGameCenter":bool(official.covers(metric(Point(t["center"])))),"symmetricDifferenceKm2":round(game.symmetric_difference(official).area/1e6,5),"boundaryDistance":distances(list(game.exterior.coords),official.boundary) if game.geom_type=="Polygon" else None})
    return {"towns":out,"officialCount":len(groups),"boundaryNote":"administrative polygons only; coastline and tidal datum not certified"}
def roads(records):
    out=[]
    for r in model["roads"]:
        n=int(re.match(r"台(\d+)線",r["name"]).group(1))
        selected=[g for row,g in records if any(route_number(attr(row,k))==n for k in ("ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADCODE")) and g.geom_type in ("LineString","MultiLineString")]
        if not selected:out.append({"name":r["name"],"status":"route_number_not_matched"});continue
        out.append({"name":r["name"],"officialFeatures":len(selected),**distances(r["coordinates"],unary_union(selected))})
    return out
def rail(records):
    lines=[g for _,g in records if g.geom_type in ("LineString","MultiLineString")]
    if not lines:raise ValueError("no declared railway line geometry")
    return {"nearestOfficialRail":distances(model["rail"]["coordinates"],unary_union(lines)),"note":"nearest railway in region, not route-specific track identity"}
def rivers(records):
    out=[]
    for r in model["rivers"]:
        name=r["name"].replace("局部","")
        selected=[g for row,g in records if name in attr(row,"RIVERNAME","RIVER_NAME","NAME","河川名稱","河川中文名稱")]
        if not selected:out.append({"name":name,"status":"named_reach_not_matched"});continue
        if "coordinates" not in r:out.append({"name":name,"status":"bank_reference_not_centerline"});continue
        out.append({"name":name,**distances(r["coordinates"],unary_union(selected))})
    return out
for layer,fn in (("towns",towns),("roads",roads),("rail",rail),("rivers",rivers),("tributaries",rivers)):run(layer,fn)
result["layers"]["dtm"]={"status":"not_validated","note":"no validated 20 m tile mosaic"}
result["layers"]["landUse"]={"status":"point_reference_only","count":sum(x["status"]=="point_received_not_area_map" for x in receipts["landUse"]["samples"])}
(OUT/"gis-comparison.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps(result,ensure_ascii=False))
