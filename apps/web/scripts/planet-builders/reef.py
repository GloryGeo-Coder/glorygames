"""Living Shores. All objects are authored at their own local pivot."""
from models import *
import models as m

def reef():
    # Submerged canyon with low sandy channels and three cleaner stations.
    n=59
    for j in range(n):
        for i in range(n):
            x=(i-29)*.86;y=(j-29)*.86
            z=-.25+.13*sin(x*1.56+y*.6)+.084*cos(y*1.87)+.1*sin(x*.6-y*.72)
            v((x,y,z),'d3c894',R(.79,1.15))
            k=j*n+i
            if i<n-1 and j<n-1:m.T.extend([(k,k+1,k+n),(k+1,k+n+1,k+n)])
    end('LagoonSand',True)
    def stone(x,y,z,r,h):
        idx=len(m.V);count=10
        shape=[R(.76,1.13) for _ in range(count)]
        for l,(level,rad,c) in enumerate([(-.26,.98,'172e47'),(.39,1,'26445c'),(.52,.93,'435776'),(.57,.9,'346374'),(.89,.82,'426977'),(1,.68,'608582')]):
            for i in range(count):
                a=tau*i/count;d=r*rad*shape[i]*R(.94,1.06)
                v((x+d*cos(a),y+d*.87*sin(a),z+h*(level+R(-.064,.064))),c,R(.61,1.19))
        skin(idx,count,6)
    for i in range(52):
        a=i*2.4;r=R(13.5,23)
        stone(r*cos(a),r*sin(a),-.7,R(1.3,4.4),R(2,9))
    for side in [-1,1]:
        for i in range(11):
            stone(side*R(5.9,9.2),R(2.6,8.8),-.5,R(1.2,2.36),R(.96,5.62))
        stone(side*5.55,-1,-.4,1.58,1.46)
    # Tidal arch, with a swim-through and an irregular crown.
    for i in range(13):
        a=pi*i/12
        stone(-3.91+2.58*cos(a),5+.74*cos(a),3.86*sin(a)-.59,.88+.31*abs(cos(a)),1.21)
    for i in range(66):
        a=i*2.4;r=R(3.5,9.5)
        x,y=r*cos(a),r*sin(a)
        if abs(x)<3.9 and y<0:continue
        stone(x,y,-.33,R(.36,1.06),R(.26,.94))
    for i in range(118):
        x,y=R(-7,7),R(-4,6);d=R(.048,.228)
        ball((x,y,-.16),(d,d*.66,d*.66),rng.choice(['537782','afa680','96c9bd']),7,4)
    end('Canyon')
    for x,y,z in [(-2.62,.46,.74),(0,-.52,.38),(2.62,.46,.94)]:
        stone(x,y,-.48,1.41,z+.44)
        disc((x,y,z-.078),.964,.194,'375369',.891,20)
        rim(.72,z+.019,'93baae',.043,26,x,y)
        for j in range(10):
            a=j*tau/10
            ball((x+.95*cos(a),y+.79*sin(a),z-.075),(.137,.116,.112),'579293',7,4)
    end('ReefBeds')
    # Broad ribbon kelp with a raised centre seam. Blade motion is height weighted.
    for j in range(22):
        a=j*2.4;x=R(.08,.48)*cos(a);y=R(.08,.48)*sin(a)
        idx=len(m.V);h=R(.55,1.8)
        for k in range(10):
            t=k/9;u=a+sin(t*6+j)*.51
            for f in [-1,0,1]:
                w=.115*(.074+sin(t*pi)**.68)*f
                d=t*.38+.116*sin(t*9+j)-.035*abs(f)
                v((x+w*cos(u)+d*sin(a),y+w*sin(u)-d*cos(a),t*h),
                  ['08746d','34cd94','94e54e'][min(2,int(2.5*t))],1 if f else .64)
            if k:
                p=idx+k*3
                for b in [p,p+1]:m.T.append((b-3,b-2,b+1,b))
    end('RibbonKelp')
    # Pink sea fans fork in a plane. The branching staghorn has a round crown.
    def fork(p,a,axis,d,length,r,flat):
        x,y,z=p
        q=(x+sin(a)*length*cos(axis),y+sin(a)*length*sin(axis),z+cos(a)*length)
        c=(['ffb381','ff6179','ed3466','b61d51','8c2546'] if flat else
           ['ffe995','ffb320','eb6220','cf3417','a33c25'])[d]
        tube(p,q,r,c,r*.73,7)
        ball(q,(r*.93,)*3,c,7,4)
        if d:
            for sign in (-1,1):
                ang=a*.71+sign*R(.25,.69)
                fork(q,ang,axis+R(-.32,.32) if flat else axis+sign*R(.47,1.7),
                     d-1,length*R(.7,.93),r*.66,flat)
        else:ball(q,(.035,.035,.052),'ffedbd',6,4)
    for i in range(5):fork((0,0,0),(i-2)*.58,.25,4,.507,.071,True)
    end('SeaFan')
    for i in range(8):
        a=i*2.4
        fork((.365*cos(a),.365*sin(a),0),R(.14,.95),a,3,R(.327,.57),.103,False)
    end('Antler')
    for i in range(9):
        a=i*2.4;x=.55*cos(a);y=.51*sin(a);h=.29+.126*i
        tube((0,0,.01),(x,y,h),.112,'6653ab',.082)
        idx=len(m.V)
        for r,dz,c in [(.088,-.052,'643a9a'),(.52,-.018,'9540c6'),(.536,.019,'ffada5'),(.488,.052,'db4ed9'),(.3,.078,'962aba'),(.082,.092,'653396')]:
            for j in range(28):
                t=tau*j/28;radius=r*(1+.11*sin(5*t+i))
                v((x+radius*cos(t),y+radius*sin(t),h+dz+r*.11*sin(t*4+i)),c)
        skin(idx,28,6)
    end('PetalShelf')
    for i in range(12):
        t=i*2.4;x=R(.13,.52)*cos(t);y=R(.13,.52)*sin(t);h=R(.41,1.23);r=R(.082,.146)
        tube((x*.61,y*.61,0),(x,y,h),r*.56,'1abaa5',r,10)
        rim(r,h,'89fff1',.025,10,x,y)
        disc((x,y,h+.003),.88*r,.013,'073d58',n=10)
    end('Flutes')

    # Each profile runs from the tail wrist to the lips. Section rings give
    # the fish a rounded forehead, narrow peduncle and a lighter belly.
    def blade(p,q,r,bow,base,edge):
        idx=len(m.V)
        for k in range(13):
            t=k/12
            root=Vector(p).lerp(Vector(q),t)
            tip=Vector(r)+Vector(bow)*(sin(pi*t))+(Vector(q)-Vector(p))*(t-.5)*1.35
            for f in (0,.32,.86,1):
                v(root.lerp(tip,f),edge if f==1 else base,1 if k%2 else .72)
            if k:
                for j in range(3):
                    a=idx+4*k+j
                    m.T.append((a-4,a-3,a+1,a))
    for name,h,w,coat,fin,trim in [
        ('Lanternfish',.227,.158,'ff7012','ef5708','1a182e'),
        ('Sailfish',.294,.128,'1764df','ffe335','083781'),
        ('SunButterfly',.312,.108,'ffda31','ffae0b','fffad6'),
        ('Pennant',.319,.104,'fff6da','ffb71a',D),
        ('JewelWrasse',.145,.114,'17daba','08adb9','f53497'),
        ('MoonPuffer',.263,.247,'de9240','ffbf3e','ffefc3')]:
        puffer=name=='MoonPuffer'
        idx=len(m.V)
        for i in range(49):
            x=(i-24)/48
            f=max(.012,1-(2*x)**2)**(.55 if puffer else .615)
            f*=1+(.58 if puffer else .4)*x
            if x<-.25:f*=1-(.35 if puffer else .54)*min(1,(-x-.25)*6)
            for j in range(28):
                a=tau*j/28;z=sin(a);u=x+.04*z
                color=coat
                if name=='Lanternfish':
                    band=min(abs(u+.234),abs(u-.177))
                    color=L if band<.049 else K if band<.071 else coat
                elif name=='Sailfish':
                    if abs(z-.34+.35*cos(8*x))<.19 or z>.75:color='081b62'
                elif name=='SunButterfly':
                    if abs(x-.328+.04*z)<.06 or abs(x+.188)<.04:color=D
                    elif abs(z)>.8:color='fff6b0'
                elif name=='Pennant':
                    if abs(u+.185)<.089 or abs(u-.19)<.083:color='161332'
                    elif x<-.33:color=fin
                elif name=='JewelWrasse':
                    color=trim if abs(sin(z*6+x*3))<.48 else ('542aa9' if z>.63 else coat)
                elif z<-.17:color=trim
                elif cos(x*38)*cos(z*10)>.48:color='5c2d2d'
                v((x,w*f*cos(a),h*f*z),color,.72+.28*z)
        skin(idx,28,49)
        # Flexible, ribbed caudal fan. Forked tips on the fast swimmers.
        span=.145 if puffer else .215
        for side in (-1,1):
            blade((-.46,0,0),(-.464,0,side*.059),(-.709,0,side*span*.54),
                  (.045 if puffer else .085,0,side*span*.24),fin,trim)
            blade((.128,side*w*.94,-h*.26),(.096,side*w*.93,h*.13),
                  (-.108,side*(w+.126),-.065),(-.044,side*.042,-.021),fin,trim)
            # Operculum, iris, dark pupil and tiny catchlight.
            for j in range(6):
                def gill(k):
                    z=k*.115-.38
                    return (.214-.036*cos(z*3),side*w*(.995-.53*z*z),h*z)
                tube(gill(j),gill(j+1),.005,trim,n=4)
            for r,col,offset in [(.066,trim,0),(.05,K,.023),(.016,L,.051)]:
                ball((.329+(r<.02)*.011,side*(w*.837+offset),.21*h+(r<.02)*.018),(r,r*.61,r),col,12,7)
            tube((.48,side*w*.22,-.045),(.416,side*w*.57,-.041),.008,D,.004,6)
        blade((-.32,0,h*.50),(.168,0,h*.98),(-.122,0,h*1.22),
              (-.032,0,.077),fin,trim)
        blade((-.32,0,-h*.46),(-.11,0,-h*.81),(-.267,0,-h*1.04),
              (-.023,0,-.024),fin,trim)
        if name=='Pennant':
            for j in range(12):
                def crest(k):
                    return (-.013-.046*k,0,.367+.057*k-.0029*k*k)
                tube(crest(j),crest(j+1),.031-.002*j,L,.029-.002*j,7)
        if name=='SunButterfly':
            for side in (-1,1):
                for r,c in [(.074,L),(.057,D)]:
                    ball((-.12,side*(.083+.11*(.074-r)),.127),(r,.013,r),c,12,6)
        end(name,True)
    # Broad spotted glider with independent wing flex and a long tapered tail.
    ball((0,0,0),(.751,.43,.191),'244e73',24,10)
    ball((0,0,-.071),(.711,.41,.146),'a1f3f4',24,9)
    for k in range(20):
        tube((-.44-.09*k,0,.03+.003*k),(-.53-.09*k,0,.033+.003*k),
             .091-.004*k,'20436d',.087-.004*k,9)
    for side in [-1,1]:
        idx=len(m.V)
        for k in range(25):
            t=k/24
            for j in range(20):
                a=side*tau*j/20
                v((.666*(1-t**1.22)*cos(a)-.385*t,.15*side+side*t*1.62,.132*(1-t)*sin(a)+.062*t),
                  'b3f9ff' if sin(a)<0 else '6ee0ff' if j in (0,10) else '264983')
        skin(idx,20,25,False)
        for i in range(25):
            t=R(.13,.78)
            r=R(.017,.049)
            ball((-.385*t+R(-.376,.314)*(1-t),side*(.15+t*1.62),.136*(1-t)+.062*t),(r,.91*r,.016),'85ffff',7,4)
        ball((.443,side*.273,.094),(.091,.061,.056),K)
        ball((.483,side*.294,.11),(.034,)*3,B)
        tube((.55,side*.235,0),(.92,side*.264,.082),.088,'4976a2',.041,10)
    end('SkyRay',True)
