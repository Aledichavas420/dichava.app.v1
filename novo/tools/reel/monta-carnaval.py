s=open('cena.js',encoding='utf8').read()
def r(a,b,n=1):
    global s
    assert s.count(a)>=1,a[:80];s=s.replace(a,b)
def entre(a,b,novo):
    global s
    i=s.index(a);j=s.index(b,i);s=s[:i]+novo+s[j:]
# base: tapete de corte vinho, linhas claras
r("'#1C5A42'","MESA");r("const NE=12","const MESA='#761B54',NE=12");r("rgba(190,235,205,","rgba(255,205,225,");r("0,20,10","40,0,20");r("rgba(210,240,220,","rgba(255,225,238,");r("'#04140d'","'#1a0614'")
# chapéu de bobo da corte
entre("const GORRO=","const DI=",r'''const GORRO=`<g transform="rotate(-5 205 30)"><path d="M112 34C70 10 40-40-14-34C16-92 92-96 140-46C156-28 160 6 160 34Z" fill="#12A5A0"/><path d="M296 34C338 10 368-40 422-34C392-92 316-96 268-46C252-28 248 6 248 34Z" fill="#D81E6A"/><path d="M134 34C130-40 160-92 204-128C248-92 278-40 274 34Z" fill="#FFC93C"/><path d="M204-128C248-92 278-40 274 34H204Z" fill="#F0AE1E"/><rect x="100" y="12" width="208" height="46" rx="23" fill="#fff"/><g fill="#FFC93C" stroke="#C98A10" stroke-width="5"><circle cx="-14" cy="-30" r="20"/><circle cx="422" cy="-30" r="20"/></g><circle cx="204" cy="-126" r="20" fill="#D81E6A"/></g>`;
''')
r("viewBox=\"-1 ${g?-140:-1} 419.6 ${g?502:362}\" width=\"186\"","viewBox=\"${g?-51:-1} ${g?-160:-1} ${g?519.6:419.6} ${g?522:362}\" width=\"${g?230.3:186}\"");r('height="${g?222.5:160.5}"','height="${g?231.4:160.5}"')
r("{s:DI(),w:186,h:223,","{s:DI(),w:230,h:231,")
r('viewBox="-1 -140 419.6 502" width="190" height="227.3"','viewBox="-51 -160 519.6 522" width="235.3" height="236.4"')
r("svgT(cam3[k],190,227.3,5)","svgT(cam3[k],235.3,236.4,5)");s=s.replace("PlaneGeometry(1.9,2.273)","PlaneGeometry(2.353,2.364)").replace("2.273/2","2.364/2")
# peças de carnaval
pecas=r'''/* ── carnaval ── */
const TUR=cor('#12A5A0',61),MAG=cor('#D81E6A',62),VDC=cor('#2FA84F',63),AZC=cor('#2B69C4',64),COR=[VMO,AMA,VDC,AZC];
const sombrinha=(R0,h,cabo,C=COR)=>{const g=new T.Group(),n=8;for(let i=0;i<n;i++){const a0=i/n*PI*2,p=[],u=[],S=5,Q=4;for(let j=0;j<=Q;j++)for(let k=0;k<=S;k++){const v=j/Q,w=k/S,a=a0+w*PI*2/n,b=1-.055*Math.sin(w*PI)*v*v;p.push(Math.cos(a)*R0*v*b,h*(1-v**1.7)-.04*Math.sin(w*PI)*v*h,Math.sin(a)*R0*v*b);u.push(w,v)}const ix=[];for(let j=0;j<Q;j++)for(let k=0;k<S;k++){const q=j*(S+1)+k;ix.push(q,q+1,q+S+1,q+1,q+S+2,q+S+1)}const m=new T.BufferGeometry();m.setAttribute('position',new T.Float32BufferAttribute(p,3));m.setAttribute('uv',new T.Float32BufferAttribute(u,2));m.setIndex(ix);m.computeVertexNormals();g.add(M(m,mat(C[i%C.length])))}const t=M(new T.CylinderGeometry(R0*.03,R0*.03,cabo+h,8),mat(BR));t.position.y=(h-cabo)/2;g.add(t);const b=M(new T.SphereGeometry(R0*.055,12,8),mat(AMA));b.position.y=h+R0*.03;g.add(b);const w=new T.Group();g.position.y=cabo;w.add(g);w.userData.g=g;return w};
const tambor=(q,h,m,f)=>{const g=new T.Group(),c=M(new T.CylinderGeometry(q,q,h,36,1,true),mat(m));c.position.y=h/2;g.add(c);for(const y of[h*.05,h*.95]){const o=M(new T.CylinderGeometry(q*1.04,q*1.04,h*.12,36,1,true),mat(f));o.position.y=y;g.add(o)}const n=12;for(let i=0;i<n*2;i++){const a=i/n/2*PI*2,b=(i+1)/n/2*PI*2,A0=new T.Vector3(Math.cos(a)*q*1.015,i%2?h*.12:h*.88,Math.sin(a)*q*1.015),B0=new T.Vector3(Math.cos(b)*q*1.015,i%2?h*.88:h*.12,Math.sin(b)*q*1.015),o=M(new T.CylinderGeometry(q*.017,q*.017,A0.distanceTo(B0),5),mat(BR));o.position.copy(A0).lerp(B0,.5);o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),B0.sub(A0).normalize());g.add(o)}return g};
const pele=(q,h,f)=>{const g=new T.Group(),a=M(new T.CylinderGeometry(q*1.06,q*1.06,h,36,1,true),mat(f)),b=M(new T.CircleGeometry(q*1.06,36),mat(BR));a.position.y=0;b.rotation.x=-PI/2;b.position.y=h/2;const c=b.clone();c.position.y=h/2-.02;g.add(a,b,c);return g};
const tamborC=(q,h,m,f)=>{const g=tambor(q,h,m,f),p=pele(q,h*.14,f);p.position.y=h;g.add(p);return g};
const pandeiro=(q,m)=>{const g=new T.Group(),a=M(new T.CylinderGeometry(q,q,.16,34,1,true),mat(m)),b=M(new T.CircleGeometry(q,34),mat(BR));a.position.y=.08;b.rotation.x=-PI/2;b.position.y=.155;g.add(a,b);for(let i=0;i<5;i++){const c=i/5*PI*2,d=M(new T.CylinderGeometry(.075,.075,.025,14),mat(AMA));d.position.set(Math.cos(c)*q*1.02,.08,Math.sin(c)*q*1.02);d.rotation.set(0,0,.2);g.add(d)}return g};
const serpentina=(m,vo=5,L=1.9,q=.17)=>{const P=[];for(let i=0;i<=vo*14;i++){const u=i/(vo*14),a=u*vo*PI*2;P.push(new T.Vector3(-L/2+u*L+Math.sin(a)*q*.3,q*(1.02-Math.cos(a))+.02,Math.sin(a)*q+Math.sin(u*4)*.22))}const c=new T.CatmullRomCurve3(P),n=vo*26,p=[],u=[],ix=[];for(let i=0;i<=n;i++){const o=c.getPoint(i/n),t=c.getTangent(i/n),v=new T.Vector3(1,0,.12).addScaledVector(t,-t.x).normalize().multiplyScalar(.055);p.push(o.x-v.x,o.y-v.y,o.z-v.z,o.x+v.x,o.y+v.y,o.z+v.z);u.push(0,i/9,1,i/9);if(i<n){const k=i*2;ix.push(k,k+1,k+2,k+1,k+3,k+2)}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return M(g,mat(m))};
const mascT=[];for(const[a,b,c]of[['#D81E6A','#FFC93C','#12A5A0'],['#6446BC','#FFC93C','#D81E6A'],['#12A5A0','#FFC93C','#6446BC'],['#EE5A2A','#FFC93C','#2B69C4']])mascT.push(await svgT(`<g transform="translate(100 78)">${[-62,-38,-14,14,38,62].map((g,i)=>`<g transform="rotate(${g})"><path d="M0-8C-15-34-13-62 0-76C13-62 15-34 0-8Z" fill="${[c,b,a][i%3]}"/><path d="M0-10V-68" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></g>`).join('')}</g><path d="M100 84C82 66 48 64 14 74C10 104 26 134 58 134C80 134 90 120 100 112C110 120 120 134 142 134C174 134 190 104 186 74C152 64 118 66 100 84Z" fill="${a}"/><path d="M34 98q22-15 42 2q-19 19-42-2zM166 98q-22-15-42 2q19 19 42-2z" fill="#2A0A1E"/><path d="M100 84C82 66 48 64 14 74C10 104 26 134 58 134C80 134 90 120 100 112C110 120 120 134 142 134C174 134 190 104 186 74C152 64 118 66 100 84Z" fill="none" stroke="${b}" stroke-width="5"/>`,200,140,4));
const mascara=(i,s=1)=>{const g=new T.Group();for(let k=0;k<3;k++){const o=M(new T.PlaneGeometry(1.7,1.19),matA(mascT[i%4]));o.position.set(0,.6,-k*.012);if(k)o.receiveShadow=false;g.add(o)}g.rotation.x=-.42;const w=new T.Group();w.add(g);w.scale.setScalar(s);return w};
'''
i=s.index("/* ── cartão ── */");s=s[:i]+pecas+s[i:]
# o presente vira tambor
entre(" const cx=PR.cx=new T.Group()"," /* o Dichavaldo em camadas",''' const cx=PR.cx=new T.Group();g.add(cx);cx.add(tambor(.93,BY,AZC,AMA));
 const tp=PR.tp=new T.Group();g.add(tp);tp.add(pele(.93,.16,VMO));
''')
r("'Chegou presente!','Natal do dichava'","'Chegou o bloco!','Carnaval do dichava'")
# em volta
entre("  if(k===0){/* pilha","  const t2=new T.Group()",'''  if(k===0)anel(a,R+.3,serpentina([AMA,TUR,MAG][(i/4|0)%3]),.7+r());
  else if(k===1){const g=pandeiro(.44,[VMO,TUR,AZC][(i/4|0)%3]);anel(a,R+.3,g,r()*3)}
  else if(k===2){const g=sombrinha(.62,.3,.0);g.userData.g.rotation.z=.5;g.position.y=.3;anel(a,R-.05,g,r()*3);g.position.y=.3}
  else anel(a,R+.3,serpentina([MAG,VDC,AMA][(i/4|0)%3],4,1.6,.2),-.6+r()*.5);
''')
r("mat(i%2?VMO:BR)),q2","mat([MAG,TUR,AMA][i%3])),q2")
entre(" /* centro: árvore grande"," /* pisca-pisca no chão",''' /* centro: a grande sombrinha de frevo, tambores, pandeiros e máscaras */
 const so=sombrinha(2.25,.95,2.35);cn.add(so);giro.push([so.userData.g,.55]);for(let j=0;j<40;j++){const a=j/40*PI*2,b=brilho(['#FFD98A','#FF8AB6','#8FF0E0','#9CC9FF'][j%4],.05,4.2);b.position.set(Math.cos(a)*2.27,2.3,Math.sin(a)*2.27);cn.add(b);giro.push([b,0,j])}
 [[.5,.62,.8,VMO,AMA],[1.75,.5,.6,TUR,BR],[3.0,.68,.7,MAG,AMA],[4.2,.46,.75,AMA,VMO],[5.4,.6,.62,VDC,AMA]].forEach(([a,q,h,m,f],j)=>anel(a,2.5+j%2*.3,tamborC(q,h,m,f),r()*2));
 for(let j=0;j<8;j++){const a=j*PI/4+.2;if(j%2)anel(a,4.15,mascara(j>>1,.95));else{const g=sombrinha(.7,.34,0);g.userData.g.rotation.z=.55;anel(a,4.2,g,j);g.position.y=.36}}
 for(let j=0;j<7;j++)anel(j*.9+.5,3.35+j%2*.5,serpentina([AMA,TUR,MAG,VDC][j%4],3,1.1,.14),r()*3);
 /* confete caído pela mesa toda */{const gc=new T.CircleGeometry(.075,12);gc.rotateX(-PI/2);[AMA,TUR,MAG,VDC,AZC,BR].forEach(m=>{const n=95,I=new T.InstancedMesh(gc,mat(m),n),o=new T.Object3D();for(let j=0;j<n;j++){const a=r()*PI*2,q=Math.sqrt(r()*(170-5)+5);o.position.set(Math.sin(a)*q,.014+j*.0001,Math.cos(a)*q);o.rotation.set((r()-.5)*.3,r()*6,(r()-.5)*.3);o.scale.setScalar(.6+r()*.8);o.updateMatrix();I.setMatrixAt(j,o.matrix)}I.receiveShadow=true;I.frustumCulled=false;cn.add(I)})}
''')
r("'#123A24',80","'#3A0E2A',80")
# confete no ar no lugar da neve
entre("const FL=[];{","/* ── luz ── */",'''const FL=[];{const r=rnd(123),gc=new T.CircleGeometry(.075,14),gq=new T.PlaneGeometry(.13,.09),C=[AMA,TUR,MAG,VDC,AZC,BR];for(let i=0;i<60;i++){const o=M(i%3?gc:gq,mat(C[i%6],{emissive:new T.Color('#fff'),emissiveMap:C[i%6],emissiveIntensity:.35}),0),fr=i%6===5,lx=r();FL.push([o,fr?(lx<.5?-1:1)*(1.85+r()*.7):lx*9-4.5,r()*7,fr?.6+r()*1.4:-5.4+r()*2.4,.34+r()*.34,r()*6,r()*2.4+1.4]);cn.add(o)}}

''')
r('.rgb-1.05,0.)','.rgb-1.6,0.)');r('mist(620,3900,f)','mist(620,5200,f)')
r('o.position.set(xx*c+rr*s,yy','const _=0;o.position.set(xx*c+rr*s,yy')
# sombra: folha de palmeira no lugar do pinheiro
r("[-1,1].forEach(d=>{x.beginPath();x.moveTo(px,py);x.lineTo(px+(b%2?-26:26),py+d*(34*(1-u*.6)));x.stroke()})","x.lineWidth=8;[-1,1].forEach(d=>{x.beginPath();x.moveTo(px,py);x.quadraticCurveTo(px+(b%2?-22:22),py+d*30*(1-u*.4),px+(b%2?-58:58),py+d*(74*(1-u*.7)));x.stroke()})");r("for(let i=0;i<34;i++){const u=i/34,px","for(let i=0;i<20;i++){const u=i/20,px");r("rgba(0,0,0,.72)","rgba(0,0,0,.55)")
r("'#B9D6E8',1.15","'#D9C8F0',1.3");r("'#7FA8A0',.22","'#C08AA8',.34")
r("AMA,VMO,FT[1][0],FT[3][0],VERDE[2],BR]","AMA,MAG,TUR,FT[3][0],VDC,BR]")
r("anisotropy=16","anisotropy=6")
open('carnaval.js','w',encoding='utf8').write(s)
