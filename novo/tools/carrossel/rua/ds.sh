rm -rf qd; for g in "4 36 68" "12 44" "20 52" "28 60"; do V=desfile timeout 58 node roda.js .5 5 qd $g 2>&1 | cut -c1-260 & done; wait
python3 - <<'E'
from PIL import Image
im=Image.new('RGB',(5*548,2*683),'#fff')
for i in range(9):
    try:im.paste(Image.open(f'qd/{4+8*i}.png').convert('RGB').crop((30,0,570,675)),(i%5*548,i//5*683))
    except Exception as e:print(e)
im.save('ds.png')
E
