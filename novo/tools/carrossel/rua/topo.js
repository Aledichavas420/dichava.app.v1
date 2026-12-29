/* ══ topo da página dos parceiros: portal de entrada do bloco, no fim da tarde ══ */
let GDES=[];
{const CX=44,LA=await LOGO('logo-A.svg'),g=new T.Group(),am=K('#F2B632'),ro=K('#5B2A8C'),lam=(x,y,z,i,r=.085)=>{const b=new T.Mesh(new T.SphereGeometry(r,14,10),luzM(['#FFE0A0','#FFC765'][i%2],2.5));b.position.set(x,y,z);g.add(b)};
/* colunas listradas como mastro de festa */
for(const d of[-1,1]){const t=quad(.86,6.3,(x,w,h)=>{x.fillStyle='#FFF6DF';x.fillRect(0,0,w,h);const C=['#E23A78','#F2B632','#12A5A0'];for(let i=-2;i<16;i++){x.fillStyle=C[(i+6)%3];x.beginPath();const y=i*150;x.moveTo(0,y+(d>0?95:0));x.lineTo(w,y+(d>0?0:95));x.lineTo(w,y+(d>0?78:173));x.lineTo(0,y+(d>0?173:78));x.fill()}},.12),c=M(new T.CylinderGeometry(.43,.43,6.3,28),mat(t));c.position.set(d*3.3,3.15,0);g.add(c);
 for(const[y,r,h]of[[.22,.62,.44],[6.3,.6,.3],[4.5,.5,.16]]){const a=M(new T.CylinderGeometry(r,r,h,28),y===4.5?am:ro);a.position.set(d*3.3,y,0);g.add(a)}
 const s=semS(sombrinha(1.12,{cabo:.9,j:0,gira:.26}));bota(g,s,d*3.42,7.75,.35,.34,0,-d*.16)}
/* leque de raios atrás do logo */
{const R=3.3,n=18;for(let k=0;k<2;k++){const s=new T.Shape();s.absarc(0,0,R+(k?0:.17),-.12,PI+.12,false);s.closePath();const o=M(uvCaixa2(new T.ExtrudeGeometry(s,{depth:.16,bevelEnabled:false,curveSegments:48}),7,4),k?ro:am);o.position.set(0,6.75,k?-.24:-.34);g.add(o)}
 for(let i=0;i<n;i+=2){const a=PI*i/n,b=PI*(i+1)/n,s=new T.Shape();s.moveTo(0,0);s.lineTo(Math.cos(a)*(R-.1),Math.sin(a)*(R-.1));s.lineTo(Math.cos(b)*(R-.1),Math.sin(b)*(R-.1));const o=M(uvCaixa2(new T.ShapeGeometry(s),7,4),K('#8A3FB8'));o.position.set(0,6.75,-.06);g.add(o)}
 for(let i=0;i<=26;i++){const a=PI*i/26;lam(Math.cos(a)*(R+.02),6.75+Math.sin(a)*(R+.02),.02,i)}}
/* logo recortado */
{const h=5.05,w=h*LA.width/LA.height,t=quad(w,h,(x,W,H)=>x.drawImage(LA,0,0,W,H),.1),o=folha(t,w,h,.16,5,.3);o.position.set(0,5.72,.34);g.add(o)}
/* faixa de pano com o convite */
{const w=6.9,h=1.92,t=quad(w,h,(x,W,H)=>{x.fillStyle='#D9262E';x.fillRect(0,0,W,H);const q=x.createLinearGradient(0,0,W,0);for(let i=0;i<=10;i++)q.addColorStop(i/10,i%2?'rgba(0,0,0,.13)':'rgba(255,255,255,.07)');x.fillStyle=q;x.fillRect(0,0,W,H);x.strokeStyle='#F2BE4A';x.lineWidth=13;for(const y of[26,H-26]){x.beginPath();x.moveTo(0,y);x.lineTo(W,y);x.stroke()}tit(x,'Vamos juntos',W/2,H*.47,196,{so:'#5A0522',c:'#FFF6DF'});tit(x,'neste carnaval?',W/2,H*.85,176,{so:'#5A0522',c:'#FFCB45'})},.1),ge=new T.PlaneGeometry(w,h,48,10),p=ge.attributes.position;
 for(let i=0;i<p.count;i++){const X=p.getX(i),u=X/w*2;p.setZ(i,Math.sin(X*2.2)*.07);p.setY(i,p.getY(i)-(1-u*u)*.16)}ge.computeVertexNormals();for(let k=0;k<3;k++){const m=M(ge,k?matA(t):luzT(t,.14));m.position.set(0,4.78,.62-k*.02);g.add(m)}
 for(const d of[-1,1])for(const y of[4.0,5.62]){const n=M(new T.SphereGeometry(.1,14,10),am);n.position.set(d*3.36,y,.64);g.add(n)}}
poe(g,CX,0,-.7);
/* sombrinhas penduradas sobre a rua, dos dois lados */
const SC=[['#E23A78','#FFF6DF'],['#F2B632','#FFF6DF'],['#12A5A0','#FFF6DF'],['#EE5A2A','#FFF6DF'],['#2B69C4','#FFF6DF'],['#7B4BD0','#FFF6DF']];
[[-11.4,8.2],[-9.5,7.35],[-7.6,7.9],[-5.9,8.9],[5.9,8.9],[7.6,7.9],[9.5,7.35],[11.4,8.2]].forEach(([x,y],i)=>{const q=semS(sombrinha(.86,{cabo:.9,j:0,gira:i*.7,c:SC[i%6]}));poe(q,CX+x,y,-1.6);q.rotation.set(.5,0,(i%2?.16:-.16))});
/* o bloco passando */
const G=[[1,-3.0,2.5,1],[3,-1.75,1.5,1],[0,-.55,2.7,1],[6,.75,1.3,1],[2,1.9,2.4,-1],[11,3.05,1.6,-1],[4,-2.4,.2,1],[9,.1,0,1],[8,2.4,-.1,-1],
 [7,-4.5,1.2,1],[5,-5.6,2.6,1],[2,-6.6,1.0,1],[10,-7.7,2.3,1],[1,-8.8,1.1,1],[4,-9.9,2.7,1],[6,-10.9,1.3,1],[9,-11.9,2.4,1],[3,-8.1,3.7,1],
 [9,4.4,2.7,-1],[1,5.5,1.2,-1],[10,6.6,2.5,-1],[5,7.6,1.1,-1],[2,8.7,2.6,-1],[8,9.7,1.2,-1],[0,10.8,2.3,-1],[7,11.9,1.3,-1],[11,8.0,3.7,-1]];GDES=G.map(([k,x,z,f])=>[k,CX+x,z,.9,f])}
