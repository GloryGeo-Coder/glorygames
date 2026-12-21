"""Snowbreak Ridge. Centred on the three cuttings at the foot of the glacier."""
from models import *
import models as m
from frost import snow, slate, roof, copper, ice, cedar
from harbour import brass, cream, wood

def ridge():
    for j in range(81):
        y=(j-35)*.36
        for i in range(97):
            x=(i-48)*.29
            t=min(1,max(0,(y-2.38)/6))
            shoulder=max(0,abs(x)-5.7)
            h=4.1*t*t*(3-2*t)+t*(.33*cos(x*2.24)+.17*sin(x*4+y)+R(-.12,.12))
            h+=min(2,shoulder)*(.34+.12*sin(y*2+x))+.26*max(0,-y-5.3)
            v((x,y,h-.012),snow)
            if i*j:
                k=j*97+i
                m.T.append((k-98,k-97,k,k-1))
    end('SnowPass',True)
    for x0 in [-4.2,-1.4,1.4,4.2]:
        for i in range(11):
            x=x0+R(-.32,.32)
            y=2.91+i*.44
            h=.48+i*.52+R(-.19,.65)
            tube((x,y,0),(x,y,h),.66,slate,.33,7)
            ball((x,y,h),(.428,.42,.18),snow,10,5)
            for k in range(2):
                tube((x+k*.23-.1,y-.31,h),(x+k*.23-.1,y-.37,h-R(.24,.78)),.071,ice,.007,7)
    end('SnowSpurs')
    # Wind baffle, raised slats let some powder through.
    for x in [-1,0,1]:
        block((x,0,.69),(.102,.137,1.46),wood)
        tube((x,0,.93),(x,-.51,.02),.045,brass,n=7)
        ball((x,0,1.45),(.12,.12,.065),snow)
    for i in range(5):
        block((0,0,.24+i*.231),(2.18,.08,.16),copper if i%2 else cedar)
        block((0,0,.324+i*.231),(2.19,.125,.036),snow)
    end('Baffle')
    for i in range(26):
        x=R(-.87,.87)
        ball((x,R(-.36,.36),.22+R(0,.38)*(1-.41*abs(x))),(.36,.33,R(.29,.44)),snow,9,6)
    end('SnowDrift',True)
    # Backlit staffs have one horizontal tick per unit of packed snow.
    disc((0,0,1.15),.054,2.33,roof,n=9)
    for i in range(1,5):
        block((0,0,.43*i),(.28,.145,.079),cream)
    for z in [1.94,2.21]:disc((0,0,z),.14,.08,brass,n=10)
    disc((0,0,2.075),.103,.22,Y,n=10)
    end('SnowStaff')
    # Glacier crawler with independent cutter, beacon and track shoes.
    red='e84417'
    for s in [-1,1]:
        block((s*.518,0,.238),(.35,1.16,.42),K,.126)
        for y in [-.37,0,.37]:
            tube((s*.68,y,.218),(s*.71,y,.218),.162,slate,n=14)
            tube((s*.71,y,.218),(s*.72,y,.218),.084,brass,n=10)
        for y in [-.557,.557]:
            for z in [.1,.22,.34]:block((s*.518,y,z),(.365,.065,.052),G)
        block((s*.533,0,.476),(.401,1.28,.097),red)
    block((0,0,.52),(.94,1.21,.41),red,.093)
    block((0,.108,.92),(.942,.873,.548),'123955',.11)
    for x in [-.436,0,.436]:
        for y in [-.288,.51]:block((x,y,.921),(.056,.068,.56),red)
    block((0,.1,1.207),(1.035,.954,.11),red,.076)
    block((0,.1,1.269),(.99,.915,.043),snow)
    for x in [-.31,.31]:
        block((x,.612,.59),(.215,.072,.128),L)
        block((x,-.606,.598),(.176,.053,.1),'ff6421')
        block((x,.585,1.177),(.178,.068,.093),L)
        tube((x,.443,.34),(x,.874,.19),.058,slate)
    for j in range(5):block((0,-.612,.42+j*.053),(.33,.04,.029),K)
    disc((.34,-.38,.96),.048,.693,slate,n=9)
    end('Snowcat')
    for j in range(5):
        block((0,.012*(j-2)**2,.07+j*.115),(1.65,.101,.135),brass if j==0 else Y)
    for x in [-.805,.805]:
        block((x,.087,.31),(.084,.248,.586),copper)
    end('Blade')
    disc((0,0,.03),.127,.064,K,n=12)
    disc((0,0,.129),.091,.143,Y,.079,12)
    block((0,0,.136),(.222,.062,.084),L)
    end('RoofFlare')
