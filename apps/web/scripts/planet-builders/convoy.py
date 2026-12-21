"""The winter road, an icebreaker beacon and cargo for the Frostline finale."""
from models import *
import models as m
from frost import snow, slate, roof, copper, ice, cedar
from harbour import brass, cream, wood

def convoy():
    # The lake drops away on either side of the suspended service road.
    for j in range(98):
        y=(j-46)*.39
        for i in range(119):
            x=(i-59)*.33
            inner=abs(x)<3.27 and -2.35<y<5.2
            r=max(0,abs(x)-6.1,y-4.6,-y-5.1)
            z=-.93 if inner else -.032
            if r:z+=min(2.8,r)*(.58+.21*sin(y*2+x)+.16*cos(x*3-y)+R(-.07,.09))
            v((x,y,z),snow)
            if i*j:
                k=j*119+i
                m.T.append((k-120,k-119,k,k-1))
    end('TarnShore',True)
    block((0,1.32,-.47),(7.6,8.4,.08),'257e95')
    end('MirrorTarn')
    # A slatted deck. The ends are flush with the two loading bays.
    for j in range(61):
        x=(j-30)*.17
        block((x,0,-.068),(.168,3.68,.136),wood if j%4 else cedar,.012)
    for side in [-1,1]:
        y=side*1.82
        block((0,y,-.118),(10.5,.162,.274),roof)
        block((0,y,.032),(10.5,.155,.052),snow)
        for x in [-2.75,2.75]:
            block((x,y,.53),(.177,.22,2.16),roof)
            for z in [.32,1.32,1.54]:
                block((x,y,z),(.25,.292,.083),brass)
            block((x,y,1.66),(.268,.27,.147),Y)
            block((x,y,1.76),(.32,.32,.077),snow)
            tube((x,y,1.48),(x*1.77,y,.086),.031,slate,n=7)
        for j in range(16):
            x=(j-8)*.34375
            z=lambda a:.52+.96*(a/2.75)**2
            tube((x,y,z(x)),(x+.34375,y,z(x+.34375)),.03,brass,n=7)
            if j%2==0:tube((x,y,.04),(x,y,z(x)),.017,roof,n=6)
    for j in range(4):
        y=(j-1.5)*1.08
        block((0,y,.013),(10.38,.064,.033),slate,.007)
        for x in [-4.2,-1.4,1.4,4.2]:
            block((x,y,.044),(.59,.089,.03),Y,.006)
    end('WinterRoad')
    for i in range(48):
        side=1 if i%2 else -1
        x=R(-3.24,3.24)
        y=side*R(2.33,2.56) if side<0 else R(4.89,5.16)
        r=R(.116,.26)
        ball((x,y,-.24),(r,.18,r),slate,8,5)
        ball((x,y,-.126),(r,.172,.094),snow,9,5)
    end('TarnRim')
    # Lighthouse with a copper gallery and six curved lens supports.
    for z,r,h,c,r2 in [(.18,1,.36,slate,.94),(.42,.86,.18,brass,.84),
                       (1.22,.77,1.46,roof,.51),(1.98,.64,.17,brass,.72),
                       (2.1,.88,.13,slate,.88),(2.2,.88,.08,snow,.88),
                       (3.32,.74,.11,brass,.76),(3.61,.82,.49,roof,.18),
                       (3.85,.31,.16,snow,.093),(4.06,.041,.38,brass,.034)]:
        disc((0,0,z),r,h,c,r2,24)
    for i in range(12):
        a=tau*i/12
        x,y=cos(a),sin(a)
        tube((x*.79,y*.79,.47),(x*.53,y*.53,1.94),.047,copper,n=8)
        if i%2==0:tube((x*.59,y*.59,2.21),(x*.59,y*.59,3.31),.045,brass,n=8)
        tube((x*.84,y*.84,2.2),(x*.84,y*.84,2.49),.015,slate,n=6)
        tube((x*.84,y*.84,2.49),(.84*cos(a+tau/12),.84*sin(a+tau/12),2.49),.022,brass,n=6)
        if i%2:
            w=a+pi/12
            for r,length,width,height,c in [(.665,.11,.225,.52,slate),(.704,.062,.155,.414,Y)]:
                block((cos(w)*r,sin(w)*r,1.24),(length,width,height),c,.018,(0,-.16,w))
    for j in range(7):
        a=pi*(1+j/6)
        tube((cos(a)*.88,sin(a)*.88,.31),(cos(a)*.88,sin(a)*.88,.71),.024,slate,n=7)
    for i in range(20):
        a=tau*i/20
        ball((.693*cos(a),.693*sin(a),2.018),(.029,.029,.03),cream,7,4)
    end('NorthBeacon')
    for j in range(-4,5):
        disc((0,0,j*.092),.422-.04*abs(j),.072,'64ffff',n=24)
    for s in [-1,1]:
        tube((s*.45,0,0),(s*.51,0,0),.219,cream,.245,20)
    end('Fresnel')
    for side in [-1,1]:
        tube((.495*side,0,0),(8.4*side,0,.05),.182,ice,1.13,32)
    end('Searchlight',True)
    # Each sled carries two ribbed battery cases and an insulated drawbar.
    block((0,0,.217),(1.18,.935,.139),roof)
    for side in [-1,1]:
        block((0,side*.418,.081),(1.26,.108,.159),slate)
        tube((.54,side*.396,.225),(.92,0,.32),.045,brass,n=7)
    end('HeatSled')
    block((0,0,.272),(.526,.783,.542),'e94919',.048)
    for x in [-.19,.19]:
        block((x,0,.286),(.047,.82,.566),slate)
    block((0,0,.556),(.217,.337,.071),brass)
    for side in [-1,1]:
        block((0,side*.4,.303),(.235,.047,.113),Y)
    end('HeatCell')
