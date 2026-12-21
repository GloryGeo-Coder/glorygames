"""Skyrail Crossing. Cable runs east along X. Cabin origin is the cable grip."""
from models import *
from harbour import brass, navy, teal, cream, wood

red='cc3027'
dark='522427'
glass='125267'
copper='bf6136'

def car():
    # Travelling carriage, forged fork and sprung hanger.
    block((0,0,.025),(.61,.155,.085),navy)
    for x in [-.224,.224]:
        tube((x,-.12,.041),(x,.11,.041),.086,K,n=20)
        tube((x,-.133,.041),(x,-.119,.041),.056,brass,n=18)
        tube((x,0,.023),(0,0,-.198),.027,brass)
    tube((0,0,-.149),(0,0,-.363),.042,navy)
    for s in [-1,1]:
        tube((0,0,-.236),(.34*s,0,-.36),.022,copper)
    for z,w,d,h,c in [(-.375,1.25,.777,.085,red),(-.418,1.24,.768,.033,brass),
                      (-.676,1.146,.691,.5,glass),(-.94,1.187,.715,.248,red),
                      (-.85,1.2,.727,.044,cream),(-1.069,1.15,.712,.056,brass),
                      (-1.127,1.067,.667,.084,navy)]:
        block((0,0,z),(w,d,h),c,.082)
    for s in [-1,1]:
        for x in [-.52,-.205,.205,.52]:
            block((x,.346*s,-.634),(.043,.042,.44),red,.009)
        for x in [-.356,0,.356]:
            block((x,.356*s,-.527),(.24,.014,.036),'5db4c2',.006)
            block((x,.355*s,-.747),(.241,.014,.037),'14344b',.004)
        for x in [-.21,.21]:
            block((x,.356*s,-.939),(.018,.021,.23),dark,.004)
            block((.558*s,x,-.634),(.04,.042,.434),red)
            tube((.566*s,x,-.954),(.61*s,x,-.954),.047,brass)
            ball((.612*s,x,-.954),(.018,.036,.036),B)
        for x in [-.47,-.34,.34,.47]:
            ball((x,s*.36,-.99),(.018,.011,.018),brass,7,5)
        tube((0,.35*s,-.958),(0,.372*s,-.958),.085,brass,n=16)
        block((0,.377*s,-.958),(.079,.013,.079),teal,.006,(0,.785,0))
    end('SkyCab')
    block((0,0,0),(.773,.177,.131),wood,.021)
    for x in [-.32,.32]:
        block((x,0,0),(.049,.19,.155),brass,.008)
    for j in range(5):
        x=(j-2)*.145
        h=.13+.044*cos(j*2.)
        tube((x,0,.05),(x,0,h),.011,'356424',n=6)
        for s in [-1,1]:
            ball((x+.038*s,0,h),(.061,.032,.022),'8fc438',9,4,(0,-s*.53,0))
    end('SeedTray')

def supports():
    disc((0,0,.124),.313,.242,'726562',.25)
    disc((0,0,.26),.272,.057,brass)
    # Telescoping lattice. Bottom stays seated while the crosshead rises.
    for s in [-1,1]:
        for t in [-1,1]:
            tube((s*.155,t*.128,.19),(s*.082,t*.085,1),.029,teal,.026,8)
        for j in range(4):
            a=.25+.18*j
            w=.146-.015*j
            tube((-w,.105*s,a),(w-.014,.105*s,a+.18),.013,brass,n=6)
            tube((w,.105*s,a),(-w+.014,.105*s,a+.18),.014,copper,n=6)
    end('RailTrestle')
    block((0,0,-.099),(.43,.34,.186),teal)
    block((0,0,-.183),(.48,.384,.072),brass)
    block((0,-.304,0),(.17,.846,.111),navy)
    tube((0,-.071,-.52),(0,-.583,-.024),.043,brass)
    tube((0,-.54,0),(0,-.75,0),.104,teal)
    tube((0,-.754,0),(0,-.78,0),.076,brass)
    disc((0,0,.08),.113,.156,copper)
    ball((0,0,.19),(.102,.102,.128),B)
    end('RailGrip')

def terminus():
    # Entry hall with copper roof, inset windows and a cliffside platform.
    block((0,-.22,.077),(1.88,1.896,.154),navy,.17)
    block((0,-.22,.166),(1.9,1.92,.054),brass,.13)
    for j in range(16):
        block((0,.636-.114*j,.204),(1.77,.109,.033),wood if j%3 else 'c87844',.007)
    block((0,.21,.791),(1.433,.9,1.172),cream,.064)
    for x in [-.68,-.246,.246,.68]:
        block((x,-.262,.78),(.082,.112,1.16),copper,.013)
        block((x,-.26,.337),(.129,.15,.237),teal)
    for x in [-.47,0,.47]:
        block((x,-.257,.899),(.319,.055,.633),glass)
        for z in [.852,1.053]:
            block((x,-.292,z),(.32,.023,.018),brass)
        block((x,-.292,.89),(.024,.027,.624),brass)
        for s in [-1,1]:
            block((.717*s,.21,.868),(.042,.579,.494),glass)
    for s in [-1,1]:
        block((0,.21+s*.304,1.52),(1.798,.731,.094),teal,.025,(-s*.522,0,0))
        for i in range(-6,7):
            tube((.14*i,.21,1.746),(.14*i,.211+s*.622,1.394),.014,brass,n=6)
        for y in [-1.061,-.28,.51]:
            tube((.863*s,y,.207),(.863*s,y,.56),.025,navy)
            ball((.863*s,y,.58),(.053,)*3,B,8,5)
        tube((.863*s,-1.066,.496),(.863*s,.515,.496),.017,brass)
    block((0,.213,1.741),(1.88,.086,.073),brass)
    tube((0,-.436,1.45),(0,-.064,1.45),.232,navy,n=32)
    tube((0,-.454,1.45),(0,-.439,1.45),.218,brass,n=32)
    tube((0,-.466,1.45),(0,-.454,1.45),.184,cream,n=32)
    for i in range(12):
        a=tau*i/12
        ball((.15*sin(a),-.474,1.45+.15*cos(a)),(.014,.009,.014),navy,6,4)
    tube((0,-.48,1.45),(-.071,-.48,1.51),.015,navy)
    tube((0,-.48,1.45),(.105,-.48,1.515),.013,navy)
    for x in [-.64,.64]:
        tube((x,-.187,1.25),(x,-.755,1.73),.027,brass)
    block((0,-.743,1.711),(1.493,.135,.121),teal)
    end('SkyStation')

def flowers():
    for j in range(20):
        x=(-1 if j%2 else 1)*R(.729,.892);y=R(-.95,.32)
        h=R(.61,1.164)
        if j>=12:
            x=(j-15.5)*.235;y=-1.156
            h=R(.39,.547)
        tube((x,y,.197),(x,y,h),.012,'106947',n=6)
        for s in [-1,1]:
            ball((x+.068*s,y,h*.66),(.115,.037,.029),'70af46',8,4,(0,-.56*s,0))
        for i in range(7):
            t=i*tau/7
            ball((x+.087*sin(t),y,h+.087*cos(t)),(.042,.026,.086),
                 'ff7529' if j%3==0 else 'ffc140',7,4,(0,t,0))
        ball((x,y-.028,h),(.061,.04,.061),'702421',9,5)
    end('SunOrchard',True)

def skyrail():
    car()
    supports()
    terminus()
    flowers()
