"""Run with Blender --background --factory-startup --python safari-assets.py -- [blend output]"""
import bpy, random, math, sys
from pathlib import Path
from mathutils import Vector, Euler
from math import sin, cos, pi
out=Path(__file__).resolve().parents[1]/'public/games/safari-tycoon'
bpy.ops.wm.read_factory_settings(use_empty=True)
random.seed(31)
def paint(hex):
    return tuple((c/255)**2.2 for c in bytes.fromhex(hex))+(1,)
skin="977d66"
def start():
    global verts,faces,cols
    verts,faces,cols=[],[],[]
def add(v,c,f=1):
    verts.append(v)
    cols.append(tuple(k*f for k in paint(c)[:3])+(1,))
def finish(name,pivot=(0,0,0),smooth=True):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata([Vector(v)-Vector(pivot) for v in verts],[],faces)
    mesh.update()
    a=mesh.color_attributes.new(name="Color",type="FLOAT_COLOR",domain="POINT")
    for i,c in enumerate(cols):a.data[i].color=c
    for p in mesh.polygons:p.use_smooth=smooth
    obj=bpy.data.objects.new(name,mesh)
    bpy.context.collection.objects.link(obj)
    obj.location=pivot
    start()
def rings(rows,c,n=20,grain=.015,rot=(0,0,0),at=(0,0,0)):
    base=len(verts)
    mat=Euler(rot).to_matrix()
    for i,(x,y,z,w,d) in enumerate(rows):
        for j in range(n):
            a=j*2*pi/n
            p=mat@Vector((x+w*cos(a),y+d*sin(a),z))+Vector(at)
            add(p,c,random.uniform(1-grain,1+grain)*(.77+.3*i/len(rows)))
            u=base+i*n+j
            v=base+i*n+(j+1)%n
            if i:faces.append((u-n,v-n,v,u))
    faces.append(tuple(reversed(range(base,base+n))))
    faces.append(tuple(range(len(verts)-n,len(verts))))
def orb(x,y,z,w,d,h,c=skin,ry=0,n=24):
    steps=n//2
    rings([(0,0,h*sin(t),w*cos(t),d*cos(t)) for t in [(i/steps-.5)*3.139 for i in range(steps+1)]],c,n,.085,(0,ry,0),(x,y,z))
def box(x,y,z,w,d,h,c,rot=(0,0,0)):
    mat=Euler(rot).to_matrix()
    b=len(verts)
    for i in range(8):
        add(mat@Vector((w*(i%2-.5),d*((i//2)%2-.5),h*(i//4-.5)))+Vector((x,y,z)),c)
    for face in [(0,2,3,1),(4,5,7,6),(0,1,5,4),(2,6,7,3),(0,4,6,2),(1,3,7,5)]:
        faces.append(tuple(b+i for i in face))
start()
# African elephants. Rounded shoulders, saddle back, tapered chin and a
# mobile ear fan with a raised leading edge and a folded lower lobe.
rings([(-.17,0,.84,.68,.47),(-.21,0,.95,1.09,.63),(-.18,0,1.25,1.46,.79),
       (-.2,0,1.67,1.68,.92),(-.2,0,1.99,1.65,.92),(-.14,0,2.33,1.51,.84),
       (-.09,0,2.57,1.36,.71),(-.07,0,2.76,1.08,.52),(.22,0,2.89,.73,.31),
       (.45,0,2.94,.31,.14),(.53,0,2.95,.07,.03)],skin,54,.055)
finish('Torso')
rings([(-1.94,0,.45,.018,.018),(-1.94,0,1.1,.04,.04),(-1.88,0,1.77,.055,.055),(-1.62,0,2.24,.06,.06)],skin)
for j in range(9):
    orb(-1.98,random.uniform(-.045,.045),.51,.02,.015,.21,'473531',.12+random.random()*.3,10)
finish('Tail',(-1.62,0,2.24))
rings([(1.57,0,1.46,.21,.2),(1.49,0,1.57,.35,.44),(1.52,0,1.87,.58,.63),
       (1.51,0,2.18,.69,.69),(1.45,0,2.41,.73,.73),(1.38,0,2.68,.7,.68),
       (1.32,0,2.93,.59,.57),(1.32,0,3.12,.44,.42),(1.34,0,3.2,.26,.25),
       (1.35,0,3.22,.05,.04)],skin,44,.078)
for s in [-1,1]:
    orb(1.891,s*.481,2.329,.181,.103,.068,skin,-.27)
    orb(1.934,s*.498,2.26,.126,.092,.072,'705347')
    for k in range(3):
        orb(1.923-.013*k,s*(.511+.009*k),2.196-.024*k,.104,.046,.014,'80604a',.14-.068*k,16)
    for k in range(9):
        orb(1.898+k*.016,s*(.593-k*.006),2.304+.009*sin(.39*k),.009,.027,.007,'432e21',n=8)
    orb(1.741,s*.276,1.87,.29,.23,.29)
orb(1.967,0,1.636,.11,.25,.047,'433027',.26)
finish('Head',(1,0,2.2))
for s in [-1,1]:
    orb(1.972,s*.536,2.26,.082,.065,.053,'271913',n=18)
    orb(1.994,s*.565,2.262,.054,.044,.046,'8b471c',n=20)
    orb(2.005,s*.573,2.265,.042,.038,.037,'151315',n=20)
    orb(2.027,s*.593,2.279,.009,.009,.009,'fff9ea',n=10)
finish('Eyes',(1.97,0,2.26))
for s in [-1,1]:
    base=len(verts)
    for i in range(25):
        u=i/24
        r=.085*(1-u)**.74+.002
        normal=Vector((.63-1.63*u,0,.87)).normalized()
        for j in range(16):
            a=j*pi/8
            pt=Vector((1.77+.71*u,s*(.367+.27*u),1.73-.51*u+.54*u*u))
            add(pt+normal*r*sin(a)+Vector((0,r*cos(a),0)),'ffefc6')
            if i:
                k=base+16*i+j;l=base+16*i+(j+1)%16
                faces.append((k-16,l-16,l,k))
finish('Tusks')
for s in [-1,1]:
    base=len(verts)
    for i,(z,y,w,d) in enumerate([(1.42,.77,.024,.02),(1.54,.83,.19,.06),(1.62,.98,.35,.09),
        (1.94,1.11,.52,.11),(2.26,1.18,.66,.14),(2.52,1.17,.73,.14),(2.79,1.14,.74,.13),
        (3.01,1.08,.65,.12),(3.089,1,.52,.09),(3.154,.89,.36,.065),(3.18,.79,.16,.03)]):
        for j in range(72):
            a=j*pi/36
            v=y+s*w*sin(a)
            x=1.96-.87*v+d*cos(a)+.023*sin(12*v+z*1.8)+.065*cos(5*z+v)
            x+=.026*sin(24*v+z*4)+.018*cos(18*z-7*v)
            notch=.034*sin(v*19+z*13)*abs(sin(a))**6
            add((x,s*(v+notch),z+.03*sin(7*v)), 'ba9277' if i>8 or abs(sin(a))>.977 else '9c7964',
                .75+.097*sin(14*v+2*z)+random.random()*.22+.15*cos(a))
            if i:
                k=base+72*i+j;l=base+72*i+(j+1)%72
                faces.append((k-72,l-72,l,k))
    finish('Ear'+str(s),(1.31,s*.62,2.38))
    for j,x in enumerate([-.99,.8]):
        y=s*.5
        rows=[(x,y,.015,.32,.275),(x,y,.1,.35,.3),(x,y,.24,.315,.27),(x,y,.45,.258,.25),(x-.07,y,.65,.27,.26),(x-.08,y,.81,.275,.27),(x,y,1.19,.31,.31),(x,y,1.59,.43,.377),(x,y,1.98,.44,.37),(x,y,2.35,.24,.24)]
        rings(rows,skin,24,.11)
        for a in [-.65,0,.65]:orb(x+.283*cos(a),y+.24*sin(a),.09,.07,.093,.08,'c9b5a0',n=10)
        finish('Foot'+str(j)+str(s),(x,y,1.7))
# The continuous flexible trunk is lofted at runtime.
wood=['995329','753e24','ad6933','c38348']
for i in range(24):box((i-11.5)*.22,0,.84,.212,3.7,.13,random.choice(wood))
for x in [-2.35,0,2.35]:
    for y in [-1.55,1.55]:
        box(x,y,1.67,.19,.19,3.34,'67351e')
        box(x,y,2.89,.24,.24,.18,'ecad59')
for y in [-1.6,1.6]:
    for z in [1.01,1.75,3.09]:box(0,y,z,5.13,.14,.14,'75411f')
    for i in range(19):box((i-9)*.26,y,1.35,.07,.07,.78,'a85d2a')
for i in range(6):box(-3.74+i*.22,0,.07+i*.134,.25,1.55,.14,random.choice(wood))
# Strips of thatch following each roof pitch and an overhanging fringe.
for d in [-1,1]:
    for i in range(150):
        f=i/149
        x=(f-.5)*6.26
        cover=random.uniform(.98,1.05)
        b=len(verts)
        for j in range(9):
            u=j/8
            for side in [-1,1]:
                add((x*(1-u*.68)+side*.031,2.22*d*(1-u)*cover,3.16+u*1.47+random.uniform(-.04,.04)),
                    random.choice(['ae6627','db9742','955220','f1b962']),.81+u*.36)
            if j:
                k=len(verts)
                faces.append((k-4,k-3,k-1,k-2))
    for i in range(104):
        b=len(verts)
        for j in range(7):
            u=j/6
            for side in [-1,1]:
                add((d*(3.13-2.13*u),4.45*(i/103-.5)*(1-u)+side*.038,
                     3.16+u*1.47+random.uniform(-.05,.05)),random.choice(['914618','bb782a','cb963e']))
            if j:
                k=len(verts)
                faces.append((k-4,k-3,k-1,k-2))
box(0,0,4.63,2.22,.2,.17,'744826')
finish('Hide',smooth=False)
exec(Path(__file__).with_name('safari-ecosystem.py').read_text(encoding='utf8'))
exec(Path(__file__).with_name('safari-bank.py').read_text(encoding='utf8'))
exec(Path(__file__).with_name('safari-waterworks.py').read_text(encoding='utf8'))
exec(Path(__file__).with_name('safari-lookout.py').read_text(encoding='utf8'))
exec(Path(__file__).with_name('safari-neighbours.py').read_text(encoding='utf8'))
bpy.ops.export_scene.gltf(filepath=str(out/'wildlife.glb'),export_vertex_color='ACTIVE',export_materials='NONE')

# Stage the editable asset collection AFTER export. The game expects every
# character in local bind space. Blender opens on a spaced-out model sheet.
if '--' in sys.argv:
    preview=bpy.data.materials.new('Sunbird painted vertex colours')
    preview.use_nodes=True
    nodes=preview.node_tree.nodes
    colour=nodes.new('ShaderNodeVertexColor')
    colour.layer_name='Color'
    colour.location=(-360,280)
    preview.node_tree.links.new(colour.outputs['Color'],nodes.get('Principled BSDF').inputs['Base Color'])
    # Runtime has a continuously flexing trunk. Show its resting pose here.
    rings([(2.55,0,.18,.088,.088),(2.46,0,.23,.104,.104),(2.34,0,.51,.117,.117),
           (2.26,0,1.02,.14,.14),(2.22,0,1.61,.171,.172),(2.12,0,2.08,.227,.227),
           (1.97,0,2.28,.265,.265)],skin)
    finish('Resting trunk (reference only)')
    cast=[
        ('Vehicle',('Jeep','Wheel','Passenger'),(-4,-3,0)),
        ('Field guide',('Guide',),(-.6,-3,0)),
        ('Visitor',('Guest',),(.5,-3,0)),
        ('Birder',('Birder',),(1.4,-3,0)),
        ('Giraffe',('Giraffe',),(6,1,0)),
        ('Zebra',('Zebra',),(3,-3,0)),
        ('Roller',('Roller',),(5,-3,.58)),
        ('Hide',('Hide',),(-5,3,0)),
        ('Reeds',('Sedge',),(6,-3,0)),
        ('Bush',('Thorn',),(7,-3,0)),
        ('Acacia',('Acacia',),(3,4,0)),
        ('Hurdle',('BankHurdle',),(-3,6,0)),
        ('Staff gauge',('BankGauge',),(-1.6,6,0)),
        ('Pump',('MillTower',),(-9,0,0)),
        ('Rotor',('MillFan',),(-9,-.57,5)),
        ('Tank',('Cistern',),(-9,-3,0)),
        ('Outlet',('Spout',),(-7,-3,0)),
        ('Blind',('PatrolBlind',),(-5,-7,0)),
        ('Scope',('PatrolScope',),(-5,-7,1.4)),
        ('Impala',('Impala',),(3,-6,0)),
        ('Crowned crane',('Crane',),(6,-6,0)),
        ('Elephant',('',),(1.2,1,0))]
    models=list(bpy.context.scene.objects)
    for label,keys,at in cast:
        rig=bpy.data.objects.new(label+' assembly',None)
        bpy.context.collection.objects.link(rig)
        rig.empty_display_size=.1
        rig.location=at
        if label=='Acacia':rig.scale=(3,3,3)
        for obj in models:
            if obj.parent is None and obj.name.startswith(keys):
                obj.parent=rig
                obj.data.materials.append(preview)
    for screen in bpy.data.screens:
        for area in screen.areas:
            if area.type=='VIEW_3D':
                view=area.spaces.active
                view.overlay.show_overlays=False
                view.shading.color_type='VERTEX'
                view.shading.show_cavity=True
                view.region_3d.view_distance=18
                view.region_3d.view_location=(0,0,1.6)
                view.region_3d.view_rotation=Vector((-.35,1,-.41)).to_track_quat('-Z','Y')
    bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
