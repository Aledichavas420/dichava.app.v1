python3 - <<'E'
p=open('../pop/papel.js',encoding='utf8').read().split('\n')
acha=lambda s:next(l for l in p if l.startswith(s))
est=acha('const estrela=').replace(',m=AMA)',',m)').replace('uvCaixa(','uvCaixa2(').replace('mat(m))}','m)}')
c=open('cab.js',encoding='utf8').read().replace("s.vertexShader='varying float vWX;'+","s.vertexShader='varying float vWX;\\n'+").replace("s.fragmentShader=GL+","s.fragmentShader=GL+'\\n'+")
mm=open('mundo.js',encoding='utf8').read();imp=mm.split('\n')[0];mm='\n'.join(mm.split('\n')[1:])
open('rua.js','w',encoding='utf8').write(imp+'\n'+c+'\n'+est+'\n'+acha('const luzM=')+'\n'+acha('async function dichavaldo')+'\n'+acha('const GORROC=')+"\nconst PELES=['#5A3320','#8A5233','#C68A5C','#E8B78F','#3E2318'];\n"+"const PARC=JSON.parse(Q.get('p')||'[]');\n"+mm+open('letreiros.js',encoding='utf8').read().replace('/*AMIGO*/',open('trio.js',encoding='utf8').read()+open('amigo.js',encoding='utf8').read()+open('desfile.js',encoding='utf8').read()+open('mix.js',encoding='utf8').read()+open('pecas.js',encoding='utf8').read()+open('lugares.js',encoding='utf8').read()+open('feriado.js',encoding='utf8').read().replace('let LG_=[]',open('lancamento.js',encoding='utf8').read()+'\nlet LG_=[]'))+open('fim.js',encoding='utf8').read())
E
