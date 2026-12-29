/* ══════════ o boneco gigante: o que cada substância faz por dentro ══════════
   surdo = coração, sanfonas = pulmões, luzes do chapéu = cabeça, confete = bem-estar.
   tudo é função do tempo: quadro(t) dá para dividir entre processos */
const RO=await(await fetch('roteiros.json')).json(),R0=RO[TEMA],DUR=R0.dur;
const sm=u=>u*u*(3-2*u),chave=(k,t,d=0)=>{if(!k||!k.length)return d;if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0]){const u=(t-k[i-1][0])/(k[i][0]-k[i-1][0]);return mist(k[i-1][1],k[i][1],sm(u))}return k.at(-1)[1]};
const linr=(k,t)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return mist(k[i-1][1],k[i][1],(t-k[i-1][0])/(k[i][0]-k[i-1][0]));return k.at(-1)[1]};
/* integral do andamento: fase do compasso (1 = uma batida) e da respiração */
const fase=(k,t,q)=>{let s=0,a=0;const p=[...k.map(x=>x[0]).filter(x=>x>0&&x<t),t];for(const b of p){s+=(linr(k,a)+linr(k,b))/2*(b-a);a=b}return s/q};
const bat=t=>fase(R0.vel,t,.4),res=t=>fase(R0.resp,t,1);
const fx=(n,t)=>chave(R0.fx[n],t,0),jan1=(t,a,b,e=.3)=>cl((t-a)/e)*cl((b-t)/e);
const rh=i=>{const x=Math.sin(i*127.1+3.7)*43758.5453;return x-Math.floor(x)};
const CX=t=>R0.anda?chave(R0.anda,t):R0.cx,CX0=CX(0);
/* material do boneco: não escurece tanto à noite */
const kk={},KH=c=>kk[c]||(kk[c]=(()=>{const m=new T.MeshLambertMaterial({map:cor(c,Object.keys(kk).length+400),side:T.DoubleSide});m.userData.heroi=1;rem(m);m.customProgramCacheKey=()=>'heroi';return m})());
const matHA=(t,o={})=>{const m=new T.MeshLambertMaterial({map:t,side:T.DoubleSide,alphaTest:.5,...o});m.userData.heroi=1;rem(m);m.customProgramCacheKey=()=>'heroi';return m};
const fz=(g,m)=>M(g,m),tubo=(P,r,m,n=60,f=false)=>fz(new T.TubeGeometry(new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p)),f),n,r,10,f),m);
const grupo=(g,x=0,y=0,z=0)=>{const q=new T.Group();q.position.set(x,y,z);g.add(q);return q};

/* ── estilos: um folião por vídeo ── */
const EST={
 figado:{j:'#EE5A2A',j2:'#C9431A',g:'#F2B632',pele:1,cab:'curto',chapeu:'palha',oc:'#12A5A0'},
 bala:{j:'#E23A78',j2:'#B9235C',g:'#FFCB45',pele:4,cab:'black',chapeu:'penas',oc:'#7B4BD0'},
 brigadeiro:{j:'#12A5A0',j2:'#0B7F7B',g:'#F2B632',pele:3,cab:'longo',chapeu:'cartola',oc:'#E23A78'},
 lolo:{j:'#2B69C4',j2:'#1D4E99',g:'#FFF6DF',pele:2,cab:'curto',chapeu:'jester',oc:'#EE5A2A'},
 doce:{j:'#7B4BD0',j2:'#5B34A3',g:'#F2B632',pele:0,cab:'longo',chapeu:'flores',oc:'#E23A78'},
 acelera:{j:'#D2361F',j2:'#2B69C4',g:'#FFF6DF',pele:1,cab:'black',chapeu:'cartola',oc:'#2A1540',meio:1},
 dicas:{j:'#F2B632',j2:'#D6961A',g:'#E23A78',pele:4,cab:'black',chapeu:'penas',oc:'#12A5A0'}}[TEMA];
const PL=[['#5A3320','#47271A'],['#8A5233','#6F3F26'],['#C68A5C','#A86F45'],['#E8B78F','#CC9670'],['#3E2318','#2F1A12']][EST.pele];

/* ── corpo ── */
const BN=new T.Group();cn.add(BN);const CORPO=grupo(BN,0,0,0);
{const s=new T.Shape();s.moveTo(-2.35,1.2);s.lineTo(2.35,1.2);s.quadraticCurveTo(2.75,4,2.95,6.2);s.quadraticCurveTo(2.95,7.35,1.6,7.55);s.lineTo(-1.6,7.55);s.quadraticCurveTo(-2.95,7.35,-2.95,6.2);s.quadraticCurveTo(-2.75,4,-2.35,1.2);
 const h=new T.Path();h.moveTo(-1.95,1.75);h.lineTo(1.95,1.75);h.lineTo(1.95,5.2);h.absarc(0,5.2,1.95,0,PI,false);h.lineTo(-1.95,1.75);s.holes.push(h);
 const ge=uvCaixa2(new T.ExtrudeGeometry(s,{depth:.5,bevelEnabled:true,bevelSize:.12,bevelThickness:.14,bevelSegments:2,curveSegments:26}),7,8);
 const b=fz(ge,KH(EST.j));b.position.z=.75;CORPO.add(b);
 if(EST.meio){/* metade azul */const q=new T.Shape();q.moveTo(0,1.2);q.lineTo(2.35,1.2);q.quadraticCurveTo(2.75,4,2.95,6.2);q.quadraticCurveTo(2.95,7.35,1.6,7.55);q.lineTo(0,7.55);q.lineTo(0,7.15);q.absarc(0,5.2,1.95,PI/2,0,true);q.lineTo(1.95,1.75);q.lineTo(0,1.75);q.closePath();const o=fz(uvCaixa2(new T.ExtrudeGeometry(q,{depth:.52,bevelEnabled:true,bevelSize:.125,bevelThickness:.15,bevelSegments:2,curveSegments:26}),7,8),KH(EST.j2));o.position.set(.125,0,.755);CORPO.add(o)}
 /* laterais e costas */const f=new T.Shape();f.moveTo(-2.35,1.2);f.lineTo(2.35,1.2);f.quadraticCurveTo(2.75,4,2.95,6.2);f.quadraticCurveTo(2.95,7.35,1.6,7.55);f.lineTo(-1.6,7.55);f.quadraticCurveTo(-2.95,7.35,-2.95,6.2);f.quadraticCurveTo(-2.75,4,-2.35,1.2);
 const co=fz(uvCaixa2(new T.ExtrudeGeometry(f,{depth:.3,bevelEnabled:false,curveSegments:20}),7,8),KH('#3A1450'));co.position.z=-1.05;CORPO.add(co);
 for(const d of[-1,1]){const l=fz(new T.BoxGeometry(.2,5.6,1.7),KH(EST.meio&&d>0?EST.j2:EST.meio?EST.j:EST.j2));l.position.set(d*2.55,4.1,-.1);l.rotation.z=-d*.09;CORPO.add(l)}
 const ch=fz(new T.BoxGeometry(4.4,.2,1.8),KH('#5A2A6E'));ch.position.set(0,1.62,-.1);CORPO.add(ch);
 /* moldura e lâmpadas do palco */const P=[[-1.95,1.75],[-1.95,5.2]];const C=[];for(let i=0;i<=18;i++){const a=PI-i/18*PI;C.push([1.95*Math.cos(a),5.2+1.95*Math.sin(a),1.42])}
 CORPO.add(tubo([[-1.95,1.75,1.42],[-1.95,3.4,1.42],...C,[1.95,3.4,1.42],[1.95,1.75,1.42]],.11,KH(EST.g),110));const br=fz(new T.BoxGeometry(4.15,.24,.3),KH(EST.g));br.position.set(0,1.72,1.42);CORPO.add(br);
 window.BULB=[];const L=[];for(let y=2.1;y<5.2;y+=.5)L.push([-2.2,y],[2.2,y]);for(let i=0;i<=12;i++){const a=PI-i/12*PI;L.push([2.2*Math.cos(a),5.2+2.2*Math.sin(a)])}L.forEach(([x,y],i)=>{const m=luzM0('#FFD27A',1),o=new T.Mesh(new T.SphereGeometry(.085,12,10),m);o.position.set(x,y,1.45);CORPO.add(o);BULB.push([m,i])});
 /* botões, gola e barra */for(const d of[-1,1]){for(let i=0;i<4;i++){const e=estrela(.17,.06,KH(EST.g));e.position.set(d*2.5,6.35-i*.0-i*1.15,1.44);e.rotation.z=d*.2;CORPO.add(e)}}
 for(let i=0;i<9;i++){const a=(i-4)/4,q=fz(new T.CircleGeometry(.52,20),KH(i%2?EST.g:'#FFF6DF'));q.position.set(a*1.15,7.62-.28*(1-a*a),1.2-Math.abs(a)*.35);q.rotation.set(-.5,a*.5,0);CORPO.add(q)}
 const n=13;for(let i=0;i<n;i++){const w=4.9/n,sh=new T.Shape();sh.moveTo(-w/2,0);sh.lineTo(w/2,0);sh.lineTo(w/2,-.75);sh.lineTo(0,-1.05);sh.lineTo(-w/2,-.75);const o=fz(uvCaixa2(new T.ShapeGeometry(sh),w,1),KH(ALA[i%6]));o.position.set(-2.45+(i+.5)*w,1.3,.9+.1*Math.sin(i*1.7));CORPO.add(o)}}
/* pernas de quem carrega */const PERN=[-1,1].map(d=>{const g=grupo(BN,d*.55,1.5,.1),p=fz(new T.CylinderGeometry(.26,.2,1.5,14),KH('#2A1540'));p.position.y=-.65;g.add(p);const s=fz(new T.BoxGeometry(.42,.24,.85),KH('#FFF6DF'));s.position.set(0,-1.36,.18);g.add(s);return g});
/* ── cabeça ── */
const CAB=grupo(CORPO,0,8.0,.1),CHA=grupo(CAB,0,1.9,.05),LUZC=[];
{const pe=KH(PL[0]),pe2=KH(PL[1]);const pc=fz(new T.CylinderGeometry(.5,.62,.9,18),pe2);pc.position.y=-.15;CAB.add(pc);
 const c=fz(new T.IcosahedronGeometry(1.42,3),pe);c.scale.set(1,1.16,.92);c.position.y=1.35;CAB.add(c);
 for(const d of[-1,1]){const o=fz(new T.SphereGeometry(.3,14,10),pe2);o.scale.set(.5,1,.8);o.position.set(d*1.42,1.3,0);CAB.add(o);const b=fz(new T.TorusGeometry(.2,.055,8,18),KH(EST.g));b.position.set(d*1.5,.88,.1);CAB.add(b)}
 const nz=fz(new T.ConeGeometry(.2,.55,4),pe2);nz.position.set(0,1.12,1.3);nz.rotation.x=.35;CAB.add(nz);
 const cc=KH('#1E1210');if(EST.cab==='black'){const h=fz(new T.IcosahedronGeometry(1.95,3),cc);h.scale.set(1.02,1,.75);h.position.set(0,1.75,-.55);CAB.add(h)}else{const h=fz(new T.IcosahedronGeometry(1.56,3),cc);h.scale.set(1.03,1.1,.85);h.position.set(0,1.55,-.3);CAB.add(h);if(EST.cab==='longo')for(const d of[-1,1])for(let i=0;i<2;i++){const m=fz(new T.CapsuleGeometry(.3,1.8,6,12),cc);m.position.set(d*(1.22+i*.22),.55-i*.15,-.35-i*.2);m.rotation.z=d*.14;CAB.add(m)}}
 /* chapéu */const ab=(r,h,y,c,r2=r)=>{const o=fz(new T.CylinderGeometry(r2,r,h,34),KH(c));o.position.y=y;CHA.add(o);return o};
 if(EST.chapeu==='palha'){ab(2.15,.16,.32,'#E3BC6A');ab(1.28,1.05,.86,'#F0CE82',1.1);ab(1.31,.34,.58,'#D2361F',1.27)}
 else if(EST.chapeu==='cartola'){ab(1.95,.16,.36,'#2A1540');ab(1.12,1.75,1.24,'#2A1540',1.3);ab(1.17,.38,.66,EST.g,1.2)}
 else if(EST.chapeu==='penas'){ab(1.42,.5,.36,EST.g,1.5);for(let i=0;i<11;i++){const a=(i-5)/5,q=new T.Shape();q.moveTo(0,0);q.quadraticCurveTo(.55,1.3,0,2.7-Math.abs(a)*.7);q.quadraticCurveTo(-.55,1.3,0,0);const o=fz(uvCaixa2(new T.ShapeGeometry(q,14),1.2,3),KH(ALA[i%6]));o.position.set(a*1.25,.45,.1-Math.abs(a)*.25-i%2*.12);o.rotation.z=-a*1.0;CHA.add(o)}}
 else if(EST.chapeu==='jester'){ab(1.45,.42,.34,'#F2B632',1.45);[['#E23A78',-1],['#12A5A0',0],['#7B4BD0',1]].forEach(([c,d])=>{const P=[[d*.45,.5,.05],[d*1.1,1.5,.05],[d*2.0,1.9+(d?0:.6),.05],[d*2.5,1.2+(d?0:1.6),.05]];for(let i=0;i<14;i++){const u=i/13,cv=new T.CatmullRomCurve3(P.map(p=>new T.Vector3(...p))).getPoint(u),o=fz(new T.IcosahedronGeometry(.72*(1-u*.78),2),KH(c));o.position.copy(cv);o.scale.z=.7;CHA.add(o)}const b=fz(new T.SphereGeometry(.24,16,12),KH('#FFCB45'));b.position.set(P[3][0],P[3][1]-.1,.05);CHA.add(b)})}
 else{ab(1.42,.3,.34,'#2FA84F',1.42);for(let i=0;i<15;i++){const a=PI*(i/14),R=1.55,q=grupo(CHA,Math.cos(a)*R*.98,.45+Math.sin(a)*.95,.45-.1*(i%2));for(let k=0;k<5;k++){const p=fz(new T.SphereGeometry(.22,12,8),KH(['#E23A78','#F2B632','#EE5A2A','#FFF6DF'][i%4]));p.scale.z=.45;p.position.set(Math.cos(k*1.257)*.25,Math.sin(k*1.257)*.25,.1);q.add(p)}const m=fz(new T.SphereGeometry(.17,12,8),KH(i%4===1?'#EE5A2A':'#FFCB45'));m.position.z=.2;q.add(m)}}
 /* luzes da cabeça */for(let i=0;i<13;i++){const a=PI*.06+i/12*PI*.88,m=luzM0('#FFE08A',1),o=new T.Mesh(new T.SphereGeometry(.125,14,10),m);o.position.set(Math.cos(a)*1.56,.12,Math.sin(a)*1.35);CHA.add(o);LUZC.push([m,i])}}
/* ── óculos: a lente mostra como a pessoa está ── */
const LC=[0,1].map(()=>tela(256,256)),LTX=LC.map(([c])=>{const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t});
{const g=grupo(CAB,0,1.5,1.22);for(const d of[-1,1]){const a=fz(new T.TorusGeometry(.6,.12,12,36),KH(EST.oc));a.position.set(d*.72,0,.12);g.add(a);const l=new T.Mesh(new T.CircleGeometry(.58,36),new T.MeshBasicMaterial({map:LTX[d<0?0:1]}));l.position.set(d*.72,0,.1);g.add(l);const h=fz(new T.BoxGeometry(.1,.12,1.2),KH(EST.oc));h.position.set(d*1.33,.1,-.45);g.add(h)}const p=fz(new T.BoxGeometry(.3,.13,.13),KH(EST.oc));p.position.set(0,.1,.12);g.add(p);window.OCU=g}
const lente=(t,modo,f=1)=>LC.forEach(([c,x],k)=>{x.setTransform(1,0,0,1,0,0);x.fillStyle='#1B1030';x.fillRect(0,0,256,256);x.translate(128,128);const s=k?1:-1;
 if(modo==='giro'){x.rotate(t*3.2*s);x.lineWidth=19;x.lineCap='round';x.strokeStyle='#FFCB45';x.beginPath();for(let i=0;i<90;i++){const a=i*.21,r=i*1.42;x[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}x.stroke()}
 else if(modo==='cores'){for(let i=6;i>0;i--){x.fillStyle=ALA[(i+Math.floor(t*4))%6];x.beginPath();x.arc(0,0,(i-(t*4)%1)*26,0,7);x.fill()}}
 else if(modo==='festa'){x.rotate(t*1.4*s);x.fillStyle='#FFCB45';x.beginPath();const R=92+14*Math.sin(t*12);for(let i=0;i<10;i++){const a=i/10*PI*2,q=i%2?R*.44:R;x[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}x.fill()}
 else if(modo==='corre'){x.fillStyle='#FFF6DF';for(let i=0;i<5;i++){x.fillRect(-150+((t*900+i*90)%360)-30,-86+i*38,80,15)}}
 else{/* olho simples: aberto (f=1) até fechado (f=0) */x.fillStyle='#FFF6DF';x.beginPath();x.arc(0,8,84,0,7);x.fill();x.fillStyle='#1B1030';x.beginPath();x.arc(8*Math.sin(t*.9),10,40,0,7);x.fill();x.fillStyle='#FFF6DF';x.beginPath();x.arc(-14+8*Math.sin(t*.9),-6,12,0,7);x.fill();const pis=((t+.3)%3.1)<.13?0:1,ab=Math.min(f,pis);x.fillStyle=PL[1];x.fillRect(-128,-128,256,46+162*(1-ab));x.fillStyle=PL[0];x.fillRect(-128,104,256,40)}
 LTX[k].needsUpdate=true});
/* ── braços de pano ── */
const BRA=[-1,1].map(d=>{const c=EST.meio?(d<0?EST.j:EST.j2):EST.j,o=grupo(CORPO,d*2.75,6.75,.25),u=fz(new T.CylinderGeometry(.62,.5,2.3,16),KH(c));u.position.y=-1.05;o.add(u);const om=fz(new T.SphereGeometry(.68,18,14),KH(c));o.add(om);for(let i=0;i<9;i++){const f=fz(new T.BoxGeometry(.13,.5,.04),KH(EST.g));f.position.set((i-4)*.15,-.15-.02*(i%2),.68-Math.abs(i-4)*.05);o.add(f)}
 const e=grupo(o,0,-2.15,0),a=fz(new T.CylinderGeometry(.5,.56,1.9,16),KH(EST.meio?c:EST.j2));a.position.y=-.95;e.add(a);const q=fz(new T.CylinderGeometry(.64,.64,.32,18),KH(EST.g));q.position.y=-1.85;e.add(q);
 const m=grupo(e,0,-2.35,0),p=fz(new T.SphereGeometry(.46,16,12),KH(PL[0]));p.scale.set(1,.95,.55);m.add(p);for(let i=0;i<4;i++){const f=fz(new T.CapsuleGeometry(.125,.42,5,10),KH(PL[0]));f.position.set((i-1.5)*.24,-.52+.06*Math.abs(i-1.5),0);f.rotation.z=(i-1.5)*.12;m.add(f)}const po=fz(new T.CapsuleGeometry(.13,.34,5,10),KH(PL[0]));po.position.set(-d*.46,-.08,.05);po.rotation.z=-d*-.8;m.add(po);return{o,e,m,d}});

/* ── por dentro ── */
const DEN=grupo(CORPO,0,0,0);
{const t=quad(4.2,5.6,(x,w,h)=>{x.fillStyle='#4A1546';x.fillRect(0,0,w,h);for(let i=0;i<14;i++){x.fillStyle=i%2?'rgba(255,255,255,.055)':'rgba(0,0,0,.13)';x.fillRect(i*w/14,0,w/14,h)}x.fillStyle='rgba(255,203,69,.22)';for(let j=0;j<9;j++)for(let i=0;i<7;i++)est_(x,(i+.5+(j%2)*.5)*w/7,(j+.5)*h/9,11)},.1);function est_(x,X,Y,r){x.beginPath();for(let i=0;i<8;i++){const a=i/8*PI*2,q=i%2?r*.4:r;x[i?'lineTo':'moveTo'](X+Math.cos(a)*q,Y+Math.sin(a)*q)}x.fill()}const f=M(new T.PlaneGeometry(4.6,6.2),matHA(t,{emissive:new T.Color('#fff'),emissiveMap:t,emissiveIntensity:.35}));f.position.set(0,4.4,-.72);DEN.add(f)}
{const S2=1024,[c,x]=tela(S2,S2),q=rnd(5);x.fillStyle='#8E7F86';x.fillRect(0,0,S2,S2);for(let j=0;j<21;j++)for(let i=-1;i<13;i++){x.fillStyle=['#B3A29F','#A5959A','#BDAEA6','#9C8D95','#AD9C98','#C4B5AA'][q()*6|0];x.beginPath();x.roundRect(i*79+(j%2)*39+4,j*49+3,70,42,9);x.fill()}const t=tex(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(20,5);t.needsUpdate=true;const o=new T.Mesh(new T.PlaneGeometry(90,20),mat(t));o.rotation.x=-PI/2;o.position.set(36,-.03,17);o.receiveShadow=true;cn.add(o)}
const LUZP=new T.PointLight('#FFD9A0',26,7,1.6);LUZP.position.set(0,7.0,2.4);DEN.add(LUZP);
const LUZF=new T.PointLight('#FFE3C0',60,16,1.5);LUZF.position.set(-3,9,7);BN.add(LUZF);
/* surdo */
const SUR=grupo(DEN,0,5.45,.15),CORA=grupo(SUR,0,0,.42),MAL=[];
{const a=fz(new T.CylinderGeometry(.98,.98,.7,40),KH('#C8301C'));a.rotation.x=PI/2;SUR.add(a);for(const z of[-.3,.32]){const b=fz(new T.TorusGeometry(.98,.085,10,44),KH('#F2B632'));b.position.z=z;SUR.add(b)}const p=fz(new T.CircleGeometry(.95,44),KH('#FFF6DF'));p.position.z=.36;SUR.add(p);
 const s=new T.Shape();s.moveTo(0,-.62);s.bezierCurveTo(-.95,.0,-.62,.72,-.2,.6);s.quadraticCurveTo(-.04,.55,0,.34);s.quadraticCurveTo(.04,.55,.2,.6);s.bezierCurveTo(.62,.72,.95,.0,0,-.62);const c=fz(uvCaixa2(new T.ExtrudeGeometry(s,{depth:.1,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:1}),1.4,1.4),KH('#E23A60'));CORA.add(c);const d=new T.Shape();d.moveTo(0,-.62);d.bezierCurveTo(.95,.0,.62,.72,.2,.6);d.quadraticCurveTo(.04,.55,0,.34);const e=M(uvCaixa2(new T.ShapeGeometry(d),1.4,1.4),KH('#B9235C'));e.position.z=.145;CORA.add(e);
 for(const k of[-1,1]){const g=grupo(DEN,k*1.25,3.95,1.0),c2=fz(new T.CylinderGeometry(.05,.05,1.35,10),KH('#C98B4A'));c2.position.y=.62;g.add(c2);const b=fz(new T.SphereGeometry(.2,16,12),KH('#FFF6DF'));b.position.y=1.32;g.add(b);MAL.push([g,k])}}
const ONDA=[0,1,2].map(()=>{const m=new T.MeshBasicMaterial({color:'#FFCB45',transparent:true,opacity:0,depthWrite:false}),o=new T.Mesh(new T.RingGeometry(.96,1.04,48),m);DEN.add(o);o.position.set(0,5.45,.62);return[o,m]});
/* sanfonas */
const SAN_=[-1,1].map(d=>{const g=grupo(DEN,d*1.42,4.75,.25);g.rotation.z=d*-.1;const F=[],n=11;for(let i=0;i<n;i++){const o=fz(new T.BoxGeometry(i%2?.86:.68,.14,.85),KH(i%2?'#12A5A0':'#FFF6DF'));g.add(o);F.push(o)}const T1=[1,-1].map(s=>{const p=fz(new T.BoxGeometry(.95,.3,.95),KH('#0B5E63'));g.add(p);for(let i=0;i<3;i++){const b=fz(new T.CircleGeometry(.07,12),KH('#FFCB45'));b.position.set((i-1)*.26,0,.49);p.add(b)}return p});return{g,F,T1}});
const sanfona=(v,trem=0,t=0)=>SAN_.forEach((s,k)=>{const h=.75+1.35*v+(trem?trem*.08*Math.sin(t*31+k*2):0),n=s.F.length;s.F.forEach((o,i)=>{const u=i/(n-1)-.5;o.position.y=u*h;o.scale.y=.6+h*.42;o.rotation.z=(i%2?1:-1)*.05*v});s.T1[0].position.y=h/2+.2;s.T1[1].position.y=-h/2-.2});

/* ── povo do bloco ── */
const GT2=await Promise.all(TIPOS.slice(0,12).map((t,i)=>svgT(`<g transform="translate(40 60)">${gente({...t,pose:t.frente?'segura':t.mao==='trompete'?'toca':['festa','anda','frevo'][i%3]===t.pose?'aponta':['festa','anda','frevo'][i%3]})}</g>`,290,360,2)));
const POVO=[];const pov=(i,x,z,s,f)=>{const w=new T.Group(),a=folha(GT[i],2.9,3.6,.05,2),b=folha(GT2[i],2.9,3.6,.05,2);for(const q of[a,b]){q.scale.x=f;w.add(q)}w.scale.setScalar(s);cn.add(w);POVO.push({w,a,b,x,z,i,k:POVO.length});return w};
[[2,-3.7,1.2,.98,1],[3,-2.7,2.7,.95,1],[1,3.8,1.0,1.0,-1],[6,2.9,2.7,.95,-1],[0,-5.0,.2,.95,1],[10,5.1,.3,.95,-1],[8,-4.6,3.1,.92,1],[9,4.7,3.0,.92,-1],[4,-6.3,1.6,.95,1],[11,6.4,1.6,.95,-1],[5,-1.5,-2.2,.92,1],[7,1.9,-2.2,.92,-1]].forEach(p=>pov(...p));
/* cabeças na frente */
const FRE=[];{const cb=['#1A1012','#2A1712','#4A2A18'],cr=['#7A1F4B','#1F5A6B','#8A4A14','#3E2C7A','#1F5A3E','#8A2A1C'];for(let i=0;i<9;i++){const c=cr[i%6],h=cb[i%3],t=await svgT(`<g transform="translate(100 100)"><path d="M-62 120Q-62 44-24 38L24 38Q62 44 62 120V340H-62z" fill="${c}"/><rect x="-13" y="12" width="26" height="34" fill="${PELES[i%5]}"/>${i%4===0?`<circle cy="-12" r="40" fill="${h}"/>`:i%4===1?`<path d="M-26-4q-4-44 26-44t26 44q2 22-26 24-28-2-26-24z" fill="${h}"/><circle cx="0" cy="-58" r="16" fill="${h}"/>`:i%4===2?`<ellipse cy="-14" rx="56" ry="16" fill="#D9AE5A"/><path d="M-28-16q0-36 28-36t28 36z" fill="#EFCB7E"/><path d="M-28-24h56v9h-56z" fill="#C8301C"/>`:`<path d="M-26-4q-4-44 26-44t26 44q8 40 10 62H-36q2-22 10-62z" fill="${h}"/>`}</g>`,200,430,1.6),o=folha(t,2.2,4.73,.04,2);cn.add(o);FRE.push([o,-6+i*1.5+rh(i)*.5])}}

/* ── confete com física simples ── */
const NCF=720,CFG=[new T.CircleGeometry(.11,10),new T.PlaneGeometry(.24,.15)],CF=[];for(let c=0;c<6;c++){const I=new T.InstancedMesh(CFG[c%2],KH(ALA[c]),NCF/6);I.castShadow=false;I.receiveShadow=false;I.frustumCulled=false;I.instanceMatrix.setUsage(T.DynamicDrawUsage);cn.add(I);CF.push(I)}
const OB=new T.Object3D();const poeCF=f=>{for(let i=0;i<NCF;i++){const q=f(i);if(q){OB.position.set(q[0],q[1],q[2]);const w=q[4]??1;OB.rotation.set(q[3]*w+i,q[3]*1.3*w+i*2,i);OB.scale.setScalar(q[5]??1)}else OB.scale.setScalar(.0001);OB.updateMatrix();CF[i%6].setMatrixAt(i/6|0,OB.matrix)}CF.forEach(I=>I.instanceMatrix.needsUpdate=true)};
const chuvisco=(t,cx,n)=>i=>{if(i>=n)return null;const v=.55+rh(i)*.6,y=((rh(i+900)*16-t*v)%16+16)%16;return[cx-7+rh(i+300)*14+.5*Math.sin(t*1.3+i),y,-3+rh(i+600)*6,t*2]};

/* ── céu, sol, lua e estrelas que andam com a hora ── */
const HR=[[0,'#8CCDEB','#F4E3BF',1.08,1.03,.96],[.30,'#5DB7E6','#CFEBF0',1.12,1.1,1.02],[.45,'#6FA8DC','#F6DFA6',1.1,1,.86],[.58,'#D9779A','#FFB56C',1.04,.74,.58],[.68,'#5A3A94','#F07A6A',.7,.5,.58],[.80,'#231A60','#6A3A8A',.42,.36,.56],[1,'#191248','#43307E',.36,.32,.56],[1.12,'#4A3A8C','#E8849A',.62,.48,.58],[1.22,'#8CB8E0','#FFD9A8',1.04,.92,.82]].map(h=>[h[0],new T.Color(h[1]),new T.Color(h[2]),new T.Vector3(...h.slice(3))]);
const CEUM=new T.ShaderMaterial({uniforms:{a:{value:new T.Color()},b:{value:new T.Color()}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform vec3 a,b;varying vec2 v;void main(){float k=smoothstep(.12,.86,v.y);gl_FragColor=vec4(mix(b,a,k),1.);}'});CEU.material=CEUM;CEU.scale.set(1.6,2.6,1);CEU.position.set(36,11,-24);
const ESTS=[];{const s=new T.Shape();for(let i=0;i<8;i++){const a=i/8*PI*2,q=i%2?.06:.22;s[i?'lineTo':'moveTo'](Math.cos(a)*q,Math.sin(a)*q)}const g=new T.ShapeGeometry(s);for(let i=0;i<70;i++){const m=luzM0(['#FFF3CF','#FFD9A0','#DCD6FF'][i%3],1),o=new T.Mesh(g,m);o.position.set(rh(i)*30-15,9+rh(i+50)*16,-21);cn.add(o);ESTS.push([o,m,o.position.x])}}
const hora=t=>{const p=linr(R0.dia,t);let i=1;while(i<HR.length-1&&p>HR[i][0])i++;const A=HR[i-1],B=HR[i],u=cl((p-A[0])/(B[0]-A[0]));CEUM.uniforms.a.value.copy(A[1]).lerp(B[1],u);CEUM.uniforms.b.value.copy(A[2]).lerp(B[2],u);UH.value.copy(A[3]).lerp(B[3],u);const es=chave(R0.fx.escuro,t,0);UH.value.multiplyScalar(1-.72*es);UHE.value.copy(UH.value).lerp(new T.Vector3(1.0,.96,.92),.62).multiplyScalar(1-.45*es);const N=cl((p-.52)/.24)*(1-cl((p-1.06)/.12)),N2=N*(1-.8*es);for(const[m,c]of LM)m.color.copy(c).multiplyScalar(.45+.55*N2);for(const[m,f]of LT)m.emissiveIntensity=f*(.2+.8*N2);const cx=CX(t);
 for(const[o,m,x]of ESTS){o.position.x=cx+x*1.2;o.visible=N>.4;m.color.setScalar(0).add(new T.Color('#FFF3CF')).multiplyScalar(.5+1.1*N*(.6+.4*Math.sin(t*3+x*9)))}
 const s=p<.72?p/.72:(p-1.06)/.72+.02;SOLP.position.set(cx-6.5+s*11.5,4+15*Math.sin(cl(s*1.05,0,1)*PI*.96+.0),-19);SOLP.visible=p<.72||p>1.07;const l=(p-.68)/.42;LUAP.position.set(cx+7.2-l*8.5,8+11*Math.sin(cl(l+.12,0,1)*PI),-20);LUAP.visible=p>.66&&p<1.16;SOLP.scale.setScalar(1.55);LUAP.scale.setScalar(1.35);return{p,N}};

/*TEMAS*/

/* ── luz e câmera ── */
const key=new T.DirectionalLight('#FFF0D6',3.0),amb=new T.HemisphereLight('#DCD6FF','#8A6A7A',1.75);key.castShadow=true;key.shadow.mapSize.set(2048,2048);Object.assign(key.shadow.camera,{left:-11,right:11,top:13,bottom:-10,near:1,far:60});key.shadow.camera.updateProjectionMatrix();key.shadow.bias=-.0008;key.shadow.normalBias=.03;rd.shadowMap.type=T.PCFSoftShadowMap;cn.add(key,key.target,amb);
const LV=new T.PointLight('#FF4F6A',0,14,1.4),LA=new T.PointLight('#4FA0FF',0,14,1.4);cn.add(LV,LA);
const pc=new T.PerspectiveCamera(28,W/H,2,120);
const HF={type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace},alvo=new T.WebGLRenderTarget(W,H,{...HF,samples:AM>1?4:0}),q0=new T.OrthographicCamera(-1,1,1,-1,0,1),tri=new T.Mesh(new T.PlaneGeometry(2,2)),cs=new T.Scene();cs.add(tri);const vs='varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}';
const BW=W/4|0,BH=H/4|0,rb=[0,1].map(()=>new T.WebGLRenderTarget(BW,BH,{type:T.HalfFloatType,depthBuffer:false})),mB=new T.ShaderMaterial({uniforms:{a:{value:null},d:{value:new T.Vector2()},m:{value:0}},vertexShader:vs,depthTest:false,fragmentShader:`uniform sampler2D a;uniform vec2 d;uniform float m;varying vec2 v;void main(){vec3 q=vec3(0.);if(m<.5){q=max(texture2D(a,v).rgb-1.05,0.);}else{float w=0.;for(int i=-7;i<=7;i++){float g=exp(-float(i*i)/20.);q+=texture2D(a,v+d*float(i)).rgb*g;w+=g;}q/=w;}gl_FragColor=vec4(q,1.);}`});
const pB=(o,t,x,y,m)=>{tri.material=mB;mB.uniforms.a.value=o;mB.uniforms.d.value.set(x,y);mB.uniforms.m.value=m;rd.setRenderTarget(t);rd.render(cs,q0)};
const U1=n=>({value:n}),mF=new T.ShaderMaterial({uniforms:{a:U1(null),b:U1(null),t:U1(0),onda:U1(0),dobra:U1(0),cal:U1(0),cor:U1(0),cinza:U1(0),quente:U1(0),frio:U1(0),brilho:U1(0),escuro:U1(0),r:U1(new T.Vector2(W,H))},vertexShader:vs,depthTest:false,fragmentShader:`uniform sampler2D a,b;uniform vec2 r;uniform float t,onda,dobra,cal,cor,cinza,quente,frio,brilho,escuro;varying vec2 v;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 pg(vec2 p){p=abs(p);p=1.-abs(1.-p);return texture2D(a,p).rgb+texture2D(b,p).rgb*(.5+.6*brilho);}
vec3 gira(vec3 c,float g){vec3 k=vec3(.57735);return c*cos(g)+cross(k,c)*sin(g)+k*dot(k,c)*(1.-cos(g));}
void main(){vec2 p=v,c=vec2(.5,.47);float asp=r.y/r.x;
p+=onda*vec2(.013*sin(p.y*11.+t*2.1)+.006*sin(p.y*23.-t*3.1),.009*sin(p.x*9.+t*1.7));
vec3 q=pg(p);
if(dobra>.001){vec2 d=dobra*vec2(.016*sin(t*1.7),.007*cos(t*1.3));q=q*.5+pg(p+d)*.3+pg(p-d*1.3)*.2;}
if(cal>.001){vec2 k=(v-c)*vec2(1.,asp);float R=length(k),A=atan(k.y,k.x)+t*.25,s=6.28318/8.;A=abs(mod(A,s)-s*.5)-1.35+.75*sin(t*.7);vec2 e=c+vec2(cos(A),sin(A))*R*vec2(1.,1./asp)*.92;vec3 z=pg(e);float m=cal*smoothstep(.34,.62,R);q=mix(q,z,m);}
if(cor>.001){float g=cor*.95*sin(t*1.5+length((v-c)*vec2(1.,asp))*7.);q=max(gira(q,g),0.);q=mix(vec3(dot(q,vec3(.3,.59,.11))),q,1.+.25*cor);}
float L=dot(q,vec3(.3,.59,.11));q=mix(q,vec3(L)*vec3(.92,.96,1.08),cinza);
q*=mix(vec3(1.),mix(vec3(1.28,.80,.74),vec3(1.),smoothstep(.15,.75,v.x+(1.-frio)*-.6)),quente);
q*=mix(vec3(1.),mix(vec3(1.),vec3(.66,.86,1.30),smoothstep(.25,.85,v.x+(1.-quente)*.6)),frio);
q=aces(q*1.04*(1.+.12*brilho));q=pow(q,vec3(1./2.2));q=mix(vec3(dot(q,vec3(.3,.59,.11))),q,1.08);float vg=length((v-.5)*vec2(1.,1.15));q*=1.-(.12+.75*escuro)*smoothstep(.34,.86,vg);q+=(h(v*r+t)-.5)*.018;gl_FragColor=vec4(q,1.);}`});
rd.toneMapping=T.NoToneMapping;

/* ── letreiros: tiras de papel que abrem na tela ── */
const E1=W/1080,CORT={figado:['#C9431A','#12746F'],bala:['#B9235C','#5B34A3'],brigadeiro:['#0B7F7B','#B9235C'],lolo:['#1D4E99','#C9431A'],doce:['#5B34A3','#B9235C'],acelera:['#C8261C','#1D4E99'],dicas:['#C9431A','#5B34A3']}[TEMA];
const tira=(txt,c,s,o={})=>{const[k,x]=tela(10,10);x.font=`900 ${s}px San`;const w=x.measureText(txt).width;const esc2=Math.min(1,(930)/w);const S=s*esc2,Wt=w*esc2+92,Ht=S*1.30,[k2,y]=tela(Math.ceil((Wt+60)*E1),Math.ceil((Ht+60)*E1));y.scale(E1,E1);y.translate(30,20);y.shadowColor='rgba(20,6,40,.5)';y.shadowBlur=16*E1;y.shadowOffsetY=9*E1;y.fillStyle=c;y.beginPath();y.moveTo(4,9);y.lineTo(Wt-3,0);y.lineTo(Wt-14,Ht*.5);y.lineTo(Wt,Ht-5);y.lineTo(0,Ht);y.lineTo(13,Ht*.5);y.closePath();y.fill();y.shadowColor='transparent';y.save();y.clip();y.fillStyle='rgba(0,0,0,.13)';y.beginPath();y.moveTo(Wt*.6,0);y.lineTo(Wt,0);y.lineTo(Wt,Ht);y.lineTo(Wt*.52,Ht);y.fill();y.globalCompositeOperation='overlay';y.globalAlpha=.3;y.fillStyle=y.createPattern(grao,'repeat');y.fillRect(0,0,Wt,Ht);y.restore();y.font=`900 ${S}px San`;y.textAlign='center';const n=Math.round(S*.075);y.fillStyle='rgba(30,8,45,.62)';for(let i=n;i>0;i--)y.fillText(txt,Wt/2+i*.8,Ht*.5+S*.31+i);y.fillStyle=o.t||'#FFF6DF';y.fillText(txt,Wt/2,Ht*.5+S*.31);return{k:k2,w:Wt+60,h:Ht+60,ph:Ht}};
const bilhete=(txt0)=>{const[txt,txt2]=txt0.split('~');const[k,x]=tela(10,10);x.font='700 46px Gab';const tt0=quebra(x,txt,820).length,L=(()=>{let w=820;while(w>300&&quebra(x,txt,w-12).length===tt0)w-=12;return quebra(x,txt,w)})(),w=Math.max(...L.map(l=>x.measureText(l).width))+76,h=L.length*56+42+(txt2?52:0),[k2,y]=tela(Math.ceil((w+60)*E1),Math.ceil((h+60)*E1));y.scale(E1,E1);y.translate(30,20);y.shadowColor='rgba(20,6,40,.45)';y.shadowBlur=14*E1;y.shadowOffsetY=8*E1;y.fillStyle='#FFF6DF';y.beginPath();y.roundRect(0,0,w,h,20);y.fill();y.shadowColor='transparent';y.font='700 46px Gab';y.textAlign='center';y.fillStyle='#2A1540';L.forEach((l,i)=>y.fillText(l,w/2,66+i*56));if(txt2){y.font='600 38px Gab';y.fillStyle='#B3261E';y.fillText(txt2,w/2,66+L.length*56-4)};return{k:k2,w:w+60,h:h+60,ph:h}};
const TX=R0.textos.map(([a,b,l1,l2,s])=>({a,b,P:[l1&&tira(l1,CORT[0],98),l2&&tira(l2,CORT[1],98,{t:'#FFCB45'}),s&&bilhete(s)].filter(Boolean)}));
const LOGO=await(async()=>{const i=new Image();i.src='logo-A.svg';await i.decode();return i})();
const FIM_=(()=>{const[k,y]=tela(Math.ceil(1000*E1),Math.ceil(860*E1));y.scale(E1,E1);y.shadowColor='rgba(20,6,40,.5)';y.shadowBlur=22*E1;y.shadowOffsetY=12*E1;y.fillStyle='#FFF6DF';y.beginPath();y.roundRect(40,40,920,760,46);y.fill();y.shadowColor='transparent';y.strokeStyle=CORT[0];y.lineWidth=9;y.beginPath();y.roundRect(66,66,868,708,30);y.stroke();const r=LOGO.width/LOGO.height,hh=350;y.drawImage(LOGO,500-hh*r/2,92,hh*r,hh);y.textAlign='center';y.fillStyle=CORT[0];y.font='900 66px San';y.fillText('dichava.app',500,524);y.fillStyle='#2A1540';y.font='600 32px Gab';y.fillText('Quem faz com a gente',500,576);for(let i=0;i<3;i++){const X=112+i*264;y.setLineDash([15,11]);y.lineWidth=4;y.strokeStyle='#2A154088';y.beginPath();y.roundRect(X,600,248,146,18);y.stroke();y.setLineDash([]);y.fillStyle='#2A1540AA';y.font='700 30px Gab';y.fillText('seu logo',X+124,668);y.fillText('aqui',X+124,702)}return k})();
const [SAI,sx]=tela(W,H);
const letras=t=>{for(const x of TX){const u=t-x.a,v=x.b-t;if(u<0||v<0)continue;let y=x.y;x.P.forEach((p,i)=>{const e=vai(cl((u-i*.16)/.42),1.5),s=1-cl((.26-v)/.26)**2,rz=(i%2?-1:1)*.016,h=p.ph;if(e>0){sx.save();sx.translate(540*E1,(y+h/2)*E1);sx.rotate(rz+(1-e)*.08);sx.scale(Math.max(.001,e*s),.25+.75*e*s);sx.globalAlpha=cl(e*3)*cl(s*2);sx.drawImage(p.k,-p.w/2*E1,(-h/2-20)*E1,p.w*E1,p.h*E1);sx.restore()}y+=h+(i===x.P.length-2&&x.P.length>1?16:2)})}
 const f=vai(cl((t-(DUR-4.4))/.6),1.2);if(f>0){sx.drawImage(FIM_,40*E1,(1920-(1920-690)*f)*E1,1000*E1,860*E1)}};

const camera=t=>{const ci=R0.cam;let i=1;while(i<ci.length-1&&t>ci[i][0])i++;const A=ci[i-1],B=ci[i],u=io(cl((t-A[0])/(B[0]-A[0])));return[mist(A[1],B[1],u),mist(A[2],B[2],u)]};
for(const x of TX){const[cy,cd]=camera((x.a+x.b)/2+.3),h=2*Math.tan(14*PI/180)*cd,topo=cy+cd*.028+h/2,py=(topo-8.95)/h*1920;x.y=py<560?Math.max(232,py+16):232}
/* ══ quadro ══ */
window.quadro=(t,qual)=>{const cx=CX(t),b=bat(t),bi=Math.floor(b),bf=b-bi,rp=res(t),ar=.5-.5*Math.cos(rp*PI*2),esc=chave(R0.fx.escuro,t,0),v=linr(R0.vel,t),gx=fx('gira',t),q=hora(t),pulo=Math.abs(Math.sin(b*PI))*Math.min(1,v+.15),E={t,cx,b,bi,bf,ar,v,esc,gx,N:q.N,soco:Math.exp(-bf*5)*(v>.05?1:0)};
 BN.position.set(cx,0,0);const vira=.055*Math.sin(b*PI/2)*Math.min(1.1,v);CORPO.position.y=.13*pulo;CORPO.rotation.set(0,.10*Math.sin(b*PI/4),vira+gx*.05*Math.sin(t*1.6));CAB.rotation.set(0,.16*Math.sin(b*PI/4+.5),-vira*1.5+gx*.09*Math.sin(t*1.6+.9));CHA.position.y=1.9;CHA.rotation.set(0,0,0);CAB.position.y=8;
 PERN.forEach((p,i)=>{p.position.y=1.5+Math.max(0,Math.sin(b*PI+i*PI))*.22;p.rotation.x=.3*Math.sin(b*PI+i*PI)});
 const ba=.32+.22*Math.sin(b*PI/2);BRA.forEach((a,i)=>{const d=a.d;a.o.rotation.set(-.12,0,d*(.30+ba*.8+.25*Math.sin(b*PI/2+i*PI)));a.e.rotation.set(-.2,0,d*(.35+.4*Math.sin(b*PI/2+.7+i*PI)));a.m.rotation.set(0,0,.3*Math.sin(b*PI+i))});
 const so=E.soco;CORA.scale.setScalar(1+.26*so);SUR.scale.setScalar(1+.035*so);SUR.position.set(0,5.45,.15);MAL.forEach(([g,k],i)=>{const h=(bi+i)%2===0?Math.exp(-bf*4):cl((bf-.55)/.45);g.rotation.z=k*(-.12+.95*(h>0?h:0)-.35);g.rotation.z=k*mist(-.35,.62,h)});ONDA.forEach(([o,m],i)=>{const u=(b+i)%3/1.6;o.scale.setScalar(1+u*1.1);m.opacity=v>.05?cl(1-u)*.75:0;m.color.set('#FFCB45')});
 sanfona(ar);LUZP.intensity=(6+5*so)*(1-.85*esc);LUZF.intensity=(28+40*q.N)*(1-.75*esc);
 const pisca=(i,n)=>.7+.9*(((bi+i)%n)===0?1:.15);BULB.forEach(([m,i])=>m.color.set('#FFC765').multiplyScalar(pisca(i,3)*(1-.88*esc)*1.35));LUZC.forEach(([m,i])=>m.color.set('#FFDf8A').multiplyScalar((.8+.7*((bi+i)%2))*(1-.9*esc)));
 lente(t,'olho',.7);
 POVO.forEach(p=>{const f=b*.5+p.k*.37,s=Math.floor(b+p.k*.5)%2;p.a.visible=!s;p.b.visible=!!s;p.w.position.set(cx+p.x,Math.abs(Math.sin((b+p.k*.5)*PI))*.32*Math.min(1,v+.1),p.z);p.w.rotation.z=.05*Math.sin(f*PI*2);p.w.rotation.y=0;p.w.visible=true});
 const fimc=sm(cl((t-(DUR-6))/1));FRE.forEach(([o,x],i)=>{o.visible=fimc<.95;o.position.set(cx+x+.12*Math.sin(b*PI/2+i),-3.05-3*fimc+.16*Math.abs(Math.sin((b+i*.5)*PI))*Math.min(1,v+.1),7.5+rh(i)*1.2);o.rotation.z=.04*Math.sin(b*PI/2+i)});
 poeCF(chuvisco(t,cx,110));LV.intensity=LA.intensity=0;
 E.lente=lente;TEMA_(E);
 const ci=R0.cam;let i=1;while(i<ci.length-1&&t>ci[i][0])i++;const A=ci[i-1],B=ci[i],u=io(cl((t-A[0])/(B[0]-A[0]))),cy=mist(A[1],B[1],u),cd=mist(A[2],B[2],u)*(1-.004*so),tr=fx('tremor',t),of=E.camx||0;
 const ax=.35*Math.sin(t*.35)+gx*.5*Math.sin(t*1.1);pc.position.set(cx+of+ax*cd/20+tr*.10*Math.sin(t*43),cy+cd*.045+.12*Math.sin(t*.5)+tr*.10*Math.sin(t*51+1),cd);pc.lookAt(cx+of,cy+cd*.028,0);pc.rotation.z+=gx*.045*Math.sin(t*1.35);pc.updateMatrixWorld();
 key.position.set(cx-9,17,15);key.target.position.set(cx,4.5,0);LV.position.set(cx-4.5,7,5);LA.position.set(cx+4.5,7,5);
 rd.setRenderTarget(alvo);rd.clear();rd.render(cn,pc);pB(alvo.texture,rb[0],1/W,1/H,0);pB(rb[0].texture,rb[1],1.6/BW,0,1);pB(rb[1].texture,rb[0],0,1.6/BH,1);tri.material=mF;const z=mF.uniforms;z.a.value=alvo.texture;z.b.value=rb[0].texture;z.t.value=t;for(const[n,k]of Object.entries({onda:'onda',dobra:'dobra',cal:'caleido',cor:'cor',cinza:'cinza',quente:'quente',frio:'frio',brilho:'brilho',escuro:'escuro'}))z[n].value=fx(k,t);rd.setRenderTarget(null);rd.render(cs,q0);
 sx.drawImage(rd.domElement,0,0);letras(t);return qual===0?SAI.toDataURL('image/png'):SAI.toDataURL('image/jpeg',qual||.93)};
window.DUR=DUR;window.pronto=1;
