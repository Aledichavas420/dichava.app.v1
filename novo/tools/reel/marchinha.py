# Marchinha original para bandinha, no tempo das cenas do vídeo. Gera marchinha.mid (fluidsynth + FluidR3_GM)
import mido,random
random.seed(7);Q=.4;T0=5.0;TB=1.62;TF=43.4;Z=48.95
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nn(s):
    a=N[s[0]];i=1
    if s[1]=='#':a+=1;i=2
    elif s[1]=='b':a-=1;i=2
    return a+12*(int(s[i:])+1)
CH={'Dm':[2,5,9],'A7':[9,1,4,7],'Gm':[7,10,2],'E7':[4,8,11,2],'C7':[0,4,7,10],'F':[5,9,0],'F7':[5,9,0,3],'Bb':[10,2,5],'G7':[7,11,2,5]}
BX={'Dm':(38,33),'A7':(33,40),'Gm':(43,38),'E7':(40,35),'C7':(36,43),'F':(41,36),'F7':(41,36),'Bb':(34,41),'G7':(43,38)}
ev=[]
def nota(c,p,t,d,v,j=.006):
    t=max(0,t+random.gauss(0,j));v=max(1,min(127,int(v+random.gauss(0,3))));ev.append((t,1,c,p,v));ev.append((t+d,0,c,p,0))
TR1,TR2,SX,CL,PI,TB1,TB2,TU,CV,DR,TR3,TBS=0,1,2,3,4,5,6,7,8,9,10,11
PROG={TR1:56,TR2:56,SX:65,CL:71,PI:72,TB1:57,TB2:57,TU:58,CV:25,TR3:61,TBS:57}
PAN={TR1:50,TR2:80,SX:40,CL:90,PI:100,TB1:28,TB2:36,TU:64,CV:98,DR:64,TR3:64,TBS:30}
VOL={TR1:108,TR2:84,SX:84,CL:78,PI:62,TB1:104,TB2:98,TU:114,CV:92,DR:120,TR3:62,TBS:88}
def abaixo(p,ch):
    for q in range(p-3,p-10,-1):
        if q%12 in CH[ch]:return q
    return p-12
def acorde(ch,lo):return sorted(next(q for q in range(lo,lo+12) if q%12==x) for x in CH[ch])[:3]
import sys
SO=set(map(int,sys.argv[1].split(','))) if len(sys.argv)>1 else None
def melodia(txt,t,chs,lead,forte=1.0,seg=True):
    x=txt.split();b=0;out=[]
    for i in range(0,len(x),2):
        d=float(x[i+1])
        if x[i]!='r':out.append((nn(x[i]),b,d))
        b+=d
    for p,b0,d in out:
        ch=chs[min(int(b0//2),len(chs)-1)];tt=t+b0*Q;du=d*Q*(.82 if d>=1 else .7);ac=8 if b0%2==0 else (4 if b0%1==0 else -4);v=(92+ac)*forte
        for c,o,g in lead:nota(c,p+o,tt,du,v*g)
        if seg:nota(TR2,abaixo(p,ch),tt,du,(80+ac)*forte)
    return b
def base(t,ch,nivel=1.0,fim=False,rufo=False):
    """um compasso 2/4: tum-pá-tum-pá"""
    r,q=BX[ch];
    nota(TU,r,t,Q*.6,108*nivel);nota(TU,q,t+Q,Q*.6,108*nivel)
    A=acorde(ch,53)
    for k in(.5,1.5):
        for j,p in enumerate(A):nota([TB1,TB2,TB1][j],p,t+k*Q,Q*.26,76*nivel)
        for p in acorde(ch,64):nota(CV,p,t+k*Q,Q*.3,84*nivel,.004)
        for p in acorde(ch,64)[1:]:nota(CV,p,t+(k+.25)*Q,Q*.2,56*nivel,.004)
    bate=lambda p,b,v:nota(DR,p,t+b*Q,.12,v*nivel,.004)
    bate(36,0,112);bate(36,1,96);bate(41,1,84)
    for b,v in((0,62),(.5,108),(.75,60),(1,64),(1.25,50),(1.5,110),(1.75,66)):bate(38,b,v*.78)
    for b in(.5,1.5):bate(42,b,84);bate(54,b,80)
    for b in(0,.25,.75,1,1.25,1.75):bate(70,b,46)
    for b,p in((0,68),(.75,67),(1,67),(1.5,68)):bate(p,b,58)
    if rufo:
        for i in range(8):bate(38,1+i/8,60+i*7)
A="A4 .5 D5 .5 F5 .5 E5 .5 D5 1 A4 1 E5 .5 G5 .5 F5 .5 E5 .5 C#5 1 A4 1 A4 .5 C#5 .5 E5 .5 G5 .5 F5 1 E5 1 D5 .75 E5 .25 F5 .5 E5 .5 D5 1.5 r .5";cA="Dm Dm A7 A7 A7 A7 Dm Dm".split()
A2="D5 .5 G5 .5 Bb5 .5 A5 .5 G5 1 D5 1 A5 .5 G5 .5 F5 .5 E5 .5 D5 1 A4 1 E5 .5 F5 .5 E5 .5 D5 .5 C#5 1 E5 1 G5 .5 A5 .5 Bb5 .5 G5 .5 C6 1.5 r .5";cA2="Gm Gm Dm Dm A7 A7 C7 C7".split()
B1="A5 1 A5 .5 G5 .5 A5 1 F5 1 G5 .5 G5 .5 G5 .5 F5 .5 G5 1 E5 1 Bb5 1 Bb5 .5 A5 .5 Bb5 1 G5 1 A5 .5 Bb5 .5 A5 .5 G5 .5 F5 1 C5 1";cB1="F F C7 C7 C7 C7 F F7".split()
B2="F5 .5 F5 .5 A5 .5 C6 .5 D6 1 Bb5 1 C6 .5 Bb5 .5 A5 .5 G5 .5 A5 1 F5 1 G5 .5 A5 .5 B5 .5 A5 .5 G5 1 Bb5 1 A5 .5 G5 .5 E5 .5 G5 .5 F5 1.5 r .5";cB2="F7 Bb F F G7 C7 C7 F".split()
V=[(TR1,0,1),(SX,-12,.92)];CO=[(TR1,0,1.06),(SX,0,.8),(CL,0,.85),(TR3,-12,.8)]
def resp(t,txt,c=TBS,v=92):
    b=0
    x=txt.split()
    for i in range(0,len(x),2):
        d=float(x[i+1])
        if x[i]!='r':nota(c,nn(x[i]),t+b*Q,d*Q*.85,v)
        b+=d
def parte(t,mel,chs,lead,nivel=1.0,rufo=True,contra=None):
    melodia(mel,t,chs,lead,nivel)
    for i,ch in enumerate(chs):base(t+i*2*Q,ch,nivel,rufo=rufo and i==len(chs)-1)
    if contra:resp(t,*contra)
def prato(t,v=100,p=49):nota(DR,p,t,1.4,v,0)
# abertura: rufo que cresce, estouro, chamada de metais
for i in range(4):nota(DR,[76,77,76,77][i],[.4,.57,.74,.98][i],.1,86)
for i in range(16):nota(DR,38,.98+i*.036,.05,28+i*5,0)
prato(TB,122);nota(DR,57,TB,1.5,112);nota(DR,36,TB,.2,124);nota(DR,41,TB,.3,120)
for p in(62,65,69,74):nota(TR1 if p>65 else TB1,p,TB,.16,112,0)
for a,d in((TB+.42,.07),(TB+.56,.07),(TB+.7,.3)):nota(DR,71 if d<.1 else 72,a,d,92,0)
I=T0-8*Q+.0
FA="r 2 D5 .5 D5 .5 D5 .5 F5 .5 A5 1 F5 .5 G5 .5 E5 .5 C#5 .5 A4 .5 A5 .5";cF="Dm Dm A7 A7".split()
melodia(FA.replace('r 2 ','r 1.0 r 1.0 '),I,cF,V,1.05)
for i,ch in enumerate(cF):
    if i:base(I+i*2*Q,ch,1.0,rufo=i==3)
# doze cartões: 8 tempos cada
c=lambda n:T0+n*8*Q
parte(c(0),A,cA,V,.94);prato(c(0),84)
parte(c(2),A2,cA2,V,1.0,contra=("r 3 D4 .5 F4 .5 r 3 A3 .5 D4 .5 r 3 E4 .5 C#4 .5 r 2 C4 .5 E4 .5 G4 1",))
prato(c(4),112);parte(c(4),B1,cB1,CO,1.08,contra=("r 3 C4 .5 A3 .5 r 3 G3 .5 Bb3 .5 r 3 E4 .5 C4 .5 r 2 A3 .5 C4 .5 Eb4 1",TBS,98))
parte(c(6),B2,cB2,CO,1.08,contra=("r 3 F4 .5 D4 .5 r 3 C4 .5 A3 .5 r 2 G4 .5 F4 .5 E4 1 r 4",TBS,98))
prato(c(8),84);parte(c(8),A,cA,[(SX,0,1.12),(CL,0,.95)],.94,contra=("r 2 F5 .5 A5 .5 D6 .5 A5 .5 r 2 G5 .5 E5 .5 C#5 .5 E5 .5 r 2 A5 .5 G5 .5 E5 1 r 2 D6 .5 A5 .5 D5 .5 r .5",PI,84))
prato(c(10),112);parte(c(10),B2,cB2,CO+[(PI,12,.62)],1.1,contra=("r 3 F4 .5 D4 .5 r 3 C4 .5 A3 .5 r 2 G4 .5 F4 .5 E4 1 r 4",TBS,98))
# vista de cima: refrão e paradinha de percussão
prato(TF,116)
m8=' '.join(B1.split()[:22]);parte(TF,m8,cB1[:4],CO+[(PI,12,.62)],1.08,rufo=False)
u=TF+8*Q
for i in range(int((Z-u)/(Q/4))):
    k=i%16;t=u+i*Q/4;g=.75+.35*i/22
    if k in(0,3,6,8,10,12):nota(DR,65 if k%4 else 66,t,.1,88*g,.003)
    if k in(4,12):nota(DR,41,t,.3,116*g,.003);nota(DR,36,t,.2,110*g,.003)
    if k%2==0:nota(DR,54,t,.08,70*g,.003);nota(DR,67 if k in(2,6,14) else 68,t,.1,66*g,.003)
for a in(0,.4,.6):nota(DR,71,u+a+.1,.09,84,0)
for i in range(22):nota(DR,38,Z-.8+i*.036,.05,36+i*4,0)
# fim: última frase do refrão e o tchan-tchan
prato(Z,122);f=' '.join(B2.split()[-24:-4]+['F5','.8','r','1.2']);parte(Z,f,cB2[4:],CO+[(PI,12,.7)],1.12,rufo=False)
E_=Z+7*Q
for a,v in((E_-.0,120),(E_+Q,127)):
    for cc,ps in((TU,(41,)),(TB1,(53,57)),(TB2,(60,)),(TR2,(69,72)),(TR1,(77,)),(SX,(72,)),(CL,(81,)),(TR3,(65,)),(PI,(89,))):
        for p in ps:nota(cc,p if a==E_+Q or cc!=TU else 36,a,.16 if a==E_ else .3,v*.9,0)
    prato(a,int(v*.9));nota(DR,36,a,.3,v,0);nota(DR,38,a,.1,v*.9,0)
mid=mido.MidiFile(ticks_per_beat=480);tk=mido.MidiTrack();mid.tracks.append(tk);tk.append(mido.MetaMessage('set_tempo',tempo=500000))
for ch,p in PROG.items():tk.append(mido.Message('program_change',channel=ch,program=p,time=0))
for ch in VOL:
    tk.append(mido.Message('control_change',channel=ch,control=7,value=VOL[ch],time=0));tk.append(mido.Message('control_change',channel=ch,control=10,value=PAN[ch],time=0));tk.append(mido.Message('control_change',channel=ch,control=91,value=46 if ch!=TU else 18,time=0))
ev.sort(key=lambda e:(e[0],e[1]));last=0
assert abs(sum(map(float,m8.split()[1::2]))-8)<1e-6 and abs(sum(map(float,f.split()[1::2]))-8)<1e-6
for t,on,ch,p,v in ev:
    if SO and ch not in SO:continue
    k=int(t*960);tk.append(mido.Message('note_on' if on else 'note_off',channel=ch,note=p,velocity=v if on else 0,time=k-last));last=k
mid.save(sys.argv[2] if SO else 'marchinha.mid');print(len(ev)//2,'notas',round(max(e[0] for e in ev),2),'s')
for n,x in dict(A=A,A2=A2,B1=B1,B2=B2).items():
    s=sum(map(float,x.split()[1::2]));assert s==16,(n,s)
