"""Run /usr/bin/python3 audit/v596-n3-south.py <95016.zip> from repository root."""
import contextlib, io, json, math, runpy, subprocess

with contextlib.redirect_stdout(io.StringIO()):
    data = runpy.run_path("audit/v596-n3-posts.py")
src = """import {expressways,southPosts} from './scenic-v30/expressway-model-v596.js';
const ids=[1539488658,609975676,446822858,446822857,613051031,1539488657];
console.log(JSON.stringify([southPosts,expressways((...p)=>p).filter(r=>ids.includes(r.id))]))"""
anchors, roads = json.loads(subprocess.check_output(["node","--input-type=module","-e",src]))
assert len(roads)==6
for km,lon,lat in anchors:
    point = data["posts"][km*1000]
    assert math.dist(point,data["xy"]([lon,lat]))<.001
    for road in roads:
        pts = list(map(data["xy"],road["points"]))
        def distance(a,b):
            dx,dy = b[0]-a[0],b[1]-a[1]
            t = max(0,min(1,((point[0]-a[0])*dx+(point[1]-a[1])*dy)/(dx*dx+dy*dy)))
            return math.dist(point,(a[0]+dx*t,a[1]+dy*t))
        d = min(distance(a,b) for a,b in zip(pts,pts[1:]))
        if d<15:
            print(km,road["id"],road["v"],round(d,3))
