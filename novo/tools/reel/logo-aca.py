# logo da acaflor tirada do fim do vídeo original, com o fundo creme dela (o cartão da capa usa o mesmo creme)
import sys,numpy as np
from PIL import Image
a=np.asarray(Image.open(sys.argv[1]).convert('RGB').crop((285,1155,797,1325)).resize((1536,510),3)).astype(float)
bg=np.median(a[:12].reshape(-1,3),0);a[np.abs(a-bg).max(2)<7]=bg
g=lambda v:(v/255)**1.6*255  # compensa a luz da cena
Image.fromarray(g(a).astype('uint8')).save('aca/logo.png');print('#%02x%02x%02x'%tuple(int(v) for v in g(bg)))
