"""Ember Isles. The caldera, a binary power plant and sailwing skimmers."""
from models import *
import models as m

brass,iron,copper='e4a253','223644','af562e'

def island():
    # A gently twisted cone. The channels follow the same surface as the rock.
    for x,y,w,h in [(-3,21,12,10),(14,23,10,6),(-19,15,12,7),(19,-11,10,4),(-18,-16,9,5)]:
        start=len(m.V)
        for j in range(31):
            t=j/30
            for i in range(112):
                a=tau*i/112
                r=w*(.17+.83*(1-t)**1.38)*(1+.08*cos(9*a+t)+.055*sin(23*a+3*t)+.035*cos(39*a)+R(-.025,.025))
                z=-.65+h*t+.2*sin(7*a)*t+.32*cos(4*a)*t+R(-.1,.1)
                v((x+r*cos(a),y+r*sin(a),z),rng.choice(['61444d','493c52','654638','34354b']),.68+.25*cos(a*15)+.19*t)
        skin(start,112,31)
        if h==10:
            for i in range(112):
                for j in range(30):
                    a=tau*i/112
                    k=start+j*112+i
                    if j>=29 or (j>6+9*sin(3*a) and cos(8*a+j*.065+.24*sin(j*.74))>.954) or j==30:
                        m.C[k]=(1,.085+R(.01,.34),.003,1)
    end('EmberRange')
    for side in (-1,1):
        for i in range(104):
            x=side*R(6.9,12.8)
            y=R(-9,11)
            z=.17+(abs(x)-6.8)*.59*(1+.48*sin(y*1.4))+R(-.1,.54)
            r=R(.43,.96)
            disc((x,y,z/2-.52),r,z+1.3,rng.choice(['332f40','58445a','60505f']),r*.91,6)
            if i%3==0:disc((x,y,z+.14),r*.94,.08,'699144',r*.9,6)
    end('FireStacks')
    # The near basalt shelf has a shallow scalloped edge.
    disc((0,0,-.61),6.6,1.15,'483644',5.87,32)
    for i in range(76):
        a=tau*i/76
        r=5.75+.18*sin(a*7)
        z=R(-.18,.21)
        disc((r*cos(a),r*sin(a),z-.59),R(.38,.68),1.2,rng.choice(['633e33','403b46','534553']),n=6)
    end('SpringRock')
    block((0,.33,.063),(9.5,6.6,.17),iron,.16)
    for i in range(19):
        for j in range(12):
            block(((i-9)*.49,(j-5.5)*.536+.33,.15),(.477,.518,.084),rng.choice(['59636a','6a706e','686569']),.018)
    for y in (-2.92,3.58):
        block((0,y,.2),(9.45,.1,.085),brass)
        for k in range(-7,8):block((k*.56,y,.249),(.26,.105,.018),Y,.008)
    for x in [-3,0,3]:
        disc((x,-.6,.243),1.19,.133,iron,n=12)
        rim(1.09,.319,brass,.044,24,x,-.6)
        tube((x,-.56,.28),(x,2.65,.28),.133,copper)
        for y in [.88,1.6,2.47]:disc((x,y,.286),.198,.235,brass,n=8)
    for x in [-1.5,1.5]:
        tube((x-1.5,2.6,.28),(x+1.5,2.6,.28),.127,copper)
        for i in range(9):
            block((x,-2+.53*i,.201),(.053,.34,.02),Y)
    for x in [-4.5,4.5]:
        for y in [-2.69,.28,3.31]:
            disc((x,y,.63),.08,.91,iron)
            disc((x,y,1.1),.11,.23,B)
            disc((x,y,1.24),.14,.068,brass)
    end('ThermalDeck')
    for j in range(12):
        a=j*2.4
        p=(.21*cos(a),.21*sin(a),.4)
        tube((0,0,0),p,.028,'496c27',n=5)
        for u in range(4):
            ball((p[0]*(1+u*.34),p[1]*(1+u*.34),.34+.107*u),(.22,.083,.025),
                 ['2f9355','62b646','9ad93f','a8cf47'][u],7,4,(0,-.57,a+(-1)**u*.54))
        if j%3==0:ball((p[0]*2,p[1]*2,.86),(.073,.072,.21),O,8,5)
    end('FireFern')
    for i in range(6):
        a=tau*i/6
        ball((.43*cos(a),.43*sin(a),.07),(.26,.26,.16),'284050',8,4)
    disc((0,0,.122),.45,.09,'2befe1')
    end('GeyserLip')
    disc((0,0,-.675),108,.07,'1fbbb7',n=88)
    end('CalderaSea')

def plant():
    # Windows are open on both sides for the independently moving liquid column.
    for z,r,h,c in [(.09,.91,.18,iron),(.207,.88,.1,brass),(.32,.795,.13,iron),(2.26,.79,.13,iron),
                    (2.38,.87,.115,brass),(2.48,.81,.12,iron),(2.61,.48,.17,copper)]:
        disc((0,0,z),r,h,c)
    for i in range(6):
        a=tau*i/6
        x,y=.733*cos(a),.733*sin(a)
        tube((x,y,.3),(x,y,2.37),.052,brass,n=8)
        for z in [.24,2.374]:disc((x,y,z),.085,.19,G,n=6)
    for i in range(9):
        block((.735,-.22,.39+i*.22),(.17 if i%2==0 else .1,.065,.034),L)
    for z in [.385,2.2]:rim(.72,z,F,.018)
    end('HydroTank')
    disc((0,0,.5),.672,1,'1ae6fa',n=40)
    end('Coolant')
    disc((0,0,.9),.69,1.8,'b5f6ff',n=32)
    end('Silica')
    for i,c in enumerate(('ff8443','31daff','bb90ff')):
        for z in [.29,2.32]:rim(.804,z,c,.055,32)
        disc((0,0,2.7),.37,.06,c)
        for k in range(i+1):block(((k-i/2)*.145,-.832,2.391),(.082,.06,.246),L,.01)
        end('Band'+str(i))
    for z,r,h,c in [(.12,.91,.24,iron),(.3,.88,.15,brass),(.94,.72,1.22,'275e6b'),(1.63,.84,.27,iron),(1.9,.79,.26,copper)]:
        disc((0,0,z),r,h,c)
    for i in range(12):
        a=tau*i/12
        tube((.72*cos(a),.72*sin(a),.27),(.72*cos(a),.72*sin(a),1.55),.056,brass,n=8)
    for z in [.49,1.35,1.56]:rim(.77,z,B,.036)
    end('SteamEngine')
    disc((0,0,.017),.205,.18,brass)
    for i in range(9):
        a=tau*i/9
        block((.421*cos(a),.421*sin(a),0),(.513,.145,.054),W,.02,(.48,0,a+.19))
    end('BrassFan')
    ball((0,0,0),(.43,.32,.5),L,10,6)
    end('SteamCloud',True)

def skimmer():
    ball((0,0,0),(.41,.12,.14),'113458')
    ball((.245,0,.045),(.203,.13,.124),'ffae18')
    tube((.398,0,.021),(.664,0,-.011),.069,D,.004)
    for s in (-1,1):
        ball((.32,s*.098,.083),(.036,.033,.037),K,10,6)
        tube((-.2,s*.03,0),(-.74,s*.174,.083),.061,'27cbcd',.005)
    end('Skimmer')
    for side,name in [(-1,'PortFin'),(1,'StarFin')]:
        for j in range(7):
            ball((.16-j*.063,side*(.312+j*.048),.03),(.084,.44-.027*j,.035),
                ['ffb124','ff8237','24d5c4','19a7c3','247da1','244d76','243457'][j],9,5,(0,0,side*(.19+.054*j)))
        end(name)

def springs():
    island()
    plant()
    skimmer()
