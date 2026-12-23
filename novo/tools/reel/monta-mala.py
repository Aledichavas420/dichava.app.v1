import re
s=open('cena.js',encoding='utf8').read();m=open('sermao-meio.js',encoding='utf8').read()
def pega(a,b,o=None):
    o=o or s;i=o.index(a);return o[i:o.index(b,i)]
cab=pega("import * as T","/* ── cores das quatro")
cab=re.sub(r"const NE=12.*?PI=Math\.PI;","const PI=Math.PI;",cab)
cab=cab.replace("'#1C5A42'","'#4B5B34'").replace("rgba(190,235,205,","rgba(235,232,190,").replace("rgba(210,240,220,","rgba(240,236,205,").replace("g(40,2.6,.2);g(8,5,.46)","g(40,2.4,.14);g(8,4.5,.32)").replace("PlaneGeometry(54,54)","PlaneGeometry(150,54)").replace("t.repeat.set(12,12)","t.repeat.set(33.33,12)")
geo=pega("/* ── geometrias ── */","const FW=2.42")+pega("const pino=","/* ── cartão ── */")
aj=pega("const gr=(id","const A0=",m)+pega("const caixaR=","const FP=",m)+pega("async function dichavaldo","const D1=",m)+pega("const arvR=","[[-2.6",m)+pega("const lapis=","[[lapis",m)
luz=pega("/* ── luz ── */","/* ── tempo ── */",m)
ac=pega("/* ── acumular","function quadro(");qd=pega("function quadro(","/* ── cartão final")
i=qd.index("const ve=");j=qd.index(",n=Math.round");qd=qd[:i]+"const ve=Math.abs(camX(t+.02)-camX(t-.02))*5"+qd[j:]
for a,b in[("e[9]+=-ly/foco.d*fy+(hal(id,7)-.5)*2/H;","e[9]+=-ly/foco.d*fy+(hal(id,7)-.5)*2/H;e[9]-=SOBE;"),("mF.uniforms.c.value=lin(t,TF,TF+1.5)*(1-lin(t,TD,TD+1.4));","mF.uniforms.c.value=.45;")]:
    assert a in qd;qd=qd.replace(a,b)
p=open('mala-meio.js',encoding='utf8').read().split('/*@@*/')
open('mala.js','w',encoding='utf8').write(cab+p[0]+geo+aj+p[1]+luz+p[2]+ac+qd+p[3])
