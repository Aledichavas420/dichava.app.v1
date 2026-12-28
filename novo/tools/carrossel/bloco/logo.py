import math,json,re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
R='../rua/f/';F={'S':TTFont(R+'sansita-swashed.woff2'),'G':None}
from fontTools.varLib.instancer import instantiateVariableFont
g=TTFont('/home/user/dichava.app.v1/novo/fontes/gabarito.woff2')
F['G']=instantiateVariableFont(g,{'wght':800}) if 'fvar' in g else g
def larg(t,s,f='S',ls=0):
    q=F[f];c=q.getBestCmap();h=q['hmtx'];u=q['head'].unitsPerEm;return sum(h[c[ord(x)]][0]*s/u+ls for x in t)-ls
def kern(f):return 0
def texto(t,x,y,s,f='S',al='m',ls=0,arco=None):
    """caminho vetorial. arco=(raio) curva o texto; raio>0 arco para cima"""
    q=F[f];c=q.getBestCmap();gs=q.getGlyphSet();h=q['hmtx'];u=q['head'].unitsPerEm;k=s/u;w=larg(t,s,f,ls);X=-w/2 if al=='m' else 0;d=''
    for ch in t:
        n=c[ord(ch)];a=h[n][0]*k;p=SVGPathPen(gs,lambda v:f'{v:.1f}')
        if arco:
            r=arco;an=(X+a/2)/r;cx=x+r*math.sin(an);cy=y+r-r*math.cos(an);co,si=math.cos(an),math.sin(an)
            tr=(k*co,k*si,k*si,-k*co,cx-a/2*co,cy-a/2*si)
        else: tr=(k,0,0,-k,x+X,y)
        gs[n].draw(TransformPen(p,tr));d+=p.getCommands();X+=a+ls
    return d
ROXO='#2A1540';CR='#FFF6DF';CO=['#E23A78','#FFC93C','#12A5A0','#EE5A2A','#2B69C4','#7B4BD0']
def esc(c,f): n=int(c[1:],16);return '#%02x%02x%02x'%tuple(min(255,round(((n>>k)&255)*f)) for k in(16,8,0))
def letra(d,cor,cont,sw,sombra=None,n=0):
    """contorno grosso, volume e face"""
    s=''
    if sombra:
        s+=''.join(f'<path d="{d}" transform="translate({i*.7:.1f} {i})" fill="{sombra}" stroke="{sombra}" stroke-width="{sw}" stroke-linejoin="round"/>' for i in range(n,0,-3))
    return s+f'<path d="{d}" fill="{cont}" stroke="{cont}" stroke-width="{sw}" stroke-linejoin="round"/><path d="{d}" fill="{cor}"/>'
def bloco(L):
    '''vários textos com um contorno só: [(d,cor,sw,n)]'''
    s=''
    for d,c,sw,n in L: s+=''.join(f'<path d="{d}" transform="translate({i*.6:.1f} {i})" fill="{ROXO}" stroke="{ROXO}" stroke-width="{sw}" stroke-linejoin="round"/>' for i in range(n,-1,-4))
    return s+''.join(f'<path d="{d}" fill="{c}"/>' for d,c,sw,n in L)
def sombrinha(cx,cy,r,cores=CO,cont=ROXO,sw=16):
    n=len(cores);s=''
    def bico(a0,a1,q=1):
        p=lambda a,k:(cx+math.cos(a)*r*k*q,cy+math.sin(a)*r*k*q)
        A,B=p(a0,1),p(a1,1);M=p((a0+a1)/2,.74);return A,B,M
    d='';fa=''
    for i,c in enumerate(cores):
        a0=-math.pi/2+(i-.5)*2*math.pi/n;a1=a0+2*math.pi/n;am=(a0+a1)/2
        A,B,M=bico(a0,a1);mid=(cx+math.cos(am)*r*(.5*math.cos(math.pi/n)+.37),cy+math.sin(am)*r*(.5*math.cos(math.pi/n)+.37))
        fa+=f'<path d="M{cx} {cy}L{A[0]:.1f} {A[1]:.1f}Q{M[0]:.1f} {M[1]:.1f} {B[0]:.1f} {B[1]:.1f}z" fill="{c}"/>'
        fa+=f'<path d="M{cx} {cy}L{mid[0]:.1f} {mid[1]:.1f}Q{(M[0]+B[0])/2:.1f} {(M[1]+B[1])/2:.1f} {B[0]:.1f} {B[1]:.1f}z" fill="{esc(c,.82)}"/>'
        d+=f'{"M" if i==0 else "L"}{A[0]:.1f} {A[1]:.1f}Q{M[0]:.1f} {M[1]:.1f} {B[0]:.1f} {B[1]:.1f}'
    s=f'<path d="{d}z" fill="{cont}" stroke="{cont}" stroke-width="{sw*2}" stroke-linejoin="round"/>'+fa
    for i in range(n):
        a=-math.pi/2+(i-.5)*2*math.pi/n;s+=f'<path d="M{cx} {cy}L{cx+math.cos(a)*r:.1f} {cy+math.sin(a)*r:.1f}" stroke="{cont}" stroke-width="{sw*.62}" stroke-linecap="round"/><circle cx="{cx+math.cos(a)*(r+sw*.9):.1f}" cy="{cy+math.sin(a)*(r+sw*.9):.1f}" r="{sw*1.1}" fill="#FFC93C" stroke="{cont}" stroke-width="{sw*.6}"/>'
    return s
M=open('/home/user/dichava.app.v1/novo/img/dichavaldo.svg',encoding='utf8').read();MI=re.sub(r'^[\s\S]*?<svg[^>]*>','',M).replace('</svg>','')
GR=[l for l in open('../pop/pecas-c.txt',encoding='utf8') if l.startswith('const GORROC=')][0].split('`')[1]
GR=GR.replace('<rect ','<rect ')
def dich(x,y,s,chapeu=True): return f'<g transform="translate({x} {y}) scale({s}) translate(-209 -180)">{MI}{GR if chapeu else ""}</g>'
def fita(cx,cy,w,h,c,c2,cur=26):
    x0,x1=cx-w/2,cx+w/2
    return (f'<path d="M{x0+50} {cy+h*.35}L{x0-62} {cy+h*.35+16}L{x0-22} {cy+h*.85}L{x0-62} {cy+h*1.35+16}L{x0+50} {cy+h*1.35}z" fill="{c2}" stroke="{ROXO}" stroke-width="12" stroke-linejoin="round"/>'
     f'<path d="M{x1-50} {cy+h*.35}L{x1+62} {cy+h*.35+16}L{x1+22} {cy+h*.85}L{x1+62} {cy+h*1.35+16}L{x1-50} {cy+h*1.35}z" fill="{c2}" stroke="{ROXO}" stroke-width="12" stroke-linejoin="round"/>'
     f'<path d="M{x0} {cy}Q{cx} {cy+cur*2} {x1} {cy}V{cy+h}Q{cx} {cy+h+cur*2} {x0} {cy+h}z" fill="{c}" stroke="{ROXO}" stroke-width="12" stroke-linejoin="round"/>')
def svg(c,w,h,bg=None): return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="%d 0 %d %d">'%(-35 if w==1000 and h==880 else 0,w+70 if w==1000 and h==880 else w,h)+c+'</svg>'
def dic(cx,y,s,**k):
    return texto('Dichava',cx,y,s,**k)
# A. Unidos do Dichava
def A(frase=True):
    s=sombrinha(600,470,410)
    s+=dich(600,400,1.02)
    s+=bloco([(texto('Unidos do',600,742,150),'#FFC93C',46,8),(texto('Dichava',600,968,264),CR,58,24)])
    if frase:
        s+=fita(600,1046,800,96,'#E23A78','#A81F57',20);s+=f'<path d="{texto("vou ali e volto bem",600,1137,66,"G",arco=-4200)}" fill="#fff"/>'
    return s
# B. Vou ali e volto bem : a serpentina vai e volta
def B():
    s=''
    P='M150 760C40 640 60 300 330 190C620 70 1010 120 1070 400C1120 640 980 860 640 900C470 920 330 900 250 850'
    s+=f'<path d="{P}" fill="none" stroke="{ROXO}" stroke-width="92" stroke-linecap="round"/><path d="{P}" fill="none" stroke="#12A5A0" stroke-width="66" stroke-linecap="round"/><path d="{P}" fill="none" stroke="#FFF6DF" stroke-width="7" stroke-dasharray="34 30" stroke-linecap="round"/>'
    s+=f'<path d="M300 760L150 800 240 940z" fill="#FFC93C" stroke="{ROXO}" stroke-width="18" stroke-linejoin="round"/>'
    s+=bloco([(texto('Vou ali',610,430,236),'#FFC93C',52,8),(texto('e volto',600,612,186),CR,50,8),(texto('bem',610,818,250),'#FF5C93',56,22)])
    return s
# C. Volta comigo : dois debaixo da mesma sombrinha
G=json.load(open('gente.json'))
def C():
    s=''
    r=330;cx,cy=600,410;n=6
    for i in range(n):
        a=cx-r+i*2*r/n;b=a+2*r/n;c=CO[i]
        s+=f'<path d="M{a:.0f} {cy}Q{cx+(a-cx)*.8:.0f} {cy-r*.62:.0f} {cx} {cy-r*.72:.0f}Q{cx+(b-cx)*.8:.0f} {cy-r*.62:.0f} {b:.0f} {cy}Q{(a+b)/2:.0f} {cy-38} {a:.0f} {cy}z" fill="{c}" stroke="{ROXO}" stroke-width="12" stroke-linejoin="round"/>'
    s+=f'<path d="M{cx} {cy-r*.72-26:.0f}v26M{cx} {cy-30}V760" stroke="{ROXO}" stroke-width="16" stroke-linecap="round"/>'
    s+=f'<g transform="translate(318 300) scale(1.55)">{G[5]}</g><g transform="translate(556 300) scale(1.55)">{G[4]}</g>'
    s+=bloco([(texto('Volta',600,862,236),'#FFC93C',56,8),(texto('comigo',600,1052,250),CR,56,22)])
    return s
def simbolo(): return sombrinha(500,500,410)+dich(500,470,1.0)
def horizontal():
    return f'<g transform="translate(-10 -30) scale(.62)">{sombrinha(470,560,400)}{dich(470,520,1.0)}</g>'+bloco([(texto('Unidos do',596,250,128,al='e'),'#FFC93C',40,8),(texto('Dichava',590,460,250,al='e'),CR,52,20)])
def mono(cor,fundo):
    t='';n=6
    for i in range(n):
        a0=-math.pi/2+(i-.5)*2*math.pi/n+.045;a1=-math.pi/2+(i+.5)*2*math.pi/n-.045;r=400;p=lambda a,k:(500+math.cos(a)*r*k,380+math.sin(a)*r*k);am=(a0+a1)/2
        a,b,m=p(a0,1),p(a1,1),p(am,.74);q0=p(am,.05);t+=f'<path d="M{q0[0]:.0f} {q0[1]:.0f}L{a[0]:.0f} {a[1]:.0f}Q{m[0]:.0f} {m[1]:.0f} {b[0]:.0f} {b[1]:.0f}z" fill="{cor}"/>'
    import xml.etree.ElementTree as ET
    ET.register_namespace('','http://www.w3.org/2000/svg')
    def pinta(m,modo):
        r=ET.fromstring('<svg xmlns="http://www.w3.org/2000/svg"><g>'+re.sub(r'<defs>[\s\S]*?</defs>','',m)+'</g></svg>')
        for e in r.iter():
            for k in('opacity','fill-opacity','stroke-opacity'): e.attrib.pop(k,None)
            f=e.get('fill');c=e.get('stroke');lum=f and f.startswith('#') and sum(int(f[1:][k:k+2],16) for k in(0,2,4)) if f and len(f)==7 else None
            if modo=='borda':
                if e.tag.endswith('path') or e.tag.endswith('circle') or e.tag.endswith('rect') or e.tag.endswith('ellipse'): e.set('fill',fundo);e.set('stroke',fundo);e.set('stroke-width','60');e.set('stroke-linejoin','round')
            elif modo=='corpo':
                if f and f!='none': e.set('fill',cor if lum is not None and lum<300 else 'none' if f in('#f4a0b0','#ffffff') else fundo)
                if c and c!='none': e.set('stroke',cor)
            else:
                if f and f!='none': e.set('fill',fundo if f.lower() in('#fff','#ffffff') else cor)
                if (f and f!='none'): e.set('stroke',cor if f.lower() in('#fff','#ffffff') else fundo);e.set('stroke-width','9')
        return ET.tostring(r[0],encoding='unicode').replace(' xmlns="http://www.w3.org/2000/svg"','')
    t+='<g transform="translate(500 330) scale(.92) translate(-209 -180)">'+pinta(MI,'borda')+pinta(MI,'corpo')+pinta(GR,'chapeu')+'</g>'
    t+=f'<circle cx="412" cy="487" r="11" fill="{fundo}"/>'
    l1=texto('Unidos do',500,592,134);l2=texto('Dichava',500,786,236)
    t+=f'<path d="M190 520H810V700H190z" fill="{fundo}"/>'
    return t+''.join(f'<path d="{l}" fill="{fundo}" stroke="{fundo}" stroke-width="54" stroke-linejoin="round"/>' for l in(l1,l2))+''.join(f'<path d="{l}" fill="{cor}"/>' for l in(l1,l2))
O={'A':(A(),1200,1230),'B':(B(),1200,1000),'C':(C(),1200,1160),'simbolo':(simbolo(),1000,1000),'horizontal':(horizontal(),1700,620),'mono-claro':(mono('#FFF6DF','#5B2A8C'),1000,880),'mono-escuro':(mono('#2A1540','#FFFFFF'),1000,880)}
for k,(c,w,h) in O.items(): open(f'logo-{k}.svg','w',encoding='utf8').write(svg(c,w,h))
