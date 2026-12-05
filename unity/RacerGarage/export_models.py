"""Bake the game's flat, unindexed GLB meshes into compact Unity vertex streams."""
import json
import struct
import sys
from pathlib import Path

def export(src, dest):
    raw = src.read_bytes()
    size = struct.unpack_from('<I', raw, 12)[0]
    model = json.loads(raw[20:20+size])
    def vectors(i):
        a = model['accessors'][i]
        v = model['bufferViews'][a['bufferView']]
        assert a['componentType'] == 5126 and a['type'] == 'VEC3' and v.get('byteStride',12)==12
        off = 28+size+v.get('byteOffset',0)+a.get('byteOffset',0)
        return struct.iter_unpack('<3f',raw[off:off+12*a['count']])
    with dest.open('wb') as out:
        for node in model['nodes']:
            assert not {'rotation','scale','matrix','children'}.intersection(node)
            wheel = node['name'].startswith('Wheel')
            for part in model['meshes'][node['mesh']]['primitives']:
                assert 'indices' not in part and part.get('mode',4)==4
                attr = part['attributes']
                tint = model['materials'][part['material']]['pbrMetallicRoughness']['baseColorFactor']
                rgb = [round(255*x**(1/2.2)) for x in tint[:3]]
                for xyz, normal in zip(vectors(attr['POSITION']),vectors(attr['NORMAL']),strict=True):
                    out.write(struct.pack('<9f4B',*xyz,*normal,*node.get('translation',[0]*3),*rgb,int(wheel)))
    assert dest.stat().st_size and dest.stat().st_size % 120 == 0

if __name__ == '__main__':
    target=Path(sys.argv[1])
    target.mkdir(parents=True,exist_ok=True)
    for name in ['coupe_blue','apex_red','gt_silver','muscle_gold']:
        export(Path(__file__).resolve().parents[2]/'apps/web/public/games/high-spead-racer/assets/models/neon'/(name+'.glb'), target/(name+'.bytes'))
