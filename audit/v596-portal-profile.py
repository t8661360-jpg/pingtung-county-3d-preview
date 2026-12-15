"""Blender QA of Three.js mesh coordinates in the portal frame, Y up."""
import bpy, json, sys
from mathutils import Vector
from mathutils.bvhtree import BVHTree
data = json.load(open(sys.argv[-1]))
def mesh(key):
    buf = data[key]
    p, ix = buf['positions'], buf['indices']
    obj = bpy.data.meshes.new(key)
    obj.from_pydata(list(zip(*[iter(p)]*3)), [], list(zip(*[iter(ix)]*3)))
    assert not obj.validate()
    return [v.co.copy() for v in obj.vertices], BVHTree.FromPolygons(
        [v.co for v in obj.vertices], [tuple(f.vertices) for f in obj.polygons], all_triangles=True)
rim, arch = mesh('rim')
liner, sleeve = mesh('liner')
seam = max(min((v-q).length for q in liner) for v in rim[len(rim)//2::2])
assert seam < 1e-7
# Conservative steam envelope at both shoulders and centre. No surveyed elevations.
gaps = []
for tree, z in [(arch, min(v.z for v in rim)+.032), (sleeve, liner[0].z+.02)]:
    for x in (-.07035, 0, .07035):
        hit = tree.ray_cast(Vector((x,.234375,z)), Vector((0,1,0)))[3]
        assert hit is not None and hit > .01
        gaps.append(hit)
print('PORTAL', bpy.app.version_string, seam, gaps)
