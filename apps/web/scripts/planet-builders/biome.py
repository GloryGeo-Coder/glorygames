"""Blender procedural texture workshop. No external images or services."""
from pathlib import Path
import bpy
import numpy as np
out=Path(__file__).resolve().parents[2]/"public/games/planet-builders"
rand=np.random.default_rng(819)
def sat(x): return np.clip(x,0,1)
def fade(x):
    s=sat(x)
    return s*s*(3-2*s)
def noise(x,y,n=512):
    g=rand.random((n,n),dtype='f')
    u,v=np.floor(x).astype('i'),np.floor(y).astype('i')
    a,b=fade(x-u),fade(y-v)
    return ((1-a)*g[v%n,u%n]+a*g[v%n,(u+1)%n])*(1-b)+((1-a)*g[(v+1)%n,u%n]+a*g[(v+1)%n,(u+1)%n])*b
def fb(x,y,k=5):
    return sum(noise(x*2**i,y*2**i)*.54**i for i in range(k))*.47
def mix(a,b,f):return np.array(a,dtype='f')+(np.array(b,dtype='f')-a)*sat(f)[...,None]
def paint(name,c):
    h,w,_=c.shape
    im=bpy.data.images.new(name,w,h,alpha=False,float_buffer=True)
    rgba=np.ones((h,w,4),'f')
    rgba[:,:,:3]=sat(c/255)**2.2
    im.pixels.foreach_set(rgba.ravel());im.update()
    im.file_format='JPEG'
    im.filepath_raw=str(out/(name+'.jpg'))
    bpy.context.scene.render.image_settings.quality=95
    im.save()
    im.pack()
    print(name,im.size[:])
def heavens():
    # Cylindrical azimuth/elevation, lower edge first. The ring plane
    # crosses the gas giant, so only the near half obscures its limb.
    y,x=np.mgrid[-.32:1.05:1024j,-np.pi:np.pi:4096j].astype('f')
    a=fb(np.cos(x)*4,np.sin(x)*4+y*10)
    sky=mix([255,215,152],[65,165,215],(y+.015)*4)
    sky=mix(sky,[5,24,64],(y-.16)*1.8)
    sun=np.sqrt((x+.61)**2+(y-.18)**2)
    sky+=np.exp(-sun[...,None]*3.4)*[255,143,46]
    sky+=np.exp(-sun[...,None]*27)*[255,255,190]
    sky+=((rand.random(x.shape)>.9992)*sat(y*4)*rand.uniform(0,150,x.shape))[...,None]
    for cx,cy,r in [(-.285,.137,.043),(.31,.235,.185),(-1.9,.32,.087)]:
        u,v=(x-cx)/r,(y-cy)/r
        X=u*.957+v*.29
        Y=v*.957-u*.29
        d=np.hypot(X,Y)
        z=np.sqrt(sat(1-d*d))
        edge=fade((1.007-d)*100)
        t=Y*.87+z*.45+.06*a
        band=fb(t*15+noise(X*2,t*9)*.22,X*1.3,4)
        diffuse=sat(-.77*X+.43*Y+.09*z)
        water=mix([19,62,104],[255,217,161],diffuse**.68)
        water+=((band-.5)*1.6*diffuse**.37)[...,None]*[148,109,95]
        water+=((1-z)**4)[...,None]*[68,135,170]
        if r>.15:
            dr=np.hypot(X,Y/.165)
            bands=sat(.28+.28*np.sin(dr*153)+.39*np.sin(dr*69)+.48*np.sin(dr*392))
            rings=fade((dr-1.22)*24)*fade((2.21-dr)*49)*(1-.88*fade((dr-1.77)*65)*fade((1.86-dr)*65))*(.35+.45*bands)
            rings+=fade((dr-2.28)*70)*fade((2.34-dr)*70)*.29
            sky=mix(sky,[255,238,185],rings*sat(.9-X*.18))
        sky=mix(sky,water,edge*.89)
        sky+=np.exp(-np.abs(d-1)*40)[...,None]*[26,67,105]
        if r>.15:sky=mix(sky,[255,235,192],rings*edge*(Y<0))
    # Lit cumulus banks with broken, feathered edges.
    for freq,base in [(6,.084),(11,.035)]:
        f=fb(x*freq,y*freq*1.6,7)
        field=f-(y-base)*2.7-.36+.2*(a-.5)
        opacity=fade(field*9)*fade((y+.06)*15)
        light=sat(.75+(y-base)*3-.63*f+np.maximum(0,np.roll(f,-6,axis=0)-f)*6)
        cl=mix([88,116,150],[255,248,215],light)
        cl+=np.exp(-sun[...,None]*3)*[120,55,25]
        sky=mix(sky,cl,opacity*.96)
    # Fade the panorama seam over open sky opposite the landing site.
    for i in range(48):sky[:,i]=mix(sky[:,-1],sky[:,i],np.float32(i/48))
    paint('helios',sky+rand.normal(0,.78,x.shape)[...,None])
def mineral():
    y,x=np.mgrid[:1024,:1024].astype('f')/1024
    def tile(f):
        return sum(noise(x*f*2**i,y*f*2**i,f*2**i)*.54**i for i in range(6))*.47
    h=tile(6); v=tile(22)
    grain=rand.normal(0,1,x.shape)
    h+=v*.25+.043*grain
    # Height / striations / grain, sampled at multiple scales in the surface shader.
    paint('regolith',np.stack([h*.84,v,sat(.5+grain*.18)],axis=-1)*255)
if __name__=="__main__":
    heavens();mineral()
