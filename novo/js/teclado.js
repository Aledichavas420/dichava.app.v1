// Altura real da viewport (corrige barra de tarefas fora do lugar em iOS/Android)
(function(){
  // O shell NUNCA muda de altura (fica sempre cheio). O teclado só empurra os
  // modais pra cima via a variável --kb (altura do teclado). Assim não sobra
  // faixa branca nem a barra "sobe pro meio" ao recolher o teclado.
  function setKb(){
    var vv=window.visualViewport;
    var ae=document.activeElement;
    var typing=ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA');
    // usa o LAYOUT viewport (clientHeight não encolhe com o teclado, ao contrário do innerHeight no PWA iOS)
    var layoutH=document.documentElement.clientHeight||window.innerHeight;
    var kb=(typing&&vv)?Math.max(0,Math.round(layoutH-vv.height-vv.offsetTop)):0;
    // ignora oscilações mínimas (barra do Safari) — só conta como teclado se >120
    if(kb<120)kb=0;
    document.documentElement.style.setProperty('--kb',kb+'px');
  }
  window.__setH=setKb;
  setKb();
  window.addEventListener('resize',setKb);
  window.addEventListener('orientationchange',function(){setTimeout(setKb,250);});
  if(window.visualViewport){
    window.visualViewport.addEventListener('resize',setKb);
    window.visualViewport.addEventListener('scroll',setKb);
  }
  // iOS empurra a PÁGINA inteira pra cima ao focar um campo ("a tela sobe").
  // Como o shell é fixo e cheio, travamos o scroll da janela no topo.
  function pinShell(){ var sh=document.getElementById('shell'); if(sh&&sh.scrollTop!==0){ sh.scrollTop=0; } }
  function pin(){ if(window.pageYOffset!==0){ try{window.scrollTo(0,0);}catch(_){} } pinShell(); }
  window.addEventListener('scroll',pin,{passive:true});
  // o #shell nunca deve rolar (scrollIntoView de campos em modais pode empurrá-lo) — trava em 0
  document.addEventListener('DOMContentLoaded',function(){var sh=document.getElementById('shell');if(sh)sh.addEventListener('scroll',pinShell,{passive:true});});
  document.addEventListener('focusin',function(e){
    var t=e.target;
    if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')){
      var sh=document.getElementById('shell');if(sh)sh.classList.add('kbd');
      setKb();
      // deixa o campo focado visível rolando só o container interno (nunca a página)
      setTimeout(function(){ setKb(); pin(); try{t.scrollIntoView({block:'center'});}catch(_){} pin(); },300);
    }
  });
  document.addEventListener('focusout',function(){
    setTimeout(function(){
      var a=document.activeElement;
      if(a&&(a.tagName==='INPUT'||a.tagName==='TEXTAREA'))return;
      var sh=document.getElementById('shell');if(sh)sh.classList.remove('kbd');
      document.documentElement.style.setProperty('--kb','0px');
      try{window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;if(sh)sh.scrollTop=0;}catch(_){}
      // força o iOS a repintar a área que o teclado deixou (evita branco fantasma)
      if(sh){sh.style.transform='translateZ(0)';requestAnimationFrame(function(){sh.style.transform='';});}
    },150);
  });
})();
// Modais (bottom sheets) sobem acima do teclado no iOS via visualViewport (robusto)
(function(){
  var vv=window.visualViewport; if(!vv) return;
  function kbNow(){
    var ae=document.activeElement;
    if(!(ae&&(ae.tagName==='INPUT'||ae.tagName==='TEXTAREA'))) return 0;
    var layoutH=document.documentElement.clientHeight||window.innerHeight;
    var kb=Math.round(layoutH - vv.height - vv.offsetTop);
    return kb>110?kb:0;
  }
  function place(){
    var kb=kbNow();
    var mods=document.querySelectorAll('.ov.on');
    for(var i=0;i<mods.length;i++){
      var sh=mods[i].querySelector('.sheet'); if(!sh) continue;
      if(kb>0){
        sh.classList.add('kb-lift');
        sh.style.transform='translateY(-'+kb+'px)';
        sh.style.maxHeight=(vv.height-16)+'px';
      } else {
        sh.style.transform='';
        sh.style.maxHeight='';
      }
    }
  }
  window.__placeSheet=place;
  vv.addEventListener('resize',place);
  vv.addEventListener('scroll',place);
  document.addEventListener('focusin',function(e){var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA')){setTimeout(place,60);setTimeout(place,320);setTimeout(place,620);}});
  document.addEventListener('focusout',function(){setTimeout(place,80);});
})();
// abertura
(function(){
  var F=['Cuidar de si é um ato de coragem.','Um dia de cada vez.','Você não está só.','Cada pequeno passo conta.','Sem julgamento. Só cuidado.','Respira. A vontade é uma onda.','Seu ritmo é o ritmo certo.'];
  document.addEventListener('DOMContentLoaded',function(){
    var sp=document.getElementById('splash');if(!sp)return;
    try{document.getElementById('splash-bee').src=brotoDataURI();}catch(e){}
    document.getElementById('splash-phrase').textContent=F[Math.floor(Math.random()*F.length)];
    setTimeout(function(){sp.classList.add('hide');setTimeout(function(){sp.remove();},500);},1500);
  });
})();
