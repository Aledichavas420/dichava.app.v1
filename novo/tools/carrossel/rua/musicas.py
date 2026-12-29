# músicas originais, uma por lugar. O motor (nota, acorde, abaixo, base, melodia) vem de marchinha.py com Q=1
AGOGO,CUICA=14,15
def ch_ac(ch,lo):return sorted(next(q for q in range(lo,lo+12) if q%12==x) for x in CH[ch])[:3]
CH.update({'Am':[9,0,4],'E7':[4,8,11,2],'D7':[2,6,9,0],'G':[7,11,2],'C':[0,4,7],'Em':[4,7,11],'B7':[11,3,6,9],'D':[2,6,9]})
BX.update({'Am':(33,40),'E7':(40,35),'D7':(38,33),'G':(43,38),'C':(36,43),'Em':(40,35),'B7':(35,42),'D':(38,33)})
def mel(txt,t,lead,v=96,leg=.85,k=1.0):
    b=0;x=txt.split()
    for i in range(0,len(x),2):
        d=float(x[i+1])*k
        if x[i]!='r':
            for c,o,g in lead:nota(c,nn(x[i])+o,t+b,d*leg,(v+(7 if b%2==0 else 0))*g)
        b+=d
    return b
dr=lambda p,t,v,d=.12:nota(DR,p,t,d,v,.004)
def fim(TOT):return TOT-1.6
# ── samba da avenida
SA="E5 .5 A5 .75 A5 .25 G5 .5 A5 .5 E5 .5 C5 1 r .5 D5 .5 E5 .5 D5 .75 B4 1.75 r .5 B4 .5 D5 .75 E5 .25 D5 .5 G#4 .5 B4 .5 D5 1 r .5 C5 .5 B4 .5 C5 .75 A4 1.75".split()
SAc="Am Am E7 E7 E7 E7 Am Am".split()
SB="A5 .75 A5 .25 G5 .5 F5 .5 A5 1 F5 1 G5 .75 G5 .25 F5 .5 E5 .5 G5 1 E5 1 F5 .75 E5 .25 D5 .5 F5 .5 E5 1 C5 1 B4 .5 D5 .5 C5 .5 B4 .5 A4 1.5 r .5".split()
SBc="F F C C Dm Am E7 Am".split()
def samba(t,ch,n=1):
    r,q=BX[ch];nota(TU,r+12 if r<36 else r,t,.8,86*n);nota(TU,q+(12 if q<36 else 0),t+1,.7,96*n)
    dr(41,t+1,122*n,.5);dr(36,t+1,92*n);dr(45,t,88*n,.4);dr(47,t+1.75,70*n)
    for i in range(8):dr(70,t+i*.25,(74 if i%4==0 else 46)*n);dr(38,t+i*.25,(66 if i in(1,4,6) else 34)*n)
    for i in(0,2,3,5,7):dr(75,t+i*.25,(88 if i in(0,3) else 74)*n)
    for p,b in((67,0),(68,.5),(68,.75),(67,1.25),(68,1.75)):dr(p,t+b,72*n)
    for b,p in((.25,79),(.5,78),(1.25,79),(1.75,78)):dr(p,t+b,62*n)
    for b in(0,.5,.75,1.25,1.75):
        for p in ch_ac(ch,64):nota(CV,p,t+b,.18,82*n,.003)
def toca_samba(TOT):
    PROG[CV]=25;b=0;i=0
    seq=[(SA,SAc,[(TR1,0,.95),(SX,-12,.9)]),(SA,SAc,[(TR1,0,1),(CL,0,.8),(TB1,-12,.8)]),(SB,SBc,[(TR1,0,1.05),(SX,0,.8),(TR3,-12,.8)]),(SB,SBc,[(CL,0,1),(PI,12,.6)])]
    while b<TOT+2:
        a,c,l=seq[i%4];mel(' '.join(a),b,l)
        for j,ch in enumerate(c):samba(b+j*2,ch)
        prato(b,86);b+=16;i+=1
# ── guitarra baiana e tambores (Salvador)
BA_="D5 .5 F5 .25 E5 .25 D5 .5 A4 .5 D5 .25 E5 .25 F5 .5 A5 1 G5 .5 Bb5 .25 A5 .25 G5 .5 D5 .5 G5 .25 A5 .25 Bb5 .5 D6 1 C6 .5 Bb5 .25 A5 .25 G5 .5 E5 .5 G5 .25 A5 .25 G5 .5 C5 1 F5 .5 A5 .5 G5 .25 F5 .25 E5 .5 D5 1.5 r .5"
BAc="Dm Dm Gm Gm C7 C7 F Dm".split()
BB="A5 .25 A5 .25 A5 .5 F5 .5 A5 .5 C6 1 A5 1 G5 .25 G5 .25 G5 .5 E5 .5 G5 .5 Bb5 1 G5 1 F5 .25 F5 .25 F5 .5 D5 .5 F5 .5 A5 1 F5 1 E5 .5 G5 .5 F5 .5 E5 .5 D5 1.5 r .5"
BBc="F F C7 C7 Bb Bb A7 Dm".split()
def reggae(t,ch,n=1):
    r,q=BX[ch];nota(TU,r,t,.9,112*n);nota(TU,q,t+1.5,.4,96*n)
    dr(41,t,120*n,.4);dr(41,t+1.5,96*n,.3);dr(43,t+1,112*n,.4);dr(43,t+1.75,84*n);dr(36,t,104*n)
    for i in range(8):dr([64,62,63,64,62,63,64,63][i],t+i*.25,(98 if i in(0,3,6) else 62)*n)
    for i in(0,3,6,7):dr(66 if i%2 else 65,t+i*.25,(94 if i in(0,3,6) else 60)*n)
    for i in range(4):dr(42,t+i*.5,58*n)
    dr(38,t+.75,84*n);dr(38,t+1.5,92*n)
    for b in(.5,1.5):
        for p in ch_ac(ch,62):nota(CV,p,t+b,.2,78*n,.003)
def toca_salvador(TOT):
    PROG[TR3]=29;PROG[PI]=30;VOL[TR3]=92;PAN[TR3]=70;PROG[TU]=33;PROG[CV]=27;b=0;i=0
    seq=[(BA_,BAc,[(TR3,0,1)]),(BA_,BAc,[(TR3,0,1),(TR1,0,.72),(TB1,-12,.75)]),(BB,BBc,[(TR1,0,1),(SX,0,.8),(TR3,12,.55)]),(BB,BBc,[(TR3,0,1),(TR3,-5,.5)])]
    while b<TOT+2:
        a,c,l=seq[i%4];mel(a,b,l,leg=.92)
        for j,ch in enumerate(c):reggae(b+j*2,ch)
        prato(b,90);b+=16;i+=1
# ── ciranda da baía, devagar (compasso de 6 tempos do motor = 4 passos de roda)
C1="E5 1.5 D5 .5 C5 1 G4 1 D5 1.5 E5 .5 D5 2 F5 1.5 E5 .5 D5 1 B4 1 E5 3 r 1 A5 1.5 G5 .5 F5 1 A5 1 G5 2 E5 2 D5 1 E5 1 F5 1 D5 1 C5 3 r 1"
C1c="C G G C F C G C".split()
C2="E5 1 A5 1 C6 1 B5 .5 A5 .5 G5 2 E5 2 A5 1 G5 1 F5 1 E5 1 G5 3 r 1 F5 1 A5 1 G5 1 F5 1 E5 2 C5 2 D5 1 G5 1 F5 1 B4 1 C5 3 r 1"
C2c="Am Em F C Dm Am G C".split()
def ciranda(t,ch,n=1):
    p=1.5;r,q=BX[ch];nota(TU,r+12 if r<36 else r,t,2.2,92*n);nota(TU,q+(12 if q<36 else 0),t+2*p,1.3,74*n)
    dr(36,t,104*n,.4);dr(41,t,84*n,.4)
    for b,v in((1,52),(2,64),(3,58)):dr(43,t+b*p,v*n,.3)
    for i in range(8):dr(70,t+i*p/2,(56 if i%2==0 else 34)*n)
    for b in(1,2.5,3):dr(37,t+b*p,46*n)
    A=ch_ac(ch,55)
    for k,j in enumerate((0,1,2,1,0,2,1,2)):nota(CV,A[j]+(12 if k%4==2 else 0),t+k*p/2,.9,(66 if k%2==0 else 50)*n,.004)
    for q_ in A:nota(TR3,q_,t,5.8,40*n)
def toca_ciranda(TOT):
    PROG.update({TR1:73,SX:21,CL:71,CV:25,TU:32,TR3:48,PI:24});VOL.update({TR1:112,SX:84,CL:90,TR3:66,CV:96,TU:104,PI:84});b=0;i=0
    while b<TOT+2:
        a,c=[(C1,C1c),(C2,C2c)][i%2];mel(a,b,[(TR1,0,.95),(SX,-12,.6)] if i%2==0 else [(CL,0,.85),(PI,0,.6)],88,.95,1.5)
        for j,ch in enumerate(c):ciranda(b+j*6,ch)
        b+=48;i+=1
# ── marchinha dos mascarados
M1="C5 .5 F5 .5 A5 .5 F5 .5 G5 1 F5 1 E5 .5 G5 .5 Bb5 .5 G5 .5 A5 1.5 r .5 C6 .5 A5 .5 F5 .5 A5 .5 Bb5 1 G5 1 E5 .5 G5 .5 F5 .5 E5 .5 F5 1.5 r .5"
M1c="F F C7 F F Gm C7 F".split()
M2="D6 .5 D6 .5 C6 .5 Bb5 .5 Bb5 1 D6 1 C6 .5 C6 .5 Bb5 .5 A5 .5 A5 1 C6 1 Bb5 .5 Bb5 .5 A5 .5 G5 .5 G5 .5 A5 .5 Bb5 1 A5 .5 G5 .5 D5 .5 E5 .5 F5 1.5 r .5"
M2c="Bb Bb F F Gm C7 C7 F".split()
def marcha(t,ch,n=1):
    r,q=BX[ch];nota(TU,r,t,.6,112*n);nota(TU,q,t+1,.6,102*n);dr(36,t,114*n);dr(41,t+1,106*n,.3);dr(36,t+1,84*n)
    for b,v in((0,62),(.5,92),(.75,56),(1,70),(1.5,96),(1.75,60)):dr(38,t+b,v*n)
    for b in(0,.5,1,1.5):dr(54,t+b,66*n)
    for b in(.5,1.5):
        dr(42,t+b,68*n)
        for p in ch_ac(ch,62):nota(CV,p,t+b,.25,86*n,.004)
        for p in ch_ac(ch,55)[:2]:nota(TB1,p,t+b,.22,70*n)
def toca_mascara(TOT):
    PROG[CV]=25;b=0;i=0
    while b<TOT+2:
        a,c=[(M1,M1c),(M1,M1c),(M2,M2c),(M2,M2c)][i%4];mel(a,b,[[(TR1,0,1)],[(TR1,0,.9),(CL,12,.6)],[(TR1,0,1),(SX,-12,.9)],[(SX,0,1),(PI,12,.55)]][i%4],100,.8)
        for j,ch in enumerate(c):marcha(b+j*2,ch)
        prato(b,86);b+=16;i+=1
# ── frevo do Recife: metais perguntam, palhetas respondem
F1_="r .25 A4 .25 D5 .25 E5 .25 F5 .5 D5 .5 r .25 F5 .25 E5 .25 F5 .25 A5 1 r .25 A5 .25 G5 .25 F5 .25 E5 .5 C#5 .5 r .25 E5 .25 F5 .25 E5 .25 D5 1"
F1r="r .25 D6 .25 C6 .25 Bb5 .25 A5 .25 G5 .25 F5 .5 r .25 A5 .25 Bb5 .25 A5 .25 G5 .25 F5 .25 E5 .5 r .25 G5 .25 F5 .25 E5 .25 D5 .25 C#5 .25 E5 .5 r .25 F5 .25 E5 .25 C#5 .25 D5 1"
F1c="Dm Dm A7 Dm".split();F1rc="Gm A7 A7 Dm".split()
F2="A5 .5 A5 .25 C6 .25 A5 .5 F5 .5 G5 .5 G5 .25 Bb5 .25 G5 .5 E5 .5 F5 .5 F5 .25 A5 .25 F5 .5 D5 .5 E5 .25 F5 .25 G5 .25 E5 .25 F5 1"
F2c="F C7 Dm C7".split()
F2r="C6 .25 D6 .25 C6 .25 A5 .25 F5 .5 C5 .5 Bb5 .25 C6 .25 Bb5 .25 G5 .25 E5 .5 C5 .5 A5 .25 Bb5 .25 A5 .25 F5 .25 D5 .5 A4 .5 G5 .25 A5 .25 G5 .25 E5 .25 F5 1"
def frevo(t,ch,n=1):
    r,q=BX[ch];nota(TU,r,t,.45,112*n);nota(TU,q,t+1,.45,112*n);dr(41,t+1,112*n,.3);dr(36,t,100*n);dr(36,t+1,108*n)
    for i in range(8):dr(38,t+i*.25,[96,44,58,92,50,70,96,60][i]*.92*n)
    for b in(0,.5,.75,1.25,1.5):dr(54,t+b,72*n)
    for b in(.5,1.5):
        for j,p in enumerate(ch_ac(ch,56)):nota([TB1,TB2,TB1][j],p,t+b,.2,80*n)
        dr(42,t+b,70*n)
def ze(t,n=1):# bumbos do Zé Pereira, em Ouro Preto
    for b,v in((0,122),(.5,88),(1,116),(1.5,96),(1.75,80)):dr(36,t+b,v*n,.3);dr(41,t+b,v*.9*n,.3)
    for i in range(8):dr(38,t+i*.25,(94 if i in(0,3,4,6) else 48)*n)
def toca_frevo(TOT,Z=(0,0)):
    b=0;i=0;M=[(TR1,0,1),(TB1,-12,.9),(TR2,-3,.0)];P=[(SX,0,1),(CL,0,1),(PI,12,.45)]
    seq=[(F1_,F1c,M),(F1r,F1rc,P),(F1_,F1c,M),(F1r,F1rc,P),(F2,F2c,M+[(SX,0,.7)]),(F2r,F2c,P),(F2,F2c,M+[(SX,0,.7)]),(F2r,F2c,P)]
    while b<TOT+2:
        a,c,l=seq[i%8];z=Z[0]<=b<Z[1]
        if z:
            for j in range(4):ze(b+j*2)
            mel("D5 .5 D5 .25 D5 .25 F5 .5 D5 .5 A5 1.5 F5 .5 D5 .5 D5 .25 D5 .25 F5 .5 A5 .5 D5 2" if i%2==0 else "r 8",b,[(TR1,0,.9)])
        else:
            mel(a,b,[q for q in l if q[2]>0],100,.78)
            for j,ch in enumerate(c):frevo(b+j*2,ch)
        if i%2==0:prato(b,92)
        b+=8;i+=1
# ── "vou ali e volto bem": marchinha do anúncio de abertura
V1="C5 .5 F5 .5 A5 1 r .5 A5 .5 G5 .5 F5 .5 D5 .5 G5 .5 Bb5 1 r .5 Bb5 .5 A5 .5 G5 .5 C5 .5 E5 .5 G5 .5 Bb5 .5 D6 1 C6 .5 Bb5 .5 A5 .5 G5 .5 E5 .5 G5 .5 F5 1.5 r .5"
V1c="F F Gm Gm C7 C7 C7 F".split()
V2="A5 .75 A5 .25 A5 .5 C6 .5 Bb5 1 D6 1 G5 .75 G5 .25 G5 .5 Bb5 .5 A5 1 G5 1 F5 .5 A5 .5 D6 .5 C6 .5 Bb5 .5 D6 .5 F6 1 E6 .5 D6 .5 Bb5 .5 G5 .5 F5 1.5 r .5"
V2c="F Bb C7 C7 Dm Bb C7 F".split()
def toca_vouali(TOT):
    PROG[CV]=25;b=0;i=0
    L=[(V1,V1c,[(TR1,0,1)]),(V1,V1c,[(TR1,0,1),(CL,0,.7),(TB1,-12,.7)]),(V2,V2c,[(SX,0,1),(TR1,0,.7),(PI,12,.45)]),(V2,V2c,[(CL,0,1),(PI,12,.6),(SX,-12,.8)]),(V1,V1c,[(TR1,0,1.05),(TR3,-12,.8),(CL,12,.6),(SX,0,.7)])]
    while b<TOT+2:
        a,c,l=L[i%5];mel(a,b,l,100,.82)
        for j,ch in enumerate(c):marcha(b+j*2,ch)
        prato(b,88);b+=16;i+=1
