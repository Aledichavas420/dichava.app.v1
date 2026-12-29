# capa do vídeo Viajar com óleo: usa a cena 0 da mala (rode depois do monta-mala.py). Saída: capa.js
s=open('mala.js',encoding='utf8').read()
def r(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a);s=s.replace(a,b)
r("function pose(t){","""
/* ── capa ── */
const CP=new T.Group();GP[0].add(CP);
const letr=(txt,w,h,tam,o={})=>{const px=330,dese=k=>{const[c,x]=tela(w*px,h*px);x.font=`800 ${tam}px Gab`;x.textAlign='center';x.lineJoin='round';const y=c.height*.5+tam*.35;x.lineWidth=tam*.2;x.strokeStyle=k?o.s:o.b;x.strokeText(txt,c.width/2,y);if(!k){x.fillStyle=o.c;x.fillText(txt,c.width/2,y)}return tex(papel(x,c.width,c.height,.12))},g=new T.Group(),a=dese(0),b=dese(1);for(let k=0;k<8;k++){const m=M(new T.PlaneGeometry(w,h),mat(k?b:a,{alphaTest:.5,...(k?{}:{emissive:new T.Color('#fff'),emissiveMap:a,emissiveIntensity:.2})}));m.position.z=-k*.022;if(k)m.receiveShadow=false;g.add(m)}return g};
{const a=letr('Mala pronta.',4.9,1.05,232,{c:'#2C391C',b:'#FFFBEF',s:'#B9AD8C'}),b=letr('E o óleo?',5.0,1.55,352,{c:'#FFF6DF',b:'#C03A24',s:'#7E2214'});a.scale.setScalar(.9);a.position.set(0,4.02,-1.15);a.rotation.z=.018;b.scale.setScalar(.98);b.position.set(0,2.98,-1.0);b.rotation.z=-.028;CP.add(a,b);
 const f=frasco(1.36);f.position.set(1.2,.0,.72);f.rotation.y=-.2;f.rotation.z=-.05;CP.add(f);
 const im=new Image();im.src=await b64('aca/logo.png');await im.decode();const[c,x]=tela(1500,330);x.fillStyle='#e1d3ac';x.fillRect(0,0,1500,330);x.fillStyle='#2C391C';x.font='800 128px Gab';x.textAlign='center';x.fillText('Dichavando',400,208);x.fillStyle='#C03A24';x.font='800 92px Gab';x.fillText('×',800,196);const lw=600,lh=lw*im.height/im.width;x.imageSmoothingQuality='high';x.drawImage(im,866,165-lh/2,lw,lh);const t=tex(papel(x,1500,330,.08)),k=M(new T.BoxGeometry(3.9,.858,.05),[...Array(4).fill(mat(BR)),mat(t,{emissive:new T.Color('#fff'),emissiveMap:t,emissiveIntensity:.04}),mat(BR)]);k.scale.setScalar(.8);k.position.set(0,.2,2.0);k.rotation.x=-.34;CP.add(k)}
function pose(t){""")
r(" /* 1 */\n"," if(CP){PR.visible=CAL.visible=false;PLS.forEach(p=>p.g.visible=false);M1.userData.it.f.visible=false;M1.position.set(-.3,.36,-.35);OB[0].position.y=.12}\n /* 1 */\n")
r("e[9]-=SOBE;","e[9]-=SOBE-.12;")
r("y=5.15+","y=(i?5.15:5.95)+")
open('capa.js','w',encoding='utf8').write(s)
