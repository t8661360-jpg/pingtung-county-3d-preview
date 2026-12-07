"""Pinned, read-only source asset builder. Never installs terrain in the playable scene."""
import argparse, base64, hashlib, json, pathlib, tempfile, urllib.request, urllib.parse, zipfile, zlib
from contextlib import ExitStack
import numpy as np
import rasterio
from rasterio.merge import merge
from rasterio.enums import Resampling
from rasterio.features import rasterize
from rasterio.transform import from_origin
from PIL import Image

LOCK=json.loads(pathlib.Path("data/gis/sources.lock.json").read_text(encoding="utf-8"))
def require(condition, message):
    if not condition:
        raise ValueError(message)
def sha(data):
    return hashlib.sha256(data).hexdigest()
def grid_check(raw,spec):
    require(len(raw)==spec["width"]*spec["height"]*2 and sha(raw)==spec["sha256"],"DSM raw source mismatch: "+spec["file"])
    h=np.frombuffer(raw,dtype="<i2").reshape(spec["height"],spec["width"])
    valid=h!=spec["nodata"]
    require(int(valid.sum())==spec["valid"] and int(h[valid].min())==spec["minM"] and int(h[valid].max())==spec["maxM"],"DSM count or range mismatch")
    return h,valid
def read_archive(path):
    result={}
    with zipfile.ZipFile(path) as z:
        for spec in LOCK["elevation"]["grids"]:
            f=spec["file"]
            info=z.getinfo(f)
            require(info.file_size<=2_000_000,"oversize archived grid")
            g=json.loads(z.read(info))["grid"]
            for k in ["width","height","transform","nodata","sha256","valid","minM","maxM"]:
                require(g[k]==spec[k],"archive metadata mismatch "+k)
            require(g["encoding"]=="zlib-base64-int16LE","unknown grid encoding")
            packed=base64.b64decode(g["data"],validate=True)
            decoder=zlib.decompressobj()
            limit=2*spec["width"]*spec["height"]
            raw=decoder.decompress(packed,limit+1)
            require(decoder.eof and not decoder.unused_data and len(raw)==limit,"invalid DSM decompression")
            grid_check(raw,spec)
            result[f]=raw
    return result
def fetch_pinned_tile(tile,dest):
    host="copernicus-dem-30m.s3.amazonaws.com"
    url="https://"+host+"/"+tile["name"]+"/"+tile["name"]+".tif"
    digest=hashlib.sha256();total=0
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Pingtung source asset audit"}),timeout=40) as r,dest.open("wb") as out:
        parsed=urllib.parse.urlsplit(r.geturl())
        require(parsed.scheme=="https" and parsed.hostname==host,"unexpected source redirect")
        while True:
            chunk=r.read(1024*1024)
            if not chunk:break
            total+=len(chunk)
            require(total<=tile["bytes"],"source tile oversize")
            digest.update(chunk);out.write(chunk)
    require(total==tile["bytes"] and digest.hexdigest()==tile["sha256"],"source tile changed; manual review required")
def rebuild_exact():
    result={}
    with tempfile.TemporaryDirectory() as tmp, ExitStack() as stack:
        ds=[]
        for tile in LOCK["elevation"]["tiles"]:
            p=pathlib.Path(tmp)/(tile["name"]+".tif");fetch_pinned_tile(tile,p)
            s=stack.enter_context(rasterio.open(p))
            require(s.crs is not None and s.crs.to_epsg()==4326 and s.count==1 and s.width==3600 and s.height==3600,"source raster metadata changed")
            ds.append(s)
        for spec in LOCK["elevation"]["grids"]:
            a,t=merge(ds,bounds=LOCK["bounds"],res=(spec["transform"][0],-spec["transform"][4]),nodata=spec["nodata"],dtype="float32",resampling=Resampling.average)
            require(np.allclose([t.a,t.b,t.c,t.d,t.e,t.f],spec["transform"],atol=1e-10,rtol=0) and a.shape==(1,spec["height"],spec["width"]),"reprojected grid mismatch")
            h=a[0];valid=np.isfinite(h)&(h!=spec["nodata"])
            q=np.full(h.shape,spec["nodata"],dtype="<i2");q[valid]=np.rint(h[valid]).astype("<i2")
            raw=q.tobytes();grid_check(raw,spec);result[spec["file"]]=raw
    return result
def save_verified(image,path,**kwargs):
    image.save(path,**kwargs)
    with Image.open(path) as decoded:
        require(np.array_equal(np.asarray(decoded.convert(image.mode)),np.asarray(image)),"lossless roundtrip mismatch: "+path.name)
    return {"file":path.name,"sha256":sha(path.read_bytes()),"bytes":path.stat().st_size}
def build(archive,inputs,out):
    if archive is not None and archive.is_file():
        grids=read_archive(archive);origin="pinned-existing-GitHub-artifact"
    else:
        grids=rebuild_exact();origin="reconstructed-from-pinned-source-tiles-with-identical-grid-hashes"
    out.mkdir(parents=True,exist_ok=True)
    manifest={"version":"V5.70","status":"source-assets-only-not-installed","crs":LOCK["crs"],"origin":origin,"elevationSource":LOCK["elevation"],"elevationAssets":[],"pending":LOCK["pending"]}
    for spec in LOCK["elevation"]["grids"]:
        h,valid=grid_check(grids[spec["file"]],spec)
        v=h.astype(np.int32)+32768
        rgb=np.stack([v//256,v%256,np.zeros_like(v)],axis=-1).astype(np.uint8)
        image=Image.fromarray(rgb,"RGB")
        stem=spec["file"].replace(".json","")
        png=save_verified(image,out/(stem+"-terrarium.png"))
        webp=save_verified(image,out/(stem+"-terrarium.webp"),lossless=True,exact=True)
        mask=save_verified(Image.fromarray(valid.astype(np.uint8)*255,"L"),out/(stem+"-valid.png"))
        # Browser-friendly lossless unsigned encoding: original int16 + 32768, 0 = nodata.
        # Force little-endian bytes; never depend on host byte order or texture decoding.
        binary_path=out/(stem+"-u16.bin")
        binary_raw=v.astype("<u2").tobytes(order="C")
        binary_path.write_bytes(binary_raw)
        readback=binary_path.read_bytes()
        decoded=np.frombuffer(readback,dtype="<u2").astype(np.int32).reshape(h.shape)-32768
        require(np.array_equal(decoded,h),"binary elevation roundtrip mismatch")
        binary={"file":binary_path.name,"sha256":sha(readback),"bytes":len(readback),"encoding":"uint16le-offset-metres","offsetMeters":-32768,"stepMeters":1,"noDataCode":0}

        for f in [png,webp]:
            with Image.open(out/f["file"]) as im:
                d=np.asarray(im.convert("RGB"),dtype=np.int32)
                require(np.array_equal(d[:,:,0]*256+d[:,:,1]-32768,h),"decoded elevations differ")
        manifest["elevationAssets"].append({**spec,"encoding":"terrarium-integer-metres-with-separate-validity-mask","png":png,"losslessWebP":webp,"validity":mask,"binary":binary,"maximumEncodingErrorM":0})
    source=json.loads(inputs.read_text(encoding="utf-8"))
    cover=source["worldcover"];spec=LOCK["worldcover"];raw=base64.b64decode(cover["grid"],validate=True)
    require(sha(raw)==spec["gridSha256"] and len(raw)==spec["width"]*spec["height"] and cover["transform"]==spec["transform"],"WorldCover source mismatch")
    image=Image.fromarray(np.frombuffer(raw,dtype=np.uint8).reshape(spec["height"],spec["width"]),"L")
    manifest["worldcover"]={**spec,"encoding":"raw-ESA-class-codes-not-color-map","png":save_verified(image,out/"worldcover-classes.png")}
    spec=LOCK["ponds"];ponds=source["ponds"]
    require(len(ponds)==spec["count"] and len({p["id"] for p in ponds})==spec["count"] and sum(len(p["ring"]) for p in ponds)==spec["vertices"],"pond roster mismatch")
    west,south,east,north=spec["bounds"];delta=spec["pixelDegrees"];w=round((east-west)/delta);h=round((north-south)/delta)
    shapes=[]
    for p in ponds:
        ring=p["ring"]
        require(len(ring)>=3 and all(west<=x<=east and south<=y<=north for x,y in ring),"source pond outside exact mask grid")
        if ring[0]!=ring[-1]:ring=ring+[ring[0]]
        shapes.append(({"type":"Polygon","coordinates":[ring]},255))
    t=from_origin(west,north,delta,delta)
    # Only source polygons, not WorldCover class80/90 or DEM threshold.
    mask=rasterize(shapes,out_shape=(h,w),transform=t,fill=0,dtype="uint8",all_touched=False,skip_invalid=False)
    require(int(np.count_nonzero(mask))>0 and set(np.unique(mask)).issubset({0,255}),"invalid pond mask")
    manifest["ponds"]={**spec,"width":w,"height":h,"transform":[t.a,t.b,t.c,t.d,t.e,t.f],"sourceOnly":True,"validScenePlacementNotImplied":True,"rasterization":"pixel center in source polygon union","nonzeroPixels":int(np.count_nonzero(mask)),"png":save_verified(Image.fromarray(mask,"L"),out/"pond-source-mask.png")}
    # Missing layers are explicitly absent; never emit a plausible but wrong RGBA layer.
    manifest["unavailableChannels"]={"gravelRiver":"independent river area not received","roadGrade":"engineering elevations not received","coastalDistance":"independent ocean/shore topology not received"}
    (out/"manifest.json").write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+"\n",encoding="utf-8")
    print("SOURCE_ASSET_RECEIPT "+json.dumps({"grids":[{"width":x["width"],"height":x["height"],"valid":x["valid"],"maxM":x["maxM"],"maximumEncodingErrorM":0} for x in manifest["elevationAssets"]],"pondPixels":manifest["ponds"]["nonzeroPixels"],"origin":origin,"published":False},ensure_ascii=False))
if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--archive",type=pathlib.Path)
    p.add_argument("--inputs",required=True,type=pathlib.Path)
    p.add_argument("--out",required=True,type=pathlib.Path)
    a=p.parse_args()
    build(a.archive,a.inputs,a.out)
