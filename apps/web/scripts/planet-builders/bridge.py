"""Frostline's river gorge. Deck and bank surfaces meet at z=0."""
from models import *
import models as m
from frost import snow, slate, roof, copper, dark, ice
from harbour import brass, cream, wood

def gorge():
    for side in (-1,1):
        start=len(m.V)
        for j in range(81):
            y=side*(j-40)*.42
            edge=2.68+min(1,max(0,abs(y)-2.8))*(.49*sin(y*1.57+side)+.24*cos(2.9*y))
            for dx,z,col in [(-.46,-2.3,'204473'),(-.24,-1.49,'375774'),(-.28,-.7,'52758a'),
                             (0,-.169,slate),(-.048,-.034,'b8dbec'),(.06,0,snow),
                             (.31,0,snow),(2.36,0,snow),(3.13,0,snow),(4.1,.49,snow),
                             (6.5,.87,snow),(11,1.67,snow),(24,2,snow)]:
                rise=min(1,max(0,abs(y)-3)+max(0,dx-3.14))
                x=edge+dx
                v((side*x,y,z+rise*(.24*sin(x*3+y)+.28*cos(y*2+side)+R(-.13,.13))),col)
        for j in range(80):
            for k in range(12):
                a=start+j*13+k
                m.T.append((a,a+1,a+14,a+13))
    end('RiftBanks',True)
    for side in [-1,1]:
        for j in range(45):
            y=R(-8.6,9.8)
            x=side*R(2.34,2.91)
            h=R(.36,1.57)
            tube((x,y,-2.15),(x,y,-2.15+h),.417,slate,.263,7)
            ball((x,y,-2.15+h),(.29,.32,.113),snow,8,4)
        for j in range(65):
            y=R(-6.4,6.4)
            edge=2.68+min(1,max(0,abs(y)-2.8))*(.49*sin(y*1.57+side)+.24*cos(2.9*y))
            x=side*(edge-R(.057,.16))
            tube((x,y,-.07),(x,y,-R(.27,1.13)),R(.038,.096),ice,.004,6)
        for j in range(22):
            y=R(-6.6,6.3)
            if abs(y)<3.4:continue
            x=side*R(3.65,5.9)
            r=R(.23,.54)
            ball((x,y,-.11),(r*1.2,r,.92*r),slate,8,5)
            ball((x,y,.62*r-.11),(r,.86*r,.53*r),snow,9,5)
    for j in range(28):
        x=-3.9+j*.29
        h=R(3.09,3.36) if abs(x)<1.66 else R(3.35,5.4)
        tube((x,7.35,-2.23),(x,7.26,h),.74,slate,.52,7)
        ball((x,7.24,h),(.56,.53,.174),snow,9,5)
    end('RiftCliffs')
    for j in range(70):
        y=-18+j*.39
        for i in range(26):
            x=(i-12.5)*.34
            v((x,y,-1.39+.031*sin(2.8*y+3*x)),ice)
            if i*j:
                k=j*26+i
                m.T.append((k-27,k-26,k,k-1))
    end('GlacialRun',True)
    for j in range(25):
        t=j/24
        for i in range(30):
            x=(i-14.5)*.108
            v((x,5.6+1.36*t**3+.08*cos(x*19+t),-1.48+4.86*(1-(1-t)**2)),ice,R(.64,1))
            if i*j:
                k=j*30+i
                m.T.append((k-31,k-30,k,k-1))
    end('VeilFalls',True)
    # Radial plates of floating ice with a broken, translucent lip.
    radii=[R(.74,1.09) for _ in range(10)]
    for z,r,col in [(-.18,.92,slate),(.012,1,ice),(.062,.87,snow)]:
        for i,d in enumerate(radii):
            v((d*r*cos(i*tau/10),d*r*.62*sin(i*tau/10),z),col)
    skin(0,10,3)
    end('IceRaft')

def span(kind):
    for j in range(12):
        x=(j-5.5)*.15
        block((x,0,-.054),(.145,1.76,.108),['b36537','8a452b','b8764a'][j%3],.009)
        for s in [-1,1]:
            disc((x,s*.714,.004),.024,.011,brass,n=6)
    for side in [-1,1]:
        y=side*.822
        block((0,y,-.161),(1.795,.161,.192),roof)
        block((0,y,.035),(1.791,.081,.08),copper,.011)
        for i in range(4):
            x=-.864+i*.576
            block((x,y,.147),(.09,.103,.39),dark,.015)
            disc((x,y,.341),.075,.062,brass,n=8)
            ball((x,y,.393),(.051,.051,.062),B,8,4)
        for i in range(9):
            x=-.864+.192*i
            dip=lambda a:.265-.062*sin(pi*a/3)**2
            tube((x,y,dip(i)),(x+.192,y,dip(i+1)),.018,brass,n=6)
        if kind=='Truss':
            block((0,y,-.597),(1.77,.104,.099),copper)
            for j in range(6):
                x=-.9+j*.3
                tube((x,y,-.19 if j%2 else -.59),(x+.3,y,-.59 if j%2 else -.19),.062,brass,n=8)
        elif kind=='Arch':
            for j in range(14):
                a,b=j*pi/14,(j+1)*pi/14
                arch=lambda a:(.853*cos(a),y,-.92+.654*sin(a))
                tube(arch(a),arch(b),.121,copper,n=10)
                if j%2==0:tube(arch(a),(.853*cos(a),y,-.15),.049,brass,n=7)
        else:
            block((0,y,-.3),(1.79,.139,.116),wood)
    end('Span'+kind)

def bridge():
    gorge()
    for k in ['Plank','Arch','Truss']:span(k)
    for y in [-.818,.818]:
        disc((0,y,-1.041),.155,1.754,roof,n=10)
        for z in [-1.35,-.75,-.247]:
            disc((0,y,z),.196,.087,brass,n=10)
        tube((0,y,-1.259),(0,-y,-.239),.071,copper,n=8)
    block((0,0,-.213),(.21,1.97,.129),slate)
    end('BridgePier')
    for h,r,col in [(.13,.499,slate),(.297,.396,brass),(.487,.32,roof),(1.64,.235,brass),(1.81,.333,copper)]:
        disc((0,0,h),r,.161,col,n=10)
    disc((0,0,1.04),.267,1.22,roof,.166,10)
    for i in range(6):
        x,y=.278*cos(i*tau/6),.278*sin(i*tau/6)
        tube((x,y,1.86),(x,y,2.51),.03,brass,n=6)
        tube((x*.94,y*.94,.58),(x*.64,y*.64,1.54),.025,B,n=6)
    disc((0,0,2.18),.231,.59,Y,n=12)
    disc((0,0,2.64),.43,.39,copper,.043,8)
    disc((0,0,2.747),.293,.292,snow,.028,8)
    ball((0,0,2.92),(.086,)*3,brass)
    end('WatchLight')
    ball((0,0,0),(.136,.136,.181),Y)
    for s in [-1,1]:
        disc((0,0,.168*s),.159,.059,brass,n=10)
        for j in range(8):
            a=j*pi/8
            tube((s*.355*sin(a),.033,.355*cos(a)),(s*.355*sin(a+pi/8),.033,.355*cos(a+pi/8)),.021,B,n=6)
    end('GuideLantern')
