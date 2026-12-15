"""Read-only GDAL/OGR input for v596-n3-tm2.mjs. Use GDAL with Python bindings."""
import sys, json, hashlib, math
from pathlib import Path
from osgeo import gdal, ogr, osr

gdal.UseExceptions()
src, dst = osr.SpatialReference(), osr.SpatialReference()
for crs, code in ((src, 4326), (dst, 3826)):
    crs.ImportFromEPSG(code)
    crs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
forward = osr.CoordinateTransformation(src, dst)
back = osr.CoordinateTransformation(dst, src)
data = json.loads(sys.stdin.readline())
tile = Path(sys.argv[1])
digest = hashlib.sha256(tile.read_bytes()).hexdigest()
if digest != '835ae8d6084231fc5eab3a81b8153a3e40f52ddd67f894adab177794fa1adbb1':
    raise ValueError('Unexpected Copernicus N22 E120 tile')
ds = gdal.Open(str(tile))
inv = gdal.InvGeoTransform(ds.GetGeoTransform())
band = ds.GetRasterBand(1)
points = [p[:2] for p in forward.TransformPoints(data['points'])]
error = max(math.dist(a,b[:2]) for a,b in zip(data['points'],back.TransformPoints(points)))
if error > 1e-7 or not all(100000<x<300000 and 2400000<y<2600000 for x,y in points):
    raise ValueError('Check coordinate axis order or projection')

def line(coords):
    geom = ogr.Geometry(ogr.wkbLineString)
    for x,y in coords:
        geom.AddPoint_2D(*forward.TransformPoint(x,y)[:2])
    return geom

river = line(data['river'])
profiles = {}
for key, coords in data['paths'].items():
    road = line(coords)
    crossing = road.Intersection(river)
    # Native pixel samples only. A DSM is not a surveyed bridge elevation.
    cells = {}
    steps = math.ceil(road.Length()/10)
    for i in range(steps+1):
        pt = road.Value(road.Length()*i/steps)
        lon,lat = back.TransformPoint(pt.GetX(),pt.GetY())[:2]
        col,row = map(math.floor,gdal.ApplyGeoTransform(inv,lon,lat))
        if (col,row) not in cells:
            z = float(band.ReadAsArray(col,row,1,1)[0,0])
            if not math.isfinite(z) or z==band.GetNoDataValue():
                raise ValueError('Missing DSM cell')
            cells[col,row] = z
    profiles[key] = dict(lengthM=round(road.Length(),2),riverDistanceM=round(road.Distance(river),2),
        crossingTM2=None if crossing.IsEmpty() else [round(n,2) for n in json.loads(crossing.ExportToJson())['coordinates']],
        cells=len(cells),surfaceMinM=round(min(cells.values()),2),surfaceMaxM=round(max(cells.values()),2))
print(json.dumps(dict(points=points,profiles=profiles,roundTripDegrees=error,tileSHA256=digest)))
