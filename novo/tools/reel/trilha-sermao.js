// Trilha original: aperto, silêncio, abraço. Caixinha, marimba e papel, no tempo das cenas
const fs=require('fs'),SR=44100,DUR=31.2,S2=7.1,S3=13.4,PC=3.4,S4=23.6,S5=26.9,q=PC/8,N=SR*DUR|0,L=new Float32Array(N),Rr=new Float32Array(N);let s=99;const rn=()=>(s=(s*16807)%2147483647)/2147483647*2-1;
const NT={C:0,D:2,E:4,F:5,G:7,A:9,B:11},hz=n=>440*2**((NT[n[0]]+(n[1]==='#')+12*(+n.slice(-1)+1)-69)/12);
const som=(t,f,d,v,par,pan=0,at=.002)=>{const i0=t*SR|0,n=Math.min(N-i0,d*SR|0),l=Math.cos((pan+1)*Math.PI/4),r=Math.sin((pan+1)*Math.PI/4);for(let i=0;i<n;i++){const x=i/SR;let y=0;for(const[m,a,k]of par)y+=a*Math.sin(6.28318*f*m*x)*Math.exp(-k*x);y*=v*Math.min(1,x/at)*Math.min(1,(n-i)/600);L[i0+i]+=y*l*1.4;Rr[i0+i]+=y*r*1.4}};
/* ruído filtrado: papel */
const papel=(t,d,v,f0,f1,pan0=0,pan1=0,gr=0)=>{const i0=t*SR|0,n=Math.min(N-i0,d*SR|0);let a=0,b=0,g=1;for(let i=0;i<n;i++){const u=i/n,f=f0*(f1/f0)**u,w=2*Math.sin(Math.PI*Math.min(.24,f/SR));if(gr&&i%gr===0)g=.35+Math.abs(rn())*1.1;const x=rn();b+=w*a;const h=x-b-.75*a;a+=w*h;const e=Math.sin(Math.PI*u**.6)**1.5,p=pan0+(pan1-pan0)*u,y=a*v*e*g;L[i0+i]+=y*(1-p)*.8;Rr[i0+i]+=y*(1+p)*.8}};
const CX=[[1,1,3.4],[2.76,.32,7],[5.4,.14,13],[2,.2,5]],MR=[[1,1,7],[3.93,.26,22],[9.2,.07,40]],BX=[[1,1,3],[2,.2,6]],PD=[[1,.7,.9],[2,.2,1.4],[3,.08,2]],guizo=(t,v)=>{for(let k=0;k<4;k++)som(t+k*.006,5200+k*870+rn()*200,.16,v*.028,[[1,1,26],[1.47,.6,30]],rn()*.5)};

const FL=[[1,1,2.2],[2,.18,4],[3,.05,6]],bum=(t,f,v)=>{som(t,f,.5,v,[[1,1,9],[2.1,.35,20],[3.7,.12,40]]);papel(t-.02,.09,v*1.1,900,300)},toc=(t,f,v,p=0)=>som(t,f,.16,v,[[1,1,34],[2.7,.35,55]],p),plop=(t,n,v=.13,p=0)=>{som(t,hz(n),.3,v,MR,p);som(t+.005,hz(n)*2,.14,v*.4,[[1,1,30]],p)};
/* 1. os sermões: baque a cada balão, relógio que aperta */
[[0,82],[1.32,73],[2.62,65]].forEach(([t,f],k)=>{bum(t+.02,f,.55);['C3','D#3','F#3'].slice(0,k+1).forEach((n,j)=>som(t+.02,hz(n),1.1,.12,MR,(j-1)*.5));papel(Math.max(0,t-.2),.24,.5,600,3000)});
for(let i=0;i<12;i++){const t=1.9+i*.27+(i%3)*.05;toc(t,300+i*26,.12+i*.006,i%2?.7:-.7);papel(t-.12,.15,.22,900,3200,i%2?.7:-.7)}
{let t=.6,d=.6,k=0;while(t<S2-.12){toc(t,k%2?1150:1420,.03+.035*t/S2,.1);som(t,hz(k%4<2?'C3':'C#3'),.3,.05+.09*t/S2,MR,-.2);t+=d;d=Math.max(.17,d*.94);k++}}
['C2','G2','C#3','F#3'].forEach((n,j)=>{const i0=.3*SR|0,m=(S2-.3)*SR|0;for(let i=0;i<m;i++){const x=i/SR,y=Math.sin(6.28318*hz(n)*x+Math.sin(x*31+j)*.25)*.05*(i/m)**2*Math.min(1,(m-i)/900);L[i0+i]+=y;Rr[i0+i]+=y}});papel(3.5,.3,.45,700,2600);toc(3.75,240,.14);papel(4.3,.3,.45,700,2600);toc(4.56,200,.16);papel(5.6,1.5,.55,300,5200);
/* 2. amassam e caem */
for(let i=0;i<15;i++){const t=S2+.02+i*.045,p=((i*7)%9)/4.5-1;papel(t,.22,.26,1300,3000,p,p,260);papel(t+.08,.13,.17,2200,1300,p,p,170);toc(t+.62+(i%4)*.06,150+((i*5)%7)*18,.1,p);toc(t+.92+(i%4)*.05,190+((i*3)%7)*18,.045,p)}bum(S2,55,.4);
papel(S2+.95,.34,.3,600,2000);toc(S2+1.2,230,.09);[['E5',8.45],['D5',8.95],['G4',9.45]].forEach(([n,t])=>som(t,hz(n),2.4,.13,CX,.1));['A2','E3','C4'].forEach((n,j)=>som(8.4,hz(n),2.6,.07,PD,(j-1)*.4,.5));
papel(S2+3.0,.4,.32,500,2200,.6,.4);plop(S2+3.32,'G4',.14,.4);plop(S2+3.48,'C5',.14,.4);
{const t=S2+3.68;papel(t-.05,.3,.3,900,3000,.3,0);['F2','C3','A3','C4','E4'].forEach((n,j)=>som(t,hz(n),2.4,.085,PD,j/2-1,.12));som(t,hz('F2'),1.6,.24,BX);['A4','C5','E5'].forEach((n,k)=>som(t+k*.09,hz(n),1.8,.12,CX,k/2-.5));[['G4',.75],['C5',.98],['E5',1.21],['G5',1.5]].forEach(([n,d])=>som(t+d,hz(n),1.9,.16,CX,.1));['C3','G3','E4'].forEach((n,j)=>som(t+1.21,hz(n),1.7,.09,PD,(j-1)*.4,.06))}
papel(S3-.75,1.1,.7,400,3000,-.7,.7);['C5','D5','E5','G5','A5','C6'].forEach((n,k)=>som(S3-.5+k*.075,hz(n),.9,.07,CX,k/2.5-1));
/* 3. o app: a melodia anda */
const AC=[['C3','E4','G4','C5'],['B2','D4','G4','B4'],['A2','E4','A4','C5'],['F2','C4','F4','A4'],['C3','E4','G4','C5'],['G2','D4','G4','B4'],['A2','C4','E4','A4'],['F2','C4','F4','A4'],['G2','D4','F4','B4'],['C3','E4','G4','C5']],
 ML=['E5 1 G5 1.5 E5 .5 D5 1','D5 1.5 B4 .5 G4 2','C5 1 E5 1.5 C5 .5 B4 1','A4 1.5 C5 .5 F5 2','E5 1 G5 1.5 A5 .5 G5 1','D5 1.5 E5 .5 D5 2','C5 1 E5 1 A5 1.5 G5 .5','F5 1.5 E5 .5 C5 2','D5 1 F5 1 G5 1 B5 1','C6 4'];
AC.forEach((c,i)=>{const t0=S3+i*PC/2,ult=i===9;som(t0,hz(c[0]),ult?2.6:1.3,.27,BX);if(!ult)som(t0+2.5*q,hz(c[0]),.6,.13,BX);c.slice(1).forEach((n,j)=>som(t0,hz(n),ult?2.6:1.8,.045,PD,(j-1)*.5,.06));
 const s=ML[i].split(' ');let t=t0;for(let k=0;k<s.length;k+=2){som(t,hz(s[k]),ult?2.4:1.5,.17,CX,.12);som(t,hz(s[k])/2,.7,.07,MR,-.15);t+=+s[k+1]*q}
 if(!ult)for(let k=0;k<8;k++){som(t0+k*q/2,hz(c[1+[0,1,2,1,0,2,1,2][k]]),.4,k%2?.05:.075,MR,k%2?.5:-.5);if(i>1)papel(t0+k*q/2,.05,k%2?.07:.13,5200,7800,.2,.2)}if(i>1&&!ult)[0,2].forEach(k=>som(t0+k*q,62,.22,.26,[[1,1,16],[2,.2,40]]))});
/* sons das cenas */
for(let k=0;k<3;k++){const t=S3+k*PC;papel(t+.22,.34,.3,700,2300);toc(t+.5,250,.1);papel(t+PC-.12,.6,.5,600,3600,-.1,.2)}papel(S4+PC-.2,.6,.4,600,3400);
['C5','D5','E5','G5','A5'].forEach((n,i)=>plop(S3+.36+i*.09,n,.07,i%2?.4:-.4));plop(S3+1.5,'G5',.1);som(S3+1.85,hz('C6'),1.2,.12,CX,.3);som(S3+1.95,hz('G6'),1.2,.1,CX,.3);
for(let l=0;l<5;l++){papel(S3+PC+.25+l*.06,.1,.16,2500,4500);plop(S3+PC+1.0+l*.12,['C5','E5','G5','A5','C6'][l],.08,.35)}plop(S3+PC+1.9,'E6',.07,.35);
{const t=S3+2*PC+.45;papel(t,1.5,.42,500,1900,-.3,.3);papel(t+1.55,1.35,.36,1700,420,.3,-.3)}
toc(S4+.4,200,.14);toc(S4+1.05,420,.2);som(S4+1.06,1900,.12,.12,[[1,1,45],[1.6,.6,60]]);bum(S4+1.06,120,.22);papel(S4+.95,.3,.25,700,2200);
papel(S5+.3,.34,.3,700,2300);toc(S5+.6,240,.12);papel(S5+.9,.34,.3,700,2300);toc(S5+1.2,270,.12);plop(S5+1.62,'G5',.09,.4);['C5','E5','G5','C6','E6','G6'].forEach((n,k)=>som(S3+9*PC/2+.42+k*.1,hz(n),2,.09,CX,k/2.5-1));
const sala=b=>{const o=Float32Array.from(b);[[.029,.26],[.047,.2],[.073,.16],[.109,.11],[.167,.07],[.239,.045]].forEach(([d,g])=>{const k=d*SR|0;for(let i=k;i<N;i++)o[i]+=b[i-k]*g});return o},A=sala(L),B=sala(Rr);let m=0;for(let i=0;i<N;i++)m=Math.max(m,Math.abs(A[i]),Math.abs(B[i]));const o=Buffer.alloc(44+N*4);o.write('RIFF',0);o.writeUInt32LE(36+N*4,4);o.write('WAVEfmt ',8);o.writeUInt32LE(16,16);o.writeUInt16LE(1,20);o.writeUInt16LE(2,22);o.writeUInt32LE(SR,24);o.writeUInt32LE(SR*4,28);o.writeUInt16LE(4,32);o.writeUInt16LE(16,34);o.write('data',36);o.writeUInt32LE(N*4,40);for(let i=0;i<N;i++){const f=Math.min(1,(N-i)/(SR*.9)),g=x=>Math.tanh(x/m*1.7)/Math.tanh(1.7)*.9*f*32767|0;o.writeInt16LE(g(A[i]),44+i*4);o.writeInt16LE(g(B[i]),46+i*4)}fs.writeFileSync('trilha-sermao.wav',o);
