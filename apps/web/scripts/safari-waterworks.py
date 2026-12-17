"""First Water. Free-spinning galvanised rotor, timber tower, tank and outlet."""
start()
for x in (-1,1):
    for y in (-1,1):
        rod((x*.83,y*.72,0),(x*.165,y*.15,4.9),.09,'804827',.061)
        box(x*.83,y*.72,.09,.36,.35,.21,'97816a')
        for i in range(4):
            a=i*1.08+.3
            b=a+1.08
            def post(h):
                return (.83-h*.136,.72-h*.116)
            u,v=post(a)
            m,n=post(b)
            rod((x*u,y*v,a),(-x*m,y*n,b),.026,'60412d')
            rod((x*u,y*v,a),(x*m,-y*n,b),.026,'60412d')
            if x==1:box(0,y*v,a,u*2+.1,.115,.092,'b4763e')
rod((0,0,0),(0,0,5.07),.054,'475659')
rod((0,-.57,5),(0,1.8,5),.087,'735337')
box(0,1.5,5,.08,1.06,.8,'b04323')
box(0,1.76,5,.093,.13,.8,'ffe0a1')
for j in range(11):
    z=.35+j*.305
    box(0,-.87+.12*z,z,.53,.065,.054,'d6a775')
for sgn in (-1,1):
    rod((.25*sgn,-.87,0),(.25*sgn,-.42,3.7),.033,'452d20')
finish('MillTower',smooth=False)
# Wheel mounted at (0,-.57,5), pivot through its axle.
for i in range(16):
    a=i*pi/8
    def rim(r,t):
        return (r*cos(t),0,r*sin(t))
    rod((0,0,0),rim(1.81,a),.023,'533e31')
    for r in (.72,1.72):
        rod(rim(r,a),rim(r,a+pi/8),.024,'c6985c')
    for r,w,h,c in [(1.02,.62,.249,'b0bcb7'),(1.525,.47,.452,'d4dfd7'),(1.796,.09,.495,'aa381f')]:
        box(r*cos(a),-.045,r*sin(a),w,.044,h,c,(.34,-a,0))
rod((0,-.24,0),(0,.08,0),.303,'b4451f',n=28)
rod((0,-.31,0),(0,-.235,0),.17,'efbd58',n=20)
finish('MillFan',smooth=False)
for j in range(8):
    a=j*pi/4
    rod((.93*cos(a),.93*sin(a),.02),(.79*cos(a),.79*sin(a),.68),.081,'795236')
rod((0,0,.52),(0,0,.68),1.12,'673619',n=32)
rod((0,0,.64),(0,0,2.41),1,'276762',n=40)
for j in range(15):
    z=.66+j*.123
    rod((0,0,z),(0,0,z+.031),1.028,'659481' if j%7 else 'd1ab71',n=40)
rod((0,0,2.42),(0,0,2.75),1.08,'315149',.28,n=36)
rod((0,0,2.74),(0,0,2.86),.3,'c88638',n=24)
box(0,-1.045,1.5,.28,.082,1.69,'fae2a5')
box(0,-1.095,1.5,.18,.04,1.56,'253736')
for j in range(9):
    box(-.08,-1.13,.79+j*.18,.078,.05,.031,'fff2ca')
rod((.88,0,1.08),(1.24,0,1.08),.123,'ac6741')
rod((1.24,0,1.08),(1.24,0,.05),.096,'6a4d35')
finish('Cistern')
rod((0,0,-.08),(0,0,.85),.14,'3a5552')
rod((0,0,.85),(.64,0,.85),.14,'476967')
for x in (0,.55):
    rod((x,0,.85),(x+.09,0,.85),.18,'db913b')
for i in range(7):
    orb(.32*cos(i*2.67),.27*sin(i*2.67),.06,.265,.204,.135,'a1724e',.3,10)
finish('Spout')
