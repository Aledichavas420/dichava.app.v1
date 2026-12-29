# trilha do vídeo do painel: violão, marimba e contrabaixo, composição própria. sai som/mesa.wav (34 s)
import numpy as np,mido,subprocess,glob,os,random
from scipy.signal import butter,sosfilt
random.seed(4);D=34;SR=44100;N=D*SR;B=.625;os.makedirs('som',exist_ok=True)   # 96 bpm: 13 compassos de 2,5 s
ev=[]
def n(t,d,c,p,v):ev.extend([(t+random.uniform(0,.008),1,c,p,int(v+random.uniform(-6,6))),(t+d,0,c,p,0)])
AC=[('C',[52,55,59,64],36),('Am',[52,55,60,64],33),('Dm',[53,57,60,65],38),('G',[53,55,59,62],31)]
VI,MA,BX,CL,EP=0,1,2,3,4
SEQ=[0,1,2,3,0,1,2,3,0,1,2,3,0]
MEL={3:[(0,67),(1,71),(1.5,72),(2.5,74),(3,71)],4:[(0,72),(1.5,71),(2,67),(3,64)],5:[(.5,69),(1,72),(2,71),(3,69)],6:[(0,65),(1,69),(1.5,72),(2.5,69),(3,65)],7:[(0,67),(1,71),(2,69),(3,67)],8:[(0,64),(.5,67),(1.5,72),(3,71)],9:[(0,69),(1,67),(2,64)],10:[(0,65),(1.5,69),(3,72)],11:[(0,71),(2,67)]}
for b,s in enumerate(SEQ):
    t0=b*4*B;_,ch,bx=AC[s];cedo=b<2
    if b==12:
        for i,p in enumerate([48,55,60,64,67,72]):n(t0+i*.07,3.4,VI,p,66)
        n(t0,3.3,BX,36,78);n(t0+.45,2.5,MA,84,52);continue
    if cedo:  # mesa bagunçada: marimba miúda, tropeçando
        for i in range(8):n(t0+i*B/2,.2,MA,[60,64,67,71,72,67,64,62,57,60,64,67,69,64,60,59][i+8*b]+12*(i%5==4),54+10*(i%3==0))
        n(t0,.5,BX,bx+12,66);n(t0+2.5*B,.3,BX,bx+12,56);continue
    # violão em batida de bossa leve
    for u in(0,1.5,2.5,3.5)if b%2 else(0,1,2.5,3):
        for j,p in enumerate(ch):n(t0+u*B+j*.012,B*.85,VI,p,58 if u else 66)
    n(t0,B*1.3,BX,bx,80);n(t0+1.5*B,B*.4,BX,bx+7,62);n(t0+2*B,B*1.3,BX,bx+7 if b%2 else bx,74)
    for i in range(8):n(t0+i*B/2,.1,9,70,34+16*(i%2))
    for u in(1,3):n(t0+u*B,.1,9,76 if b>9 else 37,34)
    for u,p in MEL.get(b,[]):
        n(t0+u*B,B*1.1,MA if b<9 else EP,p+(12 if b<9 else 0),70 if b<9 else 62)
        if b in(6,7,8):n(t0+u*B,B*1.2,CL,p,54)
m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000))
for c,p,pan,vol in((VI,24,44,104),(MA,12,84,100),(BX,32,64,112),(CL,71,74,84),(EP,4,58,104)):
    tr.append(mido.Message('program_change',channel=c,program=p))
    for a,v in((10,pan),(7,vol),(91,42)):tr.append(mido.Message('control_change',channel=c,control=a,value=v))
ev.sort(key=lambda e:(e[0],e[1]));u=0
for t,on,c,p,v in ev:
    k=int(round(t*960));tr.append(mido.Message('note_on'if on else'note_off',channel=c,note=p,velocity=max(0,min(127,v)),time=max(0,k-u)));u=max(u,k)
m.save('som/mesa.mid')
subprocess.run(['fluidsynth','-ni','-g','.6','-r',str(SR),'-T','raw','-O','float','-F','som/mesa.raw',glob.glob('/usr/share/sounds/sf2/*GM.sf2')[0],'som/mesa.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
x=np.fromfile('som/mesa.raw',np.float32).reshape(-1,2).astype(float);os.remove('som/mesa.raw');x=np.pad(x,((0,max(0,N-len(x))),(0,0)))[:N];x*=.5/(np.percentile(np.abs(x),99.7)+1e-9)
rg=np.random.default_rng(3);tt=lambda d:np.arange(int(d*SR))/SR;ru=lambda d:rg.standard_normal(int(d*SR));bp=lambda q,a,b:sosfilt(butter(2,[a,b],'band',fs=SR,output='sos'),q)
y=np.zeros((N+4*SR,2))
def poe(s,q,g=1,p=0):
    i=int(s*SR);y[i:i+len(q),0]+=q*g*(1-p*.5);y[i:i+len(q),1]+=q*g*(1+p*.5)
papel=lambda:bp(ru(.22),900,5200)*np.exp(-tt(.22)*22)*(1+.6*np.sign(np.sin(2*np.pi*31*tt(.22))))
baque=lambda:np.sin(2*np.pi*80*tt(.2))*np.exp(-tt(.2)*28)
bolha=lambda f:np.sin(2*np.pi*(f*tt(.13)+900*tt(.13)**2))*np.exp(-tt(.13)*20)*np.minimum(1,tt(.13)*300)
sino=lambda f,d:sum(g*np.sin(2*np.pi*f*r*tt(d)) for r,g in((1,1),(2.01,.35),(3,.15)))*np.exp(-tt(d)*6)*np.minimum(1,tt(d)*500)
vento=lambda d:bp(ru(d),300,2400)*np.sin(np.pi*tt(d)/d)**2
for t in(.45,.7,.8,.95,1.05,1.25,1.35,1.45,1.6,1.65,1.9,2.1,2.3):poe(t,papel(),.20,rg.uniform(-.7,.7))
for t in(.45,2.05,2.35):poe(t,baque(),.45)
for i,t in enumerate((2.35,2.75,3.2)):poe(t,bolha(520+i*110),.26,[-.4,.4,0][i])
for t in(2.7,3.6,5.2):
    z=np.sin(2*np.pi*165*tt(.32))*(.5+.5*np.sign(np.sin(2*np.pi*26*tt(.32))))*np.minimum(1,(.32-tt(.32))*20);poe(t,z,.05)
poe(4.2,vento(.9),.22)
for i in range(12):poe(5.05+i*.12,vento(.5),.12,rg.uniform(-.6,.6));poe(5.85+i*.11,bolha(480+i*45),.09)
poe(7.0,np.concatenate([sino(784,.1),sino(1175,.9)]),.16)
for t in(12.0,15.6,19.2,22.8):poe(t-.05,vento(.55),.20);poe(t+.35,sino(1175,.6),.07)
for i in range(4):poe(8.55+i*.28,bolha(420+i*60),.10,-.5+i*.33)
for i in range(5):poe(12.65+i*.2,papel(),.15,-.5+i*.25)
poe(16.3,papel(),.24);poe(16.4,baque(),.3)
for t,f in((19.9,560),(20.5,680)):poe(t,bolha(f),.22)
for k,q in enumerate((1,2,3,2,4)):
    for j in range(q):poe(23.6+k*.16+j*.07,sino(2093+j*160,.35),.055,-.5+k*.25)
poe(28.55,baque(),.7);poe(28.55,papel(),.12)
c=bp(ru(.05),1500,5000)*np.exp(-tt(.05)*90);poe(28.92,c,1.3);poe(28.98,c,.7);poe(29.8,papel(),.2)
z=x+y[:N];z=np.tanh(z*1.15)/1.15;fa=np.minimum(1,(D-np.arange(N)/SR)/1.2)[:,None];z*=fa;z[:200]*=np.linspace(0,1,200)[:,None]
import wave
w=wave.open('som/mesa0.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((np.clip(z/np.abs(z).max()*.95,-1,1)*32767).astype('<i2').tobytes());w.close()
subprocess.run('ffmpeg -v error -y -i som/mesa0.wav -af loudnorm=I=-15:TP=-1.5:LRA=11 -ar 44100 som/mesa.wav',shell=True,check=True)
