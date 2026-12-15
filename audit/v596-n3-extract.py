"""Stream candidate crossing ways from the same Taiwan snapshot as the V5.96 scene."""
import hashlib, json, sys
import osmium as o

path = sys.argv[1]
with open(path, 'rb') as src:
    if hashlib.file_digest(src, 'sha256').hexdigest() != 'dc231ec3fa82b0a4e184b3a3d3f70a17aaef0a4026cd8287f04c995e38d0f56e':
        raise ValueError('Expected Geofabrik Taiwan 2026-12-11')
keys = ('highway','railway','waterway','man_made','bridge','layer','tunnel','name','ref','embankment','covered')
reader = (o.FileProcessor(path).with_locations('sparse_mem_array')
          .with_filter(o.filter.EntityFilter(o.osm.WAY))
          .with_filter(o.filter.KeyFilter('highway','railway','waterway','bridge')))
for w in reader:
    if len(w.nodes)<2 or not w.nodes[0].location.valid():
        continue
    first = w.nodes[0]
    # Broad first-node window only for candidate discovery, not an exhaustive inventory.
    if not (120.28 < first.lon < 120.8 and 22.25 < first.lat < 22.95):
        continue
    if any(not n.location.valid() for n in w.nodes):
        continue
    points = [(n.lon,n.lat) for n in w.nodes]
    xs,ys = zip(*points)
    if max(xs)<120.44 or min(xs)>120.57 or max(ys)<22.43 or min(ys)>22.78:
        continue
    tags = {k:v for k,v in w.tags if k in keys}
    print(json.dumps([w.id,w.version,tags,points],ensure_ascii=False))
