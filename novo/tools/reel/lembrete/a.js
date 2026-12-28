import * as T from 'three';
/* teatro de papel: um plano só. creme, preto e um verde; só o frasco tem outra cor. foto(t) é função pura do tempo */
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||810),H=+(Q.get('h')||1440),AM=+(Q.get('n')||12),FIM=60.8,NF=1763,PI=Math.PI;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lin=(t,a,b)=>cl((t-a)/(b-a)),io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3,vai=(t,s=1.4)=>t<=0?0:t>=1?1:1+(s+1)*(t-1)**3+s*(t-1)**2,mist=(a,b,t)=>a+(b-a)*t;
await Promise.all(['900 40px Ar','400 40px Lg','600 40px Ha'].map(f=>document.fonts.load(f)));
const img=async u=>createImageBitmap(await(await fetch(u)).blob());
