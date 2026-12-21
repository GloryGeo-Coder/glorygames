"""Blender 5.2. Run in background with --python build.py -- path/to/First-Light.blend"""
import bpy, math, random, sys
from pathlib import Path
from mathutils import Vector, Euler
from math import sin,cos,pi,exp,hypot
import numpy as np
from functools import lru_cache
sys.path.insert(0,str(Path(__file__).parent))
from biome import noise,fb,sat,fade,out
bpy.ops.wm.read_factory_settings(use_empty=True)
rng=random.Random(825)
R=rng.uniform
tau=2*pi
W='eae6d9';L='fff9e9';F='9db0ba';G='2b3c47';D='112030';K='101822'
O='f96813';Y='ffb425';B='88fdff';H='214974';N='45789b'
@lru_cache(None)
def rgb(c):
    return tuple((k/255)**2.2 for k in bytes.fromhex(c))
def start():
    global V,C,T
    V,C,T=[],[],[]
start()
def v(p,c,a=1):
    V.append(p)
    shade=rgb(c) if isinstance(c,str) else c
    C.append((*[k*a for k in shade],1))
def end(name,smooth=False):
    m=bpy.data.meshes.new(name)
    m.from_pydata(V,[],T)
    m.update()
    att=m.color_attributes.new(name='Color',type='FLOAT_COLOR',domain='POINT')
    att.data.foreach_set('color',np.asarray(C,'f').ravel())
    if smooth:m.polygons.foreach_set('use_smooth',np.ones(len(T),dtype=bool))
    ob=bpy.data.objects.new(name,m)
    bpy.context.collection.objects.link(ob)
    start()
    return ob
def skin(idx,n,m,cap=True):
    for j in range(m-1):
        for i in range(n):
            k=idx+j*n
            a,b=k+i,k+(i+1)%n
            T.append((a,b,b+n,a+n))
    if cap:
        T.append(tuple(reversed(range(idx,idx+n))))
        T.append(tuple(range(idx+n*(m-1),idx+n*m)))
def tube(a,b,r,c,r2=None,n=12):
    idx=len(V);u=Vector(b)-Vector(a)
    q=u.to_track_quat('Z','Y')
    for p,rad in [(a,r),(b,r if r2==None else r2)]:
        for i in range(n):
            t=i*tau/n
            v(Vector(p)+q@Vector((cos(t)*rad,sin(t)*rad,0)),c)
    skin(idx,n,2)
def disc(p,r,h,c,r2=None,n=32):
    x,y,z=p
    tube((x,y,z-h/2),(x,y,z+h/2),r,c,r2,n)
def block(p,size,c,bev=.03,rot=(0,0,0)):
    # Clipped corners with bevelled top and bottom faces
    idx=len(V);rx,ry,h=[s/2 for s in size];d=min(bev,rx*.75,ry*.75,h*.75)
    mat=Euler(rot).to_matrix()
    for z,cut in [(-h,d*.45),(-h+d*.45,0),(h-d*.45,0),(h,d*.45)]:
        a,b=rx-cut,ry-cut
        for x,y in [(a,b-d),(a-d,b),(-a+d,b),(-a,b-d),(-a,-b+d),(-a+d,-b),(a-d,-b),(a,-b+d)]:
            v(Vector(p)+mat@Vector((x,y,z)),c)
    skin(idx,8,4)
def ball(p,size,c,n=16,rows=9,rot=(0,0,0)):
    mat=Euler(rot).to_matrix()
    idx=len(V);a,b,h=size
    for j in range(rows+1):
        lat=pi*(j/rows-.5)*.998
        for i in range(n):
            t=tau*i/n
            v(Vector(p)+mat@Vector((a*cos(t)*cos(lat),b*sin(t)*cos(lat),h*sin(lat))),c)
    skin(idx,n,rows+1)
def rim(r,z,c,w,n=24,x=0,y=0):
    for i in range(n):
        a,b=tau*i/n,tau*(i+1)/n
        tube((x+r*cos(a),y+r*sin(a),z),(x+r*cos(b),y+r*sin(b),z),w,c,n=6)
def panels(r,z,h,c,num=14,gap=.035,x=0,y=0):
    for i in range(num):
        t=tau*i/num
        block((x+r*sin(t),y-r*cos(t),z),(2*r*math.tan(pi/num)-gap,.09,h),c,.02,(0,0,t))
def lander():
    # Pressure hull, ceramic heat shields, inset panoramic cockpit, split airlock.
    for z,r,r2,h,c in [(.81,.7,.96,.34,G),(1.07,1,1.34,.27,F),(1.24,1.36,1.36,.11,D),(1.97,1.26,1.26,1.42,G),(2.68,1.35,1.35,.12,O),(2.85,1.35,1.16,.24,W),(3.1,1.14,1.05,.36,'12324b'),(3.32,1.08,1,.1,D),(3.47,1.08,.77,.24,W),(3.63,.79,.68,.08,O),(3.72,.66,.57,.12,G)]:
        disc((0,0,z),r,h,c,r2)
    panels(1.266,1.97,1.25,W,16)
    panels(1.32,1.45,.20,O,16)
    panels(1.31,2.48,.09,F,16)
    for a in range(14):
        t=a*tau/14
        tube((1.15*cos(t),1.15*sin(t),2.93),(1.068*cos(t),1.068*sin(t),3.30),.035,G,n=5)
    for i in [-1,1]:
        block((i*.29,-1.34,1.93),(.57,.16,1.33),D,.12)
        block((i*.258,-1.44,1.91),(.48,.08,1.17),F,.07)
        block((i*.265,-1.49,2.16),(.34,.035,.4),D)
        block((i*.265,-1.51,2.16),(.27,.02,.31),H)
        block((i*.26,-1.50,1.74),(.44,.02,.135),O)
        block((i*.61,-1.37,2.06),(.08,.11,1),Y)
        tube((i*.5,-1.65,1.76),(i*.5,-3.09,.55),.035,Y)
        for j in [0,4,8]:
            tube((i*.5,-1.65-.18*j,1.29-j*.15),(i*.5,-1.65-.18*j,1.76-j*.15),.025,D)
        for j in range(3):
            block((i*(.90+j*.095),-1.03+j*.08,2.03),(.068,.07,.4),G,.01,(0,.26,i*.75))
    for j in range(9):
        block((0,-1.62-.178*j,1.26-.149*j),(1.18,.26,.14),G)
        block((0,-1.75-.178*j,1.31-.149*j),(1.12,.035,.032),F)
    block((0,-1.43,2.63),(1.42,.26,.18),D)
    block((0,-1.58,2.63),(.89,.05,.054),B)
    for a in range(4):
        t=pi/4+a*pi/2
        P=lambda r,z:(r*cos(t),r*sin(t),z)
        disc(P(2,.13),.42,.19,D,.34,12)
        disc(P(2,.24),.24,.13,O,n=12)
        tube(P(2,.29),P(1.28,1.85),.082,F)
        tube(P(1.62,1.12),P(1.22,1.94),.16,G)
        tube(P(1.43,1.52),P(1.25,1.9),.173,O)
        tube(P(1.88,.49),P(.75,.95),.076,G)
        tube(P(1.92,.48),P(1.3,1.27),.04,Y)
        disc(P(1.23,1.94),.19,.68,F)
        disc(P(1.23,2.21),.205,.28,O)
    for x in [-.43,.43]:
        tube((x,0,3.78),(x,0,4.6+x*.55),.026,G)
        ball((x,0,4.6+x*.55),(.06,)*3,Y,8,5)
    for k in range(3):
        disc((0,0,3.83+.095*k),.33-.043*k,.08,D if k!=1 else B)
    end('Beacon')
    # rotating long range relay
    for i in range(6):
        tube((0,-.04*i,.03*i),(0,-.04*(i+1),.03*(i+1)),.08+i*.057,F if i<5 else W,.131+i*.057,24)
    tube((0,0,0),(0,-.55,.41),.02,D)
    ball((0,-.56,.42),(.05,)*3,Y)
    end('Dish')
def scout():
    # Six independent wheel hubs, suspension, pressure cabin and science rack.
    block((0,0,.53),(1.32,2.41,.37),G,.14)
    block((0,-.11,.81),(1.49,2.23,.36),W,.12)
    block((0,-.60,1.06),(1.36,1.26,.67),D,.18)
    block((0,-1.224,1.09),(1.09,.045,.4),H,.06,(-.17,0,0))
    block((0,-1.26,1.21),(1.05,.028,.07),N,.01,(-.17,0,0))
    block((0,-.56,1.4),(1.48,1.36,.14),W,.09)
    block((0,-.55,1.479),(1.19,.83,.047),O)
    for i in range(5):block((0,-1.27,.67-i*.041),(.59,.045,.016),K)
    block((0,-1.3,.41),(1.57,.21,.14),D)
    for side in [-1,1]:
        block((.544*side,-1.24,.73),(.33,.12,.19),G)
        block((.544*side,-1.307,.735),(.25,.025,.10),B)
        block((.687*side,-.64,1.1),(.04,.87,.39),H)
        block((.68*side,-.067,1.12),(.08,.15,.48),O)
        block((.71*side,-1,1.09),(.12,.13,.48),W)
        block((.73*side,0,.82),(.065,2,.12),O)
        for y in [-.86,0,.86]:
            block((.84*side,y,.776),(.45,.69,.083),W)
            tube((.54*side,y-.13,.63),(.86*side,y,.35),.09,G)
        for i in range(2):
            block((side*.36,.37+i*.48,1.1),(.63,.426,.39),Y if i==1 else F)
            block((side*.36,.37+i*.48,1.22),(.65,.44,.037),G)
            for j in [-1,1]:block((side*.36+j*.16,.37+i*.48,1.29),(.05,.44,.04),D)
    tube((0,.33,1.16),(0,.33,1.97),.045,D)
    disc((0,.33,1.71),.067,.22,W)
    block((0,.33,1.98),(.51,.27,.24),W)
    for s in [-1,1]:tube((s*.118,.20,1.98),(s*.118,.148,1.98),.084,K)
    tube((.65,.85,1),(.65,.91,2.1),.015,K)
    for i in range(3):block((.65,.91,1.98-i*.07),(.24,.022,.067),Y if i!=1 else W)
    # Window seals, guard rails, rivets, radiator grille and side mirrors
    for s in [-1,1]:
        for j in range(4):
            block((s*.72,-.9+.143*j,1.08),(.044,.024,.38),G if j==3 else N,.01,(.25,0,0))
            block((s*.48,-.89+.125*j,1.512),(.1,.044,.014),L)
        tube((s*.702,-1.,1.1),(s*.932,-.85,1.22),.032,G)
        block((s*.94,-.84,1.218),(.152,.093,.214),W)
        for a in [-1,1]:
            tube((s*.67,-.5+.52*a,1.42),(s*.67,-.5+.52*a,1.566),.024,G)
        tube((s*.67,-1.02,1.566),(s*.67,.02,1.566),.025,G)
        for y in [-.86,0,.86]:
            block((s*1.07,y,.77),(.041,.606,.065),G)
            for a in [-1,1]:
                tube((s*1.081,y+.241*a,.773),(s*1.101,y+.241*a,.773),.022,W,n=6)
        for a in range(3):
            block((s*(.47+.077*a),-1.328,.736),(.026,.014,.104),L)
    block((0,-1.33,.504),(.375,.044,.13),O)
    block((0,-1.267,1.094),(.04,.055,.39),G)
    for x in [-.115,.115]:
        tube((x,.155,1.98),(x,.128,1.98),.059,N)
        tube((x,.124,1.98),(x,.119,1.98),.03,B)
    end('Scout')
    def axle(r,w,c):tube((-w,0,0),(w,0,0),r,c,n=24)
    axle(.329,.169,K);axle(.246,.176,G);axle(.212,.18,F);axle(.144,.187,O);axle(.078,.192,D)
    for i in range(18):
        t=tau*i/18
        block((0,.327*cos(t),.327*sin(t)),(.34,.055,.085),'273138',.015,(t,0,.09))
    for i in range(6):
        t=tau*i/6
        axleX=.122*cos(t);axleY=.122*sin(t)
        tube((-.197,axleX,axleY),(.197,axleX,axleY),.018,W,n=6)
    end('Tire')
    ball((0,0,0),(.39,.32,.338),W)
    ball((0,-.186,.008),(.365,.22,.26),D)
    for s in [-1,1]:
        ball((s*.124,-.399,.015),(.046,.018,.087),B,10,5)
        tube((s*.333,0,0),(s*.435,0,0),.167,G)
        tube((s*.412,0,0),(s*.472,0,0),.122,O)
        tube((s*.472,0,0),(s*.492,0,0),.075,B)
        disc((s*.377,0,-.177),.08,.065,D)
        disc((s*.377,0,-.225),.052,.043,B)
    tube((.19,0,.25),(.26,0,.485),.017,G)
    ball((.26,0,.485),(.04,)*3,Y)
    disc((0,0,-.296),.174,.052,O)
    end('Pip')
