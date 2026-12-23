s=open('cena.js',encoding='utf8').read()
def pega(a,b):
    i=s.index(a);return s[i:s.index(b,i)]
cab=pega("import * as T","/* ── cores das quatro")
import re
cab=re.sub(r"const NE=12.*?PI=Math\.PI;","const PI=Math.PI;",cab)
cab=cab.replace("'#1C5A42'","'#4A3585'").replace("rgba(190,235,205,","rgba(214,200,255,").replace("rgba(210,240,220,","rgba(230,220,255,").replace("rgba(255,255,255':'0,20,10","rgba(255,255,255':'10,0,30").replace("g(40,2.6,.2);g(8,5,.46)","g(40,2.4,.13);g(8,4.5,.3)")
geo=pega("/* ── geometrias ── */","const FW=2.42")+pega("const pino=","/* ── cartão ── */")
pla=pega("const plaquinha=","async function cartao")
ac=pega("/* ── acumular","function quadro(")
qd=pega("function quadro(","/* ── cartão final")
import json
i=qd.index("const ve=");j=qd.index(",n=Math.round");qd=qd[:i]+"const ve=Math.abs(camX(t+.02)-camX(t-.02))*6"+qd[j:]
a="e[9]+=-ly/foco.d*fy+(hal(id,7)-.5)*2/H;";assert a in qd;qd=qd.replace(a,a+"e[9]-=SOBE;")
a="mF.uniforms.c.value=lin(t,TF,TF+1.5)*(1-lin(t,TD,TD+1.4));";assert a in qd;qd=qd.replace(a,"mF.uniforms.c.value=.35;")
meio=open('sermao-meio.js',encoding='utf8').read();p=meio.split('/*@@*/')
open('sermao.js','w',encoding='utf8').write(cab+p[0]+geo+pla+p[1]+ac+qd+p[2])
