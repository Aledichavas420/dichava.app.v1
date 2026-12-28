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
# ── barcarola de Veneza (6/8: cada tempo é uma colcheia)
V1="E5 2 A5 1 A5 2 G5 1 F5 2 E5 1 D5 3 D5 2 G5 1 G5 2 F5 1 E5 3 C5 3 C5 2 F5 1 F5 2 E5 1 D5 2 C5 1 B4 3 B4 2 C5 1 D5 2 G#4 1 A4 5 r 1"
V1c="Am Dm G C F Dm E7 Am".split()
V2="G5 2 E5 1 C6 2 B5 1 A5 3 F5 3 F5 2 D5 1 B5 2 A5 1 G5 3 E5 3 A5 2 G5 1 F5 2 E5 1 D5 2 E5 1 F5 3 E5 2 D5 1 B4 2 D5 1 C5 5 r 1"
V2c="C F G C F Dm G C".split()
def barca(t,ch,n=1):
    r,q=BX[ch];nota(TU,r+12,t,2.6,88*n);nota(TU,q+12 if q<43 else q,t+3,2.6,72*n)
    A=ch_ac(ch,55)
    for k in(1,2,4,5):
        for p in A:nota(CV,p,t+k,.7,60*n,.004)
    for p in A:nota(TR3,p,t,5.8,46*n)
    seq=[A[0],A[1],A[2],A[1]+12,A[2],A[1]]
    for k,p in enumerate(seq):nota(PI,p+12,t+k,1.4,48*n)
def toca_veneza(TOT):
    PROG.update({TR1:25,TR2:25,SX:21,CL:73,PI:46,CV:24,TU:32,TR3:48});VOL.update({TR1:112,SX:80,CL:84,PI:88,TR3:74,CV:84,TU:104});b=0;i=0
    def bandolim(a,t,o=0,v=84):
        s=0;x=a.split()
        for j in range(0,len(x),2):
            d=float(x[j+1])
            if x[j]!='r':
                n=max(2,int(d*4))
                for h in range(n):nota(TR1 if h%2 else TR2,nn(x[j])+o,t+s+h*d/n,d/n*1.2,(v if h==0 else v-26)+random.randint(-4,4),.003)
            s+=d
    while b<TOT+2:
        a,c=[(V1,V1c),(V2,V2c)][i%2];bandolim(a,b);mel(a,b,[(SX,-12,.62)] if i%2==0 else [(CL,0,.8)],78,.97)
        for j,ch in enumerate(c):barca(b+j*6,ch)
        b+=48;i+=1
# ── banda de metais de Nova Orleans, colcheias balançadas
N1="F5 1 A5 .67 C6 .33 D6 .67 C6 .33 A5 1 C6 .67 A5 .33 F5 1 G5 1.67 r .33 E5 1 G5 .67 Bb5 .33 C6 .67 Bb5 .33 G5 1 Bb5 .67 G5 .33 E5 1 F5 1.67 r .33"
N1c="F F F C7 C7 C7 C7 F".split()
N2="D6 1 D6 .67 C6 .33 Bb5 .67 A5 .33 Bb5 1 C6 1 C6 .67 A5 .33 F5 1 A5 1 G5 .67 A5 .33 B5 .67 A5 .33 G5 1 D5 1 C6 .67 Bb5 .33 G5 .67 E5 .33 F5 1.67 r .33"
N2c="Bb Bb F F G7 G7 C7 F".split()
def rua_nola(t,ch,n=1):
    r,q=BX[ch];nota(TU,r,t,.7,112*n);nota(TU,q,t+1,.7,104*n)
    if int(t/2)%4==3:nota(TU,q+2,t+1.67,.3,96*n)
    for b in(0,1):
        for p in ch_ac(ch,60):nota(CV,p,t+b,.3,82*n,.004);
        for p in ch_ac(ch,60)[1:]:nota(CV,p,t+b+.67,.2,60*n,.004)
    dr(36,t,112*n);dr(36,t+1,96*n)
    if int(t/2)%2==1:dr(36,t+1.67,118*n);dr(49,t+1.67,58*n,.5)
    for b,v in((0,60),(.33,34),(.67,92),(1,66),(1.33,40),(1.67,96)):dr(38,t+b,v*n)
    for b in(.0,.67,1,1.67):dr(54,t+b,62*n)
    dr(56,t+.67,50*n)
def obl(t,ch):# clarinete borda por cima
    A=ch_ac(ch,72);A=A+[A[0]+12];o=random.choice([[0,1,2,3,2,1],[3,2,1,2,1,0],[1,2,3,2,3,1]])
    for k,b in enumerate((0,.33,.67,1,1.33,1.67)):nota(CL,A[o[k]],t+b,.3,66,.005)
def rosna(t,ch):# trombone escorrega
    A=ch_ac(ch,48);nota(TB1,A[0]-2,t+.8,.18,80);nota(TB1,A[0],t+1,.8,96);nota(TB1,A[1],t,.6,84)
def toca_nola(TOT):
    PROG[CV]=105;b=0;i=0
    while b<TOT+2:
        a,c=[(N1,N1c),(N1,N1c),(N2,N2c),(N2,N2c)][i%4];mel(a,b,[(TR1,0,1)] if i%2==0 else [(TR1,0,.95),(SX,-12,.85)],leg=.78)
        for j,ch in enumerate(c):
            rua_nola(b+j*2,ch);rosna(b+j*2,ch)
            if i>0:obl(b+j*2,ch)
        prato(b,84);b+=16;i+=1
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
