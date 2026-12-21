"""Aurora Passage. Brass orreries and articulated lighthouse pointers."""
from models import *
from harbour import brass, navy, teal, cream, wood

def aurora():
    # Each toroid lies in the vertical XZ plane, facing the viewer at -Y.
    def polar(a,r,y):
        return (r*sin(a),y,r*cos(a))
    def arc(r,y,w,c,n=48):
        for j in range(n):
            tube(polar(tau*j/n,r,y),polar(tau*(j+1)/n,r,y),w,c,n=8)
    for r,z,h,c,top in [(.93,.08,.16,navy,.88),(.87,.19,.07,brass,.86),
                         (.79,.56,.69,teal,.43),(.52,.91,.08,brass,.52),
                         (.48,.99,.08,navy,.54),(.52,1.06,.06,cream,.47)]:
        disc((0,0,z),r,h,c,top)
    for i in range(14):
        a=tau*i/14
        tube((.8*cos(a),.8*sin(a),.2),(.44*cos(a),.44*sin(a),.91),.034,brass)
    for s in [-1,1]:
        tube((s*.24,0,1.04),(s*.84,0,1.46),.117,navy,.067)
        tube((s*.24,-.08,1.04),(s*.84,-.08,1.46),.029,brass)
        ball((s*.84,0,1.46),(.11,.138,.11),brass)
    end('NorthPlinth')
    arc(1.18,0,.125,navy)
    arc(1.285,-.048,.039,brass)
    arc(1.071,0,.038,B)
    arc(1.195,-.099,.037,teal)
    for j in range(32):
        a=tau*j/32
        if j%4==0:
            block(polar(a,1.18,0),(.185,.31,.27),brass,.04,(0,a,0))
            block(polar(a,1.18,-.164),(.091,.026,.103),B,.007,(0,a+pi/4,0))
        else:
            tube(polar(a,1.12,-.129),polar(a,1.23,-.129),.016,cream,n=6)
    # Sunburst marks north, with two trailing pennants.
    for j in range(-3,4):
        a=.099*j
        tube(polar(a,1.28,0),polar(a,1.71-.1*abs(j),0),.067,brass,.004,8)
    for s in [-1,1]:
        for j in range(4):
            x=s*(1.24+.175*j)
            tube((x,0,.08+j*.07),(x+s*.18,0,.86-j*.055),.122,teal if j%2 else brass,.028,6)
        tube((s*1.19,0,0),(s*1.81,0,.29),.081,brass,.036)
        ball((s*1.81,0,.29),(.064,)*3,B)
    end('SunArch')
    arc(.896,0,.023,brass)
    tube((0,0,-.599),(0,0,.785),.047,brass)
    for s in [-1,1]:
        tube((0,0,.936),(.204*s,0,.423),.021,cream,.079)
        tube((.204*s,0,.423),(0,0,.195),.079,cream,.024)
    block((0,0,.54),(.202,.105,.202),'fa6936',.016,(0,pi/4,0))
    ball((0,0,-.599),(.122,.059,.122),brass)
    tube((0,-.083,0),(0,.087,0),.178,navy,n=22)
    tube((0,-.115,0),(0,-.084,0),.152,brass,n=22)
    ball((0,-.117,0),(.115,.069,.115),B)
    end('NorthDial')
    # A separate illuminated filigree is fitted once the gate has a signal.
    arc(.996,0,.022,W)
    for j in range(12):
        a=tau*j/12
        block(polar(a,1.393,0),(.072,.072,.072),W,.01,(0,a+pi/4,0))
    end('AuroraHalo')
    # A six-pointed brass wayfinder hangs below the completed arch.
    arc(.325,0,.043,brass,28)
    for i in range(6):
        a=tau*i/6
        tube((0,0,0),polar(a,.49,0),.108,brass,.003,6)
        tube((0,-.076,0),polar(a,.31,-.018),.061,teal,.003,6)
    ball((0,-.09,0),(.108,.064,.108),B)
    end('StarMedallion')
