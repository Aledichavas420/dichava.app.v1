import sys
from PIL import Image
pre,ts=sys.argv[1],sys.argv[2:];n=(len(ts)+1)//2;ims=[Image.open(f'q/{pre}-{t}.jpg') for t in ts];w,h=ims[0].size
o=Image.new('RGB',(n*(w+4),2*(h+4)))
for i,m in enumerate(ims):o.paste(m,(i%n*(w+4),i//n*(h+4)))
o.save('q/z.png')
