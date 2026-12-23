// Só efeitos de papel e uma marimba discreta em dó, para somar à narração original
const fs=require('fs'),SR=44100,DUR=65.3,N=SR*DUR|0,L=new Float32Array(N),Rr=new Float32Array(N);let s=99;const rn=()=>(s=(s*16807)%2147483647)/2147483647*2-1;
const NT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=n=>440*2**((NT[n[0]]+(n[1]==='#')+12*(+n.slice(-1)+1)-69)/12);
const som=(t,f,d,v,par,pan=0,at=.002)=>{const i0=t*SR|0,n=Math.min(N-i0,d*SR|0),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);for(let i=0;i<n;i++){const x=i/SR;let y=0;for(const[m,a,k]of par)y+=a*Math.sin(6.28318*f*m*x)*Math.exp(-k*x);y*=v*Math.min(1,x/at)*Math.min(1,(n-i)/600);L[i0+i]+=y*l*1.4;Rr[i0+i]+=y*r*1.4}};
/* ruído filtrado: papel */
const papel=(t,d,v,f0,f1,pan0=0,pan1=0,gr=0)=>{const i0=t*SR|0,n=Math.min(N-i0,d*SR|0);let a=0,b=0,g=1;for(let i=0;i<n;i++){const u=i/n,f=f0*(f1/f0)**u,w=2*Math.sin(Math.PI*Math.min(.24,f/SR));if(gr&&i%gr===0)g=.35+Math.abs(rn())*1.1;const x=rn();b+=w*a;const h=x-b-.75*a;a+=w*h;const e=Math.sin(Math.PI*u**.6)**1.5,p=pan0+(pan1-pan0)*u,y=a*v*e*g;L[i0+i]+=y*(1-p)*.8;Rr[i0+i]+=y*(1+p)*.8}};
const CX=[[1,1,3.4],[2.76,.32,7],[5.4,.14,13],[2,.2,5]],MR=[[1,1,7],[3.93,.26,22],[9.2,.07,40]],BX=[[1,1,3],[2,.2,6]],PD=[[1,.7,.9],[2,.2,1.4],[3,.08,2]],guizo=(t,v)=>{for(let k=0;k<4;k++)som(t+k*.006,5200+k*870+rn()*200,.16,v*.028,[[1,1,26],[1.47,.6,30]],rn()*.5)};

const toc=(t,f,v,p=0)=>som(t,f,.16,v,[[1,1,34],[2.7,.35,55]],p),plop=(t,n,v=.1,p=0)=>som(t,hz(n),.3,v,MR,p),pl=t=>{papel(t+.04,.3,.3,700,2400);toc(t+.27,230,.1)},bate=(t,v=.3)=>{som(t,95,.35,v,[[1,1,14],[2.1,.35,26]]);papel(t-.02,.1,v*1.3,900,300)};
/* mala e lista */
papel(0,.35,.4,500,1800);[.6,1.8,2.0,2.22,3.35].forEach((t,i)=>{papel(t-.1,.2,.28,1800,700,-.3+i*.2);toc(t+.26,170+i*18,.16,-.3+i*.2)});[.95,2.23,3.69].forEach(t=>toc(t,560,.12,.4));plop(4.4,'E4',.12,.5);plop(4.52,'G4',.1,.5);toc(5.62,420,.14,.4);bate(7.3,.34);
papel(10.35,.3,.35,2000,500);pl(10.6);papel(11.55,.5,.4,500,3000,.6,.3);toc(12.12,150,.26,.3);plop(12.16,'C4',.14,.3);toc(13.32,190,.2,.15);pl(14.45);
/* viradas: aviãozinho passa */
[16.7,23.1,34.62,42.32,53.12,61.4].forEach((t,i)=>{papel(t-.5,1.15,.5,450,3600,-.8,.8);toc(t+.55,140,.1)});
/* documentos */
[17.05,17.55,17.8].forEach((t,i)=>{papel(t,.25,.3,900,2600,[0,-.5,.5][i]);plop(t+.2,['C4','E4','G4'][i],.08)});pl(16.95);pl(18.3);papel(19.1,.85,.28,3000,4800,.2,.4,90);bate(20.55,.36);papel(21.7,.4,.25,900,2200,-.5);
/* frasco */
bate(23.32,.4);pl(23.5);pl(25.35);papel(25.9,.4,.2,700,1800,.7,.1);pl(29.45);plop(29.85,'G4',.1,.5);papel(29.75,.25,.25,900,2400,.5);plop(30.95,'C5',.1,.5);toc(31.6,330,.2,.5);pl(32.2);plop(32.45,'E4',.1,.5);for(let i=0;i<7;i++)som(32.95+i*.06-.35,700+i*70,.07,.05,[[1,1,45]],.4);bate(33.2,.4);
/* calendário */
pl(34.85);pl(36.2);['C4','D4','E4','G4','A4','C5','D5','E5','G5','A5'].forEach((n,k)=>{plop(36.6+k*.2,n,.075,-.4+k*.09);papel(36.45+k*.2,.12,.14,2200,4200,-.4+k*.09)});[37.2,37.55,37.9].forEach((t,i)=>toc(t,300+i*40,.13,-.4+i*.3));pl(39.6);[40.1,40.32].forEach((t,i)=>plop(t,['C5','E5'][i],.09,.4));toc(40.45,260,.15,.5);plop(40.8,'G4',.11,.5);
/* globo */
pl(42.5);papel(42.8,1.6,.14,900,2200,-.4,.1);bate(43.6,.36);plop(44.45,'G4',.1);pl(45.0);papel(47.3,1.6,.14,900,2400,.1,.5);pl(48.65);plop(48.95,'C5',.1,.4);pl(50.65);
/* fim */
pl(53.35);papel(54.55,.45,.4,1800,500);bate(55.03,.42);toc(55.12,900,.1,-.2);toc(55.2,900,.1,.2);pl(54.65);plop(55.6,'E4',.1,.4);papel(56.2,.5,.25,700,2400,.7,0);bate(56.75,.24);plop(56.8,'G4',.1);plop(56.92,'C5',.1);pl(57.75);
papel(61.55,.6,.5,900,5200);['C5','E5','G5','C6','E6'].forEach((n,k)=>som(61.75+k*.08,hz(n),1.6,.085,CX,k/2-1));[61.95,62.27,62.59].forEach(t=>pl(t-.06));plop(62.35,'G4',.1);for(let i=0;i<10;i++)papel(63+i*.09,.05,.08,3200,5200,(i%5)/2.5-1);
/* marimba bem baixa, em dó, só nos apoios */
{const S='C4 G4 E4 G4 A3 E4 C4 E4 C4 G4 E4 A4 G3 D4 G4 E4'.split(' '),q=.42;for(let t=10.6,k=0;t<60.8;t+=q,k++){if(Math.floor((t-10.6)/13.44)%5===4)continue;som(t,hz(S[k%16]),.5,k%4?.028:.042,MR,k%2?.35:-.35);if(k%8===0)som(t,hz(S[k%16])/2,.9,.05,BX)}}
const sala=b=>{const o=Float32Array.from(b);[[.029,.26],[.047,.2],[.073,.16],[.109,.11],[.167,.07],[.239,.045]].forEach(([d,g])=>{const k=d*SR|0;for(let i=k;i<N;i++)o[i]+=b[i-k]*g});return o},A=sala(L),B=sala(Rr);let m=0;for(let i=0;i<N;i++)m=Math.max(m,Math.abs(A[i]),Math.abs(B[i]));const o=Buffer.alloc(44+N*4);o.write('RIFF',0);o.writeUInt32LE(36+N*4,4);o.write('WAVEfmt ',8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write('data',36);o.writeUInt32LE(N*4,40);for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/(SR*.9)),g=x=>Math.tanh(x)*f*32767|0;o.writeInt16LE(g(A[i]),44+i*4);o.writeInt16LE(g(B[i]),46+i*4)}fs.writeFileSync('efeitos-mala.wav',o);
