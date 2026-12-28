
/* ══ desfile: quem vem no bloco. um trio por ala ══ */
let GDES=[];
if(DES){
const LA=await LOGO('logo-A.svg'),LS=await LOGO('logo-simbolo.svg');
/* 1. abre-alas */
estandarte(4,7.75,6.3,6.5,(x,W,H)=>{const k=Math.min((W-250)/LA.width,(H-330)/LA.height);x.drawImage(LA,W/2-LA.width*k/2,104,LA.width*k,LA.height*k)},{c:'#5B2A8C'});
/* 2 a 7. alas */
const AL=[['cuidado','#E23A78','Coletivos de redução de danos|e quem acolhe na rua','#8E1540',[[4,-2.2,1],[6,0,1],[9,2.1,-1]]],
 ['folia','#F2B632','Blocos, músicos, artistas|e quem faz a festa','#8A4A00',[[1,-2.3,1],[3,-.7,1],[0,1.0,1],[11,2.5,-1]]],
 ['saúde','#12A5A0','Psicologia, medicina, enfermagem|e a rede de profissionais','#0B5C58',[[5,-2.0,1],[14,0,1],[2,2.0,-1]]],
 ['associações','#EE5A2A','Associações de pacientes|e de cannabis medicinal','#8E2A0C',[[7,-2.1,1],[9,.1,1],[8,2.1,-1]]],
 ['direitos','#2B69C4','Advocacia, pesquisa|e movimentos sociais','#143B78',[[8,-2.2,1],[14,-.2,1],[5,2.0,-1]]],
 ['rua','#7B4BD0','Ambulantes, bares, casas|e quem trabalha na folia','#43227F',[[10,-2.2,1],[4,-.2,1],[3,1.9,-1]]]];
for(const[i,[n,c,d,e,g]]of AL.entries())await trio(12+i*8,{p:[],c,W:7.5,cx:[],r:[-2.7,2.6],PW:7.0,px:0,g,tr:[-3.4,3.4],f:(x,w,h)=>{x.drawImage(LS,w-330,28,290,290);corpo(x,'Ala '+(n==='folia'||n==='saúde'||n==='rua'?'da':n==='cuidado'?'do':'dos').replace('dos',n==='associações'?'das':'dos'),86,150,96,w,{al:'left',p:700,c:e});const z=n.length>9?190:250;tit(x,n[0].toUpperCase()+n.slice(1),80,n.length>9?330:352,z,{al:'left',c:e,so:c,pr:.05});corpo(x,d,86,470,82,w,{al:'left',p:600,lh:1.2});
 const cw=(w-172-52)/3;for(let k=0;k<3;k++){const X=86+k*(cw+26);x.strokeStyle=e;x.globalAlpha=.55;x.lineWidth=7;x.setLineDash([26,20]);x.beginPath();x.roundRect(X,636,cw,200,22);x.stroke();x.setLineDash([]);x.globalAlpha=1;corpo(x,'seu logo|aqui',X+cw/2,728,58,cw,{p:700,c:e,lh:1.1})}}});
/* 8. como entrar: placas */
{const g=new T.Group(),fe=K('#1F3B34'),p=M(new T.CylinderGeometry(.1,.13,7.6,14),fe);p.position.y=3.8;g.add(p);const b=M(new T.CylinderGeometry(.32,.46,.7,18),fe);b.position.y=.35;g.add(b);const pc=(w,h,y,rz,c,f)=>{const t=quad(w,h,(x,W,H)=>{x.fillStyle=c;x.beginPath();x.roundRect(0,0,W,H,46);x.fill();x.strokeStyle='#F7F3E6';x.lineWidth=12;x.beginPath();x.roundRect(24,24,W-48,H-48,30);x.stroke();f(x,W,H)},.08),o=folha(t,w,h,.09,3,.45);o.position.set(0,y,.24);o.rotation.z=rz;g.add(o)};
 pc(6.3,1.9,5.55,.012,'#17479E',(x,W,H)=>tit(x,'Como entrar',W/2,282,200,{c:'#FFCB45',so:'#0A2355'}));
 [['Escolha a sua ala','#E23A78'],['Mande o logo e o @','#0E6E62'],['Poste com a gente','#C8501F']].forEach(([t,c],i)=>pc(6.0,1.2,4.15-i*1.32,i%2?.014:-.014,c,(x,W,H)=>{x.fillStyle='#FFF6DF';x.beginPath();x.arc(150,H/2,78,0,7);x.fill();x.font='900 116px San';x.textAlign='center';x.fillStyle=c;x.fillText(i+1,150,H/2+40);corpo(x,t,270,H/2+34,106,W,{al:'left',p:700,c:'#FFFFFF'})}));poe(g,60,0,-.6)}
/* 9. boneco chamando */
await boneco(68.1,(x,w,h)=>tit(x,'Vem com a gente',w/2,232,150,{c:'#FFF6DF',so:'#5A0522'}),(x,w,h)=>corpo(x,'Chame no @dichavandoard|e entre no bloco',w/2,122,84,w,{p:700,lh:1.22,c:'#8E1540'}));
GDES=[[1,.7,1.0,.86,1],[2,1.7,2.2,.84,1],[6,5.9,2.6,.84,1],[11,7.3,1.2,.86,-1],[3,3.1,3.3,.82,1]];
for(let i=0;i<6;i++){const x=8+i*8;GDES.push([[0,1,10,3,0,8][i],x+.1,1.7,.86,1],[[2,9,4,11,6,1][i],x+2.2,3.7,.8,1],[[4,7,5,1,2,3][i],x+6.1,3.5,.82,-1])}
GDES.push([0,56.6,2.0,.86,1],[7,58.0,3.8,.82,1],[4,62.6,3.4,.82,-1],[9,63.6,1.8,.86,-1],[5,64.9,2.4,.86,1],[2,71.4,2.2,.86,-1],[1,70.4,3.7,.84,-1],[8,66.2,4.3,.82,1],[-1,0,0,0,0]);GDES.pop()}
