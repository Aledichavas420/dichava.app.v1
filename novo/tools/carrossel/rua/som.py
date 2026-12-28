# trilha de cada vídeo: a marchinha segue o coração do boneco. python3 som.py tema -> som/tema.wav
import json,sys,os,subprocess,random,math,glob,numpy as np,mido
from scipy.signal import butter,sosfilt
T=sys.argv[1];R=json.load(open('roteiros.json'))[T];D=R['dur'];SR=44100;NS=int(D*SR);os.makedirs('som',exist_ok=True)
def linr(k,t):
    return np.interp(t,[a for a,_ in k],[b for _,b in k])
def chave(k,t):
    t=np.asarray(t,float);o=np.full(t.shape,float(k[0][1]))
    for (a,x),(b,y) in zip(k,k[1:]):
        m=(t>=a)&(t<=b);u=(t[m]-a)/(b-a);o[m]=x+(y-x)*u*u*(3-2*u)
    o[t>k[-1][0]]=k[-1][1];return o
gt=np.arange(0,D+.001,.002);gb=np.concatenate([[0],np.cumsum((linr(R['vel'],gt)[1:]+linr(R['vel'],gt)[:-1])/2*.002/.4)])
def tb(b):return np.interp(b,gb+np.arange(len(gb))*1e-9,gt)
fonte=os.environ.get('MARCHA','novo/tools/reel/marchinha.py')
src=open(fonte).read().split('# abertura')[0].replace('Q=.4;T0=5.0','Q=1.0;T0=0').replace("SO=set(map(int,sys.argv[1].split(','))) if len(sys.argv)>1 else None",'SO=None')
exec(src)
TOT=gb[-1]
CFG={'figado':(0,[('A',V),('A2',V),('B1',CO),('B2',CO)]),'bala':(2,[('B1',CO),('B2',CO),('A',V),('B1',[(CL,0,1)]),('B2',CO)]),'brigadeiro':(-2,[('B2',V),('A',[(SX,0,1.1),(CL,0,.9)]),('A2',V),('B2',CO)]),'lolo':(3,[('A2',V),('A',CO),('B1',[(CL,0,1)]),('B2',CO)]),'doce':(-4,[('A',[(CL,0,1),(PI,12,.6)]),('B1',[(CL,0,1),(SX,0,.8)]),('A2',CO),('B2',CO)]),'acelera':(5,[('A',V),('A2',CO),('B1',CO),('B2',[(CL,0,1)]),('B2',CO)]),'dicas':(1,[('B1',CO),('B2',V),('A',V),('A2',CO),('B2',CO)])}[T]
P_={'A':(A,cA),'A2':(A2,cA2),'B1':(B1,cB1),'B2':(B2,cB2)};b=0;i=0
prato(0,104)
while b<TOT+2:
    n,l=CFG[1][i%len(CFG[1])];parte(b,*P_[n],l,1.0);prato(b,84);b+=16;i+=1
fimb=TOT-1.6
# trechos em que a banda diminui: canais que ficam
CAL={'figado':[],'bala':[(14.6,21.5,{CL,CV,TU}),(21.5,26.5,{CL,SX,CV,TU,TB1})],'brigadeiro':[(19.2,27.6,{SX,CL,CV,TU})],'lolo':[(17.6,26.4,{SX,CL,CV,TU})],'doce':[(19.4,27.6,{CL,CV,TU})],'acelera':[(19.3,29,{TU,CV})],'dicas':[(24.9,29.2,{CL,CV,TU})]}[T]
m=mido.MidiFile(ticks_per_beat=480);tr=mido.MidiTrack();m.tracks.append(tr);tr.append(mido.MetaMessage('set_tempo',tempo=500000))
for c,p in PROG.items():tr.append(mido.Message('program_change',channel=c,program=p))
for c,p in PAN.items():tr.append(mido.Message('control_change',channel=c,control=10,value=p));tr.append(mido.Message('control_change',channel=c,control=7,value=VOL[c]));tr.append(mido.Message('control_change',channel=c,control=91,value=34))
L=[]
for t,on,c,p,v in ev:
    if on and t>fimb-.05:continue
    s=float(tb(min(t,TOT)))
    if on and any(a<=s<z and c not in k for a,z,k in CAL):continue
    if on and linr(R['vel'],s)<.05:continue
    L.append((s,on,c,p if c==DR else p+CFG[0],v))
for p,c in((62,TU),(65,TB1),(69,TR2),(74,TR1),(77,CL)):
    q=p+(3 if CFG[1][0][0][0]=='B' else 0)+CFG[0];s=float(tb(fimb));L+=[(s,1,c,q-(24 if c==TU else 0),112),(s+.35,0,c,q-(24 if c==TU else 0),0)]
L+=[(float(tb(fimb)),1,DR,49,118),(float(tb(fimb)),1,DR,36,120)]
L.sort(key=lambda e:(e[0],e[1]));u=0
for t,on,c,p,v in L:
    k=int(round(t*960));tr.append(mido.Message('note_on' if on else 'note_off',channel=c,note=p,velocity=v,time=max(0,k-u)));u=max(u,k)
m.save(f'som/{T}.mid')
sf=glob.glob('/usr/share/sounds/sf2/*GM.sf2')[0]
subprocess.run(['fluidsynth','-ni','-g','.55','-r',str(SR),'-T','raw','-O','float','-F',f'som/{T}.raw',sf,f'som/{T}.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
x=np.fromfile(f'som/{T}.raw',np.float32).reshape(-1,2).astype(float);x=np.pad(x,((0,max(0,NS-len(x))),(0,0)))[:NS];os.remove(f'som/{T}.raw')
x/=np.percentile(np.abs(x),99.7)+1e-9
t=np.arange(NS)/SR
# balanço de afinação
w=chave(R['wow'],t);d=w*(.0052*np.sin(2*np.pi*.85*t)+.0016*np.sin(2*np.pi*2.3*t));ix=np.clip(np.arange(NS)+d*SR,0,NS-1);x=np.stack([np.interp(ix,np.arange(NS),x[:,c]) for c in(0,1)],1)
# abafado
a=chave(R['abafa'],t)[:,None];lp=sosfilt(butter(4,420,'low',fs=SR,output='sos'),x,axis=0);mid=sosfilt(butter(2,1400,'low',fs=SR,output='sos'),x,axis=0)
x=x*np.clip(1-a*1.6,0,1)+mid*np.clip(1-np.abs(a-.5)*2.2,0,1)*.9+lp*np.clip(a*1.5-.45,0,1)*1.25
vel=linr(R['vel'],t);par=np.convolve((vel<.05).astype(float),np.ones(400)/400,'same');x*=(1-par)[:,None];x*=.62
y=np.zeros((NS+SR*4,2))
def poe(s,q,g=1,pan=0):
    i=int(s*SR);n=min(len(q),len(y)-i);l=g*math.cos((pan+1)*math.pi/4)*1.414;r=g*math.sin((pan+1)*math.pi/4)*1.414;y[i:i+n,0]+=q[:n]*l;y[i:i+n,1]+=q[:n]*r
rg=np.random.default_rng(5);tt=lambda d:np.arange(int(d*SR))/SR;ru=lambda d:rg.standard_normal(int(d*SR))
bp=lambda q,a,b,o=2:sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),q)
def tum(g=1,f=52):
    q=tt(.28);return g*np.sin(2*np.pi*(f*q+18*(1-np.exp(-q*30))/30*1.0))*np.exp(-q*13)*np.minimum(1,q*400)
# coração: mais presente quando a música abafa
for k in range(int(TOT)):
    s=float(tb(k));
    if linr(R['vel'],s)<.05:continue
    g=.10+.62*float(chave(R['abafa'],np.array([s]))[0]);poe(s,tum(),g);poe(s+.16/max(.6,min(1.5,linr(R['vel'],s))),tum(.7,46),g)
# respiração
rs=linr(R['resp'],t);fa=np.cumsum(rs)/SR;ar=.5-.5*np.cos(2*np.pi*fa);dar=np.abs(np.gradient(ar))*SR;br=bp(ru(D),350,1500)[:NS];br*=dar/(dar.max()+1e-9)*(.02+.30*chave(R['abafa'],t));y[:NS]+=br[:,None]*.8
def sn(f,d,k=6,h=((1,1),(2.01,.4),(3.0,.18))):
    q=tt(d);return sum(g*np.sin(2*np.pi*f*r*q) for r,g in h)*np.exp(-q*k)*np.minimum(1,q*600)
S={
'sino':lambda:sn(1568,.9,6,((1,1),(2.76,.5),(5.4,.25)))*.5,'plim':lambda:np.concatenate([sn(988,.09),sn(1319,.6)])*.45,
'buzina':lambda:np.concatenate([np.sign(np.sin(2*np.pi*233*tt(.2)))*.13,np.sign(np.sin(2*np.pi*175*tt(.42)))*.13]),
'agua':lambda:sum(np.pad(np.sin(2*np.pi*(f*tt(.12)+900*tt(.12)**2*3))*np.exp(-tt(.12)*26),(int(p*SR),int((.7-p)*SR)))[:int(.8*SR)] for f,p in((420,0),(560,.11),(480,.2),(700,.32),(610,.44)))*.5,
'estouro':lambda:ru(1.6)*np.exp(-tt(1.6)*4)*.30+np.pad(tum(1.4,44),(0,int(1.6*SR)-len(tum())))[:int(1.6*SR)],
'pof':lambda:bp(ru(.35),150,900)*np.exp(-tt(.35)*16)*1.4,'nhac':lambda:np.concatenate([bp(ru(.09),700,3800)*np.exp(-tt(.09)*20),np.zeros(3500),bp(ru(.12),500,3000)*np.exp(-tt(.12)*22)])*1.3,
'tique':lambda:bp(ru(.05),1800,4200)*np.exp(-tt(.05)*90)*3,'sopro':lambda:bp(ru(1.3),300,2600)*np.sin(np.pi*tt(1.3)/1.3)**2*.45,
'faisca':lambda:np.concatenate([np.sin(2*np.pi*(700*tt(.22)+2600*tt(.22)**2))*.12*tt(.22)/.22,bp(ru(.7),300,6000)*np.exp(-tt(.7)*8)*.9]),
'corte':lambda:np.pad(tum(1.6,40),(0,SR//2)),'tum':lambda:tum(1.3),
'alavanca':lambda:np.concatenate([bp(ru(.05),900,3000)*2*np.exp(-tt(.05)*60),np.zeros(4200),tum(1.0,90)+bp(ru(.28),300,1800)*np.exp(-tt(.28)*30)]),
'solta':lambda:np.sin(2*np.pi*(620*tt(1.0)-260*tt(1.0)**2))*np.exp(-tt(1.0)*2.6)*.3,
'sirene':lambda:np.sin(2*np.pi*np.cumsum(np.where((tt(2.8)%.9)<.45,720,560))/SR)*.11*np.minimum(1,tt(2.8)*2)*np.minimum(1,(2.8-tt(2.8))*1.2),
'abre':lambda:np.concatenate([bp(ru(.3),400,2400)*(tt(.3)/.3)**2*.7,bp(ru(.3),120,700)*np.exp(-tt(.3)*16)*1.6]),
'corta':lambda:sum(np.pad(bp(ru(.1),900,3500)*np.exp(-tt(.1)*32),(int(p*SR),int((1.1-p)*SR)))[:int(1.15*SR)] for p in(0,.42,.84))*1.7,
'lapis':lambda:bp(ru(1.9),2500,7000)*(.5+.5*np.sign(np.sin(2*np.pi*7*tt(1.9))))*.35,
'fecha':lambda:np.concatenate([bp(ru(.2),500,2600)*np.exp(-tt(.2)*12)*1.1])}
for s,k in R['sons']:poe(s,S[k](),.8,.12*((hash(k)%3)-1) if 0 else 0)
o=x+y[:NS];o*=(1-.0*par)[:,None];e=np.minimum(1,t/.05)*np.minimum(1,(D-t)/.35);o*=e[:,None]
r=np.sqrt(np.mean(o[o.any(1)]**2));o=np.tanh(o*(.155/r))*.94
import wave
f=wave.open(f'som/{T}.wav','wb');f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((o*32767).astype('<i2').tobytes());f.close();print(T,D,round(20*math.log10(np.sqrt(np.mean(o**2))),1),'dB', 'batidas',round(TOT))
