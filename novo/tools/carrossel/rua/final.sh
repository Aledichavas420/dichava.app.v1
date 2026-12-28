# renderiza tudo em tamanho final, 4 processos
rm -rf F; mkdir F
f(){ V=$1 P=$2 timeout 1500 node roda.js 1 44 F/$3 $4 >> F/$3.log 2>&1; }
E='[{"logo":"acaflor.png"},{},{},{},{},{}]'
(f desfile '[]' desfile "4 20 36 52 68"; f kit '[]' kit "4 36 68") &
(f desfile '[]' desfile "12 28 44 60"; f kit '[]' kit "12 44"; f kit "$E" exemplo "68") &
(f amigo '[]' amigo "4 20 36 52 68"; f kit '[]' kit "20 52") &
(f amigo '[]' amigo "12 28 44 60"; f kit '[]' kit "28 60") &
wait
python3 - <<'E'
from PIL import Image
import os
O='../pop/saida/bloco'
for v,n in[('desfile','1-quem-vem-no-bloco'),('kit','2-kit-do-bloco'),('amigo','3-amigo-passou-mal')]:
    os.makedirs(f'{O}/{n}',exist_ok=True);im=Image.new('RGB',(5*440+60,2*550+30),'#fff');T=Image.new('RGB',(9720,1350))
    for i in range(9):
        a=Image.open(f'F/{v}/{4+8*i}.png').convert('RGB').crop((60,0,1140,1350));a.save(f'{O}/{n}/{i+1:02d}.jpg',quality=95,subsampling=0);im.paste(a.resize((440,550),Image.LANCZOS),(10+i%5*450,10+i//5*560));T.paste(a,(i*1080,0))
    im.save(f'../pop/saida/previa-bloco-{v}.jpg',quality=92);T.resize((4860,675),Image.LANCZOS).save(f'../pop/saida/rua-bloco-{v}.jpg',quality=90)
Image.open('F/exemplo/68.png').convert('RGB').crop((60,0,1140,1350)).save(f'{O}/exemplo-trio-com-logos.jpg',quality=95)
print('FIM')
E
