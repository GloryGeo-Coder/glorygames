"""Reed Bank Rescue. Interlocking woven hurdles and a painted staff gauge."""
start()
for x in (-.88,0,.88):
    h=.91+.07*sin(14*x)
    rod((x,0,-.17),(x,.015,h),.065,'67391f',.057)
    rod((x,.015,h),(x,.015,h+.03),.057,'e1a362')
    for z in (.17,.21,.65,.69):
        rod((x,0,z),(x,0,z+.032),.079,'f8cb76')
for j in range(9):
    z=.04+j*.072
    def weave(i):
        return (i*.11,.079*cos(i*pi/8+j*pi),z+.014*sin(i*.56+j))
    for i in range(-9,9):
        rod(weave(i),weave(i+1),.039,['98512c','b46a34','ca8442','8b4522'][j%4],n=6)
for x in (-.79,.51,-.26):
    orb(x,-.105,.021,.22,.15,.104,'85674b',.2,10)
finish('BankHurdle')
box(0,0,.82,.19,.13,1.79,'5d351d')
box(0,-.081,.79,.18,.038,1.49,'f8e3ac')
for j in range(15):
    box(-.024*(j%2),-.107,.12+j*.096,.159-.05*(j%2),.024,.046,'be4020' if j>9 else '124940')
box(0,0,1.74,.25,.2,.11,'ef8e2e')
finish('BankGauge',smooth=False)
