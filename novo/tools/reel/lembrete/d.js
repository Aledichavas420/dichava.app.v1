/* ── tempo ── */
const foco={d:9.6,a:.034},ZO=[[0,9.6,2.5],[2.4,9.5,2.5],[5.9,9.35,2.5],[6.3,9.6,2.45],[11.7,9.4,2.45],[13.2,9.5,2.5],[13.75,7.7,2.2],[15.25,7.5,2.2],[15.8,9.6,2.5],[22.8,9.3,2.5],[26.3,9.6,2.5],[28.5,9.3,2.5],[33.8,9.6,2.5],[36.0,9.4,2.5],[36.6,7.9,2.15],[39.2,7.7,2.15],[39.75,9.6,2.5],[43,9.4,2.5],[47,9.6,2.5],[50.2,9.35,2.5],[53,9.6,2.5],[56.9,9.35,2.5],[57.5,9.7,2.55],[61,9.4,2.55]];
const zo=t=>{let i=0;while(i<ZO.length-2&&t>ZO[i+1][0])i++;const a=ZO[i],b=ZO[i+1],k=io(lin(t,a[0],b[0]));const l=lin(t,a[0],b[0]),e=Math.abs(a[1]-b[1])>1?k:l;return[mist(a[1],b[1],e),mist(a[2],b[2],e)]};
const cq=(t,a)=>t>a?Math.exp(-(t-a)*9):0,BT=[4.62,5.24,12.0,14.88,21.18,24.94,25.66,27.45,37.26,39.52,41.86,45.1,49.5,52.0,54.5,57.2];
function pose(t){const[D,ly]=zo(t);let tr=0;for(const a of BT)tr+=cq(t,a+.2);const sx=Math.sin(t*.45)*.13;cam.position.set(sx+Math.sin(t*73)*tr*.014,2.95+Math.sin(t*.31)*.05+Math.cos(t*61)*tr*.016,D);cam.up.set(0,1,0);cam.lookAt(sx*.35,ly,0);foco.d=D-.35;
 key.position.set(-3.6,9.2,8.2);key.target.position.set(0,2.4,-.4);domo.target.position.set(0,1.5,-.8);
 let at=0;CN.forEach((c,i)=>{if(t>=c.a-.24)at=i});CN.forEach((c,i)=>{const k=i?lin(t,c.a-.24,c.a+.24):1,ve=out(k);c.g.visible=i===at||(i===at-1&&t<CN[at].a+.26);if(!c.g.visible)return;const f=1-ve;c.g.position.set(c.de==='e'?-8.6*f:c.de==='d'?8.6*f:0,c.de==='c'?9*f:0,i===at&&i?mist(-1.62,-1.95,io(lin(t,c.a+.3,c.a+.8))):-1.95);c.g.rotation.z=c.de==='c'?0:f*(c.de==='e'?.04:-.04);for(const h of c.fo)h.rotation.set(.12,0,h.userData.r+Math.sin(t*1.1+h.userData.f)*.035)});
 EU.position.set(EU.userData.x||0,EU.userData.y||0,0);{const s=EU.userData.s||.0042,f=io(lin(t,56.86,57.16));EU.visible=f<1;EU.children.forEach(o=>{o.scale.set(PW*s,PH*s,1);o.position.x=0;o.position.y=(1280+MG-PH/2)*s});EU.position.y-=f*4.2;EU.rotation.z=Math.sin(t*.8)*.004}
 for(const e of EL){const g=e.g,o=e.o;
  if(e.t==='l'){const k=lin(t,e.a,e.a+.34),v=vai(k,1.5);g.visible=k>0&&e.c.g.visible;if(!g.visible)continue;let x=e.x,y=e.y,z=e.z,rx=-(1-v)*PI/2,rz=0;if(o.torto){rz=e.r[0]*.34;y+=e.r[1]*.42+(1-out(k))*3.2;x+=e.r[2]*.1;rx=0;rz+=(1-out(k))*e.r[0]*3;const q=t-e.a-.34;if(q>0)rz+=Math.sin(q*22+e.i)*.05*Math.exp(-q*5)}
   if(o.solta){const q=Math.floor(t*8),am=lin(t,12.35,12.7);rz=Math.sin(q*2.7+e.i*1.9)*.05*am;y+=Math.sin(q*1.7+e.i*2.3)*.1*am}
   if(o.modo==='some'){const q=lin(t,o.b+e.i*.05,o.b+.24+e.i*.05);rx=-io(q)*PI/2+rx;if(q>=1)g.visible=false}
   if(o.modo==='cai'){const q=Math.max(0,t-o.b-e.i*.012);if(q>0){y-=q*1.2*0+q*q*15;rz+=e.r[0]*q*7;z+=q*1.4;rx+=q*1.2;if(q>.75)g.visible=false}}
   g.position.set(x,y,z);g.rotation.set(rx,0,rz)}
  else{let k=lin(t,e.a,e.a+.32),s=io(lin(t,e.b-.18,e.b));g.visible=k>0&&s<1;if(!g.visible)continue;const v=vai(k,e.t==='t'?1.25:1.5);let x=e.x,y=e.y,z=e.z,rx=0,rz=e.rz||0,S=e.s||1,sy=1;
   if(e.t==='t'){if(o.top){y+=(1-out(k))*3.4+s*3.6;rz+=(1-out(k))*.12*e.l+Math.sin(Math.max(0,t-e.a-.3)*9)*.03*Math.exp(-Math.max(0,t-e.a-.3)*4)}else{x+=(1-v)*4.4*e.l;rz+=(1-v)*.1*e.l;rx=s*PI/2}if(g.userData.q){const[q,w]=g.userData.q,r=out(lin(t,o.risco,o.risco+.24));q.visible=r>0;q.scale.x=Math.max(.001,r);q.position.x=-w/2*(1-r)}}
   else{if(o.modo==='cai')y+=(1-out(k))*4+s*4.5;else if(o.modo==='murcha'){sy=Math.max(.01,v)*(1-.985*io(lin(t,o.m,o.m+.22)));if(t>o.m+.24)g.visible=false}else if(o.modo!=='nada')sy=Math.max(.01,v)*(1-.99*s)}
   g.position.set(x,y,z);g.scale.set(S,S*sy,S);g.rotation.set(rx,0,rz);o.anda&&o.anda(g,t)}}
 const r=out(lin(t,42.42,42.68));RISCO.visible=r>0;RISCO.scale.x=Math.max(.001,r);RISCO.position.set(-2.25*(1-r),4.15-.1*(1-r),.36)}
const RISCO=M(new T.BoxGeometry(4.5,.17,.05),mVd);RISCO.rotation.z=.05;CN[13].g.add(RISCO);
