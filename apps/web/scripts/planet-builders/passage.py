"""Living Shores • turtle nursery. Meshes share the reef's metre scale."""
from models import *
import models as m


def passage():
    # A domed carapace, with a pale rim and raised, individually coloured scutes.
    def shell(a, r, offset=0):
        return (-.09+.72*r*cos(a), .553*r*sin(a)*(1+.14*cos(a)),
                .036+.342*(1-r*r)**.72+offset)
    ball((-.09,0,.009),(.727,.557,.162),'ffe9a2',32,12)
    idx=len(m.V)
    for i in range(13):
        r=.999-.082*i
        for j in range(48):
            v(shell(j*tau/48,r),'f5b960' if i==0 else '233737')
    skin(idx,48,13)
    for band,(lo,hi,num) in enumerate([(.001,.32,4),(.32,.71,9),(.71,.986,16)]):
        for j in range(num):
            a=tau*(j+.5)/num+.14*band
            idx=len(m.V)
            tint=rng.choice(['288673','2b9580','3a8161','207974','288575'])
            for scale,dz,col in [(.978,.006,'ffcc73'),(.84,.025,tint),(.57,.037,tint),(.18,.051,'72ba74')]:
                for u,w in [(1,0),(.64,1),(0,1),(-.64,1),(-1,0),(-.64,-1),(0,-1),(.64,-1)]:
                    v(shell(a+pi*scale*u/num,(lo+hi+(hi-lo)*scale*w)*.5,dz),col)
            skin(idx,8,4,False)
            m.T.append(tuple(range(idx+24,idx+32)))
    end('Shell',True)

    # Local neck joint. The throat, irises and catchlights follow the head.
    ball((.02,0,.021),(.27,.156,.14),'42a994',20,10)
    ball((.291,0,.061),(.301,.261,.249),'59c58d',28,16)
    ball((.345,0,-.017),(.259,.238,.171),'f3e6ab',22,11)
    for side in (-1,1):
        for r,d,col in [(.107,.21,'134348'),(.09,.231,'f4bd51'),(.076,.248,K),(.027,.294,L)]:
            ball((.403+(.027 if col==L else 0),d*side,.099+(.028 if col==L else 0)),(r,r*.57,r),col,16,9)
        for j in range(6):
            a=j*.6
            ball((.218+.08*cos(a),.227*side,.126+.061*sin(a)),(.022,.012,.018),'18827e',8,4)
        for j in range(5):
            def lip(k):
                return (.606-.011*k*k,side*.046*k,-.038+.003*k*k)
            tube(lip(j),lip(j+1),.009,'214946',.007,6)
    for i in range(11):
        a=i*2.4;r=.23*math.sqrt(i/11)
        ball((.29+r*cos(a),.91*r*sin(a),.059+.246*math.sqrt(1-(r/.294)**2)),
             (.042,.036,.018),'238c72',9,5)
    end('TurtleHead',True)

    # Broad swept foreflippers and little steering paddles pivot at the shoulder.
    for side,name in [(-1,'PortFlipper'),(1,'StarFlipper')]:
        idx=len(m.V)
        for k in range(19):
            f=k/18
            x=.026-.52*f*f;y=side*f*.828
            z=-.046-.129*f+.111*f*f
            width=.019+.18*sin(pi*(.09+.91*f))**.62
            for j in range(16):
                a=side*tau*j/16
                v((x+width*cos(a),y,z-.42*width*sin(a)),
                  'fbda86' if j in (0,8) else '46b492' if -sin(a)>0 else 'b5e0a1')
        skin(idx,16,19)
        for k in range(2,17,2):
            f=k/18
            ball((.02-.52*f*f,side*f*.828,.022-.129*f+.111*f*f),
                 (.057,.039,.016),'247966',9,5)
        end(name,True)
    for side in (-1,1):
        ball((-.666,.355*side,-.058),(.246,.114,.047),'50ab86',16,7,(0,.07,-side*.68))
    tube((-.51,0,-.052),(-.912,0,-.106),.085,'339474',.012,10)
    end('Rudders',True)

    # Living arches built up from two intertwined stems and translucent-coloured fronds.
    for side in (-1,1):
        def vine(i,k):
            a=i*pi/36
            return (side*(.86*cos(a)+.046*cos(i*1.13+k)),.082*sin(i*1.13+k),2.04*sin(a))
        for i in range(18):
            for k,col in [(0,'137d67'),(pi,'74c543')]:
                tube(vine(i,k),vine(i+1,k),.067,col,.059,8)
            if i%2==0:
                x,y,z=vine(i,0)
                ball((x+side*.106,y,z+.19),(.092,.076,.327),rng.choice(['68e678','2dc49e','b6e852']),
                     10,5,(0,side*(.41+i*.041),i*.61))
            if i in (5,11,15):
                x,y,z=vine(i,0)
                tube((x,y,z),(x,y,z-.203),.016,'b8964d',n=6)
                ball((x,y,z-.23),(.076,.076,.117),'ffb928',12,6)
                ball((x,y,z-.281),(.069,.069,.069),'fffaae',12,6)
    end('KelpArch',True)
    # Three vanes on a small tidal pump.
    disc((0,0,.105),.695,.25,'295168',.61,30)
    rim(.597,.236,'71f7df',.036,26)
    for j in range(3):
        a=tau*j/3
        ball((.295*cos(a),.295*sin(a),.242),(.257,.089,.05),'ffa633',12,5,(0,.12,a+.35))
    ball((0,0,.244),(.144,.144,.108),'e4fff6')
    end('FlowPump',True)
    for i in range(31):
        a=i*2.4
        h=R(.24,.83)
        ball((.69*cos(a),.519*sin(a),h*.44),(.078,.095,h*.55),
             rng.choice(['f4884e','fc5073','ffc556','ffac90']),11,6,(0,.28,a))
        ball((.69*cos(a),.519*sin(a),h),(.068,)*3,'ffed96',9,5)
    end('Anemone',True)
