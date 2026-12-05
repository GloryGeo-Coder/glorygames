"""Build the original Starfall v4.1 models. +Y up, flight nose +Z.
All detail is geometry/material data inside the GLBs; no remote texture dependencies.
"""
from pathlib import Path
import importlib.util
import math
import json
import struct
import hashlib

spec = importlib.util.spec_from_file_location("wga_geometry", Path(__file__).with_name("build-high-speed-racer-assets.py"))
g = importlib.util.module_from_spec(spec)
spec.loader.exec_module(g)
g.OUT = Path(__file__).resolve().parents[1] / "apps/web/public/games/space-dodger/assets/models/starfall"
mat = g.material
assets = []


class Model(g.Model):
    def smooth_tri(self, name, material, points, normals):
        self.groups[name, material].extend((list(p), list(n)) for p, n in zip(points, normals))


def save(model, name):
    entry = model.save(name)
    path = g.OUT / name
    raw = path.read_bytes()
    length = struct.unpack_from("<I", raw, 12)[0]
    doc = json.loads(raw[20:20 + length])
    doc["asset"]["generator"] = "WebGameArena Starfall visual asset builder v4.1"
    doc["extras"]["forward"] = "+Z"
    text = json.dumps(doc, separators=(",", ":")).encode()
    text += b" " * (-len(text) % 4)
    tail = raw[20 + length:]
    data = struct.pack("<III", 0x46546C67, 2, 20 + len(text) + len(tail))
    data += struct.pack("<II", len(text), 0x4E4F534A) + text + tail
    path.write_bytes(data)
    entry.update(bytes=len(data), sha256=hashlib.sha256(data).hexdigest())
    assets.append(entry)


def bevel(m, name, material, pos, size, amount=.12):
    """Closed chamfered box; face normals retain crisp manufactured edges."""
    half = [v / 2 for v in size]
    cut = min(amount, min(half) * .45)
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        a, b = half[u], half[v]
        outline = [(-a + cut, -b), (a - cut, -b), (a, -b + cut), (a, b - cut),
                   (a - cut, b), (-a + cut, b), (-a, b - cut), (-a, -b + cut)]
        for side in [-1, 1]:
            points = []
            for x, y in outline:
                p = list(pos)
                p[axis] += side * half[axis]
                p[u] += x
                p[v] += y
                points.append(p)
            if side < 0:
                points.reverse()
            for i in range(1, 7):
                m.tri(name, material, points[0], points[i], points[i + 1])
    # Each bevel edge joins the adjacent face polygons.
    for axis in range(3):
        u, v = (axis + 1) % 3, (axis + 2) % 3
        for su in [-1, 1]:
            for sv in [-1, 1]:
                points = []
                for end, face in [(-1, u), (1, u), (1, v), (-1, v)]:
                    p = list(pos)
                    p[axis] += end * (half[axis] - cut)
                    p[u] += su * (half[u] if face == u else half[u] - cut)
                    p[v] += sv * (half[v] if face == v else half[v] - cut)
                    points.append(p)
                if su * sv > 0:
                    points.reverse()
                m.quad(name, material, *points)
    for sx in [-1, 1]:
        for sy in [-1, 1]:
            for sz in [-1, 1]:
                signs = [sx, sy, sz]
                p = []
                for axis in range(3):
                    p.append([pos[i] + signs[i] * (half[i] if i == axis else half[i] - cut) for i in range(3)])
                if sx * sy * sz < 0:
                    p.reverse()
                m.tri(name, material, *p)


def tube(m, name, material, x, y, sections, segments=16):
    """Smooth axial metal / reactor rings. Each section is (z, radius)."""
    for (z0, r0), (z1, r1) in zip(sections, sections[1:]):
        slope = (r0 - r1) / (z1 - z0)
        norm = math.sqrt(1 + slope * slope)
        for i in range(segments):
            angles = [i * math.tau / segments, (i + 1) * math.tau / segments]
            a, b = angles
            p = [(x + math.cos(t) * r, y + math.sin(t) * r, z) for z, r, t in
                 [(z0, r0, a), (z0, r0, b), (z1, r1, b), (z1, r1, a)]]
            n = [(math.cos(t) / norm, math.sin(t) / norm, slope / norm) for t in [a, b, b, a]]
            if z1 < z0:
                p.reverse()
                n.reverse()
            m.smooth_tri(name, material, p[:3], n[:3])
            m.smooth_tri(name, material, [p[0], p[2], p[3]], [n[0], n[2], n[3]])


def disk(m, name, material, x, y, z, radius, segments=16, rear=False):
    for i in range(segments):
        a, b = i * math.tau / segments, (i + 1) * math.tau / segments
        p = [(x, y, z), (x + math.cos(a) * radius, y + math.sin(a) * radius, z),
             (x + math.cos(b) * radius, y + math.sin(b) * radius, z)]
        if rear:
            p.reverse()
        m.tri(name, material, *p)


def wing(m, material, side, width, sweep):
    a = (side * .42, -.06, .7 + sweep)
    b = (side * width, -.15, -.3 + sweep)
    c = (side * (width - .12), -.16, -1.23)
    d = (side * .4, -.06, -1.25)
    top = [a, b, c, d]
    if side < 0:
        top.reverse()
    bottom = [(x, y - .13, z) for x, y, z in top]
    m.quad("Hull", material, *top)
    m.quad("Hull", 1, *reversed(bottom))
    for i in range(4):
        j = (i + 1) % 4
        m.quad("Hull", 1, top[i], bottom[i], bottom[j], top[j])


def fighter(filename, variant):
    hero = variant == 0
    colors = [(.63, .72, .83), (.15, .20, .28), (.30, .16, .19), (.23, .29, .28)]
    materials = [
        mat("Ceramic armour", colors[variant], .38, .31, coat=True),
        mat("Graphite frame", (.022, .031, .048), .42, .46),
        mat("Polarised canopy", (.025, .13, .22), .45, .13, coat=True),
        mat("Crimson markings", (.72, .025, .055), .3, .32, (.12, .003, .006)),
        mat("Ion reactor", (.12, .58, .85) if hero else (.85, .065, .025), .1, .28,
            (.15, .75, 1) if hero else (1, .04, .012)),
        mat("Titanium edges", (.35, .43, .52), .65, .25)
    ]
    m = Model("Pathfinder" if hero else ["", "Red scout", "Siege fighter", "Warden drone"][variant], materials)
    # Preserve flight envelope; silhouettes differ through sweep, fuselage and nacelles.
    width = [1.9, 1.45, 1.8, 1.7][variant]
    m.loft("Hull", 0, [(-1.72, .46, -.2, .21), (-1.1, .62, -.23, .3),
                      (-.35, .65, -.22, .34), (.5, .48, -.18, .27),
                      (1.45, .23, -.08, .14), (2.1, .028, -.015, .045)])
    m.loft("Hull", 1, [(-.65, .34, .23, .38), (0, .37, .26, .66), (.64, .25, .2, .48), (1.05, .13, .13, .24)])
    m.loft("Hull", 2, [(-.51, .29, .34, .4), (0, .315, .36, .605), (.6, .21, .29, .43), (.87, .13, .22, .26)])
    for side in [-1, 1]:
        wing(m, 0, side, width, [.2, -.3, -.1, .65][variant])
        # Flush livery and panel strips follow the wing, rather than glowing solid wings.
        m.box("Hull", 3, (side * (width * .66), -.095, -.56), (.13, .025, .95))
        m.box("Hull", 5, (side * (width - .13), -.12, -.63), (.055, .05, 1.05))
        bevel(m, "Hull", 0, (side * .59, .015, -1.29), (.46, .48, .98), .07)
        tube(m, "Hull", 5, side * .59, .015, [(-1.81, .18), (-1.64, .23), (-1.26, .21)])
        tube(m, "Hull", 1, side * .59, .015, [(-1.825, .15), (-1.55, .12)])
        disk(m, "Hull", 4, side * .59, .015, -1.84, .13, rear=True)
        tube(m, "Hull", 4, side * .59, .015, [(-1.835, .17), (-1.85, .155)])
        for i in range(4):
            m.box("Hull", 1, (side * .59, .26, -1.48 + i * .14), (.3, .025, .048))
        # Twin tapered tail fins, navigation light, shoulder intakes.
        outline=[(-1.58,.2),(-1.3,.7),(-1.08,.65),(-.82,.2)]
        left=[(side*.59-.035,y,z) for z,y in outline]
        right=[(side*.59+.035,y,z) for z,y in outline]
        m.quad("Hull",0,*left);m.quad("Hull",0,*reversed(right))
        for i in range(4):
            j=(i+1)%4
            m.quad("Hull",0,left[i],right[i],right[j],left[j])
        bevel(m, "Hull", 1, (side * .48, .21, -.65), (.28, .12, .35), .025)
        m.box("Hull", 4, (side * (width - .08), -.11, -.22), (.075, .045, .12))
        m.box("Hull", 3, (side * .21, .35, -.23), (.045, .025, .48))
        if variant == 2:
            bevel(m, "Hull", 0, (side * 1.13, -.02, -.35), (.45, .35, 1.25), .06)
            tube(m, "Hull", 5, side * 1.13, -.02, [(.28, .12), (.72, .08)], 12)
            disk(m, "Hull", 4, side * 1.13, -.02, .73, .07, 12)
        if variant == 3:
            tube(m, "Hull", 5, side * 1.25, .02, [(-.5, .35), (-.28, .35)], 16)
            disk(m, "Hull", 2, side * 1.25, .02, -.27, .27)
    disk(m, "Nose", 5, 0, .02, 2.105, .028, 8)
    save(m, filename)


def expedition_fleet():
    # Original Sunskipper courier and seven alien silhouettes. +Z is forward.
    # Work in the flight collision envelope. Small markings are emissive geometry.
    def paint(color, light):
        return [mat('Hull ceramic', color,.23,.34,coat=True),
                mat('Recessed graphite',(.025,.044,.081),.38,.4),
                mat('Panel alloy',tuple(v*.52 for v in color),.32,.34),
                mat('Drive light',light,.1,.26,light),
                mat('Warm ports',(1,.56,.18),.12,.32,(1,.38,.07)),
                mat('Navigation red',(.75,.013,.03),.12,.28,(1,.018,.012))]
    def deck(m,x,z,rx,rz,rings,n=32):
        def point(i,r,y):
            a=math.tau*i/n
            return x+rx*r*math.sin(a),y,z+rz*r*math.cos(a)
        for (ra,ya,_),(rb,yb,material) in zip(rings,rings[1:]):
            for i in range(n):
                shade=material if material!=-1 else (2 if i%8 in (0,4) else 0)
                m.quad('Hull',shade,point(i,ra,ya),point(i+1,ra,ya),
                       point(i+1,rb,yb),point(i,rb,yb))
    def spar(m,material,a,b,width,height):
        # Swept, tapered solid plate between two transverse stations.
        x,y,z=a; X,Y,Z=b
        if X<x: x,y,z,X,Y,Z=X,Y,Z,x,y,z; width=width[::-1]
        def ring(x,y,z,w):
            return [(x,y-height,z-w),(x,y+height,z-w),(x,y+height,z+w),(x,y-height,z+w)]
        l,r=ring(x,y,z,width[0]),ring(X,Y,Z,width[1])
        m.quad('Hull',material,*reversed(l));m.quad('Hull',material,*r)
        for i in range(4):
            j=(i+1)%4
            m.quad('Hull',material,l[i],l[j],r[j],r[i])
    # Sunskipper. A compact lifting body with swept, cranked wings and
    # integral engines. All surfaces are authored here, including the livery.
    m=Model('Sunskipper courier',[
        mat('Solar enamel',(1,.211,.019),.19,.28,coat=True),
        mat('Carbon',(.017,.024,.044),.26,.44),
        mat('Titanium',(.19,.27,.37),.55,.33),
        mat('Ice plasma',(.07,.67,1),.1,.2,(.03,.58,1)),
        mat('Ivory ceramic',(.93,.91,.81),.16,.34,coat=True),
        mat('Amber lamps',(1,.31,.015),.1,.3,(1,.14,.004)),
        mat('Polar glass',(.012,.112,.22),.68,.14,(0,.035,.09),coat=True),
        mat('Drive cores',(.8,1,1),0,.28,(.7,1,1)),
        mat('Midnight blue',(.034,.066,.13),.32,.36)])
    def shell(name,material,stations):
        # Longitudinal chamfered sections, from the tail to the nose.
        rings=[]
        for x,z,w,lo,hi in stations:
            h=hi-lo
            rings.append([(x+w*u,lo+h*v,z) for u,v in
                [(-.62,0),(-1,.31),(-.94,.66),(-.58,1),(.58,1),(.94,.66),(1,.31),(.62,0)]])
        for l,r in zip(rings,rings[1:]):
            for i in range(8):
                j=(i+1)%8
                m.quad(name,material,l[i],r[i],r[j],l[j])
        for i in range(1,7):
            m.tri(name,material,rings[0][0],rings[0][i],rings[0][i+1])
            m.tri(name,material,rings[-1][0],rings[-1][i+1],rings[-1][i])
    shell('Keel',1,[(0,-1.62,.48,-.22,.19),(0,-.67,.91,-.32,.32),
                    (0,.74,.60,-.22,.27),(0,2.55,.075,-.07,.035)])
    shell('Spine',0,[(0,-1.5,.34,.02,.25),(0,-.44,.52,.15,.43),
                     (0,.73,.49,.04,.36),(0,2.49,.09,-.04,.063)])
    shell('Cockpit seal',1,[(0,-.43,.29,.34,.47),(0,.31,.414,.29,.66),
                           (0,.87,.33,.22,.53),(0,1.63,.09,.09,.18)])
    shell('Canopy',6,[(0,-.31,.26,.4,.49),(0,.3,.376,.34,.68),
                      (0,.85,.302,.26,.55),(0,1.53,.09,.15,.225)])
    shell('Glass reflection',3,[(-.16,.28,.016,.677,.688),(-.12,.84,.009,.54,.56),(-.045,1.37,.002,.29,.303)])
    shell('Nose blaze',4,[(0,1.64,.115,.17,.196),(0,2.34,.028,.069,.092)])
    for i in range(6):
        m.box('Heat sink',1,(0,.286+i*.026,-1.39+i*.142),(.42,.038,.086))
    for side in (-1,1):
        def foil(material,a,b,w,h):
            spar(m,material,(side*a[0],*a[1:]),(side*b[0],*b[1:]),w,h)
        # Broken leading edge and contrasting ceramic identification bands.
        foil(1,(.38,0,.02),(2.32,.19,-1.65),(1.18,.24),.082)
        foil(0,(.85,.065,-.38),(1.52,.135,-.97),(.86,.54),.065)
        foil(4,(1.54,.137,-.987),(1.77,.161,-1.19),(.53,.42),.055)
        foil(8,(1.79,.164,-1.21),(2.09,.191,-1.45),(.41,.285),.045)
        foil(0,(2.10,.19,-1.46),(2.33,.22,-1.65),(.28,.23),.04)
        foil(3,(1.1,.14,.29),(2.26,.245,-1.38),(.019,.016),.01)
        foil(5,(1.42,.13,-1.54),(1.94,.18,-1.78),(.035,.026),.028)
        shell('Winglet',8,[(side*2.32,-1.98,.06,.09,.36),(side*2.32,-1.38,.067,.16,.32),
                           (side*2.29,-1.09,.018,.17,.22)])
        m.box('Tip light',3,(side*2.32,.22,-1.984),(.074,.094,.018))
        # Canted twin fins rise directly out of the shoulders.
        foil(8,(.92,.16,-.88),(1.34,.94,-1.62),(.56,.19),.064)
        foil(0,(1.34,.94,-1.62),(1.42,1.09,-1.76),(.19,.12),.061)
        foil(4,(1.21,.7,-1.39),(1.25,.775,-1.46),(.285,.248),.072)
        x=side*.69
        shell('Drive casing',8,[(x,-1.64,.39,-.32,.32),(x,-.63,.47,-.34,.43),
                                (x,.34,.32,-.17,.31),(side*.47,1.22,.086,-.08,.15)])
        shell('Cowl',4,[(x,-1.38,.265,.19,.366),(x,-.62,.334,.23,.47),
                         (x,.35,.19,.15,.33),(side*.5,1.09,.063,.06,.167)])
        shell('Cowl stripe',0,[(x,-1.38,.075,.35,.374),(x,-.62,.091,.44,.48),(x,.32,.05,.3,.345)])
        for j in range(3):
            m.box('Intake slots',1,(x,.457-j*.022,-.76-j*.16),(.28,.026,.06))
        for z,radius,material in [(-1.63,.365,2),(-1.76,.32,1),(-1.83,.28,2),(-1.86,.236,3),(-1.89,.143,7)]:
            tube(m,'Turbines',material,x,0,[(z,radius),(z+.14,radius*1.05)],12)
            disk(m,'Turbines',material,x,0,z,radius,12,True)
        m.box('Tail lights',5,(side*.245,.09,-1.626),(.17,.04,.02))
    # Batch fixed panels by finish for small mobile GPUs.
    groups=list(m.groups.items())
    m.groups.clear()
    for (_,finish),vertices in groups:
        m.groups['Airframe',{8:1,5:0}.get(finish,finish)].extend(vertices)
    save(m,'sunskipper.glb')

    # Each family has its own planform, light colour and recognisable central core.
    for name,color,light,stations in [
      ('skate',(.62,.105,.09),(1,.13,.026),[(.18,0,.17,.52),(1,.08,-.3,.38),(1.65,.46,-1.1,.06)]),
      ('needle',(.45,.18,.7),(.95,.08,.85),[(.18,0,-.4,.38),(.76,-.1,-.82,.32),(.95,.2,1.35,.025)]),
      ('bastion',(.59,.32,.07),(1,.49,.035),[(.22,0,0,.65),(1,.4,0,.76),(1.45,.36,.32,.29)]),
      ('mantle',(.34,.18,.72),(.54,.22,1),[(.24,0,.2,.62),(1.25,.24,.28,.84),(1.86,-.14,-.35,.28),(2,.13,-1,.05)]),
      ('halo',(.11,.47,.4),(.12,1,.55),[(.22,0,0,.33),(1.25,.04,0,.23),(1.55,.56,.08,.09)]),
      ('crescent',(.15,.34,.65),(.1,.75,1),[(.22,0,-.42,.36),(1.04,.15,-.2,.35),(1.58,.34,.42,.3),(1.76,.45,1.36,.02)]),
      ('orchid',(.69,.08,.35),(1,.13,.54),[(.18,0,.15,.31),(.85,.38,.06,.53),(1.45,.72,-.5,.045)])]:
        m=Model(name,paint(color,light))
        wide=name in ('mantle','bastion')
        deck(m,0,0,.69 if wide else .46,1.15 if name=='needle' else .81,
             [(0,-.41,0),(.85,-.18,2),(1,.05,1),(.94,.24,0),(.52,.43,-1),(.48,.44,1),(.28,.53,3),(0,.57,3)],12)
        tube(m,'Hull',1,0,.02,[(.43,.24),(.8,.21)],12)
        disk(m,'Hull',3,0,.02,.81,.18,12)
        for side in (-1,1):
            for j,((x,y,z,w),(X,Y,Z,W)) in enumerate(zip(stations,stations[1:])):
                a=(side*x,y,z);b=(side*X,Y,Z)
                spar(m,j%2*2,a,b,(w,W),.11)
                spar(m,3,(a[0],y+.12,z+w*.54),(b[0],Y+.12,Z+W*.54),(.041,.023),.012)
                if name=='orchid':
                    spar(m,2,(a[0],-y,z),(b[0],-Y,Z),(.76*w,.76*W),.09)
                if name=='needle' and j==1:
                    spar(m,1,(side*.76,0,-.62),(side*1.55,.06,-1.4),(.22,.04),.07)
            if wide:
                x=side*1.02
                bevel(m,'Hull',1,(x,.28,.65),(.57,.57,.84))
                for i in range(3):
                    m.box('Hull',3,(x,.13+i*.15,1.077),(.36,.054,.018))
        # Concentric armour and a luminous segmented collar around each core.
        deck(m,0,0,.41 if wide else .28,.46,[(1,.372,1),(.82,.46,1),(.71,.472,3),(.57,.493,1)],12)
        for side in (-1,1):
            for i in range(4):
                t=.22+i*.16
                x,y,z,w=stations[0];X,Y,Z,W=stations[1]
                at=(side*(x+t*(X-x)),y+t*(Y-y)+.13,z+t*(Z-z))
                m.box('Hull',1,at,(.068,.044,(w+t*(W-w))*.74))
                m.box('Hull',3,(at[0],at[1]+.027,at[2]),(.028,.012,.091))
        if name=='halo':
            for i in range(16):
                a=i*math.tau/16
                m.box('Hull',3,(1.12*math.cos(a),1.12*math.sin(a),0),(.16,.16,.16))
        save(m,name+'.glb')


def fortress():
    materials = [mat("Citadel armour", (.075, .09, .135), .4, .38),
                 mat("Reactor conduits", (.8, .018, .055), .12, .28, (1, .01, .045)),
                 mat("Titanium ribs", (.28, .34, .43), .6, .28),
                 mat("Deep recess", (.012, .018, .03), .2, .55)]
    m = Model("Sovereign citadel", materials)
    m.loft("Citadel", 0, [(-2.5, 1.8, -.85, .15), (-1.2, 4, -.8, .65),
                         (.25, 3.8, -.72, .82), (1.25, 3.35, -.6, .65), (2.2, 2.3, -.4, .3)])
    for side in [-1, 1]:
        for i in range(4):
            x, height = side * (.9 + i * .66), 2.8 - i * .55
            bevel(m, "Citadel", 0, (x, .8 + height * .42, -.65 + i * .3), (.55, height, .65), .1)
            for j in range(3):
                m.box("Citadel", 1, (x, .8 + height * .4 + j * .25, -.31 + i * .3), (.22, .07, .025))
        for z in [-1.6, -.7, .2, 1.1]:
            m.box("Citadel", 2, (side * 2.7, .42, z), (1.3, .08, .13))
        for x in [1.4, 2.7]:
            bevel(m, "Citadel", 0, (side * x, -.25, 1.7), (.36, .45, 1.3), .06)
            tube(m, "Citadel", 2, side * x, -.25, [(2.1, .19), (2.8, .15), (3.0, .2)], 12)
            disk(m, "Citadel", 3, side * x, -.25, 3.01, .14, 12)
        tube(m, "Citadel", 2, side * 1.2, -.18, [(-2.51, .4), (-2.16, .5)], 16)
        disk(m, "Citadel", 1, side * 1.2, -.18, -2.52, .29, rear=True)
    tube(m, "Citadel", 2, 0, .03, [(2.22, .9), (2.4, .85), (2.42, .64)], 32)
    tube(m, "Reactor", 1, 0, .03, [(2.43, .6), (2.44, .53)], 32)
    disk(m, "Reactor", 1, 0, .03, 2.405, .47, 32)
    for i in range(12):
        a = i * math.tau / 12
        m.box("Citadel", 3, (math.cos(a) * .76, .03 + math.sin(a) * .76, 2.43), (.095, .095, .12))
    save(m, "sovereign_citadel.glb")


def rock(filename, ice=False):
    materials = [mat("Glacial stone" if ice else "Basalt", (.24, .38, .47) if ice else (.12, .085, .09), .08, .7),
                 mat("Fresh fracture", (.4, .57, .65) if ice else (.24, .17, .16), .15, .57),
                 mat("Crystal vein" if ice else "Magma fissure", (.09, .5, .68) if ice else (.7, .07, .008), .05, .38,
                     (.05, .28, .46) if ice else (.75, .035, .002))]
    m = Model("Cryo shard" if ice else "Lava asteroid", materials)
    segments, rings = (16, 9) if ice else (24, 13)
    points = []
    for j in range(rings + 1):
        latitude = math.pi * j / rings
        ring = []
        for i in range(segments):
            longitude = math.tau * i / segments
            r = 1 + .11 * math.sin(i * 2.7 + j * 1.9) + .07 * math.sin(i * 4.1 - j)
            # Broad crater basin and fractured surface, rather than emissive polygon patches.
            crater = math.exp(-((latitude - 1.05) ** 2 + (longitude - 2.1) ** 2) * 8)
            r -= .22 * crater
            ring.append((math.sin(latitude) * math.cos(longitude) * r,
                         math.cos(latitude) * (1.08 if ice else .95),
                         math.sin(latitude) * math.sin(longitude) * r))
        points.append(ring)
    for j in range(rings):
        for i in range(segments):
            k = (i + 1) % segments
            material = 1 if (i * 3 + j * 7) % 11 < 3 else 0
            m.quad("Asteroid", material, points[j][i], points[j][k], points[j + 1][k], points[j + 1][i])
    for i in range(18):
        j, k = 2 + (i * 7) % (rings - 3), (i * 5) % segments
        a, b = points[j][k], points[j + 1][(k + i % 2) % segments]
        a = tuple(v * 1.009 for v in a)
        b = tuple(v * 1.009 for v in b)
        c = (b[0] + .025, b[1] + .01, b[2] + .025)
        m.tri("Asteroid", 2, a, b, c)
    save(m, filename)


def relay():
    m = Model("Remnant command relay", [
        mat("Relay alloy", (.28, .34, .42), .6, .28), mat("Solar cells", (.015, .045, .10), .35, .26),
        mat("Signal red", (.8, .02, .06), .1, .3, (.8, .01, .03))])
    bevel(m, "Relay", 0, (0, 0, 0), (.65, .65, .65), .1)
    for side in [-1, 1]:
        m.box("Relay", 0, (side * 1.15, 0, 0), (1.5, .08, .95))
        for col in range(5):
            for row in range(3):
                m.box("Relay", 1, (side * (.52 + col * .27), .052, (row - 1) * .28), (.23, .02, .23))
        m.box("Relay", 0, (0, side * .9, 0), (.065, 1.4, .065))
        m.box("Relay", 2, (0, side * 1.51, 0), (.095, .07, .095))
    tube(m, "Relay", 0, 0, 0, [(.32, .26), (.46, .31), (.5, .18)], 24)
    disk(m, "Relay", 2, 0, 0, .505, .14, 24)
    save(m, "command_relay.glb")


def ark():
    m = Model("Dawn Ark", [mat("Ark ceramic", (.55, .63, .72), .32, .35),
                           mat("Ion lights", (.02, .45, .7), .1, .3, (.025, .55, .85)),
                           mat("Graphite decks", (.025, .045, .075), .35, .48),
                           mat("Alloy seams", (.28, .37, .44), .55, .32)])
    m.loft("Ark", 0, [(-2.6, .55, -.5, .5), (-1.8, 1.1, -.55, .65), (.8, 1, -.55, .64), (2.6, .2, -.2, .2)])
    bevel(m, "Ark", 2, (0, .65, .4), (.82, .25, .8), .06)
    for side in [-1, 1]:
        for z in [-1.5, -.3, .9]:
            bevel(m, "Ark", 0, (side * 1.08, 0, z), (.35, 1.05, 1), .08)
            m.box("Ark", 2, (side * 1.08, .535, z), (.26, .02, .7))
            m.box("Ark", 1, (side * 1.27, .16, z), (.02, .1, .6))
            for y in [-.32, .36]:
                m.box("Ark", 3, (side * 1.27, y, z), (.03, .05, .82))
        tube(m, "Ark", 3, side * .72, .1, [(-2.62, .25), (-2.2, .32)], 20)
        disk(m, "Ark", 1, side * .72, .1, -2.63, .18, 20, rear=True)
        for i in range(8):
            m.box("Ark", 1, (side * .68, .65, -1.3 + i * .3), (.12, .02, .06))
    save(m, "dawn_ark.glb")


def ring():
    m = Model("Orbital navigation ring", [
        mat("Station metal", (.23, .30, .39), .55, .32), mat("Guide cyan", (.03, .5, .7), .1, .3, (.02, .55, .8)),
        mat("Dark trusses", (.025, .04, .07), .4, .44)])
    # Closed octagonal cross-section: both side walls and bevels, no paper-thin annulus.
    profile = [(9.15, -.55), (9.85, -.55), (10, -.35), (10, .35),
               (9.85, .55), (9.15, .55), (9, .35), (9, -.35)]
    count = 64
    for i in range(count):
        a, b = i * math.tau / count, (i + 1) * math.tau / count
        for j in range(8):
            r0, z0 = profile[j]
            r1, z1 = profile[(j + 1) % 8]
            m.quad("Ring", 0, (math.cos(a) * r0, math.sin(a) * r0, z0),
                   (math.cos(b) * r0, math.sin(b) * r0, z0),
                   (math.cos(b) * r1, math.sin(b) * r1, z1), (math.cos(a) * r1, math.sin(a) * r1, z1))
        m.quad("Ring", 1, (math.cos(a) * 9.12, math.sin(a) * 9.12, -.56),
               (math.cos(b) * 9.12, math.sin(b) * 9.12, -.56),
               (math.cos(b) * 9.23, math.sin(b) * 9.23, -.56), (math.cos(a) * 9.23, math.sin(a) * 9.23, -.56))
    for i in range(12):
        a = i * math.tau / 12
        bevel(m, "Ring", 2, (math.cos(a) * 9.55, math.sin(a) * 9.55, -.59), (.38, .38, .24), .04)
    save(m, "orbital_ring.glb")


def pod():
    m = Model("Survey crew escape pod", [mat("Pod ceramic", (.66, .73, .80), .25, .32),
                                         mat("Rescue beacon", (.04, .65, .26), .1, .3, (.03, .8, .3)),
                                         mat("Polarised window", (.018, .08, .14), .4, .16, coat=True),
                                         mat("Frame", (.10, .16, .20), .6, .35)])
    m.loft("Pod", 0, [(-.9, .25, -.25, .25), (-.5, .45, -.38, .4), (.45, .45, -.38, .4), (.85, .22, -.2, .2)])
    bevel(m, "Pod", 2, (0, .395, 0), (.5, .055, .6), .02)
    for side in [-1, 1]:
        bevel(m, "Pod", 3, (side * .43, -.02, 0), (.11, .5, .85), .035)
        m.box("Pod", 1, (side * .495, .1, 0), (.025, .09, .5))
        tube(m, "Pod", 3, side * .24, -.15, [(-.91, .09), (-.75, .12)], 12)
        disk(m, "Pod", 1, side * .24, -.15, -.92, .065, 12, rear=True)
    disk(m, "Pod", 1, 0, .02, .86, .075, 16)
    save(m, "escape_pod.glb")


if __name__ == "__main__":
    for name, index in [("pathfinder.glb", 0), ("red_scout.glb", 1), ("siege_fighter.glb", 2), ("warden_drone.glb", 3)]:
        fighter(name, index)
    fortress()
    rock("lava_asteroid.glb")
    rock("cryo_shard.glb", True)
    relay()
    ark()
    ring()
    pod()
    expedition_fleet()
    (g.OUT / "assets.json").write_text(json.dumps({
        "license": "Original WebGameArena assets; Glory Mulopo", "forward": "+Z", "revision": "5.0",
        "assets": assets
    }, indent=2) + "\n")
    print(json.dumps(assets, indent=2))
