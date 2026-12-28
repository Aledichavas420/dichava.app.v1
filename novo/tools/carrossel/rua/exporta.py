# telas altas -> carrossel 1080x1350, stories 1080x1920, versões leves para a página
import sys,os
from PIL import Image
R='/tmp/claude-0/s/788267276115/scratchpad/';D='/home/user/dichava.app.v1/novo/landing/parceiros/img/';Z=R+'zip/unidos-do-dichava-conteudos/'
Y=430
N=dict(kit='1-kit-do-bloco',calor='2-calor',prev='3-prep-pep-camisinha',quim='4-sexo-quimico',nao='5-nao-e-nao',mix='6-vai-misturar',amigo='7-amigo-passou-mal')
for v in sys.argv[1:]:
    if v.endswith('-enq'):
        for i,c in enumerate((12,28),1):
            im=Image.open(f'{R}rua/alto/{v}/{c}.png').convert('RGB').crop((60,0,1140,1920));o=Z+'stories-com-enquete/';os.makedirs(o,exist_ok=True);im.save(f'{o}{v[:-4]}-{i}.png');im.resize((580,1031),3).save(f'{D}st-{v[:-4]}-{i}.webp',quality=80,method=6)
        continue
    for i in range(9):
        im=Image.open(f'{R}rua/alto/{v}/{4+8*i}.png').convert('RGB').crop((60,0,1140,1920));o=f'{Z}carrosseis/{N[v]}/';os.makedirs(o,exist_ok=True)
        c=im.crop((0,Y,1080,Y+1350));c.save(f'{o}{i+1}.png');c.resize((648,810),3).save(f'{D}{v}-{i+1}.webp',quality=78,method=6)
        if i==0:im.resize((580,1031),3).save(f'{D}vd-{v}.webp',quality=76,method=6)
print(sys.argv[1:],'ok')
