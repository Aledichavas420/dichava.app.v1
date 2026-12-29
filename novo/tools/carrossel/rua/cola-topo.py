# junta as fatias: python3 cola-topo.py pasta saida.png
import sys
from PIL import Image
P=[Image.open(f'{sys.argv[1]}/{x}.png').convert('RGB') for x in(36,44,52)];w,h=P[0].size;m=round(w/20);k=w-2*m
o=Image.new('RGB',(3*k,h))
for i,p in enumerate(P):o.paste(p.crop((m,0,w-m,h)),(i*k,0))
o.save(sys.argv[2]);print(o.size)
