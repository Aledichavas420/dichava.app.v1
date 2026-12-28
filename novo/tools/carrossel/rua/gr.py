import sys
from PIL import Image,ImageDraw
o=sys.argv[1];f=sys.argv[2:];w=300;h=533;n=8
s=Image.new('RGB',(n*(w+4),((len(f)+n-1)//n)*(h+4)))
for i,x in enumerate(f):
    I=Image.open(x).convert('RGB').resize((w,h));ImageDraw.Draw(I).text((6,h-16),x.split('/')[-1][:-4],fill='white');s.paste(I,((i%n)*(w+4),(i//n)*(h+4)))
s.save(o,quality=86)
