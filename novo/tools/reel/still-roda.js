// node still-roda.js escala amostras nome...
const{chromium}=require('playwright'),S=require('./serv'),fs=require('fs');
const limpa=`o.PLS.forEach(p=>p.g.visible=false);o.SELO.visible=false;`;
const C=(x,h,D,tx,ly)=>`o.cam.position.set(${x},${h},${D});o.cam.lookAt(${tx},${ly},.3);o.foco.d=Math.hypot(${h}-1.2,${D}-.9);`;
const noite=`o.PERG.visible=false;o.B0.visible=false;`;
const bn=(w)=>`o.BAL.forEach((b,i)=>{if(i<3)b.g.visible=false});`;
const par=(x,e)=>`o.cn.children.find(c=>c.geometry&&c.geometry.parameters&&c.geometry.parameters.width===40).position.x=${x};${e?`o.cn.children.find(c=>c.geometry&&c.geometry.parameters&&c.geometry.parameters.width===40).scale.x=${e};`:''}`;
const largo=`o.A0.visible=false;o.B0.children.forEach(c=>{if(c.scale.x>3&&!c.userData.L){c.userData.L=1;c.scale.x*=2.7;c.position.x-=1.5}});`;
const espalha=`const Q=[[-1.35,3.35],[1.75,3.6],[2.0,2.1],[-1.75,2.2],[-.35,3.95],[.8,4.0],[2.15,2.9],[-1.6,.9],[1.75,1.0],[1.3,4.4],[-1.0,4.5],[-1.95,3.0]];o.BAL.forEach((b,i)=>{if(i>2){b.g.position.x=Q[i-3][0]-.2;b.g.position.y=Q[i-3][1]}});`;
const J={
 'noite-m':[900,1080,6.9,limpa+noite+bn()+par(9)+C(-.1,3.3,8.9,-.1,1.72)],
 'calma-m':[900,1080,12.05,limpa+noite+par(9)+C(-.1,3.3,8.9,-.1,1.72)],
 'noite-d':[1900,1080,6.9,limpa+noite+bn()+par(11,1.2)+espalha+C(-2.55,3.0,7.9,-2.6,1.95)],
 'calma-d':[1900,1080,12.05,limpa+noite+par(11,1.2)+C(-2.55,3.0,7.9,-2.6,1.95)],
 'anota':[900,900,15.7,limpa+C(10,3.4,6.6,10,1.72)],
 'repete':[900,900,18.9,limpa+C(10,3.4,6.6,10,1.72)],
 'cadeado':[900,900,25.9,limpa+C(10,3.4,6.6,10,1.72)],
 'manha-m':[900,980,30.2,limpa+C(10,3.5,8.0,10,1.75)],
 'manha-d':[1900,1080,30.2,limpa+largo+par(-4,1.3)+C(7.6,3.3,7.9,7.55,2.0)]};
(async()=>{const[,,e,n,...q]=process.argv;const port=await S.serve();for(const k of q){const[w,h,t,aj]=J[k],W=Math.round(w*e/2)*2,H=Math.round(h*e/2)*2;const b=await chromium.launch({args:['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:900,height:900}});p.on('pageerror',x=>console.log('erro',x.message.slice(0,300)));await p.goto(`http://localhost:${port}/still.html?w=${W}&h=${H}&n=${n}`);await p.waitForFunction(()=>window.pronto,{timeout:50000});const d=await p.evaluate(([t,aj])=>{window.AJ=new Function('o',aj);return foto(t,'anuncio',.96)},[t,aj]);fs.writeFileSync(`q/st-${k}.jpg`,Buffer.from(d.split(',')[1],'base64'));await b.close()}process.exit()})()
