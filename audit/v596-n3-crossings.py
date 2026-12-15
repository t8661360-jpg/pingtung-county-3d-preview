"""GDAL/OGR: transverse crossings of unknown NLSC segments. No height inference."""
import json, math, sys
from osgeo import ogr,osr

ogr.UseExceptions()
geo,tm=osr.SpatialReference(),osr.SpatialReference()
for crs,n in [(geo,4326),(tm,3826)]:
    crs.ImportFromEPSG(n)
    crs.SetAxisMappingStrategy(osr.OAMS_TRADITIONAL_GIS_ORDER)
project=osr.CoordinateTransformation(geo,tm)
inverse=osr.CoordinateTransformation(tm,geo)

def line(points):
    g=ogr.Geometry(ogr.wkbLineString)
    for x,y in points:
        g.AddPoint_2D(x,y)
    g.Transform(project)
    return g

def proximity(g,p):
    best=(float('inf'),None,None)
    along=0
    for (x,y),(u,v) in zip(g.GetPoints(),g.GetPoints()[1:]):
        dx,dy=u-x,v-y
        length=math.hypot(dx,dy)
        if length==0:
            continue
        t=min(1,max(0,((p[0]-x)*dx+(p[1]-y)*dy)/(length**2)))
        dist=math.hypot(p[0]-x-t*dx,p[1]-y-t*dy)
        best=min(best,(dist,along+t*length,math.atan2(dy,dx)))
        along+=length
    return best

def crossings(a,b):
    x,X,y,Y=a.GetEnvelope()
    u,U,v,V=b.GetEnvelope()
    if X<u or U<x or Y<v or V<y or not a.Crosses(b):
        return
    hit=a.Intersection(b)
    for h in ([hit] if hit.GetGeometryName()=='POINT' else hit):
        if h.GetGeometryName()!='POINT':
            continue
        p=h.GetPoint()[:2]
        _,s,theta=proximity(a,p)
        _,t,phi=proximity(b,p)
        angle=math.degrees(math.acos(min(1,abs(math.cos(theta-phi)))))
        margin=min(s,a.Length()-s,t,b.Length()-t)
        if angle>=30 and margin>=1:
            yield p,angle,margin

def scan(edges,ways):
    main={i:(v,t,line(ps)) for i,v,t,ps in ways if t.get('highway')=='motorway' and t.get('ref')=='3'}
    rows=[]
    for i,v,t,ps in ways:
        if t.get('highway') in ('motorway','motorway_link') or not any(k in t for k in ('highway','waterway','railway')):
            continue
        b=line(ps)
        for sid,a in edges.items():
            for p,angle,margin in crossings(a,b):
                matches=[]
                for mid,(mv,mt,m) in main.items():
                    if m.Distance(ogr.CreateGeometryFromWkt('POINT (%s %s)'%p))>6:
                        continue
                    for q,_,_ in crossings(m,b):
                        gap=math.dist(p,q)
                        if gap<=6:
                            matches.append(dict(way=mid,v=mv,gapM=round(gap,2),tags=mt))
                lon,lat,_=inverse.TransformPoint(*p)
                rows.append(dict(nlsc=sid,way=i,v=v,tags=t,xy=[round(c,2) for c in p],
                    ll=[round(lon,7),round(lat,7)],angle=round(angle,1),marginM=round(margin,2),main=matches))
    return sorted(rows,key=lambda r:(r['nlsc'],r['way'],r['xy']))

if __name__=='__main__':
    with open(sys.argv[1]) as src:
        edges={r['sourceId']:line(r['points']) for r in json.load(src) if r['structure']=='unknown'}
    assert len(edges)==93
    with open(sys.argv[2]) as src:
        rows=scan(edges,list(map(json.loads,src)))
    print(json.dumps(rows,ensure_ascii=False,indent=2))
