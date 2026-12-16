"""Run /usr/bin/python3 audit/v596-platform-lights.py 44081.json 33425.json 73226.zip"""
import hashlib
import json
from pathlib import Path
import subprocess
import sys
from osgeo import ogr, osr

ogr.UseExceptions()
osr.UseExceptions()
lights, stations, shape = map(Path, sys.argv[1:])
for path, digest in [
    (lights,'841ce40f6ef27ab7f9491bec4ad9d17e4cbc28b390c8532ba66aa710dd3e2ff5'),
    (stations,'57f12bc23fddd89f712912b1f8bcf43684f594132f866c823f479244edeb2d03'),
    (shape,'a41dc62827adea8275dd0ce3718de93a42678134a033784be9dddc5a71429ccf')
]:
    if hashlib.sha256(path.read_bytes()).hexdigest()!=digest:
        raise ValueError('Review source revision: '+path.name)
installed = {r['車站站名'] for r in json.loads(lights.read_text('utf-8-sig'))}
tra = {r['stationName']:r for r in json.loads(stations.read_text('utf-8-sig'))}
ds = ogr.Open('/vsizip/'+str(shape.resolve()))
nlsc = {f['MARKNAME1']: f.GetGeometryRef().GetPoint_2D() for f in ds.GetLayer()}
def crs(code):
    s=osr.SpatialReference()
    s.ImportFromEPSG(code)
    s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    return s
project=osr.CoordinateTransformation(crs(4326),crs(3826))
def point(x,y):
    p=ogr.Geometry(ogr.wkbPoint)
    p.AddPoint_2D(x,y)
    return p
src="""import {stationSites} from './scenic-v30/civic-footprints-v596.js';
import {lightStations} from './scenic-v30/platform-lights-v596.js';
console.log(JSON.stringify([stationSites,lightStations]))"""
sites,names=json.loads(subprocess.check_output(['node','--input-type=module','-e',src]))
assert set(names)=={s['station'] for s in sites} and len(names)==5
for site in sites:
    name=site['station']
    assert name in installed
    lat,lon=map(float,tra[name]['gps'].split())
    a=point(*project.TransformPoint(lon,lat)[:2])
    b=point(*nlsc['臺鐵'+name+'車站'])
    platforms=[]
    for part in site['parts']:
        if part['kind']!='platform':
            continue
        ring=ogr.Geometry(ogr.wkbLinearRing)
        for x,y in part['ring']:
            ring.AddPoint_2D(*project.TransformPoint(x,y)[:2])
        ring.CloseRings()
        poly=ogr.Geometry(ogr.wkbPolygon)
        poly.AddGeometry(ring)
        assert poly.IsValid()
        platforms.append(poly)
    print(name,tra[name]['stationCode'],round(a.Distance(b),2),
          *(round(min(p.Distance(q) for q in platforms),2) for p in (a,b)))
