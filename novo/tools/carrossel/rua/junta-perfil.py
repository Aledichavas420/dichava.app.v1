# monta perfil-j.js, a cena única da foto de perfil (cab + peças do mundo + perfil + fim)
import re
p=open('rua.js',encoding='utf8').read().split('\n');a=lambda s:next(l for l in p if l.startswith(s))
c=open('cab.js',encoding='utf8').read().replace("s.vertexShader='varying float vWX;'+","s.vertexShader='varying float vWX;\\n'+").replace("s.fragmentShader=GL+","s.fragmentShader=GL+'\\n'+")
c=re.sub(r',HORA=PRO\?.*?;\nconst GL=',',HORA=[[0,.92,.86,.98],[72,.92,.86,.98]];\nconst GL=',c,flags=re.S)
m=open('mundo.js',encoding='utf8').read().split('\n');k=lambda s:next(l for l in m if l.startswith(s))
q=[k(s) for s in('const caixa=','const C1=','let LZ=','const folha=','const poe=','const U=','function uvCaixa2')]
open('perfil-j.js','w',encoding='utf8').write('\n'.join([c,a('const luzM='),a('async function dichavaldo'),'const CAP=(w,h,d)=>new T.BoxGeometry(w,h,d);',*q,open('perfil.js',encoding='utf8').read(),open('fim.js',encoding='utf8').read()]))
