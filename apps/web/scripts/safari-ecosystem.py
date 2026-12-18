"""Supporting cast of the Sunbird Reserve. Executed by safari-assets.py."""
def rod(a,b,r,c,end=None,n=10):
    axis=Vector(b)-Vector(a)
    w=r if end is None else end
    rings([(0,0,0,r,r),(0,0,axis.length,w,w)],c,n,.03,
          Vector((0,0,1)).rotation_difference(axis.normalized()).to_euler(),a)

dark='30241e'
ivory='fff2cf'
for giraffe in [False,True]:
    animal='Giraffe' if giraffe else 'Zebra'
    coat='ebb764' if giraffe else ivory
    height=2.18 if giraffe else 1.18
    # Keep an unbroken base for the renderer's continuous coat coordinates.
    orb(0,0,height,.907,.352,.433,coat,-.083,48)
    finish(animal)
    tip=height+(1.85 if giraffe else .56)
    rings([(.466+.605*u,0,height+(tip-height)*u,
            (.335-.21*u)*(1-.13*sin(pi*u)),.278-.17*u)
           for u in [j/12 for j in range(13)]],coat,24)
    for i in range(29):
        u=i/28
        orb(.171+.746*u,0,height+(tip-height)*u,.083,.045,
            .112+random.uniform(0,.03),'69401d' if giraffe else '231f1b',-.34,10)
    orb(1.168,0,tip,.311,.148,.153,coat,.34,24)
    orb(1.31,0,tip-.104,.168,.112,.093,'c6a46c' if giraffe else 'aea090',.24,16)
    orb(1.42,0,tip-.09,.141,.127,.099,'765139' if giraffe else dark,n=18)
    for d in [-1,1]:
        orb(1.503,d*.086,tip-.078,.045,.028,.021,'221916',n=10)
        orb(1.2,d*.166,tip+.035,.013,.012,.015,'ffeecd',n=8)
        orb(.973,d*.181,tip+.142,.043,.018,.107,'7d4630',-.6,10)
    for d in [-1,1]:
        orb(1.19,d*.14,tip+.028,.045,.031,.043,'171514',n=10)
        orb(.97,d*.14,tip+.14,.05,.052,.14,coat,-.6,10)
        if giraffe:
            rod((1.06,d*.064,tip+.08),(1.03,d*.066,tip+.26),.035,dark)
            orb(1.03,d*.066,tip+.26,.05,.047,.044,dark,n=8)

    finish(animal+'Neck',(.5,0,height))
    rod((-.76,0,height+.18),(-.99,0,height-.49),.035,coat)
    orb(-1,0,height-.53,.065,.052,.17,dark,.18,8)
    finish(animal+'Tail',(-.76,0,height+.18))
    # The hock and carpus have their own pivots. The two meshes overlap
    # at the joint so a lifted hoof never opens a gap at the bend.
    for j in range(4):
        front=j<2
        x=.54 if front else -.558
        y=.193*(-1)**j
        joint_z=height*(.47 if front else .425)
        joint_x=x+(.025 if front else -.09)
        orb(x,y,height-.125,.203 if front else .24,.153,.291,coat,-.14 if front else .24,n=20)
        rings([(joint_x,y,joint_z,.059,.061),
               (joint_x,y,joint_z+.089,.063,.056),
               (x+(-.044 if front else .091),y,height*.757,.099,.084),
               (x,y,height-.18,.156,.132),(x,y,height,.149,.135)],coat,16)
        orb(joint_x,y,joint_z,.073,.066,.08,coat,n=12)
        finish(animal+str(j),(x,y,height))
        rings([(x+.013,y,.087,.052,.047),(x,y,.15,.051,.051),
               (x-.022,y,.214,.055,.048),(joint_x,y,joint_z-.065,.042,.045),
               (joint_x,y,joint_z,.059,.053)],coat,14)
        rings([(x+.033,y,.005,.081,.063),(x+.033,y,.041,.084,.061),
               (x+.009,y,.102,.058,.054)],'3e3126',14)
        finish(animal+'Lower'+str(j),(joint_x,y,joint_z))
# Lilac-breasted roller perched at the hide
orb(0,0,.42,.3,.24,.414,'227295',.57)
orb(.107,0,.48,.216,.238,.282,'af628c',.39)
for d in [-1,1]:
    rod((0,d*.08,.24),(-.105,d*.081,0),.024,dark)
    rod((-.14,d*.08,0),(.01,d*.08,0),.021,dark)
    for i,c in enumerate(['193760','077fb8','1995a0','735694','9f5838']):
        orb(-.31+i*.045,d*.207,.288+i*.056,.29,.062,.065,c,-.52,16)
    for row in range(3):
        for k in range(6):
            orb(-.417+.062*k+.031*row,d*(.24-.012*row),.21+.039*k+.051*row,
                .104,.016,.033,['12548a','268fba','398f96','9a6658'][(k//4)+row],-.51,10)
    for k in range(4):
        orb(.21+k*.023,d*.156,.456+.037*k,.058,.041,.096,'cb86a3',.48,10)
finish('Roller')
orb(.205,0,.774,.209,.195,.195,'77b5a2',n=20)
rod((.339,0,.749),(.612,0,.728),.079,'312324',.009)
for d in [-1,1]:
    orb(.25,d*.158,.791,.075,.041,.067,ivory,n=12)
    orb(.265,d*.18,.79,.043,.036,.05,'17111a',n=12)
    orb(.282,d*.211,.808,.013,.009,.011,ivory,n=8)
    orb(.213,d*.17,.85,.099,.027,.017,'f9d394',-.22,10)
finish('RollerHead',(.19,0,.69))
for d in [-1,1]:
    rod((-.3,d*.05,.21),(-.75,d*.084,-.32),.074,'123867',.023)
    rod((-.29,d*.05,.22),(-.607,d*.068,-.097),.091,'09bfc3',.063)
finish('RollerTail',(-.3,0,.21))

# Wardrobe, face and articulated limbs. Positive X is forward.
# Each silhouette and outfit should read at both reserve and lodge scale.
def face(x,y,z,tone,style):
    hair=['241b1a','39251a','251d1a'][style]
    orb(x,y,z,.129,.122,.162,tone,n=20)
    orb(x-.036,y,z+.065,.126,.131,.145,hair,n=14)
    orb(x+.118,y,z,.032,.026,.035,tone,n=10)
    orb(x+.113,y,z-.054,.011,.042,.011,'552621',n=10)
    orb(x+.121,y,z-.053,.006,.027,.005,'f2cc99',n=8)
    for d in [-1,1]:
        orb(x,y+d*.12,z,.029,.023,.042,tone,n=10)
        orb(x+.112,y+d*.054,z+.036,.014,.021,.012,'ffe3b8',n=10)
        orb(x+.119,y+d*.054,z+.037,.013,.014,.012,'201810',n=10)
        orb(x+.131,y+d*.055,z+.043,.004,.005,.005,ivory,n=8)
        orb(x+.104,y+d*.059,z+.063,.013,.034,.008,hair,n=8)
        if style==1:
            orb(x+.126,y+d*.058,z+.034,.018,.057,.038,'22383c',n=12)
            rod((x+.131,y,z+.05),(x+.12,y+d*.105,z+.05),.008,dark)
        if style!=2:orb(x,y+d*.129,z-.047,.013,.012,.018,'ffcd56',n=8)
    if style==0:
        orb(x-.128,y,z+.021,.107,.116,.112,hair,n=12)
        orb(x,y,z+.12,.269,.23,.023,'e7af59',n=22)
        rings([(x,y,z+.122,.157,.158),(x,y,z+.213,.119,.125),(x,y,z+.22,.081,.094)],'f4cf87',18)
        rod((x,y,z+.13),(x,y,z+.166),.151,'603b22',.146,18)
        box(x+.151,y,z+.15,.026,.056,.047,'fad566')
    elif style==1:
        for j in range(9):
            a=j*2*pi/9
            orb(x-.05+.098*cos(a),y+.098*sin(a),z+.132,.072,.065,.073,hair,n=10)
        orb(x-.148,y,z+.211,.118,.121,.128,hair,n=14)
        rod((x-.13,y,z+.132),(x-.13,y,z+.168),.104,'fcc442')
    else:
        orb(x,y,z+.134,.151,.148,.091,'246071',n=16)
        orb(x+.125,y,z+.107,.139,.136,.019,'418697',n=12)
        orb(x+.024,y,z-.082,.103,.122,.086,hair,n=12)

for style,(name,shirt,tone,pants) in enumerate([('Guide','82984a','85472c','55422d'),('Guest','ee6633','995136','3b4869'),('Birder','4ca299','be774b','93663f')]):
    rings([(0,0,.86,.148,.185),(0,0,1.11,.114,.151),(0,0,1.36,.157,.22),(0,0,1.47,.115,.18),(0,0,1.5,.093,.094)],shirt,18)
    rod((0,0,1.46),(0,0,1.61),.074,tone)
    rod((0,0,1.46),(0,0,1.511),.117,['f3d180','f2a74a','1b4654'][style],.097)
    rings([(0,0,.936,.149,.186),(0,0,.992,.14,.18)],dark,14)
    box(.143,0,.966,.024,.095,.045,'daaa59')
    pack=['63402b','a22d27','263e48'][style]
    orb(-.185,0,1.244,.14,.185,.24,pack,n=14)
    box(-.288,0,1.203,.079,.229,.147,'b17540' if not style else '41504b')
    for d in [-1,1]:
        box(.138,d*.079,1.318,.022,.091,.107,'d8cb81' if not style else shirt)
        box(.157,d*.079,1.354,.016,.095,.018,ivory)
        box(-.267,d*.099,1.309,.059,.031,.269,'cc9258')
        rod((-.197,d*.128,1.307),(.018,d*.129,1.467),.033,pack)
        rod((.018,d*.129,1.467),(.142,d*.114,1.173),.026,pack)
        rod((.14,d*.115,1.179),(-.11,d*.13,1.048),.025,pack)
        if not style:
            box(.004,d*.184,1.022,.143,.086,.187,'664427')
            rod((.01,d*.199,1.08),(.01,d*.211,1.231),.012,dark)
    if not style:
        for i in range(4):orb(.157,0,1.39-i*.058,.01,.012,.011,'ffd774',n=8)
        box(.169,.082,1.326,.016,.063,.04,'f8bd55')
    else:
        for d in [-1,1]:
            rod((.077,d*.096,1.475),(.181,d*.074,1.213),.014,'1c262b')
        if style==1:
            box(.178,0,1.196,.103,.235,.144,'242d34')
            box(.181,0,1.278,.087,.088,.03,'3c4645')
        for y in ([0] if style==1 else [-.065,.065]):
            rod((.18,y,1.198),(.296,y,1.198),.062,'192023')
            rod((.298,y,1.198),(.306,y,1.198),.051,'609796')
    finish(name)
    face(0,0,1.639,tone,style)
    finish(name+'Head',(0,0,1.53))
    for d in [-1,1]:
        y=d*.096
        rod((0,y,.91),(.012,y,.47),.098,pants,.07)
        orb(0,y,.901,.1,.091,.098,pants,n=10)
        box(.004,y+d*.068,.705,.118,.046,.144,pants)
        box(.004,y+d*.09,.763,.129,.028,.021,pack)
        finish(name+'Leg'+str(d),(0,y,.907))
        rod((.012,y,.51),(0,y,.111),.074,pants,.05)
        rod((0,y,.071),(0,y,.207),.073,'543122')
        orb(.054,y,.08,.136,.079,.076,'432b20',n=12)
        box(.046,y,.035,.233,.139,.042,'251918')
        for k in range(3):box(.053+k*.019,y,.157-k*.006,.013,.104,.012,'c18650')
        finish(name+'Shin'+str(d),(.012,y,.49))
        rod((0,d*.213,1.392),(-.031,d*.241,1.109),.067,tone,.051)
        orb(-.016,d*.212,1.339,.097,.098,.148,shirt,-.07,12)
        rod((-.025,d*.231,1.214),(-.023,d*.23,1.254),.084,'e2c082' if not style else pack)
        if not style:orb(0,d*.303,1.352,.051,.013,.056,'e7c65f',n=10)
        finish(name+'Arm'+str(d),(0,d*.213,1.392))
        rod((-.031,d*.241,1.117),(.05,d*.234,.885),.055,tone,.039)
        orb(.063,d*.234,.855,.057,.046,.079,tone,n=12)
        orb(.108,d*.231,.872,.024,.031,.045,tone,n=10)
        if d<0:
            rod((.029,d*.234,.947),(.042,d*.235,.91),.054,dark)
            orb(.037,d*.281,.93,.031,.012,.03,'bac2af',n=8)
        finish(name+'Hand'+str(d),(-.031,d*.241,1.11))

# Open-sided safari truck, bench seats, brush guard and rear spare.
olive='878549'
steel='413932'
box(0,0,.527,4.4,1.79,.31,steel)
box(0,0,.883,4.44,1.92,.581,olive)
box(1.54,0,1.262,1.36,1.898,.311,'9c9854')
box(1.56,0,1.435,1.32,1.76,.06,'a79f61')
box(2.226,0,1.129,.06,1.69,.48,'241f1b')
for j in range(11):box(2.269,(j-5)*.09,1.127,.04,.035,.409,'bdac80')
for x in [2.31,-2.26]:box(x,0,.707,.23,2.12,.147,'332924')
box(2.44,0,.709,.026,.47,.115,'efc045')
for s in [-1,1]:
    rod((2.419,s*.571,.65),(2.419,s*.571,1.432),.047,steel)
    box(0,s*1.029,.52,1.73,.191,.07,steel)
    for off,c in [(2.26,steel),(2.31,'ffecaa')]:
        rod((off,s*.718,1.14),(off+.064,s*.718,1.14),.159 if c==steel else .127,c,n=16)
    for x in [-2.12,-.53,.782]:
        rod((x,s*.913,1.02),(x,s*.913,2.336),.046,steel)
        box(x+.421,s*.966,1.026,.214,.054,.051,steel)
    for z in [1.16,1.422]:rod((-2.21,s*.93,z),(.81,s*.93,z),.041,steel)
    for x in [-1.45,1.49]:
        box(x,s*.989,1.091,1.22,.392,.123,olive)
    box(-2.237,s*.716,.929,.062,.211,.131,'ca291b')
    box(.74,s*1.102,1.613,.118,.19,.198,steel)
rod((2.42,-.583,1.421),(2.42,.583,1.421),.04,steel)
box(.918,0,1.781,.062,1.746,.754,'618383',(0,.24,0))
for j,x in enumerate([.391,-.57,-1.614]):
    box(x-.297,0,1.425,.149,1.744,.66,'694938')
    for d in [-1,1]:
        tone=['84462a','ae6640','ce905b','804732','b77646','6a3928'][2*j+int(d>0)]
        shirt=['a1b06c','a95332','e5a03c','416993','399ea5','e9c886'][2*j+int(d>0)]
        y=d*.44
        rings([(x,y,1.12,.168,.181),(x,y,1.36,.164,.184),(x,y,1.551,.148,.22),(x,y,1.619,.089,.14)],shirt,16)
        rod((x,y,1.61),(x,y,1.721),.071,tone)
        rod((x,y,1.589),(x,y,1.638),.124,'e4c084',.093)
        for side in [-1,1]:
            # Seated passengers lean on the side rail or reach toward the dash.
            shoulder=(x,y+.186*side,1.556)
            elbow=(x+.057,y+side*(.37 if d==side and j else .21),1.387 if d==side and j else 1.285)
            hand=(x+.287,elbow[1],1.452 if d==side or not j else 1.297)
            orb(*shoulder,.087,.087,.089,shirt,n=12)
            rod(shoulder,elbow,.084,shirt,.068)
            rod(elbow,hand,.057,tone,.049)
            orb(*hand,.078,.056,.062,tone,n=10)
            rod((x+.064,y+.095*side,1.552),(x+.152,y+.055*side,1.356),.021,dark)
        box(x+.162,y,1.364,.066,.144,.094,'302c25')
        rod((x+.181,y,1.364),(x+.249,y,1.364),.043,'466677')

for j in range(16):
    box(-2.244+.207*j,0,2.41,.032,2.013,.015,'c79d59')
for s in [-1,1]:
    for x in [-1.44,-.31,.39]:box(x,s*.981,.909,.23,.032,.121,'dbaf63')
    rod((.86,s*.87,1.43),(.766,s*.87,2.19),.04,steel)
    box(2.102,s*.914,1.243,.119,.083,.122,'ffab22')
box(-.684,0,2.342,3.328,2.063,.134,'dfba71')
for d in [-1,1]:box(-.671,d*1.023,2.283,3.28,.046,.066,'885b35')
for x,r,c in [(-2.473,.49,'282320'),(-2.519,.29,'b79159'),(-2.531,.17,steel)]:
    rod((-2.19,0,1.43),(x,0,1.43),r,c,n=24)
for y in [-.72,.72]:
    box(1.53,y,1.481,1.02,.031,.039,'73653b')
    for j in range(7):box(1.2+j*.071,y*.73,1.472,.031,.168,.017,'4c4f33')
    for x in [-1.44,-.36,.423]:
        box(x,.974*(1 if y>0 else -1),.888,.402,.035,.16,'b69553')
        orb(x,.998*(1 if y>0 else -1),.886,.062,.019,.068,'506437',n=10)
    for j in range(3):
        box(.92+.019*j,y*.65,1.66+.075*j,.023,.64,.035,'92afaf',(0,.24,0))
finish('Jeep',smooth=False)
for j,x in enumerate([.391,-.57,-1.614]):
    for d in [-1,1]:
        face(x,d*.44,1.8,['84462a','ae6640','ce905b','804732','b77646','6a3928'][2*j+int(d>0)],(j+int(d>0))%3)
        finish('Passenger'+str(j)+str(d),(x,d*.44,1.675))
for x in [-1.45,1.49]:
    for d in [-1,1]:
        def axle(y):return (x,d*y,.498)
        for y,r,c in [(1.134,.488,'201e1e'),(1.15,.312,'ae9e77'),(1.17,.223,steel),(1.19,.102,'b79c70')]:
            rod(axle(.806),axle(y),r,c,n=22)
        for j in range(18):
            a=2*pi*j/18
            box(x+.484*sin(a),d*.968,.498+.484*cos(a),.096,.331,.047,'302b28',(0,a,0))
        for j in range(7):
            a=2*pi*j/7
            orb(x+.16*cos(a),d*1.181,.498+.16*sin(a),.031,.036,.031,'d6c39a',n=8)
        finish('Wheel'+str(int(x))+str(d),axle(.96),False)
# Tapered, curved blades grow from fixed crowns. Bend applied by the
# renderer in local space, with wind phase derived from world position.
for j in range(84):
    a=random.random()*6.28
    h=random.uniform(.25,1.03)
    lean=random.uniform(.12,.61)
    c=random.choice(['798020','96a033','af9522','658029','c2ad3c','625c18'])
    startx,starty=random.uniform(-.29,.29),random.uniform(-.18,.18)
    baseheight=random.uniform(-.066,.066)
    for i in range(6):
        f=i/5
        w=(1-f)*.022+.001
        for s in [-1,1]:
            add((startx+lean*cos(a)*f*f+s*w*sin(a),starty+lean*sin(a)*f*f-s*w*cos(a),h*f+baseheight),c,.25+1.2*f)
        k=len(verts)
        if i:faces.append((k-4,k-3,k-1,k-2))
    if j%11==0:orb(startx+lean*cos(a),starty+lean*sin(a),h,.027,.028,.092,'deb466',.26,8)
finish('Sedge')
for j in range(11):
    x,y,z=random.uniform(-.44,.44),random.uniform(-.2,.2),random.uniform(.57,1.)
    rod((0,0,0),(x,y,z),.018,'67451a',.005,n=6)
    for i in range(17):
        u=.45+.55*random.random()
        angle=random.random()*pi
        orb(x*u+.058*sin(i),y*u+.043*cos(i),z*u,.078,.044,.029,random.choice(['617017','849425','a9ac2e','4c6120']),angle,6)
finish('Thorn')


# A live flat-topped thorn tree with independent, layered sunlit crowns.
rod((0,0,0),(-.044,0,.245),.031,'4e2f19',.018)
rod((-.044,0,.24),(-.019,0,.51),.018,'4e2f19',.023)
for i in range(4):
    rod((-.04,0,.27),(.056*cos(i*2),.038*sin(i*2),0),.007,'623c1e',.016)
for j in range(13):
    a=j*2.4
    r=.51*(j/13)**.5
    x,y,z=r*cos(a),r*sin(a),.95-r*.45+random.uniform(-.08,.06)
    elbow=(x*.51,y*.46,z-.18)
    rod((-.019,0,.43),elbow,.024,'563116',.017,n=6)
    rod(elbow,(x,y,z),.017,'604423',.009,n=6)
    for k in range(4):
        rod(elbow,(x+.111*cos(k*3),y+.11*sin(k*3),z),.006,'4e341c',.003,n=5)
    for i in range(58):
        f=random.random()
        orb(x+.151*f*cos(i),y+.18*f*sin(i),z+.044*random.uniform(-1,1),
            .053,.048,.026,random.choice(['466021','575f1d','617122','9a921d','848020']),random.uniform(-.36,.36),6)
finish('Acacia')
