"""From repo root: blender -b --factory-startup --python-exit-code 1 -P audit/v596-village-blender.py"""
import bpy, json, subprocess
from mathutils.bvhtree import BVHTree

# Extract actual indexed triangles from the same generator as the browser.
export = """
import * as T from './scenic-v30/vendor/three/build/three.module.min.js';
import {villageModel} from './scenic-v30/victory-miniature-v596.js';
const group=villageModel(T,()=>new T.MeshBasicMaterial(),[0,0]);
group.updateMatrixWorld();
console.log(JSON.stringify(group.children.map(m=>{
 const g=m.geometry.clone().applyMatrix4(m.matrixWorld);
 const p=g.attributes.position;
 return {vertices:Array.from({length:p.count},(_,i)=>[p.getX(i),-p.getZ(i),p.getY(i)]),indices:Array.from(g.index.array)};
})));
"""
parts = json.loads(subprocess.check_output(['node','--input-type=module','-e',export]))
assert len(parts)==24
trees=[]
for part in parts:
    indices=part['indices']
    trees.append(BVHTree.FromPolygons(part['vertices'],[indices[i:i+3] for i in range(0,len(indices),3)],all_triangles=True))
for i in [2,13]:
    for a,b in ((0,i),(i,i+1),(i+1,i+3),(i+3,i+4)):
        assert trees[a].overlap(trees[b]), (a,b)
    assert not trees[i+3].overlap(trees[i])
assert not trees[5].overlap(trees[16])
print('Victory miniature: 24 meshes, 8 contact pairs, two separate roofs')
