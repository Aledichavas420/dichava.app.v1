s=open('mesa.js',encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("[57.0,'e','c']]","[57.0,'e','c'],[100,'e','c']]")
r("EU.visible=f<1","EU.visible=true").__class__
r("f=io(lin(t,56.86,57.16));","f=0;")
r("await veste(t);","await veste(1685/30);")
r('if(c.i%3!==1){arc','if(c.i%3!==1||c.i===19){arc')
r('EU.position.y-=f*4.2','EU.position.y-=.14')
i=s.index("/* ── em volta, na mesa ── */")
s=s[:i]+"""tira('Fim de ano chegou',{c:19,a:100.3,b:999,y:5.17,z:-1.45,top:1,h:.38,rz:-.02});palavra('ESQUECEU',{c:19,co:'c',w:4.15,h:.82,y:4.27,a:100.3});palavra('A DOSE?',{c:19,co:'c',w:4.15,h:1.0,y:3.2,a:100.3});
peca(frasco(),{c:19,a:100.3,b:999,x:-1.17,y:.03,z:.95,s:1.0});tira('Dichavando e',{c:19,a:100.3,b:999,x:.52,y:1.0,h:.35,z:1.05,co:'v',rz:-.02});
{const g=new T.Group(),l=await img('logo-t.png'),[k,y]=tela(900,330);y.fillStyle='#FBF8F1';y.beginPath();y.roundRect(0,0,900,330,40);y.fill();const q=Math.min(800/l.width,250/l.height);y.drawImage(l,450-l.width*q/2,165-l.height*q/2,l.width*q,l.height*q);const t=tex(k);for(let j=0;j<5;j++){const o=M(new T.PlaneGeometry(2.7,.99),matA(t));o.position.set(0,.495,-j*.016);if(j)o.receiveShadow=false;g.add(o)}peca(g,{c:19,a:100.3,b:999,x:.56,y:.17,z:1.35,s:.86}).rz=.015}
"""+s[i:]
open('capa.js','w',encoding='utf8').write(s)
