"""Sky Islands. Local origins for the gondola, propeller and articulated sky whales."""
from models import *
import models as m

brass='efa132'
teal='09787e'
navy='142c50'
cream='fff1c9'
wood='9d5132'

def texture():
    """Tileable independent bands of cloud density, fractured stone and fine grain."""
    import struct,zlib
    size=512
    y,x=np.mgrid[:size,:size].astype('f')/size
    def field(a,b,n,octaves,fall):
        return sum((noise(a*n*2**k,b*n*2**k,n*2**k)-.5)*fall**k for k in range(octaves))
    vapor=field(x,y,4,7,.55)
    warp=field(x,y,6,6,.49)
    vx=x+.041*warp
    vy=y+.032*vapor
    cloud=field(vx,vy,6,6,.59)
    # Two closest cells determine the cracks in the mineral layer.
    u,v=vx*9,vy*9
    gx,gy=np.floor(u).astype(int),np.floor(v).astype(int)
    jitter=np.random.default_rng(42).random((9,9,2))
    first=second=np.ones_like(x)*30
    for a in (-1,0,1):
        for b in (-1,0,1):
            i,j=gx+a,gy+b
            p=jitter[i%9,j%9]
            d=(u-i-p[:,:,0])**2+(v-j-p[:,:,1])**2
            second=np.minimum(second,np.maximum(d,first))
            first=np.minimum(first,d)
    cracks=fade((np.sqrt(second)-np.sqrt(first))*15)
    surface=.4+.18*cracks+.24*field(vx,vy,14,5,.62)+.16*warp
    fine=field(x,y,64,4,.72)
    rgb=np.stack([.50+cloud*.59,surface,.50+.58*fine],axis=2)
    raw=b''.join(b'\0'+row.tobytes() for row in (sat(rgb)*255+.5).astype('uint8'))
    def chunk(t,b):
        return struct.pack('>I',len(b))+t+b+struct.pack('>I',zlib.crc32(t+b))
    (out/'harbour.png').write_bytes(b'\x89PNG\r\n\x1a\n'+
        chunk(b'IHDR',struct.pack('>IIBBBBB',size,size,8,2,0,0,0))+
        chunk(b'IDAT',zlib.compress(raw,9))+chunk(b'IEND',b''))

def rock():
    n=56
    edge=[1+.057*sin(3*i*tau/n)+.064*cos(7*i*tau/n)+R(-.025,.025) for i in range(n)]
    idx=len(m.V)
    rings=[(.034,-1.53,'233444'),(.32,-1.32,'3a4652'),(.44,-1.09,'595968'),
           (.59,-.98,'77686a'),(.71,-.76,'4f4b53'),(.69,-.68,'343b46'),
           (.87,-.55,'857063'),(.96,-.29,'9e8266'),(.94,-.23,'4b4b45'),
           (1,-.143,'8d7257'),(1.025,-.083,'405332'),(1.01,-.033,'668733'),
           (.98,.012,'85a947'),(.77,.02,'99ad51'),(.1,.018,'829c3c')]
    for level,(r,z,c) in enumerate(rings):
        for i in range(n):
            t=tau*i/n
            a=edge[i]*r
            height=z+(sin(5*t)*.045+R(-.026,.026) if level<10 else R(-.009,.009))
            v((a*cos(t),a*sin(t),height),c,R(.69,1.14))
    skin(idx,n,len(rings))
    for i in range(46):
        t=tau*i/46
        r=R(.69,.923)
        x,y=r*cos(t),r*sin(t)
        length=R(.56,1.45)
        idx=len(m.V)
        for j,(s,z,w) in enumerate([(.64,-length,.018),(.75,-length*.88,.096),
                                    (.93,-length*.55,.142),(1,-.24,.139),(1,-.12,.085)]):
            for k in range(7):
                a=k*tau/7
                v((s*x+w*cos(a),s*y+w*sin(a),z+R(-.057,.047)),
                  ['2b3748','455263','584f50','837368','5a6343'][j],R(.55,1.34))
        skin(idx,7,5)
        if i%4==0:
            tube((x,y,-length-.15),(x,y,-.22),.008,'56ced0',.063,5)
        if i%3:
            reach=R(.2,.71)
            a,b=cos(t),sin(t)
            tube((a,b,-.05),(a,b,-reach),.014,'244a2b',.003,4)
            for j in range(10):
                ball((a+.038*cos(3*j),b+.038*sin(3*j),-.093*j*reach-.06),
                     (.042,.045,.069),rng.choice(['397337','669035','568535']),5,3)
    end('SkyCrag')
    # Irregular tiers of drooping boughs and tufted deciduous crowns.
    for i in range(14):
        a=.14+2.84*i/13
        r=R(.56,.84)
        x,y=r*cos(a),r*sin(a)
        h=R(.39,1.08)*(.72 if i in (0,13) else 1)
        tube((x,y,0),(x,y,h*.94),.042,'603822',.008,7)
        if i%4==1:
            for j in range(32):
                t=2.4*j
                u=.178*(1-.017*j)
                at=x+u*cos(t),y+u*sin(t),h*(.46+j*.017)
                tube((x,y,h*(.32+j*.016)),at,.015,wood,.004,5)
                idx=len(m.V)
                shade=rng.choice(['ee9929','c2601a','da701b','ffb127','b6521c'])
                for level,(z,w) in enumerate([(-.065,.022),(-.027,.082),(.026,.084),(.078,.018)]):
                    for k in range(8):
                        q=k*tau/8
                        w1=w*R(.65,1.39)
                        v((at[0]+w1*cos(q),at[1]+w1*sin(q),at[2]+z+R(-.03,.03)),shade,(.38+.31*level)*R(.6,1.3))
                skin(idx,8,4)
        else:
            for j in range(9):
                t=j*.84
                idx=len(m.V)
                for level,(z,w) in enumerate([(0,.12),(-.022,.23),(.047,.145),(.235,.003)]):
                    for k in range(18):
                        q=k*tau/18+t
                        u=h*w*(1-.082*j)*R(.52 if k%2 else .8,1.22)
                        v((x+u*cos(q),y+u*sin(q),h*(.099*j+.14+z+R(-.044,.032))),
                          ['103129','145039','226046','49935d'][level],(.54+.105*j)*R(.6,1.52))
                skin(idx,18,4)
    for i in range(196):
        a=R(0,tau)
        x,y=R(.71,.94)*cos(a),R(.71,.94)*sin(a)
        for j in range(4):
            k=len(m.V)
            v((x-.013,y,0),'436026');v((x+.013,y+.02,0),'436026')
            v((x+R(-.06,.06),y+R(-.05,.05),R(.06,.151)),'b0be44')
            m.T.extend([(k,k+1,k+2),(k,k+2,k+1)])
        if i%4==1:ball((x,y,.086),(.02,)*3,rng.choice([cream,'ff622a',Y]),5,3)
    end('CloudGrove')
    # Distant groves use a cheaper canopy at the horizon.
    for i in range(48):
        t=i*2.4;r=.85*math.sqrt(i/48)
        x,y=r*cos(t),r*sin(t)
        h=R(.42,1.04)*(1-.68*r)
        tube((x,y,0),(x,y,h*.75),.027,'412c23',.009,4)
        for j in range(5):
            idx=len(m.V)
            for layer in [0,1]:
                for k in range(8):
                    a=k*tau/8+j
                    rad=h*(.26-.032*j)*R(.52,1.27)*(1 if not layer else .105)
                    v((x+rad*cos(a),y+rad*sin(a),h*(.09+j*.145+layer*.34+R(-.06,.055))),
                      '20533b' if not layer else '83a834',R(.48,1.3))
            skin(idx,8,2)
    end('RidgeFirs')
    for i in range(10):
        block((0,-.05-i*.132,.06),(.76,.125,.074),['bd6932','c38147','d18a50'][i%3],.011)
    for x in [-.34,.34]:
        block((x,-.64,.001),(.087,1.3,.073),wood)
        for i in range(3):
            y=-.67-i*.276
            disc((x,y,.06),.043,.35,wood,n=8)
            disc((x,y,.22),.052,.055,brass,n=8)
            if i==2:ball((x,y,.274),(.047,)*3,B,8,5)
            if i:tube((x,y,.18),(x,y+.276,.18),.015,cream,n=6)
    end('CloudPier')
    for i in range(3):
        x=.11*(i-1)
        idx=len(m.V)
        for j in range(22):
            f=j/21
            v((x-.059,-1-.58*math.sqrt(f),-3.85*f),'65dfff')
            v((x+.059,-1-.58*math.sqrt(f),-3.85*f),'b8ffff')
        for j in range(21):
            k=idx+j*2
            m.T.append((k,k+2,k+3,k+1))
    end('MistFalls',True)

def vessel():
    # Individually seamed fabric panels wrapped over a tapered gas cell.
    def point(u,t,extra=0):
        a=(u-.5)*pi*.999
        r=.53*cos(a)*(.96+.04*abs(sin(8*t))**.61)*(1+.11*sin(a))+extra
        return (1.29*sin(a),r*cos(t),.29+r*sin(t))
    for j in range(16):
        c='ae261a' if j%2 else 'f7d69f'
        idx=len(m.V)
        for i in range(41):
            for k in range(7):
                v(point(i/40,(j+k/6)*tau/16),c,(.62+.38*sin(k*pi/6))*(.76+.24*sin(pi*i/40)))
        for i in range(40):
            for k in range(6):
                a=idx+7*i+k
                m.T.append((a,a+1,a+8,a+7))
    end('Linen',True)
    for j in range(16):
        t=tau*j/16
        for i in range(20):
            tube(point(i/20,t,.006),point((i+1)/20,t,.006),.008,'65341e',n=5)
    for u in [.12,.285,.71,.883]:
        for du,d,c in [(0,.021,'58311b'),(-.006,.008,brass),(.006,.008,brass)]:
            idx=len(m.V)
            for l in [-1,1]:
                for j in range(96):
                    v(point(u+du+l*d*.31,tau*j/96,.012),c)
            skin(idx,96,2,False)
        for k in range(16):
            ball(point(u,k*tau/16,.017),(.014,.022,.022),brass,7,4)
    for s in [-1,1]:
        tube((1.191*s,0,.29),(1.306*s,0,.29),.227,navy,.116,24)
        tube((1.25*s,0,.29),(1.34*s,0,.29),.19,brass,.052,24)
        ball((1.34*s,0,.29),(.038,.056,.056),brass)
    for k in range(4):
        a=k*tau/4
        def fin(x,y,w):
            return (x,y*cos(a)-w*sin(a),.29+y*sin(a)+w*cos(a))
        idx=len(m.V)
        for x,y,d in [(-.845,.21,.36),(-1.04,.41,.438),(-1.21,.57,.334),(-1.29,.63,.242)]:
            for j in range(10):
                t=j*tau/10
                v(fin(x+.5*d*cos(t),y,-.037*sin(t)),teal if j not in (4,5) else brass)
        skin(idx,10,4)
        tube(fin(-.665,.21,0),fin(-1.164,.63,0),.013,brass,n=6)
    for s in [-1,1]:
        for x in [-.46,.46]:
            tube((x,s*.169,-.437),(x*1.34,s*.372,.073),.019,brass,n=8)
            for a in [-1,1]:
                tube((x,s*.175,-.36),(x*1.40+.32*a,s*.244,.21),.007,navy,n=5)
        # Brass solar insignia inset on a leather patch.
        tube((0,.49*s,.29),(0,.544*s,.29),.174,brass,n=40)
        tube((0,.543*s,.29),(0,.549*s,.29),.15,navy,n=40)
        for j in range(8):
            a=j*pi/4
            tube((0,.55*s,.29),(.134*cos(a),.55*s,.29+.134*sin(a)),.027,cream,.002,6)
        ball((0,.549*s,.29),(.063,.021,.063),brass,16,7)
        for sign in [-1,1]:
            for j in range(3):
                tube((.149*sign,.531*s,.33-j*.041),((.391-.076*j)*sign,.53*s,.375-j*.056),.015,brass,.005,6)
        for j in range(6):
            x=(j-2.5)*.169
            ball((x,s*.205,-.49),(.064,.024,.068),brass,12,7)
            ball((x,s*.219,-.49),(.048,.015,.051),'194264',12,7)
            ball((x-.013,s*.232,-.475),(.023,.005,.013),B,8,4)
        for j in range(14):
            ball(((j-6.5)*.077,s*.205,-.587),(.009,)*3,brass,6,3)
        tube((-.54,s*.21,-.325),(.27,s*.21,-.325),.009,brass,n=6)
        for i in range(7):
            x=-.534+.132*i
            tube((x,s*.208,-.38),(x,s*.208,-.323),.006,brass,n=5)
    block((0,0,-.495),(1.13,.406,.33),teal,.106)
    for z in [-.633,-.376]:block((0,0,z),(1.17,.452,.042),brass)
    block((.426,0,-.282),(.31,.354,.17),'163957')
    block((.426,0,-.193),(.353,.383,.034),navy)
    for s in [-1,1]:
        for j in range(4):
            block((.28+j*.094,s*.174,-.28),(.016,.024,.16),brass)
    ball((.577,0,-.471),(.084,.107,.109),B)
    tube((-.54,0,-.498),(-.863,0,-.498),.07,brass)
    for i in range(6):tube((-.57-.039*i,0,-.498),(-.59-.039*i,0,-.498),.104,navy)
    end('Skylark')
    for j in range(3):
        a=tau*j/3
        ball((0,.143*cos(a),.143*sin(a)),(.035,.149,.042),wood,10,6,(a,.3,0))
    ball((0,0,0),(.082,)*3,brass)
    end('SkylarkRotor')
    block((0,0,.2),(.48,.48,.4),wood)
    for i in [-1,1]:
        for j in [-1,1]:
            block((.214*i,.214*j,.2),(.062,.062,.43),brass)
        block((0,0,.2+.19*i),(.51,.51,.046),brass)
        block((0,i*.25,.21),(.407,.042,.072),cream,.012,(0,.65,0))
    end('Freight')
    for z,r,h,c,r2 in [(.14,.57,.29,navy,.54),(.31,.55,.1,brass,.5),(.42,.46,.15,cream,.46),
                        (.92,.385,1,teal,.27),(1.44,.31,.09,brass,.39),(1.56,.47,.18,navy,.56),
                        (1.68,.58,.055,brass,.58)]:
        disc((0,0,z),r,h,c,r2)
    for z,r in [(.16,.58),(.375,.48),(.55,.439),(1.34,.362),(1.58,.538)]:
        rim(r,z,brass,.021,40)
    for j in range(16):
        t=tau*j/16
        tube((.415*cos(t),.415*sin(t),.462),(.289*cos(t),.289*sin(t),1.42),.023,cream)
        ball((.329*cos(t+.196),.329*sin(t+.196),1.04),(.041,.041,.175),B)
        tube((.55*cos(t),.55*sin(t),1.69),(.55*cos(t),.55*sin(t),1.86),.012,brass,n=6)
        tube((.33*cos(t),.33*sin(t),1.25),(.53*cos(t),.53*sin(t),1.583),.019,navy,n=7)
    rim(.55,1.86,brass,.014,32)
    block((0,-.47,.262),(.275,.142,.446),navy,.05)
    for j in [-1,1]:
        block((j*.065,-.55,.26),(.119,.023,.37),wood)
        ball((j*.031,-.57,.26),(.017,)*3,brass)
    end('BeaconBase')
    for i in range(10):
        a=tau*i/10
        tube((.42*cos(a),.42*sin(a),0),(.42*cos(a),.42*sin(a),.71),.025,brass,n=6)
    disc((0,0,.72),.56,.068,brass)
    disc((0,0,.916),.575,.34,teal,.088)
    for i in range(16):
        a=tau*i/16
        tube((.578*cos(a),.578*sin(a),.756),(.084*cos(a),.084*sin(a),1.097),.014,brass,n=6)
    rim(.586,.761,brass,.017,40)
    disc((0,0,1.146),.075,.19,brass)
    ball((0,0,1.27),(.087,)*3,Y)
    end('BeaconCrown')
    for k in range(4):disc((0,0,.112+k*.146),.316,.125,B,.26)
    end('BeaconCore')

def whale():
    # Local +X nose, split flukes, bright lateral markings and ventral pleats.
    idx=len(m.V)
    sections=[(-1.53,.06,.06,.09),(-1.3,.081,.09,.039),(-1,.134,.141,.015),(-.58,.22,.23,.04),(-.27,.334,.31,.048),(.19,.43,.39,.046),(.61,.455,.384,.035),(.92,.42,.29,.013),(1.12,.35,.212,.02),(1.218,.2,.12,.012),(1.24,.04,.055,0)]
    # Subdivide along the backbone. The lip and throat folds use the same
    # surface samples as the belly so the lines stay flush during a stroke.
    coarse=np.asarray(sections)
    sections=[]
    for j in range(len(coarse)-1):
        a,b,c,d=coarse[max(0,j-1)],coarse[j],coarse[j+1],coarse[min(len(coarse)-1,j+2)]
        for u in [0,.25,.5,.75]:
            sections.append(b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*b-a-3*c+d))))
    sections.append(coarse[-1])
    for x,w,h,z in sections:
        for i in range(40):
            a=tau*i/40
            c='173e73' if sin(a)>.39 else '176188' if sin(a)>.15 else '257999' if sin(a)>-.15 else '91b9bc' if sin(a)>-.35 else 'e1ddc1'
            v((x,w*cos(a),z+h*sin(a)),c)
    skin(idx,40,len(sections))
    for s in [-1,1]:
        ball((.716,s*.449,.03),(.079,.026,.081),brass,14,8)
        ball((.725,s*.463,.033),(.059,.027,.064),K,14,8)
        ball((.75,s*.49,.059),(.017,)*3,W,8,4)
        # Bifurcated, swept flukes with a deep central notch.
        idx=len(m.V)
        for j in range(15):
            f=j/14
            for i in range(12):
                t=i*tau/12
                v((-1.45-.32*f**1.66+s*(.14+.086*sin(f*pi))*(1-f**4)*cos(t),
                   s*.66*f,.081+.071*f*f-.07*sin(t)*(1-f)), '1a6084' if j<12 else '60b3b5')
        skin(idx,12,15)
        if s==1:
            idx=len(m.V)
            for j in range(9):
                f=j/8
                for i in range(12):
                    t=i*tau/12
                    v((-.36-.32*f**1.78+.27*cos(t)*(1-f)**1.65,.07*sin(t)*(1-f),.254+.324*f),'214b69')
            skin(idx,12,9)
        for j in range(20,40):
            x,w,h,z=sections[j]
            X,W1,H1,Z=sections[j+1]
            tube((x,s*w*.971,z-h*.225),(X,s*W1*.971,Z-H1*.225),.006,navy,n=6)
        for j in range(7):
            a=-.47-j*.153
            for k in range(18+j,39):
                def pt(i):
                    x,w,h,z=sections[i]
                    return (x,s*w*cos(a)*1.003,z+h*sin(a)*1.003)
                tube(pt(k),pt(k+1),.0047,'978a78',n=5)
        idx=len(m.V)
        for j in range(10):
            f=j/9
            for i in range(12):
                t=tau*i/12
                w=.31*(1-f**2)+.008
                v((.22-.94*f**1.33+s*w*cos(t),s*(.25+1.09*f),-.104+.111*f-.063*sin(t)*(1-f*.91)),B if j>7 else '1779a2' if sin(t)>0 else 'a6f1ef')
        # The upper surface faces +Z.
        skin(idx,12,10)
    end('CloudWhale',True)

def harbour():
    texture()
    rock()
    vessel()
    whale()
