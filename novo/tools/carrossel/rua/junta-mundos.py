# monta mun.js: o motor (ceu, letreiro, camera, efeitos) vem de boneco.js; as cenas vêm de mundos.js
import subprocess,sys,re
exec(open('junta-bon.py',encoding='utf8').read().split("e+=pg(\"const ALA=\")")[0].replace("VAR='kit',TEMA=Q.get('t')||'figado'","VAR='kit',TEMA=Q.get('t')||'lente'"))
b=open('boneco.js',encoding='utf8').read().split('\n')
ix=lambda s,n=0:next(i for i,x in enumerate(b) if i>=n and x.startswith(s))
def ate(a,z):return '\n'.join(b[ix(a):ix(z)])+'\n'
e=e.replace("import {gente,TIPOS} from","import {gente,TIPOS,POSE} from")
e+=pg("const ALA=")+"\n"+"\n".join(l[k0:k1+1])+"\n"+pg("const bota=")+"\n"
e+=ate('const RO=','/* ── estilos').replace("'roteiros.json'","'roteiros2.json'")
e+=next(x for x in b if x.startswith('{const S2=1024'))+'\n'
e+=ate('/* ── confete com','/*TEMAS*/')
t=open('temas.js',encoding='utf8').read()
e+=t[t.index('/* ══ peças de papel'):t.index('/* sentar:')]+t[t.index('const await_som='):t.index('const TEMA_=')]
e+=ate('/* ── luz e câmera','const camera=').replace(re.search(r"CORT=\{.*?\}\[TEMA\]",'\n'.join(b)).group(0),"CORT=R0.cort")
e+=open('mundos.js',encoding='utf8').read()
open('mun.js','w',encoding='utf8').write(e)
open('mun.html','w',encoding='utf8').write(open('rua.html',encoding='utf8').read().replace('rua.js','mun.js'))
