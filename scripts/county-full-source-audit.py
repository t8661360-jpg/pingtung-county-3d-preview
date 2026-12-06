"""Read-only bounded acquisition. Candidate GIS artifacts, no automatic installation."""
import base64,hashlib,json,pathlib,tempfile,time,urllib.request,urllib.parse,zipfile,zlib,shutil
from datetime import datetime,timezone
from concurrent.futures import ThreadPoolExecutor
import xml.etree.ElementTree as ET
from contextlib import ExitStack
import numpy as np,rasterio,geopandas as gpd
from rasterio.merge import merge
from rasterio.enums import Resampling
from pyproj import CRS
from shapely.geometry import box
OUT=pathlib.Path("audit-output");OUT.mkdir(exist_ok=True)
BBOX=(120.33,21.73,120.99,22.93)
HOSTS={"copernicus-dem-30m.s3.amazonaws.com","download.geofabrik.de","download-ext.geofabrik.de","download-ext2.geofabrik.de","download-ext3.geofabrik.de","api.openstreetmap.org"}
def fetch(url,path,limit,seconds=220):
    def allowed(u):
        p=urllib.parse.urlsplit(u);return p.scheme=="https" and p.hostname in HOSTS
    if not allowed(url):raise ValueError("unapproved source")
    start=time.monotonic();sha=hashlib.sha256();n=0
    try:
        req=urllib.request.Request(url,headers={"User-Agent":"Pingtung geographic review; bounded public GIS source acquisition"})
        with urllib.request.urlopen(req,timeout=35) as r,path.open("wb") as o:
            if not allowed(r.geturl()):raise ValueError("unapproved redirect host "+str(urllib.parse.urlsplit(r.geturl()).hostname))
            if int(r.headers.get("Content-Length") or 0)>limit:raise ValueError("declared length exceeds "+str(limit))
            receipt={"url":url,"finalUrl":r.geturl(),"etag":r.headers.get("ETag"),"lastModified":r.headers.get("Last-Modified")}
            while True:
                if time.monotonic()-start>seconds:raise TimeoutError("transfer time bound")
                chunk=r.read(1024*1024)
                if not chunk:break
                n+=len(chunk)
                if n>limit:raise ValueError("byte bound")
                sha.update(chunk);o.write(chunk)
        if n<1000:raise ValueError("unexpected binary")
        return dict(receipt,bytes=n,sha256=sha.hexdigest())
    except Exception:
        path.unlink(missing_ok=True);raise

def elevation(tmp):
    report={"kind":"Copernicus GLO-30 Public DSM; not DTM","source":"https://registry.opendata.aws/copernicus-dem/","product":"2021 AWS COG release","license":"https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM","verticalDatum":"EGM2008 per product specification","unit":"metres","attribution":"produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved","status":"not_verified","tiles":[]}
    try:
        with ExitStack() as stack:
            ds=[]
            for lat in (21,22):
                tile=f"Copernicus_DSM_COG_10_N{lat:02d}_00_E120_00_DEM";path=tmp/(tile+".tif")
                receipt=fetch(f"https://copernicus-dem-30m.s3.amazonaws.com/{tile}/{tile}.tif",path,150*1024*1024)
                src=stack.enter_context(rasterio.open(path));crs=CRS.from_user_input(src.crs);horizontal=crs.sub_crs_list[0] if crs.is_compound else crs
                if horizontal.to_epsg()!=4326 or src.count!=1 or src.width not in (3600,3601) or src.height not in (3600,3601) or not all(.00027<abs(v)<.00029 for v in src.res):raise ValueError("unexpected tile metadata")
                receipt.update(crs=crs.to_string(),bounds=list(src.bounds),shape=[src.height,src.width],resolution=list(src.res),nodata=src.nodata,dtype=src.dtypes[0]);report["tiles"].append(receipt);ds.append(src)
            grids=[]
            for delta in (.003,.001):
                data,tr=merge(ds,bounds=BBOX,res=(delta,delta),nodata=-32768,dtype="float32",resampling=Resampling.average);h=data[0]
                valid=np.isfinite(h)&(h!=-32768)
                if valid.mean()<.995 or not 2700<float(h[valid].max())<4000 or float(h[valid].min())<-100:raise ValueError("unexpected coverage or height range")
                southern=h[int((22.93-21.95)/delta):int((22.93-21.80)/delta)]
                if not (southern[np.isfinite(southern)&(southern!=-32768)]>20).any():raise ValueError("southern source absent")
                q=np.full(h.shape,-32768,dtype="<i2");q[valid]=np.rint(h[valid]).astype("<i2");raw=q.tobytes()
                grid={"width":q.shape[1],"height":q.shape[0],"transform":[tr.a,tr.b,tr.c,tr.d,tr.e,tr.f],"encoding":"zlib-base64-int16LE","nodata":-32768,"sha256":hashlib.sha256(raw).hexdigest(),"valid":int(valid.sum()),"minM":int(q[valid].min()),"maxM":int(q[valid].max()),"data":base64.b64encode(zlib.compress(raw,9)).decode("ascii")}
                output=OUT/f"county-dsm-{int(delta*1000)}milli-degree.json"
                output.write_text(json.dumps({"source":report,"grid":grid},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
                grids.append({k:v for k,v in grid.items() if k!="data"}|{"file":output.name})
            report.update(status="source_grids_received_not_scene_approved",grids=grids)
    except Exception as e:report["error"]=str(e)
    print("COUNTY_DSM_RECEIPT "+json.dumps(report,ensure_ascii=False),flush=True);return report

def vectors(tmp):
    report={"source":"https://download.geofabrik.de/asia/taiwan/","license":"https://www.openstreetmap.org/copyright","attribution":"© OpenStreetMap contributors; derived GIS database under ODbL 1.0","snapshot":"2026-11-30 dated archive","status":"not_verified","layers":[]}
    try:
        path=tmp/"taiwan.zip"
        failures=[]
        # The publisher's Taiwan directory lists historical files under
        # /asia/taiwan/. The live shapefile is a sibling of taiwan.html.
        # Keep HTTPS-only verification and the exact resolved source receipt.
        candidates=[
            ("2026-11-30 dated archive","https://download.geofabrik.de/asia/taiwan/taiwan-261130-free.shp.zip"),
            ("publisher live archive; use Last-Modified/ETag","https://download.geofabrik.de/asia/taiwan-latest-free.shp.zip"),
            ("2026-11-01 dated archive","https://download.geofabrik.de/asia/taiwan/taiwan-261101-free.shp.zip"),
        ]
        for label,url in candidates:
            try:
                report.update(fetch(url,path,400*1024*1024,240))
                report["snapshot"]=label
                break
            except Exception as e:
                failures.append({"snapshot":label,"url":url,"error":str(e)})
        report["priorAttempts"]=failures
        if not path.exists():raise ValueError("all secondary source archives unavailable")
        with zipfile.ZipFile(path) as z:
            if sum(v.file_size for v in z.infolist())>3*1024**3:raise ValueError("archive expansion bound")
            lines={"LineString","MultiLineString"};polys={"Polygon","MultiPolygon"}
            specs=[("roads","gis_osm_roads_free_1",5,lines),("railways","gis_osm_railways_free_1",3,lines),("waterways","gis_osm_waterways_free_1",4,lines),("water","gis_osm_water_a_free_1",5,polys),("landuse","gis_osm_landuse_a_free_1",5,polys),("buildings","gis_osm_buildings_a_free_1",1,polys)]
            members={pathlib.PurePosixPath(n).name:n for n in z.namelist()}
            for layer,stem,tolerance,types in specs:
                try:
                    for ext in (".shp",".shx",".dbf",".prj",".cpg"):
                        name=stem+ext
                        if name not in members:
                            if ext==".cpg":continue
                            raise ValueError("missing part "+name)
                        with z.open(members[name]) as i,(tmp/name).open("wb") as o:shutil.copyfileobj(i,o,1024*1024)
                    g=gpd.read_file(tmp/(stem+".shp"),bbox=BBOX)
                    if g.crs is None or g.crs.to_epsg()!=4326:raise ValueError("unexpected CRS")
                    if "osm_id" not in g.columns:raise ValueError("missing source ID")
                    if layer=="roads" and not {"bridge","tunnel","layer"}.issubset(g.columns):raise ValueError("missing grade tags")
                    fields=[c for c in ("osm_id","fclass","name","ref","bridge","tunnel","layer","oneway","maxspeed","type","geometry") if c in g.columns]
                    g=g[fields];g=g[g.geometry.notna()&~g.geometry.is_empty];g.geometry=g.geometry.make_valid();g=g.clip(box(*BBOX),keep_geom_type=True)
                    g=g.to_crs(3826);g.geometry=g.geometry.simplify(tolerance,preserve_topology=True);g=g[g.geom_type.isin(types)&~g.geometry.is_empty&g.geometry.is_valid].to_crs(4326)
                    if len(g)==0:raise ValueError("empty review layer")
                    output=OUT/("county-osm-"+layer+".geojson");g.to_file(output,driver="GeoJSON",index=False)
                    report["layers"].append({"layer":layer,"status":"received_clipped_not_scene_approved","features":len(g),"fields":fields,"simplificationM":tolerance,"metricCRS":"EPSG:3826","crs":"EPSG:4326","file":output.name,"sha256":hashlib.sha256(output.read_bytes()).hexdigest()})
                except Exception as e:report["layers"].append({"layer":layer,"status":"not_verified","error":str(e)})
        report["status"]="source_candidates_received" if len(report["layers"])==6 and all(v["status"].startswith("received") for v in report["layers"]) else "partial_or_blocked"
    except Exception as e:report["error"]=str(e)
    print("COUNTY_OSM_RECEIPT "+json.dumps(report,ensure_ascii=False),flush=True);return report
def coast_references(tmp):
    """Small public OSM map requests for the unresolved shoreline review zones.
    Preserve way/node IDs and version/timestamp, refuse incomplete ways. These
    are secondary review data, not automatically installed or used as tides."""
    areas={
        "fangliao-harbor":(120.582,22.346,120.610,22.365),
        "neishi-coast":(120.625,22.296,120.648,22.320),
        "nanwan":(120.748,21.947,120.777,21.973),
        "jialeshui":(120.839,21.979,120.860,22.002),
    }
    report={"source":"https://api.openstreetmap.org/api/0.6/map","license":"https://www.openstreetmap.org/copyright","attribution":"© OpenStreetMap contributors","crs":"EPSG:4326","areas":[],"status":"not_verified"}
    for name,bounds in areas.items():
        row={"name":name,"bbox":bounds,"status":"not_verified"}
        path=tmp/(name+".osm")
        try:
            url="https://api.openstreetmap.org/api/0.6/map?bbox="+",".join(map(str,bounds))
            row.update(fetch(url,path,24*1024*1024,65))
            root=ET.parse(path).getroot()
            if root.tag!="osm":raise ValueError("unexpected XML root")
            nodes={v.attrib["id"]:[float(v.attrib["lon"]),float(v.attrib["lat"])] for v in root.findall("node")}
            ways=[]
            for w in root.findall("way"):
                tags={v.attrib["k"]:v.attrib["v"] for v in w.findall("tag")}
                relevant=tags.get("natural") in ("coastline","water","beach","bare_rock","wetland") or tags.get("waterway") in ("river","riverbank","stream","canal") or tags.get("man_made") in ("pier","breakwater","groyne","bridge") or "highway" in tags or "railway" in tags
                if not relevant:continue
                refs=[v.attrib["ref"] for v in w.findall("nd")]
                if len(refs)<2 or not all(k in nodes for k in refs):continue
                ways.append({"id":w.attrib["id"],"version":w.attrib.get("version"),"timestamp":w.attrib.get("timestamp"),"tags":tags,"nodes":refs,"coordinates":[nodes[k] for k in refs]})
            coast=sum(w["tags"].get("natural")=="coastline" for w in ways)
            if not coast:raise ValueError("no complete source coastline way")
            counts={"coast":coast,"roads":sum("highway" in w["tags"] for w in ways),"rail":sum("railway" in w["tags"] for w in ways),"waterways":sum("waterway" in w["tags"] for w in ways)}
            row.update(status="source_ways_received_not_scene_approved",counts=counts)
            out=OUT/("shore-reference-"+name+".json")
            out.write_text(json.dumps({"receipt":row,"ways":ways},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
            row["output"]=out.name;row["outputSha256"]=hashlib.sha256(out.read_bytes()).hexdigest()
        except Exception as e:
            row["error"]=str(e)
        finally:
            path.unlink(missing_ok=True)
        report["areas"].append(row)
        if "HTTP Error 429" in row.get("error",""):break
        time.sleep(2)
    report["status"]="source_candidates_received" if len(report["areas"])==len(areas) and all(v["status"].startswith("source_ways_received") for v in report["areas"]) else "partial_or_blocked"
    print("COAST_REFERENCES "+json.dumps(report,ensure_ascii=False),flush=True)
    return report

if __name__=="__main__":
    with tempfile.TemporaryDirectory() as root:
        root=pathlib.Path(root);(root/"dem").mkdir();(root/"osm").mkdir();(root/"coast").mkdir()
        with ThreadPoolExecutor(max_workers=3) as pool:
            d=pool.submit(elevation,root/"dem");v=pool.submit(vectors,root/"osm");c=pool.submit(coast_references,root/"coast")
            report={"checkedAt":datetime.now(timezone.utc).isoformat(),"reviewBoundsWGS84":BBOX,"warning":"Bounding rectangle includes outside jurisdictions; candidate sources only, not approved game geometry.","elevation":d.result(),"vectors":v.result(),"coastReferences":c.result()}
        (OUT/"county-full-source-receipts.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
