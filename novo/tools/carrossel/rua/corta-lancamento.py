from PIL import Image
import os
os.makedirs('lan-e',exist_ok=True)
for p,nome in(('a','13-01-o-app-mudou'),('p','14-01-o-seu-dia-numa-tela')):
    F=[]
    for i,c in enumerate([4,12,20,28,36,44,52,60]):
        im=Image.open(f'lan-f/{p}/{c}.png').convert('RGB');assert im.size==(1200,1350),im.size
        im=im.crop((60,0,1140,1350));im.save(f'lan-e/{nome}-{i+1}.jpg',quality=93,subsampling=0);F.append(im.resize((540,675)))
    f=Image.new('RGB',(4*548,2*683),'#fff')
    for i,x in enumerate(F):f.paste(x,(i%4*548,i//4*683))
im=Image.open('lan-f/v/60.05.png').convert('RGB');print(im.size);im.crop((60,0,1140,1920)).save('lan-e/11-01-story-amanha-tem-novidade.jpg',quality=93,subsampling=0)
