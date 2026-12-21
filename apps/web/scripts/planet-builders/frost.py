"""Frostline Basin. Metres, east/north/up. Pivot points match the browser rig."""
from models import *
import models as m
from harbour import navy, brass, cream, wood, teal
from biome import fb

snow='ecf8ff'
slate='35455e'
roof='0e4e59'
cedar='a54c27'
copper='db6326'
ice='a3e6fa'
dark='352237'

def basin():
    # Rounded snowbanks around the level work apron.
    y,x=np.mgrid[-27:27:101j,-27:27:101j]
    z=(fb(x*.26,y*.26,4)*2.2-.18)*np.clip((np.hypot(x*.78,y)-5.5)*.94,0,1)
    # Drift away from the viewing trench south of the spring. Keep the
    # valley floor flat at every hoof contact in the herd's walking lanes.
    z*=1.-.94*np.clip((-y-3.9)*.8,0,1)*np.clip((10.-abs(x))*.48,0,1)
    for j in range(101):
        for i in range(101):
            v((x[j,i],y[j,i],z[j,i]),snow)
            if i*j:
                k=j*101+i
                m.T.append((k-102,k-101,k,k-1))
    end('DriftField',True)
    # Fault lines share ridges up the height of each summit.
    for t in range(2):
        n=87
        for j in range(31):
            h=j/30
            for i in range(n):
                a=i*tau/n
                r=(1-h)**.78*(1+.14*sin(6*a+3*h)+.082*cos(13*a-4*h)+.05*sin(29*a+7*h)+R(-.04,.04))
                v((r*cos(a)+h*(.18-.39*t),r*sin(a)+.24*h,h+R(-.022,.022)*(1-h)),snow,R(.77,1))
        skin(0,n,31)
        end('IcePeak'+str(t),True)
    # Snow-laden fir clusters sharing a single draw call.
    for i in range(13):
        x,y=R(-2,2),R(-1,1)
        h=R(1.2,3.4)
        tube((x,y,-1.56),(x,y,h*.91),.073,wood,.022,7)
        # Broken skirts of drooping branches. Let each mantle follow the
        # same tips as its needles, with a shaded underside and a rolled lip.
        lean=R(-.056,.056)
        for j in range(7):
            r=h*(.218-.026*j)
            z=h*(.093+.127*j)
            phase=R(0,tau)
            tips=[(phase+s*tau/16,R(.88,1.14) if s%2 else R(.39,.66),
                   R(-.055,.002) if s%2 else R(.025,.069)) for s in range(16)]
            idx=len(m.V)
            for span,rise,droop,col in [(.06,.042,0,'082334'),(1.,0,1,'0a3639'),
                    (.88,.044,.96,'22625c'),(.91,.053,.93,'a7c7d4'),
                    (.78,.087,.85,snow),(.025,.234,0,snow)]:
                for a,tip,dy in tips:
                    reach=r*span*tip
                    v((x+reach*cos(a)+lean*z,y+reach*sin(a),z+h*(rise+dy*droop)),col,R(.81,1))
            skin(idx,16,6)
    # Broken outcrops and low drifts between the larger trees.
    for j in range(7):
        x,y=R(-1.95,1.95),R(-1.08,1.08)
        r=R(.23,.58)
        ball((x,y,-.16),(r*1.45,r,r*1.25),slate,8,5)
        ball((x,y,r*.81-.16),(r*1.24,.9*r,r*.56),snow,9,5)
    end('SnowPines')
    for j in range(28):
        a=tau*j/28
        # Two shallow shelves on the approach side for the returning pair.
        r=R(.12,.22)
        x,y=1.62*cos(a),1.07*sin(a)
        # Leave the two drinking notches clear of both snow and stone.
        if j in (0,1,2,24,25,26):continue
        low=cos(a)>.46
        height=r*.35 if low else r
        ball((x,y,.042),(r*1.37,r,height),slate,11,6)
        ball((x,y,.041+.74*height),(r*1.21,.92*r,.49*height),snow,11,6)
        if cos(a)<-.34 and j%3==0:
            for _ in range(10):
                p=(x-R(.16,.34),y+R(-.21,.21),-.06)
                tip=(p[0]+R(-.14,.14),p[1]+R(-.12,.12),R(.18,.51))
                tube(p,tip,.018,'c19955',.005,5)
                if R(0,1)<.35:ball(tip,(.026,.026,.082),'88401e',6,4)
    # Slope the two snow shelves all the way down to the walking plane.
    # The water sits above the flat construction apron, so a vertical edge
    # would otherwise show in the gaps between the stones at eye level.
    idx=len(m.V)
    for scale,z,col in [(1.088,-.018,'a3b7ce'),(1.023,.085,'e5f5ff'),
                        (1.001,.116,snow),(.977,.112,snow),(.961,.059,slate)]:
        for i in range(96):
            a=tau*i/96
            r=scale+.011*cos(13*a)+.008*sin(19*a)
            v((1.632*r*cos(a),1.061*r*sin(a),z+.005*sin(17*a)),col)
    skin(idx,96,5,False)
    end('PoolRim')
    disc((0,0,.064),1.632,.075,ice,n=64)
    end('MineralPool')
    # Faceted glacier columns at the edge of the forest.
    for j in range(22):
        x,y=R(-1.18,1.18),R(-.64,.64)
        h=R(.64,2.73)
        d=R(.14,.42)
        a=R(-.55,.55)
        tube((x,y,-.34),(x+a,y,h),d,'408fbd',d*.64,6)
        tube((x+a,y,h),(x+a+.1,y,h+d),d*.64,'b8faff',.006,6)
    end('BlueSeracs')

def outpost():
    # Timber lodge with steep eaves, framed glass, copper ridge and porch.
    block((0,0,.19),(2.75,2.39,.38),slate,.08)
    for j in range(10):
        block((0,0,.434+j*.126),(2.47,1.89,.119),cedar if j%2 else wood,.014)
    for j in range(10):
        block((0,0,1.69+.135*j),(2.37-.226*j,1.885,.13),wood,.009)
    for s in [-1,1]:
        for y in [-.956,.954]:
            block((s*1.19,y,1.03),(.138,.126,1.42),dark)
            block((s*.747,y,1.04),(.62,.075,.826),'1b7caa')
            for off in [-.32,0,.32]:
                block((s*.747+off,y*1.051,1.04),(.044,.05,.86),cream,.004)
            for z in [.624,1.09,1.467]:
                block((s*.747,y*1.06,z),(.71,.06,.051),cream,.005)
        for off in [-.44,.44]:
            block((s*1.24,off,1.035),(.067,.67,.80),'1b7caa')
            for z in [.62,1.084,1.45]:
                block((s*1.28,off,z),(.061,.72,.044),cream)
            block((s*1.28,off,1.035),(.05,.04,.81),cream)
        angle=s*.857
        block((s*.744,0,2.161),(2.337,2.325,.177),roof,.025,(0,angle,0))
        block((s*.813,0,2.255),(2.34,2.37,.132),snow,.047,(0,angle,0))
        for y in [-1.192,1.192]:
            block((s*.742,y,2.17),(2.351,.074,.156),copper,.02,(0,angle,0))
        for j in range(12):
            y=-1.1+j*.2
            tube((s*1.526,y,1.39),(s*1.533,y,R(.96,1.34)),.044,ice,.005,7)
            ball((s*1.53,y,1.44),(.115,.154,R(.068,.127)),snow,9,5)
        for j in range(10):
            disc((s*1.095,-.973,.434+j*.126),.061,.107,wood,n=8)
        for y in [-1.11,1.11]:
            tube((s*.953,y,1.588),(0,y,2.716),.056,cedar,n=8)
            block((0,y,1.59),(2.21,.109,.083),dark)
        block((s*.747,-1.052,.617),(.783,.205,.056),cedar)
        block((s*.747,-1.115,.656),(.734,.077,.043),snow)
        for z in range(3):
            for k in range(4-z):
                x=s*(.702+(k+.5*z)*.135)
                tube((x,-1.045,.426+.113*z),(x,-1.226,.426+.113*z),.07,wood,n=9)
                tube((x,-1.226,.426+.113*z),(x,-1.24,.426+.113*z),.057,'edaa60',n=9)
    tube((0,-1.25,3.078),(0,1.25,3.078),.104,brass)
    block((.77,.383,2.583),(.38,.37,1.48),slate)
    block((.77,.383,3.32),(.462,.442,.131),copper)
    block((.77,.383,3.409),(.463,.451,.067),snow)
    for j in range(8):
        block((.77,.383,2.329+.12*j),(.396,.385,.035),'69717d',.009)
    disc((.77,.383,3.49),.14,.149,navy,n=12)
    disc((.77,.383,3.56),.158,.055,brass,n=12)
    block((0,-1.003,.963),(.593,.108,1.23),roof)
    block((0,-1.068,1.223),(.34,.039,.402),'1b7caa')
    ball((.18,-1.105,.866),(.056,)*3,brass)
    tube((0,-.97,2.11),(0,-1.04,2.11),.328,brass,n=24)
    tube((0,-1.045,2.11),(0,-1.066,2.11),.265,'1b7caa',n=24)
    for j in range(3):
        block((0,-1.35-j*.215,.281-.098*j),(1.08,.421,.155),wood,.02)
    for x in [-1.23,1.23]:
        block((x,-1.29,.664),(.112,.124,.817),dark)
        ball((x,-1.29,1.125),(.095,.095,.15),B)
        tube((x,-1.29,1.245),(x,-1.29,1.35),.145,copper,.01)
    end('FrostLodge')
    for i in range(3):
        x=(i-1)*.61
        h=1.72-.44*abs(i-1)
        disc((x,0,h*.5),.302,h,roof)
        for z in [.14,h-.18,h]:
            disc((x,0,z),.331,.11,copper)
        for j in range(4):
            rim(.302,.41+j*.201,brass,.025,14,x)
        tube((x,0,h),(x,0,h+.245),.24,slate,.169)
        for s in [-1,1]:
            tube((x+s*.16,-.267,.23),(x+s*.16,-.267,h-.175),.04,copper,n=8)
        tube((x,-.307,.33),(x,-.307,h-.391),.051,B,n=8)
        tube((x,-.313,h-.222),(x,-.385,h-.222),.165,brass,n=16)
        tube((x,-.385,h-.222),(x,-.415,h-.222),.129,'f7d48d',n=16)
        for a in range(7):
            disc((x+.101*cos(a*pi/6),-.422,h-.222+.101*sin(a*pi/6)),.009,.019,navy,n=5)
        tube((x,-.432,h-.222),(x+.078*cos(i+1),-.432,h-.222+.087*sin(i+1)),.015,dark,n=6)
        disc((x,0,h+.25),.19,.042,brass,n=16)
        disc((x,0,h+.275),.149,.018,K,n=16)
    disc((0,0,.1),1.09,.2,slate)
    rim(1.017,.203,copper,.063)
    end('HeatPump')
    disc((0,0,.051),.359,.114,navy,n=8)
    disc((0,0,.119),.314,.06,'7195a9',n=8)
    rim(.282,.146,cream,.02,8)
    end('ColdSocket')
    disc((0,0,.168),.383,.096,copper,n=12)
    for j in range(3):
        rim(.34,.231+j*.073,brass,.039,16)
    disc((0,0,.366),.27,.074,teal)
    block((0,0,.421),(.276,.276,.053),B,.02,(0,0,.785))
    end('ThermalCoil')
    disc((0,0,.221),.224,.251,copper,n=12)
    disc((0,0,.365),.198,.031,navy,n=12)
    disc((0,0,.393),.148,.042,B,n=12)
    end('LoopJoint')
    tube((-.71,0,0),(.71,0,0),.123,copper,n=16)
    for x in [-.429,0,.429]:
        tube((x-.04,0,0),(x+.04,0,0),.15,brass,n=16)
    tube((-.54,0,.121),(.54,0,.121),.018,B)
    end('HotPipe')

def stags():
    # Body origin at the hoof plane. Moving parts pivot at the shoulder and poll.
    russet='b85525'
    coat='954026'
    # Continuous flank with a tucked belly, round haunches and dark dorsal fur.
    profile=[(-.663,.86,.041,.062),(-.61,.861,.148,.192),(-.48,.843,.209,.274),
             (-.33,.846,.214,.267),(-.17,.84,.195,.242),(.038,.815,.21,.287),
             (.214,.818,.218,.313),(.343,.832,.194,.289),(.445,.862,.144,.211),
             (.498,.896,.052,.115)]
    for x,z,w,h in profile:
        for i in range(28):
            a=i*tau/28
            c=cream if sin(a)<-.79 else coat if sin(a)<-.31 or sin(a)>.92 else 'ca6732'
            v((x,w*cos(a),z+h*sin(a)),c)
    skin(0,28,len(profile))
    end('StarHart',True)
    ball((.107,0,.192),(.179,.154,.357),coat,18,11,(0,.477,0))
    ball((.21,0,.17),(.107,.125,.291),cream,16,9,(0,.467,0))
    ball((.045,0,.24),(.114,.109,.285),russet,14,8,(0,.48,0))
    end('HartNeck',True)
    ball((-.075,0,.021),(.166,.077,.075),coat,12,7,(0,.25,0))
    ball((-.096,0,-.013),(.143,.069,.057),cream,12,7,(0,.25,0))
    end('HartTail',True)
    ball((.058,0,.053),(.212,.148,.191),russet,18,11)
    ball((.193,0,.006),(.204,.118,.122),russet,16,10,(0,.33,0))
    ball((.207,0,-.079),(.18,.105,.06),cream,16,8,(0,.13,0))
    ball((.357,0,-.051),(.065,.091,.054),K)
    for s in [-1,1]:
        ball((.388,s*.064,-.05),(.024,.019,.016),dark,8,5)
        ball((.135,s*.131,.145),(.071,.018,.017),'f9ca8c',10,6,(0,.22,0))
        ball((.074,s*.132,.036),(.088,.021,.029),'ffdcaa',10,6,(0,-.26,0))
    end('HartHead',True)
    for s in [-1,1]:
        ball((.133,s*.133,0),(.056,.027,.044),dark,12,8)
        ball((.146,s*.149,0),(.039,.016,.039),'da7024',12,7)
        ball((.151,s*.153,.004),(.032,.018,.032),K,10,7)
        ball((.162,s*.17,.018),(.011,)*3,L,7,4)
    end('HartEyes',True)
    # One upright ear, posed separately on either side at runtime.
    for z,w in [(-.025,.031),(.087,.083),(.162,.074),(.221,.046),(.268,.003)]:
        for i in range(14):
            a=tau*i/14
            v((w*cos(a)*(.11 if cos(a)>.19 else .64)-.17*z,w*sin(a),z),
              'ffa574' if cos(a)>.5 and .02<z<.22 else coat if z<.222 else dark)
    skin(0,14,5)
    end('HartEar',True)
    for s in [-1,1]:
        pts=[(0,s*.084,.174),(-.075,s*.169,.359),(-.151,s*.239,.536),(-.127,s*.314,.676),(-.04,s*.354,.872)]
        for i in range(4):
            p=pts[i]
            tube(p,pts[i+1],.039-.007*i,brass if i<3 else B,.032-.007*i,8)
            if i:
                tube(p,(p[0]+.135,p[1],p[2]+.19),.026,cream,.004,7)
    end('SkyAntlers',True)
    for leg in range(2):
        bend=.1 if leg==0 else -.13
        ball((0,0,-.068),(.115 if not leg else .14,.088,.219),coat,14,9)
        tube((0,0,-.108),(bend,0,-.411),.088,russet,.049)
        ball((bend,0,-.400),(.056,.053,.066),coat,9,6)
        end('HartThigh'+str(leg),True)
        tube((0,0,0),(-bend,0,-.346),.049,cream,.03)
        ball((-.88*bend,0,-.299),(.044,.04,.046),coat,9,6)
        ball((-bend+.014,0,-.356),(.067,.046,.046),K,10,6)
        end('HartHoof'+str(leg),True)

def frost():
    basin()
    outpost()
    stags()
