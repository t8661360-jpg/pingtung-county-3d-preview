"""Compare existing simplified game geometry with downloaded official geometry.
Read only explicitly declared CRS; no inferred projections or automatic relocation."""
import csv, io, json, math, pathlib, re, statistics, zipfile
import geopandas as gpd
import shapely
from shapely.geometry import Point, Polygon, LineString, box, mapping
from shapely.ops import transform, unary_union, nearest_points
from pyproj import CRS, Transformer
OUT=pathlib.Path("audit-output")
model=json.loads((OUT/"model.json").read_text(encoding="utf-8"))
receipts=json.loads((OUT/"official-inputs.json").read_text(encoding="utf-8"))
result={"status":"partial_external_comparison","metricCRS":"EPSG:3826","layers":{},"limitations":["existing model geometry is approximate","nearest distances are not survey certification","county administrative boundary is not independent tidal coastline","land use samples are not polygons"]}
to_metric=Transformer.from_crs(4326,3826,always_xy=True).transform
region=transform(to_metric,box(120.30,21.86,121.02,23.02))
from_metric=Transformer.from_crs(3826,4326,always_xy=True).transform
def metric(g):return transform(to_metric,g)
def clean(v):return str(v or "").strip()
def load(layer):
    p=OUT/(layer+".zip")
    if not p.exists():raise ValueError("official archive not received")
    with zipfile.ZipFile(p) as z:
        members=z.namelist()
        shp=[m for m in members if m.lower().endswith(".shp")]
        if layer=='towns':
            # Observed archive 47574630761: this file contains all 33 names;
            # Town_Majia_Sanhe is an additional special-area overlay, not a
            # second mutually exclusive township. Never union it into the base.
            primary=[m for m in shp if pathlib.PurePosixPath(m).name.upper()=='TOWN_MOI_1120317.SHP']
            if primary:
                print('TOWN_PRIMARY '+json.dumps({'included':primary,'excluded':[m for m in shp if m not in primary]},ensure_ascii=False))
                shp=primary
        if shp:
            frames=[]
            expected={t["name"] for t in model["towns"]}
            diagnostics=[]
            for m in shp:
                uri=f"zip://{p.resolve()}!{m}"
                if layer=="towns":
                    # The NLSC archive may contain one SHP per town. Match
                    # encoding per file; require 33 unique names after assembly.
                    best=None
                    for encoding in ("UTF-8",None,"CP950","BIG5"):
                        try:
                            frame=gpd.read_file(uri,**({"encoding":encoding} if encoding else {}))
                            if frame.crs is None:raise ValueError("SHP missing CRS")
                            selected=[]
                            for _,r in frame.iterrows():
                                row=dict(r.drop(labels=["geometry"]))
                                if town_name(row) in expected and is_pingtung(row):selected.append((row,r.geometry))
                            score=len({town_name(row) for row,_ in selected})
                            if best is None or score>best[0]:best=(score,frame.crs,selected,encoding)
                            # UTF-8 is supported by the observed correct
                            # Chinese DBF sample. Try other encodings only
                            # if this one contains no matching names.
                            if score:break
                        except Exception as e:
                            diagnostics.append({"member":m,"encoding":encoding,"error":str(e)})
                    if best and best[0]:
                        score,crs,selected,encoding=best
                        convert=Transformer.from_crs(crs,3826,always_xy=True).transform
                        for row,g in selected:
                            if g is not None and not g.is_empty:
                                projected=transform(convert,g)
                                if not projected.is_empty:frames.append((row,projected))
                        diagnostics.append({"member":m,"encoding":encoding,"matchingNames":score})
                    continue
                g=gpd.read_file(uri)
                if g.crs is None:raise ValueError("SHP missing CRS")
                g=g.to_crs(3826)
                g=g[g.geometry.notna() & g.geometry.intersects(region)]
                if len(g):frames.extend((dict(r.drop(labels=["geometry"])),r.geometry) for _,r in g.iterrows())
            if layer=="towns":
                actual={town_name(row) for row,_ in frames}
                print("TOWN_ARCHIVE "+json.dumps({"members":len(shp),"matched":len(actual),"missing":sorted(expected-actual),"diagnostics":diagnostics[:100]},ensure_ascii=False))
                if actual!=expected:raise ValueError("town archive does not match all 33 names")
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
def town_name(row):
    return attr(row,"TOWNNAME","TOWN_NAME","鄉鎮市區名稱","鄉鎮市區")
def is_pingtung(row):
    county=attr(row,"COUNTYNAME","COUNTY_NAME","縣市名稱","縣市")
    code=attr(row,"COUNTYCODE","COUNTYID","COUNTY_CODE")
    towncode=attr(row,"TOWNCODE","TOWN_CODE")
    return county in ("屏東縣","屏東") or code in ("10013","T") or towncode.startswith("10013")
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
def components(geometry):
    if geometry.geom_type in ("LineString","LinearRing"):yield geometry
    elif hasattr(geometry,"geoms"):
        for g in geometry.geoms:yield from components(g)
def projected_boundary_distances(line,target,step=100):
    # Both operands are already in EPSG:3826. Never apply WGS84 projection
    # a second time; sample every exterior and interior ring, including islands.
    values=[]
    for part in components(line):
        n=max(1,int(part.length/step))
        values.extend(part.interpolate(i/n,normalized=True).distance(target) for i in range(n+1))
    return stats(values)
def boundary_hotspots(source, target, scope, direction, inverse, threshold=100, step=100):
    """Both geometries are metric polygons. Largest part is not an island classification."""
    if source.is_empty or target.is_empty or step <= 0 or threshold < 0:
        raise ValueError('invalid hotspot input')
    if source.geom_type not in ('Polygon','MultiPolygon') or target.geom_type not in ('Polygon','MultiPolygon'):
        raise ValueError('nonpolygon boundary hotspot input')
    parts=sorted([source] if source.geom_type=='Polygon' else source.geoms,key=lambda p:p.area,reverse=True)
    features=[]; summaries=[]; boundary=target.boundary
    for index,part in enumerate(parts):
        rings=[('exterior',part.exterior)]+[('interior',r) for r in part.interiors]
        count=0; maximum=0; samples=0
        for ring_id,(ring_type,ring) in enumerate(rings):
            n=max(1,math.ceil(ring.length/step))
            for i in range(n):
                p=ring.interpolate(i/n,normalized=True); d=p.distance(boundary)
                samples+=1;maximum=max(maximum,d)
                if d<=threshold:continue
                count+=1; q=nearest_points(p,boundary)[1]
                x,y=inverse(p.x,p.y);qx,qy=inverse(q.x,q.y)
                props={'scope':scope,'direction':direction,'partIndex':index,'partType':'largest_polygon' if index==0 else 'secondary_polygon','ringType':ring_type,'ringIndex':ring_id,'distanceM':round(d,2),'nearestWGS84':[round(qx,7),round(qy,7)]}
                features.append({'type':'Feature','geometry':{'type':'Point','coordinates':[round(x,7),round(y,7)]},'properties':props})
        summaries.append({'partIndex':index,'partType':'largest_polygon' if index==0 else 'secondary_polygon','areaM2':round(part.area,2),'samples':samples,'maxM':round(maximum,2),'overThreshold':count})
    return summaries,features

def self_test_boundary_hotspots():
    main=Polygon([(0,0),(1000,0),(1000,1000),(0,1000)],holes=[[(300,300),(700,300),(700,700),(300,700)]])
    remote=Polygon([(3000,0),(3020,0),(3020,20),(3000,20)])
    target=Polygon([(0,0),(1000,0),(1000,1000),(0,1000)])
    parts,points=boundary_hotspots(shapely.MultiPolygon([main,remote]),target,'synthetic','officialToModel',from_metric)
    assert len(parts)==2 and parts[0]['overThreshold']>0 and parts[1]['maxM']>=2000
    assert any(p['properties']['ringType']=='interior' for p in points)
    assert any(p['properties']['partType']=='secondary_polygon' for p in points)
    assert len(points)==sum(p['overThreshold'] for p in parts)
    same,empty=boundary_hotspots(target,target,'synthetic','modelToOfficial',from_metric)
    assert same[0]['maxM']==0 and not empty
    shifted=Polygon([(150,0),(1150,0),(1150,1000),(150,1000)])
    local,pts=boundary_hotspots(shifted,target,'synthetic','modelToOfficial',from_metric)
    assert local[0]['maxM']==150 and pts and all(p['properties']['partType']=='largest_polygon' for p in pts)
    assert all(p['properties']['distanceM']>100 for p in pts)
    print('synthetic boundary diagnostics: detached component, hole, identical, local shift passed')

def towns(records):
    groups={}
    for row,g in records:
        if is_pingtung(row):groups.setdefault(town_name(row),[]).append(g)
    expected={t["name"] for t in model["towns"]}
    if set(groups)!=expected:raise ValueError("town name mismatch; missing "+str(sorted(expected-set(groups))))
    out=[];features=[];official_parts=[];game_parts=[];hotspot_features=[];admin_parts=[]
    admin_by_id={t['id']:t for t in model.get('administrativeTowns',model['towns'])}
    if set(admin_by_id)!={t['id'] for t in model['towns']}:raise ValueError('administrative/model town identity mismatch')
    for t in model["towns"]:
        official=unary_union([shapely.make_valid(g) for g in groups[t["name"]]])
        if official.is_empty or official.geom_type not in ("Polygon","MultiPolygon"):raise ValueError("nonpolygon town "+t["name"])
        game=Polygon()
        for ring in t["rings"]:
            game=game.symmetric_difference(shapely.make_valid(metric(Polygon(ring))))
        admin=Polygon()
        for ring in admin_by_id[t['id']]['rings']:
            admin=admin.symmetric_difference(shapely.make_valid(metric(Polygon(ring))))
        official_parts.append(official);game_parts.append(game);admin_parts.append(admin)
        out.append({"name":t["name"],"officialCoversGameCenter":bool(official.covers(metric(Point(t["center"])))),"officialAreaKm2":round(official.area/1e6,5),"symmetricDifferenceKm2":round(game.symmetric_difference(official).area/1e6,5),"modelToOfficialBoundary":projected_boundary_distances(game.boundary,official.boundary),"officialToModelBoundary":projected_boundary_distances(official.boundary,game.boundary)})
        forward,pts=boundary_hotspots(game,official,t["name"],"modelToOfficial",from_metric)
        reverse,pts2=boundary_hotspots(official,game,t["name"],"officialToModel",from_metric)
        out[-1]["boundaryComponentDiagnostics"]={"modelToOfficial":forward,"officialToModel":reverse}
        out[-1]["administrativeComparison"]={"symmetricDifferenceKm2":round(admin.symmetric_difference(official).area/1e6,5),"adminToOfficial":projected_boundary_distances(admin.boundary,official.boundary),"officialToAdmin":projected_boundary_distances(official.boundary,admin.boundary),"adminVsPlayableDifferenceM2":round(admin.symmetric_difference(game).area,2),"note":"Administrative polygon is not surveyed coast; playable harbor geometry retained separately."}
        hotspot_features.extend(pts+pts2)
        features.append({"type":"Feature","properties":{"id":t["id"],"name":t["name"],"source":"NLSC official administrative boundary, unmodified reference"},"geometry":mapping(transform(from_metric,official))})
    union=unary_union(official_parts);game_union=unary_union(game_parts);admin_union=unary_union(admin_parts)
    if sum(g.area for g in official_parts)-union.area>100:raise ValueError("official town polygons overlap by >100 sq m; inspect before export")
    county_forward,pts=boundary_hotspots(game_union,union,"county","modelToOfficial",from_metric)
    county_reverse,pts2=boundary_hotspots(union,game_union,"county","officialToModel",from_metric)
    hotspot_features.extend(pts+pts2)
    # Geographic coordinates locate discrepancies for subsequent source review.
    # A nearest point is not a matched vertex, survey correction or tidal shore.
    hotspot_features.sort(key=lambda f:f["properties"]["distanceM"],reverse=True)
    (OUT/"town-boundary-hotspots.geojson").write_text(json.dumps({"type":"FeatureCollection","features":hotspot_features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    reference={"type":"FeatureCollection","features":features}
    (OUT/"town-reference.geojson").write_text(json.dumps(reference,ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    return {"towns":out,"officialCount":len(groups),"officialUnionAreaKm2":round(union.area/1e6,4),"countySymmetricDifferenceKm2":round(game_union.symmetric_difference(union).area/1e6,4),"administrativeSeparateComparison":{"symmetricDifferenceKm2":round(admin_union.symmetric_difference(union).area/1e6,4),"adminToOfficial":projected_boundary_distances(admin_union.boundary,union.boundary),"officialToAdmin":projected_boundary_distances(union.boundary,admin_union.boundary),"overlapM2":round(max(0,sum(g.area for g in admin_parts)-admin_union.area),3),"playableVsAdminDifferenceM2":round(game_union.symmetric_difference(admin_union).area,2)},"countyAdministrativeOuterBoundary":projected_boundary_distances(game_union.boundary,union.boundary),"countyOfficialToModelBoundary":projected_boundary_distances(union.boundary,game_union.boundary),"hotspotDiagnostics":{"sampleSpacingAtMostM":100,"thresholdM":100,"pointCount":len(hotspot_features),"file":"town-boundary-hotspots.geojson","countyModelToOfficial":county_forward,"countyOfficialToModel":county_reverse,"note":"largest/secondary polygon means area rank, not island identity; county and town samples are separate; legacy summary sampling retained for comparability."},"boundaryNote":"official administrative polygons; not an independent tidal shoreline. Export is a reference, not a replacement of game collision data."}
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
self_test_boundary_hotspots()
for layer,fn in (("towns",towns),("roads",roads),("rail",rail),("rivers",rivers),("tributaries",rivers)):run(layer,fn)
result["layers"]["dtm"]={"status":"not_validated","note":"no validated 20 m tile mosaic"}
result["layers"]["landUse"]={"status":"point_reference_only","count":sum(x["status"]=="point_received_not_area_map" for x in receipts["landUse"]["samples"])}
(OUT/"gis-comparison.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps(result,ensure_ascii=False))
