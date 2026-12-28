export P='[{"logo":"acaflor.png"},{},{},{},{},{}]'
(V=amigo timeout 58 node roda.js .5 5 qa 4 12 20 & V=amigo timeout 58 node roda.js .5 5 qa 28 36 44 & V=amigo timeout 58 node roda.js .5 5 qa 52 60 68 & V=kit timeout 58 node roda.js .5 5 qk 60 68 & wait) 2>&1 | cut -c1-300
python3 - <<'E'
from PIL import Image
im=Image.new('RGB',(4*548,3*683),'#fff')
L=[f'qa/{4+8*i}.png' for i in range(9)]+['qk/60.png','qk/68.png']
for i,f in enumerate(L):
    try:im.paste(Image.open(f).convert('RGB').crop((30,0,570,675)),(i%4*548,i//4*683))
    except Exception as e:print(e)
im.save('am.png')
E
