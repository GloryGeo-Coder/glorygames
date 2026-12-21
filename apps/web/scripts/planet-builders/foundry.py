"""Ember Isles 5.3. Three steam presses, charge bars and a meshing gear train."""
from models import *

brass,copper,iron,paint,chrome='ffc562','b65d35','1b2837','16888c','afc9c8'

def foundry():
    # Four post hydraulic press. Separate ram, billet and six kiln windows.
    for z,w,h,c in [(.13,2.30,.26,iron),(.28,2.16,.09,brass),(.51,2.03,.41,paint),
                    (.76,2.26,.15,copper),(.88,1.47,.11,iron),(2.46,2.2,.24,paint),
                    (2.63,2.28,.11,brass),(2.74,2.08,.14,iron)]:
        block((0,0,z),(w,1.63,h),c,.09)
    block((0,-.83,.53),(1.83,.08,.35),iron,.055)
    for j in range(3):
        block((0,-.88,.43+.096*j),(1.72,.04,.039),chrome,.009)
    block((0,-.77,2.925),(1.91,.23,.38),iron,.065)
    for i in range(6):
        block(((i-2.5)*.288,-.89,2.925),(.237,.032,.235),G)
    for side in [-1,1]:
        x=.86*side
        for y in [-.59,.59]:
            disc((x,y,1.67),.083,1.75,chrome,n=12)
            for z in [.92,1.09,2.17,2.34,2.83]:
                disc((x,y,z),.148,.115,brass if z<2.8 else copper,n=8)
        tube((x,.23,1.03),(x,.23,2.98),.133,copper)
        tube((x,.23,2.98),(side*.43,.23,3.16),.134,copper)
        for z in [1.22,1.32,1.89,1.99,2.94]:disc((x,.23,z),.178,.064,brass)
        for j in range(4):
            block((side*(.42+.155*j),-.825,2.46),(.085,.028,.198),Y,.008,(0,.41,0))
    block((0,-.84,2.45),(.69,.11,.32),iron,.055)
    for z,r,h,c in [(2.83,.61,.14,copper),(3.05,.48,.38,paint),(3.26,.52,.085,brass),(3.36,.24,.15,iron)]:
        disc((0,0,z),r,h,c)
    for i in range(10):
        a=tau*i/10
        disc((.44*cos(a),.44*sin(a),3.33),.048,.09,chrome,n=6)
    end('ForgePress')
    disc((0,0,.61),.28,1.03,chrome)
    disc((0,0,.22),.43,.15,brass)
    block((0,0,.098),(1.31,1.04,.196),iron,.076)
    end('ForgeRam')
    block((0,0,0),(1.12,.86,.24),W,.083)
    end('ForgeStock')
    block((0,0,0),(.217,.042,.21),Y)
    end('ForgeBar')
    # Track for the output shafts. Hand-cut teeth share a common pitch.
    block((0,0,.11),(4.33,.52,.22),iron,.085)
    for x in [-1.26,0,1.26]:
        block((x,0,.46),(.37,.32,.74),paint,.064)
        tube((x,.24,.76),(x,-.37,.76),.103,chrome,n=16)
        tube((x,.11,.76),(x,-.08,.76),.21,copper,n=16)
    end('ForgeAxles')
    for name,c,count in [('SunGear',brass,5),('ReefGear','37dacf',6),('FlameGear','fc713d',4)]:
        for i in range(16):
            a=tau*i/16
            block((.608*sin(a),0,.608*cos(a)),(.109,.156,.152),c,.016,(0,a,0))
        for i in range(40):
            a=tau*i/40
            block((.518*sin(a),0,.518*cos(a)),(.094,.185,.122),c,.012,(0,a,0))
        for radius in [.162,.47,.56]:
            for i in range(32):
                a,b=tau*i/32,tau*(i+1)/32
                y=-.137 if radius<.2 else -.094
                tube((radius*sin(a),y,radius*cos(a)),(radius*sin(b),y,radius*cos(b)),.011,chrome,n=6)
        for i in range(count):
            a=tau*i/count
            tube((0,0,0),(.5*sin(a),0,.5*cos(a)),.062,c,n=8)
            tube((.51*sin(a),-.11,.51*cos(a)),(.51*sin(a),-.085,.51*cos(a)),.03,chrome,n=6)
        tube((0,.13,0),(0,-.13,0),.199,c,n=16)
        tube((0,-.13,0),(0,-.161,0),.117,iron,n=8)
        tube((0,-.161,0),(0,-.197,0),.07,chrome,n=6)
        end(name)
    ball((0,0,0),(.021,.019,.058),Y,6,4)
    end('ForgeSpark')
