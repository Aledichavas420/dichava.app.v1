timeout 1200 bash -c 'until grep -q FIM ../rua/final.log; do sleep 3; done'
rm -rf F; mkdir F
f(){ V=$1 P='[]' timeout 1200 node roda.js 1 44 F/$2 $3 >> F/$2.log 2>&1; }
f mix mix "4 36 68" & (f mix mix "12 44"; f amigo amigo "68") & f mix mix "20 52" & f mix mix "28 60" & wait
python3 - <<'E'
from PIL import Image
import os
O='../pop/saida/bloco'
c=lambda f:Image.open(f).convert('RGB').crop((60,0,1140,1350))
def monta(v,n,fs):
    os.makedirs(f'{O}/{n}',exist_ok=True);im=Image.new('RGB',(5*440+60,2*550+30),'#fff')
    for i,f in enumerate(fs): a=c(f);a.save(f'{O}/{n}/{i+1:02d}.jpg',quality=95,subsampling=0);im.paste(a.resize((440,550),Image.LANCZOS),(10+i%5*450,10+i//5*560))
    im.save(f'../pop/saida/previa-bloco-{v}.jpg',quality=92)
monta('mix','4-vai-misturar',[f'F/mix/{4+8*i}.png' for i in range(9)])
monta('amigo','3-amigo-passou-mal',[f'../rua/F/amigo/{4+8*i}.png' for i in range(8)]+['F/amigo/68.png'])
print('PRONTO')
E
