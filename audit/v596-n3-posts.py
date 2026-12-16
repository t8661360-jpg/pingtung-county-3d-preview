"""Run /usr/bin/python3 audit/v596-n3-posts.py <95016.zip> from project root."""
import hashlib,json,math,subprocess,sys,zipfile,xml.etree.ElementTree as ET
from osgeo import osr
assert hashlib.sha256(open(sys.argv[1],'rb').read()).hexdigest()=='c6978257e503044edb440e643739b23cda91afccf13ec7ca5b421ce0b0bec81e'
with zipfile.ZipFile(sys.argv[1]) as archive:
    name,=[n for n in archive.namelist() if n.encode('cp437').decode('big5').endswith('/國道3號.kml')]
    root=ET.fromstring(archive.read(name))
def crs(code):
    s=osr.SpatialReference()
    s.ImportFromEPSG(code)
    s.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
    return s
transform=osr.CoordinateTransformation(crs(4326),crs(3826))
def xy(p):
    return transform.TransformPoint(*p[:2])[:2]
posts={}
for row in root.findall('.//{*}Placemark'):
    m=int(row.findtext('{*}name').replace('K+',''))
    if 380000<=m<=432000:
        assert m not in posts
        posts[m]=xy(list(map(float,row.findtext('.//{*}coordinates').split(','))))
def nearest(p):
    def segment(m,a,b):
        dx,dy=b[0]-a[0],b[1]-a[1]
        t=max(0,min(1,((p[0]-a[0])*dx+(p[1]-a[1])*dy)/(dx*dx+dy*dy)))
        return math.dist(p,(a[0]+dx*t,a[1]+dy*t)),m+100*t
    d,m=min(segment(m,a,posts[m+100]) for m,a in posts.items() if m+100 in posts)
    return [round(m,1),round(d,2)]
src="""import {NATIONAL3_EDGES as e} from './scenic-v30/national3-source-v552.js';
console.log(JSON.stringify(e.filter(w=>w.structure==='unknown')))"""
edges=json.loads(subprocess.check_output(['node','--input-type=module','-e',src]))
assert len(edges)==93
out=[]
for edge in edges:
    pts=list(map(xy,edge['points']))
    out.append([edge['sourceId'],nearest(pts[0]),nearest(pts[-1])])
print(json.dumps(out,ensure_ascii=False))
