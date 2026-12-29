
/* ══ foto de perfil de ano novo: Dichavaldo de branco, com a tiara 2027 e fogos de papel ══ */
const X0=16;
/* céu e serra */
{const t=quad(16,16,(x,w,h)=>{const g=x.createRadialGradient(w/2,h*.56,w*.05,w/2,h*.56,w*.5);g.addColorStop(0,'#7A3FB0');g.addColorStop(.45,'#4A2590');g.addColorStop(1,'#1E1052');x.fillStyle=g;x.fillRect(0,0,w,h)},.1),o=new T.Mesh(new T.PlaneGeometry(16,16),new T.MeshBasicMaterial({map:t}));o.position.set(X0,.8,-12);cn.add(o)}
/* fogos: pétalas finas com ponta redonda */
const fogo=(x,y,z,R,n,c1,c2,g0=0)=>{const g=new T.Group();[[R,c1,0,1],[R*.62,c2,.5,.85]].forEach(([r,c,d,e],k)=>{const m=luzM(c,(k?.95:1.0)*e);for(let i=0;i<n;i++){const a=(i+d)/n*PI*2+g0,s=new T.Shape(),i0=r*.3,l=r*.036+.018;s.moveTo(0,i0);s.quadraticCurveTo(l*1.5,r*.72,l,r*.86);s.lineTo(-l,r*.86);s.quadraticCurveTo(-l*1.5,r*.72,0,i0);const p=new T.Mesh(new T.ShapeGeometry(s),m);p.rotation.z=a;p.position.z=k*.05;g.add(p);const b=new T.Mesh(new T.CircleGeometry(r*.062+.02,20),m);b.position.set(-Math.sin(a)*r,Math.cos(a)*r,k*.05);g.add(b)}});poe(g,x,y,z)};
fogo(X0-2.95,4.55,-3,1.85,16,'#2FBDB8','#BFEDE8',.1);fogo(X0+3.0,4.35,-3,1.75,16,'#F0609A','#FFCADB',.25);
fogo(X0-3.0,1.0,-3.4,1.15,14,'#F0609A','#FFCADB');fogo(X0+3.05,.9,-3.4,1.15,14,'#2FBDB8','#BFEDE8',.2);
/* camisa branca */
const lam=(f,w,h,z,n=3,d=.05)=>{const q=folha(quad(w,h,f),w,h,d,n,.2);q.position.z=z;return q};
{const g=lam((x,w,h)=>{x.fillStyle='#FBF6EC';x.beginPath();x.moveTo(0,h);x.bezierCurveTo(w*.02,h*.42,w*.16,h*.22,w*.36,h*.1);x.lineTo(w*.64,h*.1);x.bezierCurveTo(w*.84,h*.22,w*.98,h*.42,w,h);x.fill();x.strokeStyle='rgba(90,60,130,.22)';x.lineWidth=5;x.beginPath();x.moveTo(w/2,h*.3);x.lineTo(w/2,h);x.stroke();x.fillStyle='#E9B53A';for(const y of[.62,.86]){x.beginPath();x.arc(w/2,h*y,15,0,7);x.fill()}},5.6,2.9,0);poe(g,X0,-1.5,-.45);
 for(const d of[-1,1]){const s=new T.Shape();s.moveTo(0,0);s.lineTo(d*1.25,.62);s.lineTo(d*1.35,.05);s.lineTo(d*.62,-.62);s.closePath();const o=M(uvCaixa2(new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:false}),2.6,1.4),K('#FFFFFF'));poe(o,X0,.72,-.3)}}
/* Dichavaldo */
const D=new T.Group();await dichavaldo(D);D.traverse(o=>{if(o.isMesh&&o.material.map){o.material=o.material.clone();rem(o.material);o.material.emissive=new T.Color('#fff');o.material.emissiveMap=o.material.map;o.material.emissiveIntensity=.16}});D.scale.setScalar(2.5);poe(D,X0,.55,.1,0,2.72);
/* tiara com o ano: arco dourado e quatro algarismos em camadas */
{const g=new T.Group(),P=[];for(let i=0;i<=24;i++){const a=PI*(.8-.6*i/24);P.push(new T.Vector3(Math.cos(a)*1.45,Math.sin(a)*1.25-1.25,0))}const c=new T.CatmullRomCurve3(P),b=M(new T.TubeGeometry(c,40,.11,10),K('#F2B62E'));g.add(b);
 const T4=['2','0','2','7'];T4.forEach((n,i)=>{const u=(i-1.5)*.37,a=PI/2-u,px=Math.cos(a)*2.95,py=Math.sin(a)*2.5-2.12,w=1.5,h=1.75,q=new T.Group(),f=k=>quad(w,h,(x,W2,H2)=>{x.font='900 360px San';x.textAlign='center';x.lineJoin='round';x.strokeStyle=k?'#A8620F':'#FFF6DF';x.lineWidth=k?34:30;x.strokeText(n,W2/2,H2*.8);if(k){x.fillStyle='#A8620F'}else{const l=x.createLinearGradient(0,H2*.1,0,H2*.85);l.addColorStop(0,'#FFD75A');l.addColorStop(1,'#F2A01E')}x.fillStyle=k?'#A8620F':'#F5AE22';x.fillText(n,W2/2,H2*.8)},.1),t0=f(0),t1=f(1);
  for(let k=0;k<9;k++){const m=M(new T.PlaneGeometry(w,h),k?matA(t1):luzT(t0,.28,{alphaTest:.5}));m.position.set(0,h*.3,-k*.03);if(k)m.receiveShadow=false;q.add(m)}q.position.set(px,py,.12+(i%2)*.05);q.rotation.z=-u*.62;q.scale.setScalar(1.28);g.add(q)});
 poe(g,X0,5.06,.32)}
/* confete */
{const r=rnd(27),C=['#FFC93C','#FF6FA8','#3FD0C9','#FFF6DF'];for(let i=0;i<46;i++){const a=-.35+r()*(PI+.7),d=3.0+r()*1.5,x=X0+Math.cos(a)*d,y=3.55+Math.sin(a)*d,o=M(new T.PlaneGeometry(.1+r()*.08,.17+r()*.1),K(C[i%4]));o.position.set(x,y,-1.9+r()*1.5);o.rotation.set(r()*1.2-.6,r()*1.2-.6,r()*3);cn.add(o)}}
