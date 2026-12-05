"""Build original, self-contained glTF 2.0 racing assets. Python standard library only.

Units: metres; Y up; vehicle nose points -Z. Geometry is batched by material.
Existing game GLBs remain untouched. Run from any working directory.
"""
from pathlib import Path
import math
import json
import struct
from collections import defaultdict

OUT = Path(__file__).resolve().parents[1] / 'apps/web/public/games/high-spead-racer/assets/models/neon'

def material(name, rgb, metal=0, rough=.5, emission=None, coat=False):
    m = {'name': name, 'pbrMetallicRoughness': {'baseColorFactor': [*rgb, 1],
         'metallicFactor': metal, 'roughnessFactor': rough}}
    if emission:
        m['emissiveFactor'] = emission
    if coat:
        m['extensions'] = {'KHR_materials_clearcoat': {'clearcoatFactor': 1, 'clearcoatRoughnessFactor': .15}}
    return m

class Model:
    def __init__(self, name, mats):
        self.name, self.mats = name, mats
        self.groups = defaultdict(list)
        self.transforms = {}

    def tri(self, name, mat, a, b, c):
        u, v = [b[i]-a[i] for i in range(3)], [c[i]-a[i] for i in range(3)]
        n = [u[1]*v[2]-u[2]*v[1], u[2]*v[0]-u[0]*v[2], u[0]*v[1]-u[1]*v[0]]
        length = math.sqrt(sum(x*x for x in n))
        if length < 1e-9:
            return
        normal = [x/length for x in n]
        self.groups[name, mat].extend((list(p), normal) for p in (a,b,c))

    def quad(self, name, mat, a, b, c, d):
        self.tri(name, mat, a,b,c); self.tri(name, mat, a,c,d)

    def box(self, name, mat, pos, scale):
        x,y,z = pos; w,h,l = [s/2 for s in scale]
        p = [(x+sx*w,y+sy*h,z+sz*l) for sx,sy,sz in
             [(-1,-1,-1),(1,-1,-1),(1,1,-1),(-1,1,-1),(-1,-1,1),(1,-1,1),(1,1,1),(-1,1,1)]]
        for a,b,c,d in [(0,3,2,1),(4,5,6,7),(0,4,7,3),(1,2,6,5),(3,7,6,2),(0,1,5,4)]:
            self.quad(name,mat,p[a],p[b],p[c],p[d])

    def loft(self, name, mat, sections):
        # Closed cross-sections, clockwise when viewed from the nose.
        rings=[]
        for z,w,lo,hi in sections:
            rings.append([(-w*.83,lo,z),(-w,lo+.12,z),(-w,hi-.10,z),(-w*.75,hi,z),
                          (w*.75,hi,z),(w,hi-.10,z),(w,lo+.12,z),(w*.83,lo,z)])
        for j in range(len(rings)-1):
            for i in range(8):
                self.quad(name,mat,rings[j][i],rings[j+1][i],rings[j+1][(i+1)%8],rings[j][(i+1)%8])
        for ring,reverse in [(rings[0],False),(rings[-1],True)]:
            for i in range(1,7):
                indices=(0,i+1,i) if reverse else (0,i,i+1)
                self.tri(name,mat,*(ring[k] for k in indices))

    def ring(self, name, mat, radius, width, segments=28):
        # Axle is X; local origin is the wheel centre.
        for i in range(segments):
            a,b=i*math.tau/segments,(i+1)*math.tau/segments
            for r0,r1,x0,x1 in [(radius,radius,-width/2,width/2),
                                (radius*.68,radius,-width/2,-width/2),
                                (radius,radius*.68,width/2,width/2)]:
                self.quad(name,mat,(x0,math.sin(a)*r0,math.cos(a)*r0),
                          (x1,math.sin(a)*r1,math.cos(a)*r1),
                          (x1,math.sin(b)*r1,math.cos(b)*r1),
                          (x0,math.sin(b)*r0,math.cos(b)*r0))

    def save(self, filename):
        blob=bytearray(); views=[]; accessors=[]; meshes=[]; nodes=[]
        def accessor(values, kind):
            data=struct.pack('<'+'f'*len(values),*values)
            offset=len(blob); blob.extend(data)
            views.append({'buffer':0,'byteOffset':offset,'byteLength':len(data),'target':34962})
            dim=3
            entry={'bufferView':len(views)-1,'componentType':5126,'count':len(values)//dim,'type':kind}
            if kind=='VEC3':
                entry['min']=[min(values[i::dim]) for i in range(dim)]
                entry['max']=[max(values[i::dim]) for i in range(dim)]
            accessors.append(entry); return len(accessors)-1
        for name in sorted({key[0] for key in self.groups}):
            primitives=[]
            for (group,mat),vertices in self.groups.items():
                if group!=name: continue
                p=accessor([x for v,n in vertices for x in v],'VEC3')
                n=accessor([x for v,n in vertices for x in n],'VEC3')
                primitives.append({'attributes':{'POSITION':p,'NORMAL':n},'material':mat,'mode':4})
            meshes.append({'name':name,'primitives':primitives})
            node={'name':name,'mesh':len(meshes)-1}
            if name in self.transforms: node['translation']=self.transforms[name]
            nodes.append(node)
        doc={'asset':{'version':'2.0','generator':'WebGameArena original racing asset builder'},
             'scene':0,'scenes':[{'name':self.name,'nodes':list(range(len(nodes)))}],
             'nodes':nodes,'meshes':meshes,'materials':self.mats,
             'buffers':[{'byteLength':len(blob)}],'bufferViews':views,'accessors':accessors,
             'extras':{'units':'metres','forward':'-Z','copyright':'Glory Mulopo / WebGameArena'}}
        if any('extensions' in m for m in self.mats): doc['extensionsUsed']=['KHR_materials_clearcoat']
        j=json.dumps(doc,separators=(',',':')).encode(); j+=b' '*((-len(j))%4)
        blob.extend(b'\0'*((-len(blob))%4))
        data=struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(blob))
        data+=struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(blob),0x004e4942)+blob
        OUT.mkdir(parents=True,exist_ok=True); (OUT/filename).write_bytes(data)
        return {'file':filename,'bytes':len(data),'triangles':sum(len(v)//3 for v in self.groups.values()),
                'draw_primitives':sum(len(m['primitives']) for m in meshes)}

def car(filename, color, variant):
    # Continuous shoulder lines, raised wheel arches and recessed glass.
    # Keep the same footprint, wheel pivots and garage identifiers.
    mats=[material('Ceramic metallic paint',color,.44,.17,coat=True),
          material('Carbon aero',(.009,.014,.026),.32,.26),
          material('Midnight glass',(.013,.041,.083),.58,.12,coat=True),
          material('Rubber',(.011,.012,.018),.04,.77),
          material('Forged alloy',(.68,.74,.84),.78,.2),
          material('Ice LED',(.68,.95,1),.1,.2,(.5,.91,1)),
          material('Rear LED',(1,.006,.036),.1,.2,(1,.002,.024))]
    m=Model('Veyra night series',mats)
    body='Coachwork'
    muscle=variant==1
    roof=[1.29,1.49,1.35,1.42][variant]
    wing=[1.37,1.06,1.26,1.12][variant]
    # Smooth adjoining panels but keep hard creases across materials.
    def smooth(start,mat):
        vertices=m.groups[body,mat]
        normals=defaultdict(lambda:[0.,0.,0.])
        for p,n in vertices[start:]:
            for i in range(3): normals[tuple(p)][i]+=n[i]
        for i in range(start,len(vertices)):
            p,n=vertices[i]; v=normals[tuple(p)]
            length=math.sqrt(sum(x*x for x in v))
            if length: vertices[i]=(p,[x/length for x in v])
    def skin(rings,mat,polish=False):
        start=len(m.groups[body,mat])
        for front,back in zip(rings,rings[1:]):
            for i in range(len(front)-1):
                m.quad(body,mat,front[i],back[i],back[i+1],front[i+1])
        if polish:smooth(start,mat)
    def strip(mat,a,b,dy):
        m.quad(body,mat,a,b,(b[0],b[1]+dy,b[2]),(a[0],a[1]+dy,a[2]))
    rings=[]
    # z, half width, centre deck, wheel shoulder, lower edge of wheel cutout
    for z,w,y,h,low in [
        (-2.48,.81,.57,.65,.24),(-2.27,1.05,.64,.78,.22),
        (-2.02,1.15,.70,.92,.41),(-1.90,1.18,.72,.98,.77),
        (-1.70,1.19,.74,1.02,.91),(-1.52,1.19,.76,1.04,.94),
        (-1.30,1.18,.79,1.02,.89),(-1.12,1.16,.82,.99,.72),
        (-1.02,1.14,.84,.96,.39),(-.65,1.08,.86,.90,.22),
        (.22,1.06,.87,.88,.20),(.82,1.15,.93,.99,.21),
        (1.04,1.18,.95,1.05,.4),(1.16,1.2,.95,1.09,.77),
        (1.36,1.21,.96,1.11,.91),(1.54,1.21,.96,1.12,.94),
        (1.76,1.21,.95,1.10,.89),(1.94,1.20,.94,1.06,.72),
        (2.04,1.17,.94,1.02,.38),(2.34,1.09,.90,.92,.29)]:
        if muscle:y+=.12 if z<-.9 else .035;h+=.05
        half=[(0,y),(.45*w,y+.018),(.68*w,h-.063),(.85*w,h),
              (.96*w,h-.025),(w,max(low+.02,h-.115)),(.99*w,low)]
        rings.append([(x,t,z) for x,t in [(-x,t) for x,t in half[:0:-1]]+half])
    skin(rings,0,True)
    for ring in (rings[0],rings[-1]):
        for a,b in zip(ring,ring[1:]):
            m.quad(body,1,a,b,(b[0],.24,b[2]),(a[0],.24,a[2]))
    m.loft(body,1,[(-2.54,.95,.14,.26),(-2.04,1.19,.15,.27),
                   (-1,.99,.16,.29),(.95,1.01,.16,.29),(2.39,1.13,.18,.32)])
    # Panoramic canopy with thin body-colour pillars and a contrasting roof.
    glass=[]
    for z,w,h in [(-1.15,.67,.86),(-.91,.78,.99),(-.37,.79,roof-.065),
                  (-.13,.77,roof),(.45,.75,roof-.01),(.72,.74,roof-.07),
                  (1.35 if not muscle else 1.02,.69,1.01),(1.56,.62,.94)]:
        glass.append([(w*x,.82+(h-.82)*t,z) for x,t in
                      [(-1,0),(-.86,.74),(-.66,.95),(0,1),(.66,.95),(.86,.74),(1,0)]])
    skin(glass,2,True)
    skin([[(x,y+.009,z) for x,y,z in row[2:5]] for row in glass[2:6]],0,True)
    for s in [-1,1]:
        k=2 if s<0 else 4
        skin([[(x,y+.012,z),(x+s*.044,y+.004,z)] for x,y,z in (r[k] for r in glass)],0)
        strip(0,(s*.78,.87,.75),(s*.51,roof-.05,.57),.045)
        m.box(body,0,(s*.94,1.01,-.57),(.25,.08,.18))
        m.box(body,1,(s*.80,.94,-.57),(.23,.06,.06))
        # Side intakes, rocker blades and recessed hood ducts.
        m.quad(body,1,(s*1.093,.36,-.17),(s*1.174,.32,.91),
               (s*1.174,.80,.91),(s*1.095,.45,-.17))
        strip(0,(s*1.18,.39,.90),(s*1.10,.36,-.12),.025)
        strip(4,(s*1.186,.42,.83),(s*1.155,.43,.53),.012)
        strip(0,(s*1.10,.29,-.99),(s*1.18,.30,.95),.065)
        lift=.12 if muscle else 0
        m.quad(body,1,(s*.13,.673+lift,-2.23),(s*.36,.685+lift,-2.23),
               (s*.48,.804+lift,-1.3),(s*.19,.805+lift,-1.3))
        # Swept twin light blades and a dark front grille.
        for dy in [0,.066]:
            t=dy+(.06 if muscle else 0)
            strip(5,(s*.48,.51+t,-2.495),(s*.81,.57+t,-2.495),.029)
            strip(5,(s*.81,.57+t,-2.495),(s*1.06,.74+t,-2.28),.029)
        strip(0,(s*.3,.27,-2.51),(s*.95,.28,-2.51),.042)
        strip(0,(s*.86,.28,-2.5),(s*1.05,.71,-2.29),.055)
        for j in range(3):
            x=.58+j*.075
            strip(5,(s*x,.48+lift*.25+.012*j,-2.50),(s*(x+.048),.48+lift*.25+.012*j,-2.50),.026)
        strip(4,(s*.10,.265,-2.538),(s*.37,.265,-2.538),.015)
        # Rear chevron light signatures, quad fins and twin turbine outlets.
        strip(6,(s*.08,.79,2.355),(s*1.04,.84,2.355),.047)
        strip(6,(s*.56,.71,2.357),(s*1.04,.84,2.357),.026)
        for i in range(3):
            strip(6,(s*(.74+.083*i),.64,2.36),(s*(.78+.083*i),.742,2.36),.022)
        strip(0,(s*.08,.86,2.35),(s*1.06,.90,2.35),.037)
        for x in [.18,.84,1.0]:m.box(body,1,(s*x,.27,2.36),(.026,.23,.29))
        for i in range(16):
            def nozzle(j,r,z):
                a=j*math.tau/16
                return (s*.48+r*math.cos(a),.48+r*math.sin(a),z)
            m.quad(body,4,nozzle(i,.157,2.45),nozzle(i+1,.157,2.45),
                   nozzle(i+1,.125,2.45),nozzle(i,.125,2.45))
            m.quad(body,1,nozzle(i,.157,2.45),nozzle(i,.16,2.34),
                   nozzle(i+1,.16,2.34),nozzle(i+1,.157,2.45))
        m.box(body,1,(s*.68,(wing+.92)/2,2.04),(.045,wing-.89,.17))
        m.box(body,0,(s*1.16,wing,2.09),(.035,.17,.42))
    m.box(body,1,(0,wing,2.08),(2.31,.054,.33))
    m.box(body,0,(0,wing+.018,2.247),(2.32,.028,.018))
    for i in range(5):m.box(body,1,(0,1.08-i*.029,1.26+i*.135),(.96,.035,.085))
    for s in [-1,1]:
        for z,label in [(-1.52,'F'),(1.54,'R')]:
            name=f'Wheel_{label}{"L" if s<0 else "R"}'
            m.transforms[name]=[s*1.06,.45,z]
            m.ring(name,3,.45,.29,24)
            def rim(i,r,depth):
                a=i*math.tau/24
                return (s*depth,math.sin(a)*r,math.cos(a)*r)
            for i in range(24):
                m.quad(name,4,rim(i,.32,.15),rim(i+1,.32,.15),rim(i+1,.29,.15),rim(i,.29,.15))
                m.tri(name,3,(s*.12,0,0),rim(i,.31,.12),rim(i+1,.31,.12))
            for i in range(0,24,3):
                m.quad(name,4,rim(i,.04,.165),rim(i+.9,.04,.165),rim(i+1.4,.30,.152),rim(i+1,.30,.152))
            m.box(name,4,(0,0,0),(.35,.11,.11))
    return m.save(filename)

def road():
    mats=[material('Wet graphite asphalt',(.038,.047,.065),.55,.25),
          material('Barrier alloy',(.10,.14,.20),.7,.3),
          material('Cyan edge',(.03,.65,.9),.1,.3,(.015,.65,1)),
          material('Magenta edge',(.7,.02,.32),.1,.3,(1,.015,.25)),
          material('Lane reflectors',(.72,.82,.89),.15,.35,(.11,.16,.20))]
    m=Model('128 metre seamless neon highway',mats)
    m.box('Highway',0,(0,-.10,-64),(13.8,.20,128))
    for s in [-1,1]:
        m.box('Highway',1,(s*7.5,-.16,-64),(1.2,.3,128))
        m.box('Highway',1,(s*7.7,.65,-64),(.16,.18,128))
        m.box('Highway',2 if s<0 else 3,(s*7.7,.77,-64),(.06,.055,128))
        m.box('Highway',2 if s<0 else 3,(s*6.64,.012,-64),(.10,.02,128))
        for i in range(16): m.box('Highway',1,(s*7.7,.27,-i*8-4),(.10,.74,.1))
    for x in [-2.18,2.18]:
        for i in range(16): m.box('Highway',4,(x,.012,-i*8-3),(.15,.015,3.1))
    return m.save('neon_highway_128.glb')

def tower(filename, variant):
    mats=[material('Obsidian facade',(.035,.055,.09),.45,.3),
          material('Cyan windows',(.07,.30,.48),.1,.35,(.025,.28,.50)),
          material('Warm offices',(.4,.27,.12),.05,.5,(.38,.23,.08)),
          material('Neon architecture',(.42,.015,.24),.3,.3,(.8,.008,.30))]
    m=Model('Neon skyline tower',mats)
    height=18+variant*7; width=5.4+variant*.5
    m.box('Skyline',0,(0,height/2,0),(width,height,5))
    m.box('Skyline',0,(0,height+1.2,0),(width*.60,2.4,4))
    for x in [-width/2,width/2]: m.box('Skyline',3,(x,height/2,2.51),(.055,height,.055))
    for y in range(2,int(height),2):
        for x in [-1.7,-.85,0,.85,1.7]:
            mat=2 if (int(y)+int(x*10))%7==0 else 1
            for z in [-2.51,2.51]: m.box('Skyline',mat,(x,y,z),(.46,.58,.035))
    for y in [height*.2,height*.7,height]: m.box('Skyline',3,(0,y,0),(width+.12,.07,5.12))
    m.box('Skyline',1,(0,height+4,0),(.08,5,.08))
    return m.save(filename)

if __name__=='__main__':
    results=[car('apex_red.glb',(.72,.015,.035),0),car('muscle_gold.glb',(.87,.34,.025),1),
             car('gt_silver.glb',(.38,.44,.53),2),car('coupe_blue.glb',(.015,.23,.62),3),road(),
             tower('skyline_cyan.glb',0),tower('skyline_magenta.glb',1)]
    (OUT/'assets.json').write_text(json.dumps({'version':1,'original_assets':True,'assets':results},indent=2)+'\n')
    print(json.dumps(results,indent=2))
