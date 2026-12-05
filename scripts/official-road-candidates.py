"""Extract candidate route segments from named official road centerlines.
No unbounded snapping, no invented shortcut, no auto-publish. Only source
edges and <=2 m endpoint joins are allowed; verified anchors preserved."""
import json, math, pathlib, runpy, networkx as nx
import shapely
from shapely.geometry import Point, LineString, box
from shapely.ops import transform, unary_union
from scipy.spatial import cKDTree
from pyproj import Transformer
m=runpy.run_path("scripts/official-gis-comparison.py")
OUT=pathlib.Path("audit-output")
records,metadata=m["load"]("roads")
model=m["model"]
metric=m["metric"]
back=Transformer.from_crs(3826,4326,always_xy=True).transform
to_metric=m["to_metric"]
def load_js(file,key):
    text=pathlib.Path("scenic-v30",file).read_text(encoding="utf-8")
    import re
    return json.loads(re.search(r"export const "+key+r"=Object\.freeze\(([^\n]+)\);",text)[1])
dong=load_js("donggang-province1-centerline.js","DONGGANG_PROVINCE1")["road"]
lin=load_js("linbian-road17-centerline.js","LINBIAN_ROAD")["road"]
def select(n):
    return [g for row,g in records if any(m["route_number"](m["attr"](row,k))==n for k in ("ROADNUM","ROADNUM1","ROADNUM2","ROADNAME","ROADCODE")) and g.geom_type in ("LineString","MultiLineString")]
def pieces(g):
    if g.geom_type=="LineString":yield g
    elif hasattr(g,"geoms"):
        for x in g.geoms:yield from pieces(x)
def network(n,bounds):
    local=metric(box(*bounds));lines=[p for g in select(n) for p in pieces(g.intersection(local)) if p.length>.05]
    G=nx.Graph();ends=set()
    for line in lines:
        coords=[(round(x,2),round(y,2)) for x,y,*_ in line.coords]
        ends.update((coords[0],coords[-1]))
        for a,b in zip(coords,coords[1:]):
            d=math.dist(a,b)
            if d>0:G.add_edge(a,b,weight=d,join=False)
    # Only small endpoint rounding gaps may be joined. No shortcut across an
    # unresolved intersection, disconnected lane or river.
    ends=list(ends)
    for i,j in cKDTree(ends).query_pairs(2.0):
        a,b=ends[i],ends[j]
        if a!=b and not G.has_edge(a,b):G.add_edge(a,b,weight=math.dist(a,b),join=True)
    return G,unary_union(lines)
def route(n,start,end,bounds,start_limit=4000,end_limit=50,exact_start=False,exact_end=False):
    G,source=network(n,bounds)
    nodes=list(G);tree=cKDTree(nodes)
    p,q=to_metric(*start),to_metric(*end)
    k=min(20,len(nodes));da,ia=tree.query(p,k=k);db,ib=tree.query(q,k=k)
    starts=[(float(d),nodes[int(i)]) for d,i in zip(da,ia) if d<=start_limit]
    ends=[(float(d),nodes[int(i)]) for d,i in zip(db,ib) if d<=end_limit]
    if not starts or not ends:raise ValueError("source endpoints not matched within bounded tolerances")
    best=None
    for ds,a in starts:
        dist,paths=nx.single_source_dijkstra(G,a,weight="weight")
        for de,b in ends:
            if b not in dist:continue
            # Prefer source endpoints; don't shorten by moving to a far vertex.
            cost=dist[b]+10*(ds+de)
            if best is None or cost<best[0]:best=(cost,ds,de,paths[b])
    if not best:raise ValueError("no connected official road path")
    _,ds,de,nodes=best
    line=LineString(nodes)
    if line.length<100:raise ValueError("route unexpectedly short")
    joins=sum(G[a][b].get("join",False) for a,b in zip(nodes,nodes[1:]))
    coords=[list(back(x,y)) for x,y in line.simplify(6,preserve_topology=False).coords]
    coords=[[round(x,7),round(y,7)] for x,y in coords]
    if exact_start:
        if ds>25:raise ValueError("verified start join exceeds 25m")
        coords[0]=start
    if exact_end:
        if de>25:raise ValueError("verified end join exceeds 25m")
        coords[-1]=end
    stats=m["distances"](coords,unary_union(select(n)))
    if stats["maxM"]>30:raise ValueError("candidate deviates from official route")
    return {"points":coords,"lengthM":round(line.length,1),"startSnapM":round(ds,2),"endSnapM":round(de,2),"endpointJoins":joins,"distance":stats}
result={"source":"NLSC road SHP 1150409 or newer as recorded in metadata","metadata":metadata,"status":"candidate_only","segments":{}}
jobs=[
 ("tai1North",1,[120.455,22.681],dong[0],(120.41,22.60,120.59,22.73),4000,25,False,True),
 ("tai17North",17,[120.443,22.517],lin[0],(120.40,22.42,120.54,22.57),4000,25,False,True),
 ("tai17South",17,lin[-1],[120.603,22.421],(120.53,22.37,120.63,22.45),25,4000,True,False)
]
for name,*args in jobs:
    try:
        r=route(*args);result["segments"][name]=r
    except Exception as e:result["segments"][name]={"error":str(e)}
(OUT/"road-candidates.json").write_text(json.dumps(result,ensure_ascii=False,indent=2),encoding="utf-8")
for name,r in result["segments"].items():
    print("ROAD_CANDIDATE "+name+" "+json.dumps(r,ensure_ascii=False,separators=(",",":")))


# V5.21: source-only network candidates for county-wide review. Never bridge an
# unknown gap, infer an at-grade junction from geometry, or modify game files.
from shapely.geometry import mapping
network_review={"source":"https://data.gov.tw/dataset/73232","metadata":metadata,"status":"candidate_only","crs":"EPSG:4326","metricCRS":"EPSG:3826","routes":{}}
try:
    town_rows,town_meta=m["load"]("towns")
    county=unary_union([g for _,g in town_rows])
    review_area=county.buffer(200)
    features=[]
    for number in (1,9,17,22,24,26,27,88):
        route_lines=[p for g in select(number) for p in pieces(g.intersection(review_area)) if p.length>.05]
        network_review["routes"][str(number)]={"segments":len(route_lines),"summedLaneLengthM":round(sum(p.length for p in route_lines),1),"status":"source_edges" if route_lines else "missing"}
        for p in route_lines:
            features.append({"type":"Feature","properties":{"route":number,"status":"official_source_edge_not_game_alignment"},"geometry":mapping(transform(back,p))})
    (OUT/"county-road-source-candidates.geojson").write_text(json.dumps({"type":"FeatureCollection","features":features},ensure_ascii=False,separators=(",",":")),encoding="utf-8")
    network_review["townMetadata"]=town_meta
    network_review["coverageNote"]="200 m buffer of administrative polygons; source lanes may overlap; no continuity, access, coastline or route completeness claim"
except Exception as e:
    network_review["networkError"]=str(e)
# The old target was a sketch point, not the actual Shui-diliao junction.
# Use only degree-one source vertices near source Tai 1, away from clip edges.
# Preserve alternatives for manual EMAP / road junction verification.
try:
    bounds=(120.55,22.37,120.64,22.45)
    graph,_=network(17,bounds)
    clip=metric(box(*bounds))
    tai1=unary_union(select(1))
    choices=[]
    for node,degree in graph.degree:
        point=Point(node)
        if degree!=1 or clip.boundary.distance(point)<30 or tai1.distance(point)>25:
            continue
        ll=list(back(*node))
        if not (120.57<=ll[0]<=120.62 and 22.38<=ll[1]<=22.43):
            continue
        try:
            candidate=route(17,lin[-1],ll,bounds,25,2,True,False)
            candidate["tai1ProximityM"]=round(tai1.distance(point),2)
            candidate["terminalNodeWGS84"]=[round(v,7) for v in ll]
            choices.append(candidate)
        except ValueError:
            continue
    network_review["tai17Tai1Terminus"]={"status":"junction_candidates_not_verified" if choices else "unresolved","officialRouteList":"https://www.thb.gov.tw/News.aspx?PageSize=10&n=455&page=6&sms=13741","candidates":sorted(choices,key=lambda x:(x["tai1ProximityM"],-x["lengthM"]))[:12],"note":"Source-edge proximity alone cannot prove a connected at-grade junction; no automatic geometry change."}
except Exception as e:
    network_review["tai17Tai1Terminus"]={"status":"unresolved","error":str(e)}
(OUT/"county-road-network-review.json").write_text(json.dumps(network_review,ensure_ascii=False,indent=2),encoding="utf-8")
print("COUNTY_ROAD_NETWORK_REVIEW "+json.dumps(network_review,ensure_ascii=False,separators=(",",":")))
