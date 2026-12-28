import cv2,numpy as np,subprocess,sys,math,random
v=sys.argv[1];FPS=30;A='../rua/alto/'+v+'/'
pan=np.concatenate([cv2.imread(A+f'{4+8*i}.png')[:,60:1140] for i in range(9)],1);LW=pan.shape[1]
h={'mix':5.0,'amigo':4.9}.get(v,4.4);H=[3.0]+[h]*7+[4.8];TR=1.05
seg=[];t=0
for i,x in enumerate(H):
    seg.append((t,t+x,i));t+=x+(TR if i<8 else 0)
D=t;N=int(D*FPS)
def pos(t):
    for i,(a,b,k) in enumerate(seg):
        if t<=b or i==8:return k,min(1,max(0,(t-a)/(b-a))),False
        if t<b+TR:
            u=(t-b)/TR;return k+(u**3*(u*(6*u-15)+10)),u,True
random.seed(3);CO=[(120,58,226),(50,182,242),(160,165,18),(42,90,238),(196,105,43),(208,75,123),(214,239,246)]
P=[(random.random()*(LW+0),random.random(),random.uniform(.05,.09),random.uniform(0,6.3),random.uniform(1,2.4),random.choice(CO),random.uniform(9,17)) for _ in range(520)]
def frame(n):
    t=n/FPS;k,u,m=pos(t);cx=k*1080+540
    z=1+.018*(1-math.cos(2*math.pi*u)) if not m else 1
    w=1080/z;hh=1920/z;x0=min(max(cx-w/2,0),LW-w);y0=(1920-hh)*.55
    f=cv2.warpAffine(pan[:,int(max(0,x0-2)):int(min(LW,x0+1090))],np.float32([[z,0,-(x0-int(max(0,x0-2)))*z],[0,z,-y0*z]]),(1080,1920),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    chuva=v=='prev'
    for X,Y,vel,fa,gi,c,s in P:
        r=chuva and X<LW*.56
        yy=((Y+t*(vel*7 if r else vel))%1.05)*1960-30;xx=(X-x0)*z+(0 if r else 26*math.sin(t*gi+fa))
        if not -30<xx<1110:continue
        k2=min(1,max(0,(500-yy)/130,(yy-1500)/130 if r else 0))
        if k2<.08:continue
        if r:cv2.line(f,(int(xx*8),int(yy*8)),(int(xx*8-20),int(yy*8+260*k2)),(250,232,214),3,cv2.LINE_AA,3)
        elif v=='quim':
            b=.5+.5*math.sin(t*gi*1.6+fa)
            if s>11 and b>.3:cv2.circle(f,(int(xx),int(yy)),int(2+3*b),(170,225,255),-1,cv2.LINE_AA)
        else:
            a=t*gi+fa;s=s*k2*1.15;q=s*(.35+.65*abs(math.cos(t*gi*1.3+fa)));ca,sa=math.cos(a),math.sin(a)
            p=np.array([[xx+(x*ca-y*sa),yy+(x*sa+y*ca)] for x,y in((-s,-q),(s,-q),(s,q),(-s,q))])*4
            cv2.fillConvexPoly(f,np.int32(p),c,cv2.LINE_AA,2)
    return f
if len(sys.argv)>2:
    cv2.imwrite(f'pv_{v}.png',np.concatenate([cv2.resize(frame(int(float(q)*FPS)),(270,480),interpolation=cv2.INTER_AREA) for q in sys.argv[2:]],1));print(v,round(D,2));sys.exit()
mu='calma.n.wav' if v in('quim','amigo') else 'marchinha.n.wav';ss=max(0,53.2-D)
c=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1080x1920','-r',str(FPS),'-i','-','-ss',f'{ss:.2f}','-i',mu,'-filter_complex',f'[0:v]split[a][b];[b]scale=540:-2:flags=lanczos[c];[1:a]afade=t=in:d=0.25,afade=t=out:st={D-.5:.2f}:d=0.5,apad,asplit[m][n]',
'-map','[a]','-map','[m]','-t',f'{D:.2f}','-c:v','libx264','-preset','veryfast','-crf','19','-pix_fmt','yuv420p','-c:a','aac','-b:a','160k','-movflags','+faststart',f'{v}.mp4',
'-map','[c]','-map','[n]','-t',f'{D:.2f}','-c:v','libx264','-preset','medium','-crf','27','-pix_fmt','yuv420p','-c:a','aac','-b:a','96k','-movflags','+faststart',f'p-{v}.mp4']
p=subprocess.Popen(c,stdin=subprocess.PIPE)
for n in range(N):p.stdin.write(frame(n).tobytes())
p.stdin.close();print(v,p.wait(),round(D,1))
