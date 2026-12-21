"""The storm lantern, drifting moon jelly and chapter medallion."""
from models import *
import models as m


def lantern():
    # Pivot at the light socket. Petals cup the pearl while leaving the face open.
    for z,r,r2,h,c in [(-.52,.23,.34,.22,'153354'),(-.36,.34,.39,.09,'ffae37'),
                       (-.27,.395,.266,.128,'215279'),(-.15,.27,.19,.15,'59e1dc')]:
        disc((0,0,z),r,h,c,r2,24)
    rim(.354,-.33,'ffed92',.026,24)
    for k in range(9):
        a=tau*k/9
        idx=len(m.V)
        for i in range(11):
            t=i/10
            for d in [-1,0,1]:
                b=a+.295*d*(.025+sin(pi*t)**.62)+.18*t
                r=.158+.34*t+.035*cos(pi*t)-.05*abs(d)
                v((r*cos(b),r*sin(b),-.26+.57*t*t+.06*(k%2)*t),
                  ('39baa9' if d else '145f7a') if i<8 else 'ffcd68')
            if i:
                for j in range(2):
                    p=idx+i*3+j
                    m.T.append((p-3,p-2,p+1,p))
    end('LotusSocket',True)
    ball((0,0,0),(.28,.28,.324),'ffdda2',24,15)
    for i in range(8):
        a=tau*i/8
        ball((.282*cos(a),.282*sin(a),0),(.04,.04,.04),'fffafa',8,6)
    end('TidePearl',True)

    # Scalloped bell, crescent ridges, eight oral arms and fine trailing tentacles.
    idx=len(m.V)
    for j,(r,z,c) in enumerate([(.02,.472,'c4ffff'),(.188,.447,'8ee7ff'),(.363,.349,'739afb'),
             (.482,.215,'a26dfc'),(.525,.085,'e886f7'),(.529,.045,'ffceef'),(.50,.013,'ecffff'),
             (.462,.033,'e574ec'),(.416,.144,'844abc'),(.245,.279,'eeaefe'),(.028,.3,'bc8ded')]):
        for i in range(64):
            a=tau*i/64
            b=cos(a*8)
            d=r*(1+.04*b)
            v((d*cos(a),d*sin(a),z+.065*b*r*r*3),c,.75+.25*b)
    skin(idx,64,11)
    for j in range(8):
        a=j*tau/8
        for k in range(4):
            u=a+k*.117
            ball((.465*cos(u),.465*sin(u),.227-.027*k),(.019,)*3,'f6ffff',6,4)
        # Short curled ribbons and longer, tapered filaments share a bell joint.
        for fine in (0,1):
            start=len(m.V)
            length=R(.96,1.41) if fine else R(.54,.85)
            for k in range(18):
                t=k/17;u=a+t*1.5+fine*.24
                radius=(.349 if fine else .127)+.055*cos(8*t+j)+.082*t
                for side in (-1,1):
                    w=side*(1-.91*t)*(.014 if fine else .072)
                    v((radius*cos(u)+w*sin(u),radius*sin(u)-w*cos(u),.166-t*length),
                      ('afffff' if fine else 'ffaafa') if k<14 else 'fff2c5')
                if k:
                    p=start+k*2
                    m.T.append((p-2,p-1,p+1,p))
    end('MoonJelly',True)

    # A cloisonné compass with a pearl and enamel waves, standing in the XZ plane.
    def coin(r,y,thick,c):
        tube((0,y,0),(0,y-thick,0),r,c,n=48)
    coin(.753,.08,.16,'e88b29')
    coin(.713,-.081,.025,'fff09b')
    coin(.674,-.11,.027,'074060')
    coin(.571,-.14,.022,'0b758c')
    for k in range(32):
        a=k*tau/32
        r=.036 if k%4 else .061
        ball((.62*cos(a),-.147,.62*sin(a)),(r,.026,r),'ffd862',8,5)
    for k in range(8):
        a=k*tau/8
        tube((.749*cos(a),0,.749*sin(a)),(.93*cos(a),0,.93*sin(a)),.104,'ffcc53',.006,5)
    for k in range(3):
        span=.49-k*.062
        def tide(i):
            x=span*(i/12-1)
            return (x,-.206,-.069-.128*k+.06*sin(8*x+.49*k))
        for j in range(24):
            tube(tide(j),tide(j+1),.034,['fff392','74ffe4','61cbff'][k],n=7)
    ball((0,-.204,.215),(.175,.073,.175),'ffbf22',24,10)
    ball((0,-.237,.215),(.132,.076,.132),'fffaa6',24,10)
    for j in range(7):
        a=j*pi/6
        tube((.222*cos(a),-.21,.215+.222*sin(a)),(.297*cos(a),-.21,.215+.297*sin(a)),.021,'ffce60',.009,7)
    end('ShoreCompass',True)
