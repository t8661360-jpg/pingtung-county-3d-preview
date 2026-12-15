"""Confirm shared OSM node IDs before displaying county-road approaches."""
import hashlib,json,sys
import osmium as osm

path=sys.argv[1]
with open(path,'rb') as f:
    if hashlib.file_digest(f,'sha256').hexdigest()!='dc231ec3fa82b0a4e184b3a3d3f70a17aaef0a4026cd8287f04c995e38d0f56e':
        raise ValueError('Wrong Taiwan extract')
groups={403166899:[157740161,403166900],520362147:[224987257,279113139,521622824,521622831]}
ids=set(groups).union(*groups.values())
ways={}
for w in osm.FileProcessor(path,osm.osm.WAY).with_filter(osm.filter.IdFilter(list(ids))):
    ways[w.id]=(w.version,w.tags.get('ref'),[n.ref for n in w.nodes])
out=[]
for center,arms in groups.items():
    v,ref,nodes=ways[center]
    joins=set()
    for arm in arms:
        version,route,other=ways[arm]
        shared={nodes[0],nodes[-1]} & {other[0],other[-1]}
        assert len(shared)==1 and (route==ref or (center==520362147 and route=='屏75'))
        node=shared.pop()
        joins.add(node)
        out.append(dict(center=center,v=v,arm=arm,version=version,route=route,node=node,
                        centerEnd=0 if node==nodes[0] else -1,armEnd=0 if node==other[0] else -1))
    assert joins=={nodes[0],nodes[-1]}
print(json.dumps(out,ensure_ascii=False,indent=2))
