import * as T from 'three';
/* mesa de papel: 12 cartões pop-up em roda. quadro(t) é função pura do tempo, dá pra dividir entre processos */
const Q=new URLSearchParams(location.search),W=+(Q.get('w')||810),H=+(Q.get('h')||1440),AM=+(Q.get('n')||24),FIM=Q.get('fim')||'vem';
const PI=Math.PI,VERT=H>W*1.3;
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),lin=(t,a,b)=>cl((t-a)/(b-a)),io=t=>t<.5?4*t*t*t:1-(-2*t+2)**3/2,out=t=>1-(1-t)**3,vai=(t,s=1.7)=>t<=0?0:t>=1?1:1+(s+1)*(t-1)**3+s*(t-1)**2,mist=(a,b,t)=>a+(b-a)*t;
const rnd=s=>()=>(s=(s*16807)%2147483647)/2147483647;
await Promise.all(['900 40px San','400 40px Cav','400 40px Bagel','800 40px Gab','600 40px Fig'].map(f=>document.fonts.load(f)));
const pega=async u=>(await fetch(u)).text(),MASC=(await pega('novo/img/dichavaldo.svg')).replace(/^[\s\S]*?<svg[^>]*>/,'').replace(/<\/svg>\s*$/,'');
const b64=async u=>{const b=await(await fetch(u)).blob();return new Promise(r=>{const f=new FileReader();f.onload=()=>r(f.result);f.readAsDataURL(b)})};
const IC0=0&&await Promise.all([1,2,3].map(i=>b64(`novo/icones/app-${i}-512.png`)));

const rd=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true,powerPreference:'high-performance'});rd.setSize(W,H);rd.shadowMap.enabled=true;rd.shadowMap.type=T.BasicShadowMap;rd.toneMapping=T.NoToneMapping;document.body.append(rd.domElement);
const cn=new T.Scene();cn.background=new T.Color('#04140d');const cam=new T.PerspectiveCamera(44,W/H,.5,60);

/* ── texturas de papel ── */
const grao=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d'),d=x.createImageData(256,256),r=rnd(7);for(let i=0;i<65536;i++){const v=128+(r()-.5)*44;d.data.set([v,v,v,255],i*4)}x.putImageData(d,0,0);x.globalAlpha=.5;x.filter='blur(1.2px)';x.drawImage(c,0,0);return c})();
const tela=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const papel=(x,w,h,f=.16)=>{x.save();x.globalCompositeOperation='source-atop';x.globalAlpha=f;x.fillStyle=x.createPattern(grao,'repeat');x.globalCompositeOperation='overlay';/* só onde há papel */x.restore();const[c,k]=tela(w,h);k.drawImage(x.canvas,0,0);k.globalCompositeOperation='source-atop';k.globalAlpha=f;k.fillStyle=k.createPattern(grao,'repeat');k.fillRect(0,0,w,h);return c};
const tex=c=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;return t};
/* vincos bem leves, como papel que já foi dobrado */
const vinco=(x,w,h,s)=>{const r=rnd(s*97+3),cx=w*(.35+r()*.3),cy=h*(.35+r()*.3),P=[[0,0],[w,0],[w,h],[0,h]];P.forEach((p,i)=>{const q=P[(i+1)%4];x.fillStyle=`rgba(${i%2?0:255},${i%2?0:255},${i%2?0:255},${.035+r()*.045})`;x.beginPath();x.moveTo(cx,cy);x.lineTo(...p);x.lineTo(...q);x.fill()})};
const cor=(c,s=1)=>{const[k,x]=tela(512,512);x.fillStyle=c;x.fillRect(0,0,512,512);vinco(x,512,512,s);return tex(papel(x,512,512,.2))};
const svgT=async(corpo,vw,vh,px=4,tx)=>{const w=Math.round(vw*px),h=Math.round(vh*px),im=new Image();im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 ${vw} ${vh}" width="${w}" height="${h}">${corpo}</svg>`);await im.decode();const[c,x]=tela(w,h);x.drawImage(im,0,0,w,h);if(tx)for(const[t,a,b,s,k]of tx){x.font=`800 ${s*px}px Gab`;x.textAlign='center';x.fillStyle=k;x.fillText(t,a*px,b*px)}return tex(papel(x,w,h,.17))};
/* a cor do dia muda ao longo da rua */
const VAR=Q.get('v')||'kit',KIT=VAR==='kit',DES=VAR==='desfile',MIX_=VAR==='mix',NOVO=['calor','prev','quim','nao','enq','rua','cin','app','pro'].includes(VAR),PRO=VAR==='pro',LANC=PRO||VAR==='app',LEM=Q.get('lem')||'',CIN=VAR==='cin',ENQ_=Q.has('enq')||!!LEM,PRA=VAR==='calor',CHU=VAR==='prev',TER=VAR==='quim',SAL=VAR==='nao',SOL_=PRA,DIA=KIT||DES||MIX_||(NOVO&&VAR!=='quim'),HORA=PRO?[[0,1.02,.90,.82],[8,1.08,1.02,.95],[20,1.12,1.1,1.02],[34,1.12,1.05,.94],[42,1.08,.84,.66],[48,.86,.56,.58],[54,.44,.35,.54],[60,.31,.27,.50],[72,.27,.24,.48]]:CIN?[[0,.98,.88,.90],[72,.98,.88,.90]]:CHU?[[0,.70,.76,.92],[14,.60,.66,.86],[34,.56,.60,.84],[42,.66,.68,.84],[52,1.02,.92,.80],[72,1.1,.92,.74]]:TER?[[0,.50,.40,.66],[30,.42,.34,.62],[50,.44,.35,.60],[60,.66,.46,.62],[72,.86,.60,.62]]:SAL?[[0,.98,.80,.82],[36,.94,.76,.80],[72,.92,.72,.80]]:SOL_?[[0,1.06,.98,.88],[12,1.12,1.1,1.02],[44,1.12,1.06,.96],[56,1.06,.82,.66],[72,.8,.52,.55]]:!DIA?[[0,.44,.32,.50],[12,.33,.27,.50],[72,.27,.24,.48]]:[[0,1.02,.93,.84],[10,1.08,1.03,.96],[20,1.12,1.1,1.02],[29,1.1,1.0,.86],[36,1.04,.74,.58],[42,.60,.42,.56],[49,.31,.27,.50],[72,.27,.24,.48]];
const GL=`varying float vWX;vec3 hora(float x){${HORA.slice(1).map((h,i)=>{const a=HORA[i];return`if(x<${h[0].toFixed(1)})return mix(vec3(${a.slice(1).map(v=>v.toFixed(3))}),vec3(${h.slice(1).map(v=>v.toFixed(3))}),clamp((x-${a[0].toFixed(1)})/${(h[0]-a[0]).toFixed(1)},0.,1.));`}).join('')}return vec3(${HORA.at(-1).slice(1).map(v=>v.toFixed(3))});}`;
const rem=m=>{m.onBeforeCompile=s=>{s.vertexShader='varying float vWX;'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n{vec4 q=vec4(transformed,1.);\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;\n#endif\nvWX=(modelMatrix*q).x;}');s.fragmentShader=GL+s.fragmentShader.replace('vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;','vec3 outgoingLight = (reflectedLight.directDiffuse + reflectedLight.indirectDiffuse)*hora(vWX) + totalEmissiveRadiance;')};m.customProgramCacheKey=()=>'rua';return m};
const mat=(m,o={})=>rem(new T.MeshLambertMaterial({map:m,side:T.DoubleSide,...o})),matA=m=>mat(m,{alphaTest:.5});
const sol=(m,o={})=>{const q=mat(m,o);return q};
const M=(g,m,s=1)=>{const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=!!s;return o};
