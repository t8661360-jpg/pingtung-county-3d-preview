"""Run with /usr/bin/python3 audit/v596-n3-contracts.py 95016.zip 95554.csv.
Print GeoJSON to stdout. No structural or elevation assignments.
"""
import contextlib
import csv
import hashlib
import io
import json
import math
from pathlib import Path
import re
import runpy
import subprocess
import sys
from osgeo import ogr, osr

ogr.UseExceptions()
osr.UseExceptions()
here = Path(__file__).parent
with contextlib.redirect_stdout(io.StringIO()):
    ref = runpy.run_path(str(here / 'v596-n3-posts.py'))
assert ref['out'] == json.loads((here / 'v596-n3-posts.json').read_text())
xy, posts = ref['xy'], ref['posts']
back = osr.CoordinateTransformation(ref['crs'](3826), ref['crs'](4326))
raw = Path(sys.argv[2]).read_bytes()
if hashlib.sha256(raw).hexdigest() != 'b5da8c92d00068eb5676d95003c677220e01bc55c1eab1924626a0120885db3b':
    raise ValueError('Review new 95554 revision before use')
contracts = {}
for row in csv.DictReader(io.StringIO(raw.decode('utf-8-sig'))):
    name = row['施工分標'].strip()
    if name not in ('M38FZ標', 'M38F3標'):
        continue
    for a,b,c,d in re.findall(r'\(國3\)(\d+)k\+(\d+)~(\d+)k\+(\d+)', row['工程範圍']):
        start, end = int(a+b), int(c+d)
        if start <= 388000 <= end:
            assert name not in contracts
            contracts[name] = (start, end, int(row['橋梁座數']))
assert contracts == {'M38FZ標':(386000,391477,106), 'M38F3標':(387553,388660,0)}

def line(points):
    g = ogr.Geometry(ogr.wkbLineString)
    for point in points:
        g.AddPoint_2D(*xy(point))
    return g

src = """import {expressways} from './scenic-v30/expressway-model-v596.js';
console.log(JSON.stringify(expressways((...p)=>p).filter(w=>w.route==='n3')))"""
ways = json.loads(subprocess.check_output(['node','--input-type=module','-e',src]))
buffers = [(w,line(w['points']).Buffer(6)) for w in ways]
assert len(buffers)==69

def section_at(m):
    # Normal across both carriageways, through interpolated median station.
    k = m//100*100
    a,b = posts[k],posts[k+100]
    span = math.dist(a,b)
    ux,uy = ((q-p)/span for p,q in zip(a,b))
    t = (m-k)*span/100
    x,y = a[0]+ux*t,a[1]+uy*t
    g = ogr.Geometry(ogr.wkbLineString)
    for s in (-20,20):
        g.AddPoint_2D(x-s*uy,y+s*ux)
    return g

def split_line(g,cut):
    pts = g.GetPoints()
    for i in range(1,len(pts)):
        segment = ogr.Geometry(ogr.wkbLineString)
        for p in pts[i-1:i+1]:
            segment.AddPoint_2D(*p)
        if segment.Distance(cut)<1e-6:
            q = cut.GetPoint_2D()
            return [pts[:i]+[q], [q]+pts[i:]]
    raise ValueError('cut off road')

focus = {52365:294847804,52366:294847806,52371:309150427,52372:294847805}
features = []
for edge in sorted(ref['edges'],key=lambda e:e['sourceId']):
    sid = edge['sourceId']
    g = line(edge['points'])
    matches = [w for w,buf in buffers if g.Within(buf)]
    props = dict(nlsc=sid,structure='unknown',single_way_6m_count=len(matches),
                 review='planar only',contract=None)
    parts = [g.GetPoints()]
    if len(matches)==1:
        w, = matches
        props.update(osm=w['id'],version=w['v'],bridge=w['bridge'],embankment=w['embankment'])
    if sid in focus:
        assert len(matches)==1 and matches[0]['id']==focus[sid]
        start,end,_ = contracts['M38F3標']
        assert not g.Intersects(section_at(end))
        if sid in (52365,52366):
            cut = g.Intersection(section_at(start))
            assert cut.GetGeometryName()=='POINT' and not cut.IsEmpty()
            parts = split_line(g,cut)
            reverse = split_line(line(edge['points'][::-1]),cut)
            assert parts == [part[::-1] for part in reverse[::-1]]
            assert all(ref['nearest'](p)[0]<=end for p in g.GetPoints())
        else:
            assert not g.Intersects(section_at(start))
        assert all(386000<ref['nearest'](p)[0]<391477 for p in g.GetPoints())
    total = 0
    for pts in parts:
        length = sum(map(math.dist,pts,pts[1:]))
        total += length
        a,b = sorted(ref['nearest'](p)[0] for p in (pts[0],pts[-1]))
        row = dict(props,length_m=round(length,2))
        if sid in focus:
            row.update(lo_m=a,hi_m=b,contract='M38FZ')
            if start < (a+b)/2 < end:
                row['contract']='M38FZ + M38F3'
        coords = [[round(v,8) for v in back.TransformPoint(*p)[:2]] for p in pts]
        features.append(dict(type='Feature',properties=row,geometry=dict(type='LineString',coordinates=coords)))
    assert abs(total-g.Length())<1e-6
assert len({f['properties']['nlsc'] for f in features if 'osm' in f['properties']})==18
assert len(features)==95 and len({f['properties']['nlsc'] for f in features})==93
assert sum(f['properties']['contract']=='M38FZ + M38F3' for f in features)==2
print(json.dumps(dict(type='FeatureCollection', attribution='© OpenStreetMap contributors (ODbL 1.0), NLSC ROAD 1150409, Freeway Bureau 95016/95554', features=features),ensure_ascii=False))
