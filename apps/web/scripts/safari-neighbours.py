"""First Water's grassland and wetland rigs. Run inside safari-assets.py."""
def impala():
    russet, flank, cream, ink = 'a75328', 'd9914c', 'fff4d7', '291d1b'
    # Saddle, flanks and pale belly share the same surface.
    rows=[(.89,.32,.125,cream),(.942,.511,.197,cream),(.999,.608,.228,cream),
          (1.014,.619,.231,flank),(1.12,.69,.253,flank),(1.199,.7,.255,flank),
          (1.257,.695,.244,russet),(1.38,.633,.209,russet),(1.449,.44,.124,russet),
          (1.467,.24,.063,'69301b')]
    first=len(verts)
    rings([(0,0,z,x,y) for z,x,y,_ in rows],russet,32,.08)
    for j,(_,_,_,c) in enumerate(rows):
        for i in range(32):
            cols[first+32*j+i]=tuple(v*random.uniform(.92,1.02) for v in paint(c)[:3])+(1,)
    orb(-.559,0,1.198,.206,.224,.233,cream,n=16)
    for d in (-1,1):
        # Tapered dark crescent follows the curve of each white rump patch.
        rings([(-.692,.139*d,1.029,.006,.007),(-.698,.152*d,1.092,.018,.021),
               (-.688,.171*d,1.2,.025,.022),(-.659,.166*d,1.303,.021,.017),
               (-.599,.133*d,1.387,.005,.006)],ink,12)
    finish('Impala')
    rod((-.664,0,1.4),(-.813,0,1.093),.062,cream,.029)
    rod((-.698,0,1.39),(-.85,0,1.072),.042,ink,.013)
    finish('ImpalaTail',(-.669,0,1.386))
    rings([(.42,0,1.085,.199,.162),(.5,0,1.3,.21,.186),(.564,0,1.46,.153,.133),
           (.69,0,1.703,.1,.094),(.748,0,1.81,.092,.094)],russet,20,.11)
    rod((.69,0,1.357),(.817,0,1.761),.035,flank,.061)
    orb(.814,0,1.827,.191,.137,.158,flank,.22,20)
    orb(.995,0,1.74,.176,.091,.094,russet,.49,16)
    orb(1.045,0,1.672,.13,.088,.057,cream,.38,14)
    orb(1.146,0,1.683,.053,.081,.046,ink,.48,12)
    for d in (-1,1):
        orb(.886,.116*d,1.847,.071,.021,.051,'63351b',.17,16)
        orb(.878,.12*d,1.888,.073,.014,.018,cream,.13,12)
        orb(.907,.114*d,1.802,.054,.013,.016,'efbe84',.3,14)
        orb(.901,.133*d,1.843,.034,.021,.029,ink,n=14)
        orb(.908,.152*d,1.852,.009,.005,.009,cream,n=8)
        rod((.937,.108*d,1.801),(1.037,.089*d,1.736),.014,'6c3d23',.008)
    finish('ImpalaNeck',(.481,0,1.226))
    for d in (-1,1):
        rings([(.75,.085*d,1.88,.03,.028),(.69,.158*d,1.947,.057,.062),
               (.612,.222*d,2.048,.041,.049),(.579,.257*d,2.104,.005,.006)],russet,12)
        rod((.738,.149*d,1.935),(.609,.249*d,2.081),.036,cream,.004)
        rod((.737,.174*d,1.944),(.635,.25*d,2.05),.016,'904c35',.004)
        rod((.61,.222*d,2.042),(.579,.257*d,2.109),.031,ink,.003)
        finish('ImpalaEar'+str(d),(.75,.085*d,1.88))
    # Lyre-shaped ridged horns are enabled only on the adult male.
    for d in (-1,1):
        path=[]
        for i in range(33):
            u=i/32
            r=(.044-.042*u**1.8)*(1+.12*(i%2))
            path.append((.807-.277*sin(3.51*u),d*(.062+.182*sin(2.93*u)),1.935+.689*u,r,r))
        rings(path,ink,10,.1)
    finish('ImpalaHorns',(.807,0,1.935))
    for i in range(4):
        front=i<2
        x,y=(.466 if front else -.481),(-1)**i*.14
        knee=x+(.017 if front else -.104)
        orb(x,y,1.146,.155 if front else .19,.113,.267,flank,-.12 if front else .14,16)
        rings([(knee,y,.545,.034,.032),(knee,y,.615,.043,.041),
               (x+(-.035 if front else .054),y,.871,.072,.065),
               (x,y,1.116,.123,.089)],flank,12)
        orb(knee,y,.558,.041,.04,.051,flank,n=10)
        finish('Impala'+str(i),(x,y,1.18))
        rod((knee,y,.564),(x-.022,y,.106),.033,'c68649',.025)
        if not front:orb(x-.058,y,.157,.028,.043,.061,ink,n=10)
        rod((x-.022,y,.112),(x+.014,y,.047),.029,cream,.036)
        orb(x+.033,y,.04,.067,.041,.041,ink,.16,10)
        finish('ImpalaLower'+str(i),(knee,y,.558))

def crowned_crane():
    slate,black,white,gold='647284','19202a','fff8de','f3bd45'
    orb(0,0,1.04,.446,.207,.243,slate,-.104,22)
    for i in range(5):
        orb(-.412,.048*(i-2),.909,.251,.054,.061,black,-.38+i*.029,12)
    for d in (-1,1):
        orb(-.124,d*.129,1.051,.417,.103,.183,black,-.16,18)
        orb(-.044,d*.156,1.107,.315,.087,.153,white,-.12,18)
        # Overlapping chestnut secondaries, ivory coverts and tapered shafts.
        for row in range(3):
            for i in range(9-row):
                x=-.379+.064*i+.025*row
                z=.957+.061*row+.12*(x+.36)+.044*sin(i*.38)
                y=d*(.247+.012*row-.28*(x+.08)**2)
                shade=(('83412c','a6502e','d4813f','d49344')[min(i,3)] if not row
                       else ('dfd3b6','fff9e9','faf3dc')[(i+row)%3])
                orb(x,y,z,.118-.018*row,.017,.034,shade,-.57-.042*i,14)
                rod((x-.066,y+d*.015,z-.054),(x+.046,y+d*.015,z+.041),
                    .0018,'fff2ce' if row else 'f4bd78',.003,6)
    finish('Crane')
    rings([(.241,0,1.006,.171,.148),(.322,0,1.205,.126,.118),(.387,0,1.362,.08,.083),
           (.35,0,1.531,.064,.066),(.33,0,1.664,.056,.056),(.419,0,1.79,.063,.06)],slate,16)
    finish('CraneNeck',(.254,0,1.081))
    orb(.447,0,1.821,.137,.101,.122,black,n=16)
    orb(.491,0,1.687,.048,.047,.091,'df3322',-.23,14)
    for d in (-1,1):
        orb(.425,.089*d,1.796,.085,.023,.066,white,n=12)
        orb(.393,.094*d,1.839,.043,.017,.025,'db362a',n=10)
        orb(.502,.094*d,1.843,.019,.012,.02,gold,n=8)
        orb(.504,.103*d,1.844,.011,.008,.012,black,n=8)
    rod((.541,0,1.81),(.819,0,1.773),.047,black,.004,12)
    for i in range(84):
        a=i*2.39996
        r=.194*math.sqrt((i+.4)/84)
        tip=(.299+r*cos(a),r*sin(a),2.143-3.73*r*r+.012*sin(5*a))
        rod((.362,0,1.898),tip,.008,(gold,'ffdf82','c2822c')[i%3],.004,5)
        orb(*tip,.006,.006,.009,'ffe597' if i%3 else '65381b',n=6)
    finish('CraneHead',(.407,0,1.767))
    for i in range(2):
        y=(-1)**i*.086
        rod((.024,y,1),(-.079,y,.485),.039,black,.021)
        orb(-.079,y,.485,.031,.031,.036,black,n=10)
        finish('Crane'+str(i),(.024,y,1))
        rod((-.079,y,.485),(.005,y,.031),.023,black,.018)
        for j in (-1,0,1):
            rod((.005,y,.031),(.138-.04*abs(j),y+j*.078,.006),.014,black,.005,6)
        finish('CraneLower'+str(i),(-.079,y,.485))

impala()
crowned_crane()
