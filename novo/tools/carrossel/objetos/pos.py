from PIL import Image
import numpy as np,json,sys
P=sys.argv[1]
def faz(n,box,el,er,w,out,q=86):
    a=np.asarray(Image.open(n)).astype(float);H,W=a.shape[:2];x0,y0,x1,y1=[int(v) for v in (box[0]*W,box[1]*H,box[2]*W,box[3]*H)];a=a[y0:y1,x0:x1];w0=a.shape[1];x=np.arange(w0)/w0
    s=lambda t:np.clip(t,0,1)**2*(3-2*np.clip(t,0,1))
    a[...,3]*=(s(x/el) if el else 1)*(s((1-x)/er) if er else 1)
    im=Image.fromarray(a.clip(0,255).astype('uint8'));im=im.resize((w,round(w*a.shape[0]/w0)),Image.LANCZOS);im.save(P+'/img/'+out,quality=q,method=6);return im.size
B=(.035,.03,1,1)
print([faz(f'trio-{i}.png',B,.03,.13,1300,f'trio-{i}.webp') for i in range(6)][0])
c=[[.2165,.51801],[.5842,.53765],[.58372,.79815],[.21805,.76842]]
print(json.dumps([[round((x-B[0])/(B[2]-B[0]),5),round((y-B[1])/(B[3]-B[1]),5)] for x,y in c]))
print(faz('sombrinha.png',(0,0,1,1),0,0,900,'sombrinha.webp'),faz('casa.png',(0,.0,1,1),.17,.2,900,'casa.webp'))
