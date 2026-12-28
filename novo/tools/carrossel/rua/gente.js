/* gente de papel, sem rosto: esqueleto + roupa + acessório. caixa 200x300, chão em y=292 */
const PELE=[['#5A3320','#47271A'],['#8A5233','#6F3F26'],['#C68A5C','#A86F45'],['#E8B78F','#CC9670'],['#3E2318','#2F1A12']];
const linha=(p,w,c)=>`<path d="M${p.map(q=>q.join(' ')).join('L')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
const curva=(p,w,c)=>`<path d="M${p[0].join(' ')}Q${p[1].join(' ')} ${p[2].join(' ')}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
const esc=(c,f=.78)=>{const n=parseInt(c.slice(1),16);return'#'+[16,8,0].map(k=>Math.round(((n>>k)&255)*f).toString(16).padStart(2,'0')).join('')};
const CABELO={
 curto:(c,x,y)=>`<path d="M${x-18} ${y+4}q-4-26 18-27t19 25q-2-12-9-14-14 5-24 2-3 5-4 14z" fill="${c}"/>`,
 black:(c,x,y)=>`<path d="M${x} ${y-36}a28 28 0 0 1 27 34q-4 14-9 14-1-20-18-20t-18 20q-7-1-9-14a28 28 0 0 1 27-34z" fill="${c}"/>`,
 longo:(c,x,y)=>`<path d="M${x-19} ${y+2}q-3-26 19-26t20 28q4 26 9 38-14 6-19-6 0-22-6-30-14 2-20-4-2 26-7 38-12 6-15-4 10-10 19-34z" fill="${c}"/>`,
 coque:(c,x,y)=>`<circle cx="${x+4}" cy="${y-28}" r="10" fill="${c}"/><path d="M${x-18} ${y+4}q-4-27 18-27t18 27q-4-12-12-13-10 3-18 1-4 4-6 12z" fill="${c}"/>`,
 tranca:(c,x,y)=>`<path d="M${x-18} ${y+4}q-4-27 18-27t18 27q-4-12-12-13-10 3-18 1-4 4-6 12z" fill="${c}"/><path d="M${x+15} ${y+2}q12 14 8 34t4 34" stroke="${c}" stroke-width="8" fill="none" stroke-linecap="round" stroke-dasharray="7 5"/>`,careca:()=>''};
const flor=(x,y,r,c)=>Array.from({length:5},(_,i)=>`<circle cx="${x+Math.cos(i*1.257)*r}" cy="${y+Math.sin(i*1.257)*r}" r="${r*.72}" fill="${c}"/>`).join('')+`<circle cx="${x}" cy="${y}" r="${r*.55}" fill="#FFE27A"/>`;
const CHAPEU={flores:(x,y)=>[[-17,-12,'#E23A78'],[-8,-20,'#FFC93C'],[4,-22,'#EE5A2A'],[15,-15,'#B06BE0']].map(([a,b,c])=>flor(x+a,y+b,6,c)).join(''),
 palha:(x,y)=>`<ellipse cx="${x}" cy="${y-12}" rx="33" ry="7" fill="#E3BC6A"/><path d="M${x-18} ${y-13}q0-22 18-22t18 22z" fill="#F0CE82"/><path d="M${x-18} ${y-17}h36v5h-36z" fill="#D2361F"/>`,
 cartola:(x,y)=>`<path d="M${x-28} ${y-12}h56v7h-56z" fill="#2A1540"/><path d="M${x-17} ${y-46}h34l-3 36h-28z" fill="#2A1540"/><path d="M${x-15} ${y-20}h30v7h-30z" fill="#FFC93C"/>`,
 cone:(x,y)=>`<path d="M${x-14} ${y-14}L${x+3} ${y-54} ${x+15} ${y-13}z" fill="#12A5A0"/><path d="M${x-8} ${y-28}l18-4 3 8-24 5z" fill="#FFC93C"/><circle cx="${x+3}" cy="${y-55}" r="6" fill="#E23A78"/>`,
 turbante:(x,y)=>`<path d="M${x-20} ${y-4}q-3-26 20-26t20 26q-20-12-40 0z" fill="#EE5A2A"/><path d="M${x-19} ${y-9}q20-14 38 0M${x-14} ${y-19}q14-10 30 0" stroke="#FFC93C" stroke-width="4" fill="none"/><circle cx="${x+4}" cy="${y-31}" r="8" fill="#EE5A2A"/>`,
 tric:(x,y)=>`<path d="M${x-32} ${y-10}q32-16 64 0-8-24-20-26-12 10-24 0-12 2-20 26z" fill="#1E1430"/><path d="M${x-31} ${y-10}q32-15 62 0" stroke="#E9A92A" stroke-width="4" fill="none"/>`,
 coroa:(x,y)=>`<path d="M${x-19} ${y-9}l-6-28 13 12 12-18 12 18 13-12-6 28q-19-8-38 0z" fill="#FFC93C"/><circle cx="${x}" cy="${y-20}" r="5" fill="#7B2FA0"/>`,
 orelha:(x,y)=>`<path d="M${x-18} ${y-14}l-6-24 18 12zM${x+18} ${y-14}l6-24-18 12z" fill="#2A1540"/>`,nada:()=>''};
/* sombrinha de frevo */
const sombrF=(x,y,r,g=0)=>`<g transform="translate(${x} ${y}) rotate(${g})"><path d="M0 ${r*1.05}V0" stroke="#5B4030" stroke-width="4"/>${['#D2361F','#FFC93C','#2FA84F','#2B69C4'].map((c,i)=>{const a=-r+i*r/2,b=a+r/2;return`<path d="M${a} 0Q${(a*.7).toFixed(1)} ${-r*.62} 0 ${-r*.66}Q${(b*.7).toFixed(1)} ${-r*.62} ${b} 0Q${(a+b)/2} ${-r*.1} ${a} 0z" fill="${c}"/>`}).join('')}<circle cy="${-r*.68}" r="3.500" fill="#FFC93C"/></g>`;
export const POSE={
 festa:{oE:[58,86],mE:[44,42],oD:[142,88],mD:[158,46],jE:[84,232],pE:[76,290],jD:[116,232],pD:[124,290]},
 frevo:{oE:[60,104],mE:[46,132],oD:[146,84],mD:[150,40],jE:[64,204],pE:[92,238],jD:[134,214],pD:[150,276],dy:-14},
 anda:{oE:[70,136],mE:[86,164],oD:[132,138],mD:[150,120],jE:[82,232],pE:[60,286],jD:[118,228],pD:[138,290]},
 copo:{oE:[68,136],mE:[74,170],oD:[138,132],mD:[134,98],jE:[86,234],pE:[84,290],jD:[114,234],pD:[116,290]},
 toca:{oE:[66,128],mE:[92,122],oD:[134,128],mD:[118,120],jE:[84,232],pE:[78,290],jD:[116,232],pD:[126,290]},
 aponta:{oE:[70,138],mE:[82,168],oD:[146,96],mD:[182,78],jE:[86,234],pE:[82,290],jD:[116,234],pD:[122,290]},
 sentado:{oE:[66,128],mE:[80,158],oD:[134,128],mD:[120,158],jE:[70,226],pE:[70,290],jD:[130,226],pD:[134,290],dy:58},
 apoia:{oE:[62,112],mE:[30,104],oD:[134,128],mD:[122,160],jE:[70,226],pE:[70,290],jD:[130,226],pD:[134,290],dy:58},
 liga:{oE:[70,138],mE:[82,168],oD:[138,120],mD:[122,70],jE:[86,234],pE:[82,290],jD:[116,234],pD:[122,290]},
 segura:{oE:[72,132],mE:[104,124],oD:[132,120],mD:[106,96],jE:[84,232],pE:[76,290],jD:[116,234],pD:[122,290]}};
export const gente=(o={})=>{const p=typeof o.pose==='object'?o.pose:POSE[o.pose||'festa'],dy=p.dy||0,[sk,sk2]=PELE[o.pele??1],c=o.top||'#E23A78',c2=esc(c),b=o.baixo||'#2B3F8C',b2=esc(b,.8),X=100+(o.inc||0),Y=56+dy,sh=94+dy,hip=168+dy;const mv=q=>[q[0],q[1]+dy];
 const perna=(j,f,w,k,k2)=>o.saia||o.curto?linha([[X+(f[0]<100?-10:10),hip],j,f],w-3,k?sk:sk2):linha([[X+(f[0]<100?-10:10),hip],j,f],w,k?b:b2);
 const braco=(e,m,l,k)=>linha([[X+l*25,sh+8],mv(e),mv(m)],13,k?sk:sk2)+(o.manga===0?'':linha([[X+l*25,sh+8],[X+l*25+(mv(e)[0]-X-l*25)*.62,sh+8+(mv(e)[1]-sh-8)*.62]],19,k?c:c2));
 let s='';if(o.asas)s+=`<path d="M100 ${sh+14}C40 ${sh-54} 4 ${sh-20} 18 ${sh+26}S70 ${sh+66} 100 ${sh+34}C130 ${sh+66} 168 ${sh+70} 182 ${sh+26}S160 ${sh-54} 100 ${sh+14}z" fill="${o.asas}"/><path d="M100 ${sh+22}Q56 ${sh-14} 32 ${sh+10}M100 ${sh+28}Q60 ${sh+22} 40 ${sh+40}M100 ${sh+22}Q144 ${sh-14} 168 ${sh+10}M100 ${sh+28}Q140 ${sh+22} 160 ${sh+40}" stroke="#fff" stroke-opacity=".55" stroke-width="3" fill="none"/>`;
 if(o.atras)s+=o.atras;
 s+=braco(p.oE,p.mE,-1,0);s+=perna(p.jE,p.pE,24,0)+perna(p.jD,p.pD,24,1);
 for(const f of[p.pE,p.pD])s+=`<path d="M${f[0]-10} ${f[1]-8}h16q13 3 14 10h-30z" fill="${o.pe||'#F6EFE2'}"/>`;
 if(!o.saia)s+=`<path d="M${X-25} ${hip-20}h50l3 ${o.curto?44:24}q-14 6-26 0l-2-12-2 12q-12 6-26 0z" fill="${b}"/>`;
 s+=`<rect x="${X-7}" y="${sh-22}" width="14" height="24" fill="${sk2}"/>`;
 s+=`<path d="M${X-31} ${sh+10}q0-13 14-15 17 7 34 0 14 2 14 15l-5 ${hip-sh-8}h-52z" fill="${c}"/><path d="M${X+8} ${sh-2}l9-3q14 2 14 15l-5 ${hip-sh-8}h-20q8-40 2-${hip-sh+8}z" fill="${c2}"/>`;
 if(o.listra)s+=[0,1,2,3].map(i=>`<path d="M${X-29+i} ${sh+14+i*15}h${58-i*2}" stroke="${o.listra}" stroke-width="6"/>`).join('');
 if(o.saia)s+=`<path d="M${X-25} ${hip-12}h50q10 22 26 44-14 10-24 2-12 10-26 2-14 8-26-2-12 6-24-4 16-20 24-42z" fill="${o.saia}"/><path d="M${X+10} ${hip-12}h15q10 22 26 44-14 10-24 2-6 5-10 5 4-28-7-51z" fill="${esc(o.saia)}"/>`;
 if(o.colar)s+=`<path d="M${X-19} ${sh-2}q19 34 38 0" fill="none" stroke="${o.colar}" stroke-width="6" stroke-dasharray="1 8" stroke-linecap="round"/>`;
 s+=`<ellipse cx="${X+2}" cy="${Y}" rx="17" ry="20" fill="${sk}"/><path d="M${X+4} ${Y-20}a17 20 0 0 1 0 40q9-20 0-40z" fill="${sk2}"/>`;
 s+=CABELO[o.cabelo||'curto'](o.corc||'#1E1210',X+2,Y);s+=CHAPEU[o.chapeu||'nada'](X+2,Y);
 if(o.oculos)s+=`<path d="M${X-13} ${Y-3}h30" stroke="#1E1210" stroke-width="3"/><circle cx="${X-6}" cy="${Y-1}" r="7" fill="${o.oculos}"/><circle cx="${X+10}" cy="${Y-1}" r="7" fill="${o.oculos}"/>`;
 if(o.mascara)s+=`<path d="M${X-19} ${Y-9}q12-7 21 0 9-7 21 0-1 14-13 13-6-1-8-6-2 5-8 6-12 1-13-13z" fill="${o.mascara}"/><circle cx="${X-7}" cy="${Y-2}" r="3.500" fill="#1E1210"/><circle cx="${X+11}" cy="${Y-2}" r="3.500" fill="#1E1210"/>`;
 if(o.frente)s+=o.frente(X,sh,hip);
 s+=braco(p.oD,p.mD,1,1);const hD=mv(p.mD),hE=mv(p.mE);
 if(o.mao==='sombrinha')s+=sombrF(hD[0],hD[1]-32,44,8);
 if(o.mao==='copo')s+=`<path d="M${hD[0]-10} ${hD[1]-22}h20l-3 26h-14z" fill="#FFC93C"/><path d="M${hD[0]-11} ${hD[1]-26}h22v8h-22z" fill="#fff"/>`;
 if(o.mao==='agua')s+=`<path d="M${hD[0]-8} ${hD[1]-26}h16v32h-16z" fill="#8CCBEA"/><path d="M${hD[0]-5} ${hD[1]-34}h10v8h-10z" fill="#2B69C4"/><path d="M${hD[0]-8} ${hD[1]-16}h16v11h-16z" fill="#fff"/>`;
 if(o.mao==='trompete')s+=`<path d="M${hD[0]-24} ${hD[1]-25}L${hD[0]+52} ${hD[1]-42}" stroke="#E9A92A" stroke-width="7" stroke-linecap="round"/><path d="M${hD[0]+44} ${hD[1]-41}l24-20 6 32z" fill="#FFC93C"/><path d="M${hD[0]-6} ${hD[1]-26}q2 16 20 10t18-18" stroke="#E9A92A" stroke-width="5" fill="none"/>`;
 if(o.mao==='celular')s+=`<rect x="${hD[0]-7}" y="${hD[1]-20}" width="15" height="26" rx="3" fill="#1E1210"/><rect x="${hD[0]-5}" y="${hD[1]-17}" width="11" height="19" fill="#BDEBFF"/>`;
 if(o.mao2==='leque')s+=`<path d="M${hE[0]} ${hE[1]}l-32-16q6-30 34-32t34 24z" fill="#FFC93C"/><path d="M${hE[0]} ${hE[1]}l-22-30M${hE[0]} ${hE[1]}l0-46M${hE[0]} ${hE[1]}l22-38" stroke="#D2361F" stroke-width="3"/>`;
 return s};
export const surdo=(c,f)=>(X,sh,hip)=>`<path d="M${X-24} ${sh-2}L${X+34} ${hip-8}" stroke="#F6EFE2" stroke-width="5"/><path d="M${X-44} ${hip-22}h88v50q-44 18-88 0z" fill="${c}"/><path d="M${X-44} ${hip+4}l14-20 15 24 15-26 15 26 15-24 14 20" stroke="#F6EFE2" stroke-width="3" fill="none"/><ellipse cx="${X}" cy="${hip-22}" rx="44" ry="13" fill="#F6EFE2"/><path d="M${X-46} ${hip-22}q46 24 92 0v9q-46 24-92 0z" fill="${f}"/>`;
export const TIPOS=[
 {pose:'frevo',pele:1,top:'#FFC93C',listra:'#D2361F',baixo:'#2B69C4',curto:1,cabelo:'black',mao:'sombrinha',pe:'#D2361F'},
 {pose:'toca',pele:4,top:'#F6EFE2',baixo:'#C8301C',cabelo:'curto',chapeu:'palha',mao:'trompete',pe:'#2A1540'},
 {pose:'festa',pele:2,top:'#E23A78',saia:'#6A3FB5',cabelo:'longo',corc:'#3A1D12',chapeu:'flores',colar:'#FFC93C'},
 {pose:'segura',pele:1,top:'#F6EFE2',baixo:'#1F6B4B',cabelo:'curto',chapeu:'palha',frente:surdo('#C8301C','#FFC93C'),pe:'#2A1540'},
 {pose:'copo',pele:0,top:'#12A5A0',saia:'#FFC93C',cabelo:'tranca',mao:'agua',colar:'#F6EFE2'},
 {pose:'anda',pele:3,top:'#EE5A2A',baixo:'#2A1540',cabelo:'curto',corc:'#6B3A1E',chapeu:'cartola',oculos:'#12A5A0'},
 {pose:'festa',pele:4,top:'#2FA84F',baixo:'#FFC93C',curto:1,cabelo:'black',oculos:'#E23A78',mao2:'leque'},
 {pose:'aponta',pele:2,top:'#6A3FB5',baixo:'#2B69C4',cabelo:'coque',mascara:'#FFC93C',asas:'#F28AB8'},
 {pose:'copo',pele:1,top:'#D2361F',listra:'#F6EFE2',baixo:'#F6EFE2',cabelo:'careca',chapeu:'cone',mao:'celular'},
 {pose:'anda',pele:0,top:'#FFC93C',saia:'#D2361F',cabelo:'coque',chapeu:'turbante',colar:'#12A5A0'},
 {pose:'frevo',pele:3,top:'#12A5A0',listra:'#FFC93C',baixo:'#E23A78',curto:1,cabelo:'longo',corc:'#7A3A1C',mao:'sombrinha',pe:'#FFC93C'},
 {pose:'segura',pele:4,top:'#FFC93C',baixo:'#2B3F8C',cabelo:'black',frente:surdo('#2B69C4','#FFC93C')},
 {pose:'sentado',pele:1,top:'#EE5A2A',baixo:'#2B3F8C',cabelo:'curto',colar:'#FFC93C'},
 {pose:'apoia',pele:2,top:'#12A5A0',baixo:'#6A3FB5',cabelo:'longo',corc:'#3A1D12',chapeu:'flores'},
 {pose:'liga',pele:4,top:'#FFC93C',baixo:'#C8301C',cabelo:'black',mao:'celular'}];
