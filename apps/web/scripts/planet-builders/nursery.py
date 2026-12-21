"""Wind Nursery. Independent drive shafts, cradle lamps and flexible ray fins."""
from models import *
import models as m
from harbour import brass, navy, teal, cream, wood

def windmill():
    # Flared stone foot, tapered weatherboards and copper observation gallery.
    for z,r,h,c,r2 in [(.10,.51,.22,'615356',.44),(.24,.45,.08,brass,.45),
                        (.85,.42,1.16,cream,.24),(1.44,.39,.08,navy,.39),
                        (1.51,.33,.06,brass,.33),(1.68,.29,.3,teal,.29),
                        (1.93,.37,.23,'117a8c',.075),(2.08,.08,.16,brass,.018)]:
        disc((0,0,z),r,h,c,r2)
    for j in range(12):
        a=tau*j/12;x,y=sin(a),-cos(a)
        tube((.42*x,.42*y,.28),(.25*x,.25*y,1.4),.023,wood,.014,6)
        tube((.38*x,.38*y,1.47),(.38*x,.38*y,1.64),.011,brass,n=6)
        tube((.37*x,.37*y,1.83),(0,0,2.06),.012,brass,n=6)
        block((.291*x,.291*y,1.69),(.108,.012,.137),B,.009,(0,0,a))
        if j%3==0:
            block((.406*x,.406*y,.49),(.165,.055,.425),navy,.018,(0,0,a))
            block((.431*x,.431*y,.6),(.117,.018,.098),Y,.009,(0,0,a))
    for z in [.34,.74,1.12,1.35]:rim(.42-(z-.27)*.155,z,brass,.014)
    rim(.38,1.64,brass,.012)
    tube((0,0,1.68),(0,-.54,1.68),.112,navy)
    tube((0,-.41,1.68),(0,-.51,1.68),.135,brass)
    end('GustTower')
    # Curved, pitched sails with a copper leading edge and two coloured bands.
    for j in range(5):
        a=j*tau/5
        def at(r,w,d):
            return (r*cos(a)-w*sin(a),d,r*sin(a)+w*cos(a))
        tube(at(.07,0,0),at(1.17,0,0),.037,wood,.016,7)
        for k in range(12):
            r=.23+k*.075
            w=.105+.17*sin(pi*(k+.5)/14)
            c='f77432' if k in [1,9,10] else teal if k==11 else cream
            block(at(r+.037,w*.5,.022),(.076,.038,w),c,.008,(.27,-a,0))
            tube(at(r,w,-.016),at(r+.075,w,-.016),.009,brass,n=5)
        tube(at(.23,0,-.041),at(1.14,0,-.041),.015,brass,n=7)
    ball((0,-.027,0),(.192,.16,.192),brass)
    ball((0,-.145,0),(.113,.069,.113),teal)
    ball((0,-.196,0),(.063,.029,.063),B)
    end('SunSails')

def platform():
    # Floating observatory with a timber deck, faceted keel and radial braces.
    for z,r,h,c,r2 in [(-.69,.21,.59,teal,1.04),(-.43,1.05,.09,brass,1.14),
                        (-.27,1.14,.26,navy,1.68),(-.136,1.71,.072,brass,1.72),
                        (-.05,1.72,.117,teal,1.72),(.025,1.73,.043,brass,1.73)]:
        disc((0,0,z),r,h,c,r2,48)
    for i in range(-12,13):
        y=.13*i
        block((0,y,.055),(2*math.sqrt(1.68**2-y*y),.124,.037),rng.choice([wood,'be7444','b96931']),.012)
    for j in range(24):
        t=tau*j/24;x,y=cos(t),sin(t)
        tube((.21*x,.21*y,-.96),(1.075*x,1.075*y,-.39),.023,brass,n=6)
        tube((1.1*x,1.1*y,-.4),(1.73*x,1.73*y,-.113),.027,brass,n=6)
        ball((1.724*x,1.724*y,-.041),(.035,)*3,B,7,4)
        if y>-.4:
            tube((1.68*x,1.68*y,.06),(1.68*x,1.68*y,.34),.021,navy,n=7)
            ball((1.68*x,1.68*y,.36),(.041,)*3,brass,7,4)
            if j!=13:
                for z in [.18,.32]:
                    tube((1.68*x,1.68*y,z),(1.68*cos(t+tau/24),1.68*sin(t+tau/24),z),.012,brass,n=6)
    disc((0,0,-1.02),.19,.12,brass)
    ball((0,0,-1.1),(.138,.138,.158),B)
    end('WindDeck')
    for z,r,h,c,r2 in [(.043,.427,.084,navy,.409),(.108,.382,.06,brass,.332),
                       (.18,.287,.126,teal,.414),(.248,.417,.029,brass,.417)]:
        disc((0,0,z),r,h,c,r2)
    for i in range(10):
        a=tau*i/10
        ball((.33*sin(a),.33*cos(a),.298),(.101,.042,.155),
             'cf7627' if i%2 else '178f95',10,6,(-.43,0,-a))
    rim(.29,.263,B,.018)
    end('PetalNest')
    ball((0,0,0),(.268,.268,.361),cream,32,18)
    for i in range(22):
        a=i*2.4;z=.21*sin(i*2.03);r=.267*math.sqrt(1-(z/.361)**2)
        ball((r*cos(a),r*sin(a),z),(.027,.027,.041),teal,7,4)
    end('AetherEgg',True)

def ray():
    # Diamond-shaped pectoral discs, countershading, cephalic horns and trailing tail.
    idx=len(m.V)
    for j in range(41):
        y=(j-20)/20
        f=abs(y)
        centre=.04-.32*f**2
        radius=.49*(1-f)**.74+.009
        height=.151*(1-f)**2+.007
        for k in range(32):
            a=k*tau/32
            x=centre+radius*cos(a)
            z=.114*f**3+height*sin(a)
            col='ffc356' if k in [0,16] or j in [1,39] else '124175' if k<16 else 'ffe7bf'
            if k in [3,4,13,14] and j%5:col='38c9bb'
            if k in [6,9,11] and j%3==0:col=B
            v((x,y,z),col)
    # The rings run from nose towards the back along the upper surface.
    first=len(m.T)
    skin(idx,32,41)
    m.T[first:]=[tuple(reversed(face)) for face in m.T[first:]]
    for s in [-1,1]:
        ball((.326,.166*s,.066),(.082,.069,.066),brass,12,8)
        ball((.357,.184*s,.079),(.055,.057,.05),K,12,8)
        ball((.392,.212*s,.099),(.014,)*3,W,8,4)
        tube((.31,.184*s,.004),(.582,.117*s,.036),.075,teal,.036,12)
        tube((.582,.117*s,.036),(.645,.091*s,.079),.036,brass,.009,12)
    tube((-.28,0,0),(-1.13,0,-.045),.069,navy,.008,12)
    ball((-1.119,0,-.045),(.044,.017,.018),B)
    end('SunRay',True)

def nursery():
    windmill()
    platform()
    ray()
