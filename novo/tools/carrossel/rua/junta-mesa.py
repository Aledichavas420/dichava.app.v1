# monta mesa-v.js (vídeo "O painel novo"): ajudantes do cenário + letreiros do boneco + mesa.js
import re
L=lambda f:open(f,encoding='utf8').read()
c=L('cab.js');a=c.index('/* a cor do dia');b=c.index("const mat=(m,o={})");c=c[:a]+"const VAR='kit',rem=m=>m;\n"+c[b:]
c=re.sub(r"rd\.shadowMap\.type=[^;]*;","",c)
def pega(f,*ini):
    ls=L(f).split('\n');return '\n'.join(next(l for l in ls if l.startswith(i)) for i in ini)+'\n'
o=c+"\nconst noite=()=>0,CAP=(w,h,d)=>new T.BoxGeometry(w,h,d);\n"
o+=pega('mundo.js','const caixa=','const C1=','const BRc=','let LZ=','const folha=','const poe=','const quebra=','const tit=','const corpo=','const U=','const imag=','function uvCaixa2(')
o+=next(l for l in L('../pop/papel.js').split('\n') if l.startswith('const luzM='))+'\n'
p=L('pecas.js').split('\n');o+=next(l for l in p if l.startswith('const cabe='))+'\n'+next(l for l in p if l.startswith('const tt='))+'\n'
o+=next(l for l in L('trio.js').split('\n') if l.startswith('const LOGO='))+'\n'
o+=pega('lugares.js','const ALA=','const semS=','const bota=')
o+=pega('lancamento.js','const TELA=','const telaT=','const chapaR=')
b=L('boneco.js').split('\n');i=next(k for k,l in enumerate(b) if l.startswith('const HF='));j=next(k for k,l in enumerate(b) if l.startswith('rd.toneMapping'))
bl='\n'.join(b[i:j+1])
o+="import{gente}from'./gente.js';\n".join(['','']) if 0 else ''
ti=next(l for l in b if l.startswith('const tira='));bi=next(l for l in b if l.startswith('const bilhete='))
o+=bl+"\nconst E1=W/1080;\n"+ti+'\n'+bi+'\n'+L('mesa.js')
open('mesa-v.js','w',encoding='utf8').write("import {gente} from './gente.js';\n"+o)
open('mesa.html','w',encoding='utf8').write(L('mun.html').replace('mun.js','mesa-v.js'))
