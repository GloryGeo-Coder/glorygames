"""Render original race effects and two looping scores. Requires numpy and ffmpeg or imageio-ffmpeg."""
import hashlib, json, shutil, subprocess, wave
from pathlib import Path
import numpy as np

out=Path(__file__).resolve().parents[1]/'apps/web/public/games/high-spead-racer/assets/audio/racing'
manifest=out/'audio.json'
meta=json.loads(manifest.read_text())
tracks={x['file']:x for x in meta['tracks']}
sr=44100
tau=2*np.pi
rng=np.random.default_rng(1984)
def clock(s):return np.arange(round(sr*s))/sr
def hz(n):return 440*2**((n-69)/12)
def noise(t,lo,hi):
    f=np.fft.rfftfreq(len(t),1/sr)
    a=np.fft.irfft(np.fft.rfft(rng.normal(size=len(t)))*(1-np.exp(-(f/lo)**2))*np.exp(-(f/hi)**2),len(t))
    return a/(a.std()+1e-8)
def write(name,a):
    if a.ndim==1:a=np.stack([a,a],axis=1)
    a=a-a.mean(axis=0)
    a=np.tanh(a/(a.std()*3.4))
    a*=.84/np.max(np.abs(a))
    pcm=(a*32767).astype('<i2').tobytes()
    path=out/name
    if name.endswith('.mp3'):
        exe=shutil.which('ffmpeg')
        if not exe:
            import imageio_ffmpeg
            exe=imageio_ffmpeg.get_ffmpeg_exe()
        subprocess.run([exe,'-loglevel','error','-y','-f','s16le','-ar',str(sr),'-ac','2','-i','-','-b:a','128k',str(path)],input=pcm,check=True)
    else:
        with wave.open(str(path),'wb') as w:
            w.setparams((2,2,sr,0,'NONE',''));w.writeframes(pcm)
    tracks[name]=dict(file=name,seconds=round(len(a)/sr,4),bytes=path.stat().st_size,peak=.84,
        rms=round(float(np.sqrt(np.mean(a*a))),4),sha256=hashlib.sha256(path.read_bytes()).hexdigest())
def effects():
    t=clock(1.6)
    # Periodic exhaust impulses with unequal firing strength, intake resonance and combustion jitter.
    for high,key in [(False,'engine_low'),(True,'engine_high')]:
        base=100 if not high else 200
        bank=np.zeros(len(t))
        for i in range(round(base*1.6)):
            k=round(i*sr/base+rng.normal()*2)
            bank[k%len(t)]=[1,.69,.91,.58,.94,.82,.62,.8][i%8]*rng.uniform(.91,1.09)
        wavelet=(np.exp(-t*480)-np.exp(-t*4900))-.14*np.sin(tau*152*t)*np.exp(-t*250)
        f=np.fft.rfftfreq(len(t),1/sr)
        response=.25+1.6*np.exp(-((f-128)/85)**2)+.78*np.exp(-((f-380)/160)**2)+(2.2 if high else .58)*np.exp(-((f-950)/430)**2)
        v=np.fft.irfft(np.fft.rfft(bank)*np.fft.rfft(wavelet)*response)
        v=np.tanh((v-v.mean())*1.9)+noise(t,120,1850)*(.074 if high else .052)
        v+=.12*np.sin(tau*base*.5*t)+.065*np.sin(tau*(base*4+1.25)*t)
        write(key+'.wav',v)
    write('road_air.wav',noise(t,45,350)+.26*noise(t,630,3900))
    write('nitro_air.wav',noise(t,120,2500)+.24*noise(t,2500,9500)+.10*np.sin(tau*845*t+2*np.sin(tau*5*t)))
    grit=.18*noise(t,130,800)
    for _ in range(440):
        u=clock(.016);k=rng.integers(len(t)-len(u));grit[k:k+len(u)]+=rng.uniform(.1,1.5)*np.exp(-u*320)*rng.normal(size=len(u))
    write('gravel.wav',grit)
    write('tyres.wav',noise(t,800,2600)*.35+np.sin(tau*645*t+6*np.sin(tau*9.375*t))+.46*np.sin(tau*972.5*t+9*np.sin(tau*6.25*t)))
    for key,dur in [('gear_shift',.32),('impact',1.04),('pass_whoosh',.55),('pickup',.61),('finish',1.95)]:
        t=clock(dur)
        if key=='gear_shift':
            v=sum((np.sin(tau*143*u)+.64*noise(t,400,2900))*np.exp(-u*58)*(u>0) for u in [t,t-.075])
        elif key=='impact':
            v=2*np.sin(tau*(46*t+2.8*(1-np.exp(-t*35))))*np.exp(-8*t)+noise(t,60,3100)*np.exp(-14*t)
            for f in [227,486,1170,1920]:
                v+=.18*np.sin(tau*f*t)*np.exp(-t*13)
            for _ in range(45):
                u=t-rng.uniform(.04,.53);v+=(u>0)*np.exp(-np.maximum(u,0)*110)*np.sin(tau*rng.uniform(600,4000)*u)*.24
        elif key=='pass_whoosh':
            v=(noise(t,110,1350)+.38*np.sin(tau*(232*t-126*t*t)))*np.sin(np.pi*t/dur)**2
        else:
            v=np.zeros(len(t))
            for i,n in enumerate([76,83] if key=='pickup' else [50,57,62,66,69,74]):
                u=np.maximum(0,t-i*.082)
                v+=(1-np.exp(-u*300))*np.exp(-u*(8 if key=='pickup' else 3.4))*(np.sin(tau*hz(n)*u)+.29*np.sin(tau*hz(n)*2.01*u))
        write(key+'.wav',v*np.minimum(1,t*700)*np.minimum(1,(dur-t)*36))

def score(name,bpm,roots,melody):
    # 16 bars. Low strings, answering horns, timpani, rising eighths and a final turnaround.
    beat=60/bpm
    mix=np.zeros((round(64*beat*sr),2))
    def put(b,a,pan=0):
        k=round(b*beat*sr)%len(mix);v=a[:,None]*np.sqrt([1-pan,1+pan])
        n=min(len(v),len(mix)-k);mix[k:k+n]+=v[:n];mix[:len(v)-n]+=v[n:]
    def section(b,n,length,gain,pan,horn=False):
        t=clock(length*beat+.24);f=hz(n)
        env=(1-np.exp(-t*(19 if horn else 42)))*np.exp(-np.maximum(0,t-length*beat)*19)
        y=np.zeros(len(t))
        for detune in [.995,1.003,1]:
            phase=tau*f*detune*t+.09*np.sin(tau*5.1*t)+rng.uniform(0,tau)
            for h in range(1,8 if horn else 5):
                y+=np.sin(h*phase)*(1 if h==1 else (1.45 if horn else .77)/h)
        put(b,y*env*gain/2,pan)
    for bar,root in enumerate(roots*2):
        b=4*bar;lift=bar>=8
        third=3 if root%12 in (2,9,7) and root%12!=9 else 4
        section(b,root,3.85,.42,0)
        section(b,root+19,3.8,.22,.42)
        section(b+.02,root+24+third,3.75,.18,-.45)
        for i,iv in enumerate([12,19,24,19,12,24+third,24,19]):
            section(b+i/2,root+iv,.28,.34 if i%2==0 else .22,(-1)**i*.44)
        n=melody[bar%8]
        section(b,n,1.35,.38,-.13,True)
        section(b+1.5,n+2,.42,.30,-.13,True)
        section(b+2,melody[(bar+1)%8],1.72,.39,.18,True)
        if lift:section(b,n+12,1.95,.21,.35)
        for j in ([0,1.5,2,3,3.5] if lift else [0,1.5,2]):
            t=clock(.82)
            put(b+j,(np.sin(tau*(49*t+2.2*(1-np.exp(-t*39))))+.29*noise(t,55,830)*np.exp(-t*24))*np.exp(-t*6)*(.94 if j==0 else .63))
        for j in ([1,3,3.25,3.5,3.75] if bar%4==3 else [1,3]):
            t=clock(.27);put(b+j,.35*(noise(t,800,6200)+np.sin(tau*182*t))*np.exp(-t*18),.18)
        if bar%4==0:
            t=clock(1.95);put(b,.23*noise(t,3400,12000)*np.exp(-t*2.6),-.3)
        if bar%4==3:
            t=clock(beat*2);put(b+2,.22*noise(t,550,4200)*(t/t[-1])**2,-.36)
    dry=mix.copy()
    for delay,level in [(.056,.16),(.113,.11),(.234,.08),(.45,.052)]:
        mix+=level*np.roll(dry[:,::-1],round(delay*sr),axis=0)
    write(name+'.mp3',mix)
if __name__=='__main__':
    effects()
    score('pursuit',120,[38,34,41,36,38,34,43,33],[62,65,69,67,69,70,67,64])
    score('summit',128,[43,38,34,36,43,41,36,38],[67,69,70,72,74,72,67,69])
    meta['tracks']=list(tracks.values())
    manifest.write_text(json.dumps(meta,indent=2)+'\n')
