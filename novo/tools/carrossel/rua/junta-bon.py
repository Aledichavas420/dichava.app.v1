import re
p=open('../pop/papel.js',encoding='utf8').read().split('\n')
acha=lambda s:next(l for l in p if l.startswith(s))
est=acha('const estrela=').replace(',m=AMA)',',m)').replace('uvCaixa(','uvCaixa2(').replace('mat(m))}','m)}')
def r(s,a,b,n=1):
    assert s.count(a)==n,(s.count(a),a[:90]); return s.replace(a,b)
c=open('cab.js',encoding='utf8').read()
c=r(c,"VAR=Q.get('v')||'kit'","VAR='kit',TEMA=Q.get('t')||'figado'")
c=r(c,"s.fragmentShader=GL+s","s.uniforms.uHora=m.userData.heroi?UHE:UH;s.fragmentShader='uniform vec3 uHora;\\n'+s");c=r(c,"*hora(vWX)","*uHora")
c=r(c,"s.vertexShader='varying float vWX;'+","s.vertexShader='varying float vWX;\\n'+")
c=r(c,"const rem=m=>{","const UH={value:new T.Vector3(1,1,1)},UHE={value:new T.Vector3(1,1,1)};\nconst rem=m=>{")
m=open('mundo.js',encoding='utf8').read().split('\n');imp=m[0];m='\n'.join(m[1:])
m=r(m,"noite=x=>CHU?","noite=x=>1?.85:CHU?")
m=r(m,"let LZ=1;const luzT=(t,f=1,o={})=>rem(","let LZ=1;const LT=[],luzT=(t,f=1,o={})=>regT(");m=m.replace("const LG=72,","const regT=m=>{LT.push([m,m.emissiveIntensity]);return rem(m)};const LG=72,",1)
m=r(m,"poe(g,PRA?21.0:17.3,5.15,-15)","(window.SOLP=poe(g,0,5,-20,0,1.5))");m=r(m,"poe(l,DIA?57.55:16.2,4.35,-17)","(window.LUAP=poe(l,0,5,-20,0,1.5))")
# estrelas e varais proprios
i=m.index(" const st=(()=>{const s=new T.Shape();for(let i=0;i<8");j=m.index("\n",i);m=m[:i]+"}"+m[j:]
m=r(m,"varal(a,b,c-1.05,d-1.05,","varal(a,b,c+1.4,d+1.4,");m=r(m,"!DIA&&i%3!==1?'luz':t","i%2?'luz':t")
e="// GERADO por junta-bon.py\n"+imp+"\n"+c+"\n"+est+"\n"+acha('const luzM=').replace('const luzM=','const luzM0=')+"\nconst LM=[],luzM=(c,f)=>{const m=luzM0(c,f);LM.push([m,m.color.clone()]);return m};\n"+"const PELES=['#5A3320','#8A5233','#C68A5C','#E8B78F','#3E2318'];\n"+m+"\n"
l=open('lugares.js',encoding='utf8').read().split('\n')
pg=lambda s:next(x for x in l if x.startswith(s))
k0=next(i for i,x in enumerate(l) if x.startswith('const sombrinha='));k1=next(i for i,x in enumerate(l) if x.startswith('const semS='))
e+=pg("const ALA=")+"\n"+"\n".join(l[k0:k1+1])+"\n"+pg("const bota=")+"\n"+open("boneco.js",encoding="utf8").read().replace("/*TEMAS*/",open("temas.js",encoding="utf8").read())
open('bon.js','w',encoding='utf8').write(e)
h=open('rua.html',encoding='utf8').read().replace('rua.js','bon.js');open('bon.html','w',encoding='utf8').write(h)
