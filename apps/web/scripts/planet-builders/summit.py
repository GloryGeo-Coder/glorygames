"""Ember Isles cable railway. Moving parts export in local pivot space."""
from models import *

def summit():
    teal,coal,steel,brass,red='0d8688','162738','bbd5dc','ffd078','fa5223'
    # Each stop is a whole number of rack pitches above the platform.
    for side in [-1,1]:
        x=1.42*side
        block((x,0,.17),(1.13,1.83,.34),coal,.13)
        block((x,0,.39),(.97,1.63,.13),brass)
        for y in [-.44,.44]:
            block((x,y,5.56),(.19,.19,10.46),teal)
            block((x-side*.102,y,5.56),(.052,.11,10.46),steel)
        for j in range(11):
            z=.46+j*.91
            block((x,0,z),(.31,1.15,.14),coal)
            for y in [-.58,.58]:
                block((x,y,z),(.22,.048,.09),brass)
            tube((x,-.44,z),(x,.44,z+.91),.057,brass,n=8)
            tube((x,.44,z),(x,-.44,z+.91),.057,teal,n=8)
        for j in range(23):
            block((x,-.554,.24+.385*j),(.13,.062,.045),W)
    # Common overhead gantry and the rear guide for the counterweight.
    for x in [-.71,.71]:
        tube((x,1.28,.18),(x,1.28,10.76),.061,steel)
    for z,w,d,h,c in [(10.66,4,1.89,.32,teal),(10.88,4.13,1.96,.14,brass),(11,3.82,1.73,.13,coal)]:
        block((0,0,z),(w,d,h),c,.09)
    for side in [-1,1]:
        for j in range(5):
            block((side*(1.1+j*.18),-.96,10.68),(.092,.04,.25),Y,.008,(0,.52,0))
        block((side*.65,.91,10.66),(.34,1.23,.26),coal)
        block((side*.65,0,11.21),(.35,.39,.37),coal)
        # Dock platforms are outside the lift clearance.
        for j in range(3):
            z=.24+.385*[5,12,22][j]
            if side!=(-1 if j==1 else 1):continue
            cx=2.42*side
            block((cx,0,z-.078),(1.84,1.66,.155),teal,.04)
            block((cx,0,z+.018),(1.86,1.69,.05),brass)
            tube((side*1.42,0,z-.85),(side*3.08,0,z-.15),.085,steel)
            tube((cx+side*.86,-.75,z),(cx+side*.86,-.75,z+.7),.042,brass)
            for n in range(j+1):
                block((cx+side*(n-.5*j)*.24,-.859,z-.074),(.14,.065,.11),W)
    end('SummitTower')
    # Suspension carriage. The load moves sideways over the platform on docking.
    for z,w,d,h,c in [(.09,2.51,1.65,.18,coal),(.21,2.46,1.6,.072,Y),(1.43,2.51,1.67,.17,teal),(1.55,2.32,1.58,.08,brass)]:
        block((0,0,z),(w,d,h),c,.065)
    for s in [-1,1]:
        for y in [-.66,.66]:
            tube((s*1.12,y,.22),(s*1.12,y,1.44),.046,steel)
            for hi in [.31,1.3]:disc((s*1.12,y,hi),.094,.17,red,n=12)
        for j in range(5):
            block((s*(.33+j*.18),-.83,.094),(.09,.02,.113),Y,.005,(0,.52,0))
        block((s*.65,0,1.635),(.28,.31,.12),coal)
        tube((s*.64,0,1.65),(s*.88,0,1.55),.035,brass)
    end('SummitCar')
    block((0,0,0),(1.49,.46,1.05),coal,.09)
    for i in range(5):
        block((0,0,(i-2)*.18),(1.54,.50,.145),steel if i%2 else teal)
    end('Ballast')
    tube((0,0,0),(0,0,1),.026,coal,n=8)
    end('HoistCable')
    # A three-crate relay. Distinct water, botanical and solar payloads.
    for i,name in enumerate(['CisternCrate','SeedCrate','BeaconCrate']):
        for z,c in [(.09,coal),(.85,brass)]:block((0,0,z),(1.27,.95,.15),c,.06)
        c=['3ccefa','76d679','ff762b'][i]
        block((0,0,.47),(1.19,.88,.7),c,.058)
        for side in [-1,1]:
            block((side*.50,0,.47),(.099,.955,.74),steel)
        for j in range(3):
            block((0,.22*(j-1),.937),(.94,.082,.034),coal)
        tube((0,-.45,.48),(0,-.5,.48),.306,coal,n=20)
        if i==0:
            ball((0,-.52,.44),(.15,.039,.144),B)
            disc((0,-.52,.57),.14,.23,B,.008,12)
        elif i==1:
            for side in [-1,1]:
                ball((side*.088,-.516,.487),(.066,.04,.164),'aaf976',12,6,(0,side*.56,0))
        else:
            tube((0,-.52,.48),(0,-.56,.48),.114,Y)
            for j in range(8):
                a=j*pi/4
                tube((.16*sin(a),-.53,.48+.16*cos(a)),(.23*sin(a),-.53,.48+.23*cos(a)),.022,brass)
        end(name)
    for i in range(3):
        disc((0,0,i*.125),.78-i*.14,.119,[coal,brass,teal][i])
    for side in [-1,1]:
        tube((side*.43,0,.29),(side*.64,0,.91),.07,brass)
        tube((side*.64,0,.91),(side*.4,0,1.23),.07,steel)
    end('SummitCrown')
    ball((0,0,.83),(.36,.36,.52),B,12,5)
    for i in range(14):
        a=tau*i/14
        tube((.76*cos(a),.76*sin(a),.88),(1.24*cos(a),1.24*sin(a),.97),.036,Y,.008,8)
    end('SummitStar')
    block((0,0,0),(.24,.18,.124),Y)
    end('LandingLight')
    for i in range(3):
        block(((i-1)*.22,0,0),(.127,.123,.218),O,.009,(0,.46,0))
    end('VentSign')
