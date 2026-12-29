# monta topo-j.js: a rua do desfile com o portal no lugar dos trios
import re
s=open('junta.sh',encoding='utf8').read();s=s[s.index("'E'\n")+4:s.rindex('\nE')]
s=s.replace("open('desfile.js',encoding='utf8').read()+","").replace("open('rua.js','w'","open('topo-j.js','w'").replace("open('lugares.js',encoding='utf8').read()+","open('lugares.js',encoding='utf8').read()+'\\n'+open('topo.js',encoding='utf8').read()+")
exec(s)
t=open('topo-j.js',encoding='utf8').read()
def r(a,b):
    global t
    assert t.count(a)==1,(t.count(a),a);t=t.replace(a,b)
r('/* igreja da praça */\nif(','/* sem igreja no topo */\nif(0&&')
r('if(LEM||PRO||!(x+w>32.6&&x<40.2))','if(1)')
r('[8,16,24,32,40,48,56,64]','[33.4,38.9,49.1,54.6]')
r('poe(l,DIA?57.55','poe(l,DIA?66')
open('topo-j.js','w',encoding='utf8').write(t)
