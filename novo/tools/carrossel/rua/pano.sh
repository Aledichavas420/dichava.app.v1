# pano.sh escala amostras : 8 fatias em 4 processos e folha
rm -f q/*.png; for g in "4 36" "12 44" "20 52" "28 60"; do timeout 58 node roda.js $1 $2 q $g 2>&1 | head -c 1500 & done; wait
python3 - $1 <<'E'
from PIL import Image
import sys
e=float(sys.argv[1]);w,h,m=round(1080*e),round(1350*e),round(60*e);im=Image.new('RGB',(8*w,h))
for i in range(8):
    try:a=Image.open(f'q/{4+8*i}.png').convert('RGB');im.paste(a.crop((m,0,m+w,h)),(i*w,0))
    except Exception as x:print(x)
im.save('pan.png');im.crop((0,0,4*w,h)).save('p1.png');im.crop((4*w,0,8*w,h)).save('p2.png')
E
