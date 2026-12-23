/* conversa com o Dichavaldo (função parca no Supabase), convite inicial e contagem de visitas */
(function(){
  var SUPA='https://gnpwaywyexcevtzbwiyq.supabase.co';
  var ANON='sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4';
  var FN=SUPA+'/functions/v1/parca';
  var NAV={ diario:['notebook','Abrir meu diário'],pausa:['plant','Ver minha pausa'],metas:['target','Minhas metas'],respiracao:['wind','Respiração guiada'],sons:['headphones','Sons pra dormir'],cartas:['envelope-simple','Cartas pra mim'],rede:['stethoscope','Falar com a rede'] };
  var MARK=/\[abrir:(diario|pausa|metas|respiracao|sons|cartas|rede)\]/g;
  var D=document, chat, box, send, msgs=[], started=false, busy=false, _tt;
  function q(id){return D.getElementById(id);}
  function esc(s){return String(s).replace(/[&<>]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;'}[c];});}
  function anonId(){ try{ var a=localStorage.getItem('dr_anon')||localStorage.getItem('dichava_anon'); if(!a){a=(window.crypto&&crypto.randomUUID&&crypto.randomUUID())||('x'+Date.now()+Math.random()); try{localStorage.setItem('dichava_anon',a);}catch(_){}} return a; }catch(e){ return 'x'+Date.now(); } }
  // contexto real, best-effort (lê a pausa pelos helpers do app, se existirem)
  function ctx(){ var c={}; try{
      var tb=(typeof getTb==='function')?getTb():((typeof ls==='function'&&typeof uid==='function')?ls('dr_tb_'+uid()):null);
      if(tb&&tb.inicio){ var ini=new Date(tb.inicio+'T12:00:00').getTime(); var dia=Math.round((Date.now()-ini)/864e5)+1; var tot=tb.trilha||tb.dias;
        if(dia>=1&&dia<=400){ c.pausaDia=dia; if(tot) c.pausaTotal=tot; } }
    }catch(e){}
    try{ var un=(typeof _unlocked==='function')?_unlocked():null; if(un&&un.has){ var gm={metas:'prog',cartas:'ref',respiracao:'jogos',sons:'jogos'}; var bl=[]; for(var gk in gm){ if(!un.has(gm[gk])) bl.push(gk); } if(bl.length) c.bloqueadas=bl; } }catch(e){}
    return c; }

  function autoGrow(){ box.style.height='auto'; box.style.height=Math.min(120,box.scrollHeight)+'px'; }
  function limpo(s){ return s.replace(MARK,'').replace(/\[abrir:[a-z]*$/,'').replace(/\s+$/,''); }
  function acoes(s){ var out=[],m; MARK.lastIndex=0; while((m=MARK.exec(s))){ if(out.indexOf(m[1])<0) out.push(m[1]); } return out; }
  function addRow(cls,txt){ var r=D.createElement('div'); r.className='pz-row '+cls; var b=D.createElement('div'); b.className='pz-bub'; b.textContent=txt; r.appendChild(b); chat.appendChild(r); chat.scrollTop=chat.scrollHeight; return r; }
  function addErr(t){ var d=D.createElement('div'); d.className='pz-err'; d.textContent=t; chat.appendChild(d); chat.scrollTop=chat.scrollHeight; }
  function addDisc(){ var d=D.createElement('div'); d.className='pz-disc'; d.innerHTML='<b>Como funciona</b><p>Sou um apoio automático da dichava, pra te acompanhar no dia a dia. Não sou uma pessoa nem um profissional de saúde, e <span class="pz-em">não substituo atendimento</span>. Se precisar de ajuda, procure um profissional. Em emergência: 188 (CVV) ou 192 (SAMU).</p>'; chat.appendChild(d); }
  var PZGMAP={metas:'prog',cartas:'ref',respiracao:'jogos',sons:'jogos'};
  function pzIsLocked(k){ try{ var fid=PZGMAP[k]; if(!fid)return false; if(typeof _unlocked!=='function')return false; return !_unlocked().has(fid); }catch(e){ return false; } }
  function pzComoLibera(k,label){ var g=null; try{ var fid=PZGMAP[k]; if(fid&&typeof FEATURES!=='undefined'){ var f=FEATURES.find(function(x){return x.id===fid;}); if(f&&f.gate)g=f.gate; } }catch(e){} var msg=(g&&(g.reg||g.dias))?('A "'+label+'" ainda nao ta liberada. Ela abre depois de uns '+(g.reg||0)+' registros e '+(g.dias||0)+' dias de uso. Continua registrando por aqui que logo ela aparece.'):('Essa ainda vai liberar conforme voce for usando o app uns dias. To aqui enquanto isso.'); addRow('pz-p',msg); }
  function addAcoes(row,keys){ if(!keys.length)return; var w=D.createElement('div'); w.className='pz-acts';
    keys.forEach(function(k){ var n=NAV[k]; if(!n)return; var b=D.createElement('button'); b.className='pz-actb';
      var lk=pzIsLocked(k); b.innerHTML='<span class="lin-ic">'+ic(lk?'lock-key':n[0])+'</span><b>'+esc(lk?('Como liberar: '+n[1]):n[1])+'</b>'+ic('caret-right-b');
      b.onclick=lk?function(){ pzComoLibera(k,n[1]); }:function(){ pzGo(k,n[1]); }; w.appendChild(b); });
    row.appendChild(w); chat.scrollTop=chat.scrollHeight; }
  function pzGo(key,label){
    pzClose();
    var ir={ diario:function(){goPg('p-ref');}, pausa:function(){premDo(abrirTbreak);}, metas:function(){goPg('p-prog');}, respiracao:function(){showV('vresp');},
      sons:function(){goPg('p-jogos');var s=q('zen-sons');if(s)s.scrollIntoView({block:'start'});}, cartas:function(){abrirCartas();}, rede:function(){abrirProfs();} };
    try{ var v=D.querySelector('.V.on'); if(v&&v.id!=='vapp') showV('vapp'); ir[key](); }catch(e){}
  }
  function greet(){ addDisc(); var c=ctx(); var g;
    if(c.pausaDia) g='Oi, tô por aqui. Vi que você tá no dia '+c.pausaDia+(c.pausaTotal?' de '+c.pausaTotal:'')+' da sua pausa. Como você tá hoje?';
    else g='Oi, eu sou o Dichavaldo. Tô aqui sem julgamento nenhum, pode falar o que tá rolando do seu jeito. Como você tá hoje?';
    addRow('pz-p',g); }

  function pzFitKb(){ var vv=window.visualViewport, s=q('pz-sheet'); if(!vv||!s||!s.classList.contains('pz-on'))return; s.style.height=vv.height+'px'; s.style.top=(vv.offsetTop||0)+'px'; if(chat)chat.scrollTop=chat.scrollHeight; }
  function pzResetKb(){ var s=q('pz-sheet'); if(s){s.style.height='';s.style.top='';} }
  function pzOpen(){ var s=q('pz-sheet'); s.classList.add('pz-on'); s.setAttribute('aria-hidden','false'); pzVisibility(); if(!started){started=true;greet();} setTimeout(function(){try{box.focus();}catch(_){} pzFitKb();},320); }
  function pzClose(){ var s=q('pz-sheet'); s.classList.remove('pz-on'); s.setAttribute('aria-hidden','true'); pzResetKb(); pzVisibility(); }
  // flutuante: mesmas telas do app atual, e nunca por cima de crise, login, tutorial ou respiração
  var PZHIDE={va:1,vo:1,vtutorial:1,vlock:1,vresp:1,vcrise:1,vonda:1,vgrd:1,vgame:1,vmemoria:1,vrank:1,vrede:1};
  // o x esconde só a bolinha; a conversa segue no morro da tela inicial e no topo de cada aba
  var OFF='dr_pz_off';
  function pzOff(){ try{ return localStorage.getItem(OFF)==='1'; }catch(e){ return !!window._pzOff; } }
  window.pzMostrar=function(on){ window._pzOff=!on; try{ on?localStorage.removeItem(OFF):localStorage.setItem(OFF,'1'); }catch(e){} var t=q('tog-pz'); if(t)t.checked=on; pzVisibility(); };
  function pzVisibility(){ var f=q('pz-fab'), ok=false, v=null; if(!f)return;
    try{ var sp=q('splash'); v=D.querySelector('.V.on'); ok=!!(v&&!PZHIDE[v.id]&&!(sp&&!sp.classList.contains('hide'))&&!q('pz-sheet').classList.contains('pz-on')&&!pzOff()); }catch(e){}
    f.classList.toggle('on',ok); f.classList.toggle('baixo',!!(v&&v.id!=='vapp')); var b=q('demo-banner-app'); f.classList.toggle('alto',!!(b&&b.offsetHeight&&v&&v.id==='vapp')); var x=q('pz-x'); if(x)x.className=f.className; }
  window.pzOpen=pzOpen;

  async function pzSend(){
    var txt=(box.value||'').trim(); if(!txt||busy) return;
    busy=true; box.value=''; autoGrow();
    addRow('pz-u',txt); msgs.push({role:'user',content:txt});
    var row=addRow('pz-p',''); var bub=row.querySelector('.pz-bub'); bub.classList.add('pz-cursor'); var acc='';
    try{
      var resp=await fetch(FN,{method:'POST',headers:{'content-type':'application/json','apikey':ANON,'authorization':'Bearer '+ANON},body:JSON.stringify({anon_id:anonId(),messages:msgs,contexto:ctx()})});
      if(!resp.ok){ var e={}; try{e=await resp.json();}catch(_){} row.remove(); addErr(e.error||('Erro '+resp.status)); busy=false; return; }
      var reader=resp.body.getReader(), dec=new TextDecoder(), buf='';
      while(true){ var r=await reader.read(); if(r.done)break; buf+=dec.decode(r.value,{stream:true}); var nl;
        while((nl=buf.indexOf('\n'))>=0){ var line=buf.slice(0,nl).trim(); buf=buf.slice(nl+1);
          if(!line.startsWith('data:'))continue; var pl=line.slice(5).trim(); if(!pl)continue;
          try{ var ev=JSON.parse(pl); if(ev.t){acc+=ev.t; bub.textContent=limpo(acc); chat.scrollTop=chat.scrollHeight;} if(ev.error){addErr(ev.error);} }catch(_){}
        } }
      bub.classList.remove('pz-cursor'); bub.textContent=limpo(acc);
      if(acc.trim()){ msgs.push({role:'assistant',content:acc}); addAcoes(row,acoes(acc)); }
      else { row.remove(); addErr('O Dichavaldo não respondeu. Tenta de novo?'); }
    }catch(err){ row.remove(); addErr('Sem conexão agora. Tenta de novo?'); }
    busy=false; try{box.focus();}catch(_){}
  }

  function init(){
    chat=q('pz-chat'); box=q('pz-box'); send=q('pz-send');
    if(!chat||!box||!send) return;
    var fab=q('pz-fab'); if(fab){ fab.innerHTML=brotoSVG(); fab.addEventListener('click',pzOpen); }
    var x=q('pz-x'); if(x) x.addEventListener('click',function(){ pzMostrar(false); toast('Botão escondido. Você traz de volta em Configurações.',4200); });
    var tg=q('tog-pz'); if(tg) tg.checked=!pzOff();
    pzVisibility(); setInterval(pzVisibility,600);
    q('pz-min').addEventListener('click',pzClose);
    send.addEventListener('click',pzSend);
    box.addEventListener('input',autoGrow);
    box.addEventListener('keydown',function(e){ if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();pzSend();} });
    if(window.visualViewport){ window.visualViewport.addEventListener('resize',pzFitKb); window.visualViewport.addEventListener('scroll',pzFitKb); }
  }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded',init); else init();
})();
(function(){
  var KEY='dr_parca_aviso1', D=document, done=false;
  function seen(){ try{return localStorage.getItem(KEY)==='1';}catch(e){return false;} }
  function mark(){ try{localStorage.setItem(KEY,'1');}catch(e){} }
  function naHome(){ try{var sp=D.getElementById('splash'); if(sp && !sp.classList.contains('hide')) return false; var v=D.querySelector('.V.on'); return !!(v && v.id==='vapp' && !D.querySelector('.ov.on,#fdesbloq.on,#celebra.on') && ls('dr_tut_'+uid()));}catch(e){return false;} }
  function abrir(){ if(done||seen()||!naHome())return; done=true; var o=D.getElementById('az-ov'); o.classList.add('on'); o.setAttribute('aria-hidden','false'); }
  function fechar(){ mark(); var o=D.getElementById('az-ov'); o.classList.remove('on'); o.setAttribute('aria-hidden','true'); }
  function init(){
    var go=D.getElementById('az-go'), no=D.getElementById('az-no'); if(!go) return;
    go.addEventListener('click',function(){ fechar(); abrirDichavaldo(); });
    no.addEventListener('click',fechar);
    var calmo=0; /* espera uns 6s sem nenhuma outra janela aberta */ var iv=setInterval(function(){ if(seen()||done){clearInterval(iv);return;} calmo=naHome()?calmo+1:0; if(calmo>=8){ abrir(); clearInterval(iv); } }, 800);
  }
  if(D.readyState==='loading') D.addEventListener('DOMContentLoaded',init); else init();
})();
try{(function(){if(!(window.supabase&&window.supabase.createClient))return;var k='dv_'+location.pathname;try{if(sessionStorage.getItem(k))return;sessionStorage.setItem(k,'1');}catch(_){}window.supabase.createClient('https://gnpwaywyexcevtzbwiyq.supabase.co','sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4',{auth:{persistSession:false}}).rpc('registrar_visita',{p_path:location.pathname}).then(function(){},function(){});})();}catch(e){}
(function(){try{
var SUP='https://gnpwaywyexcevtzbwiyq.supabase.co',KEY='sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4';
function uuid(){try{return crypto.randomUUID();}catch(e){return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g,function(c){var r=Math.random()*16|0,v=c==='x'?r:(r&3|8);return v.toString(16);});}}
var anon;try{anon=localStorage.getItem('dichava_anon');if(!anon){anon=uuid();localStorage.setItem('dichava_anon',anon);}}catch(e){anon=uuid();}
var sid=uuid(),seg=0,last=Date.now(),sent=-1;
function send(){sent=seg;try{fetch(SUP+'/rest/v1/rpc/uso_ping',{method:'POST',keepalive:true,headers:{'Content-Type':'application/json','apikey':KEY,'Authorization':'Bearer '+KEY},body:JSON.stringify({p_session:sid,p_anon:anon,p_path:(location.pathname||'/').slice(0,80),p_seg:Math.min(seg,21600)})}).catch(function(){});}catch(e){}}
function tick(flush){var now=Date.now();if(!document.hidden){seg+=Math.max(0,Math.round((now-last)/1000));}last=now;if(flush||seg!==sent)send();}
document.addEventListener('visibilitychange',function(){last=Date.now();if(document.hidden)tick(true);});
window.addEventListener('pagehide',function(){tick(true);});
send();
setInterval(function(){tick(false);},15000);
}catch(e){}})();
