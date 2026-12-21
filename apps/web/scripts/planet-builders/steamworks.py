"""Flywheel, regulator towers and independent survey automatons."""
from models import *

bronze,edge,steel,teal='b45529','f6b957','273342','107983'

def hoop(radius,y,c,w=.05,n=48):
    def p(i):return (radius*sin(i*tau/n),y,radius*cos(i*tau/n))
    for i in range(n):tube(p(i),p(i+1),w,c,n=8)

def steamworks():
    # Enamelled pressure vessels with a separate sweep hand on each gauge.
    for z,r,h,c in [(.11,1.03,.22,steel),(.27,.92,.14,edge),(1.26,.79,1.96,teal),
                     (2.22,.85,.15,bronze),(2.36,.69,.18,steel),(2.71,.32,.46,bronze),
                     (2.93,.46,.12,edge),(3,.36,.04,K)]:
        disc((0,0,z),r,h,c)
    ball((0,0,2.27),(.76,.76,.4),bronze,24,10)
    for z in [.4,.52,2.1,2.24,2.55,2.76]:rim(.8 if z<2.4 else .35,z,edge,.048)
    for k in range(16):
        a=tau*k/16
        x,y=.79*cos(a),.79*sin(a)
        tube((x,y,.53),(x,y,2.13),.048,bronze)
        for z in [.4,2.24]:disc((1.04*x,1.04*y,z),.068,.12,steel,n=6)
    for side in [-1,1]:
        x=side*.96
        tube((x,0,.43),(x,0,2),.113,bronze)
        tube((x,0,2),(side*.61,0,2.27),.114,bronze)
        for z in [.46,1.8,1.94]:disc((x,0,z),.15,.087,edge,n=10)
    tube((0,-.32,1.37),(0,-.91,1.37),.91,steel,n=48)
    tube((0,-.91,1.37),(0,-1,1.37),.865,edge,n=48)
    tube((0,-1,1.37),(0,-1.025,1.37),.78,'122134',n=48)
    for k in range(9):
        a=(k-4)*.53
        c='fc4929' if k in [0,8] else B if k==4 else W
        tube((.54*sin(a),-1.04,1.37+.54*cos(a)),(.72*sin(a),-1.04,1.37+.72*cos(a)),.046,c,n=8)
    block((0,-1.045,.96),(.36,.035,.08),B)
    end('PressureDrum')
    tube((0,0,-.16),(0,0,.65),.085,Y,.021)
    tube((0,.04,0),(0,-.06,0),.127,bronze,n=16)
    tube((0,-.06,0),(0,-.08,0),.085,L)
    end('GaugeHand')
    for y in [-.09,.09]:hoop(.89,y,edge,.062)
    hoop(.82,0,bronze,.095)
    for i in range(12):
        a=i*tau/12
        tube((0,0,0),(.82*sin(a),0,.82*cos(a)),.074,teal,n=8)
        tube((.88*sin(a),.11,.88*cos(a)),(.88*sin(a),-.13,.88*cos(a)),.041,B,n=8)
    tube((0,-.23,0),(0,.38,0),.249,bronze,n=24)
    tube((0,-.27,0),(0,-.23,0),.165,edge,n=8)
    end('GovernorWheel')
    disc((0,0,.16),1,.32,steel)
    block((0,.06,.87),(1.23,.6,1.4),teal,.1)
    for side in [-1,1]:
        x=side*.65
        tube((x,0,.39),(x,0,2.36),.122,steel)
        for z in [.43,.55,1.75,2.32]:disc((x,0,z),.162,.09,edge)
        tube((x,.05,.6),(side*2.46,.05,.6),.147,bronze)
        for k in range(3):tube((x+side*(.32+.22*k),.05,.6),(x+side*(.39+.22*k),.05,.6),.182,edge)
    block((0,0,2.42),(1.72,.48,.18),bronze)
    tube((0,0,1.3),(0,0,3.18),.14,steel)
    disc((0,0,3.2),.4,.11,edge)
    end('SteamManifold')
    disc((0,0,0),.176,.59,'c6e0dd')
    disc((0,0,.28),.21,.09,edge)
    end('RegulatorPiston')
    ball((0,0,.22),(.28,.28,.32),B,20)
    end('StationLight')
    # Brass inspector drones, each with a lens, twin rotors and landing struts.
    ball((0,0,0),(.27,.23,.22),Y)
    ball((0,-.122,.025),(.24,.17,.163),K)
    for side in [-1,1]:
        ball((side*.085,-.274,.04),(.041,.03,.064),B,10,6)
        tube((side*.15,0,.028),(side*.39,0,.13),.04,steel)
        disc((side*.39,0,.148),.084,.12,bronze)
        tube((side*.09,0,-.12),(side*.21,0,-.28),.025,steel)
        block((side*.21,0,-.278),(.074,.25,.047),edge)
    end('Inspector')
    for i in range(3):
        a=i*tau/3
        tube((0,0,0),(.23*cos(a),.23*sin(a),0),.027,L,.013,n=6)
    end('SurveyRotor')
