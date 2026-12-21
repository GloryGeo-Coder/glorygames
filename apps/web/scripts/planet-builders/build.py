"""First Light • Blender 5.2 procedural valley and construction kit."""
import sys, gzip
from pathlib import Path
sys.dont_write_bytecode=True
sys.path.insert(0,str(Path(__file__).parent))
import models as m
from models import *

def machines():
    for r,z,h,c in [(.82,.09,.21,G),(.7,.22,.15,W),(.63,.32,.05,O),(.51,.38,.08,D),(.25,.8,.92,F),(.27,1.07,.14,O)]:
        disc((0,0,z),r,h,c)
    tube((-.55,0,1.23),(.55,0,1.23),.14,G)
    end("Solar")
    for a in [-1,1]:
        x=a*.766
        block((x,0,0),(1.465,1.79,.12),W)
        block((x,0,.064),(1.411,1.736,.03),N)
        for i in range(5):
            for j in range(6):
                block((x+(i-2)*.277,(j-2.5)*.284,.081),(.269,.275,.016),rng.choice(['1e428d','183676','142d65']),.006)
        for i in range(-2,3):
            block((x+i*.277,0,.091),(.007,1.72,.006),F)
        for s in [-1,1]:block((x+s*.655,0,-.074),(.075,1.68,.054),O)
    end("Cells")
    block((0,0,.105),(1.8,1.35,.25),G,.09)
    block((0,0,.28),(1.72,1.28,.145),W)
    for x in [-.46,.46]:
        disc((x,0,.98),.364,1.32,W)
        ball((x,0,1.64),(.36,.36,.18),W)
        for z,c in [(.41,G),(.54,O),(1.32,N),(1.46,N),(1.61,G)]:disc((x,0,z),.384,.093,c)
        block((x,-.365,.923),(.16,.066,.58),G)
        for i in range(5):block((x,-.402,.72+.095*i),(.092,.018,.056),B)
    tube((-.46,0,1.79),(.46,0,1.79),.086,G)
    tube((0,0,.35),(0,0,1.87),.12,O)
    block((0,-.43,.734),(.54,.34,.55),D)
    block((0,-.614,.748),(.395,.04,.25),B)
    end("Pump")
    for r,z,h,c in [(1.23,.086,.19,G),(1.28,.22,.15,W),(1.26,.317,.061,'11beae'),(1.22,.39,.08,F),(1.16,.42,.07,'4a3321')]:disc((0,0,z),r,h,c)
    def corner(i,j):
        t=(i+.5*(j%2))*tau/12;u=j*pi/10
        return (1.226*cos(u)*cos(t),1.226*cos(u)*sin(t),.425+1.26*sin(u))
    for j in range(4):
        for i in range(12):
            p=corner(i,j)
            for pt in [corner(i+1,j),corner(i,j+1),corner(i-1+2*(j%2),j+1)]:tube(p,pt,.022,W,n=6)
            ball(p,(.048,)*3,G,6,4)
    disc((0,0,1.632),.393,.084,W)
    disc((0,0,1.693),.286,.063,O)
    end("Garden")
    for j in range(6):
        for i in range(12):v(corner(i,j),'89f5ff')
    skin(0,12,6,False)
    end("Glass")
    for i in range(27):
        t=i*2.4;r=.98*math.sqrt(i/27);x=r*cos(t);y=r*sin(t)
        h=R(.31,.78)*(1-.35*r)
        tube((x,y,0),(x,y,h),.017,'90b337',n=5)
        for j in range(5):
            a=t+j*2.4
            ball((x+.075*cos(a),y+.075*sin(a),h*(.48+j*.123)),(.064,.039,.17),rng.choice(['83bd24','bde844','459d2d']),7,4,(0,.97,a))
        if i%3==0:ball((x,y,h),(.088,)*3,'ff6045',8,5)
    end("Sprouts")
    for name,colors in [('Quartz',['08688a','08add5','63fafe','d4ffff']),('Copper',['892c14','df5319','ffaa1b','fff080'])]:
        for i in range(11):
            t=i*2.4;r=.65*(i/11)**.6;h=R(.94,1.54)-r
            idx=len(m.V)
            for k,(a,b) in enumerate([(-.12,.16),(.18,.188),(.79,.131),(1,.006)]):
                for j in range(6):
                    q=j*tau/6
                    v((r*cos(t)*(1+.45*a)+b*cos(q),r*sin(t)*(1+.45*a)+b*sin(q),h*a),colors[k],R(.68,1.14))
            skin(idx,6,4)
        end(name)

def colony():
    # Wind generator with an independent bearing and aerodynamically tapered blades.
    for radius,z,h,c in [(1,.09,.22,G),(.87,.25,.14,W),(.54,.39,.19,O),(.43,.54,.12,D)]:
        disc((0,0,z),radius,h,c)
    tube((0,0,.56),(0,0,3.56),.3,W,.142,24)
    for j in range(3):disc((0,0,.68+.101*j),.294-j*.005,.042,G)
    disc((0,0,3.37),.178,.118,Y)
    block((0,.075,3.67),(.55,.94,.51),W,.162)
    for i in range(4):block((0,.1+i*.094,3.931),(.33,.046,.04),G)
    ball((0,.37,3.974),(.074,)*3,O)
    end('Turbine')
    for i in range(3):
        a=i*tau/3
        idx=len(m.V)
        for length,width,shift,c in [(.16,.078,0,G),(.32,.14,0,W),(.6,.174,.027,W),(1.33,.097,.12,W),(1.34,.097,.12,O),(1.55,.07,.15,O),(1.56,.069,.15,W),(1.75,.026,.18,W)]:
            for j in range(8):
                u=cos(tau*j/8)*width+shift
                v((sin(a)*length+cos(a)*u,.03*sin(tau*j/8)+u*.26,cos(a)*length-sin(a)*u),c)
        skin(idx,8,8)
    tube((0,-.25,0),(0,.19,0),.181,G,.26,24)
    ball((0,-.186,0),(.207,.214,.207),O)
    tube((0,-.45,0),(0,-.35,0),.036,B,.093)
    end("Rotor")
    for z,r,h,c in [(.11,1.34,.23,D),(.31,1.27,.2,F),(.54,1.14,.3,G),(1.17,1.13,.96,'203e5d'),(1.73,1.25,.16,G),(1.84,1.265,.082,'11d1dd'),(1.94,1.29,.13,W)]:
        disc((0,0,z),r,h,c)
    panels(1.19,.81,.49,W,16)
    panels(1.24,.91,.053,O,16)
    for i in range(12):
        a=i*tau/12
        x,y=1.14*sin(a),1.14*cos(a)
        block((x,y,1.339),(.086,.129,.645),W,.02,(0,0,-a))
        block((x,y,1.51),(.38,.031,.035),B,.009,(0,0,-a))
    ball((0,0,1.98),(1.2,1.2,.38),W,32,12)
    disc((0,0,2.32),.55,.14,G)
    disc((0,0,2.416),.48,.058,N)
    for i in range(7):block((0,(i-3)*.084,2.45),(.677,.035,.024),F)
    block((0,-1.12,.97),(.95,.53,1.64),W,.12)
    block((0,-1.395,1),(.75,.052,1.33),G)
    for i in [-1,1]:
        block((.178*i,-1.43,1),(.323,.048,1.28),F)
        block((.178*i,-1.462,1.21),(.247,.03,.41),H)
        block((.178*i,-1.462,.86),(.247,.03,.086),O)
    for i in range(3):block((0,-1.54-i*.22,.267-.095*i),(.96,.24,.121),G)
    block((0,-1.421,1.763),(.67,.052,.047),B)
    end('Habitat')
    for z,r,h,c in [(.12,1.21,.24,G),(.3,1.08,.15,O),(.694,1.03,.67,W),(1.06,1.09,.09,D),(1.16,.95,.14,F),(1.29,.83,.11,H)]:
        disc((0,0,z),r,h,c)
    panels(1.038,.67,.338,N,14)
    for i in [-1,1]:block((i*.51,0,1.66),(.196,.38,.73),G)
    end('Relay')
    # Thin dual-sided parabolic dish, copper trim and radial supports.
    for j in range(9):
        r=.018+j*.178
        rim(r,.52*r*r,'8496ab',.018,32)
    for i in range(12):
        t=i*tau/12
        idx=len(m.V)
        for j in range(9):
            r=.018+j*.178
            for k in range(5):
                a=t+k*tau/48
                v((r*cos(a),r*sin(a),.52*r*r),W if i%3 else 'c2d9e9')
            if j:
                for k in range(4):
                    p=idx+(j-1)*5+k
                    m.T.extend([(p,p+5,p+6,p+1),(p+1,p+6,p+5,p)])
                tube(((r-.178)*cos(t),(r-.178)*sin(t),.52*(r-.178)**2),(r*cos(t),r*sin(t),.52*r*r),.022,G,n=6)
    rim(1.44,1.08,O,.047,48)
    for a in range(3):
        t=tau*a/3;tube((1.434*cos(t),1.434*sin(t),1.067),(0,0,1.83),.031,F)
    disc((0,0,1.86),.166,.24,D)
    disc((0,0,2.01),.124,.066,B)
    end('Antenna')
    block((0,0,.412),(1.55,.99,.812),Y,.12)
    for i in [-1,1]:
        block((i*.53,0,.416),(.14,1.057,.87),G)
        block((i*.53,-.54,.419),(.074,.026,.255),F)
    block((0,-.49,.44),(.69,.088,.41),D)
    for i in [-1,0,1]:block((.17*i,-.54,.44),(.096,.014,.197),B)
    end('Cache')
    disc((0,0,.034),1.42,.071,G,n=12)
    disc((0,0,.077),1.38,.038,F,n=12)
    disc((0,0,.099),1.26,.024,'364a58',n=12)
    for i in range(12):
        t=i*tau/12
        block((1.28*sin(t),1.28*cos(t),.126),(.31,.083,.039),Y if i%3 else B,.01,(0,0,-t))
    end('Platform')
    # Roads follow the same axes as the travel map.
    for start,dest in [((0,-4),(-10,-4)),((0,-3),(0,-7)),((0,-7),(-4,-7)),((-4,-7),(-4,-13))]:
        dx,dy=dest[0]-start[0],dest[1]-start[1];count=int(hypot(dx,dy)*2)
        for i in range(1,count):
            x=start[0]+i*dx/count;y=start[1]+i*dy/count
            for side in [-1,1]:
                block((x+side*.72*dy*2/count,y+side*.72*dx*2/count,.014),(.388,.304,.03),'855844',.012,(0,0,math.atan2(dy,dx)))
            if i%5==0 and abs(x+4)>.6 and abs(x+8)>.75:
                x+=1.14*dy*2/count;y-=1.14*dx*2/count
                disc((x,y,.19),.083,.404,G)
                disc((x,y,.37),.088,.1,B)
    end('Road')

def wilds():
    # Flat construction meadow with curved lake shores
    def bank(x,y):
        main=np.maximum(x-5.34+.31*np.sin(1.24*y),y-6.5+.51*np.sin(x*.8))
        return np.maximum(main,district(x,y)-6.19+.34*np.sin(x*1.16+y*.59))
    n=165
    yy,xx=np.mgrid[-19:19:n*1j,-19:19:n*1j]
    rough=fb(xx*.44,yy*.44)
    def district(x,y):return np.minimum(np.hypot(x,y),np.minimum(np.hypot(x+10,y+1),np.hypot(x+3,y+11)))
    def road(x,y):return np.minimum(np.minimum(np.hypot(x-np.clip(x,-10,0),y+4),np.hypot(x,y-np.clip(y,-7,-3))),np.minimum(np.hypot(x+4,y-np.clip(y,-13,-7)),np.hypot(x-np.clip(x,-4,0),y+7)))
    bl=bank(xx,yy)
    z=fade((district(xx,yy)-5.25)*.56)*fade(road(xx,yy)-1.44)*(.63*rough+.16)*fade(-bl)-.95*fade(bl*.73)
    green=sat((fb(.38*xx,.38*yy)-.47)*5+(.16*district(xx,yy)-.66))*fade(-bl+.3)*fade(road(xx,yy)-.95)
    for j in range(n):
        for i in range(n):
            g=green[j,i];c=[(.53-.44*g),(.28-.081*g),(.111-.085*g)]
            v((xx[j,i],yy[j,i],z[j,i]),c,.43+rough[j,i])
            a=j*n+i
            if i<n-1 and j<n-1:m.T.extend([(a,a+1,a+n),(a+1,a+n+1,a+n)])
    end('Meadow',True)
    def floor(x,y):
        i=(x+19)*(n-1)/38;j=(y+19)*(n-1)/38
        a=int(i);b=int(j);u=i-a;q=j-b
        return (1-q)*((1-u)*z[b,a]+u*z[b,a+1])+q*((1-u)*z[b+1,a]+u*z[b+1,a+1])
    # Broken sediment bands and talus
    def stack(x,y,r,h,base,n=19):
        idx=len(m.V); skew=R(-.19,.19); shape=[R(.76,1.12) for _ in range(n)]
        levels=[(-.18,1.2,'693429'),(.12,1.03,'a64624'),(.37,.85,'ac4931'),(.4,.855,'f28949'),(.485,.77,'bc482a'),(.505,.81,'9b3a27'),(.725,.79,'d05931'),(.77,.72,'e78040'),(.79,.795,'a84028'),(.93,.77,'d66943'),(1,.65,'ef9863')]
        # Uneven strata, warped across the face of each outcrop
        slope=R(-.16,.16)
        levels=[(f+R(-.022,.02),a*R(.915,1.055),c) for f,a,c in levels]
        for f,a,c in levels:
            for i in range(n):
                t=i*tau/n;d=a*r*shape[i]*R(.935,1.065)
                v((x+d*cos(t)+skew*f*h,y+d*.83*sin(t),base+(f+slope*sin(t+x)+.03*cos(t*3+y)+R(-.011,.011))*h),c,R(.66,1)*(.54+.45*f))
        skin(idx,n,len(levels))
    for ring in range(3):
        u=np.arange(256)*tau/256
        heights=fb(np.sin(u)*5,np.cos(u)*5)*(.158+ring*.038)
        index=len(m.V)
        for j in range(10):
            for i,t in enumerate(u):
                r=(27+ring*22)*(1+j*.047+R(-.042,.042))
                v((sin(t)*r,cos(t)*r,-3+r*j/9*heights[i]*R(.85,1.1)),['a45941','77434c','614658'][ring],R(.67,1))
        skin(index,len(u),10,False)
    end("Ranges")
    for i in range(75):
        t=i*2.4;r=R(24,32)
        # Keep the southern camera orbit clear without reseeding other ranges.
        if sin(t)<0 and -.07<cos(t)<.913:r+=15
        stack(r*cos(t),r*sin(t),R(2,5),R(2.1,7.7) if abs(cos(t))>.49 else R(.61,1.95),-1)
    for x,y,r,h in [(-14,6,3,6),(-10,7,2,4),(-7,8,2.4,2.8),(12,8,2.65,5.3),(10,9,2.1,3.4),(-17,-5,2,4.4),(-14,-12,2.15,3.3),(-9,-18,2.31,3.1),(5,-14,2,5)]:
        stack(x,y,r,h,-.74)
    end('Mesa')
    for i in range(1500):
        x=R(-17,12);y=R(-17,12);d=district(x,y);h=floor(x,y)
        if road(x,y)<1.46:continue
        r=R(.08,.81) if d>6.7 else R(.027,.122)
        if h<-.44 or d<4.4 and R(0,1)<.8:continue
        ball((x,y,h),(r,r*.76,r*.61),rng.choice(['994630','693e31','dd7751','774640','975445']),6,4,(R(-.45,.45),R(-.56,.56),x))
    end("Scree")
    for i in range(2930):
        x=R(-16,8);y=R(-17,8);d=district(x,y);h=floor(x,y)
        if road(x,y)<1.46:continue
        if h<-.15 or d<4.55 or d<5.45 and R(0,1)<.7:continue
        a=R(.11,.54)
        for j in range(10):
            t=j*2.4;w=R(.04,.11);l=a*R(.53,1.44);idx=len(m.V)
            p=x+.115*cos(t);q=y+.115*sin(t)
            for k in [0,.6,1]:
                for s in [-1,1]:
                    v((p+l*.65*k*k*cos(t)-s*w*(1-k)*sin(t),q+l*.65*k*k*sin(t)+s*w*(1-k)*cos(t),h-.043+l*k),'344018' if k==0 else '96b136' if k==.6 else 'ffe476',R(.6,1))
            m.T.extend([(idx,idx+1,idx+3,idx+2),(idx+2,idx+3,idx+5)])
    end("Sedges")
    for i in range(152):
        t=i*2.4;r=R(5.2,8.2);x=r*sin(t)-(0,10,3)[i%3];y=r*cos(t)-(0,1,11)[i%3];h=floor(x,y)
        if h<-.14 or district(x,y)<5.01 or road(x,y)<1.58:continue
        scale=R(.58,1.32)
        for j in range(10):
            a=j*2.4;w=.45*scale;tilt=.3+.12*j
            ball((x+w*sin(tilt)*cos(a),y+w*sin(tilt)*sin(a),h+.72*w*cos(tilt)),(.109*scale,.047*scale,w*1.2),rng.choice(['088378','267956','57b278','34613b']),6,4,(0,tilt,a))
        tube((x,y,h),(x,y,h+scale),.021,'7d5b32',n=5)
        for j in range(14):
            a=j*2.4;l=.116-.005*j
            ball((x+.057*cos(a),y+.057*sin(a),h+scale*(.69+.023*j)),(.042,.044,l),'ff4310' if j<8 else 'ffb427',6,3,(0,2.11-.114*j,a))
    end("Aloe")

def accumulator():
    # Ceramic battery carousel, finned bus bars, service rails and four
    # individually addressable charge windows, each worth four watt-hours.
    for z,r,h,c in [(.08,1.01,.16,G),(.19,.99,.08,O),(.26,.94,.10,W),
                    (.38,.84,.15,D),(1.63,.86,.14,D),(1.74,.89,.10,W),
                    (1.82,.83,.07,O),(1.9,.62,.12,F),(2,.44,.09,K)]:
        disc((0,0,z),r,h,c,n=48)
    for j in range(8):
        t=tau*j/8
        x,y=.62*sin(t),-.62*cos(t)
        disc((x,y,.99),.204,1.14,H,n=16)
        for z in [.53,1.45]:
            disc((x,y,z),.221,.092,F,n=16)
        for z in [.64,1.34]:
            disc((x,y,z),.213,.046,Y,n=16)
        if j:
            block((1.32*x,1.32*y,1),(.225,.098,1.06),W,.038,(0,0,t))
            for k in range(4):
                block((1.411*x,1.411*y,.79+.14*k),(.16,.025,.07),G,.008,(0,0,t))
        tube((x,y,1.82),(.43*x,.43*y,2.12),.037,O,n=8)
    for sign in [-1,1]:
        block((sign*.419,-.855,1.02),(.117,.17,1.26),Y)
        for z in [.49,1.55]:tube((sign*.42,-.9,z),(sign*.42,-.97,z),.032,K)
    block((0,-.82,1.014),(.77,.205,1.27),W,.07)
    block((0,-.935,1.014),(.65,.065,1.12),D)
    for i in range(4):
        block((0,-.968,.65+i*.24),(.532,.03,.151),H,.01)
    disc((0,0,2.1),.29,.15,G)
    disc((0,0,2.23),.17,.19,B)
    rim(.28,2.18,Y,.032)
    end("Accumulator")

def waterworks():
    # Modular pontoon. Top faces are at z=0, just above the wave crests.
    teal='008d9d'
    block((0,0,-.31),(8.23,5.76,.46),D,.22)
    block((0,0,-.14),(8.32,5.81,.11),O,.07)
    block((0,0,-.065),(8.3,5.82,.12),F,.12)
    for i in range(8):
        for j in range(6):
            x=i-3.5;y=.92*(j-2.5)
            block((x,y,-.016),(.986,.906,.032),G if (i+j)%2 else '394f63',.022)
    for sign in (-1,1):
        for i in range(-4,5):
            block((i*.9,sign*2.805,.015),(.73,.056,.03),Y if i%3 else B)
        for i in range(5):
            x=sign*4.09;y=i*1.16-2.32
            block((x,y,-.22),(.31,.83,.54),D,.093)
            block((x,y,.051),(.248,.59,.062),F)
        for i in [-1,1]:
            x=sign*3.86;y=i*2.56
            disc((x,y,-.38),.209,1.31,G)
            for z,c in [(.11,Y),(.22,W),(.34,B),(.423,D)]:disc((x,y,z),.134,.098,c)
    for x in [-3.42,-2.28,-1.14,0,1.14,2.28,3.42]:
        disc((x,2.54,.25),.047,.56,Y)
        disc((x,2.54,.09),.09,.18,G)
    for z in [.27,.534]:tube((-3.44,2.54,z),(3.44,2.54,z),.034,W)
    for x in [-2.3,0,2.3]:
        disc((x,.984,.052),1.063,.104,D)
        rim(.976,.11,Y,.025,32,x,.984)
        disc((x,-1.386,.039),.927,.078,'172b3f',n=36)
        rim(.89,.083,F,.024,32,x,-1.386)
    end('Pier')
    # Twin sediment canisters, a pressure vessel, ribbed membrane housing
    # and a powered head with a separate rotating impeller.
    disc((0,0,.137),.983,.176,G)
    disc((0,0,.257),.937,.112,W)
    disc((0,0,1.37),.667,2.19,teal)
    panels(.676,1.67,1.135,W,10,.063)
    for z,c in [(.381,D),(.515,O),(1.01,F),(2.24,D),(2.38,Y),(2.49,W)]:
        disc((0,0,z),.731,.102,c)
    for side in [-1,1]:
        x=side*.628
        disc((x,-.486,.99),.242,1.32,N,n=20)
        for i in range(7):disc((x,-.486,.62+i*.116),.247,.044,F,n=20)
        for z in [.416,1.51,1.68]:disc((x,-.486,z),.276,.129,O if z==1.51 else W)
        tube((x,-.486,1.71),(x*.49,-.482,2.09),.084,G)
    block((0,-.7,1.46),(.682,.34,1.45),G,.07)
    block((0,-.895,1.52),(.52,.092,1.12),D)
    for i in range(5):block((0,-.956,1.14+i*.186),(.342,.05,.102),B if i>1 else Y)
    end('Purifier')
    disc((0,0,0),.594,.11,D)
    disc((0,0,.12),.176,.22,B)
    for i in range(7):
        t=tau*i/7
        block((.337*cos(t),.337*sin(t),.112),(.385,.129,.094),Y,.035,(0,.14,t+.32))
    end('Impeller')
    # Open frame around a cylindrical glass reservoir. Ticks divide 14 L.
    for z,r,h,c in [(.182,.99,.21,G),(.342,.91,.135,W),(.44,.888,.074,teal),
                    (2.38,.885,.094,D),(2.493,.929,.134,W),(2.59,.836,.066,O)]:
        disc((0,0,z),r,h,c,n=48)
    ball((0,0,2.59),(.84,.84,.225),W,32,10)
    disc((0,0,2.827),.405,.119,G)
    disc((0,0,2.904),.351,.075,teal)
    rim(.27,2.954,B,.036)
    for i in range(6):
        t=i*tau/6+pi/6;x=.846*sin(t);y=-.846*cos(t)
        block((x,y,1.42),(.113,.135,2.07),W,.024,(0,0,t))
        for z in [.53,2.28]:block((x,y,z),(.135,.156,.155),Y,.021,(0,0,t))
    for j in range(1,7):
        block((-.268,-.803,.468+1.859*j/7),(.228 if j%2==0 else .134,.055,.033),L,.009,(0,0,-.31))
    end('Cistern')
    disc((0,0,1.4),.822,1.88,'82edff',n=48)
    end('GaugeGlass',True)
    # Interchangeable bends and straight section, with flanged sockets.
    for bend in [True,False]:
        for sign in [-1,1]:
            a,b=(0,1) if bend and sign<0 else (sign,0)
            tube((0,0,0),(a*1.15,b*1.15,0),.165,teal,n=20)
            for s,c in [(.35,F),(.785,Y),(.94,D),(1.048,W)]:
                tube((a*s,b*s,0),(a*(s+.091),b*(s+.091),0),.207,c,n=20)
        ball((0,0,0),(.241,.241,.241),F)
        disc((0,0,.171),.212,.14,D)
        disc((0,0,.26),.173,.07,Y)
        end('Bend' if bend else 'MainPipe')

def homecoming():
    # Four flotation cells under a radial ceramic heat shield. A catwalk
    # connects the north of the pad to the service edge of the water pier.
    for r,z,h,c in [(3.44,-.42,.52,D),(3.57,-.28,.14,O),(3.62,-.132,.15,F),
                    (3.56,-.049,.086,G),(2.61,-.006,.027,'20334c')]:
        disc((0,0,z),r,h,c,n=64)
    for r,c,w in [(3.44,B,.023),(2.61,Y,.047),(2.28,W,.024),(1.04,F,.028)]:
        rim(r,.016,c,w,52)
    for i in range(32):
        a=i*tau/32
        block((3.02*sin(a),-3.02*cos(a),.017),(.533,.612,.047),F if i%4 else W,.016,(0,0,a))
        block((3.14*sin(a),-3.14*cos(a),.05),(.32,.11,.026),D,.009,(0,0,a))
        block((3.14*sin(a),-3.14*cos(a),.065),(.235,.052,.014),B if i%4==0 else Y,.005,(0,0,a))
        block((2.446*sin(a),-2.446*cos(a),.028),(.15,.17,.027),O if i%2 else W,.01,(0,0,a))
    for sign in (-1,1):
        block((sign*.46,0,.021),(.23,1.49,.02),Y)
        for y in (-1.38,1.38):
            x=sign*3.06
            for z,r,h,c in [(-.33,.42,.85,G),(.1,.4,.12,O),(.28,.31,.26,F),(.48,.28,.15,D),(.6,.205,.12,B)]:
                disc((x,y,z),r,h,c)
        tube((.715*sign,3.24,.11),(.715*sign,5.18,.11),.056,Y)
    block((0,0,.022),(.89,.21,.027),Y)
    for i in range(9):
        block((0,3.5+.2*i,-.036),(1.53,.19,.135),F if i%2 else W)
    # Seed cradle under the star tree.
    for z,r,h,c in [(.08,.57,.16,D),(.184,.53,.085,Y),(.282,.49,.13,W),(.364,.43,.04,'613527')]:
        disc((1.67,-2.35,z),r,h,c)
    end('Spaceport')

    # The courier nose faces south. Loft cross sections from aft to bow.
    def loft(rows):
        start_index=len(m.V)
        for y,w,h,z,c in rows:
            for i in range(24):
                t=i*tau/24
                v((w*cos(t),y,z+h*sin(t)),c)
        skin(start_index,24,len(rows))
    loft([(1.86,.39,.25,.97,G),(1.56,.73,.44,1.01,W),(.62,.98,.59,1.04,W),
          (-.55,.92,.53,1.05,W),(-1.25,.62,.36,.99,W),(-1.82,.26,.19,.91,O),(-1.94,.068,.07,.93,O)])
    loft([(.65,.59,.12,1.5,O),(.21,.67,.37,1.52,O),(.15,.657,.36,1.52,D),
          (-.51,.61,.344,1.44,'084563'),(-1.13,.421,.208,1.31,'0c698f'),(-1.56,.208,.054,1.144,B)])
    for side in (-1,1):
        tube((.624*side,-.49,1.43),(.215*side,-1.55,1.14),.047,D)
        tube((.64*side,-.46,1.393),(.258*side,-1.53,1.103),.022,B)
        # Swept wings, stabilisers and twin lifting fans.
        block((1.29*side,.46,1.03),(1.87,1.19,.184),W,.09,(0,-side*.064,side*.37))
        block((1.72*side,.74,1.14),(.22,1.08,.065),O,.03,(0,0,side*.37))
        block((2.064*side,.801,1.31),(.163,1.14,.74),O,.071,(-.45,side*.32,0))
        block((2.19*side,1.,1.622),(.164,.81,.097),B,.027,(-.22,side*.32,0))
        block((side*.562,1.26,1.742),(.16,.84,1.12),W,.07,(-.53,side*.24,0))
        block((side*.707,1.555,2.19),(.16,.766,.193),O,.046,(-.53,side*.24,0))
        x=side*1.198
        for z,r,h,c in [(.474,.342,.24,D),(.54,.367,.06,B),(.711,.391,.21,G),(.85,.436,.163,O),
                        (1.079,.45,.317,W),(1.302,.423,.142,D),(1.399,.39,.067,B),(1.45,.34,.04,G)]:
            disc((x,-.34,z),r,h,c,n=24)
        for i in range(10):
            a=i*tau/10
            block((x+.2*sin(a),-.34-.2*cos(a),1.495),(.061,.246,.052),F,.018,(0,.21,a+.44))
        disc((x,-.34,1.533),.139,.098,Y)
        tube((side*.43,.85,1.),(side*.43,1.986,1.),.27,G,.37)
        tube((side*.43,1.98,1.),(side*.43,2.,1.),.29,B)
        for j in range(3):
            block((side*.918,-.413+.226*j,1.171),(.06,.135,.114),D,.017)
        ball((side*.48,-1.471,.976),(.106,.085,.069),B)
        for y in (-.96,.945):
            tube((.57*side,y*.65,.84),(.84*side,y,.155),.075,D)
            tube((.73*side,y*.83,.46),(.84*side,y,.155),.103,Y)
            block((side*.84,y,.129),(.322,.51,.19),G,.062)
    end('Courier')

    # A spiral of teal fronds with glowing seed pods, raised from the planter.
    for j in range(11):
        z=.46+j*.113
        a=j*2.4
        width=.605-.028*j
        x=width*cos(a);y=width*sin(a)
        tube((0,0,z*.66),(x,y,z+.16),.041,'397142',.013,n=7)
        for sign in (-1,1):
            ball((.83*x,.83*y,z+.118),(.298,.135,.052),'33c596' if (j+sign)%3 else '9ddd41',10,5,(.6*sign,-.47,a+sign*.45))
        ball((x,y,z+.215),(.082,.082,.123),Y if j%2 else B,10,6)
    tube((0,0,0),(0,0,1.55),.112,'a56e33',.021)
    for j in range(6):
        a=tau*j/6
        ball((.16*cos(a),.16*sin(a),1.68),(.253,.107,.06),O,10,5,(0,-.69,a))
    ball((0,0,1.8),(.137,)*3,B)
    end('StarTree')

def tide_garden():
    # Basalt shelves, mineral bands, exposed roots and an old tidal pool.
    # The planting surfaces stay level while the island edge breaks into columns.
    def basalt(x,y,h,r):
        idx=len(m.V)
        a=R(0,.36)
        for z,s,c in [(-.93,1.06,'172e3d'),(h-.18,1,'465665'),(h-.135,1,'ac6952'),
                      (h-.051,1,'65616a'),(h,.87,'987f71')]:
            for i in range(7):
                t=a+i*tau/7
                v((x+r*s*cos(t),y+r*s*sin(t),z),c,R(.79,1.13))
        skin(idx,7,5)
    for j in range(22):
        a=tau*j/22
        basalt(3.52*cos(a),1.67*sin(a),R(-.29,.01)+.12*cos(a+pi),R(.48,.81))
    for j in range(38):
        a=tau*j/38;x=4.04*cos(a);y=2.06*sin(a)
        basalt(x,y,R(-.44,-.151),R(.165,.494))
    disc((0,0,-.39),2.03,.59,'544854')
    for s in (-1,1):
        disc((s*2.12,0,-.39),1.773,.59,'544854')
    for x,y,z in [(-2.38,.47,.91),(0,0,.53),(2.38,-.47,.15)]:
        for j in range(11):
            a=j*tau/11
            basalt(x+1.04*cos(a),y+1.04*sin(a),z-R(.086,.32),R(.412,.546))
        disc((x,y,(z-.68)/2),1.215,z+.68,'654b45')
        disc((x,y,z+.026),1.185,.064,'885437')
        rim(1.17,z+.086,'c59767',.041,32,x,y)
    for i in range(12):
        block((0,1.26+.197*i,.055),(1.15,.18,.135),W if i%3 else F,.032)
    for s in (-1,1):
        tube((s*.56,1.18,.13),(s*.56,3.53,.13),.038,O)
    end('TideShelf')
    for j in range(78):
        a=j*2.4
        x=3.86*cos(a);y=1.759*sin(a)
        if abs(x)<.71 and y>0:continue
        for k in range(6):
            t=k*2.4+j
            ht=R(.181,.6)+max(0,y*.124)
            ball((x+.09*cos(t),y+.09*sin(t),-.193+.69*ht),(.078,.043,ht),
                 rng.choice(['149972','49bd7d','75cd44','a9cf48']),6,4,(0,.43,t))
        if j%3==0:ball((x,y,.393),(.081,.082,.148),'ffbe27',7,5)
    end('ShoreGrass')
    # Recessed irrigation channels with brass collars and three gauge ticks.
    for z,r,h,c in [(.08,1.312,.198,G),(.168,1.342,.066,O),(.232,1.314,.06,W),(.282,1.279,.055,'0c4557'),(.315,.859,.111,'593921')]:
        disc((0,0,z),r,h,c,n=40)
    rim(.874,.361,'dba358',.051,40)
    rim(1.264,.329,'0e727a',.044,40)
    for j in range(18):
        a=j*tau/18
        block((1.29*sin(a),-1.29*cos(a),.324),(.18,.149,.059),Y if j%3==0 else F,.014,(0,0,a))
    for j in range(22):
        a=j*2.4
        ball((.68*cos(a),.68*sin(a),.364),(.115,.071,.05),rng.choice(['a66c48','724934','be8b55']),6,4)
    end('GrowBed')
    # A sunbell rosette on the ridge, a graft in the middle and water lilies below.
    def blossom(x,y,z,r,c,inner):
        for i in range(8):
            a=i*tau/8
            ball((x+r*.64*cos(a),y+r*.64*sin(a),z),(.59*r,.297*r,.149*r),c,8,5,(0,-.36,a))
        ball((x,y,z+.066),(r*.47,r*.47,r*.34),inner,12,6)
    for j in range(15):
        a=j*2.4
        ball((.39*cos(a),.39*sin(a),.19),(.475,.124,.066),'6eb839' if j%2 else '319353',8,5,(0,-.45,a))
    for j in range(5):
        a=tau*j/5;x=.417*cos(a);y=.417*sin(a);h=.986+.235*sin(a)
        tube((0,0,.01),(x,y,h),.034,'4e932f',n=7)
        blossom(x,y,h,.286,'ff741f' if j%2 else 'ffca19','fff289')
    end('Sunbell')
    for j in range(6):
        a=tau*j/6;x=.56*cos(a);y=.56*sin(a)
        ball((x,y,.102),(.32,.24,.056),'13a58d',11,4,(0,.136,a))
        if j%2==0:
            tube((x,y,.088),(x,y,.378),.028,'269271')
            blossom(x,y,.395,.365,'ff61a0','ffc824')
    blossom(0,0,.624,.411,'ffe4ef','ffb33e')
    tube((0,0,0),(0,0,.608),.058,'339058')
    end('TideLily')
    # A sunwing's articulated wings share the pivot along its thorax.
    ball((0,0,0),(.084,.23,.075),D)
    ball((0,-.189,.043),(.112,.113,.095),G)
    for side in (-1,1):
        ball((side*.054,-.264,.065),(.05,.04,.048),B)
        tube((side*.039,-.218,.079),(side*.115,-.294,.188),.012,Y,n=5)
    end('Sunwing')
    for sign in (-1,1):
        for j in range(2):
            x=sign*(.275-j*.048);y=-.128+.273*j
            a=-sign*.46 if j==0 else sign*.4
            ball((x,y,0),(.326-.09*j,.154,.029),D,12,5,(0,0,a))
            ball((x,y,.012),(.298-.09*j,.129,.032),Y if j else '0de6dd',12,5,(0,0,a))
            ball((x*1.37,y*1.3,.032),(.063,.067,.021),W,9,4)
            tube((0,0,.028),(x*1.78,y*1.78,.047),.013,'21365b',n=5)
        end('WingL' if sign<0 else 'WingR')

lander();scout();machines();wilds();colony();accumulator();waterworks();homecoming();tide_garden()
from reef import reef
reef()
from passage import passage
passage()
from lantern import lantern
lantern()
from harbour import harbour
harbour()
from nursery import nursery
nursery()
from skyrail import skyrail
skyrail()
from aurora import aurora
aurora()
from frost import frost
frost()
from bridge import bridge
bridge()
from ridge import ridge
ridge()
from convoy import convoy
convoy()
from springs import springs
springs()
from steamworks import steamworks
steamworks()
from foundry import foundry
foundry()
from summit import summit
summit()
with bpy.context.temp_override():
    bpy.ops.export_scene.gltf(filepath=str(out/'first-light.glb'),export_vertex_color='ACTIVE',export_materials='NONE',export_yup=True)
path=out/'first-light.glb'
(out/'valley.bin').write_bytes(gzip.compress(path.read_bytes(),compresslevel=7,mtime=0))
path.unlink()

# Arrange a separate, editable diorama in the authoring file.
mat=bpy.data.materials.new("Expedition enamel")
mat.use_nodes=True
nt=mat.node_tree
col=nt.nodes.new("ShaderNodeVertexColor");col.layer_name="Color"
nt.links.new(col.outputs[0],nt.nodes["Principled BSDF"].inputs["Base Color"])
for ob in bpy.context.scene.objects:ob.data.materials.append(mat)
def place(name,x,y,z,a=0):
    ob=bpy.data.objects[name];ob.location=(x,y,z);ob.rotation_euler.z=a
place("Turbine",-12.7,.68,.1);place("Rotor",-12.7,.26,3.77)
place("Habitat",-7.74,.68,.1);place("Cache",-12,-2.8,0)
place("Accumulator",-5.93,-12.78,0)
place("Pier",10.6,-1.5,0)
place("Spaceport",10.6,-9.6,0)
place("Courier",10.6,-9.6,.99,.18)
place("StarTree",12.27,-11.95,.384)
place("TideShelf",11.05,-16.6,0)
# The dive scene has its own camera origin, separate from the settlement.
for name,x,y,z in [('LagoonSand',0,0,0),('Canyon',0,0,0),('ReefBeds',0,0,0),
                   ('SeaFan',-2.62,.46,.74),('PetalShelf',0,-.52,.38),('Antler',2.62,.46,.94),
                   ('Flutes',3.45,1,0),('RibbonKelp',-3,-1,0),('SkyRay',.4,1,3.67),
                   ('Sailfish',-1,.5,2.13),('Lanternfish',1,.5,1.46),
                   ('SunButterfly',-2.2,-1.3,1.75),('Pennant',2.32,-.8,2.05),
                   ('JewelWrasse',.15,-1.6,1.47),('MoonPuffer',1.48,-2,.62)]:
    place(name,110+x,y,z)
for name,x,y,z in [('Shell',0,0,0),('Rudders',0,0,0),('TurtleHead',.437,0,.028),
                   ('PortFlipper',.28,-.37,0),('StarFlipper',.28,.37,0),
                   ('KelpArch',-2.25,1,-1.3),('FlowPump',-2.25,1,-1.46),('Anemone',2,0,-1.26)]:
    place(name,117+x,-6+y,1.46+z)
for name,x,z in [('LotusSocket',-1,1),('TidePearl',-1,1),('MoonJelly',.3,1.88),('ShoreCompass',2,1.4)]:
    place(name,121+x,-6,z)
place("ShoreGrass",11.05,-16.6,0)
place('RidgeFirs',144,3,0)
place('Linen',140,-1.28,1.18)
for name,x,y,z in [('SkyCrag',0,0,0),('CloudGrove',0,0,0),('CloudPier',0,0,0),
                   ('MistFalls',.53,.13,0),('Skylark',0,-1.28,1.18),('SkylarkRotor',-.86,-1.28,.682),
                   ('Freight',.42,-.31,.08),('BeaconBase',0,0,.05),('BeaconCrown',0,0,1.75),
                   ('BeaconCore',0,0,1.75),('CloudWhale',-2.5,2,1.5)]:
    place(name,140+x,y,z)
place('WindDeck',140,-5.75,1.3)
place('PetalNest',140,-5.75,1.38)
place('AetherEgg',140,-5.75,1.98)
place('GustTower',136,.26,.62)
place('SunSails',136,-.33,2.30)
place('SunRay',138,-5,2.53)
place('SkyStation',136,-9,0)
place('SunOrchard',136,-9,0)
place('SkyCab',136,-9.82,1.64)
place('SeedTray',136,-10.231,.678)
place('RailTrestle',138,-9,0)
place('RailGrip',138,-9,1)
place('NorthPlinth',140,-14,0)
place('SunArch',140,-14,2.32)
place('NorthDial',140,-14,2.32)
place('AuroraHalo',140,-14,2.32)
place('StarMedallion',140,-14.5,.54)
for name,x,y,z in [
        ('DriftField',0,0,0),('IcePeak0',-6,8,1),('IcePeak1',5,8,1),
        ('SnowPines',1,4,0),('BlueSeracs',-6,3,0),('FrostLodge',4.6,.54,0),
        ('HeatPump',-4.28,0,0),('MineralPool',-3,-2.78,0),('PoolRim',-3,-2.78,0),
        ('ColdSocket',0,0,0),('ThermalCoil',.71,1.42,0),('HotPipe',0,0,.243),
        ('LoopJoint',-.71,0,0),('StarHart',0,-3,0),('HartHead',.536,-3,1.316),
        ('HartNeck',.29,-3,.91),('HartTail',-.585,-3,.935),
        ('HartEyes',.536,-3,1.418),('SkyAntlers',.536,-3,1.316)]:
    place(name,216+x,y,z)
for side in [-1,1]:
    ear=bpy.data.objects['HartEar']
    if side==1:
        ear=ear.copy()
        bpy.context.collection.objects.link(ear)
    ear.location=(216.502,-3+.105*side,1.473)
    ear.rotation_euler.x=-side*.79
bpy.data.objects['MineralPool'].scale.y=.65
for name,x,y,z in [('RiftBanks',0,0,0),('RiftCliffs',0,0,0),('GlacialRun',0,0,0),
        ('VeilFalls',0,0,0),('IceRaft',.45,-2,-1.36),('BridgePier',-.9,0,0),
        ('SpanPlank',-1.8,0,0),('SpanArch',0,0,0),('SpanTruss',1.8,0,0),
        ('GuideLantern',0,0,1.8),('WatchLight',-2.95,1.31,0)]:
    place(name,276+x,y,z)
for i in range(2):
    bpy.data.objects['IcePeak'+str(i)].scale=(6,6,8)
    x=.322 if i==0 else -.43
    place('HartThigh'+str(i),216+x,-3,.8)
    place('HartHoof'+str(i),216+x+(.1 if i==0 else -.13),-3,.4)
for name,x,y,z in [('SnowPass',0,0,0),('SnowSpurs',0,0,0),('Baffle',-2.8,2,0),
                   ('SnowStaff',.99,1,0),('SnowDrift',0,1,0),('Snowcat',0,-1,0),
                   ('RoofFlare',0,-1,1.29),('Blade',0,-.13,0)]:
    place(name,310+x,y,z)
for name,x,y,z in [('TarnShore',0,0,0),('MirrorTarn',0,0,0),('TarnRim',0,0,0),
                   ('WinterRoad',0,0,0),('NorthBeacon',4.65,3,0),('Fresnel',4.65,3,2.77),('Searchlight',4.65,3,2.77),
                   ('HeatSled',-4.8,0,.02),('HeatCell',-4.8,0,.31)]:
    place(name,347+x,y,z)
for name in ['EmberRange','FireStacks','SpringRock','CalderaSea','ThermalDeck']:
    place(name,390,0,0)
for name in ['HydroTank','Band0','Coolant','Silica']:
    place(name,387,-.6,.31+(.39 if name in ('Coolant','Silica') else 0))
for i,x in [(1,390),(2,393)]:
    place('Band'+str(i),x,-.6,.31)
    for name in ['HydroTank','Silica']:
        obj=bpy.data.objects[name].copy()
        bpy.context.collection.objects.link(obj)
        place(obj.name,x,-.6,.31+(.39 if name=='Silica' else 0))
place('SteamEngine',388.5,2.56,.22)
place('BrassFan',388.5,2.56,2.34)
place('FireFern',393,-3.67,0)
place('GeyserLip',394,2,0)
place('SteamCloud',394,2,1.24)
for name in ['Skimmer','PortFin','StarFin']:place(name,391,3,4)
# Second engine deck, with the dial hands and pistons editable separately.
for name,x,y,z in [('PressureDrum',-2.6,-.6,.31),('GaugeHand',-2.6,-1.73,1.68),
                   ('SteamManifold',0,-.6,.31),('StationLight',0,-.6,3.57),
                   ('GovernorWheel',0,-1.16,1.61),('RegulatorPiston',-.65,-.6,2.2),
                   ('Inspector',2,-2,3.5),('SurveyRotor',2.39,-2,3.72)]:
    place(name,434+x,y,z)
for name in ['ThermalDeck','SpringRock','EmberRange','FireStacks','CalderaSea','PressureDrum','GaugeHand','RegulatorPiston','SurveyRotor','SteamEngine','BrassFan']:
    ob=bpy.data.objects[name].copy()
    bpy.context.collection.objects.link(ob)
    x,y,z={'PressureDrum':(2.6,-.6,.31),'GaugeHand':(2.6,-1.73,1.68),
           'RegulatorPiston':(.65,-.6,2.2),'SurveyRotor':(1.61,-2,3.72),
           'SteamEngine':(-1.55,2.57,.2),'BrassFan':(-1.55,2.57,2.34)}.get(name,(0,0,0))
    place(ob.name,434+x,y,z)
    if name in ['SteamEngine','BrassFan']:
        pair=ob.copy()
        bpy.context.collection.objects.link(pair)
        place(pair.name,434-x,y,z)
# Foundry output rack and press table, shown fully assembled.
def foundry_part(name,x,y,z,copy=False):
    ob=bpy.data.objects[name]
    if copy:
        ob=ob.copy()
        bpy.context.collection.objects.link(ob)
    place(ob.name,478+x,y,z)
for name in ['ThermalDeck','SpringRock','EmberRange','FireStacks','CalderaSea']:
    foundry_part(name,0,0,0,True)
for i,gear in enumerate(['SunGear','ReefGear','FlameGear']):
    x=(i-1)*2.59
    for name,z in [('ForgePress',.31),('ForgeRam',2.25),('ForgeStock',1.37)]:
        foundry_part(name,x,-.25,z,i>0)
    for k in range(6):
        foundry_part('ForgeBar',x+(k-2.5)*.288,-1.17,3.235,i+k>0)
    foundry_part(gear,(i-1)*1.26,-2.62,1.07)
bpy.data.objects['ReefGear'].rotation_euler.y=pi/16
foundry_part('ForgeAxles',0,-2.44,.31)
foundry_part('ForgeSpark',.31,-.89,1.5)
# The lift is shown midway through its second delivery.
def lift_part(name,x,y,z,duplicate=False):
    ob=bpy.data.objects[name]
    if duplicate:
        ob=ob.copy()
        bpy.context.collection.objects.link(ob)
    place(ob.name,524+x,y,z)
    return ob
for name in ['ThermalDeck','SpringRock','EmberRange','FireStacks','CalderaSea']:
    lift_part(name,0,0,0,True)
lift_part("SummitTower",0,-.4,.31)
lift_part("SummitCar",0,-.4,3.39)
lift_part("Ballast",0,.88,6.45)
lift_part("CisternCrate",2.42,-.4,2.52)
lift_part("SeedCrate",0,-.4,3.63)
lift_part("BeaconCrate",-2.42,-.4,.31)
lift_part("SummitCrown",0,-.4,11.39)
lift_part("SummitStar",0,-.4,11.39)
for j,name in enumerate(["SunGear","ReefGear","FlameGear"]):
    lift_part(name,(j-1)*1.26,-1.5,10.97,True)
for j,h in enumerate([5,12,22]):
    lift_part("LandingLight",3.28*(-1 if j==1 else 1),-1.15,1.25+h*.385,j>0)
for j,h in enumerate([7,16,19]):
    lift_part("VentSign",-1.42,-1.04,.55+h*.385,j>0)
for j,x in enumerate([-.65,.65]):
    lift_part("HoistCable",x,-.4,5.01,j>0).scale.z=5.8
    lift_part("HoistCable",x,.88,6.91,True).scale.z=3.9
place("GrowBed",8.67,-16.13,.91)
for i,(x,y,z) in enumerate([(11.05,-16.6,.53),(13.43,-17.07,.15)]):
    bed=bpy.data.objects['GrowBed'].copy()
    bpy.context.collection.objects.link(bed)
    bed.location=(x,y,z)
place("Sunbell",8.67,-16.13,1.29)
place("TideLily",13.43,-17.07,.53)
cutting=bpy.data.objects['StarTree'].copy()
bpy.context.collection.objects.link(cutting)
cutting.location=(11.05,-16.6,.91)
for name in ['Sunwing','WingL','WingR']:place(name,11.62,-17.07,2.37)
place("Purifier",8.3,-.516,0);place("Impeller",8.3,-.516,2.59)
place("Cistern",12.9,-.516,0);place("GaugeGlass",12.9,-.516,0)
place("Bend",8.3,-2.886,.29);place("MainPipe",10.6,-2.886,.29)
for part in ['Cistern','GaugeGlass','Bend']:
    duplicate=bpy.data.objects[part].copy()
    bpy.context.collection.objects.link(duplicate)
    if part=='Bend':place(duplicate.name,12.9,-2.886,.29,pi/2)
    else:place(duplicate.name,10.6,-.516,0)
place("Relay",-7.74,-3,.1);place("Antenna",-7.74,-3,2.02)
place("Platform",-7.74,-3,0)
place("Beacon",-3,2.65,0,.25);place("Dish",-3,2.65,3.94)
place("Scout",0,-3,0,.86);place("Pip",.17,.14,1.63)
for i in range(6):
    ob=bpy.data.objects["Tire"]
    if i:
        ob=ob.copy()
        bpy.context.collection.objects.link(ob)
    x=.86*(-1 if i<3 else 1);y=(i%3-1)*.86
    place(ob.name,x*cos(.86)-y*sin(.86),-3+y*cos(.86)+x*sin(.86),.35,.86)
place("Solar",.66,3.74,0);place("Cells",.66,3.74,1.23);bpy.data.objects["Cells"].rotation_euler.x=.53
place("Pump",4.76,2,0)
place("Garden",1.94,-.14,0);place("Sprouts",1.94,-.14,.42)
place("Glass",1.94,-.14,0);bpy.data.objects["Glass"].hide_set(True)
place("Quartz",-3.75,-2,0);place("Copper",3.75,-2,0)
bpy.ops.mesh.primitive_plane_add(size=170,location=(0,0,-.41))
sea=bpy.context.object;sea.name="Lagoon"
water=bpy.data.materials.new("Lagoon");water.diffuse_color=(.021,.42,.47,1);sea.data.materials.append(water)
bpy.ops.object.light_add(type="SUN",location=(-6,4,10),rotation=(-.6,-.76,0))
bpy.context.object.data.energy=3
bpy.ops.object.camera_add(location=(0,-11,4.1))
cam=bpy.context.object;cam.rotation_euler=Vector((0,11,-2.3)).to_track_quat('-Z','Y').to_euler();cam.data.lens=23
bpy.context.scene.camera=cam
world=bpy.data.worlds.new("Atmosphere");world.color=(.31,.49,.76);bpy.context.scene.world=world
for area in bpy.context.screen.areas:
    if area.type=='VIEW_3D':
        space=area.spaces.active
        space.shading.color_type='VERTEX'
        space.shading.show_cavity=True
        space.overlay.show_overlays=False
        space.region_3d.view_perspective="CAMERA"
for name in ['helios','regolith']:
    img=bpy.data.images.load(str(out/(name+'.jpg')));img.pack();img.use_fake_user=True
img=bpy.data.images.load(str(out/'harbour.png'));img.pack();img.use_fake_user=True
bpy.ops.wm.save_as_mainfile(filepath=sys.argv[-1])
