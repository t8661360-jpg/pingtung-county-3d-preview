"""Bounded official input acquisition. Never writes game data or invents a verified status."""
import csv, hashlib, json, pathlib, time, urllib.request, urllib.parse, zipfile, xml.etree.ElementTree as ET
from datetime import datetime, timezone
OUT=pathlib.Path("audit-output"); OUT.mkdir(exist_ok=True)
SOURCES=[
 ("towns","https://data.gov.tw/dataset/7441","https://maps.nlsc.gov.tw/download/%E9%84%89%E9%8E%AE%E5%B8%82%E5%8D%80%E7%95%8C%E7%B7%9A(TWD97%E7%B6%93%E7%B7%AF%E5%BA%A6).zip"),
 ("roads","https://data.gov.tw/dataset/73232","https://opdadm.moi.gov.tw/api/v1/no-auth/resource/api/dataset/03D452C9-B893-4C58-A872-A9D73B58F27F/resource/A6E0ECEB-E8D4-4A7D-B47F-AFC48734F69B/download"),
 ("rail","https://data.gov.tw/dataset/73220","https://opdadm.moi.gov.tw/api/v1/no-auth/resource/api/dataset/299841E1-714A-40BA-AF4B-D6527EEA2A41/resource/801DECA5-E75E-40A4-816C-1BD6A1F322C9/download"),
 ("rivers","https://data.gov.tw/dataset/25781","https://gic.wra.gov.tw/gis/gic/API/Google/DownLoad.aspx?fname=RIVERPOLY&filetype=SHP"),
 ("tributaries","https://data.gov.tw/dataset/25780","https://gic.wra.gov.tw/gis/gic/API/Google/DownLoad.aspx?fname=RIVERLIN&filetype=SHP"),
]
def official(url):
    u=urllib.parse.urlparse(url);return u.scheme=="https" and u.hostname and (u.hostname.endswith(".gov.tw") or u.hostname=="www.tgos.tw")
def fetch(url,path,limit):
    if not official(url): raise ValueError("not a government HTTPS endpoint")
    u=urllib.parse.urlsplit(url)
    url=urllib.parse.urlunsplit((u.scheme,u.netloc,u.path,urllib.parse.quote(u.query,safe='=&%+,:;/?'),u.fragment))
    request=urllib.request.Request(url,headers={"User-Agent":"Pingtung geographic review (bounded open data audit)"})
    digest=hashlib.sha256(); total=0
    with urllib.request.urlopen(request,timeout=20) as response:
        if not official(response.geturl()): raise ValueError("unexpected redirect")
        with path.open("wb") as f:
            while True:
                block=response.read(65536)
                if not block:break
                total+=len(block)
                if total>limit:raise ValueError("download limit")
                f.write(block);digest.update(block)
    return {"bytes":total,"sha256":digest.hexdigest()}
def vector_links(content):
    """Extract documented SHP/ZIP links from CSV, nested JSON or XML records.
    Do not treat a metadata index, arbitrary URL, or KML as an SHP archive."""
    def flat_rows(obj):
        if isinstance(obj,dict):
            yield {str(k):v for k,v in obj.items() if isinstance(v,str)}
            for v in obj.values():
                if isinstance(v,(dict,list)):yield from flat_rows(v)
        elif isinstance(obj,list):
            for v in obj:yield from flat_rows(v)
    body=content.lstrip()
    if body.startswith(("[","{")):
        rows=flat_rows(json.loads(body))
    elif body.startswith("<"):
        root=ET.fromstring(body)
        rows=({e.tag.split("}")[-1]:e.text.strip() for e in node if e.text and e.text.strip() and not len(e)} for node in root.iter())
    else:
        rows=csv.DictReader(content.splitlines())
    found=[]
    for row in rows:
        strings=[v.strip() for v in row.values() if isinstance(v,str)]
        description=" ".join(strings).lower()
        if not any(k in description for k in ("shp","shapefile",".zip")):continue
        for v in strings:
            if v.startswith("https://") and official(v):found.append(v)
    return list(dict.fromkeys(found))

def check_vector_links():
    url="https://gic.wra.gov.tw/test.zip"
    for body in (
        'format,url\nSHP,'+url,
        json.dumps({"success":True,"result":{"records":[{"format":"SHP","url":url}]}}),
        '<root><record><format>SHP</format><url>'+url+'</url></record></root>'):
        if vector_links(body)!=[url]:raise ValueError("vector index parser regression")
    if vector_links('format,url\nKML,https://gic.wra.gov.tw/test.kml'):raise ValueError("incorrect KML promotion")
    if vector_links('format,url\nSHP,https://example.com/test.zip'):raise ValueError("nonofficial download")
check_vector_links()

report={"checkedAt":datetime.now(timezone.utc).isoformat(),"license":"https://data.gov.tw/license","sources":[],"warning":"download and archive validation only; does not approve geometry or publish assets"}
for name,source,url in SOURCES:
    path=OUT/(name+".zip")
    record={"layer":name,"source":source,"url":url,"status":"not_verified"}
    try:
        record.update(fetch(url,path,160*1024*1024))
        if not zipfile.is_zipfile(path):raise ValueError("response is not ZIP")
        with zipfile.ZipFile(path) as z:
            members=[x for x in z.infolist() if not x.is_dir()]
            if not members or sum(x.file_size for x in members)>1024*1024*1024:raise ValueError("invalid archive or uncompressed size exceeds limit")
            record["members"]=[x.filename for x in members][:100]
        record["status"]="archive_received_not_gis_validated"
    except Exception as e:
        record["error"]=str(e);path.unlink(missing_ok=True)
    report["sources"].append(record)
# Read the officially published WRA resource index rather than guessing
# download query arguments. Keep individual resource receipts even if blocked.
for layer,dataset in (("rivers",25781),("tributaries",25780)):
    current=next(r for r in report["sources"] if r["layer"]==layer)
    if current["status"]!="not_verified":continue
    try:
        meta=OUT/(layer+"-metadata.json")
        fetch(f"https://data.gov.tw/api/v2/rest/dataset/{dataset}",meta,4*1024*1024)
        resources=json.loads(meta.read_text(encoding="utf-8")).get("result",{}).get("distribution",[])
        urls=[x["resourceDownloadUrl"] for x in resources if x.get("resourceDownloadUrl") and official(x["resourceDownloadUrl"])]
        current["officialResourceUrls"]=urls
        candidates=[]
        import csv
        for i,url in enumerate(urls[:4]):
            try:
                idx=OUT/(layer+"-index-"+str(i))
                fetch(url,idx,8*1024*1024)
                if zipfile.is_zipfile(idx):
                    candidates.append(url);continue
                content=idx.read_text(encoding="utf-8-sig")
                links=vector_links(content)
                current.setdefault("indexReceipts",[]).append({"url":url,"bytes":idx.stat().st_size,"sha256":hashlib.sha256(idx.read_bytes()).hexdigest(),"vectorLinks":links})
                candidates.extend(links)
            except Exception as e:current.setdefault("indexErrors",[]).append(str(e))
        current["documentedVectorLinks"]=list(dict.fromkeys(candidates))
        for url in current["documentedVectorLinks"][:3]:
            path=OUT/(layer+".zip")
            try:
                info=fetch(url,path,160*1024*1024)
                if not zipfile.is_zipfile(path):raise ValueError("not ZIP")
                with zipfile.ZipFile(path) as archive:
                    members=archive.infolist()
                    if not any(x.filename.lower().endswith(".shp") for x in members):raise ValueError("no SHP")
                    if sum(x.file_size for x in members)>1024*1024*1024:raise ValueError("archive exceeds limit")
                current.update(info,status="archive_received_not_gis_validated",url=url)
                current.pop("error",None);break
            except Exception as e:
                current.setdefault("downloadErrors",[]).append(str(e));path.unlink(missing_ok=True)
    except Exception as e:current["metadataError"]=str(e)
    print("WRA_RECEIPT "+json.dumps(current,ensure_ascii=False))
dtm={"layer":"dtm","source":"https://data.gov.tw/dataset/178729","status":"raw_tile_index_unverified"}
try:
    # Published dataset metadata API. No credentials or restricted downloads.
    meta=OUT/"dtm-metadata.json"
    fetch("https://data.gov.tw/api/v2/rest/dataset/178729",meta,4*1024*1024)
    result=json.loads(meta.read_text(encoding="utf-8")).get("result",{})
    urls=[r["resourceDownloadUrl"] for r in result.get("distribution",[]) if r.get("resourceDownloadUrl") and official(r["resourceDownloadUrl"])]
    if not urls:raise ValueError("no documented public resource URL in metadata")
    dtm["indexUrls"]=urls
    dtm.update(fetch(urls[0],OUT/"dtm-index.csv",8*1024*1024))
    dtm["status"]="index_received_not_tiles"
    import csv
    rows=list(csv.DictReader((OUT/"dtm-index.csv").read_text(encoding="utf-8-sig").splitlines()))
    row=next(r for r in rows if "屏東縣20MDEM(2026)" in r.get("圖資名稱",""))
    url=row["連結網址"];dtm["countyTileArchiveUrl"]=url
    parsed=urllib.parse.urlsplit(url)
    url=urllib.parse.urlunsplit((parsed.scheme,parsed.netloc,urllib.parse.quote(urllib.parse.unquote(parsed.path),safe="/()"),parsed.query,parsed.fragment))
    try:
        dtm["countyArchive"]=fetch(url,OUT/"dtm-pingtung.zip",600*1024*1024)
        if not zipfile.is_zipfile(OUT/"dtm-pingtung.zip"):raise ValueError("not ZIP")
        with zipfile.ZipFile(OUT/"dtm-pingtung.zip") as z:dtm["members"]=z.namelist()[:30]
        dtm["status"]="county_archive_received_not_resampled"
    except Exception as e:dtm["countyArchiveError"]=str(e)
    print("DTM_INDEX_SAMPLE "+(OUT/"dtm-index.csv").read_bytes()[:5000].decode("utf-8-sig",errors="replace"))
except Exception as e:dtm["error"]=str(e)
# Earlier official editions are explicitly identified as fallback references.
# First retrieve only their metadata/index; never silently substitute an older tile.
if dtm["status"]!="county_archive_received_not_resampled":
    dtm["fallbackIndexes"]=[]
    for dataset,edition in ((176927,2025),(169807,2024),(160361,2022)):
        entry={"source":f"https://data.gov.tw/dataset/{dataset}","edition":edition,"status":"not_verified"}
        try:
            meta=OUT/f"dtm-{edition}-metadata.json"
            fetch(f"https://data.gov.tw/api/v2/rest/dataset/{dataset}",meta,4*1024*1024)
            info=json.loads(meta.read_text(encoding="utf-8"))["result"]
            entry["title"]=info.get("title")
            resources=[r["resourceDownloadUrl"] for r in info.get("distribution",[]) if r.get("resourceDownloadUrl") and official(r["resourceDownloadUrl"])]
            if not resources:raise ValueError("no published index")
            index=OUT/f"dtm-{edition}-index.csv"
            entry.update(fetch(resources[0],index,8*1024*1024))
            rows=list(csv.DictReader(index.read_text(encoding="utf-8-sig").splitlines()))
            entry["pingtungRows"]=[row for row in rows if any("屏東" in str(v) for v in row.values())][:20]
            entry["status"]="index_received_not_tiles"
            # 2025 is a partial update index, not a countywide replacement.
            # Try at most one distinct published countywide DTM ZIP per edition.
            # A forbidden URL is recorded, not retried through another host.
            if not entry["title"] or "DTM" not in entry["title"]:raise ValueError("dataset title not confirmed DTM")
            county_rows=[row for row in entry["pingtungRows"] if "屏東縣" in str(row.get("圖資名稱","")) and ("20MDEM" in str(row.get("圖資名稱","")).upper() or "20公尺" in str(row.get("圖資名稱",""))) and official(row.get("連結網址",""))]
            if edition==2025:entry["coverageNote"]="partial update; index only"
            elif len(county_rows)==1:
                row=county_rows[0]
                entry["countyArchiveUrl"]=row["連結網址"]
                parsed=urllib.parse.urlsplit(entry["countyArchiveUrl"])
                url=urllib.parse.urlunsplit((parsed.scheme,parsed.netloc,urllib.parse.quote(urllib.parse.unquote(parsed.path),safe="/()"),parsed.query,parsed.fragment))
                earlier=[dtm.get("countyTileArchiveUrl")]+[r.get("countyArchiveUrl") for r in dtm["fallbackIndexes"]]
                if entry["countyArchiveUrl"] in earlier:entry["archiveNote"]="already listed by earlier edition; no retry"
                else:
                    archive=OUT/f"dtm-pingtung-{edition}.zip"
                    try:
                        entry["countyArchive"]=fetch(url,archive,600*1024*1024)
                        if not zipfile.is_zipfile(archive):raise ValueError("not ZIP")
                        with zipfile.ZipFile(archive) as z:
                            members=[m for m in z.infolist() if not m.is_dir()]
                            if not members or sum(m.file_size for m in members)>3*1024*1024*1024:raise ValueError("empty or oversized archive")
                            entry["members"]=[m.filename for m in members][:30]
                        entry["status"]="county_archive_received_not_resampled"
                        entry["warning"]="Older source; CRS, height datum, extent, NoData and elevation must be independently verified before use."
                    except Exception as e:
                        entry["countyArchiveError"]=str(e);archive.unlink(missing_ok=True)
            else:entry["archiveNote"]="no unambiguous countywide DTM row; no download"
        except Exception as e:entry["error"]=str(e)
        dtm["fallbackIndexes"].append(entry)
        if entry["status"]=="county_archive_received_not_resampled":break
print("DTM_RECEIPT "+json.dumps(dtm,ensure_ascii=False))
report["sources"].append(dtm)
model=json.loads((OUT/"model.json").read_text(encoding="utf-8"))
land=[]
for town in model["towns"]:
    lon,lat=town["center"];url=f"https://api.nlsc.gov.tw/other/LandUsePointQuery/{lon:.6f}/{lat:.6f}/4326"
    item={"town":town["name"],"coordinate":[lon,lat],"url":url,"status":"not_verified"}
    path=OUT/"landuse.xml"
    try:
        fetch(url,path,128*1024);root=ET.parse(path).getroot()
        values={n.tag.split("}")[-1]:n.text for n in root.iter() if n.text and n.text.strip()}
        if not values.get("Lcode_C1") or not values.get("Lname_C1"):raise ValueError("no documented classification")
        item.update(status="point_received_not_area_map",attributes={k:values[k] for k in ["Lcode_C1","Lname_C1","Lcode_C2","Lname_C2","Lcode_C3","NAME","YEAR","SurveyDate","YEAR_NO"] if k in values})
    except Exception as e:item["error"]=str(e)
    finally:path.unlink(missing_ok=True)
    land.append(item);time.sleep(.25)
report["landUse"]={"source":"https://data.gov.tw/dataset/168062","samples":land,"note":"33 representative points, not county land-use polygons"}
(OUT/"official-inputs.json").write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding="utf-8")
print(json.dumps({"sources":[{"layer":x["layer"],"status":x["status"],"error":x.get("error")} for x in report["sources"]],"landUsePoints":sum(x["status"]=="point_received_not_area_map" for x in land)},ensure_ascii=False))
