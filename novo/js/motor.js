/* dichava.app — motor: dados, conta, regras e conteúdo.
   Mesmo contrato de dados do app em produção (localStorage dr_* e Supabase). */
/* ══ DIAGNÓSTICO ══ */
window.onerror=function(msg,src,ln,col,err){
  try{
    // Ignora erros opacos de cross-origin ("Script error." linha 0) — vêm de scripts
    // externos (CDN) e não trazem informação útil nem indicam bug do app.
    if((!ln||ln===0)&&(!msg||/script error/i.test(msg))&&!err)return;
    var d=document.createElement('div');
    d.style.cssText='position:fixed;top:0;left:0;right:0;background:#B71C1C;color:#fff;font:12px/1.5 monospace;padding:10px 14px;z-index:99999;word-break:break-word';
    d.innerHTML='⚠️ <b>Erro no app:</b> '+msg+' (linha '+ln+')<br><small>Tire um print desta mensagem.</small>';
    d.onclick=function(){d.remove()};
    console.warn(d.textContent);
  }catch(e){}
  return false;
};
/* ══ CONSTANTES ══ */
const WPP='+5527998715972';
const OBJS=[
  {id:'acompanhar',icon:'📓',bg:'#E8F5E9',nome:'Acompanhar meu uso',desc:'Entender padrões sem pressão de mudar',cor:'#4CAF5A'},
  {id:'reduzir',icon:'📉',bg:'#FFF3E0',nome:'Reduzir gradualmente',desc:'Diminuir no meu ritmo',cor:'#EA580C'},
  {id:'parar',icon:'🌱',bg:'#F5F3FF',nome:'Quero parar ou já parei',desc:'Abstinência com acompanhamento',cor:'#6B45C4'},
  {id:'rd',icon:'🛡️',bg:'#E0F2F1',nome:'Redução de danos',desc:'Usar com mais segurança e consciência',cor:'#00897B'},
];
const PASSOS=[
  {tp:'intro',ti:'Oi! Eu sou o Dichavaldo 🌱',su:'Vou te ajudar a montar seu espaço — no seu ritmo, sem cobrança. Leva só um minutinho.',btn:'Bora começar'},
  {tp:'nome',ti:'Como posso te chamar?',su:'Pode ser seu nome ou um apelido. Fica só com você.'},
  {tp:'obj',ti:'O que te trouxe até aqui?',su:'Escolha o que mais combina. Dá pra mudar quando quiser.'},
  {tp:'sub',ti:'Com quais substâncias quer trabalhar?',su:'Pode marcar uma ou várias.'},
  {tp:'choice',key:'motivacao',multi:true,ti:'O que mais te move a estar aqui?',su:'Pode marcar mais de um.',opts:[['🫀','Minha saúde'],['🧘','Meu bem-estar'],['👥','Minhas relações'],['💰','Economizar'],['🕊️','Minha liberdade'],['🔍','Autoconhecimento']]},
  {tp:'choice',key:'tempo',multi:false,ti:'Há quanto tempo isso faz parte da sua vida?',su:'Sem julgamento — só pra entender seu contexto.',opts:[['🌱','Menos de 1 ano'],['📅','1 a 5 anos'],['🗓️','5 a 10 anos'],['⏳','Mais de 10 anos'],['🤐','Prefiro não dizer']]},
  {tp:'choice',key:'tentativas',multi:false,ti:'Já tentou mudar antes?',su:'Toda tentativa conta como aprendizado.',opts:[['✨','É a primeira vez'],['🔁','1 a 3 vezes'],['💪','Várias vezes']]},
  {tp:'choice',key:'desafio',multi:true,ti:'O que costuma ser mais difícil?',su:'Isso me ajuda a te apoiar melhor.',opts:[['🌊','Fissura forte'],['😤','Estresse'],['😔','Ansiedade ou tristeza'],['🎉','Situações sociais'],['↩️','Voltar a usar'],['🎯','Perder o foco'],['🌙','Sono'],['🥱','Tédio']]},
  {tp:'meta',ti:'Que metas fazem sentido agora?',su:'Marque as que te animam — ou nenhuma, sem problema.'},
  {tp:'fin',ti:'Quer cuidar também do bolso?',su:'Posso acompanhar seus gastos e economias — e te avisar quando passar da sua média. Dá pra mudar depois em Finanças.'},
  {tp:'conta',ti:'Pra guardar seu progresso 💚',su:'Crie sua conta — assim seus registros ficam salvos e sincronizados.',btn:'Criar conta e entrar'},
];
const OB_VALID=['Anotado! 📝','Entendi 💚','Boa escolha 👍','Tá no jeito ✨','Show, segue comigo 🌿'];
const SUBS=['🍺 Álcool','🌿 Cannabis','🚬 Tabaco','❄️ Cocaína','💊 MDMA','✨ LSD','🍄 Cogumelo','🌀 Ketamina','🔥 Crack','🌸 Opioide','💤 Benzodiaz.','🌿✨ Ayahuasca','☕ Cafeína','Outra'];
const MPAD={
  acompanhar:['Registrar ao menos 3x por semana','Escrever uma reflexão por semana','Identificar meu principal gatilho','Completar 14 dias de registro','Compartilhar progresso com terapeuta'],
  reduzir:['Reduzir 30% o uso esta semana','Ter ao menos 2 dias sem usar','Identificar os principais gatilhos','1 copo de água para cada dose de álcool','Criar atividade alternativa no horário de uso'],
  parar:['Completar 7 dias sem uso','Registrar cada vontade que aparecer','Escrever como me sinto todo dia','Ligar para alguém de confiança ao sentir fissura','Completar 30 dias de acompanhamento'],
  rd:['Registrar contexto e quantidade a cada uso','Anotar como me sinto antes e depois','Identificar situações de maior risco','Usar kit de reagente antes de substância desconhecida','Planejar set & setting antes de experiências psicodélicas'],
};
const PROMPTS={
  acompanhar:['O que aprendi sobre mim observando meu uso essa semana?','Quando costumo usar mais: manhã, tarde ou noite? Por quê?','Tem algum padrão que não havia percebido antes?','Como me sinto depois de registrar? Isso muda algo?','O que meu uso me diz sobre o que estou sentindo?','Se pudesse conversar com meu eu de 6 meses atrás, o que diria?','Existe situação que consistentemente precede meu uso?','Como minha semana foi em termos de autocuidado?','O que me dá prazer além do uso? Estou cuidando disso?','Qual emoção aparece mais nos meus registros?','Existe relação entre meu sono e meu uso?','Como me sinto fisicamente após usar? E no dia seguinte?','Quais pessoas estão presentes nos momentos de uso?','O que mudou no meu uso nos últimos 30 dias?','Que parte do meu uso me traz satisfação genuína?','Existe algo que evito sentir quando uso?','Como minha rotina influencia meu padrão de uso?','O que mais me surpreendeu ao observar meus dados?','Existe diferença no meu humor nos dias que uso e nos que não uso?','O que minha relação com essa substância diz sobre minhas necessidades?','Como me relaciono com a ideia de controle?','Que cuidados já tomo naturalmente sem perceber?','O que me faz sentir mais conectado(a) com a vida?','Como está minha vida social nos dias de uso?','Existe algo no ambiente que facilita ou dificulta o uso?','Como eu me descreveria a uma pessoa que não me conhece?','O que o meu corpo me diz sobre o meu uso?','Que crença tenho sobre meu uso que merece ser questionada?','O que eu gostaria de registrar daqui a um mês?','Como me sinto ao refletir sobre minha jornada até aqui?'],
  reduzir:['O que me ajudou a reduzir nos dias em que consegui?','Qual é o maior desafio quando quero diminuir?','Que outra coisa poderia fazer quando sinto vontade de usar?','Como me sinto quando consigo cumprir minha meta?','O que eu diria a um amigo tentando fazer o mesmo?','Qual foi meu momento de maior orgulho essa semana?','O que acontece fisicamente quando decido não usar?','Quem na minha vida me apoia nesse processo?','Como a redução está afetando minha energia e humor?','O que aprendi sobre minha força ao longo dessa jornada?','Qual estratégia funcionou melhor para mim?','Como o delay (esperar 10 min) funcionou?','Que atividade substituta descobri que gosto?','Como está minha relação com as pessoas ao redor?','O que quero que mude nos próximos 30 dias?','Que parte do processo foi mais difícil?','Como me sinto hoje comparado com quando comecei?','O que meu corpo está me dizendo sobre os ajustes?','Qual gatilho ainda me desafia mais?','O que já não me controla mais como antes?','Que pequena vitória aconteceu essa semana?','O que preciso ajustar na minha estratégia?','Como estou dormindo e me alimentando nesse processo?','Que recurso me fortalece mais?','O que faria diferente se começasse de novo?','Como a redução está afetando minha vida social?','Quais são meus maiores motivadores agora?','O que me faz querer continuar nesse caminho?','Como estou cuidando da minha saúde mental?','Que mensagem eu mandaria para mim mesmo(a) no início?'],
  parar:['O que me motiva a continuar nesse processo hoje?','Como estou cuidando de mim além de não usar?','Qual foi o momento mais difícil essa semana? Como passei?','O que aprendi sobre mim nesse processo?','Que pessoa quero ser daqui a 30 dias?','Como está minha rede de apoio?','Quais atividades estão preenchendo o espaço que o uso ocupava?','Como meu corpo está respondendo a essa mudança?','O que sinto quando a fissura aparece?','Como me relaciono com "um dia de cada vez"?','O que descobri sobre mim que não sabia antes?','Como está meu sono, apetite e energia?','Que conquista desta semana me orgulha mais?','Como estou lidando com situações que antes desencadeavam uso?','Qual é o maior presente que estou me dando?','Como as pessoas ao meu redor estão reagindo à mudança?','O que faço quando sinto que estou no limite?','Que emoção emergiu que antes eu abafava com o uso?','Como me sinto ao olhar para o caminho percorrido?','O que ainda me desafia nesse processo?','Como cuido da minha saúde mental ativamente?','O que significa sobriedade para mim hoje?','Que história estou contando sobre mim mesmo(a)?','Como está minha relação com prazer e diversão sem uso?','Que habilidade estou desenvolvendo?','Como me sinto em eventos sociais agora?','O que mais me ajuda nas horas difíceis?','Que imagem de mim mesmo(a) quero cultivar?','Como estou me relacionando com meu corpo?','Que mensagem de esperança eu deixaria para alguém começando?'],
  rd:['Houve algo diferente no meu uso esta semana?','Que cuidados tenho tomado que me deixam mais seguro(a)?','O que poderia fazer diferente da próxima vez?','Como eu estava emocionalmente antes de usar? E depois?','Existe algo no meu padrão que está me preocupando?','Que informação sobre segurança aprendi recentemente?','Como estou selecionando com quem uso?','O que faço para estar preparado(a) em emergências?','Como meu set e setting influenciaram minha última experiência?','Que cuidados tomo com a qualidade do que uso?','Como me sinto ao assumir controle sobre meu cuidado?','Que situação de risco desviei essa semana?','Como estou evitando combinações perigosas?','O que aprendi sobre meu corpo e suas reações?','Que recursos de RD estou usando?','Como está minha hidratação nos momentos de uso?','Existe alguém de confiança que sabe onde estou?','Como estou testando ou verificando as substâncias?','Que impacto esse cuidado está tendo na minha saúde?','O que mais me ajuda a me sentir seguro(a)?','Como minha relação com as substâncias mudou?','Que informações ainda sinto falta?','Como estou equilibrando prazer e cuidado?','Que conversa difícil sobre meu uso ainda preciso ter?','O que me diferencia de quando não tinha informação sobre RD?','Como cuido da minha saúde mental?','Que recurso comunitário de RD descobri?','Como a ideia de RD mudou minha perspectiva?','O que ainda quero aprender sobre o cuidado com meu uso?','Que mensagem eu deixaria para outro usuário iniciante?'],
};
const DICAS={
  acompanhar:[{i:'🧩',t:'Padrões revelam muito',x:'Registrar o contexto ajuda a entender o "por quê" antes de qualquer mudança.'},{i:'📊',t:'Seus dados são seus',x:'O histórico que você constrói é uma fonte de autoconhecimento única.'},{i:'🌙',t:'Uso noturno é o mais comum',x:'Muitas pessoas percebem que usam mais à noite — isso é informação valiosa.'},{i:'🎯',t:'Registrar sem julgar',x:'O objetivo do diário é observar, não condenar. Todo registro honesto é cuidado.'},{i:'🔍',t:'O contexto importa',x:'Anotar onde e com quem você estava ajuda a ver padrões que os dados sozinhos não mostram.'},{i:'💤',t:'Sono e uso se influenciam',x:'Privação de sono aumenta a probabilidade de uso compulsivo.'},{i:'📝',t:'Pequenos registros já valem',x:'Não precisa escrever um ensaio. "Usei 2 cervejas, estava ansioso" já é poderoso.'},{i:'🔄',t:'Ciclos se repetem',x:'Com tempo de registro, ciclos emocionais e de uso ficam visíveis.'},{i:'🧠',t:'Autoconhecimento reduz danos',x:'Saber mais sobre si mesmo é a base de qualquer mudança sustentável.'},{i:'🌱',t:'Observar já é mudar',x:'O simples ato de registrar e refletir frequentemente já muda o comportamento.'},{i:'📅',t:'Consistência > perfeição',x:'Registrar 4x por semana por 3 meses é mais útil do que todos os dias por 2 semanas.'},{i:'🫀',t:'Emoções são informação',x:'Raiva, tédio, euforia — toda emoção que precede o uso é um dado sobre o que você precisa.'},{i:'🤔',t:'Curiosidade, não culpa',x:'"Por que usei mais na quinta?" é muito mais útil do que "não devia ter usado".'},{i:'📱',t:'Registre logo após',x:'Quanto mais próximo do uso for o registro, mais preciso e útil ele é.'},{i:'🌿',t:'Não existe uso certo ou errado',x:'O app não julga. Todo registro honesto é válido.'},{i:'💬',t:'Compartilhe com seu terapeuta',x:'Seus registros podem iniciar conversas mais ricas nas sessões.'},{i:'🧘',t:'Reflexão é prática',x:'Reservar 5 minutos por dia para refletir é uma forma de meditação ativa.'},{i:'📈',t:'Cada semana é nova informação',x:'Cada semana completa de registros revela algo que a anterior não mostrou.'},{i:'🔔',t:'Use os lembretes',x:'Configure um horário fixo para registrar. A repetição cria o hábito.'},{i:'🌊',t:'Fluxos e refluxos são normais',x:'Períodos de uso mais intenso alternam com períodos mais tranquilos.'},{i:'🏡',t:'O lugar importa',x:'Ambientes diferentes ativam gatilhos diferentes. Anote onde você está.'},{i:'🎵',t:'Humor influencia o uso',x:'Como você está dormindo e se alimentando também aparece nos dados de uso.'},{i:'🔗',t:'Tudo está conectado',x:'Uso, sono, alimentação, humor — o registro revela essas conexões.'},{i:'📣',t:'Você é o especialista em você',x:'Ninguém conhece seus gatilhos melhor do que você. Esse registro é sua pesquisa.'},{i:'⚡',t:'Uso impulsivo vs planejado',x:'Observe a diferença entre usar porque "surgiu" e usar porque você decidiu.'},{i:'🧩',t:'Cada peça importa',x:'Mesmo que pareça aleatório, cada registro é uma peça de um quebra-cabeça.'},{i:'🌟',t:'Progresso não-linear',x:'Semanas com mais uso após semanas com menos são normais. Não é fracasso.'},{i:'💡',t:'Insight > resolução',x:'Entender por que você usa é mais transformador do que decidir parar.'},{i:'🤝',t:'Acompanhamento faz diferença',x:'Pessoas que registram com apoio profissional têm resultados mais duradouros.'},{i:'🎯',t:'Você já está fazendo a parte mais difícil',x:'Encarar seus padrões com honestidade é corajoso. A maioria evita.'}],
  reduzir:[{i:'🐢',t:'Devagar é mais duradouro',x:'Reduções graduais têm taxas de sucesso muito maiores que paradas abruptas.'},{i:'⏰',t:'Delay é uma ferramenta',x:'Quando a vontade aparecer, espere 10 minutos. Muitas vezes ela passa sozinha.'},{i:'💧',t:'Cuide do básico',x:'Sono, água e alimentação reduzem a vontade de usar.'},{i:'🎯',t:'Metas pequenas vencem',x:'Reduzir 1 unidade por dia é mais fácil de manter do que cortar metade.'},{i:'🔄',t:'Substitua, não apenas corte',x:'Encontrar algo que preencha a função do uso aumenta muito as chances de sucesso.'},{i:'📊',t:'Acompanhe seus números',x:'Ver a linha do seu uso declinando ao longo das semanas é um dos maiores motivadores.'},{i:'🧘',t:'Respiração funciona',x:'3 respirações profundas ativam o sistema nervoso parassimpático e reduzem a urgência.'},{i:'🌿',t:'Cada esforço conta',x:'Um dia mais leve conta. Um uso a menos conta. Não espere a perfeição.'},{i:'💪',t:'Músculo se fortalece com uso',x:'Cada vez que você resiste ou adia, você fortalece o "músculo" do controle.'},{i:'🤝',t:'Contar para alguém ajuda',x:'Dizer sua meta em voz alta para alguém de confiança aumenta a probabilidade de cumpri-la.'},{i:'🎵',t:'Rituais de substituição',x:'Um ritual agradável no horário de uso habitual facilita a transição.'},{i:'📝',t:'Registre os esforços também',x:'Registre as vezes que quis usar e não usou. Isso é conquista.'},{i:'🌙',t:'Noites são mais difíceis',x:'À noite a resistência está mais baixa. Planeje especialmente esse horário.'},{i:'🏃',t:'Movimento ajuda',x:'Exercício físico reduz craving por vias neurológicas diretas.'},{i:'🔋',t:'Recarregue antes do zero',x:'Cuidar de si antes de chegar ao limite torna mais fácil resistir.'},{i:'🌊',t:'Ondas passam',x:'O craving tem pico e declínio — geralmente em 15-20 minutos.'},{i:'🧩',t:'Identifique o pré-uso',x:'O que acontece 30 minutos antes de você usar? Esse é o momento de intervir.'},{i:'💬',t:'Fale sobre isso',x:'Pessoas que verbalizam sua redução com terapeuta têm resultados melhores.'},{i:'🎉',t:'Celebre sem condição',x:'Comemorar cada semana mais leve é parte do processo.'},{i:'🔮',t:'Visualize o futuro',x:'Como você quer se sentir em 3 meses? Essa imagem é uma âncora.'},{i:'📱',t:'Use o app no momento',x:'Quando sentir vontade, abra o app e registre. Cria distância entre impulso e ação.'},{i:'🌱',t:'Recaídas fazem parte',x:'Um uso após redução não apaga o progresso.'},{i:'🧠',t:'Reconheça os gatilhos automáticos',x:'Cheiro, lugar, horário — estímulos associados disparam vontade automaticamente.'},{i:'🤲',t:'Autocompaixão não é fraqueza',x:'Ser gentil consigo nos momentos difíceis é uma estratégia de resiliência.'},{i:'📏',t:'Meça o que importa',x:'Não apenas a quantidade — meça como você se sente, sua energia, seu sono.'},{i:'🌟',t:'Você está na minoria corajosa',x:'A maioria com padrão problemático nunca busca acompanhamento.'},{i:'⚡',t:'Energia libera quando o uso diminui',x:'Com tempo, muitas pessoas percebem mais energia e clareza mental.'},{i:'🔑',t:'Você tem o que precisa',x:'A capacidade de mudar já está em você.'},{i:'🌅',t:'Manhãs são oportunidades',x:'Como você começa o dia influencia toda a jornada.'},{i:'💚',t:'Cuidado é um ato de amor próprio',x:'Reduzir é um presente que você está se dando.'}],
  parar:[{i:'🧠',t:'Vontades são temporárias',x:'Uma fissura raramente dura mais que 20 minutos. Só atravessar.'},{i:'🌱',t:'Cada dia importa',x:'Um dia de sobriedade não é pequeno. É enorme.'},{i:'🤝',t:'Você não precisa fazer isso sozinho(a)',x:'A conexão humana é um dos maiores protetores contra recaída.'},{i:'💧',t:'Hidrate-se',x:'O corpo em abstinência precisa de mais água.'},{i:'🏃',t:'Mova-se quando sentir fissura',x:'10 minutos de caminhada liberam endorfinas e interrompem o craving.'},{i:'🕐',t:'Um dia de cada vez',x:'Você não precisa pensar em "nunca mais". Só no hoje.'},{i:'🧘',t:'Respire com intenção',x:'4-7-8: inspire por 4, segure por 7, expire por 8.'},{i:'📞',t:'Tenha um número na agenda',x:'Um amigo, familiar ou terapeuta para ligar nas horas difíceis.'},{i:'🌅',t:'Manhãs definem o tom',x:'Uma rotina matinal, por menor que seja, cria estrutura.'},{i:'🧩',t:'Reconheça seus gatilhos de alto risco',x:'Pessoas, lugares e emoções que precedem o uso — tenha um plano.'},{i:'💪',t:'Cada "não" fortalece',x:'Cada fissura atravessada reconstrói caminhos neurais.'},{i:'🎯',t:'Tenha um plano para recaída',x:'Se acontecer, o que você vai fazer? Ter esse plano antes reduz o dano.'},{i:'🌿',t:'Recaída não é fim',x:'É um evento, não uma identidade.'},{i:'🔋',t:'HALT: fome, raiva, solidão, cansaço',x:'Esses estados aumentam muito a vulnerabilidade. Cheque-se regularmente.'},{i:'🎵',t:'Música como âncora',x:'Uma playlist que você associa a sentimentos positivos pode ser uma ferramenta poderosa.'},{i:'🌙',t:'Durma o suficiente',x:'Privação de sono é um dos maiores fatores de risco para recaída.'},{i:'🤲',t:'Autocompaixão é eficaz',x:'Tratar a si com compaixão após escorregões reduz a chance de recaída.'},{i:'📖',t:'Diário livre também ajuda',x:'Escrever sem estrutura o que está sentindo é uma forma de processar.'},{i:'🌟',t:'Você já provou que consegue',x:'Cada dia de sobriedade é prova real de que você tem a capacidade.'},{i:'👥',t:'Grupos de apoio têm evidências',x:'AA, NA, SMART Recovery — participação regular reduz significativamente recaída.'},{i:'🎯',t:'Saúde física apoia a saúde mental',x:'Alimentação, movimento e sono são pilares da sustentabilidade.'},{i:'💡',t:'Sobriedade não é só abstinência',x:'É também construir uma vida que você queira viver.'},{i:'🔮',t:'Imagine-se em 1 ano',x:'Como você quer estar? Use essa imagem como bússola.'},{i:'🌊',t:'Surf nas ondas, não lute',x:'Observar a vontade sem agir é mais eficaz do que tentar "não pensar".'},{i:'🧘',t:'Mindfulness tem evidências fortes',x:'5 minutos por dia de atenção plena reduz recaída em estudos controlados.'},{i:'💬',t:'Terapia é aliada',x:'O processo vai muito além de não usar. A terapia ajuda a entender o que estava sendo evitado.'},{i:'🏡',t:'Ambiente importa',x:'Reorganizar espaços associados ao uso pode reduzir gatilhos.'},{i:'🌸',t:'Novas fontes de prazer',x:'O que te dava prazer antes? O que você sempre quis experimentar?'},{i:'🔑',t:'A chave está dentro',x:'Toda a capacidade de cuidado que você precisa já está em você.'},{i:'💚',t:'Você merece isso',x:'A vida que você está construindo — você merece. Completamente.'}],
  rd:[{i:'🧪',t:'Teste é cuidado',x:'Kits de reagente identificam substâncias adulteradas. Em SP e RJ há distribuição gratuita nos CRR.'},{i:'💧',t:'Hidratação salva',x:'1 copo de água para cada dose de álcool. Com MDMA, 500ml por hora — mas não exagere.'},{i:'👥',t:'Set & setting sempre',x:'O ambiente e o estado emocional influenciam muito a experiência.'},{i:'🤝',t:'Nunca use sozinho(a)',x:'Ter alguém de confiança presente ou informado salva vidas.'},{i:'📞',t:'Tenha os números na tela',x:'SAMU 192, CVV 188. Em eventos: procure a equipe médica antes de precisar.'},{i:'⏰',t:'Intervalos importam',x:'Para psicodélicos, pelo menos 2 semanas. Para MDMA, 3 meses.'},{i:'🔬',t:'Conheça o que você usa',x:'TripSit e Erowid têm informações científicas sobre interações e riscos.'},{i:'🌡️',t:'Temperatura é risco real',x:'Hipertermia é uma das principais causas de morte em raves. Faça pausas.'},{i:'🍽️',t:'Coma antes de usar álcool',x:'Estômago cheio reduz pico de alcoolemia.'},{i:'💊',t:'Jamais misture sem pesquisar',x:'Antes de misturar qualquer substância, consulte uma tabela de interações.'},{i:'🎯',t:'Dosagem é segurança',x:'Comece sempre com doses menores. Aumentar depois é possível; reverter não.'},{i:'🧘',t:'Estado emocional afeta tudo',x:'Usar em estado de estresse intensifica esse estado.'},{i:'🚗',t:'Nunca dirija sob efeito',x:'Nenhuma substância psicoativa é compatível com direção segura.'},{i:'🌿',t:'Cannabis e ansiedade',x:'Alto THC e baixo CBD pode intensificar ansiedade. Cultivares equilibradas são mais seguras.'},{i:'🛑',t:'Pare se algo parecer errado',x:'Confie no seu instinto. Se a experiência parecer estranha, interrompa e busque ajuda.'},{i:'📝',t:'Registre sempre',x:'Anotar o que usou e como foi é informação clínica valiosa.'},{i:'🏥',t:'Em emergências, seja honesto(a)',x:'Dizer ao médico o que você usou pode salvar sua vida.'},{i:'🌙',t:'Uso noturno aumenta riscos',x:'Cansaço reduz julgamento. Planeje mais cuidado nos usos noturnos.'},{i:'🔋',t:'Reponha eletrólitos',x:'Após uso prolongado com esforço físico, repor sódio e potássio é importante.'},{i:'🧑‍🤝‍🧑',t:'Conheça seus companheiros',x:'Usar com pessoas que sabem o que fazer em emergências reduz riscos.'},{i:'📱',t:'Salve o número de um redutor de danos',x:'Psiconauta Brasil e grupos locais oferecem apoio sem julgamento.'},{i:'🌿',t:'Princípio ativo ≠ produto final',x:'A substância raramente é pura. Adulterantes são a norma, não exceção.'},{i:'🫀',t:'Condições pré-existentes importam',x:'Histórico de hipertensão ou condição mental afeta o risco.'},{i:'🧴',t:'Cuidados pós-uso',x:'Repouso, hidratação e alimentação adequada no dia seguinte são parte do cuidado.'},{i:'🔍',t:'Saiba os sinais de overdose',x:'Perda de consciência, respiração irregular, lábios azulados: chame ajuda.'},{i:'🌐',t:'Informação de qualidade existe',x:'Drogas.info, TripSit e organizações de RD oferecem informação com rigor científico.'},{i:'🎓',t:'Conhecimento reduz danos',x:'Usuários informados têm significativamente menos incidentes sérios.'},{i:'💚',t:'Cuidado sem julgamento',x:'Redução de danos reconhece que o uso faz parte da vida humana.'},{i:'👤',t:'Você é seu próprio especialista',x:'Com informação e registro, você se torna a pessoa mais capacitada para cuidar de si.'},{i:'🌟',t:'Agência é proteção',x:'Tomar decisões informadas sobre o seu uso — isso é redução de danos.'}],
};
const ARTS=[
  {id:'fissura',ic:'🧠',bg:'#E8F5E9',tag:'Neurociência',ti:'O que é fissura e por que ela passa',tm:'3 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8F5E9"/><ellipse cx="100" cy="42" rx="36" ry="28" fill="#A5D6A7" opacity=".7"/><ellipse cx="83" cy="40" rx="20" ry="24" fill="none" stroke="#4CAF5A" stroke-width="2.5" stroke-dasharray="4 3"/><ellipse cx="117" cy="40" rx="20" ry="24" fill="none" stroke="#4CAF5A" stroke-width="2.5" stroke-dasharray="4 3"/><line x1="100" y1="18" x2="100" y2="64" stroke="#4CAF5A" stroke-width="2"/><path d="M52 55 Q62 45 72 55 Q82 65 92 55 Q102 45 112 55 Q122 65 132 55 Q142 45 152 55" fill="none" stroke="#2E7D32" stroke-width="1.8" opacity=".5"/><circle cx="70" cy="28" r="3" fill="#FFD600" opacity=".8"/><circle cx="130" cy="26" r="2.5" fill="#FFD600" opacity=".7"/><circle cx="100" cy="18" r="2" fill="#FFD600" opacity=".6"/></svg>`,corpo:`<h3>O que acontece no seu cérebro</h3><p>A fissura (craving) é uma resposta neurológica — não uma fraqueza de caráter. Quando você usa uma substância repetidamente, o cérebro aprende a antecipar o prazer e gera desejo intenso em resposta a gatilhos: um lugar, um horário, uma pessoa, uma emoção.</p><h3>A boa notícia: ela passa</h3><p>Estudos mostram que a maioria das fissuras atinge seu pico em 5 a 10 minutos e diminui em 20 minutos. Você não precisa agir nela — só atravessar.</p><h3>O que funciona</h3><p>Surfar a onda: observar a vontade sem agir. Respiração diafragmática. Mudança de ambiente. Contato com alguém de confiança. Exercício físico breve. Registrar o que você está sentindo — isso cria distância entre o impulso e a ação.</p><h3>Registrar ajuda</h3><p>Cada fissura que você registra sem agir é um dado poderoso. Com o tempo, você começa a ver os padrões — e os padrões são a chave para entender o que realmente está precisando.</p>`},
  {id:'sono',ic:'🌙',bg:'#E3F2FD',tag:'Saúde',ti:'Como o álcool afeta o seu sono',tm:'4 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E3F2FD"/><path d="M60 55 Q80 20 100 40 Q120 60 140 30" fill="none" stroke="#90CAF9" stroke-width="3" stroke-linecap="round"/><path d="M60 62 Q80 35 100 50 Q120 65 140 42" fill="none" stroke="#42A5F5" stroke-width="2" stroke-linecap="round" opacity=".7"/><circle cx="155" cy="20" r="14" fill="#FFF9C4" opacity=".9"/><path d="M141 16 Q148 8 162 16" fill="#FFECB3" opacity=".8"/><text x="32" y="26" font-size="14" fill="#1565C0" opacity=".7" font-family="sans-serif">Z</text><text x="22" y="44" font-size="11" fill="#1565C0" opacity=".5" font-family="sans-serif">z</text><text x="14" y="58" font-size="9" fill="#1565C0" opacity=".4" font-family="sans-serif">z</text></svg>`,corpo:`<h3>O paradoxo do álcool e o sono</h3><p>O álcool é um depressor do sistema nervoso central e pode facilitar o adormecer — mas piora profundamente a qualidade do sono. Isso cria um ciclo perigoso: você usa para dormir, dorme mal, acorda cansado(a), e a vontade de usar aumenta no dia seguinte.</p><h3>O que acontece na prática</h3><p>O álcool suprime o sono REM (a fase do sonho e da consolidação emocional). Você acorda mais vezes durante a madrugada, mesmo sem perceber. A respiração fica irregular. Você acorda com a sensação de não ter descansado.</p><h3>O ciclo vicioso</h3><p>Privação de sono aumenta impulsividade e reduz a capacidade de resistir ao craving. É um fator de risco real para o aumento do uso. Quebrar esse ciclo — mesmo com pequenas melhorias no sono — pode ter impacto direto na sua relação com o álcool.</p><h3>O que ajuda</h3><p>Evitar álcool nas 3-4 horas antes de dormir. Rotina de sono consistente. Temperatura do quarto ligeiramente fria. Exposição à luz natural pela manhã. Técnicas de relaxamento antes de deitar.</p>`},
  {id:'settsetting',ic:'🧘',bg:'#F3E5F5',tag:'Psicodélicos',ti:'Set & setting: a base da experiência segura',tm:'5 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#F3E5F5"/><circle cx="100" cy="40" r="30" fill="none" stroke="#CE93D8" stroke-width="2"/><circle cx="100" cy="40" r="20" fill="none" stroke="#BA68C8" stroke-width="1.5"/><circle cx="100" cy="40" r="10" fill="#AB47BC" opacity=".5"/><path d="M70 40 H130 M100 10 V70" stroke="#9C27B0" stroke-width="1.2" opacity=".3"/><circle cx="60" cy="25" r="5" fill="#FF8A65" opacity=".7"/><circle cx="145" cy="55" r="4" fill="#4DB6AC" opacity=".7"/><circle cx="55" cy="58" r="3" fill="#FFD54F" opacity=".7"/></svg>`,corpo:`<h3>O que são set e setting</h3><p>Set (mindset) é o estado mental, emocional e psicológico com que você entra numa experiência. Setting é o ambiente físico e social ao redor. Décadas de pesquisa confirmaram: esses dois fatores são os principais determinantes de se uma experiência psicodélica será positiva ou difícil.</p><h3>Set: o que preparar internamente</h3><p>Defina uma intenção: por que você está fazendo isso? Evite experiências em momentos de crise emocional intensa, luto recente ou instabilidade mental não trabalhada.</p><h3>Setting: o que preparar externamente</h3><p>Ambiente seguro, limpo e confortável. Pessoas de confiança — de preferência alguém sóbrio (tripper sitter). Música cuidadosamente escolhida. Sem compromissos nas próximas 24h. Kit de segurança: água, frutas, cobertor, recipiente caso precise vomitar.</p><h3>Integração: o que vem depois</h3><p>A integração é o processo de dar sentido ao que aconteceu. Escrever, conversar com alguém de confiança ou com um profissional de saúde mental é parte fundamental de uma experiência saudável com psicodélicos.</p>`},
  {id:'rdconceito',ic:'🛡️',bg:'#E0F2F1',tag:'Redução de Danos',ti:'O que é redução de danos, de verdade',tm:'3 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E0F2F1"/><path d="M100 15 L115 38 L140 40 L121 57 L126 82 L100 68 L74 82 L79 57 L60 40 L85 38 Z" fill="#4DB6AC" opacity=".4" transform="scale(.85) translate(17 5)"/><circle cx="100" cy="40" r="22" fill="none" stroke="#00897B" stroke-width="2.5"/><path d="M88 40 L96 48 L114 32" stroke="#00897B" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg>`,corpo:`<h3>Não é sobre aprovar o uso</h3><p>Redução de danos (RD) é uma política de saúde pública e uma prática clínica baseada em evidências que parte de uma premissa simples: o uso de substâncias existe, existiu e vai continuar existindo. A pergunta relevante não é "como eliminar o uso?" mas "como reduzir o sofrimento causado por ele?"</p><h3>O que RD é na prática</h3><p>Distribuição de kits de reagente para testar substâncias. Troca de seringas. Espaços de consumo supervisionado. Informação sobre interações perigosas. Acompanhamento clínico sem exigência de abstinência. Este app.</p><h3>Por que funciona</h3><p>Porque parte do encontro com a pessoa onde ela está, sem julgamento. Porque reconhece que autonomia e dignidade são parte de qualquer processo de cuidado real. Porque o vínculo terapêutico sem julgamento frequentemente transforma.</p>`},
  {id:'gatilhos',ic:'⚡',bg:'#FFF9C4',tag:'Psicologia',ti:'Entendendo seus gatilhos de uso',tm:'4 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FFF9C4"/><path d="M100 10 L107 35 L132 35 L112 50 L120 75 L100 60 L80 75 L88 50 L68 35 L93 35 Z" fill="#FFD600" opacity=".6"/><circle cx="100" cy="40" r="8" fill="#F57F17"/><circle cx="60" cy="20" r="4" fill="#FFB300" opacity=".5"/><circle cx="148" cy="62" r="3" fill="#FFB300" opacity=".4"/><path d="M68 55 Q80 45 92 52" stroke="#F9A825" stroke-width="1.5" fill="none" stroke-linecap="round"/><path d="M110 30 Q125 22 138 32" stroke="#F9A825" stroke-width="1.5" fill="none" stroke-linecap="round"/></svg>`,corpo:`<h3>O que são gatilhos</h3><p>Gatilhos são estímulos — internos ou externos — que ativam o desejo de usar. Podem ser pessoas, lugares, horários, emoções, cheiros, sons ou situações específicas. Com o uso repetido, o cérebro cria associações automáticas: certo ambiente → ativa circuito de recompensa → vontade de usar.</p><h3>Tipos de gatilhos</h3><p><strong>Emocionais:</strong> estresse, ansiedade, solidão, tédio, raiva, euforia, celebração.<br><strong>Sociais:</strong> determinadas pessoas, grupos, situações sociais.<br><strong>Contextuais:</strong> lugares específicos, horários, rotinas.<br><strong>Sensoriais:</strong> ver, cheirar ou ouvir algo associado ao uso.</p><h3>Como o registro ajuda</h3><p>Identificar padrões de gatilhos ao longo do tempo é uma das ferramentas mais poderosas da redução de danos. Quando você sabe o que dispara o desejo, pode planejar: ter um plano para esse momento, criar alternativas, ou simplesmente estar mais consciente e menos reativo.</p>`},
  {id:'recaida',bg:'#FCE4EC',tag:'Autocompaixão',ti:'Recaída não é fracasso: o que a ciência diz',tm:'4 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="80" fill="#FCE4EC"/>
  <!-- espiral ascendente (recomeço) -->
  <path d="M100 65 Q130 60 135 45 Q140 30 120 22 Q100 14 80 22 Q60 30 65 45 Q70 58 90 63" fill="none" stroke="#EC407A" stroke-width="2.5" stroke-linecap="round" opacity=".5"/>
  <!-- seta para cima -->
  <path d="M90 63 L95 52 L100 65 Z" fill="#EC407A" opacity=".6"/>
  <!-- coração renovado -->
  <path d="M97 32 Q97 26 100 26 Q106 26 106 32 Q106 39 100 43 Q94 39 94 32Z" fill="#E91E63" opacity=".35"/>
  <!-- folha de esperança -->
  <path d="M55 55 Q60 42 72 45 Q60 48 55 55Z" fill="#66BB6A" opacity=".6"/>
  <line x1="55" y1="55" x2="63" y2="47" stroke="#4CAF5A" stroke-width="1.2" opacity=".5"/>
  <path d="M135 58 Q148 45 155 50 Q148 53 135 58Z" fill="#66BB6A" opacity=".5"/>
  <!-- estrelas de esperança -->
  <circle cx="30" cy="20" r="2" fill="#F48FB1" opacity=".6"/>
  <circle cx="170" cy="15" r="2.5" fill="#F48FB1" opacity=".5"/>
  <circle cx="25" cy="45" r="1.5" fill="#F48FB1" opacity=".4"/>
  <circle cx="178" cy="48" r="1.5" fill="#F48FB1" opacity=".4"/>
</svg>`,corpo:`<h3>O mito do fracasso</h3><p>A ideia de que uma recaída apaga todo o progresso é um dos maiores obstáculos ao cuidado. Ela não é verdadeira. Do ponto de vista neurológico, cada período sem usar ou reduzindo o uso constrói novas conexões cerebrais — e elas não desaparecem com um episódio de uso. O progresso é cumulativo, mesmo quando não parece.</p><h3>O que os dados mostram</h3><p>A dependência química é classificada pela OMS como uma condição crônica, assim como diabetes e hipertensão. Para essas condições, recaída não é falha — é parte esperada do curso da doença. Taxas de recaída em dependência química variam entre 40% e 60%, similares às de outras condições crônicas como hipertensão (40-60%) e asma (50-70%). O padrão é: tentativa, recaída, ajuste, nova tentativa. Não: tentativa perfeita ou fracasso total.</p><h3>O que fazer quando acontece</h3><p>Não catastrofizar: um episódio não é uma queda livre. Observar sem punir: o que levou a esse momento? Que gatilho, que estado emocional, que contexto? Retomar o acompanhamento o quanto antes — a janela de engajamento após uma recaída é importante. Conversar com alguém de confiança ou profissional. Ajustar o plano com base no que você aprendeu.</p><h3>Autocompaixão como estratégia clínica</h3><p>Pesquisas de Kristin Neff e outros mostram que autocompaixão — tratar a si mesmo com a mesma gentileza que você trataria um amigo — está associada a menor duração das recaídas e maior capacidade de retomar o cuidado. Culpa excessiva, paradoxalmente, aumenta o risco de continuar usando.</p>`},
  {id:'dependencia',bg:'#FFF3E0',tag:'Saúde Mental',ti:'Dependência química: o que é, o que não é',tm:'5 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="80" fill="#FFF3E0"/>
  <!-- corrente e chave (libertação) -->
  <!-- elos da corrente -->
  <ellipse cx="65" cy="42" rx="10" ry="6" fill="none" stroke="#FF8F00" stroke-width="2.5" opacity=".5" transform="rotate(-30 65 42)"/>
  <ellipse cx="80" cy="38" rx="10" ry="6" fill="none" stroke="#FF8F00" stroke-width="2.5" opacity=".5" transform="rotate(-30 80 38)"/>
  <ellipse cx="95" cy="42" rx="10" ry="6" fill="none" stroke="#FF8F00" stroke-width="2.5" opacity=".5" transform="rotate(-30 95 42)"/>
  <!-- elo partido -->
  <path d="M104 40 Q112 34 116 42" fill="none" stroke="#FF8F00" stroke-width="2.5" opacity=".5" stroke-dasharray="3 2"/>
  <!-- chave dourada -->
  <circle cx="140" cy="36" r="9" fill="none" stroke="#FFD600" stroke-width="2.8" opacity=".8"/>
  <circle cx="140" cy="36" r="4" fill="#FFD600" opacity=".4"/>
  <rect x="148" y="33" width="18" height="4" rx="2" fill="#FFD600" opacity=".8"/>
  <rect x="158" y="37" width="5" height="4" rx="1.5" fill="#FFD600" opacity=".7"/>
  <rect x="164" y="37" width="4" height="4" rx="1.5" fill="#FFD600" opacity=".7"/>
  <!-- caminho de liberação -->
  <path d="M115 42 Q128 52 140 45" fill="none" stroke="#FFB300" stroke-width="1.5" opacity=".4" stroke-dasharray="3 2"/>
  <!-- base -->
  <path d="M20 68 Q100 58 180 68" fill="#FF8F00" opacity=".1"/>
</svg>`,corpo:`<h3>Além do estereótipo</h3><p>Dependência química raramente se parece com o estereótipo popular. A maioria das pessoas com uso problemático de substâncias trabalha, cuida da família, mantém relações sociais. A dependência existe num espectro — de uso ocasional com baixo risco a uso compulsivo com prejuízo significativo — e a maioria das pessoas está em algum ponto intermediário.</p><h3>O que caracteriza dependência</h3><p>Perda de controle sobre quantidade ou frequência. Uso contínuo apesar de consequências claras (saúde, trabalho, relações). Tolerância crescente: precisa de mais para o mesmo efeito. Síndrome de abstinência ao tentar parar. Tempo excessivo obtendo, usando ou se recuperando. Abandono de atividades importantes por causa do uso. Craving intenso e frequente.</p><h3>Fatores de risco</h3><p>Genética (responsável por cerca de 50% da vulnerabilidade). Trauma, especialmente na infância. Transtornos de saúde mental não tratados. Ambiente social com uso normalizado. Início precoce do uso. Falta de vínculos sociais de qualidade. Nenhum desses fatores é determinístico — são probabilidades, não destinos.</p><h3>Tratamentos com evidência</h3><p><strong>Entrevista Motivacional:</strong> abordagem empática que explora motivações internas para mudança. <strong>Terapia Cognitivo-Comportamental:</strong> identifica e muda padrões de pensamento que mantêm o uso. <strong>Farmacoterapia:</strong> para álcool (naltrexona, dissulfiram), opioides (metadona, buprenorfina), nicotina (vareniclina). <strong>Grupos de apoio:</strong> AA, NA, SMART Recovery — evidências sólidas para manutenção. <strong>Redução de danos:</strong> eficaz quando abstinência não é o objetivo imediato ou possível.</p>`},
  {id:'cannabis',bg:'#F1F8E9',tag:'Cannabis',ti:'Cannabis: efeitos, riscos e uso mais seguro',tm:'5 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="80" fill="#F1F8E9"/>
  <!-- folha de cannabis estilizada -->
  <path d="M100 60 L100 30" stroke="#558B2F" stroke-width="2" opacity=".4"/>
  <!-- folhas em leque -->
  <path d="M100 45 Q80 25 65 20 Q80 35 100 45Z" fill="#8BC34A" opacity=".55"/>
  <path d="M100 45 Q120 25 135 20 Q120 35 100 45Z" fill="#8BC34A" opacity=".55"/>
  <path d="M100 40 Q72 30 58 35 Q75 38 100 40Z" fill="#7CB342" opacity=".5"/>
  <path d="M100 40 Q128 30 142 35 Q125 38 100 40Z" fill="#7CB342" opacity=".5"/>
  <path d="M100 36 Q78 20 75 8 Q88 22 100 36Z" fill="#9CCC65" opacity=".5"/>
  <path d="M100 36 Q122 20 125 8 Q112 22 100 36Z" fill="#9CCC65" opacity=".5"/>
  <path d="M100 32 Q100 12 100 8" stroke="#558B2F" stroke-width="1.5" opacity=".5"/>
  <!-- caule -->
  <rect x="97" y="55" width="6" height="18" rx="3" fill="#6D4C41" opacity=".4"/>
  <!-- névoa de fumaça leve -->
  <ellipse cx="155" cy="25" rx="22" ry="14" fill="#fff" opacity=".3"/>
  <ellipse cx="168" cy="18" rx="14" ry="9" fill="#fff" opacity=".25"/>
  <!-- pontinhos de glândulas -->
  <circle cx="88" cy="30" r="1.5" fill="#F9A825" opacity=".5"/>
  <circle cx="100" cy="25" r="1.5" fill="#F9A825" opacity=".5"/>
  <circle cx="112" cy="30" r="1.5" fill="#F9A825" opacity=".5"/>
</svg>`,corpo:`<h3>O que é cannabis, de verdade</h3><p>Cannabis é uma planta com mais de 100 canabinoides identificados. Os principais são THC (tetrahidrocanabinol), responsável pelos efeitos psicoativos, e CBD (canabidiol), que tem efeitos ansiolíticos e pode moderar os efeitos do THC. A proporção entre eles varia muito entre variedades — e isso muda bastante o perfil de risco.</p><h3>Efeitos comuns</h3><p>Euforia, relaxamento, aumento da percepção sensorial, alteração da percepção do tempo, aumento do apetite. Com doses mais altas ou THC muito elevado: ansiedade, paranoia, taquicardia, desorientação temporal. Efeitos variam muito entre pessoas e contextos — o mesmo produto pode ser relaxante uma vez e ansiolítico outra.</p><h3>Riscos reais (sem exagero)</h3><p><strong>Saúde mental:</strong> uso frequente, especialmente com THC alto, aumenta risco de episódios de ansiedade e psicose em pessoas predispostas. Se você tem histórico familiar de psicose ou esquizofrenia, cautela adicional é warranted. <strong>Memória:</strong> uso intenso e precoce (adolescência) está associado a prejuízos de memória de curto prazo. <strong>Pulmões:</strong> fumar qualquer coisa irrita as vias aéreas — vaporização é menos agressiva. <strong>Dependência:</strong> cerca de 9% dos usuários desenvolvem algum grau de dependência; o risco sobe para 17% quando o início é na adolescência.</p><h3>Uso mais seguro</h3><p>Prefira variedades com menor relação THC/CBD. Vaporizadores são menos agressivos ao pulmão do que fumar. Comestíveis têm início tardio (30-90min) — espere o efeito completo antes de repetir. Evite usar em momentos de estresse intenso ou instabilidade emocional. Não misture com álcool sem conhecer bem sua resposta à combinação. Intervalos entre usos permitem resetar a tolerância.</p>`},
  {id:'alcool',bg:'#FFF8E1',tag:'Álcool',ti:'Álcool: o mais normalizado dos riscos',tm:'5 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="80" fill="#FFF8E1"/>
  <!-- copo -->
  <path d="M80 18 L88 58 Q88 64 100 64 Q112 64 112 58 L120 18 Z" fill="#FFA726" opacity=".3"/>
  <path d="M80 18 L87 52 Q88 58 100 58 Q112 58 113 52 L120 18 Z" fill="#FFB74D" opacity=".2"/>
  <!-- líquido no copo -->
  <path d="M84 30 L115 30 L112 58 Q112 64 100 64 Q88 64 88 58 Z" fill="#FFD54F" opacity=".45"/>
  <!-- bolhas no copo -->
  <circle cx="93" cy="48" r="2" fill="#fff" opacity=".5"/>
  <circle cx="100" cy="42" r="1.5" fill="#fff" opacity=".4"/>
  <circle cx="107" cy="50" r="2" fill="#fff" opacity=".5"/>
  <!-- grãos de cevada -->
  <ellipse cx="38" cy="38" rx="8" ry="16" fill="#A5D6A7" opacity=".5" transform="rotate(-20 38 38)"/>
  <ellipse cx="52" cy="32" rx="7" ry="14" fill="#81C784" opacity=".4" transform="rotate(-10 52 32)"/>
  <!-- ondas de efeito -->
  <path d="M130 35 Q145 28 155 35 Q165 42 175 35" fill="none" stroke="#FFA000" stroke-width="1.8" opacity=".35" stroke-linecap="round"/>
  <path d="M133 44 Q148 37 158 44 Q168 51 178 44" fill="none" stroke="#FFA000" stroke-width="1.4" opacity=".25" stroke-linecap="round"/>
  <!-- sinal de atenção -->
  <path d="M23 55 L30 42 L37 55 Z" fill="#F44336" opacity=".35"/>
  <text x="29" y="53" font-size="9" fill="#fff" opacity=".9" font-weight="700" font-family="sans-serif">!</text>
</svg>`,corpo:`<h3>A droga mais aceita e subestimada</h3><p>O álcool causa mais mortes e incapacidade no Brasil do que todas as outras drogas combinadas — incluindo crack e cocaína. Essa estatística existe em paralelo com sua aceitação social quase universal. A normalização cultural não reduz o dano; apenas torna mais difícil reconhecê-lo e pedir ajuda.</p><h3>O que acontece no corpo</h3><p>Álcool é um depressor do sistema nervoso central. Em doses baixas, inibe os sistemas inibitórios primeiro — daí a sensação inicial de desinibição e euforia. Com doses maiores, deprime coordenação motora, julgamento, reflexos e, em doses altas, centros de controle respiratório. A margem entre dose euforizante e dose perigosa é menor do que muita gente imagina.</p><h3>Síndrome de abstinência: o risco silencioso</h3><p>Ao contrário de muitas outras substâncias, a abstinência de álcool em pessoas com dependência severa pode ser fatal. Sintomas incluem tremores, sudorese, confusão, convulsões e, no caso mais grave, delirium tremens. Se você usa álcool diariamente em grandes quantidades e quer parar, converse com um profissional antes — a retirada deve ser acompanhada.</p><h3>Referências de uso de baixo risco</h3><p>A OMS e o Ministério da Saúde brasileiro utilizam como referência: no máximo 1 dose/dia para mulheres, 2 doses/dia para homens, com ao menos 2 dias sem uso por semana, e nunca mais de 4 doses num único episódio. Uma dose = 1 lata de cerveja 350ml / 1 taça de vinho 150ml / 1 dose de destilado 40ml. São referências, não metas — qualquer redução tem valor.</p><h3>Redução prática</h3><p>Hidratação: 1 copo d'água entre cada bebida alcoólica. Comer antes e durante. Estabelecer um limite antes de começar. Identificar os contextos de maior risco (festas, estresse, solidão). Criar rituais alternativos para os horários de maior uso. Registrar — a consciência do padrão já muda o padrão.</p>`},
  {id:'ansiedade',bg:'#EDE7F6',tag:'Saúde Mental',ti:'Ansiedade e uso de substâncias: o nó',tm:'4 min',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg">
  <rect width="200" height="80" fill="#EDE7F6"/>
  <!-- ondas de ansiedade (espiral) -->
  <path d="M100 40 Q110 30 120 40 Q130 50 120 60 Q110 70 100 60 Q90 50 100 40Z" fill="none" stroke="#9575CD" stroke-width="2" opacity=".4"/>
  <path d="M100 40 Q115 22 130 40 Q145 58 130 70 Q115 82 100 70 Q85 58 100 40Z" fill="none" stroke="#7E57C2" stroke-width="1.5" opacity=".3"/>
  <path d="M100 40 Q120 14 140 40 Q160 66 140 80 Q120 94 100 80 Q80 66 100 40Z" fill="none" stroke="#673AB7" stroke-width="1" opacity=".18"/>
  <!-- figura respirando (centro) -->
  <circle cx="100" cy="40" r="10" fill="#B39DDB" opacity=".6"/>
  <path d="M96 40 Q100 36 104 40 Q100 44 96 40Z" fill="#fff" opacity=".7"/>
  <!-- pulmões -->
  <ellipse cx="82" cy="52" rx="9" ry="14" fill="#CE93D8" opacity=".3" transform="rotate(10 82 52)"/>
  <ellipse cx="118" cy="52" rx="9" ry="14" fill="#CE93D8" opacity=".3" transform="rotate(-10 118 52)"/>
  <!-- pontos de tensão -->
  <circle cx="35" cy="22" r="3" fill="#7C4DFF" opacity=".3"/>
  <circle cx="165" cy="18" r="2.5" fill="#7C4DFF" opacity=".25"/>
  <circle cx="25" cy="55" r="2" fill="#7C4DFF" opacity=".2"/>
  <circle cx="175" cy="60" r="2" fill="#7C4DFF" opacity=".2"/>
</svg>`,corpo:`<h3>Causa ou consequência?</h3><p>Ansiedade e uso de substâncias estão profundamente entrelaçados. Muitas pessoas começam a usar — ou aumentam o uso — para aliviar ansiedade. Com o tempo, substâncias que inicialmente reduzem a ansiedade (álcool, benzodiazepínicos, cannabis em baixas doses) podem, paradoxalmente, aumentá-la: pela ressaca, pelo ciclo de dependência, pela ansiedade de abstinência. É um nó difícil de desatar — mas possível.</p><h3>O ciclo</h3><p>Ansiedade → uso como alívio → alívio temporário → ressaca/abstinência aumenta ansiedade → mais uso para aliviar → tolerância cresce → ansiedade de base aumenta. Esse ciclo pode se estabelecer de forma gradual, sem que a pessoa perceba que o que está "aliviando" está também alimentando o problema.</p><h3>Substâncias e ansiedade: o que saber</h3><p><strong>Álcool:</strong> alivia no curto prazo, piora estruturalmente com uso frequente. A ressaca inclui componente ansioso real. <strong>Cannabis:</strong> THC alto pode intensificar ansiedade, especialmente em predispostos. CBD tem efeito ansiolítico. <strong>Cafeína:</strong> estimulante que pode exacerbar ansiedade — muita gente ansiosa usa café em excesso sem perceber a conexão. <strong>Cocaína/anfetaminas:</strong> podem desencadear episódios de pânico mesmo em pessoas sem histórico.</p><h3>O que ajuda de verdade</h3><p>Tratamento da ansiedade com psicoterapia (TCC, especialmente) tem evidências sólidas. Técnicas de regulação nervosa autônoma: respiração, exercício físico regular, exposição gradual. Reduzir ou pausar substâncias ansiogênicas — pode ser necessário fazer isso gradualmente. Entender que ansiedade sem causa aparente muitas vezes tem causas biológicas tratáveis — não é fraqueza. E que pedir ajuda é parte do cuidado.</p>`},

  // ═══ POLÍTICA & DIREITOS ═══
  {id:'leidrogas',ic:'⚖️',bg:'#E8EAF6',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8EAF6"/><line x1="100" y1="20" x2="100" y2="60" stroke="#3949AB" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="18" r="4" fill="#3949AB"/><line x1="66" y1="30" x2="134" y2="30" stroke="#3949AB" stroke-width="2.5" stroke-linecap="round"/><path d="M66 30 L56 48 H76 Z" fill="#5C6BC0" opacity=".55"/><path d="M134 30 L124 48 h20 Z" fill="#5C6BC0" opacity=".55"/><line x1="88" y1="60" x2="112" y2="60" stroke="#3949AB" stroke-width="3" stroke-linecap="round"/><circle cx="150" cy="24" r="3" fill="#7986CB" opacity=".6"/></svg>`,tag:'Política & direitos',cat:'pol',ti:'A Lei de Drogas: o que ela diz (e não diz)',tm:'4 min',corpo:`<h3>A lei que rege tudo</h3><p>No Brasil, o uso e o comércio de drogas são regulados pela <strong>Lei nº 11.343/2006</strong>, a Lei de Drogas. Ela separa duas figuras muito diferentes: quem é enquadrado como <strong>usuário</strong> (art. 28) e quem é enquadrado como <strong>traficante</strong> (art. 33).</p><h3>Usuário não vai preso</h3><p>Desde 2006, quem porta droga para consumo pessoal <strong>não pode ser preso</strong> por isso. As penas previstas são advertência, prestação de serviços à comunidade e medida educativa — nunca prisão. Na prática, o porte para uso foi despenalizado (segue ilícito, mas sem cadeia).</p><h3>O problema: a lei não define quantidade</h3><p>A lei não trouxe um critério objetivo de quantidade para separar uso de tráfico. O art. 28, §2º manda o juiz avaliar a quantidade, o local, as circunstâncias e a conduta. Essa <strong>subjetividade</strong> abre espaço para desigualdade: pessoas negras e periféricas são muito mais enquadradas como traficantes pela mesma quantidade.</p><h3>O que mudou em 2024</h3><p>O Supremo Tribunal Federal decidiu que portar cannabis para uso pessoal não configura crime e fixou um parâmetro de presunção: até <strong>40 gramas ou 6 plantas fêmeas</strong> indicam, em regra, uso pessoal (a análise do caso concreto ainda vale). A decisão vale para a maconha.</p><div class="artref"><b>Referências:</b> Lei nº 11.343/2006 (arts. 28 e 33); Supremo Tribunal Federal, RE 635.659 (2024). Este texto é informativo e não substitui orientação jurídica.</div>`},
  {id:'porteuso',ic:'🚪',bg:'#ECEFF1',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#ECEFF1"/><rect x="50" y="24" width="36" height="44" rx="3" fill="#90A4AE" opacity=".55"/><circle cx="79" cy="47" r="2.4" fill="#455A64"/><rect x="114" y="24" width="36" height="44" rx="3" fill="#546E7A"/><circle cx="121" cy="47" r="2.4" fill="#fff"/><path d="M100 66 V52 M100 52 L88 43 M100 52 L112 43" stroke="#37474F" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,tag:'Política & direitos',cat:'pol',ti:'Porte para uso ou tráfico? A linha que muda tudo',tm:'3 min',corpo:`<h3>Duas portas muito diferentes</h3><p>A mesma substância pode levar a caminhos opostos: usuário (advertência e medidas educativas) ou traficante (pena de reclusão de 5 a 15 anos, no art. 33). É uma das decisões mais pesadas do sistema penal — e ela costuma ser tomada já na abordagem.</p><h3>Que critérios a lei manda avaliar</h3><p>Segundo o art. 28, §2º, para decidir se a droga era para uso, considera-se: a <strong>quantidade</strong> apreendida, o <strong>local</strong> e as <strong>condições</strong> da ação, as <strong>circunstâncias sociais e pessoais</strong>, além da conduta e dos antecedentes. Não há uma tabela objetiva — é interpretação.</p><h3>Por que isso importa pra você</h3><p>A ausência de critério claro faz com que fatores como cor da pele, bairro e aparência pesem na decisão. Reconhecer isso é parte da redução de danos: informação também é proteção. Em qualquer situação, manter a calma e, se possível, buscar orientação jurídica faz diferença.</p><div class="artref"><b>Referências:</b> Lei nº 11.343/2006, art. 28, §2º e art. 33; estudos do Núcleo de Estudos da Violência (USP) sobre seletividade penal. Conteúdo informativo, não é aconselhamento jurídico.</div>`},
  {id:'rdpolitica',ic:'🏥',bg:'#E0F2F1',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E0F2F1"/><rect x="74" y="20" width="42" height="44" rx="5" fill="#26A69A" opacity=".5"/><path d="M92 30 h6 v6 h6 v6 h-6 v6 h-6 v-6 h-6 v-6 h6 z" fill="#fff"/><path d="M40 54 h20 l5 -10 6 16 5 -8 h58" fill="none" stroke="#00897B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,tag:'Política & direitos',cat:'pol',ti:'Redução de danos é política de saúde no Brasil',tm:'3 min',corpo:`<h3>Não é ideia solta: é política pública</h3><p>A redução de danos é reconhecida oficialmente pelo Estado brasileiro. A <strong>Portaria GM/MS nº 1.028/2005</strong>, do Ministério da Saúde, instituiu as ações de redução de danos como estratégia de saúde pública no SUS.</p><h3>Onde ela acontece</h3><p>No SUS, o cuidado a quem usa substâncias passa pela <strong>Rede de Atenção Psicossocial (RAPS)</strong>, incluindo os <strong>CAPS-AD</strong> (Centros de Atenção Psicossocial Álcool e Drogas). O modelo é de cuidado no território, sem exigir abstinência como porta de entrada.</p><h3>Por que essa base importa</h3><p>Porque desmonta a ideia de que cuidar de quem usa é "passar a mão na cabeça". É saúde baseada em evidências, amparada em lei e em diretrizes do próprio Ministério da Saúde. O dichava.app se inspira nessas diretrizes.</p><div class="artref"><b>Referências:</b> Portaria GM/MS nº 1.028/2005; Portaria nº 3.088/2011 (RAPS); Política do Ministério da Saúde para atenção a usuários de álcool e outras drogas.</div>`},
  {id:'guerradrogas',ic:'🕊️',bg:'#FFF3E0',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FFF3E0"/><circle cx="100" cy="40" r="20" fill="none" stroke="#EF6C00" stroke-width="3"/><path d="M100 20 V60 M100 40 L84 54 M100 40 L116 54" stroke="#EF6C00" stroke-width="3" fill="none" stroke-linecap="round"/><circle cx="150" cy="26" r="3" fill="#FFB74D"/><circle cx="52" cy="56" r="2.5" fill="#FFB74D" opacity=".7"/></svg>`,tag:'Política & direitos',cat:'pol',ti:'Guerra às drogas: o que a evidência mostra',tm:'4 min',corpo:`<h3>Meio século de proibição</h3><p>A "guerra às drogas", declarada nos anos 1970, apostou que repressão e prisão reduziriam o uso. Décadas depois, relatórios internacionais mostram que o consumo global <strong>não diminuiu</strong> — enquanto o encarceramento e a violência ligada ao mercado ilegal cresceram.</p><h3>Custos que aparecem</h3><p>A abordagem puramente proibicionista está associada a superlotação carcerária, seletividade racial, afastamento das pessoas dos serviços de saúde (por medo e estigma) e a um mercado sem qualquer controle de qualidade das substâncias — o que aumenta o risco de adulteração e overdose.</p><h3>A virada para a saúde</h3><p>Organismos como a Comissão Global de Políticas sobre Drogas e agências da ONU vêm defendendo tratar o uso como <strong>questão de saúde</strong>, não de polícia — com descriminalização do usuário, redução de danos e investimento em cuidado. Portugal, que descriminalizou o porte em 2001, é o caso mais estudado.</p><div class="artref"><b>Referências:</b> UNODC — World Drug Report; Comissão Global de Políticas sobre Drogas; avaliações do modelo português (SICAD).</div>`},

  // ═══ SUBSTÂNCIAS ═══
  {id:'estimulantes',ic:'⚡',bg:'#FFEBEE',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FFEBEE"/><path d="M100 58 C80 44 78 30 90 26 C97 23 100 30 100 30 C100 30 103 23 110 26 C122 30 120 44 100 58Z" fill="#EF5350" opacity=".85"/><path d="M38 44 h22 l6 -12 8 24 6 -12 h58" fill="none" stroke="#E53935" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,tag:'Substâncias',cat:'subs',ti:'Cocaína e estimulantes: riscos e cuidados',tm:'4 min',corpo:`<h3>Como agem</h3><p>Cocaína, crack e anfetaminas aceleram o sistema nervoso: aumentam energia, euforia e frequência cardíaca. O outro lado é a sobrecarga do coração e dos vasos — o principal risco agudo dos estimulantes é <strong>cardiovascular</strong> (arritmia, pressão alta, em casos graves infarto ou AVC), mesmo em pessoas jovens.</p><h3>A mistura com álcool</h3><p>Cocaína + álcool formam no fígado uma substância chamada <strong>cocaetileno</strong>, mais tóxica para o coração e de efeito prolongado. É uma das combinações mais comuns e das mais perigosas.</p><h3>O ciclo de repetição</h3><p>O efeito é curto, o que puxa o uso compulsivo (redosing). Isso aumenta a sobrecarga e a chance de passar do ponto. Espaçar, definir um limite antes de começar e ter água ajudam a não entrar nesse looping.</p><h3>Reduzindo riscos</h3><p>Use equipamento próprio e <strong>não compartilhe</strong> canudo nem cachimbo (evita hepatites e feridas). Hidrate-se, evite misturar com álcool e outros estimulantes, fique atento a dor no peito, falta de ar ou superaquecimento — e procure ajuda se aparecerem.</p><div class="artref"><b>Referências:</b> Centro de Convivência É de Lei; Energy Control; Organização Mundial da Saúde (OMS).</div>`},
  {id:'mdma',ic:'💊',bg:'#F3E5F5',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#F3E5F5"/><g transform="rotate(-20 100 41)"><rect x="76" y="30" width="48" height="22" rx="11" fill="#AB47BC" opacity=".85"/><line x1="100" y1="30" x2="100" y2="52" stroke="#F3E5F5" stroke-width="2"/></g><path d="M58 60 q5 -9 0 -18 M68 62 q5 -9 0 -18" fill="none" stroke="#CE93D8" stroke-width="2" stroke-linecap="round"/></svg>`,tag:'Substâncias',cat:'subs',ti:'MDMA (bala/ecstasy): usar com menos risco',tm:'5 min',corpo:`<h3>O risco número um: superaquecimento</h3><p>O maior perigo agudo do MDMA é a <strong>hipertermia</strong> — o corpo esquenta demais, especialmente dançando em ambiente quente e lotado. Fazer pausas, buscar lugar arejado e não exagerar na dança ajudam a regular a temperatura.</p><h3>Água: nem de menos, nem demais</h3><p>Beber pouca água desidrata; beber água demais pode causar <strong>hiponatremia</strong> (queda perigosa de sódio no sangue, que pode ser fatal). O equilíbrio: cerca de <strong>meio litro por hora</strong> se estiver dançando muito, menos se estiver parado(a) — em goles, não de uma vez.</p><h3>Dose e redosing</h3><p>MDMA é dose-dependente do peso corporal. Doses altas e o costume de repetir (redose) aumentam efeitos ruins e a "ressaca" dos dias seguintes. Menos é mais.</p><h3>Testar e evitar interações</h3><p>Comprimidos e pós podem estar adulterados (por exemplo com <strong>PMA/PMMA</strong>, mais perigosos). Testes de reagente ajudam a identificar. Atenção com <strong>antidepressivos</strong> (ISRS) — a combinação pode causar síndrome serotoninérgica. Espaçar o uso (semanas, não dias) reduz o baque no humor.</p><div class="artref"><b>Referências:</b> Energy Control; DanceSafe; TripSit. Guias internacionais de redução de danos para MDMA.</div>`},
  {id:'psicodelicos',ic:'🍄',bg:'#EDE7F6',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#EDE7F6"/><path d="M76 46 a24 15 0 0 1 48 0 z" fill="#7E57C2" opacity=".85"/><rect x="93" y="46" width="14" height="18" rx="3" fill="#B39DDB"/><circle cx="90" cy="40" r="3" fill="#fff" opacity=".7"/><circle cx="110" cy="41" r="2.5" fill="#fff" opacity=".7"/><path d="M142 28 q11 6 4 17 q-7 9 -16 2" fill="none" stroke="#9575CD" stroke-width="2.2" stroke-linecap="round"/></svg>`,tag:'Substâncias',cat:'subs',ti:'LSD e cogumelos: o essencial da segurança',tm:'4 min',corpo:`<h3>O que são os riscos reais</h3><p>LSD e cogumelos (psilocibina) têm baixíssima toxicidade física — não há relato de overdose fatal nas doses habituais. Os riscos principais são <strong>psicológicos</strong> (crises de ansiedade, "bad trips") e <strong>acidentes</strong> por perda de noção de perigo durante a experiência.</p><h3>Set e setting são tudo</h3><p>Estado mental (set) e ambiente (setting) determinam a experiência. Evite usar em crise emocional, tenha companhia de confiança e um lugar seguro. Não dirija nem faça nada de risco sob efeito.</p><h3>Cuidado com falsificações</h3><p>Papéis vendidos como LSD podem conter <strong>NBOMe</strong>, uma substância diferente e potencialmente tóxica. LSD verdadeiro geralmente não tem gosto; NBOMe costuma ter gosto metálico/amargo. Testes de reagente ajudam a distinguir.</p><h3>Quem deve evitar</h3><p>Pessoas com histórico pessoal ou familiar de psicose/esquizofrenia têm risco maior e devem evitar. A integração depois (escrever, conversar, terapia) faz parte de um uso mais saudável.</p><div class="artref"><b>Referências:</b> DanceSafe; Energy Control; literatura sobre set & setting em pesquisa psicodélica. Não é recomendação de uso.</div>`},
  {id:'opioides',ic:'🆘',bg:'#E1F5FE',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E1F5FE"/><circle cx="100" cy="40" r="21" fill="#29B6F6" opacity=".5"/><path d="M100 29 v22 M89 40 h22" stroke="#fff" stroke-width="4.5" stroke-linecap="round"/><path d="M36 52 h18 l5 -9 5 9 h20" fill="none" stroke="#0288D1" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`,tag:'Substâncias',cat:'subs',ti:'Opioides e overdose: o que é a naloxona',tm:'4 min',corpo:`<h3>Por que a overdose de opioide mata</h3><p>Opioides (heroína, morfina, fentanil, alguns analgésicos) deprimem a respiração. Em dose excessiva, a pessoa <strong>para de respirar</strong> — é isso que leva à morte, e pode ser revertido a tempo.</p><h3>Sinais de overdose</h3><p>Respiração muito lenta ou ausente, lábios/unhas arroxeados, pupilas em ponto de alfinete, pessoa que não acorda a estímulo. Diante disso: chame o <strong>SAMU 192</strong> imediatamente e não deixe a pessoa sozinha.</p><h3>Naloxona: o antídoto</h3><p>A <strong>naloxona</strong> reverte temporariamente a overdose de opioides, devolvendo a respiração. É recomendada pela OMS para estar disponível a quem usa e a quem convive. O efeito é passageiro — mesmo após a naloxona, o socorro médico é necessário.</p><h3>Reduzindo o risco</h3><p>Nunca use sozinho(a). Comece com pouco (a potência varia muito e o fentanil pode estar presente sem aviso). Evite misturar com álcool e outros depressores. Combine com alguém que saiba os sinais e o que fazer.</p><div class="artref"><b>Referências:</b> Organização Mundial da Saúde — diretrizes sobre naloxona; Ministério da Saúde / SAMU 192.</div>`},
  {id:'misturas',ic:'⚠️',bg:'#FFF8E1',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FFF8E1"/><path d="M64 30 h14 v8 l9 18 h-32 l9 -18 z" fill="#FFB300" opacity=".55"/><path d="M122 30 h14 v8 l9 18 h-32 l9 -18 z" fill="#FF8F00" opacity=".55"/><path d="M100 32 L118 62 H82 Z" fill="#FFD54F"/><line x1="100" y1="42" x2="100" y2="52" stroke="#5D4037" stroke-width="2.5" stroke-linecap="round"/><circle cx="100" cy="57" r="1.7" fill="#5D4037"/></svg>`,tag:'Substâncias',cat:'subs',ti:'Misturas perigosas: o que evitar combinar',tm:'4 min',corpo:`<h3>A regra que salva: depressor com depressor não</h3><p>Álcool, benzodiazepínicos (rivotril, diazepam) e opioides são todos <strong>depressores</strong> — eles somam o efeito de desacelerar a respiração. Combinar dois ou mais é uma das principais causas de morte por overdose, porque a pessoa simplesmente para de respirar dormindo.</p><h3>Estimulante com depressor engana</h3><p>Misturar estimulante (cocaína) com depressor (álcool) mascara os sinais: você "sente" menos o quanto bebeu ou usou, e acaba passando do ponto. Além disso, cocaína + álcool geram cocaetileno, tóxico pro coração.</p><h3>Outras combinações de atenção</h3><p><strong>MDMA + antidepressivos (ISRS):</strong> risco de síndrome serotoninérgica. <strong>MDMA/estimulantes + esforço em calor:</strong> superaquecimento. Vários estimulantes juntos sobrecarregam o coração.</p><h3>Como se informar</h3><p>Existem tabelas de interação entre substâncias (como a do TripSit) que classificam combinações de "seguras" a "perigosas". Na dúvida, não misture — e espace o uso.</p><div class="artref"><b>Referências:</b> TripSit (tabela de combinações); Energy Control; OMS. Informação de redução de danos, não incentivo ao uso.</div>`},
  {id:'tabaco',ic:'🚬',bg:'#EFEBE9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#EFEBE9"/><rect x="58" y="46" width="72" height="10" rx="2" fill="#fff" stroke="#8D6E63" stroke-width="1.5"/><rect x="116" y="46" width="14" height="10" fill="#D7A86E"/><rect x="58" y="46" width="8" height="10" rx="2" fill="#E64A19"/><path d="M58 40 q-7 -9 0 -18 M50 42 q-7 -9 0 -18" fill="none" stroke="#B0A8A2" stroke-width="2" stroke-linecap="round" opacity=".75"/></svg>`,tag:'Substâncias',cat:'subs',ti:'Tabaco e nicotina: o que está em jogo',tm:'3 min',corpo:`<h3>A substância mais letal — e legal</h3><p>O tabaco é a principal causa de <strong>morte evitável</strong> no mundo. O problema não é só a nicotina (que gera dependência), mas a <strong>combustão</strong>: a fumaça carrega milhares de substâncias tóxicas ligadas a câncer, doenças cardíacas e respiratórias.</p><h3>Por que é tão difícil parar</h3><p>A nicotina é uma das substâncias com maior potencial de dependência, com efeito rápido e ciclos curtos. Isso não é falta de força de vontade — é neuroquímica. Recaídas fazem parte do processo, e cada tentativa aumenta a chance da próxima dar certo.</p><h3>Perspectiva de redução de danos</h3><p>Parar totalmente é o ideal para a saúde. Para quem não consegue de imediato, reduzir a quantidade e buscar apoio já traz ganhos. Dispositivos como o cigarro eletrônico tendem a ser menos nocivos que o cigarro combustível, mas <strong>não são livres de risco</strong> e não são indicados para quem nunca fumou. No Brasil, o SUS oferece tratamento gratuito para parar de fumar.</p><div class="artref"><b>Referências:</b> Organização Mundial da Saúde; INCA — Instituto Nacional de Câncer; Ministério da Saúde (Programa Nacional de Controle do Tabagismo).</div>`},

  // ═══ REDUÇÃO DE DANOS (prática) ═══
  {id:'testagem',ic:'🧪',bg:'#E0F7FA',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E0F7FA"/><rect x="89" y="16" width="22" height="5" rx="2.5" fill="#00ACC1"/><path d="M92 21 h16 v30 a8 8 0 0 1 -16 0 z" fill="#26C6DA" opacity=".4" stroke="#00ACC1" stroke-width="1.5"/><path d="M92 40 h16 v11 a8 8 0 0 1 -16 0 z" fill="#00ACC1" opacity=".6"/><path d="M134 26 q4 5 0 9 q-4 -4 0 -9" fill="#4DD0E1"/><circle cx="143" cy="44" r="3" fill="#4DD0E1" opacity=".7"/></svg>`,tag:'Redução de danos',cat:'rd',ti:'Testar a substância antes de usar',tm:'3 min',corpo:`<h3>Você não vê o que tem dentro</h3><p>No mercado ilegal não há controle de qualidade. O que é vendido como uma substância pode estar adulterado, com dosagem diferente ou conter algo mais perigoso. <strong>Testar</strong> reduz esse risco às cegas.</p><h3>Como funciona o teste de reagente</h3><p>Kits de reagente (Marquis, Mecke, Simon, entre outros) mudam de cor ao contato com uma pequena amostra, indicando a possível presença de uma substância. Eles não medem a dose exata, mas ajudam a identificar adulterações graves — como <strong>PMA/PMMA</strong> em pílulas de MDMA, ou <strong>NBOMe</strong> vendido como LSD.</p><h3>Fentanil: o alerta atual</h3><p>Em vários lugares, tiras de teste de <strong>fentanil</strong> detectam sua presença em outras substâncias — um contaminante que aumenta muito o risco de overdose. Onde disponíveis, são uma ferramenta simples e valiosa.</p><h3>Onde buscar</h3><p>Coletivos de redução de danos e organizações como Energy Control e DanceSafe oferecem serviços e orientação de testagem. Testar não elimina o risco, mas transforma um salto no escuro em uma decisão mais informada.</p><div class="artref"><b>Referências:</b> Energy Control; DanceSafe; Centro de Convivência É de Lei.</div>`},
  {id:'kitrd',ic:'🎒',bg:'#E8F5E9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8F5E9"/><rect x="68" y="34" width="42" height="30" rx="6" fill="#4CAF50" opacity=".55"/><path d="M79 34 v-4 a10 10 0 0 1 20 0 v4" fill="none" stroke="#2E7D32" stroke-width="2.5"/><path d="M132 40 q6 8 0 14 q-6 -6 0 -14" fill="#66BB6A"/><rect x="146" y="42" width="6" height="18" rx="3" fill="#81C784"/></svg>`,tag:'Redução de danos',cat:'rd',ti:'Kit de redução de danos: o básico',tm:'3 min',corpo:`<h3>Pequenos itens, grande diferença</h3><p>Redução de danos também é prática. Alguns itens simples diminuem bastante os riscos de quem, de todo modo, vai usar.</p><h3>O que costuma compor</h3><p><strong>Equipamento próprio e não compartilhado:</strong> canudo, cachimbo e, quando for o caso, seringas individuais — compartilhar transmite hepatites B e C e HIV. <strong>Água</strong> para hidratação. <strong>Testes de reagente</strong> para checar a substância. <strong>Preservativos</strong> (o uso costuma afetar decisões sexuais). <strong>Comida leve</strong>. E, para quem usa opioides, <strong>naloxona</strong>.</p><h3>O princípio por trás</h3><p>Cada item ataca um risco concreto: infecção, desidratação, superaquecimento, adulteração, overdose. Não se trata de incentivar — trata-se de reconhecer a realidade e reduzir o sofrimento que ela pode causar.</p><div class="artref"><b>Referências:</b> Centro de Convivência É de Lei; Ministério da Saúde (ações de redução de danos); Harm Reduction International.</div>`},
  {id:'usomenosrisco',ic:'🧭',bg:'#F1F8E9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#F1F8E9"/><circle cx="100" cy="40" r="22" fill="none" stroke="#7CB342" stroke-width="2.5"/><path d="M100 24 L109 40 L100 56 L91 40 Z" fill="#558B2F"/><circle cx="100" cy="40" r="3.5" fill="#fff"/><circle cx="100" cy="16" r="2" fill="#7CB342"/></svg>`,tag:'Redução de danos',cat:'rd',ti:'Usar com menos risco: princípios que valem pra tudo',tm:'4 min',corpo:`<h3>Comece devagar</h3><p>"Start low, go slow": comece com pouco e espere fazer efeito antes de decidir usar mais. Potência e pureza variam muito, e o efeito às vezes demora — repetir cedo demais é como muita gente passa do ponto.</p><h3>Não use sozinho(a)</h3><p>A maioria das mortes evitáveis acontece com a pessoa sozinha, sem ninguém para pedir socorro. Ter alguém por perto que saiba o que você usou muda tudo numa emergência.</p><h3>Cuide da base</h3><p>Comer, hidratar e dormir antes mudam a forma como o corpo responde. Corpo debilitado reage pior. Escolha um contexto seguro e um momento em que você esteja emocionalmente estável.</p><h3>Não misture e espace</h3><p>Combinar substâncias multiplica riscos de forma imprevisível. E dar intervalos entre os usos dá tempo do corpo e do cérebro se recuperarem, reduzindo tolerância e "ressacas". Saiba os números de emergência: <strong>SAMU 192</strong> e <strong>CVV 188</strong>.</p><div class="artref"><b>Referências:</b> Harm Reduction International; Centro de Convivência É de Lei; princípios gerais de redução de danos.</div>`},

  // ═══ MITOS E VERDADES ═══
  {id:'mitosmaconha',ic:'🌿',bg:'#FFF9C4',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FFF9C4"/><path d="M100 60 C96 47 96 34 100 24 C104 34 104 47 100 60 M100 47 C90 41 82 43 76 36 C87 37 94 41 100 47 M100 47 C110 41 118 43 124 36 C113 37 106 41 100 47" fill="none" stroke="#7CB342" stroke-width="2"/><path d="M38 32 l5 5 9 -11" stroke="#43A047" stroke-width="2.6" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M156 28 l12 12 M168 28 l-12 12" stroke="#E53935" stroke-width="2.6" stroke-linecap="round"/></svg>`,tag:'Mitos e verdades',cat:'mito',ti:'Mitos e verdades sobre a maconha',tm:'4 min',corpo:`<h3>"Maconha não vicia" — mito</h3><p>A maioria de quem usa não desenvolve dependência, mas ela existe: estima-se que cerca de <strong>1 em cada 10</strong> usuários desenvolva algum grau de dependência (mais entre quem começa na adolescência ou usa diariamente). Reconhecer isso é diferente de demonizar.</p><h3>"É natural, então é seguro" — mito</h3><p>Ser de origem vegetal não torna nada automaticamente seguro. A maconha tem riscos reais: efeitos sobre memória e atenção no curto prazo, possível piora de ansiedade com <strong>THC</strong> alto, e risco aumentado de surtos em pessoas predispostas a psicose.</p><h3>"Não atrapalha dirigir" — mito</h3><p>A maconha prejudica tempo de reação, coordenação e julgamento. Dirigir sob efeito aumenta o risco de acidente. Efeito + volante não combinam.</p><h3>O que tem de verdade</h3><p>THC e CBD são diferentes: o <strong>CBD</strong> não causa "barato" e tem propriedades ansiolíticas e usos terapêuticos reconhecidos. A relação entre maconha e "porta de entrada" para outras drogas é <strong>contestada</strong> — fatores sociais explicam boa parte dessa associação.</p><div class="artref"><b>Referências:</b> Organização Mundial da Saúde; NIDA (National Institute on Drug Abuse); revisões sobre dependência de cannabis.</div>`},
  {id:'mitodependencia',ic:'🔗',bg:'#FCE4EC',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FCE4EC"/><rect x="66" y="33" width="30" height="18" rx="9" fill="none" stroke="#EC407A" stroke-width="3.5"/><rect x="104" y="33" width="30" height="18" rx="9" fill="none" stroke="#EC407A" stroke-width="3.5" stroke-dasharray="6 5"/><path d="M99 28 l3 6 M101 28 l-3 6" stroke="#D81B60" stroke-width="2.2" stroke-linecap="round"/></svg>`,tag:'Mitos e verdades',cat:'mito',ti:'Quem experimenta vira dependente? Mito.',tm:'3 min',corpo:`<h3>A maioria não vira dependente</h3><p>O medo de que "uma vez basta para viciar" não se sustenta nos dados. Entre as pessoas que experimentam ou usam substâncias, <strong>a maior parte não desenvolve</strong> um transtorno por uso. A dependência é possível, mas não é o destino automático de quem usa.</p><h3>Dependência é multifatorial</h3><p>Ela resulta de uma combinação: genética, história de vida, saúde mental, contexto social, tipo de substância e padrão de uso. Não é só "a droga" nem só "falta de caráter" — é um fenômeno complexo.</p><h3>Por que o mito é perigoso</h3><p>A ideia de que todo uso leva à ruína afasta as pessoas da informação e do cuidado, alimenta o estigma e dificulta que quem realmente precisa de ajuda a procure — com medo de julgamento. A redução de danos parte da realidade, não do pânico.</p><div class="artref"><b>Referências:</b> UNODC — World Drug Report (proporção de usuários com transtornos por uso); literatura sobre determinantes da dependência.</div>`},
  {id:'mitoagua',ic:'💧',bg:'#E1F5FE',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E1F5FE"/><path d="M84 26 h32 l-4 34 h-24 z" fill="none" stroke="#0288D1" stroke-width="2"/><path d="M87 43 h26 l-3 17 h-20 z" fill="#29B6F6" opacity=".55"/><path d="M140 24 q5 6 0 11 q-5 -5 0 -11" fill="#4FC3F7"/><circle cx="150" cy="42" r="2.5" fill="#4FC3F7" opacity=".7"/></svg>`,tag:'Mitos e verdades',cat:'mito',ti:'Beber muita água na balada protege? Depende.',tm:'3 min',corpo:`<h3>Água ajuda — até certo ponto</h3><p>Existe a ideia de que, usando MDMA ou dançando muito, quanto mais água melhor. Não é bem assim. Beber <strong>água demais</strong>, especialmente com MDMA, pode causar <strong>hiponatremia</strong>: o sódio do sangue cai a níveis perigosos, o que pode levar a inchaço cerebral e ser fatal.</p><h3>O ponto de equilíbrio</h3><p>A orientação de redução de danos é hidratar de forma moderada: em torno de <strong>meio litro por hora</strong> se você estiver dançando bastante, e menos se estiver descansando — sempre em goles, ao longo do tempo, não de uma vez.</p><h3>Além da água</h3><p>Repor <strong>eletrólitos</strong> (isotônicos, água de coco) ajuda a manter o equilíbrio. Fazer pausas, buscar lugar fresco e prestar atenção ao corpo valem tanto quanto a hidratação. O objetivo é regular temperatura e sódio, não encher o estômago de água.</p><div class="artref"><b>Referências:</b> Energy Control; DanceSafe; literatura sobre hiponatremia associada ao MDMA.</div>`},

  // ═══ MENTE & CORPO ═══
  {id:'funcionalproblema',ic:'⚖️',bg:'#E8F5E9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8F5E9"/><rect x="44" y="36" width="112" height="10" rx="5" fill="#A5D6A7"/><rect x="44" y="36" width="62" height="10" rx="5" fill="#4CAF50"/><circle cx="106" cy="41" r="9" fill="#2E7D32"/><circle cx="106" cy="41" r="3.4" fill="#fff"/><text x="47" y="62" font-size="8" fill="#7CB342" font-family="sans-serif">ok</text><text x="140" y="62" font-size="8" fill="#EF9A9A" font-family="sans-serif">risco</text></svg>`,tag:'Mente & corpo',cat:'mente',ti:'Uso funcional x uso problemático',tm:'4 min',corpo:`<h3>Uso não é tudo igual</h3><p>Existe um espectro: do não uso, ao uso ocasional, ao uso regular, até o uso problemático e a dependência. Nem todo uso é problema — e enxergar isso com honestidade é mais útil do que rótulos.</p><h3>O que caracteriza o uso problemático</h3><p>Alguns sinais: <strong>perda de controle</strong> (usar mais ou por mais tempo do que pretendia), o uso passando à frente de responsabilidades e relações, continuar apesar de prejuízos claros (saúde, trabalho, dinheiro), precisar de doses maiores para o mesmo efeito (tolerância) e desconforto ao ficar sem (abstinência).</p><h3>Um autoexame gentil</h3><p>Vale se perguntar: o uso está no lugar que eu quero na minha vida? Ele está me aproximando ou me afastando do que importa pra mim? Consigo passar sem quando decido? As respostas dão mais informação que qualquer rótulo externo.</p><h3>Onde este app entra</h3><p>Registrar uso, gatilhos e emoções ao longo do tempo torna esse espectro visível. Você começa a ver para que lado está indo — e a decidir, com dados e sem julgamento, o que faz sentido mudar.</p><div class="artref"><b>Referências:</b> Organização Mundial da Saúde (espectro de uso de substâncias); critérios de transtorno por uso de substâncias (DSM-5). Não substitui avaliação profissional.</div>`},
  {id:'pausacanabica',ic:'🌱',bg:'#E8F5E9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8F5E9"/><path d="M100 64 V42" stroke="#2E7D32" stroke-width="2.5" stroke-linecap="round"/><path d="M100 46 C90 46 82 40 82 31 C92 31 100 37 100 46Z" fill="#4CAF50" opacity=".85"/><path d="M100 42 C110 42 118 36 118 27 C108 27 100 33 100 42Z" fill="#66BB6A" opacity=".85"/><rect x="60" y="30" width="6" height="22" rx="3" fill="#2E7D32" opacity=".55"/><rect x="72" y="30" width="6" height="22" rx="3" fill="#2E7D32" opacity=".55"/></svg>`,tag:'Cannabis',cat:'subs',ti:'Pausa canábica (t-break): como e por quê',tm:'5 min',corpo:`<h3>O que é a pausa canábica</h3><p>Usar cannabis com frequência regula "para baixo" os receptores canabinoides do tipo <strong>CB1</strong>: com menos receptores disponíveis, é preciso mais THC para sentir o mesmo efeito — é a tolerância. A pausa de tolerância (tolerance break, ou <strong>t-break</strong>) dá tempo para o sistema se reajustar, e muita gente relata voltar a sentir os efeitos quase como no começo.</p><h3>Quanto tempo ficar sem?</h3><p>Depende do seu padrão de uso e do seu corpo. Para quem usa pouco, cerca de <strong>uma semana</strong> já causa impacto no sistema endocanabinoide. Para uso regular, <strong>duas a três semanas</strong> costumam ser mais adequadas para modificar a tolerância.</p><h3>Quando considerar</h3><p>A pausa pode ser um ponto de partida para repensar a relação com o uso — especialmente se aparecem oscilações de humor, ansiedade, dificuldade de concentração ou de memória. Uma boa pergunta: "para além de gostar, que sentido meu uso tem tido agora?" A autoconsciência é um bom caminho para melhorar a relação com qualquer coisa — inclusive com as substâncias.</p><h3>O sistema endocanabinoide (e como apoiá-lo)</h3><p>O sistema endocanabinoide (SEC) é um regulador do equilíbrio do corpo, atuando nos sistemas nervoso, endócrino, imune e no metabolismo. Dá para apoiá-lo além da cannabis: <strong>exercício aeróbico</strong> (correr, nadar, pedalar) aumenta a anandamida, endocanabinoide ligado à sensação de bem-estar; alimentos ricos em <strong>ômega-3</strong> (peixes, nozes, linhaça, chia, soja) fornecem matéria-prima para produzir endocanabinoides; e o terpeno <strong>cariofileno</strong> (pimenta-do-reino, orégano, alecrim) também interage com o SEC.</p><h3>E o CBD?</h3><p>Usar CBD durante o t-break não prejudica a recuperação dos receptores CB1. Ainda assim, o ideal é pausar também o CBD — porque a tolerância não é só química, é também <strong>comportamental</strong> (os rituais e hábitos do uso). Se não der para parar o CBD, duas estratégias: usá-lo só nos primeiros dias, caso a abstinência esteja forte, reduzindo aos poucos; e preferir formas "sem graça" (gotas de óleo ou comestível simples) em vez de flor em bong/beck.</p><div class="artref"><b>Referências:</b> Guia de Pausa Canábica — Desprô / @dichavando (Bruno Logan, Alexandre Monteiro e col.); Acharya et al., PNAS (2017); Komorowski & Stępień (2007); estudos sobre exercício aeróbico e anandamida (University of Illinois).</div>`},
  {id:'tbreakeficacia',ic:'🔬',bg:'#EDE7F6',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#EDE7F6"/><path d="M40 58 L80 46 L110 52 L160 28" fill="none" stroke="#6B45C4" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><circle cx="40" cy="58" r="4" fill="#9575CD"/><circle cx="80" cy="46" r="4" fill="#9575CD"/><circle cx="110" cy="52" r="4" fill="#9575CD"/><circle cx="160" cy="28" r="5" fill="#5E35B1"/><path d="M151 29 L160 20 L169 29" fill="none" stroke="#5E35B1" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,tag:'Cannabis',cat:'subs',ti:'T-break funciona? O que a ciência mostra',tm:'5 min',corpo:`<h3>A tolerância tem base real — e é reversível</h3><p>Não é impressão: o uso frequente de cannabis <strong>reduz a densidade dos receptores CB1</strong> no cérebro (o principal alvo do THC). Menos receptores disponíveis significa menos efeito com a mesma dose — a tolerância. A boa notícia é que estudos de neuroimagem mostram que essa redução <strong>se recupera com a abstinência</strong>.</p><h3>O que os estudos encontraram</h3><p>Em um estudo com exames de PET, usuários crônicos tinham CB1 reduzido em várias regiões do cérebro — e, após cerca de <strong>4 semanas sem usar</strong>, os níveis voltaram a se aproximar dos de quem não usa. Ou seja: a pausa realmente "reseta" parte da tolerância. Algumas mudanças começam já nos <strong>primeiros dias</strong>, e as mais profundas levam semanas.</p><h3>E na prática do dia a dia?</h3><p>Além da química, quem faz uma pausa costuma relatar: o efeito volta a ser mais forte com menos quantidade, <strong>sono e sonhos</strong> se reorganizam (o THC suprime o sono REM), e há relatos de <strong>melhora de memória e concentração</strong> — um estudo com jovens encontrou ganho de memória após 4 semanas de abstinência.</p><h3>Quanto tempo faz diferença?</h3><p>Depende do padrão de uso. Para uso leve, <strong>~1 semana</strong> já impacta; para uso regular, <strong>2 a 4 semanas</strong> tendem a modificar mais a tolerância. Não existe número mágico — o corpo de cada pessoa responde no seu tempo.</p><h3>O que a pausa NÃO é</h3><p>Um t-break reduz tolerância e ajuda a rever a relação com o uso, mas <strong>não é tratamento</strong> nem garantia contra dependência. Se o uso está fora do seu controle ou gerando sofrimento, apoio profissional soma muito. A pausa é uma ferramenta de autoconhecimento e redução de danos — não um teste de força de vontade.</p><div class="artref"><b>Referências:</b> Hirvonen et al., <i>Molecular Psychiatry</i> (2012) — downregulação reversível de CB1; D'Souza et al., <i>Neuropsychopharmacology</i> (2016) — recuperação de CB1 na abstinência; Schuster et al., <i>J. Clinical Psychiatry</i> (2018) — memória e abstinência em jovens; Guia de Pausa Canábica — Desprô/@dichavando.</div>`},
  {id:'exerciciosubstancias',ic:'🏃',bg:'#EDE7F6',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#EDE7F6"/><circle cx="92" cy="24" r="7" fill="#5E35B1"/><path d="M92 31 L88 46 L76 55" fill="none" stroke="#5E35B1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M88 46 L102 51 L98 66" fill="none" stroke="#5E35B1" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/><path d="M90 38 L76 33 M90 38 L106 43" stroke="#7E57C2" stroke-width="4" stroke-linecap="round"/><path d="M124 30 h22 M124 40 h30 M124 50 h18" stroke="#B39DDB" stroke-width="3" stroke-linecap="round"/></svg>`,tag:'Mente & corpo',cat:'mente',ti:'Exercício físico e substâncias: o que muda no corpo',tm:'5 min',corpo:`<h3>Movimento e uso se influenciam</h3><p>Se você treina — ou quer treinar — vale entender como cada substância mexe com o corpo durante e depois do exercício. A ideia aqui não é assustar, é <strong>informar pra você decidir com mais clareza</strong>.</p><h3>Tabaco</h3><p>É o que mais atrapalha o desempenho físico. O monóxido de carbono ocupa o lugar do oxigênio no sangue e a nicotina contrai os vasos — resultado: <strong>menos fôlego, pior VO₂máx e recuperação mais lenta</strong>. Misturar tabaco com maconha (o famoso "misto") soma esse efeito e ainda tende a <strong>aumentar a frequência de uso</strong>.</p><h3>Álcool</h3><p>Prejudica a fase mais importante: a <strong>recuperação</strong>. Atrapalha a síntese de proteína muscular, desidrata, piora o sono e reduz a testosterona por um tempo. Treinar de ressaca também aumenta o risco de lesão. Se for beber, hidrate bem e evite colar treino pesado com porre.</p><h3>Cannabis</h3><p>Efeitos mistos e muito individuais: pode <strong>elevar a frequência cardíaca</strong> e a percepção de esforço, e mexer com coordenação e motivação. Algumas pessoas relatam relaxamento pós-treino; outras, mais preguiça. Evite treino intenso sob efeito agudo, pela questão cardiovascular e de equilíbrio.</p><h3>Estimulantes (cocaína, etc.)</h3><p>Combinação de <strong>maior risco</strong>: exercício e estimulante somam carga sobre o coração (pressão, arritmia, superaquecimento) e mascaram o cansaço, empurrando o corpo além do limite seguro. Não é uma mistura para "render mais".</p><h3>O outro lado: movimento como aliado</h3><p>O exercício aeróbico <strong>ativa o sistema endocanabinoide</strong> (aumenta a anandamida, ligada ao bem-estar), melhora sono e humor e é uma das ferramentas mais eficazes para <strong>atravessar a fissura</strong> numa pausa. Ocupar o corpo é uma forma concreta de cuidado.</p><h3>Reduzindo danos</h3><p>Hidrate-se, evite treinar sob efeito agudo, dê ao corpo tempo de recuperar entre uso e treino, e observe no seu diário como cada substância aparece no seu desempenho — isso é dado de ouro sobre você.</p><div class="artref"><b>Referências:</b> American College of Sports Medicine (ACSM); Parr et al., <i>PLoS ONE</i> (2014) — álcool e síntese proteica muscular; literatura sobre tabagismo e VO₂máx; Dietrich & McDaniel (2004) — exercício e endocanabinoides.</div>`},

  // ═══ VOZES & MOVIMENTO (Revista Platô / PBPD) ═══
  {id:'esperancar',ic:'✊',bg:'#FBE9E7',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FBE9E7"/><path d="M62 60 a38 38 0 0 1 76 0" fill="none" stroke="#FF7043" stroke-width="2.6" stroke-linecap="round"/><circle cx="100" cy="60" r="13" fill="#FFAB91" opacity=".7"/><g stroke="#FF7043" stroke-width="2.4" stroke-linecap="round"><path d="M100 30 v-9"/><path d="M76 36 l-6 -7"/><path d="M124 36 l6 -7"/><path d="M64 50 l-8 -3"/><path d="M136 50 l8 -3"/></g></svg>`,tag:'Vozes & movimento',cat:'mov',ti:'Reduzir danos é esperançar',tm:'3 min',corpo:`<h3>Esperançar, não esperar</h3><p>Inspirada em Paulo Freire, a ideia de "esperançar" é ativa: não é ficar parado esperando, é agir para que outro mundo seja possível. Aplicada às drogas, ela aponta uma saída para a guerra — e essa saída é a redução de danos.</p><h3>Ruptura com a lógica de morte</h3><p>O proibicionismo apostou por décadas no controle: internação, prisão, humilhação, tortura. A redução de danos propõe o oposto — autonomia, consciência crítica e um cuidado que parte do saber da própria pessoa que usa.</p><h3>Um convite</h3><p>Reduzir danos é reinventar um mundo em que drogas, pessoas e culturas coexistem com menos sofrimento. É uma aposta ao mesmo tempo ética, estética e política — e cabe a cada um de nós.</p><div class="artref"><b>Referências:</b> Luana Malheiro, "Notas para esperançar" — Revista Drogas & Políticas v.6 (2024), Plataforma Brasileira de Política de Drogas; conceito de "esperançar" em Paulo Freire.</div>`},
  {id:'feminismoanti',ic:'♀️',bg:'#FCE4EC',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#FCE4EC"/><circle cx="100" cy="32" r="13" fill="none" stroke="#EC407A" stroke-width="3.5"/><path d="M100 45 v18 M91 55 h18" stroke="#EC407A" stroke-width="3.5" stroke-linecap="round"/><circle cx="150" cy="26" r="3" fill="#F48FB1"/><circle cx="52" cy="54" r="2.5" fill="#F48FB1" opacity=".7"/></svg>`,tag:'Vozes & movimento',cat:'mov',ti:'Feminismo antiproibicionista: o que é',tm:'4 min',corpo:`<h3>Uma crítica que parte das mulheres</h3><p>O feminismo antiproibicionista analisa como a guerra às drogas recai de forma desigual sobre as mulheres — sobretudo negras e periféricas. Elas são a população que mais cresce nas prisões brasileiras, boa parte por envolvimento com o tráfico ligado à sobrevivência. Esse olhar une a luta antiproibicionista à luta feminista e antirracista.</p><h3>Redução de danos como organização política</h3><p>Para além do cuidado individual, a redução de danos é pensada aqui como tecnologia de organização e resistência: mulheres que usam drogas se articulando, produzindo conhecimento a partir da própria experiência e disputando políticas públicas.</p><h3>Por que importa</h3><p>Porque mostra que a política de drogas não é neutra — ela pesa sobre corpos específicos. Reconhecer isso amplia a redução de danos para além da saúde, como uma questão de justiça social.</p><div class="artref"><b>Referências:</b> Ingrid Farias, "O que é o Feminismo Antiproibicionista?" e Luana Malheiro & Ingrid Farias — Revista Drogas & Políticas v.6 (2024), Plataforma Brasileira de Política de Drogas; Rede Nacional de Feministas Antiproibicionistas (RENFA).</div>`},
  {id:'corrapabraco',ic:'🤗',bg:'#E1F5FE',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E1F5FE"/><circle cx="86" cy="32" r="9" fill="#29B6F6" opacity=".75"/><circle cx="114" cy="32" r="9" fill="#0288D1" opacity=".75"/><path d="M72 64 q14 -20 28 -9 q14 -11 28 9 z" fill="#4FC3F7" opacity=".6"/></svg>`,tag:'Vozes & movimento',cat:'mov',ti:'Redução de danos nas ruas: o Corra pro Abraço',tm:'3 min',corpo:`<h3>Cuidado onde a vida acontece</h3><p>O Corra pro Abraço é uma ação pública de redução de danos, na Bahia, que atua com pessoas em situação de rua e uso de substâncias. Em vez de exigir que a pessoa "se ajeite" primeiro, o cuidado vai até ela — no território, no vínculo, no encontro.</p><h3>Arte-educação como ferramenta de cuidado</h3><p>Em contextos de grande vulnerabilidade, e especialmente durante a pandemia, a arte-educação apareceu como forma de cuidado: criar, expressar e se reconhecer como estratégia de saúde e de garantia de direitos.</p><h3>A lição</h3><p>Programas assim mostram que redução de danos é também política de presença: estar junto, sem exigir abstinência como condição, garantindo dignidade e direitos a quem o Estado costuma abandonar.</p><div class="artref"><b>Referências:</b> Tricia V. Lima Calmon, "Programa Corra pro Abraço" — Revista Drogas & Políticas v.6 (2024), Plataforma Brasileira de Política de Drogas.</div>`},
  {id:'educacaopares',ic:'🫂',bg:'#E8F5E9',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#E8F5E9"/><circle cx="80" cy="32" r="9" fill="#4CAF50" opacity=".75"/><path d="M65 62 a15 15 0 0 1 30 0 z" fill="#4CAF50" opacity=".5"/><circle cx="120" cy="32" r="9" fill="#2E7D32" opacity=".75"/><path d="M105 62 a15 15 0 0 1 30 0 z" fill="#2E7D32" opacity=".45"/><path d="M90 42 q10 -8 20 0" stroke="#66BB6A" stroke-width="2" fill="none" stroke-dasharray="3 3"/></svg>`,tag:'Vozes & movimento',cat:'mov',ti:'Educação entre pares: aprender com quem viveu',tm:'3 min',corpo:`<h3>Quem viveu, ensina</h3><p>A educação entre pares parte de uma ideia simples e poderosa: pessoas que usam ou usaram drogas carregam um saber que nenhum manual substitui. Formar redutores e redutoras de danos a partir dessa experiência é uma prática de liberdade — e de eficácia.</p><h3>A Escola Livre de Redução de Danos</h3><p>Iniciativas como a Escola Livre de RD organizam esse percurso: transformam a vivência em formação, valorizam o conhecimento de quem está na ponta e constroem uma rede de cuidado que não vem "de cima para baixo".</p><h3>Por que funciona</h3><p>Porque o vínculo entre pares reduz o estigma e aproxima justamente quem costuma fugir dos serviços. Informação que vem de alguém que entende, sem julgamento, chega de outro jeito.</p><div class="artref"><b>Referências:</b> Priscilla Gadelha, "Educação entre pares é prática de liberdade: a Escola Livre de Redução de Danos" — Revista Drogas & Políticas v.6 (2024), Plataforma Brasileira de Política de Drogas.</div>`},

  // ═══ CLÍNICA & FILOSOFIA (Claude Olievenstein) ═══
  {id:'olievencontro',ic:'🧩',bg:'#EDE7F6',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#EDE7F6"/><circle cx="88" cy="34" r="18" fill="#7E57C2" opacity=".45"/><circle cx="112" cy="34" r="18" fill="#5E35B1" opacity=".4"/><circle cx="100" cy="52" r="18" fill="#9575CD" opacity=".42"/></svg>`,tag:'Mente & corpo',cat:'mente',ti:'Olievenstein: a droga é sempre um encontro',tm:'4 min',corpo:`<h3>Não é só a substância</h3><p>O psiquiatra francês Claude Olievenstein (1933–2008), fundador do centro Marmottan, em Paris, formulou uma das ideias mais influentes da clínica das drogas: a toxicomania não se explica só pela substância. Ela é o <strong>encontro entre um produto, uma personalidade e um momento sociocultural</strong>.</p><h3>Os três vértices</h3><p>O <strong>produto</strong> (a substância e seus efeitos), a <strong>pessoa</strong> (sua história, seu sofrimento, sua subjetividade) e o <strong>contexto</strong> (a época, a cultura, as condições sociais). Nenhum dos três, sozinho, explica o uso problemático. É a combinação que produz cada relação singular com a droga.</p><h3>Por que isso muda o cuidado</h3><p>Se a droga não é "o mal em si", o cuidado não pode se resumir a eliminar a substância. Ele precisa acolher a pessoa inteira e o contexto em que ela vive. Essa é a base de uma clínica humanista — e um dos fundamentos da redução de danos.</p><div class="artref"><b>Referências:</b> Claude Olievenstein, "A Droga" e "Destino do Toxicômano". Tese da toxicomania como encontro entre produto, personalidade e momento sociocultural.</div>`},
  {id:'olievenfelizes',ic:'🕯️',bg:'#ECEFF1',svg:`<svg viewBox="0 0 200 80" xmlns="http://www.w3.org/2000/svg"><rect width="200" height="80" fill="#ECEFF1"/><rect x="92" y="38" width="16" height="26" rx="2" fill="#90A4AE" opacity=".6"/><line x1="100" y1="38" x2="100" y2="32" stroke="#546E7A" stroke-width="1.5"/><path d="M100 18 c5 5 5 12 0 15 c-5 -3 -5 -10 0 -15z" fill="#FFB74D"/><ellipse cx="100" cy="24" rx="2.4" ry="4" fill="#FFF176"/></svg>`,tag:'Mente & corpo',cat:'mente',ti:'Por que "os drogados não são felizes"',tm:'3 min',corpo:`<h3>Contra a romantização</h3><p>No livro que no Brasil recebeu o título "Os Drogados não são felizes", Olievenstein confronta ao mesmo tempo a moralização e a idealização do uso. Ele recusa tanto a caricatura do "viciado sem salvação" quanto o mito do prazer sem custo.</p><h3>O sofrimento por trás</h3><p>Sua tese central: por trás do uso problemático costuma haver <strong>sofrimento</strong> — não uma simples busca de prazer. Compreender esse sofrimento, e não apenas condenar o comportamento, é o que abre caminho para o cuidado de verdade.</p><h3>A pessoa antes do rótulo</h3><p>Olievenstein insiste em ver o sujeito antes do "toxicômano". Essa inversão — a pessoa no centro, não a substância — é exatamente o ponto de partida da redução de danos.</p><div class="artref"><b>Referências:</b> Claude Olievenstein, "Os Drogados não são felizes" (do original "Il n'y a pas de drogue heureuse") e "Destino do Toxicômano".</div>`}
];
const GRPS=[
  {n:'5',i:'👁️',t:'5 coisas que você VÊ',x:'Olhe ao redor. Nomeie 5 coisas que consegue ver agora. Pode ser qualquer coisa — uma cor, um objeto, uma textura.'},
  {n:'4',i:'✋',t:'4 coisas que você TOCA',x:'Sinta a textura da sua roupa, do chão sob os pés, do ar na pele. Nomeie 4 sensações físicas agora.'},
  {n:'3',i:'👂',t:'3 coisas que você OUVE',x:'Feche os olhos e ouça. Sons próximos, sons distantes. Nomeie 3 sons que consegue identificar.'},
  {n:'2',i:'👃',t:'2 coisas que você CHEIRA',x:'Inspire fundo. Identifique 2 cheiros ao redor — o ar, sua roupa, algo no ambiente.'},
  {n:'1',i:'👅',t:'1 coisa que você SENTE O GOSTO',x:'Uma respiração longa. Sinta qualquer gosto na boca — água, ar, o que estiver presente.'},
  {n:'✓',i:'💚',t:'Você atravessou!',x:'Você acabou de trazer seu sistema nervoso de volta ao presente. Respira. Você está aqui.'},
];

/* ══ STATE ══ */
/* ══ SUPABASE ══ */
const _SB = (typeof supabase !== 'undefined')
  ? supabase.createClient(
      'https://gnpwaywyexcevtzbwiyq.supabase.co',
      'sb_publishable_JBxiSIYDYRBxgBunmedHfA_BJDCffZ4'
    )
  : null;
/* ── mostrar/ocultar senha ── */
function togPw(id,btn){const el=document.getElementById(id);if(!el)return;const hid=el.type==='password';el.type=hid?'text':'password';btn.innerHTML=icon(hid?'pw-eyeoff':'pw-eye');}
/* ══ 2FA — verificação em 2 etapas (Supabase MFA/TOTP) ══ */
let _2faFactor=null,_2faChallenge=null,_2faAfter=null;
async function abrir2FAConfig(){
  if(!_SB){toast('Sem conexão com o servidor');return;}
  openMod('m2fa');
  const b=document.getElementById('m2fa-body');
  b.innerHTML='<div style="text-align:center;padding:24px"><span class="spin"></span></div>';
  try{
    const{data,error}=await _SB.auth.mfa.listFactors();
    if(error)throw error;
    const ativo=((data&&data.totp)||[]).find(f=>f.status==='verified');
    if(ativo){
      b.innerHTML='<div style="font-size:calc(30px*var(--fz,1));text-align:center">🔐</div><div class="mt c">Verificação em 2 etapas</div><div class="mb c" style="margin-bottom:14px">Está <b>ativada</b>. A cada novo login pediremos um código do seu app autenticador.</div><button class="btn bout bfull" onclick="desativar2FA(\''+ativo.id+'\')">Desativar 2FA</button>';
    } else {
      b.innerHTML='<div style="font-size:calc(30px*var(--fz,1));text-align:center">🔐</div><div class="mt c">Ativar 2FA</div><div class="mb c" style="margin-bottom:14px">Adicione uma camada extra de segurança usando um app autenticador (Google Authenticator, Authy, etc.).</div><button class="btn bv bfull" onclick="iniciar2FA()">Começar</button>';
    }
  }catch(e){ b.innerHTML='<div class="mb c">Não consegui carregar. Verifique se o 2FA (MFA) está habilitado no projeto. '+((e&&e.message)||'')+'</div>'; }
}
async function iniciar2FA(){
  const b=document.getElementById('m2fa-body'); b.innerHTML='<div style="text-align:center;padding:24px"><span class="spin"></span></div>';
  try{
    try{const{data:lf}=await _SB.auth.mfa.listFactors();await Promise.all(((lf&&lf.all)||[]).filter(f=>f.status==='unverified').map(f=>_SB.auth.mfa.unenroll({factorId:f.id})));}catch(_){}
    const{data,error}=await _SB.auth.mfa.enroll({factorType:'totp'});
    if(error)throw error;
    _2faFactor=data.id;
    b.innerHTML='<div class="mt c">Escaneie o QR Code</div><div class="mb c" style="margin-bottom:10px">Abra seu app autenticador e escaneie:</div>'
      +'<div style="text-align:center;margin-bottom:10px"><img id="m2fa-qr" alt="QR Code" style="width:180px;height:180px;background:#fff;border-radius:12px;padding:6px"></div>'
      +'<div class="mb c" style="font-size:calc(14px*var(--fz,1));margin-bottom:10px">Ou digite a chave manualmente: <b style="word-break:break-all" id="m2fa-secret"></b></div>'
      +'<div class="fld"><div class="lbl">Código de 6 dígitos</div><input class="inp" id="m2fa-code" inputmode="numeric" maxlength="6" placeholder="000000" style="text-align:center;font-size:calc(19px*var(--fz,1))"><div class="em" id="m2fa-e">Código incorreto.</div></div>'
      +'<button class="btn bv bfull" onclick="confirmar2FA()">Ativar</button>';
    try{document.getElementById('m2fa-qr').src=data.totp.qr_code;}catch(_){}
    try{document.getElementById('m2fa-secret').textContent=data.totp.secret;}catch(_){}
    setTimeout(()=>{try{document.getElementById('m2fa-code').focus();}catch(_){}},200);
  }catch(e){ b.innerHTML='<div class="mb c">Erro: '+((e&&e.message)||e)+'<br><br>Verifique se o <b>MFA (TOTP)</b> está habilitado em Authentication do Supabase.</div>'; }
}
async function confirmar2FA(){
  const el=document.getElementById('m2fa-code'),er=document.getElementById('m2fa-e');
  const code=(el.value||'').trim(); if(code.length<6){er.classList.add('on');return;}
  try{
    const{data:ch,error:e1}=await _SB.auth.mfa.challenge({factorId:_2faFactor}); if(e1)throw e1;
    const{error:e2}=await _SB.auth.mfa.verify({factorId:_2faFactor,challengeId:ch.id,code}); if(e2)throw e2;
    closeMod('m2fa'); toast('🔐 2FA ativada com sucesso!');
  }catch(e){ er.textContent='Código incorreto. Tente de novo.'; er.classList.add('on'); }
}
async function desativar2FA(fid){
  if(!confirm('Desativar a verificação em 2 etapas?'))return;
  try{ await _SB.auth.mfa.unenroll({factorId:fid}); closeMod('m2fa'); toast('2FA desativada'); }
  catch(e){ toast('Erro ao desativar'); }
}
// LOGIN: se a conta tem 2FA, abre o desafio; roda `after()` só após verificar. Retorna true se pode seguir direto.
async function checar2FALogin(after){
  try{
    const{data}=await _SB.auth.mfa.getAuthenticatorAssuranceLevel();
    if(data && data.nextLevel==='aal2' && data.currentLevel!=='aal2'){
      const{data:lf}=await _SB.auth.mfa.listFactors();
      const totp=((lf&&lf.totp)||[]).find(f=>f.status==='verified');
      if(totp){ _2faFactor=totp.id; _2faAfter=after; abrir2FALoginPrompt(); return false; }
    }
  }catch(e){}
  return true;
}
async function abrir2FALoginPrompt(){
  openMod('m2fa');
  const b=document.getElementById('m2fa-body'); b.innerHTML='<div style="text-align:center;padding:24px"><span class="spin"></span></div>';
  try{
    const{data:ch,error}=await _SB.auth.mfa.challenge({factorId:_2faFactor}); if(error)throw error;
    _2faChallenge=ch.id;
    b.innerHTML='<div style="font-size:calc(30px*var(--fz,1));text-align:center">🔐</div><div class="mt c">Verificação em 2 etapas</div><div class="mb c" style="margin-bottom:12px">Digite o código de 6 dígitos do seu app autenticador.</div>'
      +'<div class="fld"><input class="inp" id="m2fa-code" inputmode="numeric" maxlength="6" placeholder="000000" style="text-align:center;font-size:calc(21px*var(--fz,1))"><div class="em" id="m2fa-e">Código incorreto.</div></div>'
      +'<button class="btn bv bfull" onclick="verificar2FALogin()">Entrar</button>';
    setTimeout(()=>{try{document.getElementById('m2fa-code').focus();}catch(_){}},200);
  }catch(e){ b.innerHTML='<div class="mb c">Erro ao iniciar verificação. Feche e entre de novo.</div>'; }
}
async function verificar2FALogin(){
  const el=document.getElementById('m2fa-code'),er=document.getElementById('m2fa-e');
  const code=(el.value||'').trim(); if(code.length<6){er.classList.add('on');return;}
  try{
    const{error}=await _SB.auth.mfa.verify({factorId:_2faFactor,challengeId:_2faChallenge,code}); if(error)throw error;
    closeMod('m2fa'); const after=_2faAfter; _2faAfter=null; if(typeof after==='function') after();
  }catch(e){ er.textContent='Código incorreto. Tente de novo.'; er.classList.add('on'); }
}
/* ── esqueci a senha (envia link por e-mail) ── */
function esqueciSenha(){
  const inp=document.getElementById('esq-email');if(inp)inp.value='';
  const er=document.getElementById('esq-e');if(er)er.classList.remove('on');
  openMod('mesqueci');
  setTimeout(()=>{try{document.getElementById('esq-email').focus();}catch(_){}},250);
}
async function enviarResetSenha(){
  const e=(document.getElementById('esq-email').value||'').trim();
  const er=document.getElementById('esq-e');er.classList.remove('on');
  if(!/\S+@\S+\.\S+/.test(e)){er.textContent='E-mail inválido.';er.classList.add('on');shk(document.getElementById('esq-email'));return;}
  if(!_SB){toast('Indisponível offline.');return;}
  // limite: no máximo 3 pedidos por semana (por aparelho)
  var KEY='dr_resetlog',log=[];try{log=JSON.parse(localStorage.getItem(KEY)||'[]');}catch(_){}
  var agora=Date.now(),semana=7*86400000;log=log.filter(function(t){return agora-t<semana;});
  if(log.length>=3){er.textContent='Limite de 3 pedidos por semana atingido. Tente novamente mais tarde.';er.classList.add('on');return;}
  try{const{error}=await _SB.auth.resetPasswordForEmail(e,{redirectTo:location.origin+location.pathname});if(error)throw error;
    log.push(agora);localStorage.setItem(KEY,JSON.stringify(log));
    closeMod('mesqueci');toast('📧 Se houver conta com esse e-mail, enviamos o link (confira também o spam). 💚');}
  catch(err){er.textContent='Não consegui enviar agora. Tente mais tarde.';er.classList.add('on');}
}
/* ── define nova senha após clicar no link do e-mail ── */
function novaSenhaFlow(){abrirTrocarSenha();}
function abrirTrocarSenha(){
  ['rec-pw','rec-pw2'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
  ['rec-pw-e','rec-pw2-e'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.remove('on');});
  openMod('mrecpw');aplicarIcones(document.getElementById('mrecpw'));
}
async function salvarNovaSenha(){
  const p=document.getElementById('rec-pw').value,p2=document.getElementById('rec-pw2').value;
  const e1=document.getElementById('rec-pw-e'),e2=document.getElementById('rec-pw2-e');e1.classList.remove('on');e2.classList.remove('on');
  if(!senhaValida(p)){e1.textContent=SENHA_REGRA;e1.classList.add('on');shk(document.getElementById('rec-pw'));return;}
  if(p!==p2){e2.classList.add('on');shk(document.getElementById('rec-pw2'));return;}
  if(!_SB){toast('Indisponível offline.');return;}
  try{const{error}=await _SB.auth.updateUser({password:p});if(error)throw error;
    closeMod('mrecpw');vib(15);
    const jaNoApp=document.getElementById('vapp')?.classList.contains('on');
    if(jaNoApp){toast('✓ Senha alterada 💚');}
    else{toast('✓ Senha redefinida! Entrando… 💚');try{history.replaceState(null,'',location.pathname);}catch(_){}setTimeout(()=>{location.href=location.pathname;},900);}
  }catch(err){e1.textContent='Não consegui salvar. Tente novamente.';e1.classList.add('on');}
}
if(_SB&&_SB.auth&&_SB.auth.onAuthStateChange){try{_SB.auth.onAuthStateChange((ev)=>{if(ev==='PASSWORD_RECOVERY')novaSenhaFlow();});}catch(_){}}
function abrirResetar(){
  if(typeof U==='undefined'||!U||U.id==='demo'){toast('Disponível só na sua conta.');return;}
  const el=document.getElementById('reset-pw'); if(el)el.value='';
  const er=document.getElementById('reset-pw-e'); if(er)er.classList.remove('on');
  openMod('mreset'); try{aplicarIcones(document.getElementById('mreset'));}catch(e){}
}
async function confirmarResetar(){
  const pwEl=document.getElementById('reset-pw'), er=document.getElementById('reset-pw-e');
  const pw=(pwEl&&pwEl.value)||''; if(er)er.classList.remove('on');
  if(!pw){ if(er){er.textContent='Digite sua senha.';er.classList.add('on');} shk(pwEl); return; }
  if(!_SB||typeof U==='undefined'||!U){ toast('Indisponível offline.'); return; }
  const btn=document.getElementById('reset-btn'); if(btn){btn.disabled=true;btn.textContent='Verificando…';}
  try{
    const {error:errPw}=await _SB.auth.signInWithPassword({email:U.email,password:pw});
    if(errPw){ if(er){er.textContent='Senha incorreta.';er.classList.add('on');} shk(pwEl); if(btn){btn.disabled=false;btn.textContent='Apagar meus dados';} return; }
    if(btn) btn.textContent='Apagando…';
    // esvazia o backup na nuvem (blob em registros.dados)
    // e o que a pessoa deixou nos recursos coletivos (sql/conta-apagar-setup.sql). Se algo falhar, não diz que apagou.
    const ra=await _SB.rpc('rede_apagar_meus_dados'); if(ra.error)throw ra.error;
    const rb=await _SB.from('registros').update({dados:{}}).eq('user_id',U.id); if(rb.error)throw rb.error;
    // apaga os dados locais desta conta (mantém a sessão/login)
    limpaAparelho(false);
    closeMod('mreset'); try{vib([20,40,20]);}catch(e){}
    toast('✓ Seus dados foram resetados. Recomeçando… 💚');
    setTimeout(()=>{ location.href=location.pathname; }, 1000);
  }catch(e){
    if(er){er.textContent='Não consegui apagar tudo agora. Tente de novo.';er.classList.add('on');}
    if(btn){btn.disabled=false;btn.textContent='Apagar meus dados';}
  }
}

/* tira deste aparelho o que é da conta. Outras contas no mesmo aparelho têm o próprio id na chave e ficam. */
function limpaAparelho(tudo){
  const outra=/[0-9a-f]{8}-[0-9a-f]{4}-/, pref=['dr_pz_off','dr_sfx','dr_jg_aba'];
  try{ Object.keys(localStorage).filter(k=>k.startsWith('dr_')&&(k.indexOf(U.id)!==-1||(!outra.test(k)&&!pref.includes(k)&&(tudo||/^dr_(jg|gbest)_/.test(k))))&&(tudo||k!=='dr_session')).forEach(k=>localStorage.removeItem(k)); }catch(e){}
}
function abrirExcluirConta(){
  if(typeof U==='undefined'||!U||U.id==='demo'){toast('Disponível só na sua conta.');return;}
  const el=document.getElementById('exc-pw'); if(el)el.value='';
  const er=document.getElementById('exc-pw-e'); if(er)er.classList.remove('on');
  openMod('mexcluir'); try{aplicarIcones(document.getElementById('mexcluir'));}catch(e){}
}
async function confirmarExcluirConta(){
  const pwEl=document.getElementById('exc-pw'), er=document.getElementById('exc-pw-e'), btn=document.getElementById('exc-btn');
  const diz=t=>{er.textContent=t;er.classList.add('on');}, volta=()=>{btn.disabled=false;btn.textContent='Excluir minha conta';};
  er.classList.remove('on');
  if(!pwEl.value){diz('Digite sua senha.');shk(pwEl);return;}
  if(!_SB||typeof U==='undefined'||!U){toast('Indisponível offline.');return;}
  btn.disabled=true;btn.textContent='Verificando…';
  try{
    const {error:errPw}=await _SB.auth.signInWithPassword({email:U.email,password:pwEl.value});
    if(errPw){diz('Senha incorreta.');shk(pwEl);volta();return;}
    btn.textContent='Excluindo…';
    const {error}=await _SB.rpc('excluir_conta_app');
    if(error){volta();diz(/conta_profissional/.test(error.message||'')?'Esta conta também é usada no painel profissional, com dados de pacientes. A exclusão é feita pelo painel.':'Não consegui excluir agora. Nada foi apagado. Tente de novo.');return;}
    try{await _SB.auth.signOut({scope:'local'});}catch(e){}
    limpaAparelho(true); closeMod('mexcluir'); toast('Conta excluída. Se cuida.');
    setTimeout(()=>{location.href=location.pathname;},1600);
  }catch(e){volta();diz('Não consegui excluir agora. Tente de novo.');}
}

let U=null,_eReg=null,_eFiss=null,_eCmp=null;
let _acct='user';
function setAcct(t){_acct=t;document.getElementById('acct-user')?.classList.toggle('on',t==='user');document.getElementById('acct-pro')?.classList.toggle('on',t==='pro');const pf=document.getElementById('pro-reg-fld');if(pf)pf.style.display=t==='pro'?'block':'none';const nt=document.getElementById('acct-pronote');if(nt)nt.style.display=t==='pro'?'block':'none';try{vib(6);}catch(e){}}
let _calDt=new Date(),_calSel=null;
let _obP=0,_obG=null,_obSubs=[],_obPerfil={},_obNome='',_obMetas=[],_obEdit=false,_passos=null,_obFin={ativo:false,mensal:'',reduzir:0};
function passosAtivos(){return _obEdit?PASSOS.filter(p=>!['intro','nome','conta'].includes(p.tp)):PASSOS;}
const gPerfil=()=>ls('dr_perfil_'+uid())||{};
const sPerfil=p=>ls('dr_perfil_'+uid(),p);
let _gC=null,_hC=null;
let _grP=0,_rT=null,_rOn=false,_rFase=0,_rSeg=0;
let _fI=null,_crI=null;

/* ══ STORAGE ══ */
let _syncT=null;
function syncToCloud(){if(!_SB||!U||U.id==='demo')return;clearTimeout(_syncT);_syncT=setTimeout(async()=>{try{const dados={};Object.keys(localStorage).forEach(k=>{if(k.startsWith('dr_')&&k.includes(U.id))dados[k]=localStorage.getItem(k);});const{data:ex}=await _SB.from('registros').select('id').eq('user_id',U.id).maybeSingle();if(ex)await _SB.from('registros').update({dados}).eq('user_id',U.id);else await _SB.from('registros').insert({user_id:U.id,dados});}catch(e){}},2000);}
async function syncFromCloud(){if(!_SB||!U||U.id==='demo')return;try{const{data}=await _SB.from('registros').select('dados').eq('user_id',U.id).maybeSingle();if(data?.dados)Object.entries(data.dados).forEach(([k,v])=>{if(!localStorage.getItem(k))localStorage.setItem(k,v);});}catch(e){}}
function ls(k,v){if(v===undefined){try{return JSON.parse(localStorage.getItem(k))}catch{return null}}try{localStorage.setItem(k,JSON.stringify(v));if(k.startsWith('dr_r_')||k.startsWith('dr_rf_')||k.startsWith('dr_fs_')||k.startsWith('dr_m_')||k.startsWith('dr_ct_')||k.startsWith('dr_o_')||k.startsWith('dr_cp_')||k.startsWith('dr_fin_')||k.startsWith('dr_tb_')||k.startsWith('dr_viz_')||k.startsWith('dr_wtrilha_'))syncToCloud();}catch{}}
function _anonId(){try{let a=localStorage.getItem('dr_anon');if(!a){a='anon'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('dr_anon',a);}return a;}catch(e){return 'anon';}}
const uid=()=>U?.id||_anonId();
// Migra as gavetas de dados (dr_..._<de>) para (dr_..._<para>). Junta arrays por id; nao mexe em dr_anon/dr_session.
function migrarChaves(de,para){
  if(!de||!para||de===para)return false;let moveu=false;const suf='_'+de;
  Object.keys(localStorage).forEach(function(k){
    if(k==='dr_anon'||k==='dr_session'||k.indexOf('dr_')!==0||k.slice(-suf.length)!==suf)return;
    const kTo=k.slice(0,k.length-suf.length)+'_'+para;const vDe=localStorage.getItem(k);if(vDe==null)return;
    const vTo=localStorage.getItem(kTo);
    if(vTo==null){try{localStorage.setItem(kTo,vDe);moveu=true;}catch(e){}}
    else{try{const a=JSON.parse(vDe),b=JSON.parse(vTo);if(Array.isArray(a)&&Array.isArray(b)){const ids=new Set(b.map(x=>x&&x.id));const mg=b.concat(a.filter(x=>x&&!ids.has(x.id)));if(mg.length!==b.length){localStorage.setItem(kTo,JSON.stringify(mg));moveu=true;}}}catch(e){}}
    try{localStorage.removeItem(k);}catch(e){}
  });
  return moveu;
}
// Recuperacao robusta: junta na conta atual QUALQUER diario orfao (registros/reflexoes/resistencias)
// que tenha ficado sob outro id no aparelho. Uniao por id, sem apagar os originais.
function recuperarOrfaos(toId){
  if(!toId||toId==='demo'||toId==='x')return false;const prefs=['dr_r_','dr_rf_','dr_fs_'];let moveu=false;
  Object.keys(localStorage).forEach(function(k){
    const pref=prefs.find(function(p){return k.indexOf(p)===0;});if(!pref)return;
    const idPart=k.slice(pref.length);if(!idPart||idPart===toId||idPart==='demo')return;
    const kTo=pref+toId;
    try{const a=JSON.parse(localStorage.getItem(k));if(!Array.isArray(a)||!a.length)return;
      const b=JSON.parse(localStorage.getItem(kTo)||'[]');const arrB=Array.isArray(b)?b:[];
      const ids=new Set(arrB.map(function(x){return x&&x.id;}));const add=a.filter(function(x){return x&&!ids.has(x.id);});
      if(add.length){localStorage.setItem(kTo,JSON.stringify(arrB.concat(add)));moveu=true;}
    }catch(e){}
  });
  return moveu;
}
// Logado: junta o que estiver em 'x'/anon na conta e sobe pra nuvem. Deslogado: mantem tudo na chave anon estavel.
function consolidarDados(){
  try{const anon=_anonId();
    if(U&&U.id&&U.id!=='demo'&&U.id!=='x'){const m1=migrarChaves('x',U.id);const m2=migrarChaves(anon,U.id);const m3=recuperarOrfaos(U.id);if(m1||m2||m3){try{syncToCloud();}catch(e){}}}
    else{migrarChaves('x',anon);}
  }catch(e){}
}
const gR=()=>ls('dr_r_'+uid())||[];
const sR=r=>ls('dr_r_'+uid(),r);
const gRef=()=>ls('dr_rf_'+uid())||[];
const sRef=r=>ls('dr_rf_'+uid(),r);
const gFs=()=>ls('dr_fs_'+uid())||[];
const sFs=r=>ls('dr_fs_'+uid(),r);
const gCt=()=>ls('dr_ct_'+uid())||[];
const sCt=c=>ls('dr_ct_'+uid(),c);
const gC=()=>ls('dr_c_'+uid())||{notif:true,dicas:true,ck:true,limD:3,limS:12};
const sC=c=>ls('dr_c_'+uid(),c);
const gO=()=>ls('dr_o_'+uid());
const sO=g=>ls('dr_o_'+uid(),g);
const gM=()=>ls('dr_m_'+uid())||[];
const sM=m=>ls('dr_m_'+uid(),m);
const gP=()=>ls('dr_p_'+uid())||{};
const sP=p=>ls('dr_p_'+uid(),p);
const gCK=()=>ls('dr_ck_'+uid())||{};
const sCK=c=>ls('dr_ck_'+uid(),c);
// compras + finanças — LOCAL apenas (prefixo fora do syncToCloud, ainda em testes)
const gCompras=()=>ls('dr_cp_'+uid())||[];
const sCompras=c=>ls('dr_cp_'+uid(),c);
const gFin=()=>ls('dr_fin_'+uid())||{base:'',oculto:true};
const sFin=f=>ls('dr_fin_'+uid(),f);
// dinheiro
const parseBRL=s=>{if(typeof s==='number')return s;if(!s)return 0;let t=String(s).replace(/[^\d,.-]/g,'').trim();if(!t)return 0;if(t.indexOf(',')>-1){t=t.replace(/\./g,'').replace(',','.');}const n=parseFloat(t);return isNaN(n)?0:n;};
const brl=n=>'R$ '+(Number(n)||0).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2});

/* ══ UTILS ══ */
const delay=ms=>new Promise(r=>setTimeout(r,ms));
const isoLocal=d=>{const p=n=>String(n).padStart(2,'0');return`${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`};
const hoje=()=>isoLocal(new Date());
// valor "YYYY-MM-DDTHH:MM" pro input datetime-local
const dtLocal=d=>{const p=n=>String(n).padStart(2,'0');return`${isoLocal(d)}T${p(d.getHours())}:${p(d.getMinutes())}`};
const agoraDT=()=>dtLocal(new Date());
// período do dia a partir da hora (0-23) — mantém compatível com r.hr
const periodoDe=h=>h>=5&&h<12?'Manhã':h>=12&&h<18?'Tarde':h>=18?'Noite':'Madrugada';
// "HH:MM" a partir de um registro (usa r.quando se existir)
const fhora=r=>{if(!r||!r.quando)return'';const m=String(r.quando).match(/T(\d{2}:\d{2})/);return m?m[1]:'';};
const esc=s=>String(s??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const vib=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms||10)}catch{}};
const fdt=iso=>{if(!iso)return'';const[y,m,d]=iso.split('-');return`${d}/${m}/${y}`};
const nem=s=>{const m={Álcool:'🍺',Cannabis:'🌿',Tabaco:'🚬',Cocaína:'❄️',MDMA:'💊',LSD:'✨',Cogumelo:'🍄',Ketamina:'🌀',Crack:'🔥',Opioide:'🌸','Benzodiaz.':'💤',Ayahuasca:'🌿✨',Cafeína:'☕'};for(const k of Object.keys(m))if(s&&s.includes(k))return m[k];return'🔹'};
function nemSvg(s){var names=['Álcool','Cannabis','Tabaco','Cocaína','MDMA','LSD','Cogumelo','Ketamina','Crack','Opioide','Benzodiaz.','Ayahuasca','Cafeína'];if(s){for(var i=0;i<names.length;i++){if(s.indexOf(names[i])>=0){var ic=(typeof subIcon==='function')?subIcon(names[i]):'';if(ic)return ic;}}}return '<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="#B7C4B4"></circle></svg>';}
function nemSvgSm(s){return nemSvg(s).replace('class="subicon"','class="subicon subicon-sm"');}
const ini=n=>{if(!n)return'?';return n.trim().split(' ').map(p=>p[0]).join('').toUpperCase().slice(0,2)};
const saud=()=>{const h=new Date().getHours();if(h<12)return'Bom dia,';if(h<18)return'Boa tarde,';return'Boa noite,'};
const gProt=()=>ls('dr_prot_'+uid())||[];
function streak(regs){const prot=gProt();const ref=(typeof gRef==='function'?gRef():[])||[];const fs=(typeof gFs==='function'?gFs():[])||[];const set=new Set([].concat((regs||[]).map(r=>r&&r.data),ref.map(r=>r&&r.data),fs.map(r=>r&&r.data),prot).filter(Boolean));try{const ck=(typeof gCK==='function'?gCK():null);if(ck&&ck.data)set.add(ck.data);}catch(e){}const ds=[...set].sort().reverse();let s=0;let c=new Date();c.setHours(12,0,0,0);for(const d of ds){const dd=new Date(d+'T12:00:00');const df=Math.round((c-dd)/864e5);if(df>1)break;s++;c=dd;}return s}
function semanaISO(){const d=new Date();const onejan=new Date(d.getFullYear(),0,1);const w=Math.ceil((((d-onejan)/86400000)+onejan.getDay()+1)/7);return d.getFullYear()+'-'+w;}
function getEscudo(){let e=ls('dr_escudo_'+uid());const w=semanaISO();if(!e||e.week!==w){e={n:1,week:w};ls('dr_escudo_'+uid(),e);}return e;}
function checarEscudo(){
  const regs=gR(),prot=gProt();const active=new Set([...regs.map(r=>r.data),...prot]);
  const base=new Date();base.setHours(12,0,0,0);
  const iso=d=>{const x=new Date(base);x.setDate(base.getDate()-d);return x.toISOString().slice(0,10);};
  const hoje0=iso(0),ontem=iso(1),anteontem=iso(2);
  if(!active.has(hoje0)&&!active.has(ontem)&&active.has(anteontem)){
    const e=getEscudo();
    if(e.n>0){e.n--;ls('dr_escudo_'+uid(),e);prot.push(ontem);ls('dr_prot_'+uid(),prot);
      setTimeout(()=>{try{toast('🛡️ Escudo usado! Sua sequência foi protegida.');vib([20,40,20]);}catch(x){}},1300);}
  }
}
function semISO(iso){const d=new Date(iso+'T12:00:00');const dw=d.getDay();const m=new Date(d);m.setDate(d.getDate()-dw+1);return m.toISOString().split('T')[0]}
const shk=el=>{el.classList.remove('shake');void el.offsetWidth;el.classList.add('shake')};
const prmp=(g)=>{const a=PROMPTS[g]||PROMPTS.rd;return a[(new Date().getDate()-1)%a.length]};
const dica=(g)=>{const a=DICAS[g]||DICAS.rd;return a[(new Date().getDate()-1)%a.length]};
function toast(m,ms){const t=document.getElementById('toast');t.textContent=m;t.classList.add('on');clearTimeout(t._to);t._to=setTimeout(()=>t.classList.remove('on'),ms||2800)}
function blurAll(){document.querySelectorAll('input,textarea,select').forEach(e=>e.blur())}

/* ══ VIEWS ══ */
let _toolFrom='vapp';
function showV(id){if(id!=='va'&&id!=='vo'&&(typeof U==='undefined'||!U))id='va';/* sem login só vê auth/onboarding */if(id==='vresp'||id==='vgrd'){const cur=document.querySelector('.V.on');const cid=cur&&cur.id;if(cid&&cid!=='vresp'&&cid!=='vgrd')_toolFrom=cid;}document.querySelectorAll('.V').forEach(v=>v.classList.remove('on'));document.getElementById(id).classList.add('on');if(id==='vresp')initResp();if(id==='vgrd')initGrd();}
function voltarTool(){showV(_toolFrom||'vapp');}

/* ══ PAGES ══ */
const BROTO_INNER=`<defs><linearGradient id="bodyGrad" gradientUnits="userSpaceOnUse" x1="97.41" y1="347.86" x2="325.56" y2="12.14"><stop offset="0" stop-color="#5BC06F"></stop><stop offset="1" stop-color="#2E9244"></stop></linearGradient></defs><g transform="translate(0,360) scale(1,-1)"><path d="M80.54 266.24 C64.81 314.03 32.99 314.15 6.37 287.73 C32.75 250.51 61.89 242.44 85.80 255.61 Z Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M340.52 227.60 C349.86 277.03 381.39 281.31 411.24 258.60 C389.95 218.25 362.12 206.45 336.69 216.37 Z Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M60.74 127.50 C15.74 127.50 0.73 97.50 11.98 67.50 C53.23 75 71.98 97.50 71.98 123.75 Z Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M345.73 127.50 C390.73 127.50 405.73 97.50 394.48 67.50 C353.23 75 334.48 97.50 334.48 123.75 Z Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M45.73 240 L94.48 228.75 M338.23 228.75 L360.73 240 M26.98 82.50 L68.23 105 M379.48 82.50 L338.23 105 M379.48 82.50 L379.48 82.50 Z Z" fill="#000000" stroke="#e8862f" stroke-width="9.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M203.24 352.50 C248.23 352.50 278.23 326.25 285.73 288.75 C326.98 300 368.23 273.75 368.23 228.75 C368.23 198.75 353.23 180 334.48 172.50 C364.48 153.75 371.98 108.75 345.73 78.75 C323.23 52.50 285.73 56.25 266.98 71.25 C259.48 33.75 233.23 7.50 203.24 7.50 C173.24 7.50 146.98 33.75 139.49 71.25 C120.73 56.25 83.24 52.50 60.74 78.75 C34.48 108.75 41.99 153.75 71.98 172.50 C53.23 180 38.24 198.75 38.24 228.75 C38.24 273.75 79.48 300 120.73 288.75 C128.24 326.25 158.24 352.50 203.24 352.50" fill="url(#bodyGrad)"></path><path d="M191.98 270 C191.98 286.57 170.16 300 143.23 300 C116.31 300 94.48 286.57 94.48 270 C94.48 253.43 116.31 240 143.23 240 C170.16 240 191.98 253.43 191.98 270" fill="#ffffff" fill-opacity="0.18"></path><path d="M203.24 352.50 C248.23 352.50 278.23 326.25 285.73 288.75 C326.98 300 368.23 273.75 368.23 228.75 C368.23 198.75 353.23 180 334.48 172.50 C364.48 153.75 371.98 108.75 345.73 78.75 C323.23 52.50 285.73 56.25 266.98 71.25 C259.48 33.75 233.23 7.50 203.24 7.50 C173.24 7.50 146.98 33.75 139.49 71.25 C120.73 56.25 83.24 52.50 60.74 78.75 C34.48 108.75 41.99 153.75 71.98 172.50 C53.23 180 38.24 198.75 38.24 228.75 C38.24 273.75 79.48 300 120.73 288.75 C128.24 326.25 158.24 352.50 203.24 352.50 Z" fill="none" stroke="#3a2063" stroke-width="15" stroke-linejoin="round" stroke-linecap="round"></path><path d="M142.02 309.59 C108.18 306.77 85.62 323.69 85.62 349.07 C113.82 357.53 144.84 337.79 142.02 309.59 Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M259.48 262.50 C304.48 258.75 334.48 281.25 334.48 315 C296.99 326.25 255.73 300 259.48 262.50 Z" fill="#46b85e" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M266.98 273.75 L266.98 273.75 Z Z" fill="#000000" stroke="#e8862f" stroke-width="9.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M269.11 275.45 L304.48 303.75" fill="none" stroke="#e8862f" stroke-width="7.09" stroke-linejoin="round" stroke-linecap="round"></path><path d="M135.65 315.25 L107.45 337.81" fill="none" stroke="#e8862f" stroke-width="7.09" stroke-linejoin="round" stroke-linecap="round"></path><path d="M199.49 185.22 C199.49 208.01 181.02 226.47 158.24 226.47 C135.45 226.47 116.98 208.01 116.98 185.22 C116.98 162.44 135.45 143.97 158.24 143.97 C181.02 143.97 199.49 162.44 199.49 185.22 Z" fill="#fcd5d6" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M289.48 185.22 C289.48 208.01 271.02 226.47 248.23 226.47 C225.45 226.47 206.98 208.01 206.98 185.22 C206.98 162.44 225.45 143.97 248.23 143.97 C271.02 143.97 289.48 162.44 289.48 185.22 Z" fill="#fcd5d6" stroke="#3a2063" stroke-width="12.75" stroke-linejoin="round" stroke-linecap="round"></path><path d="M260.91 170.22 C260.91 179.29 253.56 186.65 244.48 186.65 C235.41 186.65 228.06 179.29 228.06 170.22 C228.06 161.15 235.41 153.80 244.48 153.80 C253.56 153.80 260.91 161.15 260.91 170.22" fill="#3a2063"></path><path d="M179.61 179.22 C179.61 183.57 176.08 187.10 171.74 187.10 C167.39 187.10 163.86 183.57 163.86 179.22 C163.86 174.87 167.39 171.35 171.74 171.35 C176.08 171.35 179.61 174.87 179.61 179.22" fill="#ffffff"></path><path d="M175.04 170.22 C175.04 179.29 167.69 186.65 158.62 186.65 C149.55 186.65 142.19 179.29 142.19 170.22 C142.19 161.15 149.55 153.80 158.62 153.80 C167.69 153.80 175.04 161.15 175.04 170.22" fill="#3a2063"></path><path d="M262.11 179.22 C262.11 183.57 258.58 187.10 254.23 187.10 C249.89 187.10 246.36 183.57 246.36 179.22 C246.36 174.87 249.89 171.35 254.23 171.35 C258.58 171.35 262.11 174.87 262.11 179.22" fill="#ffffff"></path><path d="M116.99 185.22 C116.99 207.05 138.25 225.82 158.24 226.47 C179.46 227.17 199.49 208.40 199.49 185.22 C178.86 173.43 137.61 172.98 116.99 185.22 Z" fill="#46b85e" stroke="#3a2063" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"></path><path d="M289.48 187.84 C289.48 208.22 271.27 226.01 251.03 226.38 C230.03 226.76 206.98 208.97 206.98 187.84 C217.37 177.39 234.66 175.98 250.24 176.05 C265.60 176.12 279.24 177.54 289.48 187.84 Z" fill="#46b85e" stroke="#3a2063" stroke-width="12" stroke-linejoin="round" stroke-linecap="round"></path><path d="M135.74 125.22 C135.74 135.58 127.34 143.97 116.98 143.97 C106.63 143.97 98.23 135.58 98.23 125.22 C98.23 114.87 106.63 106.47 116.98 106.47 C127.34 106.47 135.74 114.87 135.74 125.22" fill="#f4a0b0" fill-opacity="0.72"></path><path d="M308.23 125.22 C308.23 135.58 299.84 143.97 289.48 143.97 C279.13 143.97 270.73 135.58 270.73 125.22 C270.73 114.87 279.13 106.47 289.48 106.47 C299.84 106.47 308.23 114.87 308.23 125.22" fill="#f4a0b0" fill-opacity="0.72"></path><path d="M250.26 110.32 C243.12 91.38 224.82 77.90 203.38 77.90 C181.64 77.90 163.13 91.76 156.21 111.12" fill="none" stroke="#3a2063" stroke-width="11.34" stroke-linejoin="round" stroke-linecap="round"></path></g>`;
function brotoSVG(cls){return uniqSvgIds('<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-1 -1 419.61 362\"'+(cls?' class=\"'+cls+'\"':'')+'>'+BROTO_INNER+'</svg>');}
function brotoDataURI(){return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent('<svg xmlns=\"http://www.w3.org/2000/svg\" width=\"240\" height=\"207\" viewBox=\"-1 -1 419.61 362\">'+BROTO_INNER+'</svg>');}
// ── Dichavaldo em cores (avatar) ──
const AVATARES={
  verde:{c1:'#5BC06F',c2:'#2E9244',leaf:'#46b85e',n:'Verde'},
  azul:{c1:'#5FA8E6',c2:'#2A6FC4',leaf:'#4a90d9',n:'Azul'},
  roxo:{c1:'#A77BE6',c2:'#6B43C4',leaf:'#8f5fd9',n:'Roxo'},
  rosa:{c1:'#F08CB0',c2:'#D14F86',leaf:'#e86fa0',n:'Rosa'},
  laranja:{c1:'#FFB05A',c2:'#E8862F',leaf:'#f59a3c',n:'Laranja'},
  ciano:{c1:'#4FD6C4',c2:'#0E9C8C',leaf:'#2bbfae',n:'Ciano'},
  coral:{c1:'#FF8A7A',c2:'#E0402A',leaf:'#f56b56',n:'Coral'},
  amarelo:{c1:'#FFD86B',c2:'#F2B705',leaf:'#f5c93c',n:'Amarelo'},
};
function brotoColorInner(variant){const v=AVATARES[variant]||AVATARES.verde;return BROTO_INNER.split('#5BC06F').join(v.c1).split('#2E9244').join(v.c2).split('#46b85e').join(v.leaf);}
function brotoColorSVG(variant){return uniqSvgIds('<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"-1 -1 419.61 362\" class=\"avbroto\">'+brotoColorInner(variant)+'</svg>');}
const gAvatar=()=>ls('dr_avatar_'+uid())||'verde';
function setAvatares(){const v=gAvatar();['hh-av','tav','tav-j','cmpav'].forEach(id=>{const el=document.getElementById(id);if(el){el.innerHTML=brotoColorSVG(v);el.classList.add('av-broto');}});}
function escolherAvatar(v){ls('dr_avatar_'+uid(),v);setAvatares();const pa=document.getElementById('perfil-av');if(pa){pa.innerHTML=brotoColorSVG(v);pa.classList.add('av-broto');}document.querySelectorAll('#perfil-avpick .avpick').forEach(b=>b.classList.toggle('on',b.dataset.v===v));vib(6);toast('🎨 Avatar atualizado!');const pk=document.getElementById('perfil-avpick');if(pk)pk.style.display='none';const bt=document.getElementById('perfil-editav');if(bt)bt.textContent='✏️ Editar avatar';}
function toggleAvPick(){const pk=document.getElementById('perfil-avpick');const bt=document.getElementById('perfil-editav');if(!pk)return;const open=pk.style.display!=='none';pk.style.display=open?'none':'grid';if(bt)bt.textContent=open?'✏️ Editar avatar':'Toque na cor que quiser';}
const ICONS={
  "pf-online":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-online-g" x1="0.1" y1="0" x2="0.9" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#3E7BF0"></stop></linearGradient></defs><rect x="4" y="5" width="16" height="11" rx="2" fill="url(#pf-online-g)"></rect><rect x="5.4" y="6.4" width="13.2" height="8.2" rx="1" fill="#fff" opacity=".85"></rect><path d="M2.4 17.6h19.2l-.9 1.6a1.3 1.3 0 0 1-1.1.6H4.4a1.3 1.3 0 0 1-1.1-.6l-.9-1.6Z" fill="url(#pf-online-g)"></path></svg>`,
  "pf-local":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-local-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9A7A"></stop><stop offset="1" stop-color="#F2543D"></stop></linearGradient></defs><path d="M12 2c-3.9 0-7 3-7 6.9 0 5 7 12.1 7 12.1s7-7.1 7-12.1C19 5 15.9 2 12 2Z" fill="url(#pf-local-g)"></path><circle cx="12" cy="9" r="2.6" fill="#fff"></circle></svg>`,
  "pf-valor":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-valor-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#3FA76A"></stop></linearGradient></defs><rect x="3" y="6.5" width="18" height="11" rx="2.4" fill="url(#pf-valor-g)"></rect><circle cx="12" cy="12" r="2.7" fill="#fff" opacity=".92"></circle><circle cx="6.2" cy="12" r="1" fill="#fff" opacity=".75"></circle><circle cx="17.8" cy="12" r="1" fill="#fff" opacity=".75"></circle></svg>`,
  "pf-duracao":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-dur-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#6FC3FF"></stop><stop offset="1" stop-color="#3E7BF0"></stop></linearGradient></defs><circle cx="12" cy="12.5" r="8.5" fill="url(#pf-dur-g)"></circle><path d="M9 3.5h6" stroke="url(#pf-dur-g)" stroke-width="2" stroke-linecap="round"></path><path d="M12 8.2v4.6l3 1.8" stroke="#fff" stroke-width="1.7" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  "pf-disp":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-disp-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B692F6"></stop><stop offset="1" stop-color="#7B54D3"></stop></linearGradient></defs><rect x="4" y="5" width="16" height="15" rx="3" fill="url(#pf-disp-g)"></rect><path d="M4 9.2h16" stroke="#fff" stroke-width="1.2" opacity=".55"></path><path d="M8 3.4v3.2M16 3.4v3.2" stroke="url(#pf-disp-g)" stroke-width="2" stroke-linecap="round"></path><g fill="#fff"><circle cx="9" cy="13" r="1.1"></circle><circle cx="12" cy="13" r="1.1"></circle><circle cx="15" cy="13" r="1.1"></circle><circle cx="9" cy="16.4" r="1.1"></circle><circle cx="12" cy="16.4" r="1.1"></circle></g></svg>`,
  "pf-camera":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-cam-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2FA35F"></stop></linearGradient></defs><path d="M4 7.5h2.8l1.2-1.9h8l1.2 1.9H20a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" fill="url(#pf-cam-g)"></path><circle cx="12" cy="13.4" r="3.6" fill="#fff"></circle><circle cx="12" cy="13.4" r="1.9" fill="url(#pf-cam-g)"></circle></svg>`,
  "pf-chat":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-chat-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2FA35F"></stop></linearGradient></defs><path d="M4 4.5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H9.5L5 20.2V16.5H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2Z" fill="url(#pf-chat-g)"></path><g fill="#fff"><circle cx="8.5" cy="10.5" r="1.25"></circle><circle cx="12" cy="10.5" r="1.25"></circle><circle cx="15.5" cy="10.5" r="1.25"></circle></g></svg>`,
  "pf-clinica":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-cli-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0EA5A0"></stop></linearGradient></defs><rect x="5" y="4.2" width="14" height="16.6" rx="3.2" fill="url(#pf-cli-g)"></rect><rect x="9" y="2.7" width="6" height="3.4" rx="1.5" fill="#fff" opacity=".92"></rect><path d="M12 9.6v6.2M8.9 12.7h6.2" stroke="#fff" stroke-width="1.9" stroke-linecap="round"></path></svg>`,
  "pf-lock":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-lock-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#7FB0FF"></stop><stop offset="1" stop-color="#3E7BF0"></stop></linearGradient></defs><path d="M8 10V8a4 4 0 0 1 8 0v2" fill="none" stroke="url(#pf-lock-g)" stroke-width="2" stroke-linecap="round"></path><rect x="4.7" y="10" width="14.6" height="10.4" rx="3.2" fill="url(#pf-lock-g)"></rect><circle cx="12" cy="14.6" r="1.7" fill="#fff"></circle><rect x="11.15" y="15" width="1.7" height="3.2" rx=".85" fill="#fff"></rect></svg>`,
  "pf-verificado":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-vf-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4CD98A"></stop><stop offset="1" stop-color="#1E9E8A"></stop></linearGradient></defs><g fill="url(#pf-vf-g)"><rect x="5.6" y="5.6" width="12.8" height="12.8" rx="4"></rect><rect x="5.6" y="5.6" width="12.8" height="12.8" rx="4" transform="rotate(45 12 12)"></rect></g><path d="M8.5 12.2l2.3 2.3 4.7-5" stroke="#fff" stroke-width="1.9" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  "pf-star":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-star-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6B"></stop><stop offset="1" stop-color="#F5A623"></stop></linearGradient></defs><path d="M12 3.2l2.5 5.1 5.6.8-4.05 3.95.96 5.58L12 16.98 6.99 18.6l.96-5.58L3.9 9.1l5.6-.8L12 3.2Z" fill="url(#pf-star-g)"></path></svg>`,
  "pf-agenda":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="pf-ag-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2FA35F"></stop></linearGradient></defs><rect x="4" y="5" width="16" height="15" rx="3" fill="url(#pf-ag-g)"></rect><path d="M4 9.2h16" stroke="#fff" stroke-width="1.2" opacity=".5"></path><path d="M8 3.4v3.2M16 3.4v3.2" stroke="url(#pf-ag-g)" stroke-width="2" stroke-linecap="round"></path><path d="M8.4 14.6l2.3 2.2 4.6-4.9" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  "pw-eye":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" fill="#0C9C8C"></path><circle cx="12" cy="12" r="3.3" fill="#fff"></circle><circle cx="12" cy="12" r="1.6" fill="#0C9C8C"></circle></svg>`,
  "pw-eyeoff":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><path d="M2.5 12S6 6 12 6s9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z" fill="#0C9C8C" opacity=".4"></path><circle cx="12" cy="12" r="3.3" fill="#fff" opacity=".55"></circle><path d="M4.5 4.5 19.5 19.5" stroke="#fff" stroke-width="3.4" stroke-linecap="round"></path><path d="M4.5 4.5 19.5 19.5" stroke="#0C9C8C" stroke-width="2" stroke-linecap="round"></path></svg>`,
  "cq-fire":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="cq-fire-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient></defs><path d="M12 2.6c.6 3.2-2.6 4.2-2.6 7.2a2.6 2.6 0 0 0 5.2 0c0-1 .7-1.4.7-1.4 1.7 1.2 2.7 3.1 2.7 5.1a6 6 0 0 1-12 0c0-4.7 6-6.5 6-10.9Z" fill="url(#cq-fire-gor)"></path><path d="M12 13.2c-.3 1.6 1.1 2.1 1.1 3.5a1.5 1.5 0 0 1-3 0c0-1.3 1.6-1.9 1.9-3.5Z" fill="#FFE36B"></path></svg>`,
  "cq-bolt":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="cq-bolt-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient></defs><path d="M13.2 2 5.5 13.2H11l-1.3 8.8L19 9.8h-6Z" fill="url(#cq-bolt-gye)"></path></svg>`,
  "cq-medal":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="cq-medal-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient></defs><path d="M9 3l2.3 5.2-2.5 1.2L6.4 4Z" fill="#E0509E"></path><path d="M15 3l-2.3 5.2 2.5 1.2L17.6 4Z" fill="#6B43D6"></path><circle cx="12" cy="15" r="6.3" fill="url(#cq-medal-gye)"></circle><path d="M12 11.4l1.05 2.1 2.35.34-1.7 1.65.4 2.35L12 16.8l-2.1 1.04.4-2.35-1.7-1.65 2.35-.34Z" fill="#fff" opacity=".92"></path></svg>`,
  "tool-slider":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="tool-slider-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient></defs><rect x="4" y="7" width="16" height="1.8" rx=".9" fill="url(#tool-slider-gb)" opacity=".35"></rect><rect x="4" y="11.1" width="16" height="1.8" rx=".9" fill="url(#tool-slider-gb)" opacity=".35"></rect><rect x="4" y="15.2" width="16" height="1.8" rx=".9" fill="url(#tool-slider-gb)" opacity=".35"></rect><circle cx="9" cy="7.9" r="2.6" fill="url(#tool-slider-gb)"></circle><circle cx="15" cy="12" r="2.6" fill="url(#tool-slider-gb)"></circle><circle cx="7.5" cy="16.1" r="2.6" fill="url(#tool-slider-gb)"></circle></svg>`,
  "tool-lungs":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="tool-lungs-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><rect x="11.1" y="3.6" width="1.8" height="6.2" rx=".9" fill="url(#tool-lungs-gt)"></rect><path d="M11 9.2c-.4 2-2.4 2.9-3.5 4.5-1 1.5-1.4 3.5-1.2 5.3.1 1 1.2 1.5 2 .9 1.6-1.2 2.7-3 2.7-5Z" fill="url(#tool-lungs-gt)"></path><path d="M13 9.2c.4 2 2.4 2.9 3.5 4.5 1 1.5 1.4 3.5 1.2 5.3-.1 1-1.2 1.5-2 .9-1.6-1.2-2.7-3-2.7-5Z" fill="url(#tool-lungs-gt)"></path></svg>`,
  "zen-tree":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="zen-tree-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient></defs><rect x="10.9" y="12.5" width="2.2" height="8" rx="1" fill="#7A4A28"></rect><circle cx="12" cy="9" r="5.6" fill="url(#zen-tree-gg)"></circle><circle cx="8.3" cy="11.4" r="3.5" fill="url(#zen-tree-gg)"></circle><circle cx="15.7" cy="11.4" r="3.5" fill="url(#zen-tree-gg)"></circle></svg>`,
  "zen-stop":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="zen-stop-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient></defs><rect x="6" y="6" width="12" height="12" rx="3.2" fill="url(#zen-stop-gre)"></rect></svg>`,
  "noise-white":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="noise-white-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D6DCE6"></stop><stop offset="1" stop-color="#9AA6B8"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#noise-white-ggr)"></circle><rect x="7.5" y="9.5" width="1.5" height="5" rx=".75" fill="#fff"></rect><rect x="10" y="8" width="1.5" height="8" rx=".75" fill="#fff"></rect><rect x="12.5" y="8" width="1.5" height="8" rx=".75" fill="#fff"></rect><rect x="15" y="9.5" width="1.5" height="5" rx=".75" fill="#fff"></rect></svg>`,
  "noise-brown":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="noise-brown-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#noise-brown-gbr)"></circle><rect x="7.5" y="9.5" width="1.5" height="5" rx=".75" fill="#fff" opacity=".95"></rect><rect x="10" y="8" width="1.5" height="8" rx=".75" fill="#fff" opacity=".95"></rect><rect x="12.5" y="8" width="1.5" height="8" rx=".75" fill="#fff" opacity=".95"></rect><rect x="15" y="9.5" width="1.5" height="5" rx=".75" fill="#fff" opacity=".95"></rect></svg>`,
  "freq-note":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="freq-note-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><rect x="13" y="5" width="1.9" height="10.6" rx=".95" fill="url(#freq-note-gt)"></rect><ellipse cx="11" cy="15.8" rx="3" ry="2.3" fill="url(#freq-note-gt)" transform="rotate(-18 11 15.8)"></ellipse><path d="M14.9 5.2c2.3.5 3.7 1.9 3.7 4" fill="none" stroke="url(#freq-note-gt)" stroke-width="1.8" stroke-linecap="round"></path></svg>`,
  "freq-notes":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="freq-notes-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><rect x="8.6" y="6" width="1.6" height="10" rx=".8" fill="url(#freq-notes-gt)"></rect><rect x="16" y="5" width="1.6" height="11" rx=".8" fill="url(#freq-notes-gt)"></rect><path d="M9.4 6.4 16.8 5" fill="none" stroke="url(#freq-notes-gt)" stroke-width="2.2" stroke-linecap="round"></path><ellipse cx="7.6" cy="16.2" rx="2.7" ry="2.1" fill="url(#freq-notes-gt)"></ellipse><ellipse cx="15" cy="15.2" rx="2.7" ry="2.1" fill="url(#freq-notes-gt)"></ellipse></svg>`,
  "freq-binaural":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="freq-binaural-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient></defs><path d="M5 14v-1.5a7 7 0 0 1 14 0V14" fill="none" stroke="url(#freq-binaural-gp)" stroke-width="2" stroke-linecap="round"></path><rect x="3.4" y="13.2" width="3.6" height="6.4" rx="1.7" fill="url(#freq-binaural-gp)"></rect><rect x="17" y="13.2" width="3.6" height="6.4" rx="1.7" fill="url(#freq-binaural-gp)"></rect></svg>`,
  "mix-18":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="mix-18-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient></defs><circle cx="12" cy="12" r="9.2" fill="url(#mix-18-gre)"></circle><text x="12" y="15.4" font-family="Figtree,sans-serif" font-size="9.2" font-weight="800" fill="#fff" text-anchor="middle">18</text></svg>`,
  "mix-flag":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="mix-flag-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient></defs><rect x="5.4" y="3" width="2.1" height="18" rx="1.05" fill="url(#mix-flag-gre)"></rect><path d="M7.5 4h9.6l-2.3 3.3 2.3 3.3H7.5Z" fill="url(#mix-flag-gre)"></path></svg>`,
  "ref-crystal":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="ref-crystal-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient></defs><path d="M6.6 19.2h10.8l-1.3 1.6a1.2 1.2 0 0 1-.92.43H8.82a1.2 1.2 0 0 1-.92-.43Z" fill="url(#ref-crystal-gp)"></path><circle cx="12" cy="10.6" r="6.4" fill="url(#ref-crystal-gp)"></circle><path d="M9 8.4a3.6 3.6 0 0 1 3-1.8" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity=".85"></path><circle cx="9.7" cy="12.6" r="1" fill="#fff" opacity=".7"></circle></svg>`,
  "ref-shuffle":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="ref-shuffle-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient></defs><path d="M3.5 7h3.2c1.15 0 1.95.55 2.7 1.55l4.3 5.9c.6.8 1.25 1.35 2.3 1.35h1.8" fill="none" stroke="url(#ref-shuffle-gb)" stroke-width="2" stroke-linecap="round"></path><path d="M3.5 17h3.2c1.15 0 1.95-.55 2.7-1.55" fill="none" stroke="url(#ref-shuffle-gb)" stroke-width="2" stroke-linecap="round"></path><path d="M14.5 8.55c.7-.95 1.35-1.55 2.5-1.55h1.8" fill="none" stroke="url(#ref-shuffle-gb)" stroke-width="2" stroke-linecap="round"></path><path d="M16.8 4.6 20.4 7l-3.6 2.4Z" fill="url(#ref-shuffle-gb)"></path><path d="M16.8 14.6 20.4 17l-3.6 2.4Z" fill="url(#ref-shuffle-gb)"></path></svg>`,
  "ref-eye":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="ref-eye-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><path d="M2.5 12S6 6.5 12 6.5 21.5 12 21.5 12 18 17.5 12 17.5 2.5 12 2.5 12Z" fill="url(#ref-eye-gt)"></path><circle cx="12" cy="12" r="3.3" fill="#fff" opacity=".95"></circle><circle cx="12" cy="12" r="1.6" fill="#16324a"></circle></svg>`,
  "dia-notebook":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="dia-notebook-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><rect x="5.5" y="3.5" width="13" height="17" rx="2.4" fill="url(#dia-notebook-gt)"></rect><rect x="4" y="6" width="2.6" height="2.4" rx=".6" fill="#fff" opacity=".55"></rect><rect x="4" y="10.8" width="2.6" height="2.4" rx=".6" fill="#fff" opacity=".55"></rect><rect x="4" y="15.6" width="2.6" height="2.4" rx=".6" fill="#fff" opacity=".55"></rect><rect x="9" y="7.5" width="6.5" height="1.5" rx=".75" fill="#fff" opacity=".9"></rect><rect x="9" y="11.2" width="6.5" height="1.5" rx=".75" fill="#fff" opacity=".9"></rect><rect x="9" y="14.9" width="4.5" height="1.5" rx=".75" fill="#fff" opacity=".9"></rect></svg>`,
  "dia-mic":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="dia-mic-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient></defs><rect x="9" y="3" width="6" height="11" rx="3" fill="url(#dia-mic-gp)"></rect><path d="M6.5 11.5a5.5 5.5 0 0 0 11 0" fill="none" stroke="url(#dia-mic-gp)" stroke-width="1.8" stroke-linecap="round"></path><rect x="11" y="17" width="2" height="3.4" rx="1" fill="url(#dia-mic-gp)"></rect><rect x="8.5" y="19.8" width="7" height="1.8" rx=".9" fill="url(#dia-mic-gp)"></rect></svg>`,
  "dia-trash":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="dia-trash-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient></defs><path d="M6.5 7.5h11l-.9 11.4a2 2 0 0 1-2 1.85H9.4a2 2 0 0 1-2-1.85Z" fill="url(#dia-trash-ggr)"></path><rect x="5" y="5.4" width="14" height="2.4" rx="1.2" fill="url(#dia-trash-ggr)"></rect><rect x="9.5" y="3.2" width="5" height="2.3" rx="1" fill="url(#dia-trash-ggr)"></rect><rect x="9.4" y="10" width="1.4" height="7" rx=".7" fill="#fff" opacity=".85"></rect><rect x="13.2" y="10" width="1.4" height="7" rx=".7" fill="#fff" opacity=".85"></rect></svg>`,
  "dia-tempo":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="dia-tempo-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient></defs><rect x="6" y="3.2" width="12" height="2.2" rx="1.1" fill="url(#dia-tempo-ga)"></rect><rect x="6" y="18.6" width="12" height="2.2" rx="1.1" fill="url(#dia-tempo-ga)"></rect><path d="M7.5 5.4h9c0 3-3 4.2-3 6.6 0 2.4 3 3.6 3 6.6h-9c0-3 3-4.2 3-6.6 0-2.4-3-3.6-3-6.6Z" fill="url(#dia-tempo-ga)" opacity=".5"></path><path d="M9.3 17.4c0-1.7 2.7-2.5 2.7-2.5s2.7.8 2.7 2.5Z" fill="#fff" opacity=".9"></path></svg>`,
  "prog-star":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="prog-star-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient></defs><path d="M12 3.2l2.6 5.3 5.8.85-4.2 4.1 1 5.8L12 16.9l-5.2 2.75 1-5.8-4.2-4.1 5.8-.85Z" fill="url(#prog-star-gye)"></path></svg>`,
  "prog-empty":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="prog-empty-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient></defs><path d="M5 12.5 7.5 5.5h9L19 12.5v4.2a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2Z" fill="url(#prog-empty-ggr)"></path><path d="M5 12.5h4l1 2h4l1-2h4" fill="none" stroke="#fff" stroke-width="1.4" opacity=".92" stroke-linejoin="round" stroke-linecap="round"></path></svg>`,
  "prog-money":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="prog-money-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient></defs><rect x="3.5" y="7" width="17" height="10" rx="2.4" fill="url(#prog-money-gg)"></rect><circle cx="12" cy="12" r="2.6" fill="#fff" opacity=".92"></circle><circle cx="6.2" cy="12" r="1" fill="#fff" opacity=".7"></circle><circle cx="17.8" cy="12" r="1" fill="#fff" opacity=".7"></circle></svg>`,
  "cfg-metas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-metas-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-metas-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-metas-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-metas-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-metas-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-metas-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-metas-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-metas-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-metas-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-metas-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-metas-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-metas-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-metas-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-metas-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-metas-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-metas-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-metas-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <rect x="5" y="4.5" width="14" height="16" rx="2.6" fill="url(#cfg-metas-gg)"></rect><rect x="8.6" y="3" width="6.8" height="3.4" rx="1.4" fill="url(#cfg-metas-gg2)"></rect><g fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".92"><path d="M8.5 11l1.4 1.4 2.4-2.6"></path><path d="M14.6 11.2h2.1"></path><path d="M8.5 15.4l1.4 1.4 2.4-2.6"></path><path d="M14.6 15.6h2.1"></path></g> </svg>`,
  "cfg-pin":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-pin-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-pin-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-pin-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-pin-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-pin-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-pin-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-pin-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-pin-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-pin-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-pin-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-pin-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-pin-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-pin-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-pin-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-pin-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-pin-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-pin-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <rect x="5" y="10.5" width="14" height="9.6" rx="2.6" fill="url(#cfg-pin-ggr)"></rect><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" fill="none" stroke="url(#cfg-pin-ggr)" stroke-width="2.2"></path><circle cx="12" cy="14.6" r="1.6" fill="#fff"></circle><rect x="11.2" y="15.4" width="1.6" height="2.6" rx=".8" fill="#fff"></rect> </svg>`,
  "cfg-notif":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-notif-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-notif-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-notif-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-notif-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-notif-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-notif-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-notif-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-notif-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-notif-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-notif-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-notif-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-notif-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-notif-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-notif-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-notif-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-notif-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-notif-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5Z" fill="url(#cfg-notif-ga)"></path><path d="M9.8 19.2a2.2 2.2 0 0 0 4.4 0" fill="url(#cfg-notif-ga)"></path> </svg>`,
  "cfg-tema":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-tema-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-tema-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-tema-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-tema-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-tema-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-tema-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-tema-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-tema-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-tema-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-tema-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-tema-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-tema-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-tema-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-tema-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-tema-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-tema-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-tema-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="4.4" fill="url(#cfg-tema-ga)"></circle><g stroke="url(#cfg-tema-ga)" stroke-width="2" stroke-linecap="round"><path d="M12 3v2.4"></path><path d="M12 18.6V21"></path><path d="M3 12h2.4"></path><path d="M18.6 12H21"></path><path d="M5.6 5.6 7.3 7.3"></path><path d="M16.7 16.7 18.4 18.4"></path><path d="M18.4 5.6 16.7 7.3"></path><path d="M7.3 16.7 5.6 18.4"></path></g> </svg>`,
  "cfg-plano":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-plano-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-plano-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-plano-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-plano-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-plano-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-plano-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-plano-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-plano-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-plano-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-plano-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-plano-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-plano-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-plano-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-plano-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-plano-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-plano-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-plano-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M12 2.8 4.5 5.5a1 1 0 0 0-.66.94v5c0 5 3.3 8.3 7.8 9.96a1.1 1.1 0 0 0 .72 0c4.5-1.66 7.8-4.96 7.8-9.96v-5A1 1 0 0 0 19.5 5.5Z" fill="url(#cfg-plano-gb)"></path><path d="M12 16s-3.4-2.1-3.4-4.4a1.8 1.8 0 0 1 3.4-.9 1.8 1.8 0 0 1 3.4.9C15.4 13.9 12 16 12 16Z" fill="#fff" opacity=".92"></path> </svg>`,
  "cfg-backup":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-backup-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-backup-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-backup-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-backup-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-backup-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-backup-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-backup-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-backup-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-backup-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-backup-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-backup-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-backup-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-backup-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-backup-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-backup-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-backup-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-backup-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M7 17.5h10a3.5 3.5 0 0 0 .4-6.96 5 5 0 0 0-9.5-1.2A3.8 3.8 0 0 0 7 17.5Z" fill="url(#cfg-backup-gb)"></path><path d="M12 15.4v-4.2M10 13l2-2 2 2" fill="none" stroke="#fff" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
  "cfg-restore":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-restore-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-restore-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-restore-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-restore-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-restore-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-restore-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-restore-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-restore-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-restore-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-restore-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-restore-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-restore-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-restore-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-restore-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-restore-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-restore-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-restore-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M4.5 13.5h3.2l1.2 1.8h6.2l1.2-1.8h3.2v4A2.5 2.5 0 0 1 17 20H7a2.5 2.5 0 0 1-2.5-2.5Z" fill="url(#cfg-restore-gg)"></path><path d="M12 3.6v7.4M8.8 7.8 12 11l3.2-3.2" fill="none" stroke="url(#cfg-restore-gg2)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
  "cfg-exportar":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-exportar-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-exportar-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-exportar-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-exportar-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-exportar-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-exportar-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-exportar-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-exportar-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-exportar-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-exportar-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-exportar-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-exportar-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-exportar-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-exportar-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-exportar-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-exportar-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-exportar-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M4.5 13.5h3.2l1.2 1.8h6.2l1.2-1.8h3.2v4A2.5 2.5 0 0 1 17 20H7a2.5 2.5 0 0 1-2.5-2.5Z" fill="url(#cfg-exportar-gt)"></path><path d="M12 11V3.8M8.8 7 12 3.8 15.2 7" fill="none" stroke="url(#cfg-exportar-gt)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
  "cfg-pacientes":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-pacientes-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-pacientes-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-pacientes-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-pacientes-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-pacientes-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-pacientes-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-pacientes-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-pacientes-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-pacientes-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-pacientes-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-pacientes-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-pacientes-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-pacientes-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-pacientes-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-pacientes-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-pacientes-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-pacientes-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <circle cx="9" cy="8.5" r="3.2" fill="url(#cfg-pacientes-gb)"></circle><path d="M3.5 19c0-3.2 2.5-5.2 5.5-5.2s5.5 2 5.5 5.2a.8.8 0 0 1-.8.8H4.3a.8.8 0 0 1-.8-.8Z" fill="url(#cfg-pacientes-gb)"></path><circle cx="16.2" cy="9" r="2.6" fill="url(#cfg-pacientes-gbd)" opacity=".88"></circle><path d="M14.6 13.7c.5-.13 1-.2 1.6-.2 3 0 5 1.8 5 4.8a.7.7 0 0 1-.7.7h-3.2" fill="url(#cfg-pacientes-gbd)" opacity=".88"></path> </svg>`,
  "cfg-sair":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="cfg-sair-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="cfg-sair-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="cfg-sair-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="cfg-sair-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="cfg-sair-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="cfg-sair-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="cfg-sair-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="cfg-sair-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="cfg-sair-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="cfg-sair-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="cfg-sair-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="cfg-sair-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="cfg-sair-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="cfg-sair-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="cfg-sair-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="cfg-sair-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="cfg-sair-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M11 4.5H6.5A1.5 1.5 0 0 0 5 6v12a1.5 1.5 0 0 0 1.5 1.5H11" fill="none" stroke="url(#cfg-sair-gre)" stroke-width="2.1" stroke-linecap="round"></path><path d="M15 8.4 18.6 12 15 15.6M9.6 12h9" fill="none" stroke="url(#cfg-sair-gre)" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
  "crise-sos":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="crise-sos-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="crise-sos-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="crise-sos-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="crise-sos-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="crise-sos-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="crise-sos-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="crise-sos-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="crise-sos-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="crise-sos-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="crise-sos-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="crise-sos-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="crise-sos-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="crise-sos-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="crise-sos-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="crise-sos-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="crise-sos-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="crise-sos-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="9" fill="url(#crise-sos-gre)"></circle><circle cx="12" cy="12" r="3.4" fill="#fff"></circle><g fill="#fff" opacity=".92"><path d="M10.9 3.4h2.2v4.4h-2.2Z"></path><path d="M10.9 16.2h2.2v4.4h-2.2Z"></path><path d="M3.4 10.9h4.4v2.2H3.4Z"></path><path d="M16.2 10.9h4.4v2.2h-4.4Z"></path></g> </svg>`,
  "crise-ambulancia":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="crise-ambulancia-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="crise-ambulancia-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="crise-ambulancia-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="crise-ambulancia-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="crise-ambulancia-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="crise-ambulancia-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="crise-ambulancia-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="crise-ambulancia-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="crise-ambulancia-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="crise-ambulancia-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="crise-ambulancia-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="crise-ambulancia-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="crise-ambulancia-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="crise-ambulancia-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="crise-ambulancia-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="crise-ambulancia-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="crise-ambulancia-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="9" fill="url(#crise-ambulancia-gre)"></circle><g fill="#fff"><rect x="10.4" y="6.5" width="3.2" height="11" rx="1"></rect><rect x="6.5" y="10.4" width="11" height="3.2" rx="1"></rect></g> </svg>`,
  "crise-cvv":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="crise-cvv-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="crise-cvv-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="crise-cvv-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="crise-cvv-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="crise-cvv-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="crise-cvv-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="crise-cvv-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="crise-cvv-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="crise-cvv-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="crise-cvv-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="crise-cvv-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="crise-cvv-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="crise-cvv-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="crise-cvv-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="crise-cvv-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="crise-cvv-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="crise-cvv-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <path d="M12 20.2S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 6.7 4.4 4.4 0 0 1 20.5 8.9C20.5 14.6 12 20.2 12 20.2Z" fill="url(#crise-cvv-gg)"></path><path d="M9.4 9.4c0 2.9 2.3 5.2 5.2 5.2.5 0 .9-.4.9-.9v-1.25c0-.45-.35-.82-.8-.85l-1.1-.1c-.3-.02-.6.1-.8.32l-.45.46a6.2 6.2 0 0 1-1.85-1.85l.46-.45c.22-.2.34-.5.32-.8l-.1-1.1c-.03-.45-.4-.8-.85-.8H10.3c-.5 0-.9.4-.9.9Z" fill="#fff" opacity=".95"></path> </svg>`,
  "crise-mapa":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="crise-mapa-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="crise-mapa-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="crise-mapa-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="crise-mapa-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="crise-mapa-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="crise-mapa-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="crise-mapa-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="crise-mapa-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="crise-mapa-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="crise-mapa-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="crise-mapa-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> <linearGradient id="crise-mapa-gpk" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF9ECF"></stop><stop offset="1" stop-color="#E0509E"></stop></linearGradient> <linearGradient id="crise-mapa-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient> <linearGradient id="crise-mapa-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient> <linearGradient id="crise-mapa-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient> <linearGradient id="crise-mapa-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient> <linearGradient id="crise-mapa-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="9" fill="url(#crise-mapa-gb)"></circle><g fill="none" stroke="#fff" stroke-width="1.5" opacity=".9"><ellipse cx="12" cy="12" rx="4" ry="9"></ellipse><path d="M3.2 9.5h17.6"></path><path d="M3.2 14.5h17.6"></path></g> </svg>`,
  "jogo-abelha":brotoSVG('appicon'),
  "jogo-blocos":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="blq-c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FF8A7A"/><stop offset="1" stop-color="#E0402A"/></linearGradient><linearGradient id="blq-a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FFD96E"/><stop offset="1" stop-color="#FB922E"/></linearGradient><linearGradient id="blq-t" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#5CE3CF"/><stop offset="1" stop-color="#0C9C8C"/></linearGradient><linearGradient id="blq-p" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#B79AF7"/><stop offset="1" stop-color="#6B43D6"/></linearGradient></defs><rect x="3.5" y="12.6" width="5.4" height="5.4" rx="1.1" fill="url(#blq-c)"/><rect x="9.3" y="12.6" width="5.4" height="5.4" rx="1.1" fill="url(#blq-a)"/><rect x="15.1" y="12.6" width="5.4" height="5.4" rx="1.1" fill="url(#blq-t)"/><rect x="9.3" y="6.8" width="5.4" height="5.4" rx="1.1" fill="url(#blq-p)"/><rect x="15.1" y="6.8" width="5.4" height="5.4" rx="1.1" fill="url(#blq-p)" opacity=".5"/></svg>`,
  "jogo-pingpong":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><radialGradient id="pp-pad" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#FF7A6B"/><stop offset="1" stop-color="#C62828"/></radialGradient><linearGradient id="pp-h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#D8B591"/><stop offset="1" stop-color="#7A4A28"/></linearGradient></defs><g transform="rotate(-28 12 12)"><circle cx="10" cy="9" r="6" fill="url(#pp-pad)"/><circle cx="10" cy="9" r="6" fill="none" stroke="rgba(255,255,255,.3)" stroke-width="1"/><rect x="8.7" y="14.4" width="2.6" height="6.6" rx="1.3" fill="url(#pp-h)"/></g><circle cx="18" cy="15.4" r="2.3" fill="#FFE36B"/><circle cx="17.2" cy="14.6" r=".8" fill="#fff" opacity=".85"/></svg>`,
  "jogo-bolhas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><radialGradient id="bo-b" cx="0.35" cy="0.3" r="0.85"><stop offset="0" stop-color="#9BE3FF"/><stop offset="1" stop-color="#2A74E8"/></radialGradient></defs><circle cx="9" cy="14" r="5.2" fill="url(#bo-b)" opacity=".92"/><circle cx="16.6" cy="8.4" r="3.4" fill="url(#bo-b)" opacity=".8"/><circle cx="17.3" cy="16" r="2.4" fill="url(#bo-b)" opacity=".7"/><circle cx="7" cy="11.8" r="1.6" fill="#fff" opacity=".85"/><circle cx="15.4" cy="7.3" r="1" fill="#fff" opacity=".8"/></svg>`,
  "jogo-respiracao":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><radialGradient id="rs-g" cx="0.5" cy="0.5" r="0.5"><stop offset="0" stop-color="#7BE0D2"/><stop offset="1" stop-color="#0C9C8C"/></radialGradient></defs><circle cx="12" cy="12" r="9.5" fill="url(#rs-g)" opacity=".18"/><circle cx="12" cy="12" r="6.6" fill="url(#rs-g)" opacity=".4"/><circle cx="12" cy="12" r="3.6" fill="url(#rs-g)"/><circle cx="10.5" cy="10.5" r="1.1" fill="#fff" opacity=".7"/></svg>`,
  "inicio":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-inicio-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-inicio-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-inicio-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-inicio-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-inicio-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-inicio-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-inicio-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-inicio-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-inicio-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-inicio-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-inicio-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <path d="M12 3.4 3.5 10.9a1.2 1.2 0 0 0-.4.9V19a1.6 1.6 0 0 0 1.6 1.6H19.3A1.6 1.6 0 0 0 20.9 19v-7.2a1.2 1.2 0 0 0-.4-.9L12 3.4Z" fill="url(#btn-inicio-gg)"></path> <path d="M12 3.4 3.5 10.9a1.2 1.2 0 0 0-.4.9v.3l8.9-7.86 8.9 7.86v-.3a1.2 1.2 0 0 0-.4-.9L12 3.4Z" fill="#fff" opacity=".28"></path> <path d="M9.6 20.6v-4.2a2.4 2.4 0 0 1 4.8 0v4.2Z" fill="#fff" opacity=".92"></path> </svg>`,
  "jogos":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-jogos-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-jogos-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-jogos-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-jogos-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-jogos-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-jogos-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-jogos-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-jogos-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-jogos-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-jogos-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-jogos-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <path d="M7.6 7.6h8.8a5 5 0 0 1 4.94 4.25l.55 3.75A2.7 2.7 0 0 1 17 17.2l-1.15-1.6a2 2 0 0 0-1.63-.85H9.78a2 2 0 0 0-1.63.85L7 17.2a2.7 2.7 0 0 1-4.93-1.6l.55-3.75A5 5 0 0 1 7.6 7.6Z" fill="url(#btn-jogos-gp)"></path> <path d="M6.4 11.4v3M4.9 12.9h3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" opacity=".92"></path> <circle cx="15.7" cy="11.6" r="1.05" fill="#fff" opacity=".92"></circle> <circle cx="17.5" cy="13.3" r="1.05" fill="#fff" opacity=".92"></circle> </svg>`,
  "registrar":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-registrar-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-registrar-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-registrar-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-registrar-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-registrar-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-registrar-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-registrar-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-registrar-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-registrar-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-registrar-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-registrar-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="9" fill="url(#btn-registrar-gg)"></circle> <path d="M12 7.4v9.2M7.4 12h9.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"></path> </svg>`,
  "reguso":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-reguso-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> </defs> <rect x="5.2" y="3.4" width="13.6" height="17.2" rx="2.6" fill="url(#btn-reguso-g)"></rect> <rect x="5.2" y="3.4" width="3.8" height="17.2" rx="1.6" fill="#0f5c2e" opacity=".35"></rect> <path d="M11.4 8.2h4.6M11.4 11.7h4.6M11.4 15.2h3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"></path> <path d="M6.9 6.6l.9.9 1.6-1.7" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
  "regcompra":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-regcompra-g" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> </defs> <path d="M9 7.2V6.6a3 3 0 0 1 6 0v.6" fill="none" stroke="#0C9C8C" stroke-width="1.8" stroke-linecap="round"></path> <path d="M6.3 7.2h11.4a1 1 0 0 1 1 1.08l-.86 10.4A2 2 0 0 1 15.86 20.5H8.14a2 2 0 0 1-1.99-1.82L5.3 8.28A1 1 0 0 1 6.3 7.2Z" fill="url(#btn-regcompra-g)"></path> <path d="M9.4 11.2c0 1.7 1.15 2.9 2.6 2.9s2.6-1.2 2.6-2.9" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"></path> </svg>`,
  "fin-gasto":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <circle cx="12" cy="12" r="9" fill="#EA5A45"></circle> <circle cx="12" cy="12" r="9" fill="#F0402A" opacity=".28"></circle> <path d="M14.3 9.6c0-1.1-1-1.9-2.3-1.9s-2.3.8-2.3 1.8c0 1.1.9 1.6 2.3 1.9 1.4.3 2.4.8 2.4 2 0 1.1-1 1.9-2.4 1.9s-2.4-.8-2.4-2" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path> <path d="M12 6.2v11.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"></path> </svg>`,
  "fin-eco":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <circle cx="12" cy="13.4" r="7.8" fill="#3BB365"></circle> <circle cx="12" cy="13.4" r="7.8" fill="#177038" opacity=".22"></circle> <path d="M12 14.4c0-2.5 1.1-4.6 3.8-4.9-.2 2.6-1.5 4.4-3.8 4.9Z" fill="#fff" opacity=".95"></path> <path d="M12 14.4c0-1.9-.85-3.5-3-3.8.1 2.1 1 3.5 3 3.8Z" fill="#fff" opacity=".75"></path> <path d="M12 14.2v3.6" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"></path> </svg>`,
  "financas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <rect x="3.4" y="6.2" width="17.2" height="12.4" rx="2.8" fill="#12B5A3"></rect> <rect x="3.4" y="6.2" width="17.2" height="12.4" rx="2.8" fill="#0C9C8C" opacity=".3"></rect> <path d="M3.6 8.6a2.6 2.6 0 0 1 2.6-2.5h9.4c-.4-1.3-1.8-2-3.1-1.65L5.2 6.25" fill="#0a7d70" opacity=".5"></path> <rect x="13.8" y="10.6" width="6.8" height="4.2" rx="1.3" fill="#0a6b62"></rect> <circle cx="16.6" cy="12.7" r="1.1" fill="#fff"></circle> </svg>`,
  "agenda":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-agenda-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-agenda-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-agenda-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-agenda-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-agenda-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-agenda-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-agenda-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-agenda-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-agenda-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-agenda-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-agenda-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <rect x="3.4" y="5.4" width="17.2" height="15.2" rx="3.4" fill="url(#btn-agenda-gb)"></rect> <path d="M3.4 8.6a3.2 3.2 0 0 1 3.2-3.2h10.8a3.2 3.2 0 0 1 3.2 3.2v.7H3.4Z" fill="url(#btn-agenda-gbd)"></path> <rect x="6.8" y="3" width="2.4" height="4.4" rx="1.2" fill="url(#btn-agenda-gbd)"></rect> <rect x="14.8" y="3" width="2.4" height="4.4" rx="1.2" fill="url(#btn-agenda-gbd)"></rect> <rect x="6.6" y="12" width="3" height="3" rx="1" fill="#fff" opacity=".92"></rect> <rect x="10.5" y="12" width="3" height="3" rx="1" fill="#fff" opacity=".6"></rect> <rect x="14.4" y="12" width="3" height="3" rx="1" fill="#fff" opacity=".6"></rect> <rect x="6.6" y="15.8" width="3" height="3" rx="1" fill="#fff" opacity=".6"></rect> <rect x="10.5" y="15.8" width="3" height="3" rx="1" fill="#fff" opacity=".92"></rect> </svg>`,
  "progresso":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-progresso-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-progresso-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-progresso-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-progresso-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-progresso-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-progresso-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-progresso-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-progresso-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-progresso-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-progresso-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-progresso-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.6" fill="url(#btn-progresso-gt)"></rect> <rect x="3.4" y="3.4" width="17.2" height="8.6" rx="4.6" fill="#fff" opacity=".14"></rect> <rect x="6.6" y="12.4" width="2.6" height="4.8" rx="1.3" fill="#fff" opacity=".92"></rect> <rect x="10.7" y="9.4" width="2.6" height="7.8" rx="1.3" fill="#fff" opacity=".92"></rect> <rect x="14.8" y="6.8" width="2.6" height="10.4" rx="1.3" fill="#fff" opacity=".92"></rect> </svg>`,
  "reflexoes":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-reflexoes-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-reflexoes-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-reflexoes-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-reflexoes-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-reflexoes-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-reflexoes-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-reflexoes-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-reflexoes-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-reflexoes-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-reflexoes-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-reflexoes-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <g transform="rotate(45 12 12)"> <rect x="9" y="3.6" width="6" height="11.2" rx="1.2" fill="url(#btn-reflexoes-ga)"></rect> <rect x="9" y="3.6" width="6" height="2.6" rx="1.2" fill="#fff" opacity=".32"></rect> <path d="M9 14.8h6l-3 4.6Z" fill="url(#btn-reflexoes-ga)"></path> <path d="M10.8 17.2h2.4L12 19.4Z" fill="#fff" opacity=".9"></path> </g> </svg>`,
  "config":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-config-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-config-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-config-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-config-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-config-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-config-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-config-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-config-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-config-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-config-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-config-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <g fill="url(#btn-config-ggr)"> <rect x="9.4" y="2.4" width="5.2" height="19.2" rx="2.6"></rect> <rect x="9.4" y="2.4" width="5.2" height="19.2" rx="2.6" transform="rotate(60 12 12)"></rect> <rect x="9.4" y="2.4" width="5.2" height="19.2" rx="2.6" transform="rotate(120 12 12)"></rect> </g> <circle cx="12" cy="12" r="7.2" fill="url(#btn-config-ggr)"></circle> <circle cx="12" cy="12" r="3.1" fill="#fff" opacity=".92"></circle> </svg>`,
  "perfil":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-perfil-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-perfil-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-perfil-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-perfil-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-perfil-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-perfil-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-perfil-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-perfil-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-perfil-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-perfil-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-perfil-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <circle cx="12" cy="8.4" r="4" fill="url(#btn-perfil-gb)"></circle> <path d="M4.6 19.4c0-4 3.3-6.5 7.4-6.5s7.4 2.5 7.4 6.5a1 1 0 0 1-1 1H5.6a1 1 0 0 1-1-1Z" fill="url(#btn-perfil-gb)"></path> <circle cx="12" cy="8.4" r="4" fill="#fff" opacity=".14"></circle> </svg>`,
  "usuario":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-usuario-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-usuario-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-usuario-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-usuario-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-usuario-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-usuario-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-usuario-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-usuario-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-usuario-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-usuario-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-usuario-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <rect x="11" y="12.4" width="2" height="8.2" rx="1" fill="url(#btn-usuario-ggd)"></rect> <path d="M11.6 14.6C11.6 10.4 8.8 7.6 4.6 7.6c-.5 0-.8.3-.8.8 0 4.2 2.8 7 7 7Z" fill="url(#btn-usuario-gg)"></path> <path d="M12.4 13.4C12.4 9.7 14.9 7.2 18.6 7.2c.5 0 .8.3.8.8 0 3.7-2.5 6.2-6.2 6.2Z" fill="url(#btn-usuario-gg2)"></path> </svg>`,
  "profissional":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-profissional-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-profissional-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-profissional-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-profissional-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-profissional-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-profissional-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-profissional-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-profissional-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-profissional-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-profissional-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-profissional-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <rect x="3.4" y="3.4" width="17.2" height="17.2" rx="5" fill="url(#btn-profissional-gb)"></rect> <rect x="3.4" y="3.4" width="17.2" height="8.6" rx="5" fill="#fff" opacity=".14"></rect> <path d="M12 7.6v8.8M7.6 12h8.8" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round"></path> </svg>`,
  "emergencia":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-emergencia-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-emergencia-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-emergencia-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-emergencia-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-emergencia-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-emergencia-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-emergencia-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-emergencia-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-emergencia-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-emergencia-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-emergencia-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <circle cx="12" cy="12" r="9" fill="url(#btn-emergencia-gc)"></circle> <circle cx="12" cy="12" r="9" fill="#fff" opacity="0"></circle> <circle cx="12" cy="12" r="3.4" fill="#fff"></circle> <path d="M10.9 3.2h2.2v4.5h-2.2Z" fill="#fff" opacity=".92"></path> <path d="M10.9 16.3h2.2v4.5h-2.2Z" fill="#fff" opacity=".92"></path> <path d="M3.2 10.9h4.5v2.2H3.2Z" fill="#fff" opacity=".92"></path> <path d="M16.3 10.9h4.5v2.2h-4.5Z" fill="#fff" opacity=".92"></path> </svg>`,
  "misturar":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-misturar-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-misturar-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-misturar-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-misturar-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-misturar-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-misturar-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-misturar-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-misturar-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-misturar-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-misturar-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-misturar-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <path d="M9.2 3.2h5.6a1 1 0 0 1 0 2h-.4v4.1l4.85 8.05A2 2 0 0 1 17.4 20.8H6.6A2 2 0 0 1 4.9 17.35L9.6 9.3V5.2h-.4a1 1 0 0 1 0-2Z" fill="url(#btn-misturar-gt)"></path> <path d="M7.55 14h8.9l1.85 3.05A2 2 0 0 1 16.6 20.8H7.4A2 2 0 0 1 5.7 17.05Z" fill="#fff" opacity=".3"></path> <circle cx="10.6" cy="16.6" r="1" fill="#fff" opacity=".85"></circle> <circle cx="13.4" cy="17.6" r=".75" fill="#fff" opacity=".7"></circle> </svg>`,
  "duvidas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-duvidas-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-duvidas-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-duvidas-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-duvidas-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-duvidas-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-duvidas-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-duvidas-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-duvidas-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-duvidas-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-duvidas-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-duvidas-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <path d="M6.4 4.4h11.2A2.6 2.6 0 0 1 20.2 7v6.2a2.6 2.6 0 0 1-2.6 2.6h-5.1l-4 3.05A.9.9 0 0 1 7.1 18.13V15.8H6.4A2.6 2.6 0 0 1 3.8 13.2V7a2.6 2.6 0 0 1 2.6-2.6Z" fill="url(#btn-duvidas-gg)"></path> <circle cx="8.7" cy="10.1" r="1.15" fill="#fff" opacity=".92"></circle> <circle cx="12" cy="10.1" r="1.15" fill="#fff" opacity=".92"></circle> <circle cx="15.3" cy="10.1" r="1.15" fill="#fff" opacity=".92"></circle> </svg>`,
  "pausa-mente":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-pausa-mente-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-pausa-mente-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-pausa-mente-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-pausa-mente-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-pausa-mente-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <circle cx="12" cy="5.8" r="3" fill="url(#btn-pausa-mente-ga)"></circle> <path d="M12 9.6c-2.5 0-4.6 1.5-5.4 3.7-.3.8-.9 1.2-1.5 1.7-.7.6-1.2 1.3-1.2 2.3 0 1 .8 1.7 1.9 1.7h12.4c1.1 0 1.9-.7 1.9-1.7 0-1-.5-1.7-1.2-2.3-.6-.5-1.2-.9-1.5-1.7C16.6 11.1 14.5 9.6 12 9.6Z" fill="url(#btn-pausa-mente-ga)"></path> <path d="M6.7 18c1.7-1.1 3.4-1.7 5.3-1.7s3.6.6 5.3 1.7" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round" opacity=".5"></path> </svg>`,
  "son-chuva":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-chuva-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient><linearGradient id="son-chuva-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient></defs><path d="M6.4 16.5h10.6a3.5 3.5 0 0 0 .5-6.96 5.2 5.2 0 0 0-9.86-1.2A3.9 3.9 0 0 0 6.4 16.5Z" fill="url(#son-chuva-gb)"></path><g fill="none" stroke="url(#son-chuva-gbd)" stroke-width="1.9" stroke-linecap="round"><path d="M8 18l-.9 2.2"></path><path d="M12 18l-.9 2.2"></path><path d="M16 18l-.9 2.2"></path></g></svg>`,
  "son-oceano":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-oceano-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><g fill="url(#son-oceano-gt)"><path d="M2.5 9.5c1.4-1.6 2.9-1.6 4.3 0 1.4 1.6 2.9 1.6 4.3 0s2.9-1.6 4.3 0 2.9 1.6 4.3 0v3.4c-1.4 1.6-2.9 1.6-4.3 0s-2.9-1.6-4.3 0-2.9 1.6-4.3 0-2.9-1.6-4.3 0Z"></path><path d="M2.5 14.8c1.4-1.6 2.9-1.6 4.3 0 1.4 1.6 2.9 1.6 4.3 0s2.9-1.6 4.3 0 2.9 1.6 4.3 0v3.4c-1.4 1.6-2.9 1.6-4.3 0s-2.9-1.6-4.3 0-2.9 1.6-4.3 0-2.9-1.6-4.3 0Z" opacity=".58"></path></g></svg>`,
  "son-noite":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-noite-gnv" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5A6B80"></stop><stop offset="1" stop-color="#28323F"></stop></linearGradient></defs><path d="M18.5 14.2A7.2 7.2 0 1 1 10 5.6a5.6 5.6 0 0 0 8.5 8.6Z" fill="url(#son-noite-gnv)"></path><circle cx="15.4" cy="6" r=".9" fill="#fff" opacity=".9"></circle><circle cx="18.4" cy="9.2" r=".7" fill="#fff" opacity=".8"></circle></svg>`,
  "son-riacho":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-riacho-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient><linearGradient id="son-riacho-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient><linearGradient id="son-riacho-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient></defs><rect x="2.5" y="18.4" width="19" height="2.9" rx="1.45" fill="url(#son-riacho-gt)"></rect><circle cx="17.2" cy="6.6" r="2.3" fill="url(#son-riacho-ga)"></circle><path d="M2.5 18.6 8 10l3 4 3.2-5 5.3 9.6Z" fill="url(#son-riacho-gg2)"></path></svg>`,
  "son-vento":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-vento-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><g fill="none" stroke="url(#son-vento-gt)" stroke-width="2" stroke-linecap="round"><path d="M3 8.5h8.5a2.6 2.6 0 1 0-2.6-2.6"></path><path d="M3 12.5h12a2.8 2.8 0 1 1-2.8 2.8"></path><path d="M3 16.5h6.5a2.4 2.4 0 1 1-2.4 2.4"></path></g></svg>`,
  "son-floresta":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-floresta-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient><linearGradient id="son-floresta-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient><linearGradient id="son-floresta-gbr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#D8B591"></stop><stop offset="1" stop-color="#7A4A28"></stop></linearGradient></defs><path d="M7.5 3.5 11 9.2H9.2l2 3.4H3.8L5.8 9.2H4Z" fill="url(#son-floresta-gg2)"></path><rect x="6.8" y="12" width="1.4" height="4" rx=".5" fill="url(#son-floresta-gbr)"></rect><path d="M16 6 19 11.2h-1.5l1.7 3.1h-6.4l1.7-3.1H13Z" fill="url(#son-floresta-ggd)"></path><rect x="15.4" y="13.8" width="1.3" height="3.6" rx=".5" fill="url(#son-floresta-gbr)"></rect></svg>`,
  "son-lua":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="son-lua-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient></defs><path d="M20 14A8 8 0 1 1 10.3 4.2 6.4 6.4 0 0 0 20 14Z" fill="url(#son-lua-gye)"></path><circle cx="16.2" cy="5.6" r=".85" fill="#fff" opacity=".85"></circle></svg>`,
  "risco-baixo":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-baixo-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-baixo-gg)"></circle><path d="M7.8 12.2l2.7 2.7L16.2 9.2" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>`,
  "risco-cautela":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-cautela-gye" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFE36B"></stop><stop offset="1" stop-color="#F2B705"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-cautela-gye)"></circle><rect x="10.7" y="6.2" width="2.6" height="7.6" rx="1.3" fill="#6B4E0F"></rect><circle cx="12" cy="16.6" r="1.5" fill="#6B4E0F"></circle></svg>`,
  "risco-inseguro":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-inseguro-gor" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFB264"></stop><stop offset="1" stop-color="#EA580C"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-inseguro-gor)"></circle><rect x="10.7" y="6.2" width="2.6" height="7.6" rx="1.3" fill="#fff"></rect><circle cx="12" cy="16.6" r="1.5" fill="#fff"></circle></svg>`,
  "risco-perigoso":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-perigoso-gre" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FF8A7A"></stop><stop offset="1" stop-color="#D32F2F"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-perigoso-gre)"></circle><rect x="10.7" y="6.2" width="2.6" height="7.6" rx="1.3" fill="#fff"></rect><circle cx="12" cy="16.6" r="1.5" fill="#fff"></circle></svg>`,
  "risco-semdados":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-semdados-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-semdados-ggr)"></circle><path d="M9.8 9.6a2.2 2.2 0 0 1 3.9 1.3c0 1.4-1.7 1.6-1.7 2.8" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"></path><circle cx="12" cy="16.4" r="1.4" fill="#fff"></circle></svg>`,
  "risco-sinergia":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="risco-sinergia-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#risco-sinergia-gp)"></circle><circle cx="10" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.8"></circle><circle cx="14" cy="12" r="3" fill="none" stroke="#fff" stroke-width="1.8"></circle></svg>`,
  "sec-artigos":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-artigos-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient></defs><path d="M12 6.2C10.3 4.9 8 4.2 4.8 4.2a1 1 0 0 0-1 1v11.4a1 1 0 0 0 1 1c3.2 0 5.5.7 7.2 2 1.7-1.3 4-2 7.2-2a1 1 0 0 0 1-1V5.2a1 1 0 0 0-1-1c-3.2 0-5.5.7-7.2 2Z" fill="url(#sec-artigos-gt)"></path><path d="M12 6.2v11.4" fill="none" stroke="#fff" stroke-width="1.4" opacity=".5"></path></svg>`,
  "sec-atividade":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-atividade-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient></defs><rect x="3.6" y="3.6" width="16.8" height="16.8" rx="4.6" fill="url(#sec-atividade-gp)"></rect><g fill="#fff" opacity=".92"><rect x="6.4" y="12.5" width="2.6" height="4.6" rx="1.3"></rect><rect x="10.7" y="9.5" width="2.6" height="7.6" rx="1.3"></rect><rect x="15" y="6.8" width="2.6" height="10.3" rx="1.3"></rect></g></svg>`,
  "sec-cartas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-cartas-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient></defs><rect x="3.5" y="6" width="17" height="12" rx="2.6" fill="url(#sec-cartas-gc)"></rect><path d="M4.6 7.6 12 13l7.4-5.4" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" opacity=".92"></path></svg>`,
  "sec-conquistas":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-conquistas-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient></defs><path d="M8 4h8v4.2a4 4 0 0 1-8 0Z" fill="url(#sec-conquistas-ga)"></path><path d="M8 5H5.6a1 1 0 0 0-1 1.1c.15 2.1 1.7 3.5 3.7 3.5" fill="none" stroke="url(#sec-conquistas-ga)" stroke-width="1.8"></path><path d="M16 5h2.4a1 1 0 0 1 1 1.1c-.15 2.1-1.7 3.5-3.7 3.5" fill="none" stroke="url(#sec-conquistas-ga)" stroke-width="1.8"></path><rect x="11" y="11.8" width="2" height="3.2" fill="url(#sec-conquistas-ga)"></rect><path d="M8.6 20l.8-3.6h5.2l.8 3.6Z" fill="url(#sec-conquistas-ga)"></path></svg>`,
  "sec-insights":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-insights-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient><linearGradient id="sec-insights-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient></defs><path d="M12 3.2a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1.1 2h5a3 3 0 0 1 1.1-2A6 6 0 0 0 12 3.2Z" fill="url(#sec-insights-ga)"></path><rect x="9.6" y="17" width="4.8" height="1.9" rx=".95" fill="url(#sec-insights-ggr)"></rect><rect x="10.4" y="19.3" width="3.2" height="1.6" rx=".8" fill="url(#sec-insights-ggr)"></rect></svg>`,
  "sec-meta":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-meta-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient></defs><circle cx="12" cy="12" r="9" fill="url(#sec-meta-gc)"></circle><circle cx="12" cy="12" r="5.6" fill="#fff" opacity=".92"></circle><circle cx="12" cy="12" r="2.4" fill="url(#sec-meta-gc)"></circle></svg>`,
  "sec-pergunta":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"><defs><linearGradient id="sec-pergunta-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient></defs><path d="M7 6.6a4 4 0 0 1 7.4-.6A3.4 3.4 0 0 1 18 12.5a3.4 3.4 0 0 1-3.3 2.5H8a3.5 3.5 0 0 1-1-6.8Z" fill="url(#sec-pergunta-gb)"></path><circle cx="6.4" cy="17" r="1.5" fill="url(#sec-pergunta-gb)"></circle><circle cx="4" cy="19.6" r="1" fill="url(#sec-pergunta-gb)"></circle><path d="M10.4 8.6a1.8 1.8 0 0 1 3.2 1.1c0 1.2-1.4 1.3-1.4 2.3" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round"></path><circle cx="11.9" cy="13.4" r=".85" fill="#fff"></circle></svg>`,
  "resistencia":`<svg class="appicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <defs> <linearGradient id="btn-resistencia-gg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"></stop><stop offset="1" stop-color="#2DA257"></stop></linearGradient> <linearGradient id="btn-resistencia-gg2" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FCF74"></stop><stop offset="1" stop-color="#1E8F4D"></stop></linearGradient> <linearGradient id="btn-resistencia-ggd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#39B566"></stop><stop offset="1" stop-color="#177038"></stop></linearGradient> <linearGradient id="btn-resistencia-gb" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5FD1F6"></stop><stop offset="1" stop-color="#2A74E8"></stop></linearGradient> <linearGradient id="btn-resistencia-gbd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#2E92E6"></stop><stop offset="1" stop-color="#1E5AC4"></stop></linearGradient> <linearGradient id="btn-resistencia-gt" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#5CE3CF"></stop><stop offset="1" stop-color="#0C9C8C"></stop></linearGradient> <linearGradient id="btn-resistencia-gp" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B79AF7"></stop><stop offset="1" stop-color="#6B43D6"></stop></linearGradient> <linearGradient id="btn-resistencia-gpd" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#9067ED"></stop><stop offset="1" stop-color="#5326BE"></stop></linearGradient> <linearGradient id="btn-resistencia-gc" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA470"></stop><stop offset="1" stop-color="#F0402A"></stop></linearGradient> <linearGradient id="btn-resistencia-ga" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFDD6E"></stop><stop offset="1" stop-color="#FB922E"></stop></linearGradient> <linearGradient id="btn-resistencia-ggr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#AEB7C6"></stop><stop offset="1" stop-color="#5E6B80"></stop></linearGradient> </defs> <path d="M12 2.8 4.5 5.5a1 1 0 0 0-.66.94v5c0 5 3.3 8.3 7.8 9.96a1.1 1.1 0 0 0 .72 0c4.5-1.66 7.8-4.96 7.8-9.96v-5A1 1 0 0 0 19.5 5.5L12 2.8Z" fill="url(#btn-resistencia-gp)"></path> <path d="M12 2.8 4.5 5.5a1 1 0 0 0-.66.94v5c0 .2 0 .4.02.6C5.9 7.8 8.7 6.4 12 6.4s6.1 1.4 8.14 5.64c.02-.2.02-.4.02-.6v-5A1 1 0 0 0 19.5 5.5L12 2.8Z" fill="#fff" opacity=".2"></path> <path d="M8.8 12.1 11 14.3l4.2-4.4" fill="none" stroke="#fff" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round"></path> </svg>`,
};
function icon(nome){return ICONS[nome]?uniqSvgIds(ICONS[nome]):"";}
// Torna os IDs de gradiente/clip únicos por instância. Sem isso, o mesmo ícone
// usado em dois lugares (ex.: Reflexões na aba e na barra) tem IDs iguais e o
// Android/WebView pinta só o primeiro, deixando o segundo "sem preenchimento".
// contador numa propriedade da própria função (função é "hoisted", sem TDZ) —
// assim uniqSvgIds pode ser chamada em qualquer ponto da inicialização.
function uniqSvgIds(svg){
  uniqSvgIds._n=(uniqSvgIds._n||0)+1;const s='_u'+uniqSvgIds._n;
  return svg
    .replace(/id="([^"]+)"/g,'id="$1'+s+'"')
    .replace(/url\(#([^")]+)\)/g,'url(#$1'+s+')')
    .replace(/(xlink:href|href)="#([^"]+)"/g,'$1="#$2'+s+'"');
}
function aplicarIcones(root){(root||document).querySelectorAll('[data-icon]').forEach(el=>{const n=el.getAttribute('data-icon');if(n&&ICONS[n]&&!el.dataset.iconDone){el.innerHTML=uniqSvgIds(ICONS[n]);el.dataset.iconDone='1';}});}
document.addEventListener('DOMContentLoaded',()=>{aplicarIcones();try{const awb=document.getElementById('aw-broto');if(awb&&!awb.dataset.done&&typeof brotoSVG==='function'){awb.innerHTML=brotoSVG();awb.dataset.done='1';}}catch(e){}});
/* ═══ ícones de substâncias (v16) ═══ */
const SUBICONS={
  "alcool":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#FFD98A" d="M6 8h10v9.5a3.5 3.5 0 0 1-3.5 3.5h-3A3.5 3.5 0 0 1 6 17.5Z"></path><path fill="#E0922A" d="M16 9.5h1.3A3.2 3.2 0 0 1 17.3 16H16v-2.4h1.1a.8.8 0 0 0 0-1.6H16Z"></path><path fill="#E0922A" d="M5.6 8.2a2.4 2.4 0 0 1 .5-4.55A2.9 2.9 0 0 1 11 2.3a2.9 2.9 0 0 1 4.9 1.35 2.4 2.4 0 0 1 .5 4.55Z"></path> </svg>`,
  "cannabis":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#A7D8A0" d="M12 21c-.4-2.2-.9-3.8-1.7-5 .4-2.3.2-4.6-.6-6.9C8.5 6 10.4 4 12 2c1.6 2 3.5 4 2.3 7.1-.8 2.3-1 4.6-.6 6.9-.8 1.2-1.3 2.8-1.7 5Z"></path><path fill="#A7D8A0" d="M12 16.5c-1.6-1-3-1.6-4.4-1.8 1-1.3 1.6-2.7 1.8-4.5-2 .9-4 1.1-6.1.7 1.7 1.6 2.8 3.3 3.4 5.4 1.4.5 3.1 1 5.3 1.2Z"></path><path fill="#A7D8A0" d="M12 16.5c1.6-1 3-1.6 4.4-1.8-1-1.3-1.6-2.7-1.8-4.5 2 .9 4 1.1 6.1.7-1.7 1.6-2.8 3.3-3.4 5.4-1.4.5-3.1 1-5.3 1.2Z"></path><path fill="#3E9E4D" d="M11.4 21h1.2l-.3-5.5h-.6Z"></path> </svg>`,
  "tabaco":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <rect fill="#D7D1C4" x="3" y="13" width="13" height="4" rx="1.2"></rect><path fill="#C75A3C" d="M16 13h3.2a1.4 1.4 0 0 1 1.4 1.4v1.2a1.4 1.4 0 0 1-1.4 1.4H16Z"></path><path fill="#C75A3C" d="M3 13h1.6v4H3Z"></path><path fill="none" stroke="#C75A3C" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M7.5 9.5c1-.8 1-1.8 0-2.6M11 9.5c1-.8 1-1.8 0-2.6"></path> </svg>`,
  "cocaina":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#BCD9F5" d="M7 7h10v11a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18Z"></path><path fill="#3A7BD5" d="M6.2 4.2h11.6a.9.9 0 0 1 .9.9v1a.9.9 0 0 1-.9.9H6.2a.9.9 0 0 1-.9-.9v-1a.9.9 0 0 1 .9-.9Z"></path><path fill="#3A7BD5" d="M10.8 4.2h2.4V7h-2.4Z"></path><circle fill="#3A7BD5" cx="10" cy="13" r="1"></circle><circle fill="#3A7BD5" cx="13.6" cy="15.4" r="1"></circle><circle fill="#3A7BD5" cx="11.4" cy="16.8" r=".8"></circle> </svg>`,
  "crack":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#E7CFA0" d="M8 5h8l4 6-8 9-8-9Z"></path><path fill="#B0792F" d="m8 5 4 6-2.5 9-5.5-9Z"></path><path fill="#B0792F" d="M12 11h8l-8 9Z" opacity=".55"></path> </svg>`,
  "mdma":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <circle fill="#F4B0D0" cx="12" cy="12" r="8.5"></circle><circle fill="#C23A87" cx="9.3" cy="10.4" r="1.15"></circle><circle fill="#C23A87" cx="14.7" cy="10.4" r="1.15"></circle><path fill="none" stroke="#C23A87" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M8.6 13.7a3.7 3.7 0 0 0 6.8 0"></path> </svg>`,
  "lsd":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <rect fill="#C9B8F2" x="4.5" y="4.5" width="15" height="15" rx="2.6"></rect><circle fill="#7C4DD6" cx="12" cy="12" r="2.4"></circle><circle fill="#7C4DD6" cx="8" cy="4.5" r="1"></circle><circle fill="#7C4DD6" cx="12" cy="4.5" r="1"></circle><circle fill="#7C4DD6" cx="16" cy="4.5" r="1"></circle><circle fill="#7C4DD6" cx="8" cy="19.5" r="1"></circle><circle fill="#7C4DD6" cx="12" cy="19.5" r="1"></circle><circle fill="#7C4DD6" cx="16" cy="19.5" r="1"></circle><circle fill="#7C4DD6" cx="4.5" cy="8" r="1"></circle><circle fill="#7C4DD6" cx="4.5" cy="12" r="1"></circle><circle fill="#7C4DD6" cx="4.5" cy="16" r="1"></circle><circle fill="#7C4DD6" cx="19.5" cy="8" r="1"></circle><circle fill="#7C4DD6" cx="19.5" cy="12" r="1"></circle><circle fill="#7C4DD6" cx="19.5" cy="16" r="1"></circle> </svg>`,
  "cogumelo":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#F2B0A8" d="M9.6 12h4.8v6.5a2.4 2.4 0 0 1-4.8 0Z"></path><path fill="#D8453B" d="M4 12a8 8 0 0 1 16 0 1 1 0 0 1-1 1H5a1 1 0 0 1-1-1Z"></path><circle fill="#F2B0A8" cx="9" cy="9" r="1.1"></circle><circle fill="#F2B0A8" cx="14.4" cy="8.4" r="1.3"></circle><circle fill="#F2B0A8" cx="12" cy="10.8" r=".9"></circle> </svg>`,
  "ketamina":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#9FE0D6" d="M8 8h8v10.5a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 18.5Z"></path><path fill="#0E9C8E" d="M8 14h8v4.5a2.5 2.5 0 0 1-2.5 2.5h-3A2.5 2.5 0 0 1 8 18.5Z"></path><path fill="#0E9C8E" d="M8.6 4h6.8a1 1 0 0 1 1 1v2.2a1 1 0 0 1-1 1H8.6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"></path> </svg>`,
  "opioide":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#FFC79E" d="M7 8h10v10.5a2.5 2.5 0 0 1-2.5 2.5h-5A2.5 2.5 0 0 1 7 18.5Z"></path><path fill="#E0662A" d="M7.6 4h8.8a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1H7.6a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z"></path><path fill="#E0662A" d="M11 11.5h2v2h2v2h-2v2h-2v-2H9v-2h2Z"></path> </svg>`,
  "benzo":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <circle fill="#C2C9F2" cx="12" cy="12" r="8.5"></circle><path fill="#4F59D0" d="M12 3.5a8.5 8.5 0 0 0 0 17Z"></path><path fill="none" stroke="#C2C9F2" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M12 4.2v15.6"></path> </svg>`,
  "cafeina":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#D8B591" d="M4.5 10h11v3.5a5.5 5.5 0 0 1-11 0Z"></path><path fill="#7A4A28" d="M15.5 10.6H17a2.6 2.6 0 0 1 0 5.2h-1.5Z"></path><path fill="none" stroke="#7A4A28" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" d="M7.5 6.6c.8-.7.8-1.5 0-2.2M11 6.6c.8-.7.8-1.5 0-2.2"></path> </svg>`,
  "ayahuasca":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <path fill="#CBB089" d="M5 10h12v3.5a6 6 0 0 1-12 0Z"></path><path fill="#CBB089" d="M17 10.6h1.4a2.6 2.6 0 0 1 0 5.2H16Z"></path><path fill="#5C7A3A" d="M11 9.8C11 7 8.8 4.8 6 4.8c0 2.8 2.2 5 5 5Z"></path><path fill="#5C7A3A" d="M11 9.4C11 7 13 5 15.6 5c0 2.4-2 4.4-4.6 4.4Z"></path> </svg>`,
  "outra":`<svg class="subicon" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24"> <rect fill="#D6D6CF" x="4" y="4" width="16" height="16" rx="5"></rect><circle fill="#8C8C84" cx="8" cy="12" r="1.5"></circle><circle fill="#8C8C84" cx="12" cy="12" r="1.5"></circle><circle fill="#8C8C84" cx="16" cy="12" r="1.5"></circle> </svg>`,
}

const SUBS_REG=['🍺 Álcool','🌿 Cannabis','🚬 Tabaco','❄️ Cocaína','💊 MDMA','✨ LSD','🍄 Cogumelo','🌀 Ketamina','🔥 Crack','🌸 Opioide','💤 Benzodiaz.','🌿✨ Ayahuasca','☕ Cafeína','➕ Outra'];
const SUBS_FISS=SUBS_REG;
function subKey(nome){const m={'Álcool':'alcool','Cannabis':'cannabis','Tabaco':'tabaco','Cocaína':'cocaina','MDMA':'mdma','LSD':'lsd','Cogumelo':'cogumelo','Ketamina':'ketamina','Crack':'crack','Opioide':'opioide','Benzodiaz.':'benzo','Ayahuasca':'ayahuasca','Cafeína':'cafeina','Outra':'outra'};return m[nome]||'';}
function subIcon(nome){const k=subKey(nome);return k&&SUBICONS[k]?SUBICONS[k]:'';}
function montarSubGrid(gridId,lista){
  const grid=document.getElementById(gridId);if(!grid||grid.dataset.done)return;
  const target=grid.dataset.target;
  grid.innerHTML=lista.map(s=>{
    const nome=s.replace(/^[^\s]+\s/,'');
    const val=nome==='Outra'?'outra':s;
    return `<button type="button" class="subbtn" data-val="${esc(val)}" onclick="selSub('${gridId}','${target}',this)">${subIcon(nome)}<span>${esc(nome)}</span></button>`;
  }).join('');
  grid.dataset.done='1';
}
function selSub(gridId,target,btn){
  const grid=document.getElementById(gridId);
  if(target==='reg-sub'){
    // poliuso: permite escolher mais de uma substância
    btn.classList.toggle('on');
    _regSubs=[...grid.querySelectorAll('.subbtn.on')].map(b=>b.dataset.val);
    document.getElementById(target).value=_regSubs[0]||'';
    const mb=document.getElementById('reg-mix-btn');if(mb)mb.style.display=_regSubs.length>=2?'flex':'none';
    vib(5);regSubChg();return;
  }
  if(target==='fiss-sub'){
    // poliuso na resistência: permite mais de uma substância
    btn.classList.toggle('on');
    _fissSubs=[...grid.querySelectorAll('.subbtn.on')].map(b=>b.dataset.val);
    document.getElementById(target).value=_fissSubs[0]||'';
    vib(5);fissSubChg();return;
  }
  grid.querySelectorAll('.subbtn').forEach(b=>b.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById(target).value=btn.dataset.val;
  vib(5);
}

const PAGES=['p-home','p-jogos','p-agenda','p-prog','p-ref','p-cfg'];
function goPg(id,btn){
  vib(8);
  PAGES.forEach(p=>{const el=document.getElementById(p);if(el){el.style.display=p===id?'flex':'none';if(p===id){el.classList.remove('pg-anim');void el.offsetWidth;el.classList.add('pg-anim');}}});
  document.querySelectorAll('.ni[data-p]').forEach(b=>b.classList.remove('on'));
  if(btn)btn.classList.add('on');
  else document.querySelectorAll(`.ni[data-p="${id}"]`).forEach(b=>b.classList.add('on'));
  blurAll();
  if(id!=='p-ref')desativarShake();
  if(id==='p-agenda'){renderCal();renderHumorChart();renderHist();renderCompras();renderFiss();renderGraf();}
  if(id==='p-prog')renderProg();
  if(id==='p-ref')renderRef();
  if(id==='p-cfg'){renderCfg();renderPremUI();}
  if(id==='p-jogos')aplicarGateSons();
  if(id==='p-jogos'){popularEstrelas();try{renderHabilidades();}catch(e){}}
  else if(_somAtual)pararSom();
}

/* ══ MODALS ══ */
function openMod(id){blurAll();document.getElementById(id).classList.add('on');aplicarIcones(document.getElementById(id));if(id==='mreg'){montarSubGrid('reg-subgrid',SUBS_REG);const q=document.getElementById('reg-quando');if(q&&!q.value&&!_editRegId)q.value=agoraDT();}if(id==='mfiss')montarSubGrid('fiss-subgrid',SUBS_FISS);if(id==='mcompra'){montarSubGrid('cp-subgrid',SUBS_REG);const d=document.getElementById('cp-data');if(d&&!d.value)d.value=hoje();}}
function closeMod(id){blurAll();const m=document.getElementById(id);try{const s=m&&m.querySelector('.sheet');if(s){s.classList.remove('kb-lift');s.style.transform='';s.style.maxHeight='';}}catch(_){}m.classList.remove('on');try{window.scrollTo(0,0);document.documentElement.scrollTop=0;document.body.scrollTop=0;const sh=document.getElementById('shell');if(sh)sh.scrollTop=0;}catch(_){}}
// arrastar a folha pra baixo (no topo) fecha o modal
(function(){
  let sy=0,dragging=false,sheet=null,moved=0;
  function start(e){
    const ov=document.querySelector('.ov.on');if(!ov){dragging=false;return;}
    sheet=ov.querySelector('.sheet');if(!sheet){dragging=false;return;}
    if(sheet.scrollTop>0){dragging=false;return;}
    sy=e.touches[0].clientY;dragging=true;moved=0;sheet.style.transition='none';
  }
  function move(e){
    if(!dragging||!sheet)return;
    const dy=e.touches[0].clientY-sy;
    if(dy<=0){sheet.style.transform='';moved=0;if(sheet.scrollTop>0)dragging=false;return;}
    moved=dy;sheet.style.transform='translateY('+dy+'px)';
    if(e.cancelable)e.preventDefault();
  }
  function end(){
    if(!dragging||!sheet){dragging=false;sheet=null;return;}
    sheet.style.transition='';
    const ov=sheet.closest('.ov');sheet.style.transform='';
    if(moved>110&&ov){if(ov.id==='mreg'&&typeof fecharReg==='function')fecharReg();else closeMod(ov.id);}
    dragging=false;sheet=null;moved=0;
  }
  document.addEventListener('touchstart',start,{passive:true});
  document.addEventListener('touchmove',move,{passive:false});
  document.addEventListener('touchend',end,{passive:true});
  document.addEventListener('touchcancel',end,{passive:true});
})();

/* ══ NOTIF BANNER ══ */
function notif(ic,t,s){document.getElementById('nb-i').textContent=ic;document.getElementById('nb-t').textContent=t;document.getElementById('nb-s').textContent=s;document.getElementById('nb').classList.add('on');setTimeout(fechaNB,6000)}
function fechaNB(){document.getElementById('nb').classList.remove('on')}

/* ══ INTENSIDADE ROWS ══ */
function buildIntRow(elId,varRef){
  const el=document.getElementById(elId);if(!el)return;
  el.innerHTML='';
  const cls=['#E8F5E9','#C8E6C9','#FFF9C4','#FFE0B2','#FFCCBC','#FFAB91','#FF8A65','#FF7043','#EF5350','#B71C1C'];
  for(let i=1;i<=10;i++){
    const b=document.createElement('button');
    b.className='ib';b.textContent=i;b.style.background=cls[i-1];b.style.color=i>=7?'#fff':'#333';
    b.onclick=function(){
      this.closest('.introw').querySelectorAll('.ib').forEach(x=>x.classList.remove('on'));
      this.classList.add('on');
      if(varRef==='cr')_crI=i;else _fI=i;
    };
    el.appendChild(b);
  }
}

/* ══ AUTH ══ */
function authTab(t,btn){document.querySelectorAll('.atab').forEach(b=>b.classList.remove('on'));if(btn)btn.classList.add('on');else{const i=t==='login'?0:1;document.querySelectorAll('.atab')[i]?.classList.add('on');}document.getElementById('alogin').style.display=t==='login'?'':'none';document.getElementById('asignup').style.display=t==='signup'?'':'none';}
function mostrarWelcome(){document.getElementById('aw-welcome').style.display='flex';document.getElementById('aw-auth').style.display='none';const b=document.getElementById('aw-broto');if(b&&!b.dataset.done){b.innerHTML=brotoSVG();b.dataset.done='1';}}
function mostrarLogin(){document.getElementById('aw-welcome').style.display='none';document.getElementById('aw-auth').style.display='block';authTab('login');}
function mostrarSignupPro(){document.getElementById('aw-welcome').style.display='none';document.getElementById('aw-auth').style.display='block';authTab('signup');setAcct('pro');}
function iniciarJornada(){startOb();}
// ===== MODO DEMONSTRAÇÃO (app do paciente) =====
// Entra no app completo, sem conta e sem tocar na nuvem (U.id==='demo' já é
// tratado em todo o código: não sincroniza, não avalia, etc.). Todas as
// ferramentas ficam liberadas (o app é 100% gratuito no lançamento).
function entrarDemoApp(){
  U={id:'demo',nome:'Visitante',tipo:'user',email:''};
  try{ if(!ls('dr_o_demo')) sO({goal:'reduzir',subs:['Álcool'],data:hoje()}); }catch(e){}
  document.getElementById('va').classList.remove('on');
  const b=document.getElementById('demo-banner-app'); if(b)b.style.display='flex';
  try{ entrar(); }catch(e){ try{showV('vapp');}catch(_){}}
}
function sairDemoApp(){
  const b=document.getElementById('demo-banner-app'); if(b)b.style.display='none';
  U=null; try{ls('dr_session',null);}catch(e){}
  try{history.replaceState(null,'',location.pathname);}catch(e){} // remove ?demo=1 pra não recair no demo
  showV('va'); try{mostrarWelcome();}catch(e){}
}
function abrirPainelProf(){try{vib(12);}catch(e){}window.location.href='/clinica/';}
async function doLogin(){
  blurAll();
  const e=document.getElementById('li-e').value.trim(),pw=document.getElementById('li-pw').value;
  let ok=true;
  const chk=(id,eid,cond,msg)=>{const el=document.getElementById(id),er=document.getElementById(eid);if(!cond){el.classList.add('err');er.classList.add('on');if(msg)er.textContent=msg;shk(el);ok=false;}else{el.classList.remove('err');er.classList.remove('on');}};
  chk('li-e','li-ee',e&&/\S+@\S+\.\S+/.test(e),'E-mail inválido.');
  chk('li-pw','li-pwe',pw&&pw.length>=6,'E-mail ou senha incorretos.');
  if(!ok)return;
  const btn=document.getElementById('btn-login');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  if(!_SB){const us=ls('dr_users')||[];const u=us.find(u=>u.email===e&&u.pw===btoa(pw));if(!u){document.getElementById('li-pw').classList.add('err');document.getElementById('li-pwe').classList.add('on');document.getElementById('li-pwe').textContent='E-mail ou senha incorretos.';shk(document.getElementById('li-pw'));btn.disabled=false;btn.textContent='Entrar';return;}U={id:u.id,nome:u.nome,email:u.email,tipo:u.tipo||'user',reg:u.reg||null};ls('dr_session',U);btn.disabled=false;btn.textContent='Entrar';posLogin();return;}
  const {data,error}=await _SB.auth.signInWithPassword({email:e,password:pw});
  if(error){const naoConf=/confirm/i.test(error.message||'');document.getElementById('li-pw').classList.add('err');document.getElementById('li-pwe').classList.add('on');document.getElementById('li-pwe').textContent=naoConf?'Confirme seu e-mail antes de entrar (veja o link que enviamos, e o spam).':'E-mail ou senha incorretos.';shk(document.getElementById('li-pw'));btn.disabled=false;btn.textContent='Entrar';return;}
  const sbU=data.user;const m=sbU.user_metadata||{};
  U={id:sbU.id,nome:m.nome||sbU.email.split('@')[0],email:sbU.email,tipo:m.tipo||'user',reg:m.reg||null};
  ls('dr_session',U);btn.disabled=false;btn.textContent='Entrar';
  const pode=await checar2FALogin(()=>posLogin());   // se tiver 2FA, abre o desafio antes
  if(pode) posLogin();
}
async function doSignup(){
  blurAll();
  const n=document.getElementById('su-n').value.trim(),e=document.getElementById('su-e').value.trim(),pw=document.getElementById('su-pw').value;
  let ok=true;
  const chk=(id,eid,cond,msg)=>{const el=document.getElementById(id),er=document.getElementById(eid);if(!cond){el.classList.add('err');er.classList.add('on');if(msg)er.textContent=msg;shk(el);ok=false;}else{el.classList.remove('err');er.classList.remove('on');}};
  const pw2=document.getElementById('su-pw2')?.value||'';
  chk('su-n','su-ne',n,'Informe seu nome.');chk('su-e','su-ee',e&&/\S+@\S+\.\S+/.test(e),'E-mail inválido.');chk('su-pw','su-pwe',senhaValida(pw),SENHA_REGRA);chk('su-pw2','su-pw2e',pw2&&pw2===pw,'As senhas não conferem.');
  const tipo=_acct;const reg=(document.getElementById('su-reg')?.value||'').trim();
  if(tipo==='pro')chk('su-reg','su-rege',reg,'Informe seu registro.');
  if(!ok)return;
  const btn=document.getElementById('btn-signup');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  if(!_SB){const us=ls('dr_users')||[];if(us.find(u=>u.email===e)){document.getElementById('su-e').classList.add('err');document.getElementById('su-ee').classList.add('on');document.getElementById('su-ee').textContent='E-mail já cadastrado.';shk(document.getElementById('su-e'));btn.disabled=false;btn.textContent='Criar conta';return;}const nU={id:'u_'+Date.now(),nome:n,email:e,pw:btoa(pw),tipo,reg:tipo==='pro'?reg:null};us.push(nU);ls('dr_users',us);U={id:nU.id,nome:n,email:e,tipo:nU.tipo,reg:nU.reg};ls('dr_session',U);btn.disabled=false;btn.textContent='Criar conta';posLogin();return;}
  const {data,error}=await _SB.auth.signUp({email:e,password:pw,options:{data:{nome:n,tipo,reg:tipo==='pro'?reg:null}}});
  // e-mail já existe: erro explícito OU ofuscação do Supabase (identities vazio)
  const jaExiste=(error&&/already|registered|exist/i.test(error.message||''))||(data&&data.user&&Array.isArray(data.user.identities)&&data.user.identities.length===0);
  if(jaExiste){document.getElementById('su-e').classList.add('err');document.getElementById('su-ee').classList.add('on');document.getElementById('su-ee').textContent='E-mail já cadastrado. Faça login ou use outro.';shk(document.getElementById('su-e'));try{toast('Este e-mail já tem uma conta no dichava.app. Cada e-mail vale para uma conta só — paciente OU profissional.',5000);}catch(_){}btn.disabled=false;btn.textContent='Criar conta';return;}
  if(error){const msg=/password/i.test(error.message||'')?'Senha fraca demais.':error.message;document.getElementById('su-e').classList.add('err');document.getElementById('su-ee').classList.add('on');document.getElementById('su-ee').textContent=msg;shk(document.getElementById('su-e'));btn.disabled=false;btn.textContent='Criar conta';return;}
  const sbU=data.user;
  if(!data.session){btn.disabled=false;btn.textContent='Criar conta';mostrarConfirmeEmail(e);return;}
  U={id:sbU.id,nome:n,email:sbU.email,tipo,reg:tipo==='pro'?reg:null};
  ls('dr_session',U);btn.disabled=false;btn.textContent='Criar conta';posLogin();
}
async function posLogin(){
  document.getElementById('va').classList.remove('on');
  try{consolidarDados();}catch(e){}
  await syncFromCloud();
  try{registrarIndicacao();}catch(e){}
  const t=ls('dr_termo_'+U.id);
  if(!t){
    showV('vapp');
    abrirTermoConsentimento();
  } else {
    if(U.tipo==='pro'){await rotearPro();return;}
    const o=gO();
    if(!o) startOb();
    else entrar();
  }
}
async function logout(){if(!confirm('Sair?'))return;if(_SB)await _SB.auth.signOut().catch(()=>{});U=null;ls('dr_session',null);showV('va');toast('Até logo! 💚')}

/* ══ CONSENTIMENTO ══ */
/* versão da política. Mudou algo importante no texto? Troque aqui: quem já usa vê o aviso uma vez */
const TERMO_V='2027-01';
const termoOk=()=>!!U&&(U.id==='demo'||ls('dr_termov_'+U.id)===TERMO_V);
function marcaTermo(){ls('dr_termo_'+U.id,new Date().toISOString());ls('dr_termov_'+U.id,TERMO_V);syncToCloud();}
/* o que grava algo da pessoa nos recursos coletivos só roda com a política atual aceita. O ranking tem a própria autorização.
   Automático: não envia e não incomoda. Toque da pessoa: mostra o aviso. */
const REDE_AUTO=['rede_plantar','respirar_ping','termometro_votar','tbreak_ping'],REDE_TOQUE=['rede_estado','ajudou_marcar','dupla_entrar','forca_pedir','forca_enviar','passa_enviar'];
let _redeQuis=false;
function redePode(f){
  if(termoOk()||(!REDE_AUTO.includes(f)&&!REDE_TOQUE.includes(f)))return true;
  if(REDE_TOQUE.includes(f)){_redeQuis=true;document.querySelectorAll('.ov.on').forEach(o=>closeMod(o.id));openMod('mtermov');}
  return false;
}
/* aviso para quem já usava o app. Devolve true se abriu */
function avisaTermo(){
  if(!U||U.id==='demo'||U.tipo==='pro'||termoOk()||ls('dr_termox_'+U.id)===TERMO_V)return false;
  _redeQuis=false;openMod('mtermov');return true;
}
function termoNovo(sim){
  if(sim){marcaTermo();if(_redeQuis)toast('Pronto. Pode tocar de novo.');else toast('Combinado. Bom te ver por aqui.');}
  else{ls('dr_termox_'+U.id,TERMO_V);syncToCloud();toast('Tudo bem. Os recursos coletivos ficam desligados.');}
  closeMod('mtermov');const quis=_redeQuis;_redeQuis=false;
  if(!quis)setTimeout(primeiroAcesso,500);
}
function primeiroAcesso(){try{if(!ls('dr_tut_'+uid()))abrirTutorial();else pedirPushPrimeiroAcesso();}catch(e){}}
/* sair (ou voltar) pelo Termo de consentimento, em Configurações */
async function redeSair(b){
  if(!termoOk()){closeMod('mtermol');_redeQuis=true;openMod('mtermov');return;}
  if(b.dataset.v!=='1'){b.dataset.v='1';b.textContent='Toque de novo para sair';setTimeout(()=>{b.dataset.v='';pintaRedeSair();},4000);return;}
  b.disabled=true;
  try{const {error}=await _SB.rpc('rede_apagar_meus_dados');if(error)throw error;
    localStorage.removeItem('dr_termov_'+U.id);ls('dr_termox_'+U.id,TERMO_V);localStorage.removeItem('dr_fl_'+U.id);localStorage.removeItem('dr_rkp_'+U.id);ls('dr_rk_'+U.id,{aceita:false});syncToCloud();
    closeMod('mtermol');toast('Você saiu dos recursos coletivos, e o que estava guardado foi apagado.');
  }catch(e){toast('Não consegui agora. Tente de novo em instantes.');}
  b.disabled=false;b.dataset.v='';
}
function pintaRedeSair(){const b=document.getElementById('rede-sair');if(!b)return;b.style.display=U&&U.id!=='demo'&&ls('dr_termo_'+U.id)?'':'none';if(b.dataset.v!=='1')b.textContent=termoOk()?'Sair dos recursos coletivos':'Participar dos recursos coletivos';}
function idadeAnos(dob){
  if(!dob)return null;
  const d=new Date(dob+'T00:00:00'),h=new Date();
  let a=h.getFullYear()-d.getFullYear();
  const m=h.getMonth()-d.getMonth();
  if(m<0||(m===0&&h.getDate()<d.getDate()))a--;
  return a;
}
function checaIdade(){
  const dob=document.getElementById('termo-dob').value;
  const e=document.getElementById('termo-dobe');
  const a=idadeAnos(dob);
  if(dob&&a!==null&&a<18){e.textContent='É necessário ter 18 anos ou mais para usar o app.';e.classList.add('on');document.getElementById('termo-dob').classList.add('err');return false;}
  e.classList.remove('on');document.getElementById('termo-dob').classList.remove('err');return true;
}
// abre o termo de consentimento SEMPRE com a versão certa (usuário vs profissional)
function abrirTermoConsentimento(){
  const isPro=U?.tipo==='pro';
  const uc=document.getElementById('termo-user-content'),pc=document.getElementById('termo-pro-content');
  if(uc)uc.style.display=isPro?'none':'block';
  if(pc)pc.style.display=isPro?'block':'none';
  openMod('mtermo');
}
async function aceitarTermo(){
  const isPro=U?.tipo==='pro';
  if(isPro){
    if(!document.getElementById('chk-pro').checked){shk(document.querySelector('[for="chk-pro"]'));toast('⚠️ Confirme os dados para continuar.');return;}
  } else {
    const dob=document.getElementById('termo-dob').value;
    const a=idadeAnos(dob);
    const dobE=document.getElementById('termo-dobe');
    if(!dob){dobE.textContent='Informe sua data de nascimento.';dobE.classList.add('on');shk(document.getElementById('termo-dob'));return;}
    if(a===null||a<18){dobE.textContent='É necessário ter 18 anos ou mais para usar o app.';dobE.classList.add('on');document.getElementById('termo-dob').classList.add('err');shk(document.getElementById('termo-dob'));toast('🔞 App restrito a maiores de 18 anos.');return;}
    dobE.classList.remove('on');
    if(!document.getElementById('chk-18').checked){shk(document.querySelector('[for="chk-18"]'));toast('⚠️ Confirme que tem 18 anos ou mais.');return;}
    if(!document.getElementById('chk-t').checked){shk(document.querySelector('[for="chk-t"]'));toast('⚠️ Marque a caixa de consentimento.');return;}
    ls('dr_dob_'+U.id,dob);
  }
  marcaTermo();
  closeMod('mtermo');
  if(isPro){await rotearPro();return;}
  const o=gO();if(!o)startOb();else entrar();
}
function mostrarTermo(){
  const dt=ls('dr_termo_'+U.id);
  if(dt){const d=new Date(dt);document.getElementById('termo-dt').textContent=d.toLocaleDateString('pt-BR')+' às '+d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});}
  pintaRedeSair();openMod('mtermol');
}

/* ══ ONBOARDING ══ */
function startOb(){
  _obEdit=!!(U&&ls('dr_termo_'+U.id));
  _passos=passosAtivos();
  _obP=0;_obG=(gO()?.goal)||null;_obSubs=(gO()?.subs)||[];_obPerfil=gPerfil()||{};_obNome=U?.nome||'';_obMetas=[];
  {const _f=gFin();_obFin={ativo:!!_f.base,mensal:_f.mensalAtual||'',reduzir:_f.reduzir||0};}
  document.querySelectorAll('.V').forEach(v=>v.classList.remove('on'));
  document.getElementById('vo').classList.add('on');
  document.getElementById('bnav').classList.remove('on');
  const br=document.getElementById('ob-broto');if(br)br.innerHTML=brotoSVG();
  renderOb();
}
function reabrirOb(){startOb();}
function renderOb(){
  const p=_passos[_obP];
  const total=Math.max(1,_passos.length-1);
  document.getElementById('ob-prog-fill').style.width=Math.round(_obP/total*100)+'%';
  const nm=_obNome||U?.nome||'';
  document.getElementById('ob-ti').textContent=p.ti.replace('[nome]',nm);
  document.getElementById('ob-su').textContent=p.su;
  document.getElementById('ob-btn').textContent=p.btn||'Continuar →';
  document.getElementById('ob-btn').style.display='';
  const br=document.getElementById('ob-broto');if(br){br.classList.remove('pop');void br.offsetWidth;br.classList.add('pop');}
  const body=document.getElementById('ob-body');body.innerHTML='';
  const scene=document.getElementById('ob-scene');scene.className='ob-scene';scene.innerHTML='';
  const mentor=document.querySelector('.ob-mentor');
  // telas de fala (intro): Broto grande centralizado, sem cards
  if(p.tp==='intro'){
    mentor.style.display='none';
    scene.classList.add('on');
    scene.innerHTML=`<div class="obroto">${brotoSVG()}</div><div class="obh" style="margin-top:16px;text-align:center"><div class="obt">${esc(p.ti.replace('[nome]',nm))}</div><div class="obu" style="max-width:none">${esc(p.su)}</div></div>`;
    return;
  }
  mentor.style.display='flex';
  if(p.tp==='nome'){
    body.innerHTML=`<input class="inp" id="ob-nome" type="text" placeholder="Seu nome ou apelido" autocomplete="given-name" value="${esc(_obNome)}" style="font-size:calc(16px*var(--fz,1))"><div class="em" id="ob-nome-e">Como posso te chamar?</div>`;
    setTimeout(()=>{const i=document.getElementById('ob-nome');if(i)i.oninput=()=>{_obNome=i.value.trim();};},10);
    return;
  }
  if(p.tp==='conta'){
    body.innerHTML=`
      <div class="fld"><div class="lbl">E-mail</div><input class="inp" id="ob-email" type="email" placeholder="seu@email.com" autocomplete="email" inputmode="email"><div class="em" id="ob-email-e">E-mail inválido.</div></div>
      <div class="fld"><div class="lbl">Senha</div><input class="inp" id="ob-pw" type="password" placeholder="Crie uma senha forte" autocomplete="new-password"><div class="pwhint">🔒 Use <b>8+ caracteres</b> com maiúscula, minúscula, número e símbolo.</div><div class="em" id="ob-pw-e">Senha muito fraca.</div></div>
      <label class="ob-check"><input type="checkbox" id="ob-18"><span>Confirmo que tenho <strong>18 anos ou mais</strong>.</span></label>
      <label class="ob-check"><input type="checkbox" id="ob-termo"><span>Li e aceito os <a onclick="event.preventDefault();abrirRegras()" style="color:var(--ve);font-weight:700">termos e as regras da comunidade</a> e a <a onclick="event.preventDefault();verDoc('privacidade')" style="color:var(--ve);font-weight:700">política de privacidade</a>.</span></label>
      <div class="em" id="ob-conta-e" style="margin-top:4px"></div>`;
    return;
  }
  mentor.style.display='flex';
  if(p.tp==='obj'){
    OBJS.forEach(g=>{
      const d=document.createElement('div');d.className='gc'+(g.id===_obG?' on':'');
      d.innerHTML=`<div class="gi" style="background:${g.bg}">${g.icon}</div><div class="gb"><div class="gn">${g.nome}</div><div class="gd">${g.desc}</div></div><div class="gr"></div>`;
      d.onclick=()=>{_obG=g.id;document.querySelectorAll('#ob-body .gc').forEach(c=>c.classList.remove('on'));d.classList.add('on');};
      body.appendChild(d);
    });
  } else if(p.tp==='sub'){
    const note=document.createElement('div');note.style.cssText='font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:10px;padding:8px 12px;background:var(--ams);border-radius:10px';note.textContent='✓ Selecione uma ou mais';body.appendChild(note);
    const grid=document.createElement('div');grid.style.cssText='display:flex;flex-wrap:wrap;gap:8px';
    SUBS.forEach(s=>{const b=document.createElement('button');b.className='chip'+(_obSubs.includes(s)?' on':'');b.textContent=s;b.onclick=()=>{const idx=_obSubs.indexOf(s);if(idx>=0)_obSubs.splice(idx,1);else _obSubs.push(s);b.classList.toggle('on',_obSubs.includes(s));};grid.appendChild(b);});
    body.appendChild(grid);
  } else if(p.tp==='choice'){
    if(p.multi){const note=document.createElement('div');note.style.cssText='font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:10px;padding:8px 12px;background:var(--ams);border-radius:10px';note.textContent='✓ Pode marcar mais de um';body.appendChild(note);}
    p.opts.forEach(([ic,label])=>{
      const sel=(_obPerfil[p.key]||[]).includes(label);
      const d=document.createElement('div');d.className='gc'+(sel?' on':'');
      d.innerHTML=`<div class="gi" style="background:var(--vf)">${ic}</div><div class="gb"><div class="gn">${label}</div></div><div class="${p.multi?'gck':'gr'}">${p.multi?'✓':''}</div>`;
      d.onclick=()=>{
        let arr=_obPerfil[p.key]||[];
        if(p.multi){const i=arr.indexOf(label);if(i>=0)arr.splice(i,1);else arr.push(label);d.classList.toggle('on');}
        else{arr=[label];document.querySelectorAll('#ob-body .gc').forEach(c=>c.classList.remove('on'));d.classList.add('on');}
        _obPerfil[p.key]=arr;vib(4);
      };
      body.appendChild(d);
    });
  } else if(p.tp==='meta'){
    const note=document.createElement('div');note.style.cssText='font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:10px;padding:8px 12px;background:var(--ams);border-radius:10px';note.textContent='✓ Marque as que fazem sentido agora';body.appendChild(note);
    const curMetas=(gM()||[]).map(x=>x.titulo||x.txt||'');
    (MPAD[_obG]||[]).map(m=>((!(_obSubs||[]).some(s=>/[aá]lcool/i.test(s))) && /copo de água para cada dose de álcool/i.test(m)) ? 'Espaçar o tempo entre um uso e outro' : m).forEach(m=>{
      const d=document.createElement('div');d.className='gc'+(curMetas.includes(m)?' on':'');
      d.innerHTML=`<div class="gi" style="background:var(--vf)">✅</div><div class="gb"><div class="gn">${m}</div></div><div class="gck">✓</div>`;
      d.onclick=()=>d.classList.toggle('on');d._meta=m;body.appendChild(d);
    });
  } else if(p.tp==='fin'){
    body.innerHTML=`
      <div class="gc obfin-op${_obFin.ativo?' on':''}" id="obfin-sim"><div class="gi" style="background:var(--vf)">💰</div><div class="gb"><div class="gn">Sim, quero acompanhar</div><div class="gd">Gastos, economias e avisos</div></div><div class="gr"></div></div>
      <div class="gc obfin-op${_obFin.ativo?'':' on'}" id="obfin-nao"><div class="gi" style="background:var(--cin)">🙂</div><div class="gb"><div class="gn">Agora não</div><div class="gd">Posso ativar depois em Finanças</div></div><div class="gr"></div></div>
      <div id="ob-fin-det" style="display:${_obFin.ativo?'block':'none'};margin-top:6px">
        <div class="fld"><div class="lbl">Quanto costuma gastar por mês?</div><input class="inp" id="ob-fin-mensal" type="text" inputmode="decimal" placeholder="R$ 0,00" value="${esc(_obFin.mensal)}"></div>
        <div class="lbl">Quer reduzir?</div>
        <div class="chips" id="ob-fin-red">
          <span class="chip" data-r="0">Só acompanhar</span>
          <span class="chip" data-r="10">10%</span>
          <span class="chip" data-r="25">25%</span>
          <span class="chip" data-r="50">50%</span>
        </div>
        <div id="ob-fin-prev" style="font-size:calc(14px*var(--fz,1));color:var(--ve);font-weight:700;margin-top:11px;line-height:1.5"></div>
      </div>`;
    setTimeout(()=>{
      const sim=document.getElementById('obfin-sim'),nao=document.getElementById('obfin-nao'),det=document.getElementById('ob-fin-det');
      const setAtivo=v=>{_obFin.ativo=v;sim.classList.toggle('on',v);nao.classList.toggle('on',!v);det.style.display=v?'block':'none';vib(4);};
      if(sim)sim.onclick=()=>setAtivo(true);
      if(nao)nao.onclick=()=>setAtivo(false);
      const mi=document.getElementById('ob-fin-mensal');if(mi)mi.oninput=()=>{_obFin.mensal=mi.value;_obFinPrev();};
      document.querySelectorAll('#ob-fin-red .chip').forEach(c=>{
        if(+c.dataset.r===(+_obFin.reduzir||0))c.classList.add('on');
        c.onclick=()=>{document.querySelectorAll('#ob-fin-red .chip').forEach(x=>x.classList.remove('on'));c.classList.add('on');_obFin.reduzir=+c.dataset.r;vib(4);_obFinPrev();};
      });
      _obFinPrev();
    },10);
  }
}
function _obFinPrev(){
  const el=document.getElementById('ob-fin-prev');if(!el)return;
  const mensal=parseBRL(_obFin.mensal),red=+_obFin.reduzir||0;
  if(mensal<=0){el.textContent='';return;}
  const alvo=mensal*(1-red/100);
  let txt='📩 Vou te avisar se passar de '+brl(alvo)+' por mês.';
  if(red>0)txt+=' Isso é uma economia de '+brl(mensal-alvo)+'/mês. 🌱';
  el.textContent=txt;
}
async function obNext(){
  blurAll();
  const p=_passos[_obP];
  if(p.tp==='obj'&&!_obG){toast('⚠️ Escolha uma opção.');return;}
  if(p.tp==='nome'){const i=document.getElementById('ob-nome');_obNome=(i?.value||'').trim();if(!_obNome){document.getElementById('ob-nome-e').classList.add('on');shk(i);return;}}
  // guarda metas em memória ao sair da etapa de metas
  if(p.tp==='meta'){
    const cards=[...document.querySelectorAll('#ob-body .gc.on')];
    let ms=cards.map(c=>c._meta).filter(Boolean);
    if(!ms.length)ms=MPAD[_obG]?.slice(0,2)||[];
    _obMetas=ms;
    // modo edição (usuário já logado): salva e entra direto
    if(_obEdit){salvarOnboard();document.getElementById('vo').classList.remove('on');entrar();return;}
  }
  if(p.tp==='fin'){const mi=document.getElementById('ob-fin-mensal');if(mi)_obFin.mensal=mi.value;}
  // passo final: criar conta + termos + maioridade
  if(p.tp==='conta'){await finalizarOnboarding();return;}
  const ehPergunta=['nome','obj','sub','meta','choice','fin'].includes(p.tp);
  _obP++;
  if(ehPergunta){
    // bolha de validação rápida do Broto antes da próxima pergunta
    document.querySelector('.ob-scene').className='ob-scene';
    document.querySelector('.ob-mentor').style.display='flex';
    document.getElementById('ob-body').innerHTML='';
    document.getElementById('ob-ti').textContent=OB_VALID[Math.floor(Math.random()*OB_VALID.length)];
    document.getElementById('ob-su').textContent='';
    document.getElementById('ob-btn').textContent=' ';
    const br=document.getElementById('ob-broto');if(br){br.classList.remove('pop');void br.offsetWidth;br.classList.add('pop');}
    vib(8);
    setTimeout(renderOb,750);
  } else {
    renderOb();
  }
}
function salvarOnboard(){
  if(_obNome&&U){U.nome=_obNome;ls('dr_session',U);}
  sO({goal:_obG,subs:_obSubs,data:hoje()});
  sM(_obMetas.map((t,i)=>({id:'m'+i+Date.now(),titulo:t,ok:false,criada:hoje()})));
  sPerfil(_obPerfil);
  // finanças: se a pessoa optou por acompanhar e informou a média mensal,
  // define a referência (guardada por semana, usada nos avisos e na economia)
  {const f=gFin();
   if(_obFin&&_obFin.ativo){
     const mensal=parseBRL(_obFin.mensal),red=+_obFin.reduzir||0;
     if(mensal>0){const alvo=mensal*(1-red/100);f.base=(alvo/4.345).toFixed(2);f.baseMensal=alvo.toFixed(2);f.mensalAtual=mensal.toFixed(2);f.reduzir=red;}
   }
   sFin(f);}
}
// regra de senha — precisa bater com a política do Supabase (Auth)
const SENHA_REGRA='Use 8+ caracteres com maiúscula, minúscula, número e símbolo.';
function senhaValida(pw){return !!pw&&pw.length>=8&&/[a-z]/.test(pw)&&/[A-Z]/.test(pw)&&/\d/.test(pw)&&/[^A-Za-z0-9]/.test(pw);}
async function criarConta(n,e,pw,tipo,reg,extra){
  if(!_SB){const us=ls('dr_users')||[];if(us.find(u=>u.email===e))return{ok:false,err:'E-mail já cadastrado.'};const nU={id:'u_'+Date.now(),nome:n,email:e,pw:btoa(pw),tipo,reg:tipo==='pro'?reg:null};us.push(nU);ls('dr_users',us);U={id:nU.id,nome:n,email:e,tipo:nU.tipo,reg:nU.reg};ls('dr_session',U);return{ok:true};}
  try{const{data,error}=await _SB.auth.signUp({email:e,password:pw,options:{data:Object.assign({nome:n,tipo,reg:tipo==='pro'?reg:null},extra||{})}});
    const jaExiste=(error&&/already|registered|exist/i.test(error.message||''))||(data&&data.user&&Array.isArray(data.user.identities)&&data.user.identities.length===0);
    if(jaExiste)return{ok:false,err:'Este e-mail já tem uma conta no dichava.app. Cada e-mail vale para uma conta só — faça login ou use outro.'};
    if(error)return{ok:false,err:error.message};
    if(!data.session)return{ok:true,needsConfirm:true,email:e};U={id:data.user.id,nome:n,email:data.user.email,tipo,reg:tipo==='pro'?reg:null};ls('dr_session',U);return{ok:true};}catch(err){return{ok:false,err:'Não consegui criar a conta agora.'};}
}
// reconstrói o onboarding salvo no metadata do cadastro (usado ao voltar do link de confirmação)
function aplicarOnboardMeta(ob){
  try{
    if(!ob||!ob.goal||!U)return false;
    if(ob.nome){U.nome=ob.nome;ls('dr_session',U);}
    sO({goal:ob.goal,subs:ob.subs||[],data:hoje()});
    if(ob.metas&&ob.metas.length)sM(ob.metas.map((t,i)=>({id:'m'+i+Date.now(),titulo:t,ok:false,criada:hoje()})));
    if(ob.perfil)sPerfil(ob.perfil);
    {const f=gFin();if(ob.fin&&ob.fin.ativo){const mensal=parseBRL(ob.fin.mensal),red=+ob.fin.reduzir||0;if(mensal>0){const alvo=mensal*(1-red/100);f.base=(alvo/4.345).toFixed(2);f.baseMensal=alvo.toFixed(2);f.mensalAtual=mensal.toFixed(2);f.reduzir=red;}}sFin(f);}
    marcaTermo();
    return true;
  }catch(e){return false;}
}
async function finalizarOnboarding(){
  const eEl=document.getElementById('ob-email'),pwEl=document.getElementById('ob-pw'),err=document.getElementById('ob-conta-e');
  const e=(eEl?.value||'').trim(),pw=pwEl?.value||'';
  err.classList.remove('on');
  if(!/\S+@\S+\.\S+/.test(e)){document.getElementById('ob-email-e').classList.add('on');shk(eEl);return;}
  document.getElementById('ob-email-e').classList.remove('on');
  if(!senhaValida(pw)){const pe=document.getElementById('ob-pw-e');pe.textContent=SENHA_REGRA;pe.classList.add('on');shk(pwEl);return;}
  document.getElementById('ob-pw-e').classList.remove('on');
  if(!document.getElementById('ob-18').checked){err.textContent='⚠️ Confirme que você tem 18 anos ou mais.';err.classList.add('on');return;}
  if(!document.getElementById('ob-termo').checked){err.textContent='⚠️ Aceite os termos e as regras da comunidade.';err.classList.add('on');return;}
  const btn=document.getElementById('ob-btn');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  const obMeta={ob:{goal:_obG,subs:_obSubs,metas:_obMetas,perfil:_obPerfil,fin:_obFin,nome:_obNome}};
  const r=await criarConta(_obNome,e,pw,'user',null,obMeta);
  btn.disabled=false;btn.textContent='Criar conta e entrar';
  if(!r.ok){err.textContent=r.err;err.classList.add('on');return;}
  if(r.needsConfirm){mostrarConfirmeEmail(r.email);return;}
  marcaTermo();
  salvarOnboard();
  document.getElementById('vo').classList.remove('on');
  entrar();
}
function mostrarConfirmeEmail(email){
  try{document.getElementById('vo').classList.remove('on');}catch(e){}
  showV('va');
  try{mostrarLogin();document.getElementById('li-e').value=email||'';}catch(e){}
  toast('📧 Enviamos um link de confirmação para '+(email||'seu e-mail')+'. Toque no link (confira o spam) e você já entra com tudo salvo. 💚');
}
function abrirRegras(){const dt=document.getElementById('termo-dt');if(dt)dt.textContent='—';pintaRedeSair();openMod('mtermol');}

/* ══ ENTRAR ══ */
function entrar(){
  document.getElementById('vo').classList.remove('on');
  showV('vapp');
  document.getElementById('bnav').classList.add('on');
  try{checarEscudo();}catch(e){}
  goPg('p-home');
  applyTheme();
  renderHome();
  renderCkStrip();
  buildIntRow('crise-int','cr');
  buildIntRow('fiss-int','fs');
  agNotif();
  try{renderPremUI();aplicarGateSons();}catch(e){}
  try{carregarPlano();}catch(e){}
  setTimeout(()=>{if(!avisaTermo())primeiroAcesso();},1200);
}

/* ══ CHECK-IN ══ */
const TERMO_OPS=[
  {op:'tranquilo',e:'😌',l:'Tranquilo(a)'},
  {op:'bem',e:'😊',l:'Bem'},
  {op:'triste',e:'😔',l:'Triste'},
  {op:'ansioso',e:'😰',l:'Ansioso(a)'},
  {op:'intenso',e:'😵',l:'Intenso'}
];
function _termoOp(op){return TERMO_OPS.find(o=>o.op===op)||{op:op,e:'',l:op};}
function renderCkStrip(){
  const el=document.getElementById('ck-strip');if(!el)return;
  const cfg=gC();if(!cfg.ck){el.style.display='none';return;}
  el.style.display='block';
  const ck=gCK();const voted=ck&&ck.data===hoje();
  const q=document.getElementById('termo-q'),opts=document.getElementById('termo-opts'),vd=document.getElementById('termo-voted');
  if(voted){
    if(q)q.style.display='none';if(opts)opts.style.display='none';
    if(vd){vd.style.display='block';const o=_termoOp(ck.label);vd.innerHTML='Você chegou hoje: <b>'+(ck.emoji||'')+' '+esc(o.l||ck.label||'')+'</b>';}
  }else{
    if(q)q.style.display='';if(opts){opts.style.display='';opts.querySelectorAll('.cke').forEach(b=>b.classList.remove('on'));}
    if(vd)vd.style.display='none';
  }
}
async function termoVote(btn,op){
  const o=_termoOp(op);
  try{document.querySelectorAll('#termo-opts .cke').forEach(b=>b.classList.remove('on'));btn.classList.add('on');}catch(e){}
  sCK({data:hoje(),emoji:o.e,label:o.op});
  try{var _ont=(function(){var d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-1);return isoLocal(d);})();if(gR().some(function(r){return r.data===_ont;})){var _d1=gD1();if(_d1.ref!==_ont)sD1({ref:_ont,data:hoje(),emoji:o.e,label:o.op});}}catch(e){}
  try{renderDiaHoje();}catch(e){}
  if(_SB&&U&&U.id!=='demo'&&redePode('termometro_votar')){
    try{const{data}=await _SB.rpc('termometro_votar',{p_opcao:o.op});if(data)termoRenderAgg(data);}catch(e){}
  }
  setTimeout(()=>{try{renderCkStrip();}catch(e){}try{toast('✓ Humor registrado 💚');}catch(e){}},500);
  termoOpen();
}
let _termoOpen=false;
function termoToggle(){_termoOpen?termoClose():termoOpen();}
function termoClose(){_termoOpen=false;const a=document.getElementById('termo-agg'),t=document.getElementById('termo-tog');if(a)a.style.display='none';if(t){t.classList.remove('on');t.setAttribute('aria-expanded','false');}}
function termoOpen(){_termoOpen=true;const a=document.getElementById('termo-agg'),t=document.getElementById('termo-tog');if(a)a.style.display='block';if(t){t.classList.add('on');t.setAttribute('aria-expanded','true');}termoLoadAgg();}
async function termoLoadAgg(){
  const a=document.getElementById('termo-agg');if(!a)return;
  if(!_SB){a.innerHTML='<div class="termo-empty">Entre na sua conta pra ver o termômetro da rede.</div>';return;}
  if(!a.dataset.loaded)a.innerHTML='<div class="termo-empty">Carregando…</div>';
  try{const{data}=await _SB.rpc('termometro_hoje');termoRenderAgg(data);}catch(e){a.innerHTML='<div class="termo-empty">Não consegui carregar agora.</div>';}
}
function termoRenderAgg(data){
  const a=document.getElementById('termo-agg');if(!a)return;
  a.dataset.loaded='1';
  const total=(data&&data.total)||0,counts=(data&&data.counts)||{};
  if(total<5){a.innerHTML='<div class="termo-empty">Ainda são poucas respostas hoje. 🌱<br>Volte mais tarde pra ver como a rede está chegando.</div>';return;}
  const rows=TERMO_OPS.map(o=>({e:o.e,l:o.l,n:counts[o.op]||0})).sort((x,y)=>y.n-x.n);
  a.innerHTML='<div class="termo-aggh">A rede hoje</div>'+rows.map(o=>{const pct=Math.round(o.n/total*100);return '<div class="termo-bar"><div class="termo-bt"><span>'+o.e+' '+esc(o.l)+'</span><span>'+pct+'%</span></div><div class="termo-tr"><div class="termo-tf" style="width:'+pct+'%"></div></div></div>';}).join('')+'<div class="termo-note">'+total+(total===1?' pessoa respondeu':' pessoas responderam')+' hoje</div>';
}
function ckRapido(btn,emoji,label){
  document.querySelectorAll('#ck-strip .cke').forEach(b=>b.classList.remove('on'));btn.classList.add('on');
  sCK({data:hoje(),emoji,label});
  setTimeout(()=>{document.getElementById('ck-strip').style.display='none';toast('✓ Humor registrado 💚');},600);
}

/* ══ HOME ══ */
/* ══ BANNER DE NOTÍCIAS (auto-rotativo, alimentado pelo admin) ══
   Lê a tabela public.noticias (manchete, link, fonte, imagem). O admin adiciona
   pelo Painel Admin. Cada slide abre o link (site do parceiro) em nova aba. */
let _newsItems=[], _newsIdx=0, _newsN=0, _newsTimer=null;
async function renderNews(){
  const box=document.getElementById('h-news'); if(!box)return;
  if(_newsTimer){clearInterval(_newsTimer);_newsTimer=null;}
  let items=[];
  try{ if(_SB){ const{data}=await _SB.from('noticias').select('id,manchete,link,fonte,imagem').eq('ativo',true).order('ordem',{ascending:true}).order('criado_em',{ascending:false}); items=data||[]; } }catch(e){ items=[]; }
  _newsItems=items; _newsN=items.length; _newsIdx=0;
  if(!items.length){ box.innerHTML=''; return; }
  const grads=['linear-gradient(#1e7a48,#1e7a48)','linear-gradient(#5C3FB0,#5C3FB0)','linear-gradient(#0a7d79,#0a7d79)','linear-gradient(#c07f00,#c07f00)'];
  const slides=items.map((n,i)=>`<div class="nban-slide" onclick="newsOpen(${i})" style="${n.imagem?'':'background:'+grads[i%grads.length]}">${n.imagem?`<img src="${esc(n.imagem)}" alt="" onerror="this.style.display='none'">`:''}<div class="nban-ov">${n.fonte?`<span class="nban-fonte">${esc(n.fonte)}</span>`:''}<div class="nban-h">${esc(n.manchete)}</div><div class="nban-cta">ler${n.fonte?' no '+esc(n.fonte):''} →</div></div></div>`).join('');
  box.innerHTML=`<div class="nban" onmouseenter="_newsPause()" onmouseleave="_newsResume()"><div class="nban-track" id="nban-track">${slides}</div>${items.length>1?`<div class="nban-dots" id="nban-dots">${items.map((_,i)=>`<i class="${i===0?'on':''}"></i>`).join('')}</div>`:''}</div>`;
  _newsResume();
}
function _newsApply(){ const t=document.getElementById('nban-track'); if(!t)return; t.style.transform='translateX(-'+(_newsIdx*100)+'%)'; document.querySelectorAll('#nban-dots i').forEach((d,i)=>d.classList.toggle('on',i===_newsIdx)); }
function _newsPause(){ if(_newsTimer){clearInterval(_newsTimer);_newsTimer=null;} }
function _newsResume(){ _newsPause(); if(_newsN>1){ _newsTimer=setInterval(()=>{ _newsIdx=(_newsIdx+1)%_newsN; _newsApply(); },5000); } }
function newsOpen(i){ const n=_newsItems[i]; if(n&&n.link){ try{window.open(n.link,'_blank','noopener');}catch(e){} } }
function renderHome(){
  const regs=gR(),obj=gO(),goal=OBJS.find(g=>g.id===obj?.goal),nome=U?.nome||'',in2=ini(nome);
  try{renderNews();}catch(e){}
  try{setAvatares();}catch(e){const tav=document.getElementById('tav');if(tav)tav.textContent=in2;}
  document.getElementById('h-sd').textContent=saud();
  document.getElementById('h-n').innerHTML=`${esc(nome)} <span>cuida de si.</span>`;
  document.getElementById('h-mt').textContent=goal?.nome||'—';
  const st=streak(regs),sw=regs.filter(r=>r.data>=semISO(hoje())).length,mts=gM(),mp=mts.length?Math.round(mts.filter(m=>m.ok).length/mts.length*100):0;
  const d=metaDestaque(regs);
  document.getElementById('hs-st').textContent=d.num;
  {const u=document.getElementById('hs-unit');if(u)u.textContent=d.unit;}
  document.getElementById('hs-sw').textContent=sw;
  document.getElementById('hs-mt').textContent=mp+'%';
  const mes=hoje().slice(0,7);document.getElementById('hs-mes').textContent=regs.filter(r=>r.data.slice(0,7)===mes).length;
  renderHero(st,mp,d);
  renderTempo();renderDiaHoje();renderQuick();renderInstall();renderAlts(regs);renderWds(regs);renderResumo(regs,obj?.goal);
  try{renderFin();}catch(e){}
  try{atualizarChatHome();}catch(e){}
  try{checarDesbloqueios();}catch(e){}
  try{renderCkStrip();}catch(e){}
  try{renderPassa();}catch(e){}
}
/* ══ DESBLOQUEIO PROGRESSIVO DE FERRAMENTAS ══
   Base enxuta no início; ferramentas free liberam por marcos OU dias (o que vier antes).
   Premium NUNCA é liberado por aqui — continua atrás do isPremium() + convite. */
const FEATURES=[
  {id:'prog',pg:'p-prog',nome:'Progresso',ic:'progresso',free:true,gate:{reg:3,dias:3},
   sub:'Seu mapa de evolução',
   passos:['Seus registros viram gráficos e padrões fáceis de ler','Acompanhe metas, dias de cuidado e conquistas','Tudo se atualiza sozinho conforme você registra']},
  {id:'ref',pg:'p-ref',nome:'Diário',ic:'reflexoes',free:true,gate:{reg:6,dias:5},
   sub:'Um espaço pra olhar pra dentro',
   passos:['Cartas e perguntas que te ajudam a refletir','Escreva no seu ritmo, sem certo ou errado','Volte quando quiser reler o que sentiu']},
  {id:'jogos',pg:'p-jogos',nome:'Pausa pra mente',ic:'pausa-mente',free:true,gate:{reg:10,dias:7},
   sub:'Alívio na hora da vontade',
   passos:['Sons e respiração guiada pra acalmar','Joguinhos que ocupam a mente na fissura','Pausa de tolerância guiada — recurso <b>Premium 👑</b>'],
   premHint:true},
  // ── Telas cheias "extras" (momentos uau) — anunciam recursos fortes; não escondem nada ──
  // (Fale com um profissional NÃO é gated — acesso a apoio profissional fica sempre disponível)
  {id:'financas',nome:'Finanças',ic:'financas',free:false,premHint:true,gate:{reg:12,dias:12},
   sub:'Veja quanto gasta e economiza',
   passos:['Acompanhe gastos e o quanto economiza ao resistir','Metas de economia com o dinheiro poupado','Gráficos do seu bolso — recurso <b>Premium 👑</b>'],
   abrir:()=>{try{goPg('p-home');}catch(e){}}},
  {id:'tbreak',nome:'Pausa de Tolerância',ic:'pausa-mente',free:false,premHint:true,gate:{reg:16,dias:14},
   sub:'Um t-break guiado, dia a dia',
   passos:['Missões simples a cada dia da pausa','Check-in do corpo e do humor','Análise da sua pausa no fim — recurso <b>Premium 👑</b>'],
   abrir:()=>{try{goPg('p-jogos');}catch(e){}}}
];
const BASE_PGS=['p-home','p-agenda','p-cfg']; // sempre visíveis (inclui Registrar e Config)
// "Mostrar tudo" é uma PRÉVIA temporária (em memória) — reseta ao recarregar o app
let _showAll=false;
function _unlocked(){return new Set(ls('dr_unlock_'+uid())||[]);}
function _saveUnlocked(s){ls('dr_unlock_'+uid(),[...s]);}
function diasDesdeInicio(){const o=gO();if(!o||!o.data)return 0;const d0=new Date(o.data),n=new Date();const d=Math.floor((n-d0)/86400000);return isNaN(d)?0:Math.max(0,d);}
function featElegivel(f){return gR().length>=f.gate.reg||diasDesdeInicio()>=f.gate.dias;}
let _filaDesbloq=[];
function checarDesbloqueios(){
  try{checarSubDesbloqueios();}catch(e){}
  const unlocked=_unlocked();
  const eleg=FEATURES.filter(featElegivel);
  const novos=eleg.filter(f=>!unlocked.has(f.id));
  // 1ª execução do sistema p/ este usuário: libera o já-elegível SEM comemorar (evita spam a quem já usa)
  if(!ls('dr_unlock_init_'+uid())){
    novos.forEach(f=>unlocked.add(f.id));_saveUnlocked(unlocked);ls('dr_unlock_init_'+uid(),1);
    aplicarGatesFuncoes();return;
  }
  if(novos.length){
    novos.forEach(f=>unlocked.add(f.id));_saveUnlocked(unlocked);
    _filaDesbloq.push(...novos);aplicarGatesFuncoes();
    if(!document.getElementById('fdesbloq').classList.contains('on'))proximoDesbloq();
  }else{aplicarGatesFuncoes();}
}
function aplicarGatesFuncoes(){
  // exibição = elegibilidade REAL (registros/dias) OU "mostrar tudo" — nunca depende de estado salvo antigo
  const show=_showAll;
  FEATURES.forEach(f=>{
    if(!f.pg)return; // extras (chat/finanças/tbreak) não têm item de menu
    const vis=featElegivel(f)||show;
    document.querySelectorAll(`.ni[data-p="${f.pg}"]`).forEach(b=>{b.style.display=vis?'':'none';});
  });
  // atalhos na home (e outros pontos) marcados com data-gate="<featureId>"
  document.querySelectorAll('[data-gate]').forEach(el=>{
    const f=FEATURES.find(x=>x.id===el.getAttribute('data-gate'));if(!f)return;
    el.style.display=(featElegivel(f)||show)?'':'none';
  });
  try{aplicarSubGates();}catch(e){}
}
/* ── NÍVEL 2: sub-funções dentro de cada aba (ocultas → surgem com selinho "✨ Novo") ── */
const SUBFEATS=[
  {id:'roda',   nome:'Roda das emoções',      tab:'Diário',gate:{reg:8,dias:7},  free:true},
  {id:'trilha', nome:'Trilha de escrita',     tab:'Diário',gate:{reg:12,dias:10},free:true},
  {id:'cofre',  nome:'Cofre de vitórias',     tab:'Diário',gate:{reg:16,dias:14},free:true},
  {id:'insights',nome:'Insights do seu padrão',tab:'Progresso',gate:{reg:6,dias:6}, free:false},
  {id:'jogos',  nome:'Jogos pra distrair',     tab:'Pausa pra mente',gate:{reg:5,dias:5},free:true}
];
function subElegivel(s){return gR().length>=s.gate.reg||diasDesdeInicio()>=s.gate.dias;}
function _subNew(){return new Set(ls('dr_subnew_'+uid())||[]);}
function _saveSubNew(s){ls('dr_subnew_'+uid(),[...s]);}
function aplicarSubGates(){
  const nv=_subNew(), show=_showAll;
  SUBFEATS.forEach(s=>{
    const el=document.querySelector(`[data-sub="${s.id}"]`);if(!el)return;
    if(subElegivel(s)||show){
      el.style.display='';
      el.classList.toggle('sub-ribbon',nv.has(s.id));
    }else{el.style.display='none';el.classList.remove('sub-ribbon');}
  });
}
function checarSubDesbloqueios(){
  const antes=new Set(ls('dr_subunlock_'+uid())||[]);
  const eleg=SUBFEATS.filter(subElegivel).map(s=>s.id);
  const novos=SUBFEATS.filter(s=>subElegivel(s)&&!antes.has(s.id));
  if(!ls('dr_subinit_'+uid())){ls('dr_subunlock_'+uid(),eleg);ls('dr_subinit_'+uid(),1);return;}
  if(novos.length){
    ls('dr_subunlock_'+uid(),eleg);
    const nv=_subNew();novos.forEach(s=>nv.add(s.id));_saveSubNew(nv);
    // aviso leve (sem tela cheia)
    novos.forEach(s=>{const tag=s.free?'grátis':'👑 Premium';setTimeout(()=>toast(`✨ Nova ferramenta em ${s.tab}: ${s.nome} (${tag})`,3800),200);});
    try{sfx('star');}catch(e){}
  }
}
function subVisto(id){const nv=_subNew();if(nv.has(id)){nv.delete(id);_saveSubNew(nv);aplicarSubGates();}}
// tira o selinho "Novo" quando a pessoa abre a ferramenta
document.addEventListener('click',function(ev){const el=ev.target&&ev.target.closest&&ev.target.closest('[data-sub]');if(el)subVisto(el.getAttribute('data-sub'));},true);
function proximoDesbloq(){
  const f=_filaDesbloq.shift();if(!f){return;}
  const badge=f.free?'<span class="fd-tag fd-free">✓ Grátis</span>':'<span class="fd-tag fd-prem">👑 Premium</span>';
  {const be=document.getElementById('fd-badge');be.innerHTML=(typeof ICONS!=='undefined'&&ICONS[f.ic])?uniqSvgIds(ICONS[f.ic]):esc(f.ic);}
  {const kk=document.querySelector('#fdesbloq .cel-kicker');if(kk)kk.textContent=f.free?'✨ Função desbloqueada':'✨ Novo recurso pra você';}
  document.getElementById('fd-nome').textContent=f.nome;
  document.getElementById('fd-sub').innerHTML=badge+'<div style="margin-top:8px">'+f.sub+'</div>';
  document.getElementById('fd-passos').innerHTML=f.passos.map(p=>`<li>${p}</li>`).join('');
  const inv=document.getElementById('fd-invite');
  if(inv)inv.style.display=f.premHint?'block':'none';
  document.getElementById('fd-explorar').onclick=()=>{fecharDesbloq();try{if(f.abrir)f.abrir();else if(f.pg)goPg(f.pg);}catch(e){}};
  // confete
  const cc=document.getElementById('fd-confetti');if(cc){const cores=['#7BD98A','#FFD24B','#5CE3CF','#FF8A7A','#B79AF7','#FFA470'];let h='';for(let i=0;i<70;i++){h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cores[i%cores.length]+';animation-duration:'+(2.2+Math.random()*2).toFixed(2)+'s;animation-delay:'+(Math.random()*1.2).toFixed(2)+'s;transform:rotate('+(Math.random()*360|0)+'deg)"></i>';}cc.innerHTML=h;}
  document.getElementById('fdesbloq').classList.add('on');
  try{vib([30,50,30,50,60]);sfx('star');}catch(e){}
}
function fecharDesbloq(){const el=document.getElementById('fdesbloq');el.classList.remove('on');const cc=document.getElementById('fd-confetti');if(cc)cc.innerHTML='';setTimeout(()=>{if(_filaDesbloq.length)proximoDesbloq();},350);}
function preverDesbloqueios(){
  const u=_unlocked(), show=_showAll;
  const list=FEATURES.filter(f=>u.has(f.id)||show);
  if(!list.length){toast('Nenhuma ferramenta desbloqueada ainda. Ative "Mostrar tudo" ou registre-se um pouco. 🌱');return;}
  _filaDesbloq.push(...list);
  if(!document.getElementById('fdesbloq').classList.contains('on'))proximoDesbloq();
}
function toggleMostrarTudo(el){
  // showall é só de EXIBIÇÃO (não persiste desbloqueio) — desligar volta ao progressivo
  _showAll=!!el.checked;
  aplicarGatesFuncoes();
  toast(el.checked?'Todas as ferramentas gratuitas visíveis ✓':'Voltou ao modo progressivo — o que você ainda não desbloqueou some.');
}
/* ══ FINANÇAS ══ */
function calcFin(){
  const regs=gR(),compras=gCompras(),fiss=gFs(),fin=gFin();
  let gasto=0;
  regs.forEach(r=>{gasto+=parseBRL(r.custo);});
  compras.forEach(c=>{gasto+=parseBRL(c.valor);});
  // economia (a) durante resistências, quando a pessoa informa quanto deixaria de gastar
  let ecoResist=0;fiss.forEach(f=>{ecoResist+=parseBRL(f.economia);});
  // economia (b) comparação com um gasto de referência semanal definido pela pessoa
  let ecoBase=0;const base=parseBRL(fin.base);
  if(base>0){
    // semanas desde o início do acompanhamento (objetivo, ou registro/compra mais antigo)
    const datas=[gO()?.data,...regs.map(r=>r.data),...compras.map(c=>c.data)].filter(Boolean).sort();
    if(datas.length){
      const ini=new Date(datas[0]+'T00:00:00'),hj=new Date(hoje()+'T00:00:00');
      const dias=Math.max(1,Math.round((hj-ini)/864e5)+1);const semanas=dias/7;
      ecoBase=Math.max(0,base*semanas-gasto);
    }
  }
  const eco=ecoResist+ecoBase;
  return{gasto,eco,ecoResist,ecoBase,base,oculto:!!fin.oculto};
}
function renderFin(){
  const box=document.getElementById('finbox');if(!box)return;
  if(!box.dataset.ico){try{aplicarIcones(box);box.dataset.ico='1';}catch(e){}}
  const f=calcFin();
  const g=document.getElementById('fin-gasto'),e=document.getElementById('fin-eco'),ey=document.getElementById('fin-eye');
  if(f.oculto){g.textContent='R$ ••••';e.textContent='R$ ••••';if(ey)ey.textContent='🙈';}
  else{g.textContent=brl(f.gasto);e.textContent=brl(f.eco);if(ey)ey.textContent='👁️';}
}
function togFin(ev){if(ev){ev.stopPropagation();}const f=gFin();f.oculto=!f.oculto;sFin(f);renderFin();vib(8);}
// gasto da semana atual (usos + compras)
function gastoSemana(){
  const sem=semISO(hoje());let t=0;
  gR().forEach(r=>{if(r.data>=sem)t+=parseBRL(r.custo);});
  gCompras().forEach(c=>{if(c.data>=sem)t+=parseBRL(c.valor);});
  return t;
}
// aviso explícito quando passa do gasto médio (referência semanal)
function checkGastoAviso(){
  const base=parseBRL(gFin().base);if(base<=0)return;
  const sem=gastoSemana();if(sem<=base)return;
  const over=sem-base;
  document.getElementById('aviso-txt').textContent='Você já gastou mais do que a sua média semanal definida.';
  document.getElementById('aviso-sem').textContent=brl(sem);
  document.getElementById('aviso-base').textContent=brl(base);
  document.getElementById('aviso-over').textContent=brl(over);
  openMod('maviso');vib([40,60,40]);
}
function abrirFin(ev){if(ev&&ev.target&&ev.target.closest('.fineye'))return;if(!isPremium()){abrirPremium();return;}openMod('mfin');renderFinModal();}
function renderFinModal(){
  const f=calcFin();
  document.getElementById('mfin-gasto').textContent=brl(f.gasto);
  document.getElementById('mfin-eco').textContent=brl(f.eco);
  document.getElementById('mfin-eco-r').textContent=brl(f.ecoResist);
  document.getElementById('mfin-eco-b').textContent=brl(f.ecoBase);
  const bi=document.getElementById('mfin-base');if(bi&&document.activeElement!==bi)bi.value=gFin().base||'';
  {const bm=document.getElementById('mfin-base-mes'),bv=parseBRL(gFin().base);if(bm)bm.textContent=bv>0?' Equivale a ~'+brl(bv*4.345)+'/mês.':'';}
  // histórico de compras
  const compras=gCompras().slice().sort((a,b)=>(b.criado||'').localeCompare(a.criado||''));
  const el=document.getElementById('mfin-hist');
  if(!compras.length){el.innerHTML='<div style="text-align:center;color:var(--txs);font-size:calc(14px*var(--fz,1));padding:14px 0">Nenhuma compra registrada ainda.</div>';}
  else{el.innerHTML=compras.map(c=>`<div class="cpitem"><div style="flex:1"><div style="font-weight:700;font-size:calc(14px*var(--fz,1))">${esc(c.item||c.substancia||'Compra')}</div><div style="font-size:calc(14px*var(--fz,1));color:var(--txs)">${fdt(c.data)}${c.local?' · '+esc(c.local):''}</div></div><div style="font-weight:800;color:var(--dk);white-space:nowrap">${brl(parseBRL(c.valor))}</div><button class="cpdel" onclick="delCompra('${c.id}')" aria-label="Excluir">✕</button></div>`).join('');}
}
function salvarBase(){const v=document.getElementById('mfin-base').value.trim();const f=gFin();f.base=v;sFin(f);renderFinModal();renderFin();toast('✓ Referência salva');}
function delCompra(id){const c=gCompras().filter(x=>x.id!==id);sCompras(c);renderFinModal();renderFin();renderCompras();vib(10);toast('Compra removida');}
// lista de compras na aba Registros (premium)
function renderCompras(){
  const c=document.getElementById('compras-l');if(!c)return;
  const compras=gCompras().slice().sort((a,b)=>(b.criado||'').localeCompare(a.criado||''));
  const cnt=document.getElementById('compras-count');if(cnt)cnt.textContent=compras.length+(compras.length===1?' compra':' compras');
  let body;
  if(!compras.length)body='<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);padding:0 4px 12px">Nenhuma compra registrada ainda.</div>';
  else body=compras.map(cp=>`<div class="hi"><div class="hie">${nemSvg(cp.substancia||'')}</div><div class="hib"><div class="hin">${esc(cp.item||cp.substancia||'Compra')}</div><div class="him">${fdt(cp.data)}${cp.local?' · '+esc(cp.local):''}</div></div><div style="font-weight:800;color:var(--dk);white-space:nowrap;align-self:center">${brl(parseBRL(cp.valor))}</div><div class="kw"><button aria-label="Mais opções" class="kebab" onclick="toggleKebab(this,event)" title="Opções">⋯</button><div class="kmenu"><button class="dan" onclick="delCompra('${cp.id}')">🗑️ Apagar</button></div></div></div>`).join('');
  if(isPremium()){c.classList.remove('premgate','locked');c.innerHTML=body;}
  else{c.classList.add('premgate','locked');c.innerHTML=`<div class="premgate-body">${body}</div>`+premOverlayHTML('Registros de compra','Acompanhe seus gastos e o quanto você economiza — no premium.');}
}
// destaque do hero adaptado ao OBJETIVO escolhido no onboarding
function metaDestaque(regs){
  const goal=(gO()||{}).goal;
  if(goal==='parar'){const n=_consecSemUso();return{num:n,unit:n===1?'dia sem usar':'dias sem usar',marco:n,tipo:'semuso'};}
  if(goal==='reduzir'){
    const sem=regs.filter(r=>r.data>=semISO(hoje())).length;
    const iniAnt=isoLocalDelta(-7),fimAnt=isoLocalDelta(-1);
    const ant=regs.filter(r=>r.data>=iniAnt&&r.data<=fimAnt).length;
    return{num:sem,unit:sem===1?'uso esta semana':'usos esta semana',marco:0,tipo:'usos',ant};
  }
  const s=streak(regs);
  if(goal==='rd')return{num:s,unit:s===1?'dia de cuidado':'dias de cuidado',marco:s,tipo:'streak'};
  return{num:s,unit:s===1?'dia acompanhando':'dias acompanhando',marco:s,tipo:'streak'};
}
// data ISO local deslocada por N dias (para janelas semanais)
function isoLocalDelta(n){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()+n);return d.toISOString().slice(0,10);}
// abre o "o que significam" com o texto do destaque adaptado ao objetivo
function abrirInfoHero(){
  const d=metaDestaque(gR());
  const T={semuso:['Dias sem usar','Quantos dias seguidos você está sem registrar uso. É o número que mais importa em quem busca <strong>parar</strong> — cada dia conta, e recomeçar faz parte.'],
    usos:['Usos esta semana','Quantos registros de uso você fez nos últimos 7 dias. Pra quem quer <strong>reduzir</strong>, o alvo é essa barra descer no seu ritmo — comparada à semana anterior.'],
    streak:['Dias de cuidado','Quantos dias seguidos você se cuidou de alguma forma: um check-in, uma reflexão, resistir a uma fissura ou um registro. Não é sobre acertar nem sobre usar menos, é sobre estar presente.']};
  const t=T[d.tipo]||T.streak;
  const et=document.getElementById('infi-destaque-t'),ed=document.getElementById('infi-destaque-d');
  if(et)et.textContent=t[0]; if(ed)ed.innerHTML=t[1];
  openMod('minfo');
}
function renderHero(st,mp,d){
  d=d||metaDestaque(gR());
  // mascote
  const mEl=document.getElementById('hero-mascot');
  if(mEl&&!mEl.getAttribute('src')){try{if(typeof brotoDataURI==='function')mEl.src=brotoDataURI();}catch(e){}}
  // anel = % da meta, com cor por faixa
  const r=46,circ=2*Math.PI*r,fg=document.getElementById('hero-ring-fg');
  if(fg){
    const cor= mp>=100?'#FFD24B':mp>=67?'#5CE3CF':mp>=34?'#9CF06B':'#FFB454';
    fg.style.stroke=cor;fg.style.filter='drop-shadow(0 0 5px '+cor+'88)';
    fg.style.strokeDasharray=circ.toFixed(1);requestAnimationFrame(()=>{fg.style.strokeDashoffset=(circ*(1-Math.min(100,mp)/100)).toFixed(1);});
  }
  // mensagem adaptativa (conforme o objetivo)
  const v=d.marco; const msg=document.getElementById('hero-msg');
  if(msg){
    if(d.tipo==='semuso'){
      msg.textContent= v>=30?'Um mês sem usar. Que conquista! 🏆':v>=14?'Duas semanas livre ✨':v>=7?'Uma semana sem usar 🌱':v>=3?'Firme! Cada dia conta 🔥':v>=1?'Um dia sem usar já é vitória 💪':'Recomeçar faz parte 💚';
    }else if(d.tipo==='usos'){
      const dif=(d.ant||0)-d.num;
      msg.textContent= d.num===0?'Semana sem registros de uso 🌱':dif>0?'Menos que a semana passada 📉 Mandou bem!':dif<0?'Semana mais puxada — sem culpa, siga no seu ritmo 💚':'Acompanhando de perto 🌿';
    }else{
      msg.textContent= v>=30?'Lendário. Que jornada! 🏆':v>=14?'Você tá voando ✨':v>=7?'Uma semana inteira 🌱':v>=3?'Pegando o ritmo 🔥':v>=1?'Começou! Um dia de cada vez 💪':'Todo recomeço é válido 💚';
    }
  }
  // mascote reagindo: badge de humor + coroa (usa o valor do objetivo)
  const bd=document.getElementById('hero-badge');
  if(bd)bd.textContent= d.tipo==='usos'?(d.num===0?'😌':'🙂'):(v>=30?'🤩':v>=14?'😎':v>=7?'😄':v>=1?'🙂':'😴');
  const cr=document.getElementById('hero-crown');if(cr)cr.classList.toggle('on',d.tipo!=='usos'&&v>=30);
  // confete ao bater um marco (dias sem usar OU sequência) — uma vez por marco
  try{
    if(d.tipo!=='usos'){
      const marcos=[3,7,14,30,60,100];
      if(marcos.includes(v)){
        const k='dr_marco_'+d.tipo+'_'+uid()+'_'+v;
        if(!localStorage.getItem(k)){localStorage.setItem(k,'1');setTimeout(()=>{try{confete();vib([20,40,20]);toast('🎉 '+v+' '+d.unit+'!');}catch(e){}},700);}
      }
    }
  }catch(e){}
  // folhas flutuantes (uma vez)
  const lv=document.getElementById('hero-leaves');
  if(lv&&!lv.dataset.done){let h='';for(let i=0;i<7;i++){const sz=(7+Math.random()*9).toFixed(0);h+='<span class="hleaf" style="width:'+sz+'px;height:'+sz+'px;left:'+(Math.random()*100).toFixed(0)+'%;animation-duration:'+(7+Math.random()*6).toFixed(1)+'s;animation-delay:'+(Math.random()*7).toFixed(1)+'s"></span>';}lv.innerHTML=h;lv.dataset.done='1';}
  renderXP();
}

/* ══════════ GAMIFICAÇÃO — "Mestre de Si" ══════════ */
const NIVEIS=[
  {xp:0,t:'Observador(a)',ic:'👁️'},
  {xp:60,t:'Aprendiz',ic:'🌱'},
  {xp:180,t:'Praticante',ic:'🧭'},
  {xp:400,t:'Analista',ic:'🔍'},
  {xp:800,t:'Guardião(ã)',ic:'🛡️'},
  {xp:1500,t:'Mestre de Si',ic:'🏆'},
];
const gPlayer=()=>ls('dr_player_'+uid())||{xp:0};
const sPlayer=p=>ls('dr_player_'+uid(),p);
function nivelDe(xp){let cur=NIVEIS[0],nxt=null;for(let i=0;i<NIVEIS.length;i++){if(xp>=NIVEIS[i].xp){cur=NIVEIS[i];nxt=NIVEIS[i+1]||null;}}return{cur,nxt};}
const CEL_SUB={
  'Aprendiz':'Você deu os primeiros passos. Continua, no seu ritmo. 🌱',
  'Praticante':'Tá virando hábito — e hábito de cuidado muda tudo. 🧭',
  'Analista':'Você já enxerga seus padrões. Isso é autoconhecimento. 🔍',
  'Guardião(ã)':'Você protege seu bem-estar todo dia. Que força. 🛡️',
  'Mestre de Si':'O topo da jornada: presença, consciência e cuidado. 🏆',
};
function addXP(n,motivo){
  if(!n)return;const p=gPlayer();const antes=nivelDe(p.xp||0).cur;
  p.xp=(p.xp||0)+n;sPlayer(p);
  const depois=nivelDe(p.xp).cur;renderXP();
  if(depois.t!==antes.t){setTimeout(()=>abrirCelebra(depois,p.xp),500);}
  else{const fl=document.getElementById('xp-flash');if(fl){fl.textContent='+'+n+' XP';fl.classList.remove('on');void fl.offsetWidth;fl.classList.add('on');}}
}
function abrirCelebra(nivel,xp){
  const el=document.getElementById('celebra');if(!el){toast('🎉 Novo título: '+nivel.ic+' '+nivel.t);return;}
  document.getElementById('cel-badge').textContent=nivel.ic;
  document.getElementById('cel-nome').textContent=nivel.t;
  document.getElementById('cel-sub').textContent=CEL_SUB[nivel.t]||'Você está cuidando de si — e isso conta. 💚';
  document.getElementById('cel-xp').textContent='⭐ '+(xp||gPlayer().xp||0)+' XP acumulados';
  const b=document.getElementById('cel-broto');if(b)b.innerHTML=brotoSVG();
  // confete
  const cc=document.getElementById('cel-confetti');if(cc){const cores=['#7BD98A','#FFD24B','#5CE3CF','#FF8A7A','#B79AF7','#FFA470'];let h='';for(let i=0;i<70;i++){h+='<i style="left:'+(Math.random()*100).toFixed(1)+'%;background:'+cores[i%cores.length]+';animation-duration:'+(2.2+Math.random()*2).toFixed(2)+'s;animation-delay:'+(Math.random()*1.2).toFixed(2)+'s;transform:rotate('+(Math.random()*360|0)+'deg)"></i>';}cc.innerHTML=h;}
  el.classList.add('on');
  try{vib([30,50,30,50,60]);}catch(e){}
}
function fecharCelebra(){const el=document.getElementById('celebra');if(el){el.classList.remove('on');const cc=document.getElementById('cel-confetti');if(cc)cc.innerHTML='';}}
// concede XP de "pausa pra mente" no máx 1x/dia
function xpPausa(){const k='dr_xp_pausa_'+uid()+'_'+hoje();if(!localStorage.getItem(k)){localStorage.setItem(k,'1');addXP(4,'pausa');}}
function renderXP(){
  const el=document.getElementById('hero-rank');if(!el)return;
  const p=gPlayer();const{cur,nxt}=nivelDe(p.xp||0);
  const base=cur.xp,teto=nxt?nxt.xp:cur.xp;const prog=nxt?Math.round(((p.xp-base)/(teto-base))*100):100;
  el.innerHTML=`<div class="hr-tit">${cur.ic} ${esc(cur.t)}</div><div class="hr-bar"><div class="hr-bar-fill" style="width:${prog}%"></div></div><div class="hr-xp">${nxt?((p.xp||0)+' / '+teto+' XP'):'XP máx 🏆'}</div>`;
}
// ── Missão diária ──
const MISSOES=[
  {id:'reg',ic:'📓',t:'Registre como você está hoje',cta:'Registrar',go:()=>openMod('mreg'),done:()=>gR().some(r=>r.data===hoje())},
  {id:'pausa',ic:'🧘',t:'Faça uma pausa de 2 minutos',cta:'Ir',go:()=>goPg('p-jogos'),done:()=>!!localStorage.getItem('dr_xp_pausa_'+uid()+'_'+hoje())},
  {id:'diario',ic:'✍️',t:'Escreva uma linha no diário',cta:'Escrever',go:()=>{goPg('p-ref');setTimeout(()=>{const t=document.getElementById('cmpta');if(t){try{expCmp();}catch(e){}t.focus();}},90);},done:()=>gRef().some(r=>r.data===hoje())},
  {id:'carta',ic:'🔮',t:'Sorteie uma carta de reflexão',cta:'Ir',go:()=>goPg('p-ref'),done:()=>!!localStorage.getItem('dr_carta_'+uid()+'_'+hoje())},
];
function missaoDoDia(){const s=hoje();let h=0;for(let i=0;i<s.length;i++)h=(h*31+s.charCodeAt(i))>>>0;return MISSOES[h%MISSOES.length];}
function abrirRank(){
  const c=document.getElementById('rank-list');if(!c)return;
  const xp=gPlayer().xp||0;const curT=nivelDe(xp).cur.t;
  c.innerHTML=NIVEIS.map(n=>{const at=xp>=n.xp;const cur=curT===n.t;return `<div class="rankr${cur?' cur':''}"><div class="rankr-ic">${n.ic}</div><div class="rankr-b"><div class="rankr-t">${esc(n.t)}</div><div class="rankr-x">a partir de ${n.xp} XP</div></div><div class="rankr-st">${cur?'★':(at?'✓':'🔒')}</div></div>`;}).join('');
  openMod('mrank');
}
function missaoGo(){missaoDoDia().go();}
/* ── SEU DIA HOJE (ritual diário) ── */
function diaSteps(){
  const hj=hoje();
  return [
    {ic:'☀️',l:'Check-in',done:gCK().data===hj,go:()=>{const c=document.getElementById('ck-strip');if(c){c.style.display='block';c.scrollIntoView({behavior:'smooth',block:'center'});}}},
    {ic:'📓',l:'Registrar',done:gR().some(r=>r.data===hj)||gRef().some(r=>r.data===hj),go:()=>openMod('mreg')},
    {ic:'🧘',l:'Pausa',done:!!localStorage.getItem('dr_xp_pausa_'+uid()+'_'+hj),go:()=>goPg('p-jogos')},
  ];
}
function diaGo(i){const s=diaSteps()[i];if(s&&!s.done)s.go();else if(s)s.go();}
function renderDiaHoje(){
  const c=document.getElementById('h-missao');if(!c)return;
  const steps=diaSteps();const feitos=steps.filter(s=>s.done).length;const total=steps.length;const completo=feitos===total;
  const st=streak(gR());const risco=!completo&&st>=2&&!steps[0].done&&!steps[1].done;
  if(completo){const k='dr_dia_'+uid()+'_'+hoje();if(!localStorage.getItem(k)){localStorage.setItem(k,'1');try{addXP(15,'dia');}catch(e){}setTimeout(()=>{try{confete();}catch(e){}},250);}}
  c.innerHTML=`<div class="dia${completo?' ok':''}">
    <div class="dia-hd"><span class="dia-l">${completo?'🎉 Dia completo!':'☀️ Seu dia hoje'}</span><span class="dia-c">${feitos}/${total}</span></div>
    <div class="dia-bar"><div class="dia-bar-f" style="width:${Math.round(feitos/total*100)}%"></div></div>
    <div class="dia-steps">${steps.map((s,i)=>`<button class="dia-step${s.done?' done':''}" onclick="diaGo(${i})"><span class="dia-step-ic">${s.done?'✓':s.ic}</span><span class="dia-step-l">${s.l}</span></button>`).join('')}</div>
    ${completo?'<div class="dia-msg">Mandou bem! Ritual de hoje cumprido · +15 XP 💚</div>':(risco?`<div class="dia-msg risco">🌱 Seus ${st} dias de cuidado seguem hoje. Um check-in, uma reflexão ou um registro mantém.</div>`:'')}
  </div>`;
}
/* ── REGISTRO RÁPIDO (1 toque) ── */
function periodoAgora(){const h=new Date().getHours();return h<6?'Madrugada':h<12?'Manhã':h<18?'Tarde':'Noite';}
function renderQuick(){
  const c=document.getElementById('h-quick');if(!c)return;
  const regs=gR();if(!regs.length){c.innerHTML='';return;}
  const last=regs[regs.length-1];
  c.innerHTML=`<button class="quickreg" onclick="registroRapido()"><span class="quickreg-ic">⚡</span><span class="quickreg-tx">Registrar igual ao último<b>${nemSvgSm(last.substancia)} ${esc(last.substancia)}${last.qtd?' · '+esc(last.qtd):''}</b></span><span class="quickreg-go">+</span></button>`;
}
let _quickData=null;
function limiteDia(){return gC().limD||3;}
function limiteSemana(){return gC().limS||12;}
function registroRapido(){
  const regs=gR();if(!regs.length){openMod('mreg');return;}
  const last=regs[regs.length-1];
  _quickData={substancia:last.substancia,substancias:regSubsArr(last),qtd:last.qtd||'',hr:periodoAgora(),ctx:last.ctx||'',emocao:last.emocao||'😐',emoLabel:last.emoLabel||'',custo:last.custo||''};
  document.getElementById('quick-card').innerHTML=`<div class="quick-card"><div class="quick-card-ic">${nemSvg(last.substancia)}</div><div><div class="quick-card-n">${esc(last.substancia)}${last.qtd?' · '+esc(last.qtd):''}</div><div class="quick-card-m">${periodoAgora()} · agora</div></div></div>`;
  // alertas de cuidado
  const hj=hoje();const hojeRegs=regs.filter(r=>r.data===hj);const semRegs=regs.filter(r=>r.data>=semISO(hj));const lim=limiteDia(),limS=limiteSemana();const al=[];
  if(hojeRegs.length>=lim)al.push({t:'⚠️ Limite do dia atingido',d:`Você já registrou ${hojeRegs.length}x hoje (seu limite é ${lim}). Registrar a realidade é ótimo — mas que tal uma pausa antes? 💚`});
  if(last.criado){const mins=Math.round((Date.now()-new Date(last.criado).getTime())/60000);if(mins>=0&&mins<90)al.push({t:'⏱️ Faz pouco tempo',d:`Só ${mins} min desde o último. Espaçar reduz os riscos — respira fundo? 🌿`});}
  if(semRegs.length>=limS)al.push({t:'📅 Uso alto na semana',d:`São ${semRegs.length} registros nos últimos 7 dias (seu limite é ${limS}). Sem culpa — talvez seja um bom momento pra um cuidado extra. 🌿`});
  document.getElementById('quick-alert').innerHTML=al.map(a=>`<div class="quick-alert"><b>${a.t}</b><span>${a.d}</span></div>`).join('');
  document.getElementById('quick-confirm').textContent=al.length?'Registrar mesmo assim':'Confirmar registro';
  openMod('mquick');
}
function confirmarQuick(){
  if(!_quickData){closeMod('mquick');return;}
  const q=_quickData;
  const reg={id:'r'+Date.now(),substancia:q.substancia,substancias:q.substancias||[q.substancia],qtd:q.qtd,hr:q.hr,ctx:q.ctx,emocao:q.emocao,emoLabel:q.emoLabel,custo:q.custo,gatilhos:[],obs:'',data:hoje(),criado:new Date().toISOString()};
  const r2=gR();r2.push(reg);sR(r2);
  try{addXP(5,'registro');}catch(e){}
  closeMod('mquick');vib(12);_quickData=null;
  const cfg=gC();const cH=gR().filter(r=>r.data===hoje()).length;
  if(cfg.notif&&cH>=limiteDia())notif('⚠️','Atenção ao ritmo',`Você registrou ${cH}x hoje. Cuidar é também desacelerar 💚`);
  toast('✓ Registro confirmado');renderHome();try{passaOferecer();}catch(e){}
}
const PASSA_FRASES=[
  'Voc\u00ea n\u00e3o est\u00e1 sozinho(a) nessa.',
  'Um dia de cada vez j\u00e1 \u00e9 cuidado.',
  'Reca\u00edda n\u00e3o apaga o seu progresso.',
  'Orgulho de voc\u00ea ter aberto o app hoje.',
  'Seu ritmo \u00e9 v\u00e1lido, sem pressa.',
  'Se cuidar tamb\u00e9m \u00e9 resist\u00eancia.',
  'O simples fato de voc\u00ea estar aqui j\u00e1 diz muito.',
  'Vai com leveza, amanh\u00e3 tem mais.'
];
function passaRenderChips(){
  const c=document.getElementById('passa-chips');if(!c)return;
  c.innerHTML=PASSA_FRASES.map(function(f,i){return '<button class="passa-chip" onclick="passaEnviar('+i+')">\u201c'+esc(f)+'\u201d</button>';}).join('');
}
function passaOferecer(){
  if(!_SB||!U||U.id==='demo')return;
  const k='dr_passa_of_'+uid()+'_'+hoje();
  try{if(localStorage.getItem(k))return;localStorage.setItem(k,'1');}catch(e){}
  setTimeout(function(){try{passaRenderChips();openMod('mpassa');}catch(e){}},900);
}
async function passaEnviar(i){
  if(_SB&&U&&U.id!=='demo'){if(!redePode('passa_enviar'))return;try{await _SB.rpc('passa_enviar',{p_frase:i});}catch(e){}}
  try{closeMod('mpassa');}catch(e){}
  try{toast('Enviado. Vai chegar em algu\u00e9m \ud83d\udc9a');}catch(e){}
}
async function renderPassa(){
  const c=document.getElementById('h-passa');if(!c)return;
  if(!_SB||!U||U.id==='demo'){c.innerHTML='';return;}
  try{if(localStorage.getItem('dr_passa_rx_'+uid()+'_'+hoje())==='done'){c.innerHTML='';return;}}catch(e){}
  const keyF='dr_passa_rxf_'+uid()+'_'+hoje();
  let fi=null;try{fi=localStorage.getItem(keyF);}catch(e){}
  if(fi===null||fi===undefined){
    try{const r=await _SB.rpc('passa_receber');fi=(typeof r.data==='number')?r.data:-1;}catch(e){fi=-1;}
    try{localStorage.setItem(keyF,String(fi));}catch(e){}
  }
  fi=parseInt(fi,10);
  if(isNaN(fi)||fi<0||fi>=PASSA_FRASES.length){c.innerHTML='';return;}
  c.innerHTML='<div class="passa-card"><div class="passa-h"><span>\ud83e\udd32</span> Algu\u00e9m deixou isso pra voc\u00ea</div><div class="passa-msg">\u201c'+esc(PASSA_FRASES[fi])+'\u201d</div><button class="passa-ty" onclick="passaRecebi()"><svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 20.7l-1.32-1.2C6 15.3 3 12.6 3 9.24 3 6.52 5.14 4.4 7.86 4.4c1.54 0 3.02.72 3.99 1.85.97-1.13 2.45-1.85 3.99-1.85C18.56 4.4 20.7 6.52 20.7 9.24c0 3.36-3 6.06-7.68 10.28z"/></svg> Recebi, obrigado</button></div>';
}
function passaRecebi(){
  try{localStorage.setItem('dr_passa_rx_'+uid()+'_'+hoje(),'done');}catch(e){}
  const c=document.getElementById('h-passa');if(c)c.innerHTML='';
  try{toast('\ud83d\udc9a');}catch(e){}
}
/* ── INSTALAR NA TELA INICIAL ── */
function renderInstall(){
  const c=document.getElementById('h-install');if(!c)return;
  const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;
  if(standalone){c.innerHTML='';return;}
  if(localStorage.getItem('dr_install_dismiss_'+uid())){c.innerHTML='';return;}
  const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);
  if(!window._deferredPrompt&&!isIOS){c.innerHTML='';return;}
  c.innerHTML=`<div class="installc"><div class="installc-ic">📲</div><div class="installc-b"><div class="installc-t">Tenha o dichava na tela inicial</div><div class="installc-d">${isIOS?'Toque em Compartilhar e depois em "Adicionar à Tela de Início"':'Acesso rápido e notificações, como um app'}</div></div>${isIOS?'':'<button class="installc-go" onclick="instalarApp()">Instalar</button>'}<button aria-label="Fechar" title="Fechar" class="installc-x" onclick="fecharInstall()">✕</button></div>`;
}
async function instalarApp(){
  const p=window._deferredPrompt;if(!p)return;p.prompt();try{await p.userChoice;}catch(e){}window._deferredPrompt=null;renderInstall();
}
function fecharInstall(){localStorage.setItem('dr_install_dismiss_'+uid(),'1');renderInstall();}

/* ── ÁRVORE DE HABILIDADES (Pausa pra Mente) ── */
// Obs: ferramentas de crise (respiração, grounding, surfar a onda) NÃO entram aqui —
// são sempre livres no Modo Crise. A trilha só desbloqueia recursos de relaxamento extra.
const HABS=[
  {id:'jogos',ic:'jogos',nome:'Jogos de foco',desc:'Ocupe as mãos e a cabeça',cond:()=>true,go:()=>{const g=document.querySelector('#p-jogos .zen-grid');if(g)g.scrollIntoView({behavior:'smooth',block:'center'});}},
  {id:'sons',ic:'son-floresta',nome:'Sons da natureza',desc:'Paisagens sonoras em loop',need:'3 dias de cuidado',prog:()=>[streak(gR()),3],go:()=>{const s=document.getElementById('zen-sons');if(s)s.scrollIntoView({behavior:'smooth',block:'start'});}},
  {id:'freq',ic:'tool-slider',nome:'Ruído & frequências',desc:'Ruído branco, 432Hz, binaural',need:'7 dias de cuidado',prog:()=>[streak(gR()),7],go:()=>{const s=document.getElementById('zen-freq');if(s)s.scrollIntoView({behavior:'smooth',block:'start'});}},
];
/* versão de testes: trilha liberada (troque para false pra reativar o bloqueio por streak) */
const TRILHA_LIVRE=true;
function habUnlocked(s){return TRILHA_LIVRE||(s.cond?s.cond():s.prog()[0]>=s.prog()[1]);}
function renderHabilidades(){
  const c=document.getElementById('zen-skills');if(!c)return;
  c.innerHTML='<div class="sktree">'+HABS.map(s=>{
    const un=habUnlocked(s);let sub=s.desc,prog='';
    if(!un&&s.prog){const[a,b]=s.prog();const aa=Math.min(a,b);sub='🔒 '+s.need+' · '+aa+'/'+b;prog=`<div class="sk-bar"><div class="sk-bar-f" style="width:${Math.round(aa/b*100)}%"></div></div>`;}
    return `<div class="sknode${un?' on':''}" ${un?`onclick="habGo('${s.id}')"`:''}><div class="sk-ic">${un?icon(s.ic):icon('cfg-pin')}</div><div class="sk-b"><div class="sk-n">${esc(s.nome)}</div><div class="sk-d">${sub}</div>${prog}</div><div class="sk-st">${un?'›':''}</div></div>`;
  }).join('')+'</div>';
  const sons=document.getElementById('zen-sons');if(sons)sons.style.display=habUnlocked(HABS.find(h=>h.id==='sons'))?'':'none';
  const freq=document.getElementById('zen-freq');if(freq)freq.style.display=habUnlocked(HABS.find(h=>h.id==='freq'))?'':'none';
  // celebra desbloqueios novos (só habilidades condicionais)
  HABS.forEach(s=>{if(s.prog&&habUnlocked(s)){const k='dr_hab_'+uid()+'_'+s.id;if(!localStorage.getItem(k)){localStorage.setItem(k,'1');setTimeout(()=>{try{confete();vib([20,40,20]);addXP(20,'habilidade');toast('🔓 Habilidade desbloqueada: '+s.nome+'!');}catch(e){}},500);}}});
}
function habGo(id){const s=HABS.find(h=>h.id===id);if(s&&habUnlocked(s))s.go();}

function renderAlts(regs){
  const c=document.getElementById('h-alts');c.innerHTML='';const cfg=gC();const hj=hoje();
  const cH=regs.filter(r=>r.data===hj).length,cS=regs.filter(r=>r.data>=semISO(hj)).length;
  if(cfg.notif&&cH>=cfg.limD)c.innerHTML+=`<div class="alt at"><div class="alti">⚠️</div><div class="altb"><div class="altt">Limite diário atingido</div><div class="altx">Você registrou ${cH} usos hoje (limite: ${cfg.limD}). Como você está?</div></div><button aria-label="Dispensar aviso" title="Dispensar aviso" class="altf" onclick="this.parentElement.remove()">✕</button></div>`;
  if(cfg.notif&&cS>=cfg.limS)c.innerHTML+=`<div class="alt at"><div class="alti">📊</div><div class="altb"><div class="altt">Limite semanal atingido</div><div class="altx">${cS} usos essa semana (limite: ${cfg.limS}).</div></div><button aria-label="Dispensar aviso" title="Dispensar aviso" class="altf" onclick="this.parentElement.remove()">✕</button></div>`;
  const st=streak(regs);
  if(st>=3)c.innerHTML+=`<div class="alt pos"><div class="alti">🔥</div><div class="altb"><div class="altt">${st} dias de registro seguidos!</div><div class="altx">Você está construindo uma prática consistente.</div></div><button aria-label="Dispensar aviso" title="Dispensar aviso" class="altf" onclick="this.parentElement.remove()">✕</button></div>`;
  try{ avalTalvezAbrir(regs); }catch(e){}
}

/* ══ AVALIAÇÃO DO APP (popup/modal, salva no Supabase) ══ */
function avalPodeMostrar(regs){
  try{
    if(_demo||typeof U==='undefined'||!U||U.id==='demo'||!_SB) return false;
    if(ls('dr_aval_done_'+uid())) return false;
    var ds=ls('dr_aval_dismiss_'+uid()); if(ds && (Date.now()-ds) < 30*864e5) return false;
    return !!(regs && regs.length>=3);
  }catch(e){ return false; }
}
var AVSTAR_SVG='<svg viewBox="0 0 24 24" width="36" height="36" aria-hidden="true" focusable="false"><path d="M12 2.7l2.63 5.33 5.88.86-4.25 4.15 1 5.86L12 16.99 6.74 18.75l1-5.86L3.49 8.74l5.88-.86z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round" stroke-linecap="round"/></svg>';
function _avalStarsHTML(sel,ro){
  var s='';
  for(var i=1;i<=5;i++){
    var on=(i<=(sel||0));
    var h=ro?'':(' onmouseenter="avalHover('+i+')" onmouseleave="avalLeave()" onfocus="avalHover('+i+')" onblur="avalLeave()" onclick="avalNota('+i+')"');
    s+='<button type="button" class="avst'+(on?' on':'')+'" data-n="'+i+'" aria-label="'+i+(i>1?' estrelas':' estrela')+'"'+(ro?' tabindex="-1" disabled':'')+h+'>'+AVSTAR_SVG+'</button>';
  }
  return s;
}
function _avSt(){ return document.querySelectorAll('#maval .avst'); }
function avalHover(n){ var a=_avSt(); for(var i=0;i<a.length;i++) a[i].classList.toggle('on', i<n); }
function avalLeave(){ avalHover(window._avalNota||0); }
function avalAbrir(){
  window._avalNota=0;
  var sub=document.getElementById('aval-sub'); if(sub) sub.textContent='Toque nas estrelas pra avaliar.';
  var b=document.getElementById('aval-body'); if(b) b.innerHTML='<div class="avstars" id="aval-stars">'+_avalStarsHTML(0,false)+'</div>';
  try{ openMod('maval'); }catch(e){}
}
function avalTalvezAbrir(regs){
  try{ if(window._avalShown) return; if(!avalPodeMostrar(regs)) return; window._avalShown=true; setTimeout(avalAbrir, 900); }catch(e){}
}
function avalNota(n){
  window._avalNota=n;
  try{ ls('dr_aval_done_'+uid(),1); }catch(e){}
  salvarAvaliacaoApp(n,null);
  var sub=document.getElementById('aval-sub'); if(sub) sub.textContent='Obrigado pela nota.';
  var b=document.getElementById('aval-body');
  if(b) b.innerHTML='<div class="avstars" style="margin-top:12px">'+_avalStarsHTML(n,true)+'</div>'
    +'<div class="avsub" style="text-align:center;margin:2px 0 9px">Quer contar em uma frase? (opcional)</div>'
    +'<textarea id="aval-com" rows="2" placeholder="O que você achou..." class="avta"></textarea>'
    +'<div style="display:flex;gap:8px;margin-top:9px"><button class="btn bv bsm" style="flex:1" onclick="avalEnviarComentario()">Enviar</button><button class="btn bout bsm" onclick="avalFechar()">Agora não</button></div>';
}
function avalEnviarComentario(){
  var el=document.getElementById('aval-com'); var c=el?(el.value||'').trim():'';
  if(c) salvarAvaliacaoApp(window._avalNota||null, c);
  avalFechar(); try{ toast('Obrigado pelo retorno!'); }catch(e){}
}
function avalFechar(){ try{ closeMod('maval'); }catch(e){} }
function avalDispensar(){ try{ ls('dr_aval_dismiss_'+uid(),Date.now()); }catch(e){} try{ closeMod('maval'); }catch(e){} }
async function salvarAvaliacaoApp(nota,comentario){
  try{
    if(!_SB||typeof U==='undefined'||!U) return;
    var row={user_id:U.id, nota:nota||null}; if(comentario!=null) row.comentario=comentario;
    await _SB.from('app_avaliacoes').upsert(row,{onConflict:'user_id'});
  }catch(e){}
}
function renderWds(regs){
  const c=document.getElementById('h-wds');c.innerHTML='';
  const hj=new Date();hj.setHours(12,0,0,0);const dias=['D','S','T','Q','Q','S','S'];const cfg=gC();
  for(let i=6;i>=0;i--){
    const d=new Date(hj);d.setDate(hj.getDate()-i);const iso=d.toISOString().split('T')[0];
    const cnt=regs.filter(r=>r.data===iso).length;const isHj=i===0;const at=cnt>=(cfg.limD||3);
    const cls='wdd'+(cnt>0?(at&&!isHj?' at':' ok'):'')+(isHj&&cnt===0?' hj':'');
    c.innerHTML+=`<div class="wd"><div class="wdl">${dias[d.getDay()]}</div><div class="${cls}">${cnt>0?'✓':d.getDate()}</div></div>`;
  }
}

function renderFeed(goal){
  const d=dica(goal),p=prmp(goal),c=document.getElementById('h-feed');
  c.innerHTML=`<div class="fc"><div class="fh"><div class="fav" style="background:var(--vf);color:var(--ve)">${d.i}</div><div style="flex:1"><div class="fn">Dica de RD</div><div class="ftm">Hoje</div></div><span class="ftag ftd">Dica</span></div><div class="ftt"><strong>${d.t}</strong><br>${d.x}</div><div class="fa"><button aria-label="Favoritar" title="Favoritar" class="fab2" onclick="this.textContent=this.textContent.includes('♡')?'♥':'♡'">♡</button></div></div><div class="fc"><div class="fh"><div class="fav" style="background:var(--roxof);color:var(--roxo)">💭</div><div style="flex:1"><div class="fn">Pergunta do dia</div><div class="ftm">Para refletir</div></div><span class="ftag ftr">Reflexão</span></div><div class="ftt">${p}</div><div class="fa"><button class="fab2" onclick="goPg('p-ref');respPrm()">✍️ Responder</button></div></div>`;
}

function renderResumo(regs,goal){
  // (removido) O card "Resumo da semana" foi desativado — mantém a home limpa.
  const c=document.getElementById('h-resumo');if(c)c.innerHTML='';
}

function abrirResumo(){
  const regs=gR();const sw=regs.filter(r=>r.data>=semISO(hoje()));const subs=[...new Set(sw.map(r=>r.substancia))];const mts=gM();
  document.getElementById('mresumo-c').innerHTML=`<div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:9px;margin-bottom:14px"><div class="sc2"><div class="sn">${sw.length}</div><div class="sl">registros</div></div><div class="sc2"><div class="sn v">${streak(regs)}</div><div class="sl">dias seq.</div></div><div class="sc2"><div class="sn r">${mts.filter(m=>m.ok).length}/${mts.length}</div><div class="sl">metas</div></div></div><div style="margin-bottom:12px"><div style="font-size:calc(14px*var(--fz,1));font-weight:700;color:var(--txm);margin-bottom:6px">Substâncias essa semana</div><div>${subs.length?subs.map(s=>`<span style="display:inline-block;background:var(--vf);color:var(--ve);border-radius:20px;padding:3px 10px;font-size:calc(14px*var(--fz,1));font-weight:600;margin:2px">${nemSvgSm(s)} ${s}</span>`).join(''):'Nenhum registro essa semana.'}</div></div>`;
  openMod('mresumo');
}
function salvResumo(){const tx=document.getElementById('resumo-prox').value.trim();if(!tx){toast('⚠️ Escreva algo.');return;}const refs=gRef();refs.push({id:'f'+Date.now(),texto:tx,emocao:'🎯',tag:'intenção',data:hoje(),criado:new Date().toISOString()});sRef(refs);blurAll();closeMod('mresumo');toast('✓ Intenção guardada!');}
function envResumoWPP(){const regs=gR(),sw=regs.filter(r=>r.data>=semISO(hoje())),mts=gM();const msg=encodeURIComponent(`dichava.app — Resumo de ${U?.nome}\n\n📊 Registros: ${sw.length}\n🔥 Dias seguidos: ${streak(regs)}\n🎯 Metas: ${mts.filter(m=>m.ok).length}/${mts.length} concluídas\n\nIntenção para a próxima semana: ${document.getElementById('resumo-prox').value||'—'}`);window.open(`https://wa.me/${WPP}?text=${msg}`,'_blank');}

function renderHistMini(regs){
  const c=document.getElementById('h-hist');const ul=regs.slice(-5).reverse();
  if(!ul.length){c.innerHTML='<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);text-align:center;padding:16px 18px">Nenhum registro ainda.<br>Toque em <strong>+</strong> para começar.</div>';return;}
  c.innerHTML=ul.map(r=>`<div class="hi" style="margin:0 18px"><div class="hie">${regSubsArr(r).map(s=>nemSvg(s)).join('')}</div><div class="hib"><div class="hin">${esc(regSubLabel(r))}</div><div class="him">${fdt(r.data)}${fhora(r)?' '+fhora(r):''}${r.ctx?' · '+esc(r.ctx):''}${!fhora(r)&&r.hr?' · '+r.hr:''}</div></div><div style="font-size:calc(19px*var(--fz,1))">${r.emocao||''}</div></div>`).join('');
}

/* ══ REGISTRO ══ */
function selEReg(btn,e,l){document.querySelectorAll('#reg-emg .emb').forEach(b=>b.classList.remove('on'));btn.classList.add('on');_eReg={emoji:e,label:l};}
function togChip(el){el.classList.toggle('on')}
function togGatOutro(el){el.classList.toggle('on');const w=document.getElementById('reg-gat-outro-w');const on=el.classList.contains('on');w.style.display=on?'block':'none';if(on){const i=document.getElementById('reg-gat-outro');i.focus();}else{document.getElementById('reg-gat-outro').value='';}}
function regSubChg(){const mostra=(_regSubs&&_regSubs.includes('outra'))||document.getElementById('reg-sub').value==='outra';document.getElementById('reg-outra-w').style.display=mostra?'block':'none';}
function ctxChg(){const w=document.getElementById('reg-ctx-outro-w');if(w)w.style.display=document.getElementById('reg-ctx').value==='Outro'?'block':'none';}
function fissCtxChg(){const w=document.getElementById('fiss-ctx-outro-w');if(w)w.style.display=document.getElementById('fiss-ctx').value==='Outro'?'block':'none';}
function fissSubChg(){const w=document.getElementById('fiss-outra-w');if(!w)return;const mostra=(_fissSubs&&_fissSubs.includes('outra'))||document.getElementById('fiss-sub').value==='outra';w.style.display=mostra?'block':'none';}
let _regSubs=[];let _fissSubs=[];
function regSubsArr(r){return (r&&r.substancias&&r.substancias.length)?r.substancias:(r&&r.substancia?[r.substancia]:[]);}
function regSubLabel(r){const a=regSubsArr(r);return a.length?a.join(' + '):'Sem substância';}
/* abre a tabela de misturas por cima do registro, pré-preenchida */
function verMisturaReg(){
  const nomes=_regSubs.map(v=>v==='outra'?'Outra':v.replace(/^[^\w]+ /,''));
  if(nomes.length<2){toast('Selecione duas substâncias.');return;}
  const map={'Cocaína':'Cocaína / Crack','Crack':'Cocaína / Crack'};
  const toCmb=n=>map[n]||n;
  try{openCombo();
    const mc=document.getElementById('mcombo');if(mc)mc.style.zIndex='800';
    const sa=document.getElementById('cmb-a'),sb=document.getElementById('cmb-b');
    const has=(s,v)=>[...s.options].some(o=>o.value===v);
    const a=toCmb(nomes[0]),b=toCmb(nomes[1]);
    if(has(sa,a))sa.value=a;if(has(sb,b))sb.value=b;
    if(nomes.length>2)toast('Mostrando as 2 primeiras — confira os outros pares também.');
    calcCombo();
  }catch(e){}
}
function salvReg(){
  blurAll();
  const sub=document.getElementById('reg-sub').value;
  if(!_eReg){toast('⚠️ Selecione um estado emocional.');shk(document.getElementById('reg-emg'));return;}
  const chips=[...document.querySelectorAll('#mreg .chip.on')].map(c=>c.textContent).filter(t=>t!=='Outro');
  {const go=document.getElementById('reg-gat-outro-chip');const gv=document.getElementById('reg-gat-outro').value.trim();if(go&&go.classList.contains('on')&&gv)chips.push(gv);}
  const selVals=_regSubs.length?_regSubs:(sub?[sub]:[]);
  const outraTxt=document.getElementById('reg-outra').value.trim();
  const subsNomes=selVals.map(v=>v==='outra'?(outraTxt||'Outra'):v.replace(/^[^\w]+ /,''));
  const qv=document.getElementById('reg-quando').value;const qd=qv?new Date(qv):new Date();
  const dados={substancia:subsNomes[0]||'',substancias:subsNomes,qtd:document.getElementById('reg-qtd').value.trim(),quando:qv||agoraDT(),data:qv?qv.slice(0,10):hoje(),hr:periodoDe(qd.getHours()),ctx:(document.getElementById('reg-ctx').value==='Outro'?(document.getElementById('reg-ctx-outro').value.trim()||'Outro'):document.getElementById('reg-ctx').value),emocao:_eReg.emoji,emoLabel:_eReg.label,gatilhos:chips,obs:document.getElementById('reg-obs').value.trim()};
  const regs=gR();
  const editando=_editRegId;
  if(editando){const i=regs.findIndex(r=>r.id===editando);if(i>=0)regs[i]={...regs[i],...dados};}
  else{regs.push({id:'r'+Date.now(),...dados,criado:new Date().toISOString()});}
  sR(regs);
  // reset
  document.getElementById('reg-sub').value='';document.getElementById('reg-qtd').value='';document.getElementById('reg-obs').value='';document.getElementById('reg-ctx').value='';document.getElementById('reg-quando').value='';document.getElementById('reg-outra-w').style.display='none';{const co=document.getElementById('reg-ctx-outro');if(co)co.value='';const cow=document.getElementById('reg-ctx-outro-w');if(cow)cow.style.display='none';}
  document.querySelectorAll('#reg-emg .emb').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('#mreg .chip').forEach(c=>c.classList.remove('on'));
  {const gw=document.getElementById('reg-gat-outro-w');if(gw)gw.style.display='none';const gi=document.getElementById('reg-gat-outro');if(gi)gi.value='';}
  document.querySelectorAll('#reg-subgrid .subbtn').forEach(b=>b.classList.remove('on'));_regSubs=[];{const mb=document.getElementById('reg-mix-btn');if(mb)mb.style.display='none';}
  const tt=document.querySelector('#mreg .mt');if(tt)tt.textContent='Novo registro 📓';
  _eReg=null;_editRegId=null;closeMod('mreg');vib(15);
  if(!editando)try{addXP(5,'registro');}catch(e){}
  toast(editando?'✓ Registro atualizado':'✓ Registro guardado 💚');
  if(!editando)try{passaOferecer();}catch(e){}
  try{renderHome();renderHist();renderGraf();renderCqs();}catch(e){}
  try{const st=streak(gR());if(st===7||st===30||st===90)premNudge('streak');}catch(e){}
  try{if(getComputedStyle(document.getElementById('p-agenda')).display!=='none')renderCal();}catch(e){}
  if(editando)return;
  const cfg=gC();const cH=regs.filter(r=>r.data===hoje()).length;const cS=regs.filter(r=>r.data>=semISO(hoje())).length;
  if(cfg.notif&&cH===cfg.limD)notif('⚠️','Limite diário atingido',`Você chegou a ${cH} registros hoje.`);
  else if(cfg.notif&&cS===cfg.limS)notif('📊','Limite semanal atingido',`${cS} registros essa semana.`);
  try{
    const _metas=(typeof gM==='function'?gM():[])||[];
    const _lim=_metas.find(m=>m.tipo==='limite');
    let _passou=false; if(_lim){ const _pr=metaLimiteProg(_lim); _passou=!!(_pr&&!_pr.dentro); }
    const _negs=['😵','😰','😔','😞','😣']; const _rs=gR(); const _last=_rs[_rs.length-1]; const _ult=_rs.slice(-5);
    const _dificil=_last&&_negs.includes(_last.emocao)&&_ult.filter(r=>_negs.includes(r.emocao)).length>=2;
    if(_passou) setTimeout(function(){nudgeProf('limite');},1500);
    else if(_dificil) setTimeout(function(){nudgeProf('humor');},1500);
  }catch(e){}
}
function limparRegs(){sR([]);renderHome();toast('Registros apagados.');}
/* ══ COMPRAS ══ */
let _cpSubs=[];
function salvCompra(){
  blurAll();
  const valor=document.getElementById('cp-valor').value.trim();
  if(parseBRL(valor)<=0){toast('⚠️ Informe o valor da compra.');shk(document.getElementById('cp-valor'));return;}
  const sub=document.getElementById('cp-sub').value;
  const subNome=sub?sub.replace(/^[^\w]+ /,''):'';
  const dataV=document.getElementById('cp-data').value||hoje();
  const compra={id:'cp'+Date.now(),item:document.getElementById('cp-item').value.trim(),valor,substancia:subNome,qtd:document.getElementById('cp-qtd').value.trim(),local:document.getElementById('cp-local').value.trim(),obs:document.getElementById('cp-obs').value.trim(),data:dataV,criado:new Date().toISOString()};
  const cs=gCompras();cs.push(compra);sCompras(cs);
  document.getElementById('cp-item').value='';document.getElementById('cp-valor').value='';document.getElementById('cp-qtd').value='';document.getElementById('cp-local').value='';document.getElementById('cp-obs').value='';document.getElementById('cp-sub').value='';document.getElementById('cp-data').value='';
  document.querySelectorAll('#cp-subgrid .subbtn').forEach(b=>b.classList.remove('on'));
  closeMod('mcompra');vib(15);toast('✓ Compra registrada 🛒');
  try{renderFin();renderCompras();}catch(e){}
  try{checkGastoAviso();}catch(e){}
}
function abrirNovo(){openMod('mnovo');}
function fecharReg(){
  _editRegId=null;_eReg=null;
  const tt=document.querySelector('#mreg .mt');if(tt)tt.textContent='Novo registro 📓';
  closeMod('mreg');
}

/* ══ FISSURA ══ */
function selEFiss(btn,e,l){document.querySelectorAll('#fiss-emg .emb').forEach(b=>b.classList.remove('on'));btn.classList.add('on');_eFiss={emoji:e,label:l};}
function salvFiss(){
  blurAll();
  const sub=document.getElementById('fiss-sub').value;if(!sub){toast('⚠️ Selecione uma substância.');return;}
  const selVals=_fissSubs.length?_fissSubs:(sub?[sub]:[]);
  const outraTxt=document.getElementById('fiss-outra').value.trim();
  const subsNomes=selVals.map(v=>v==='outra'?(outraTxt||'Outra'):v.replace(/^[^\w]+ /,''));
  if(selVals.includes('outra')&&!outraTxt){toast('⚠️ Escreva a substância.');return;}
  const cs=document.getElementById('fiss-ctx');const ctxVal=cs?(cs.value==='Outro'?(document.getElementById('fiss-ctx-outro').value.trim()||'Outro'):cs.value):'';
  const fiss={id:'fs'+Date.now(),substancia:subsNomes[0],substancias:subsNomes,intens:_fI||'—',emocao:_eFiss?.emoji||'',ctx:ctxVal,fez:document.getElementById('fiss-fez').value.trim(),economia:document.getElementById('fiss-eco').value.trim(),depois:document.getElementById('fiss-dep').value.trim(),data:hoje(),criado:new Date().toISOString()};
  const fs=gFs();fs.push(fiss);sFs(fs);
  {const fe=document.getElementById('fiss-eco');if(fe)fe.value='';}
  document.getElementById('fiss-sub').value='';document.getElementById('fiss-fez').value='';document.getElementById('fiss-dep').value='';{const fc=document.getElementById('fiss-ctx');if(fc)fc.value='';const fco=document.getElementById('fiss-ctx-outro');if(fco)fco.value='';const fcw=document.getElementById('fiss-ctx-outro-w');if(fcw)fcw.style.display='none';}
  document.getElementById('fiss-outra').value='';const fow=document.getElementById('fiss-outra-w');if(fow)fow.style.display='none';
  document.querySelectorAll('#fiss-subgrid .subbtn').forEach(b=>b.classList.remove('on'));_fissSubs=[];
  document.querySelectorAll('#fiss-emg .emb').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('#fiss-int .ib').forEach(b=>b.classList.remove('on'));
  _eFiss=null;_fI=null;closeMod('mfiss');vib([20,40,20]);confete();try{addXP(15,'resistencia');}catch(e){}toast('🏆 Registrado! Resistir é um ato de cuidado.');renderHome();try{premNudge('resist');}catch(e){}try{setTimeout(function(){nudgeIndica('resist');},1600);}catch(e){}
}

/* ══ CALENDÁRIO ══ */
function renderCal(){
  const regs=gR();const ano=_calDt.getFullYear();const mes=_calDt.getMonth();
  const meses=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
  document.getElementById('cal-mes').textContent=meses[mes]+' '+ano;
  const limD=(gC().limD||3);const hj=hoje();let html='';
  for(let i=0;i<new Date(ano,mes,1).getDay();i++)html+='<button aria-hidden="true" tabindex="-1" class="cald out" disabled></button>';
  for(let d=1;d<=new Date(ano,mes+1,0).getDate();d++){
    const iso=`${ano}-${String(mes+1).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
    const cnt=regs.filter(r=>r.data===iso).length;let cls='cald';
    if(iso===hj)cls+=' hj';if(iso===_calSel)cls+=' sl';
    if(cnt>0)cls+=(cnt>=limD?' at':' tm');
    html+=`<button class="${cls}" onclick="calSel('${iso}')">${d}</button>`;
  }
  document.getElementById('calg').innerHTML=html;
  if(_calSel)renderDdet(regs);
}
function calNav(dir){_calDt.setMonth(_calDt.getMonth()+dir);renderCal();}
function calSel(iso){_calSel=iso;renderCal();}
function renderDdet(regs){
  const det=document.getElementById('ddet');const ri=regs.filter(r=>r.data===_calSel);det.style.display='block';
  det.innerHTML=`<div class="ddet"><div class="ddett">${fdt(_calSel)} — ${ri.length?ri.length+' registro(s)':'nenhum registro'}</div>${ri.length?ri.map(r=>`<div class="dri"><div class="drie">${nemSvg(r.substancia)}</div><div class="drib"><div class="drin">${esc(r.substancia)}${r.qtd?' ('+esc(r.qtd)+')':''}</div><div class="drim">${fhora(r)||r.hr||''}${r.ctx?' · '+esc(r.ctx):''}${r.gatilhos?.length?' · '+esc(r.gatilhos.join(', ')):''}</div></div><div style="font-size:calc(18px*var(--fz,1))">${r.emocao||''}</div><div class="kw"><button aria-label="Mais opções" class="kebab" onclick="toggleKebab(this,event)" title="Opções">⋯</button><div class="kmenu"><button onclick="editReg('${r.id}')">✏️ Editar</button><button class="dan" onclick="delReg('${r.id}')">🗑️ Apagar</button></div></div></div>`).join(''):'<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:8px">Nenhum registro nesse dia.</div>'}<button class="btn bv bsm" style="margin-top:8px" onclick="openMod('mreg')">+ Adicionar registro</button></div>`;
}

/* ══ PROGRESSO ══ */
function renderProg(){renderMetas();renderInsights();renderCqs();}

// ── progresso automático das metas (lê os registros) ──
function _diasAtivosN(){const s=new Set();gR().forEach(r=>s.add(r.data));gRef().forEach(r=>s.add(r.data));(gProt()||[]).forEach(d=>s.add(d));return s.size;}
function _consecSemUso(){
  const regs=gR();const dias=new Set(regs.map(r=>r.data));
  const base=new Date();base.setHours(12,0,0,0);
  // início do acompanhamento: objetivo, ou registro mais antigo, ou hoje — não conta dias vazios antes disso
  const o=(typeof gO==='function'?gO():null);
  let startISO=(o&&o.data)?o.data:null;
  if(regs.length){const min=regs.map(r=>r.data).sort()[0];if(!startISO||min<startISO)startISO=min;}
  if(!startISO)startISO=base.toISOString().slice(0,10);
  let n=0;
  for(let i=0;i<366;i++){const x=new Date(base);x.setDate(base.getDate()-i);const iso=x.toISOString().slice(0,10);if(iso<startISO)break;if(dias.has(iso))break;n++;}
  return n;
}
function metaProg(m){
  const t=(m.titulo||'').toLowerCase();const regs=gR(),refs=gRef(),fiss=(typeof gFs==='function'?gFs():[]);
  const semStart=semISO(hoje());const regSem=regs.filter(r=>r.data>=semStart).length;const refSem=refs.filter(r=>r.data>=semStart).length;
  const nm=t.match(/(\d+)/);const num=nm?+nm[1]:null;
  if(/dias?\s*sem\s*(uso|usar)/.test(t))return{cur:_consecSemUso(),tot:num||7};
  if(/dias?\s*(de\s*)?(registro|acompanhamento)/.test(t))return{cur:_diasAtivosN(),tot:num||14};
  if(/reflex/.test(t))return{cur:refSem,tot:num||1};
  if(/(fissura|resist|vontade)/.test(t))return{cur:fiss.length,tot:num||5};
  if(/registr/.test(t)&&/(semana)/.test(t))return{cur:regSem,tot:num||3};
  if(/\dx\s*por\s*semana/.test(t))return{cur:regSem,tot:num||3};
  return null;
}
// ── meta de redução (limite por período; menos é melhor) ──
function metaLimiteProg(m){
  const regs=gR();
  const usos=m.periodo==='dia'?regs.filter(r=>r.data===hoje()).length:regs.filter(r=>r.data>=semISO(hoje())).length;
  const limite=Math.max(1,m.limite||1);
  return {usos,limite,dentro:usos<=limite,restante:Math.max(0,limite-usos)};
}
function renderMetas(){
  const mts=gM();const c=document.getElementById('metas-l');
  if(!mts.length){c.innerHTML='<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);padding:0 18px">Nenhuma meta definida.</div>';return;}
  let mudou=false;
  c.innerHTML=mts.map((m,i)=>{
    if(m.tipo==='limite'){
      const pr=metaLimiteProg(m);const pct=Math.min(Math.round(pr.usos/pr.limite*100),100);
      const per=m.periodo==='dia'?'hoje':'esta semana';
      const bar=pr.dentro?'linear-gradient(#5CE3CF,#5CE3CF)':'linear-gradient(#F2543D,#F2543D)';
      const badge=pr.dentro?`<span class="mcbg bok">${pr.usos}/${pr.limite}</span>`:`<span class="mcbg" style="background:var(--lrjf,#FDE7E1);color:#C62828">${pr.usos}/${pr.limite}</span>`;
      const msg=pr.dentro?`🎯 Dentro da meta — ${pr.restante} restante${pr.restante===1?'':'s'} ${per}`:`🎯 Passou do limite ${per} · recomeçar faz parte 🌿`;
      return `<div class="mc"><div class="mch"><div class="mct">${esc(m.titulo)}</div>${badge}</div><div class="pgb"><div class="pgf" style="width:${pct}%;background:${bar}"></div></div><div class="mc-auto">${msg}</div></div>`;
    }
    const p=metaProg(m);
    if(p){
      const cur=Math.max(0,Math.min(p.cur,p.tot)),tot=p.tot,pct=Math.round(cur/tot*100);
      // metas automáticas refletem a condição atual (completam e des-completam sozinhas)
      if(pct>=100&&!m.ok){m.ok=true;mudou=true;}
      else if(pct<100&&m.ok){m.ok=false;mudou=true;}
      const done=m.ok;
      return `<div class="mc ${done?'ok':''}"><div class="mch"><div class="mct">${esc(m.titulo)}</div><span class="mcbg ${done?'bok':'band'}">${done?'✓ Concluída':cur+'/'+tot}</span></div><div class="pgb"><div class="pgf" style="width:${done?100:pct}%;background:${done?'var(--v)':'linear-gradient(#5CE3CF,#5CE3CF)'}"></div></div><div class="mc-auto">📊 Atualiza sozinho conforme seus registros</div></div>`;
    }
    return `<div class="mc ${m.ok?'ok':''}"><div class="mch"><div class="mct">${esc(m.titulo)}</div><span class="mcbg ${m.ok?'bok':'band'}">${m.ok?'✓ Concluída':'Manual'}</span></div><div class="pgb"><div class="pgf" style="width:${m.ok?100:0}%;background:${m.ok?'var(--v)':'var(--cinm)'}"></div></div><button class="mc-btn" onclick="togMeta(${i})">${m.ok?'↩ Desmarcar':'✓ Marcar como concluída'}</button></div>`;
  }).join('');
  if(mudou){sM(mts);setTimeout(()=>{try{confete();vib([20,40,20]);addXP(25,'meta');toast('🎉 Meta concluída automaticamente!');}catch(e){}try{nudgeIndica('meta');}catch(e){}},300);}
}
function abrirCartas(){showV('vcartas');try{renderCartas();}catch(e){}}
function abrirPerfil(){
  const nome=U?.nome||'—';const in2=ini(nome);const obj=gO();const goal=OBJS.find(g=>g.id===obj?.goal);
  const p=gPlayer();const{cur}=nivelDe(p.xp||0);const regs=gR();const refs=gRef();const fiss=(typeof gFs==='function'?gFs():[]);
  const av=gAvatar();const pav=document.getElementById('perfil-av');pav.innerHTML=brotoColorSVG(av);pav.classList.add('av-broto');
  const pick=document.getElementById('perfil-avpick');if(pick){pick.innerHTML=Object.keys(AVATARES).map(k=>`<button class="avpick${k===av?' on':''}" data-v="${k}" onclick="escolherAvatar('${k}')" title="${AVATARES[k].n}">${brotoColorSVG(k)}</button>`).join('');pick.style.display='none';}
  const eb=document.getElementById('perfil-editav');if(eb)eb.textContent='✏️ Editar avatar';
  document.getElementById('perfil-nome').textContent=nome;
  document.getElementById('perfil-tit').textContent=cur.ic+' '+cur.t+' · '+(p.xp||0)+' XP';
  const stats=[['🔥',streak(regs),'dias de cuidado'],['📓',regs.length,'registros'],['✍️',refs.length,'reflexões'],['💪',fiss.length,'resistências']];
  document.getElementById('perfil-stats').innerHTML=stats.map(s=>`<div class="perfil-st"><div class="perfil-st-n">${s[1]}</div><div class="perfil-st-l">${s[0]} ${s[2]}</div></div>`).join('');
  const perf=gPerfil();const subs=(obj?.subs||[]).map(x=>x.replace(/^[^\wÀ-ú]+ /,''));
  let info='';
  info+=`<div class="perfil-row"><div class="perfil-k">🎯 Objetivo</div><div class="perfil-v">${esc(goal?.nome||'—')}</div></div>`;
  if(subs.length)info+=`<div class="perfil-row"><div class="perfil-k">🌿 Substâncias</div><div class="perfil-v">${subs.map(s=>`<span class="perfil-chip">${nemSvgSm(s)} ${esc(s)}</span>`).join('')}</div></div>`;
  const fmt=(k,ic,key)=>{const v=perf[key];if(v&&v.length)info+=`<div class="perfil-row"><div class="perfil-k">${ic} ${k}</div><div class="perfil-v">${v.map(x=>`<span class="perfil-chip">${esc(x)}</span>`).join('')}</div></div>`;};
  fmt('Motivação','💛','motivacao');fmt('Tempo de uso','⏳','tempo');fmt('Tentativas','🔁','tentativas');fmt('Desafios','🌊','desafio');
  if(obj?.data)info+=`<div class="perfil-row"><div class="perfil-k">📅 Membro desde</div><div class="perfil-v">${fdt(obj.data)}</div></div>`;
  document.getElementById('perfil-info').innerHTML=info;
  openMod('mperfil');
}

function togMeta(i){const m=gM();m[i].ok=!m[i].ok;sM(m);renderMetas();if(m[i].ok){vib([20,40,20]);confete();try{setTimeout(function(){nudgeIndica('meta');},1300);}catch(e){}}toast(m[i].ok?'🎉 Meta concluída!':'Meta desmarcada.');}

function addMetaLimite(){
  const inp=document.getElementById('ml-num');const n=Math.max(0,parseInt(inp.value||'0',10)||0);
  if(!n){shk(inp);return;}
  const per=document.getElementById('ml-per').value;
  const titulo=`Usar no máximo ${n} ${n===1?'vez':'vezes'} por ${per}`;
  const m=gM();
  if(m.some(x=>x.tipo==='limite'&&x.periodo===per)){toast('Você já tem uma meta de redução por '+per+'. Remova a antiga primeiro.');return;}
  m.push({id:'m'+Date.now(),tipo:'limite',limite:n,periodo:per,titulo,ok:false,criada:hoje()});
  sM(m);try{vib([15,30,15]);}catch(e){}openMetasMod();renderMetas();toast('✓ Meta de redução criada!');
}
function openMetasMod(){
  const mts=gM();
  document.getElementById('mmetas-l').innerHTML=mts.length?mts.map((m,i)=>{
    const ic=m.tipo==='limite'?'<div style="font-size:calc(17px*var(--fz,1))">🎯</div>':`<div style="font-size:calc(18px*var(--fz,1));cursor:pointer" onclick="togMetaMod(${i})">${m.ok?'✅':'⬜'}</div>`;
    return `<div style="display:flex;align-items:center;gap:10px;padding:10px 12px;background:var(--cin);border-radius:11px">${ic}<div style="flex:1;font-size:calc(14px*var(--fz,1));color:var(--tx)">${esc(m.titulo)}</div><button aria-label="Remover meta" title="Remover meta" style="background:none;border:none;font-size:calc(14px*var(--fz,1));color:var(--er);cursor:pointer" onclick="remMeta(${i})">✕</button></div>`;
  }).join(''):'<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);text-align:center;padding:6px">Nenhuma meta ainda. Crie uma abaixo.</div>';
  openMod('mmetas');
}
function togMetaMod(i){const m=gM();m[i].ok=!m[i].ok;sM(m);openMetasMod();renderMetas();}
function remMeta(i){const m=gM();m.splice(i,1);sM(m);openMetasMod();renderMetas();}
function addMeta(){const inp=document.getElementById('nova-meta');const tx=inp.value.trim();if(!tx){shk(inp);return;}const m=gM();m.push({id:'m'+Date.now(),titulo:tx,ok:false,criada:hoje()});sM(m);inp.value='';blurAll();openMetasMod();renderMetas();toast('✓ Meta adicionada!');}

function infoAtividade(){openMod('matividade');try{aplicarIcones(document.getElementById('matividade'));}catch(e){}}
function showInfo(t,html){document.getElementById('minfobox-t').textContent=t;document.getElementById('minfobox-b').innerHTML=html;openMod('minfobox');}
function infoMetas(){showInfo('Minhas metas','Suas metas de cuidado. Podem ser <strong>manuais</strong> (você marca como concluída quando quiser) ou <strong>automáticas</strong> — as com <strong>📊 "atualiza sozinho"</strong> acompanham seus registros e completam <strong>ou desmarcam</strong> conforme a realidade (ex.: "2 dias sem usar" reseta se você registra um uso).<br><br>Toque em <strong>editar</strong> para adicionar, remover ou concluir metas. 🌿');}
function infoInsights(){showInfo('Insights do seu padrão','Observações geradas a partir dos <strong>seus registros</strong> — horários mais comuns, contextos, gatilhos, gasto estimado e mais.<br><br>Quanto <strong>mais você registra</strong>, mais certeiros ficam. É só informação pra te ajudar a se conhecer — <strong>sem julgamento</strong>. 💚');}
function infoConquistas(){showInfo('Conquistas','Marcos da sua jornada que você desbloqueia usando o app: 1º registro, dias seguidos, 1ª reflexão, 1ª resistência, metas concluídas…<br><br>As <strong>esmaecidas</strong> ainda não foram alcançadas. Não é competição — é pra <strong>celebrar cada passo seu</strong>. 🌟');}
function infoHumor(){showInfo('Meu humor esta semana','Uma bolinha por dia, com a <strong>cor e o emoji</strong> do humor que você registrou no check-in. Dias sem registro ficam <strong>vazios (tracejados)</strong>.<br><br>Serve pra você enxergar <strong>como a semana foi</strong> emocionalmente, sem cobrança. 🌿');}
function infoResist(){showInfo('Resistência ativa','Toda vez que a vontade veio e <strong>você segurou</strong>, vira uma vitória aqui. Mostra <strong>quantas vezes você resistiu</strong> e o que fez no lugar.<br><br>Ótimo pra olhar num dia difícil e <strong>lembrar da sua força</strong>. 💪');}
function renderGraf(){
  const regs=gR();const lbs=[],dt=[];const hj=new Date();hj.setHours(12,0,0,0);
  for(let i=6;i>=0;i--){
    const d=new Date(hj);d.setDate(hj.getDate()-i*7);
    const s=semISO(d.toISOString().slice(0,10)); // início da semana (segunda)
    const ini=new Date(s+'T12:00:00');const fim=new Date(ini);fim.setDate(ini.getDate()+6);
    const fimISO=fim.toISOString().slice(0,10);
    dt.push(regs.filter(r=>r.data>=s&&r.data<=fimISO).length);
    const p=s.split('-');lbs.push(i===0?'agora':(p[2]+'/'+p[1]));
  }
  const ctx=document.getElementById('graf');if(!ctx||typeof Chart==='undefined')return;if(_gC)_gC.destroy();
  _gC=new Chart(ctx,{type:'bar',data:{labels:lbs,datasets:[{label:'Registros',data:dt,backgroundColor:dt.map((v,idx)=>idx===dt.length-1?'rgba(45,162,87,.95)':'rgba(76,175,90,.55)'),borderRadius:6,borderSkipped:false}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{callbacks:{title:it=>it[0].label==='agora'?'Esta semana':'Semana de '+it[0].label,label:it=>it.raw+(it.raw===1?' registro de uso':' registros de uso')}}},scales:{x:{grid:{display:false},ticks:{font:{size:11,family:Figtree}}},y:{display:false,beginAtZero:true,ticks:{precision:0}}}}});
}

function renderCqs(){
  const regs=gR();const refs=gRef();const fiss=gFs();const st=streak(regs);
  const cqs=[{i:'dia-notebook',n:'1º registro',on:regs.length>=1},{i:'cq-fire',n:'3 dias',on:st>=3},{i:'cq-bolt',n:'7 dias',on:st>=7},{i:'prog-star',n:'30 dias',on:st>=30},{i:'reflexoes',n:'1ª reflexão',on:refs.length>=1},{i:'resistencia',n:'1ª resistência',on:fiss.length>=1},{i:'sec-meta',n:'Meta concluída',on:gM().some(m=>m.ok)},{i:'cq-medal',n:'50 registros',on:regs.length>=50}];
  document.getElementById('cqr').innerHTML=cqs.map(c=>`<div class="cq ${c.on?'on':''}"><div class="cqi">${icon(c.i)}</div><div class="cqn">${c.n}</div></div>`).join('');
}

function renderHist(){
  const regs=gR().slice().reverse();const c=document.getElementById('hist-l');
  const cnt=document.getElementById('hist-count');if(cnt)cnt.textContent=regs.length+(regs.length===1?' registro':' registros');
  if(!regs.length){c.innerHTML='<div style="text-align:center;padding:24px 18px;color:var(--txm)"><div class="hist-empty-ic">'+icon('prog-empty')+'</div><div style="font-size:calc(14px*var(--fz,1));font-weight:600">Nenhum registro ainda</div><div style="font-size:calc(14px*var(--fz,1));margin-top:3px">Toque em <strong>+ novo</strong> para começar a registrar.</div></div>';return;}
  c.innerHTML=regs.map(r=>`<div class="hi"><div class="hie">${regSubsArr(r).map(s=>nemSvg(s)).join('')}</div><div class="hib"><div class="hin">${esc(regSubLabel(r))}${r.qtd?' ('+esc(r.qtd)+')':''}</div><div class="him">${fdt(r.data)}${fhora(r)?' '+fhora(r):''}${!fhora(r)&&r.hr?' · '+r.hr:''}${r.ctx?' · '+esc(r.ctx):''}</div></div><div style="font-size:calc(18px*var(--fz,1))">${r.emocao||''}</div><div class="kw"><button aria-label="Mais opções" class="kebab" onclick="toggleKebab(this,event)" title="Opções">⋯</button><div class="kmenu"><button onclick="editReg('${r.id}')">✏️ Editar</button><button class="dan" onclick="delReg('${r.id}')">🗑️ Apagar</button></div></div></div>`).join('');
}
function delReg(id){
  if(!confirm('Excluir este registro?'))return;
  sR(gR().filter(r=>r.id!==id));
  try{renderHist();renderGraf();renderCqs();}catch(e){}
  try{if(getComputedStyle(document.getElementById('p-agenda')).display!=='none')renderCal();}catch(e){}
  try{renderHome();}catch(e){}
  toast('Registro excluído.');
}
function toggleKebab(btn,ev){if(ev)ev.stopPropagation();const w=btn.closest('.kw');if(!w)return;const open=w.classList.contains('open');document.querySelectorAll('.kw.open').forEach(x=>x.classList.remove('open'));if(!open)w.classList.add('open');}
document.addEventListener('click',e=>{const t=e.target;if(!t||typeof t.closest!=='function'||!t.closest('.kw'))document.querySelectorAll('.kw.open').forEach(x=>x.classList.remove('open'));});
let _editRegId=null;
function editReg(id){
  const r=gR().find(x=>x.id===id);if(!r)return;
  document.querySelectorAll('.kw.open').forEach(x=>x.classList.remove('open'));
  _editRegId=id;
  openMod('mreg');
  // preenche os campos
  const names=regSubsArr(r);_regSubs=[];
  const hidden=document.getElementById('reg-sub');
  names.forEach(nm=>{const sv=SUBS_REG.find(s=>s.replace(/^[^\w]+ /,'')===nm);if(sv){_regSubs.push(sv);}else{_regSubs.push('outra');document.getElementById('reg-outra').value=nm;}});
  hidden.value=_regSubs[0]||'';
  regSubChg();
  // marca os botões das substâncias (poliuso)
  document.querySelectorAll('#reg-subgrid .subbtn').forEach(b=>b.classList.toggle('on',_regSubs.includes(b.dataset.val)));
  {const mb=document.getElementById('reg-mix-btn');if(mb)mb.style.display=_regSubs.length>=2?'flex':'none';}
  document.getElementById('reg-qtd').value=r.qtd||'';
  // quando: usa r.quando; senão reconstrói da data + hora aproximada pelo período
  {const q=document.getElementById('reg-quando');if(r.quando){q.value=r.quando;}else if(r.data){const hMap={'Manhã':'09:00','Tarde':'15:00','Noite':'21:00','Madrugada':'03:00'};q.value=r.data+'T'+(hMap[r.hr]||'12:00');}else{q.value='';}}
  {const sel=document.getElementById('reg-ctx'),ctxv=r.ctx||'';const opts=[...sel.options].map(o=>o.value||o.textContent);if(ctxv&&opts.indexOf(ctxv)<0){sel.value='Outro';document.getElementById('reg-ctx-outro').value=ctxv;}else{sel.value=ctxv;}ctxChg();}
  document.getElementById('reg-obs').value=r.obs||'';
  // emoção
  _eReg=r.emocao?{emoji:r.emocao,label:r.emoLabel||''}:null;
  document.querySelectorAll('#reg-emg .emb').forEach(b=>b.classList.toggle('on',(b.getAttribute('onclick')||'').includes(r.emocao||'\u0000')));
  // gatilhos
  document.querySelectorAll('#mreg .chip').forEach(c=>c.classList.toggle('on',(r.gatilhos||[]).includes(c.textContent)));
  // gatilho customizado ("Outro"): qualquer gatilho salvo que não seja um chip conhecido
  {const known=[...document.querySelectorAll('#mreg .chips .chip')].map(c=>c.textContent).filter(t=>t!=='Outro');
   const custom=(r.gatilhos||[]).filter(g=>!known.includes(g));
   const oc=document.getElementById('reg-gat-outro-chip'),ow=document.getElementById('reg-gat-outro-w'),oi=document.getElementById('reg-gat-outro');
   if(custom.length){oc.classList.add('on');oi.value=custom.join(', ');ow.style.display='block';}else{oc.classList.remove('on');oi.value='';ow.style.display='none';}}
  const tt=document.querySelector('#mreg .mt');if(tt)tt.textContent='Editar registro ✏️';
}

/* ══ REFLEXÕES ══ */
function renderRef(){
  const obj=gO();renderCartas();renderArts(obj?.goal);
  // diário (movido pra Reflexões)
  const prtEl=document.getElementById('prt');if(prtEl)prtEl.textContent=prmp(obj?.goal);renderRefFeed();try{renderVizCount();}catch(e){}
  // reseta carta de reflexão pro verso
  const rc=document.getElementById('rcard');if(rc){rc.classList.remove('flip');const ac=document.getElementById('rcard-acts');if(ac)ac.style.display='none';}
  try{if(!/iphone|ipad|ipod/i.test(navigator.userAgent))ativarShake();}catch(e){}
}
const RCARDS=['O que seu corpo está pedindo agora?','Qual foi um pequeno cuidado que você teve consigo hoje?','O que costuma vir antes da vontade de usar?','Como você gostaria de se sentir amanhã de manhã?','Que emoção você anda evitando sentir?','O que te trouxe algum alívio recentemente?','Quem é alguém com quem você pode contar?','O que você diria a um amigo na sua situação?','Qual parte do seu dia foi mais leve?','O que você aprendeu sobre si essa semana?','Que necessidade o uso costuma tentar suprir?','Qual seria um próximo passo gentil pra você?','Do que você sente orgulho, mesmo que pequeno?','O que você precisa ouvir hoje?','Qual limite você gostaria de respeitar mais?','O que estava acontecendo da última vez que você se sentiu bem?','Que parte de você merece mais paciência?','O que mudaria se você fosse mais gentil consigo?','Que pensamento tem ocupado mais espaço na sua cabeça?','O que você faria hoje se não tivesse medo de errar?','Quando foi a última vez que você riu de verdade?','O que te ajuda a desacelerar quando tudo aperta?','Qual é uma coisa que você sente falta?','O que seu eu de 5 anos atrás acharia de você hoje?','Que conversa você está adiando ter?','O que costuma te acalmar de verdade?','Onde no corpo você sente a ansiedade?','Que situação costuma te puxar de volta pro uso?','O que seria descansar de verdade pra você?','Qual vitória sua passou despercebida essa semana?','O que você gostaria de soltar hoje?','Que parte do seu dia você gostaria de repetir?','O que você está aprendendo a aceitar?','Quem te faz sentir seguro(a)?','O que mudaria se você confiasse mais em você?','Que cuidado você daria a alguém que ama — e poderia dar a si?','O que te dá esperança ultimamente?','Qual sentimento você gostaria de sentir mais vezes?','O que seu silêncio anda tentando dizer?','Que peso você está carregando que não é seu?'];
const RSUBS=['Talvez descanso, água, comida ou só uma pausa. Escute sem cobrança.','Conta também o que parece banal: respirar, beber água, dizer não.','Um lugar, uma hora, uma emoção? Notar o gatilho já é meio caminho.','Imagine acordar assim. O que de pequeno te aproxima disso hoje?','Sentir não é afundar. Às vezes só nomear já alivia um pouco.','Vale o que durou só um instante. O que te fez bem ali?','Não precisa dar conta sozinho(a). Quem você poderia chamar?','Você costuma ser mais gentil com os outros. Vire isso pra dentro.','Procure o respiro do dia, por menor que tenha sido.','Toda semana ensina algo. O que essa te mostrou?','Calma? fuga? conexão? Entender a função abre outras saídas.','Pequeno e possível conta mais do que grande e distante.','Conquista não precisa ser grande pra ser real.','Que frase te acalmaria agora? Tente dizê-la a si.','Limites são cuidado, não punição. Qual pede atenção?','O que tinha ali? Talvez dê pra recriar um pedaço.','Com qual parte de você o apressar não funciona?','Imagine se tratar como trata quem você ama.','Dar nome ao que ronda costuma tirar parte do peso.','Errar faz parte de tentar. O que você ousaria?','Lembrar disso já muda um pouco o agora.','Vale ter isso à mão pro próximo aperto.','Saudade aponta pro que importa pra você.','Você atravessou coisas. Isso conta.','O que pesa mais: ter a conversa ou seguir adiando?','Diferente do que só distrai — o que de fato te assenta?','Peito, barriga, ombros? O corpo avisa antes da mente.','Mapear a situação ajuda a preparar um plano.','Descanso real nem sempre é dormir. O que seria pra você?','Nem toda vitória faz barulho. Qual passou batido?','O que você poderia largar, nem que por um dia?','O que vale guardar e trazer de novo amanhã?','Aceitar não é desistir; é parar de brigar com o que é.','Guarde esse nome pra quando precisar de chão.','Onde a dúvida te trava mais do que te protege?','Você merece a mesma gentileza que oferece.','Mesmo pequena, a esperança aponta um caminho.','O que aproxima você desse sentimento no dia a dia?','Às vezes o que não falamos pede mais atenção.','Nem toda culpa ou cobrança nasceu em você.'];
let _rcLast=-1,_rcArc=null,_rcSub='';
const ARCANAS=[
  {n:'A Lua',s:'🌙'},{n:'O Espelho',s:'🪞'},{n:'A Semente',s:'🌱'},{n:'A Onda',s:'🌊'},
  {n:'A Chama',s:'🕯️'},{n:'O Caminho',s:'🧭'},{n:'A Raiz',s:'🌿'},{n:'O Tempo',s:'⏳'},
  {n:'A Estrela',s:'✦'},{n:'O Silêncio',s:'🤍'},{n:'A Ponte',s:'🌉'},{n:'A Coragem',s:'🦁'},
  {n:'O Recomeço',s:'🌅'},{n:'A Pausa',s:'☕'},{n:'O Abraço',s:'🫂'},{n:'O Sol',s:'☀️'},
];
function virarCarta(force){
  const c=document.getElementById('rcard');if(!c)return;
  let i;do{i=Math.floor(Math.random()*RCARDS.length);}while(i===_rcLast&&RCARDS.length>1);_rcLast=i;
  _rcArc=ARCANAS[Math.floor(Math.random()*ARCANAS.length)];
  document.getElementById('rcard-q').textContent=RCARDS[i];
  _rcSub=RSUBS[i]||'';const qs=document.getElementById('rcard-qsub');if(qs)qs.textContent=_rcSub;
  const sym=document.getElementById('tarot-sym');if(sym)sym.textContent=_rcArc.s;
  const ban=document.getElementById('tarot-banner');if(ban)ban.textContent=_rcArc.n;
  if(force){c.classList.remove('flip');void c.offsetWidth;}
  c.classList.add('flip');
  document.getElementById('rcard-acts').style.display='flex';
  try{localStorage.setItem('dr_carta_'+uid()+'_'+hoje(),'1');}catch(e){}
  vib(8);
}
/* ── agitar o celular pra virar a carta ── */
let _shakeOn=false,_lastShake=0,_shakeLastMag=null;
function ativarShake(){
  if(_shakeOn)return;
  const start=()=>{window.addEventListener('devicemotion',onShakeMotion);_shakeOn=true;};
  if(typeof DeviceMotionEvent!=='undefined'&&typeof DeviceMotionEvent.requestPermission==='function'){
    DeviceMotionEvent.requestPermission().then(p=>{if(p==='granted')start();}).catch(()=>{});
  } else start();
}
function desativarShake(){if(!_shakeOn)return;window.removeEventListener('devicemotion',onShakeMotion);_shakeOn=false;_shakeLastMag=null;}
function onShakeMotion(e){
  const a=e.accelerationIncludingGravity;if(!a)return;
  const mag=Math.abs(a.x||0)+Math.abs(a.y||0)+Math.abs(a.z||0);
  if(_shakeLastMag===null){_shakeLastMag=mag;return;}
  const delta=Math.abs(mag-_shakeLastMag);_shakeLastMag=mag;
  if(delta>24){const now=Date.now();if(now-_lastShake>1000){_lastShake=now;
    const pref=document.getElementById('p-ref');
    if(pref&&getComputedStyle(pref).display!=='none'){const rc=document.getElementById('rcard');if(rc)virarCarta(rc.classList.contains('flip'));}
  }}
}
/* ── compartilhar a carta (imagem, tipo print) ── */
function cartaCanvas(q){
  const W=1080,H=1500,cv=document.createElement('canvas');cv.width=W;cv.height=H;const x=cv.getContext('2d');
  const arc=_rcArc||{n:'A Lua',s:'🌙'};const GOLD='#E6BE66',GOLD2='#FFE9A8',CREAM='#F6EFD6';
  // fundo místico
  const g=x.createRadialGradient(W/2,H*0.36,80,W/2,H*0.5,H*0.8);g.addColorStop(0,'#3a2b6e');g.addColorStop(.6,'#1c1340');g.addColorStop(1,'#0f0a22');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  // textura pontilhada
  x.fillStyle='rgba(230,190,102,.10)';for(let i=0;i<460;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,Math.random()*2.2,0,7);x.fill();}
  // estrelinhas brilhantes
  x.fillStyle='rgba(255,255,255,.8)';['✦','✧','✦','✧','✦','✧'].forEach((s,i)=>{x.font=(20+Math.random()*26|0)+'px serif';x.fillText(s,90+Math.random()*(W-180),150+Math.random()*(H-300));});
  // molduras douradas
  x.strokeStyle=GOLD;x.lineWidth=5;rrect(x,42,42,W-84,H-84,30);x.stroke();
  x.strokeStyle='rgba(230,190,102,.35)';x.lineWidth=16;rrect(x,66,66,W-132,H-132,22);x.stroke();
  x.textAlign='center';
  // cantos
  x.fillStyle=GOLD;x.font='44px serif';x.fillText('☾',110,150);x.fillText('✶',W-110,150);x.fillText('✷',110,H-120);x.fillText('☉',W-110,H-120);
  // topo
  x.fillStyle=GOLD;x.font='700 34px DM Sans, sans-serif';x.fillText('✦   C A R T A   D E   R E F L E X Ã O   ✦',W/2,250);
  // emblema sunburst dourado
  drawSunburst(x,W/2,470,150,GOLD2,GOLD);
  x.font='120px serif';x.fillText(arc.s,W/2,512);
  // pergunta
  x.fillStyle=CREAM;x.font='800 58px DM Sans, sans-serif';
  wrapText(x,q,W/2,720,W-230,74);
  // subtexto reflexivo
  if(_rcSub){x.fillStyle='#D9C99B';x.font='italic 34px DM Sans, sans-serif';wrapText(x,_rcSub,W/2,960,W-300,46);}
  // selo/banner com nome da carta
  const bw=Math.min(W-220,x.measureText(arc.n.toUpperCase()).width+180),bh=92,bx=(W-bw)/2,by=H-330;
  const bg=x.createLinearGradient(0,by,0,by+bh);bg.addColorStop(0,GOLD2);bg.addColorStop(1,GOLD);x.fillStyle=bg;rrect(x,bx,by,bw,bh,12);x.fill();
  x.strokeStyle='#B8923E';x.lineWidth=3;rrect(x,bx,by,bw,bh,12);x.stroke();
  x.fillStyle='#1c1340';x.font='62px "Bagel Fat One", system-ui';x.fillText(arc.n.toUpperCase(),W/2,by+64);
  // marca discreta
  x.fillStyle=GOLD;x.font='700 40px DM Sans, sans-serif';x.fillText('@dichava.app',W/2,H-130);
  return cv;
}
function drawSunburst(x,cx,cy,r,c1,c2){const n=48;for(let i=0;i<n;i++){const a=(i/n)*Math.PI*2;const rr=i%2?r:r*0.62;x.save();x.translate(cx,cy);x.rotate(a);x.beginPath();x.moveTo(0,-6);x.lineTo(rr,0);x.lineTo(0,6);x.closePath();x.fillStyle=i%2?c2:c1;x.globalAlpha=.9;x.fill();x.restore();}x.globalAlpha=1;x.beginPath();x.arc(cx,cy,r*0.42,0,7);x.fillStyle='rgba(28,19,64,.85)';x.fill();x.lineWidth=3;x.strokeStyle=c2;x.stroke();}
function rrect(x,a,b,w,h,r){x.beginPath();x.moveTo(a+r,b);x.arcTo(a+w,b,a+w,b+h,r);x.arcTo(a+w,b+h,a,b+h,r);x.arcTo(a,b+h,a,b,r);x.arcTo(a,b,a+w,b,r);x.closePath();}
function wrapText(ctx,text,cx,cy,maxW,lh){const words=text.split(' ');let line='',y=cy;const lines=[];words.forEach(w=>{const t=line?line+' '+w:w;if(ctx.measureText(t).width>maxW&&line){lines.push(line);line=w;}else line=t;});if(line)lines.push(line);y=cy-(lines.length-1)*lh/2;lines.forEach(l=>{ctx.fillText(l,cx,y);y+=lh;});}
async function compartilharCarta(){
  const q=document.getElementById('rcard-q').textContent||'';
  try{
    const cv=cartaCanvas(q);
    const blob=await new Promise(res=>cv.toBlob(res,'image/png'));
    const file=new File([blob],'carta-dichava.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      await navigator.share({files:[file],text:'Minha carta de reflexão de hoje 🔮 · dichava.app'});
    } else if(navigator.share){
      await navigator.share({title:'Carta de reflexão',text:q+'\n\n— dichava.app'});
    } else {
      const a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='carta-dichava.png';a.click();toast('🖼️ Imagem da carta baixada!');
    }
  }catch(e){toast('Não consegui compartilhar agora.');}
}
function responderCarta(){
  const q=document.getElementById('rcard-q').textContent;
  goPg('p-ref');
  setTimeout(()=>{const ta=document.getElementById('cmpta');if(!ta)return;ta.value=q+'\n\n';expCmp();autoR(ta);ta.focus();},80);
}
/* ═══════════ INDIQUE O DICHAVA (indicações / crescimento) ═══════════ */
var _indicaOrigem='', _indicaReaisN=null;
function _icoHeart(sz,fill){return '<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="'+(fill||'currentColor')+'" style="vertical-align:-2px"><path d="M12 21s-7-4.6-9.2-8.4C1.1 9.3 2.6 5.8 6 5.8c2 0 3.2 1.2 4 2.4.8-1.2 2-2.4 4-2.4 3.4 0 4.9 3.5 3.2 6.8C19 16.4 12 21 12 21Z"/></svg>';}
function _icoSprout(sz){return '<svg viewBox="0 0 24 24" width="'+sz+'" height="'+sz+'" fill="currentColor" style="vertical-align:-2px"><rect x="11.1" y="11" width="1.8" height="11" rx="0.9"/><path d="M12 14c-3.3 0-6-2.7-6-6 3.3 0 6 2.7 6 6Z"/><path d="M12 12c0-3.3 2.7-6 6-6 0 3.3-2.7 6-6 6Z"/></svg>';}
function _icoWhats(sz){return '<svg viewBox="0 0 32 32" width="'+sz+'" height="'+sz+'" fill="currentColor" style="vertical-align:-3px"><path d="M16 3C9.4 3 4 8.4 4 15c0 2.1.6 4.2 1.6 6L4 27l6.2-1.6c1.7.9 3.7 1.4 5.8 1.4 6.6 0 12-5.4 12-12S22.6 3 16 3Zm0 21.8c-1.8 0-3.6-.5-5.1-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2C6.6 9.8 10.8 5.6 16 5.6S25.4 9.8 25.4 15 21.2 24.8 16 24.8Zm5.4-7c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.7 1-.9 1.2-.2.2-.3.2-.6.1-1.8-.9-3-1.6-4.2-3.6-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5s-.7-1.6-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1.1 2.8 1.2 3c.1.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.5.8.6-.1 1.8-.7 2-1.4.3-.7.3-1.3.2-1.4-.1-.1-.3-.2-.5-.3Z"/></svg>';}
function _refCode(){
  var base=(typeof U!=='undefined'&&U&&U.id&&U.id!=='demo')?U.id:null;
  if(!base){try{base=localStorage.getItem('dr_anon');if(!base){base='anon'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);localStorage.setItem('dr_anon',base);}}catch(e){base='anon';}}
  var h=5381;for(var i=0;i<base.length;i++){h=((h<<5)+h+base.charCodeAt(i))>>>0;}
  return ('D'+h.toString(36).toUpperCase()).slice(0,7);
}
function _refLink(){return 'https://dichava.app/?ref='+_refCode();}
function indicaMsgPadrao(){return 'Tô usando um app que me ajuda a cuidar de mim no meu ritmo, com calma e sem julgamento. Acho que pode te fazer bem também. É gratuito pra começar.';}
function indicaEnviadas(){try{return +(localStorage.getItem('dr_indica_env')||0);}catch(e){return 0;}}
function _bumpEnviadas(){try{var n=indicaEnviadas()+1;localStorage.setItem('dr_indica_env',n);return n;}catch(e){return 0;}}
async function indicaReais(){
  try{
    if(!_SB||typeof U==='undefined'||!U||U.id==='demo')return null;
    var r=await _SB.rpc('indicacoes_contar',{p_code:_refCode()});
    if(r.error)return null;
    var d=r.data;
    return typeof d==='number'?d:(Array.isArray(d)?(d[0]||0):(d==null?null:+d));
  }catch(e){return null;}
}
async function registrarIndicacao(){
  try{
    if(!_SB||typeof U==='undefined'||!U||U.id==='demo')return;
    var code=localStorage.getItem('dr_ref_by');
    if(!code||code===_refCode())return;
    var r=await _SB.from('indicacoes').insert({referrer_code:code});
    if(!r.error){localStorage.removeItem('dr_ref_by');}
    else if(/duplicate|unique|indicado_id|already/i.test(r.error.message||'')){localStorage.removeItem('dr_ref_by');}
    /* outros erros (ex.: tabela ainda não criada) mantêm pra tentar de novo depois */
  }catch(e){}
}
function abrirIndica(origem){
  _indicaReaisN=null;
  openMod('mindica');
  renderIndicaBody(origem);
  indicaReais().then(function(n){ if(n!=null){ _indicaReaisN=n; var m=document.getElementById('mindica'); if(m&&m.classList.contains('on'))renderIndicaBody(_indicaOrigem);} });
}
function renderIndicaBody(origem){
  _indicaOrigem=origem||_indicaOrigem||'';
  var prev=document.getElementById('indica-msg');
  var msgAtual=(prev&&prev.value)?prev.value:indicaMsgPadrao();
  var env=indicaEnviadas(), reais=_indicaReaisN;
  var semeador=(reais!=null&&reais>=1)||env>=3;
  var impacto;
  if(reais!=null&&reais>0){impacto='<b style="font-size:calc(30px*var(--fz,1));color:var(--ve)">'+reais+'</b> '+(reais===1?'pessoa entrou':'pessoas entraram')+' pelo seu convite <span style="color:var(--ve)">'+_icoSprout(15)+'</span>';}
  else if(env>0){impacto='Você já enviou <b>'+env+'</b> '+(env===1?'convite':'convites')+'. Cada um pode mudar o dia de alguém.';}
  else{impacto='Ninguém precisa passar por isso sozinho. Um convite seu pode ser o começo.';}
  var badge=semeador?'<div style="display:inline-flex;align-items:center;gap:6px;font-size:calc(14px*var(--fz,1));font-weight:800;color:var(--ve);background:var(--vf);border-radius:999px;padding:4px 11px;margin-top:10px">'+_icoSprout(13)+' Você semeia cuidado</div>':'';
  var link=_refLink();
  var body=document.getElementById('indica-body');
  if(!body)return;
  body.innerHTML=
  '<div style="text-align:center">'
   +'<div style="width:66px;height:66px;margin:2px auto 12px;border-radius:22px;display:flex;align-items:center;justify-content:center;background:linear-gradient(#5CE3CF,#5CE3CF);box-shadow:0 8px 20px rgba(92,227,207,.35)"><svg viewBox="0 0 24 24" width="34" height="34" fill="#0c2a1b"><path d="M12 21s-7-4.6-9.2-8.4C1.1 9.3 2.6 5.8 6 5.8c2 0 3.2 1.2 4 2.4.8-1.2 2-2.4 4-2.4 3.4 0 4.9 3.5 3.2 6.8C19 16.4 12 21 12 21Z"/></svg></div>'
   +'<div class="mt c" style="margin-bottom:4px">Leve o dichava pra alguém</div>'
   +'<p style="font-size:calc(14px*var(--fz,1));color:var(--txs);line-height:1.6;margin:0 8px">'+impacto+'</p>'
   +badge
  +'</div>'
  +'<div style="margin-top:18px">'
   +'<label style="font-size:calc(14px*var(--fz,1));font-weight:700;color:var(--txs);display:block;margin-bottom:6px">Sua mensagem (edite como quiser)</label>'
   +'<textarea id="indica-msg" rows="4" oninput="this.style.height=\'auto\';this.style.height=this.scrollHeight+\'px\'" style="width:100%;box-sizing:border-box;border:1.5px solid var(--cinm);border-radius:14px;padding:12px 13px;font-family:inherit;font-size:calc(14px*var(--fz,1));color:var(--tx);background:var(--cin);resize:none;line-height:1.5">'+esc(msgAtual)+'</textarea>'
  +'</div>'
  +'<div style="display:flex;align-items:center;gap:8px;margin-top:12px;background:var(--cin);border:1px dashed var(--cinm);border-radius:12px;padding:10px 12px">'
   +'<span style="font-size:calc(14px*var(--fz,1));color:var(--txs);flex:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">'+esc(link)+'</span>'
   +'<button onclick="copiarLinkIndica()" style="border:none;background:var(--v);color:#fff;font-weight:800;font-size:calc(14px*var(--fz,1));border-radius:9px;padding:7px 12px;cursor:pointer">Copiar</button>'
  +'</div>'
  +'<button class="btn bv bfull" style="margin-top:16px" onclick="compartilharIndica()">'+_icoHeart(16,'#fff')+' Compartilhar convite</button>'
  +'<button class="btn bfull" style="margin-top:9px;background:#25D366;color:#fff" onclick="indicaWhats()">'+_icoWhats(18)+' Enviar no WhatsApp</button>'
  +'<p style="font-size:calc(14px*var(--fz,1));color:var(--txm);text-align:center;line-height:1.55;margin:14px 6px 2px">O convite é discreto: não revela nada sobre você nem sobre o motivo do uso. Quem entrar pelo seu link ajuda a rede a crescer.</p>';
}
function indicaCanvas(){
  var W=1080,H=1350,cv=document.createElement('canvas');cv.width=W;cv.height=H;var x=cv.getContext('2d');
  var G1='#9CF06B',G2='#5CE3CF',CREAM='#EAF7EE';
  var g=x.createRadialGradient(W/2,H*0.34,80,W/2,H*0.5,H*0.85);g.addColorStop(0,'#1e5638');g.addColorStop(.55,'#123c27');g.addColorStop(1,'#0c2a1b');
  x.fillStyle=g;x.fillRect(0,0,W,H);
  x.fillStyle='rgba(156,240,107,.09)';for(var i=0;i<380;i++){x.beginPath();x.arc(Math.random()*W,Math.random()*H,Math.random()*2.1,0,7);x.fill();}
  x.strokeStyle='rgba(156,240,107,.85)';x.lineWidth=4;rrect(x,44,44,W-88,H-88,34);x.stroke();
  x.strokeStyle='rgba(92,227,207,.28)';x.lineWidth=14;rrect(x,66,66,W-132,H-132,26);x.stroke();
  x.textAlign='center';
  var cx=W/2,cy=430;var eg=x.createLinearGradient(cx-110,cy-110,cx+110,cy+110);eg.addColorStop(0,G1);eg.addColorStop(1,G2);
  x.save();x.translate(cx,cy);x.scale(11,11);x.fillStyle=eg;
  x.beginPath();x.moveTo(0,7);x.bezierCurveTo(-1,5.6,-8,1.2,-8,-3.2);x.bezierCurveTo(-8,-6.2,-5.6,-8,-3.2,-8);x.bezierCurveTo(-1.4,-8,-.2,-6.8,0,-5.8);x.bezierCurveTo(.2,-6.8,1.4,-8,3.2,-8);x.bezierCurveTo(5.6,-8,8,-6.2,8,-3.2);x.bezierCurveTo(8,1.2,1,5.6,0,7);x.closePath();x.fill();
  x.restore();
  x.fillStyle=CREAM;x.font='800 62px DM Sans, sans-serif';
  wrapText(x,'Você também merece esse cuidado',W/2,700,W-210,76);
  x.fillStyle='#BFE8CC';x.font='italic 36px DM Sans, sans-serif';
  wrapText(x,'Um espaço pra se acompanhar, no seu ritmo.',W/2,905,W-280,50);
  x.font='800 46px DM Sans, sans-serif';
  var label='dichava.app';var bw=Math.min(W-260,x.measureText(label).width+150),bh=98,bx=(W-bw)/2,by=H-300;
  var bg=x.createLinearGradient(0,by,0,by+bh);bg.addColorStop(0,G1);bg.addColorStop(1,G2);x.fillStyle=bg;rrect(x,bx,by,bw,bh,49);x.fill();
  x.fillStyle='#0c2a1b';x.textBaseline='middle';x.fillText(label,W/2,by+bh/2+2);x.textBaseline='alphabetic';
  x.fillStyle='rgba(234,247,238,.72)';x.font='500 30px DM Sans, sans-serif';x.fillText('um convite de quem cuida de você',W/2,H-150);
  return cv;
}
async function compartilharIndica(){
  var msg=((document.getElementById('indica-msg')||{}).value||indicaMsgPadrao()).trim();
  var full=msg+'\n\n'+_refLink();
  try{
    var cv=indicaCanvas();
    var blob=await new Promise(function(res){cv.toBlob(res,'image/png');});
    var file=new File([blob],'dichava.png',{type:'image/png'});
    if(navigator.canShare&&navigator.canShare({files:[file]})){ await navigator.share({files:[file],text:full}); }
    else if(navigator.share){ await navigator.share({title:'dichava',text:full}); }
    else { var a=document.createElement('a');a.href=cv.toDataURL('image/png');a.download='dichava.png';a.click(); try{await navigator.clipboard.writeText(full);}catch(_){} toast('Imagem baixada e mensagem copiada!'); }
    _bumpEnviadas(); renderIndicaBody(_indicaOrigem);
  }catch(e){ if(e&&e.name==='AbortError')return; toast('Não consegui compartilhar agora.'); }
}
function indicaWhats(){
  var msg=((document.getElementById('indica-msg')||{}).value||indicaMsgPadrao()).trim();
  var full=msg+'\n\n'+_refLink();
  try{window.open('https://wa.me/?text='+encodeURIComponent(full),'_blank');}catch(e){}
  _bumpEnviadas(); renderIndicaBody(_indicaOrigem);
}
async function copiarLinkIndica(){
  try{await navigator.clipboard.writeText(_refLink());toast('Link copiado!');}
  catch(e){toast('Seu link: '+_refLink());}
}
let _profNudgeOrigem='';
function _podeNudgeProf(){
  try{ if(typeof U==='undefined'||!U||U.id==='demo')return false;
    var teste=false; try{teste=location.hostname.indexOf('dichava.app')===-1;}catch(e){}
    if(teste)return true; /* no teste aparece sempre pra validar */
    try{ if((gR()||[]).length<5) return false; }catch(e){}                 /* só pra quem já usa o app */
    var n=+(localStorage.getItem('dr_profnudge_n')||0); if(n>=4) return false; /* no máximo 4 vezes na vida toda */
    var last=+(localStorage.getItem('dr_profnudge_ts')||0);
    return (Date.now()-last) > 14*864e5;                                    /* no máximo 1 a cada 14 dias */
  }catch(e){return false;}
}
function nudgeProf(origem){
  if(!_podeNudgeProf())return;
  try{localStorage.setItem('dr_profnudge_ts',Date.now());localStorage.setItem('dr_profnudge_n',String((+(localStorage.getItem('dr_profnudge_n')||0))+1));}catch(e){}
  _profNudgeOrigem=origem||'';
  var txt=({
    limite:'Passar do limite que você mesmo definiu acontece, e faz parte do processo. Se quiser, dá pra conversar com um profissional da rede, no seu ritmo e sem julgamento.',
    humor:'Parece que tem sido um período mais pesado. Falar com alguém pode aliviar. Os profissionais da rede acolhem sem moralismo.'
  })[origem]||'Se quiser um apoio a mais, a rede dichava tem profissionais alinhados à redução de danos.';
  var b=document.getElementById('nudgeprof-b'); if(b)b.textContent=txt;
  openMod('mnudgeprof');
}
function _podeNudgeIndica(){
  try{ if(typeof U==='undefined'||!U||U.id==='demo')return false;
    var teste=false; try{teste=location.hostname.indexOf('dichava.app')===-1;}catch(e){}
    if(teste)return true; /* no site de teste o convite aparece sempre, pra poder validar */
    var last=+(localStorage.getItem('dr_indnudge_ts')||0);
    return (Date.now()-last)>4*864e5; }catch(e){return false;}
}
function nudgeIndica(origem){
  if(!_podeNudgeIndica())return;
  try{localStorage.setItem('dr_indnudge_ts',Date.now());}catch(e){}
  _indicaOrigem=origem||'';
  var txt=({
    resist:'Você acabou de cuidar de você. Alguém que você conhece pode estar precisando disso também.',
    meta:'Você concluiu uma meta. Que tal levar essa ferramenta pra alguém que também merece esse cuidado?',
    relatorio:'Seu progresso mostra que o dichava tem te ajudado. Quem mais poderia começar hoje?'
  })[origem]||'Se o dichava te faz bem, ele pode fazer bem pra mais alguém.';
  var b=document.getElementById('indnudge-b'); if(b)b.textContent=txt;
  openMod('mindnudge');
}
function renderDicaRef(goal){
  const d=dica(goal);document.getElementById('dica-ref').innerHTML=`<div style="background:#fff;border-radius:16px;border:1px solid var(--cinm);padding:15px"><div style="font-size:calc(25px*var(--fz,1));margin-bottom:7px">${d.i}</div><div style="font-family:Figtree,sans-serif;font-size:calc(14px*var(--fz,1));font-weight:700;color:var(--dk);margin-bottom:5px">${d.t}</div><div style="font-size:calc(14px*var(--fz,1));color:var(--txs);line-height:1.6">${d.x}</div></div>`;
}
const MOOD_W={'😊':['#8FE06B','#2DA257'],'😌':['#5CE3CF','#0C9C8C'],'😵':['#B79AF7','#6B43D6'],'😰':['#FFDD6E','#FB922E'],'😔':['#9DB2C8','#5E6B80']};
function renderHumorChart(){
  const c=document.getElementById('humor-week');if(!c)return;
  const regs=gR();const hj=new Date();hj.setHours(12,0,0,0);const dias=['D','S','T','Q','Q','S','S'];
  let row='',cnt=0;
  for(let i=6;i>=0;i--){
    const d=new Date(hj);d.setDate(hj.getDate()-i);const iso=d.toISOString().split('T')[0];
    const wd=dias[d.getDay()];const isToday=i===0;const rD=regs.filter(r=>r.data===iso);
    if(rD.length){
      const emo=rD[rD.length-1].emocao||'😌';const m=MOOD_W[emo]||MOOD_W['😌'];cnt++;
      row+=`<div class="hwd"><div class="hwb" style="background:linear-gradient(${m[1]},${m[1]})">${emo}</div><div class="hwl${isToday?' on':''}">${wd}</div></div>`;
    } else {
      row+=`<div class="hwd"><div class="hwb hwe${isToday?' today':''}"></div><div class="hwl${isToday?' on':''}">${wd}</div></div>`;
    }
  }
  const cap=cnt?`Você registrou seu humor em <strong>${cnt}</strong> ${cnt===1?'dia':'dias'} esta semana 💚`:'Registre como você se sente — cada dia conta, sem cobrança.';
  c.innerHTML=`<div class="hw-row">${row}</div><div class="hw-cap">${cap}</div>`;
}

function renderCartas(){
  const cartas=gCt();const c=document.getElementById('cartas-l');if(!c)return;const hj=new Date();hj.setHours(0,0,0,0);
  let body;
  if(!cartas.length){body='<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);padding:0 18px 13px">Nenhuma carta ainda. Escreva uma para você do futuro!</div>';}
  else{body=cartas.map((ct,i)=>{const ab=new Date(ct.abre);ab.setHours(0,0,0,0);const pode=hj>=ab;const dias=Math.max(0,Math.round((ab-hj)/864e5));
    return pode?`<div class="carta ok"><div class="cartai">✉️</div><div class="cartat">Carta para mim</div><div class="cartax" style="margin-top:6px">${esc(ct.texto)}</div><div class="cartabg">✓ Disponível para leitura</div></div>`:`<div class="carta"><div class="cartai">✉️</div><div class="cartat">Carta para mim</div><div class="cartax">Escrita em ${fdt(ct.data)}. Disponível em ${dias} dias.</div><div class="cartabg">🔒 Abre em ${fdt(ct.abre)}</div></div>`;
  }).join('');}
  if(isPremium()){c.classList.remove('premgate','locked');c.innerHTML=body;}
  else{c.classList.add('premgate','locked');c.innerHTML=`<div class="premgate-body">${body}</div>`+premOverlayHTML('Cartas para mim','Escreva mensagens pro seu eu do futuro e leia quando chegar a hora — no premium.');}
}

function salvCarta(){
  blurAll();const tx=document.getElementById('carta-tx').value.trim();if(!tx){toast('⚠️ Escreva sua carta.');return;}
  const prazo=parseInt(document.getElementById('carta-prazo').value);const ab=new Date();ab.setHours(12,0,0,0);ab.setDate(ab.getDate()+prazo);
  const c={id:'c'+Date.now(),texto:tx,data:hoje(),abre:isoLocal(ab),prazo};
  const cs=gCt();cs.push(c);sCt(cs);document.getElementById('carta-tx').value='';closeMod('mcarta');toast('✉️ Carta guardada! Disponível em '+prazo+' dias.');renderCartas();
}

function renderFiss(){
  const fiss=gFs().slice().reverse();const c=document.getElementById('fiss-l');const n=fiss.length;
  if(!n){c.innerHTML=`<div class="fss-empty">${icon('resistencia')}<div class="fss-empty-t">Toda vez que a vontade vem e você segura, é uma vitória.</div><div class="fss-empty-s">Toque em Registrar, aqui em cima, na próxima vez.</div></div>`;return;}
  const hero=`<div class="fss-hero"><div class="fss-hero-ic">${icon('resistencia')}</div><div><div class="fss-hero-n">${n}</div><div class="fss-hero-l">${n===1?'vez que você resistiu à vontade':'vezes que você resistiu à vontade'} 💜</div></div></div>`;
  c.innerHTML=hero+fiss.slice(0,5).map(f=>`<div class="fssi"><div class="fssie">${icon('resistencia')}</div><div class="fssib"><div class="fssin">${esc(regSubLabel(f))} — resistência ativa</div><div class="fssim">${fdt(f.data)}${f.intens&&f.intens!=='—'?' · intensidade '+f.intens+'/10':''}${f.ctx?' · '+esc(f.ctx):''}</div>${f.fez?`<div class="fssit">Fiz no lugar: ${esc(f.fez)}</div>`:''}<div class="fssibg">✓ Resistiu!</div></div></div>`).join('');
}

const REF_TAGS={conversa:{c:'#4CAF5A',i:'🌱',l:'Conversa'},'emoção':{c:'#EC5B95',i:'🎡',l:'Emoção'},trilha:{c:'#6B45C4',i:'✍️',l:'Trilha'},'intenção':{c:'#F2B705',i:'🎯',l:'Intenção'},'reflexão':{c:'#2E9AC4',i:'💭',l:'Diário'}};
function refTagInfo(t){return REF_TAGS[t]||{c:'#2E9AC4',i:'💭',l:(t?(t.charAt(0).toUpperCase()+t.slice(1)):'Diário')};}
const EMO_COL={'😊':'#F2B705','😄':'#F2B705','🙂':'#7BC96F','😌':'#2BB3A3','🥰':'#EC5B95','😍':'#EC5B95','😐':'#A1887F','😕':'#A1887F','😔':'#5B8DEF','😢':'#5B8DEF','😰':'#9B5DE5','😨':'#9B5DE5','😠':'#F0584A','😤':'#F0584A','😵':'#F0584A','🌱':'#4CAF5A','🎯':'#F2B705','✍️':'#6B45C4','🧭':'#4CAF5A','💚':'#4CAF5A'};
function emoCol(e){return EMO_COL[e]||'#8F9C88';}
function refGroupLabel(d){try{const h=new Date(hoje()+'T12:00:00'),dd=new Date(d+'T12:00:00');const diff=Math.round((h-dd)/864e5);if(diff<=0)return 'Hoje';if(diff===1)return 'Ontem';if(diff<7)return 'Esta semana';return dd.toLocaleDateString('pt-BR',{month:'long',year:'numeric'}).replace(/^\w/,function(m){return m.toUpperCase();});}catch(e){return '';}}
function refTime(r){try{if(r.criado)return new Date(r.criado).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});}catch(e){}return fdt(r.data);}
let _refFilter='todos';
function setRefFilter(t){_refFilter=t;renderRefFeed();try{vib(5);}catch(e){}}
function refToggleMore(btn){const tx=btn.previousElementSibling;if(!tx)return;const cl=tx.classList.toggle('clamp')===false;btn.textContent=tx.classList.contains('clamp')?'ver mais':'ver menos';}
function favRef(id,btn){const refs=gRef();const r=refs.find(x=>x.id===id);if(!r)return;r.fav=!r.fav;sRef(refs);btn.textContent=r.fav?'♥':'♡';const card=btn.closest('.rcard');if(card)card.classList.toggle('rc-fav',r.fav);try{vib(6);}catch(e){}}
function updateDiarioStat(){
  const el=document.getElementById('diario-stat');if(!el)return;
  const all=gRef();const tot=all.length;if(!tot){el.textContent='Sem filtro, sem julgamento — comece abaixo 🌱';return;}
  let wk=0;all.forEach(function(r){try{if(Math.round((new Date(hoje()+'T12:00:00')-new Date(r.data+'T12:00:00'))/864e5)<7)wk++;}catch(e){}});
  el.innerHTML='<b>'+tot+'</b> '+(tot===1?'reflexão':'reflexões')+' · <b>'+wk+'</b> esta semana';
}
function renderRefFeed(){
  try{updateDiarioStat();}catch(e){}
  const all=gRef().slice().reverse();const c=document.getElementById('ref-feed');if(!c)return;
  if(!all.length){c.innerHTML='<div class="ref-empty"><div class="ref-empty-ic">📖</div><b>Seu diário está em branco</b><span>Escreva uma reflexão, converse com o Dichavaldo ou registre uma emoção — tudo aparece aqui, do seu jeito.</span></div>';return;}
  const tags=[];all.forEach(function(r){const t=r.tag||'reflexão';if(tags.indexOf(t)<0)tags.push(t);});
  let h='<div class="ref-filters"><button class="ref-fc'+(_refFilter==='todos'?' on':'')+'" style="--c:#2E7D32" onclick="setRefFilter(\'todos\')">Tudo · '+all.length+'</button>';
  tags.forEach(function(t){const ti=refTagInfo(t);const n=all.filter(function(r){return (r.tag||'reflexão')===t;}).length;h+='<button class="ref-fc'+(_refFilter===t?' on':'')+'" style="--c:'+ti.c+'" onclick="setRefFilter(\''+t.replace(/'/g,'')+'\')">'+ti.i+' '+ti.l+' · '+n+'</button>';});
  h+='</div>';
  const list=all.filter(function(r){return _refFilter==='todos'||(r.tag||'reflexão')===_refFilter;});
  let lastG='';
  list.forEach(function(r){
    const g=refGroupLabel(r.data);if(g!==lastG){h+='<div class="ref-daygrp">'+g+'</div>';lastG=g;}
    const ti=refTagInfo(r.tag||'reflexão');const emo=r.emocao||'✍️';const col=emoCol(emo);
    const txt=(r.texto||'');const longo=txt.length>170||((txt.match(/\n/g)||[]).length>2);
    h+='<div class="rcard'+(r.fav?' rc-fav':'')+'"><div class="rcard-emo" style="--c:'+col+'">'+emo+'</div><div class="rcard-b">'+
      '<div class="rcard-top"><span class="rcard-tag" style="--c:'+ti.c+'">'+ti.i+' '+ti.l+'</span><span class="rcard-dt">'+refTime(r)+'</span><div class="kw"><button aria-label="Mais opções" class="kebab" onclick="toggleKebab(this,event)" title="Opções">⋯</button><div class="kmenu"><button onclick="editRef(\''+r.id+'\')">✏️ Editar</button><button class="dan" onclick="delRef(\''+r.id+'\')">🗑️ Apagar</button></div></div></div>'+
      (r.prompt?'<div class="rcard-q">💭 '+esc(r.prompt)+'</div>':'')+
      '<div class="rcard-tx'+(longo?' clamp':'')+'">'+esc(txt).replace(/\n/g,'<br>')+'</div>'+
      (longo?'<button class="rcard-more" onclick="refToggleMore(this)">ver mais</button>':'')+
      '<div class="rcard-ft"><button class="rcard-fav" onclick="favRef(\''+r.id+'\',this)">'+(r.fav?'♥':'♡')+'</button></div>'+
    '</div></div>';
  });
  c.innerHTML=h;
}

let _editRefId=null;
function editRef(id){
  const r=gRef().find(x=>x.id===id);if(!r)return;
  document.querySelectorAll('.kw.open').forEach(x=>x.classList.remove('open'));
  _editRefId=id;
  document.getElementById('edref-tx').value=r.texto||'';
  openMod('medref');
  setTimeout(()=>{const t=document.getElementById('edref-tx');t.focus();autoR(t);},80);
}
function salvEditRef(){
  blurAll();const tx=document.getElementById('edref-tx').value.trim();if(!tx){toast('⚠️ Escreva algo.');return;}
  const refs=gRef();const i=refs.findIndex(r=>r.id===_editRefId);if(i>=0){refs[i].texto=tx;sRef(refs);}
  _editRefId=null;closeMod('medref');toast('✓ Reflexão atualizada');renderRefFeed();
}
function delRef(id){
  if(!confirm('Apagar esta anotação?'))return;
  sRef(gRef().filter(r=>r.id!==id));renderRefFeed();toast('Anotação apagada.');
}

// ═══ FERRAMENTAS DE REFLEXÃO (Conversa, Roda das emoções, Cofre, Trilha) ═══
function addReflex(texto,emocao,tag){if(!texto)return;const refs=gRef();refs.push({id:'f'+Date.now(),texto:texto,emocao:emocao||'✍️',tag:tag||'reflexão',data:hoje(),criado:new Date().toISOString()});sRef(refs);try{addXP(8,'reflexao');}catch(e){}try{renderRefFeed();}catch(e){}}

// 1) Conversa com o Dichavaldo
const CONV_Q=['Como você está chegando aqui agora? Sem filtro — do jeitinho que tá.','O que tem ocupado mais a sua cabeça hoje?','E como isso tem mexido com você — no corpo, no humor, na vontade?','Do que você mais precisa neste momento? (descanso, acolhimento, uma decisão, companhia…)','Qual pequeno passo, por menor que seja, você pode dar hoje pra se cuidar?'];
let _convStep=0,_convAns=[];
function abrirConversa(){_convStep=0;_convAns=[];openMod('mconv');renderConv();try{const av=document.getElementById('conv-av');if(av&&typeof brotoDataURI==='function')av.src=brotoDataURI();}catch(e){}}
function renderConv(){
  const q=document.getElementById('conv-q'),tx=document.getElementById('conv-tx'),dots=document.getElementById('conv-dots'),nx=document.getElementById('conv-next'),bk=document.getElementById('conv-back');
  if(!q)return;
  q.textContent=CONV_Q[_convStep];
  tx.value=_convAns[_convStep]||'';
  dots.innerHTML=CONV_Q.map(function(_,i){return '<span class="'+(i===_convStep?'on':(i<_convStep?'done':''))+'"></span>';}).join('');
  nx.textContent=_convStep>=CONV_Q.length-1?'Guardar 💚':'Próxima';
  bk.style.visibility=_convStep>0?'visible':'hidden';
  setTimeout(function(){try{tx.focus();}catch(e){}},60);
}
function convNext(){
  const tx=document.getElementById('conv-tx');_convAns[_convStep]=tx.value.trim();
  if(_convStep<CONV_Q.length-1){_convStep++;renderConv();try{vib(6);}catch(e){}return;}
  let txt='';for(let i=0;i<CONV_Q.length;i++){if(_convAns[i])txt+='💭 '+CONV_Q[i]+'\n'+_convAns[i]+'\n\n';}
  txt=txt.trim();
  if(!txt){toast('Escreva ao menos uma resposta 💚');return;}
  addReflex(txt,'🌱','conversa');
  closeMod('mconv');toast('✓ Conversa guardada no diário 💚');try{confete();}catch(e){}
}
function convPrev(){const tx=document.getElementById('conv-tx');_convAns[_convStep]=tx.value.trim();if(_convStep>0){_convStep--;renderConv();}}

// 2) Roda das emoções
const EMO_CORE=[
  {n:'Alegria',e:'😊',c:'#F2B705',subs:['Feliz','Grato(a)','Animado(a)','Orgulhoso(a)','Esperançoso(a)','Aliviado(a)']},
  {n:'Tristeza',e:'😔',c:'#5B8DEF',subs:['Desanimado(a)','Solitário(a)','Magoado(a)','Vazio(a)','Cansado(a)','Saudoso(a)']},
  {n:'Raiva',e:'😠',c:'#F0584A',subs:['Irritado(a)','Frustrado(a)','Injustiçado(a)','Impaciente','Ressentido(a)']},
  {n:'Medo',e:'😨',c:'#9B5DE5',subs:['Ansioso(a)','Inseguro(a)','Preocupado(a)','Com vergonha','Sobrecarregado(a)']},
  {n:'Calma',e:'😌',c:'#2BB3A3',subs:['Tranquilo(a)','Em paz','Presente','Confiante','Descansado(a)']},
  {n:'Amor',e:'🥰',c:'#EC5B95',subs:['Acolhido(a)','Conectado(a)','Carinhoso(a)','Pertencente','Cuidado(a)']},
  {n:'Confuso(a)',e:'😵‍💫',c:'#A1887F',subs:['Perdido(a)','Indeciso(a)','Entorpecido(a)','Dividido(a)','Sem chão']}
];
let _emoStep=0,_emoCore=null,_emoSub=null;
function abrirRodaEmo(){_emoStep=0;_emoCore=null;_emoSub=null;openMod('memo');renderEmo();}
function _emoWheel(){
  const N=EMO_CORE.length,cx=125,cy=125,R=118,r=54,gap=0.028;
  let segs='';
  for(let i=0;i<N;i++){
    const a0=(-90+i*360/N)*Math.PI/180+gap,a1=(-90+(i+1)*360/N)*Math.PI/180-gap;
    const xo0=cx+R*Math.cos(a0),yo0=cy+R*Math.sin(a0),xo1=cx+R*Math.cos(a1),yo1=cy+R*Math.sin(a1);
    const xi1=cx+r*Math.cos(a1),yi1=cy+r*Math.sin(a1),xi0=cx+r*Math.cos(a0),yi0=cy+r*Math.sin(a0);
    const large=(a1-a0)>Math.PI?1:0;
    const d='M '+xo0.toFixed(1)+' '+yo0.toFixed(1)+' A '+R+' '+R+' 0 '+large+' 1 '+xo1.toFixed(1)+' '+yo1.toFixed(1)+' L '+xi1.toFixed(1)+' '+yi1.toFixed(1)+' A '+r+' '+r+' 0 '+large+' 0 '+xi0.toFixed(1)+' '+yi0.toFixed(1)+' Z';
    const mid=(a0+a1)/2,mr=(R+r)/2+4,ex=cx+mr*Math.cos(mid),ey=cy+mr*Math.sin(mid);
    const o=EMO_CORE[i];
    segs+='<path d="'+d+'" fill="'+o.c+'" class="emo-seg" onclick="emoPickCore('+i+')"></path>';
    segs+='<circle cx="'+ex.toFixed(1)+'" cy="'+ey.toFixed(1)+'" r="18" fill="rgba(255,255,255,.92)" onclick="emoPickCore('+i+')" style="cursor:pointer"></circle>';
    segs+='<text x="'+ex.toFixed(1)+'" y="'+(ey+9).toFixed(1)+'" text-anchor="middle" font-size="25" onclick="emoPickCore('+i+')" style="cursor:pointer">'+o.e+'</text>';
  }
  return '<svg viewBox="0 0 250 250" class="emo-wheel">'+segs+'<circle cx="125" cy="125" r="'+r+'" class="emo-wheel-c"></circle><text x="125" y="120" text-anchor="middle" font-size="13" font-weight="800" class="emo-wheel-t">Toque no</text><text x="125" y="137" text-anchor="middle" font-size="13" font-weight="800" class="emo-wheel-t">que sente</text></svg>';
}
function renderEmo(){
  const b=document.getElementById('emo-body'),sub=document.getElementById('emo-sub');if(!b)return;
  if(_emoStep===0){
    sub.textContent='O que você está sentindo agora? Toque na fatia da emoção.';
    b.innerHTML=_emoWheel();
  } else if(_emoStep===1){
    const o=EMO_CORE[_emoCore];sub.innerHTML='Você marcou <b style="color:'+o.c+'">'+o.e+' '+o.n+'</b>. Consegue afinar um pouco mais?';
    b.innerHTML='<div class="emo-subs">'+o.subs.map(function(s){return '<button class="emo-subb" style="--c:'+o.c+'" onclick="emoPickSub(\''+s+'\')">'+s+'</button>';}).join('')+'</div><button class="btn bout bsm bfull" style="margin-top:12px" onclick="emoBack()">← Voltar</button>';
  } else {
    const o=EMO_CORE[_emoCore];sub.innerHTML='<b style="color:'+o.c+'">'+o.e+' '+esc(_emoSub)+'</b> — quer escrever um pouco sobre isso? (opcional)';
    b.innerHTML='<textarea class="ft" id="emo-note" rows="3" placeholder="O que pode ter trazido esse sentimento?"></textarea><button class="btn bv bfull" style="margin-top:11px" onclick="emoSave()">Guardar no diário 💚</button><button class="btn bout bsm bfull" style="margin-top:8px" onclick="emoBack()">← Escolher outra</button>';
  }
}
function emoPickCore(i){_emoCore=i;_emoStep=1;try{vib(6);}catch(e){}renderEmo();}
function emoPickSub(s){_emoSub=s;_emoStep=2;try{vib(6);}catch(e){}renderEmo();}
function emoBack(){if(_emoStep>0){_emoStep--;renderEmo();}}
function emoSave(){
  const o=EMO_CORE[_emoCore];const noteEl=document.getElementById('emo-note');const note=noteEl?noteEl.value.trim():'';
  let txt='Me senti '+_emoSub.toLowerCase()+' ('+o.n.toLowerCase()+').';if(note)txt+='\n'+note;
  addReflex(txt,o.e,'emoção');
  closeMod('memo');toast('✓ Emoção registrada no diário 💚');
}

// 3) Cofre de vitórias
const gViz=function(){return ls('dr_viz_'+uid())||[];};
const sViz=function(v){ls('dr_viz_'+uid(),v);};
function abrirCofre(){openMod('mviz');renderViz();setTimeout(function(){try{document.getElementById('viz-in').focus();}catch(e){}},80);}
const VIZ_COL=['#F2B705','#6B45C4','#2BB3A3','#EC5B95','#5B8DEF','#4CAF5A','#EA580C'];
const VIZ_EMO=['🏆','🌟','🥇','💪','🔥','🌱','💚','✨'];
function _vizStyle(x,i){var seed=(x.id?x.id.length:0)+i;return {c:VIZ_COL[(i)%VIZ_COL.length],e:VIZ_EMO[(seed)%VIZ_EMO.length]};}
function addViz(){const inp=document.getElementById('viz-in');const t=(inp.value||'').trim();if(!t){toast('Escreva sua vitória 💚');return;}const v=gViz();v.push({id:'v'+Date.now(),t:t,data:hoje()});sViz(v);inp.value='';try{vib(10);sfx('star');}catch(e){}renderViz();renderVizCount();const n=v.length;if(n>0&&n%5===0){try{confete();sfx('day');}catch(e){}toast('🎉 '+n+' vitórias no cofre! Que orgulho.');}}
function delViz(id){if(!confirm('Tirar esta vitória do cofre?'))return;sViz(gViz().filter(function(x){return x.id!==id;}));renderViz();renderVizCount();}
function renderViz(){
  const hero=document.getElementById('viz-hero');const el=document.getElementById('viz-list');if(!el)return;
  const all=gViz();const n=all.length;
  if(hero)hero.innerHTML='<div class="viz-hero-glow"></div><div class="viz-hero-ic">🏆</div><div class="viz-hero-tx"><div class="viz-hero-n">'+(n?('<b>'+n+'</b> '+(n===1?'vitória':'vitórias')+' no cofre'):'Seu cofre de vitórias')+'</div><div class="viz-hero-s">'+(n?'Cada uma é prova do seu caminho. 💛':'Guarde conquistas — grandes e pequenas.')+'</div></div>';
  const rem=document.getElementById('viz-remind');if(rem)rem.style.display=n?'block':'none';
  const v=all.slice().reverse();
  if(!v.length){el.innerHTML='<div class="viz-empty">🏆<br><b>Seu cofre está vazio</b><span>Resistiu a uma vontade? Dormiu bem? Pediu ajuda? Isso é vitória. Guarde a primeira acima.</span></div>';return;}
  el.innerHTML=v.map(function(x,i){const s=_vizStyle(x,i);return '<div class="viz-medal" style="--c:'+s.c+'"><span class="viz-medal-ic">'+s.e+'</span><div class="viz-medal-b"><div class="viz-medal-t">'+esc(x.t)+'</div><div class="viz-medal-d">'+fdt(x.data)+'</div></div><button aria-label="Excluir" title="Excluir" class="viz-del" onclick="delViz(\''+x.id+'\')">🗑️</button></div>';}).join('');
}
function renderVizCount(){const el=document.getElementById('viz-count');if(el){const n=gViz().length;el.textContent=n?(n+(n===1?' vitória guardada':' vitórias guardadas')):'Guarde conquistas';}}
function vizRandom(){const v=gViz();if(!v.length){toast('Guarde uma vitória primeiro 💚');return;}const x=v[Math.floor(Math.random()*v.length)];try{vib(12);sfx('star');}catch(e){}
  const el=document.getElementById('viz-list');
  if(el){el.innerHTML='<div class="viz-flash"><div class="viz-flash-ic">🏆</div><div class="viz-flash-t">'+esc(x.t)+'</div><div class="viz-flash-d">'+fdt(x.data)+'</div><button class="btn bout bsm" style="margin-top:12px" onclick="renderViz()">← Ver todas</button></div>';}
}

// 4) Trilha de escrita (7 dias por tema)
const WTRILHAS=[
  {k:'gatilhos',n:'Conhecendo meus gatilhos',e:'🎯',c:'#F0584A',c2:'#C62828',d:'Perceba os padrões que puxam o uso.',ps:['Em que momentos a vontade costuma aparecer?','Que emoções costumam vir antes do uso?','Quem, ou que lugares, puxam mais esse impulso?','O que costuma vir depois — como me sinto?','Que sinais no corpo me avisam que a vontade está chegando?','O que já me ajudou a atravessar sem ceder?','Que plano posso deixar pronto pro próximo gatilho?']},
  {k:'porque',n:'Meu porquê',e:'🧭',c:'#4CAF5A',c2:'#2E7D32',d:'Reconecte com a sua motivação.',ps:['Por que eu quero mudar minha relação com o uso?','Como eu gostaria que fosse meu dia a dia?','O que o uso tem me dado — e o que tem me tirado?','Quem eu sou quando estou bem comigo?','O que é importante pra mim, no fundo?','Como seria minha vida daqui a um ano cuidando disso?','Que frase resume o meu porquê?']},
  {k:'autocomp',n:'Autocompaixão',e:'💚',c:'#EC5B95',c2:'#B93A6E',d:'Aprenda a falar consigo com carinho.',ps:['Como eu costumo falar comigo quando erro?','O que eu diria a um amigo querido na minha situação?','Do que eu posso me orgulhar hoje, mesmo que pequeno?','O que eu preciso ouvir agora?','Onde eu tenho me cobrado demais?','Como posso ser mais gentil comigo amanhã?','Uma carta curtinha de carinho pra mim.']}
];
const gWt=function(){return ls('dr_wtrilha_'+uid())||null;};
const sWt=function(o){ls('dr_wtrilha_'+uid(),o);};
let _wtWrite=-1;
function abrirTrilhaEsc(){_wtWrite=-1;openMod('mtrilha');renderTrilhaEsc();}
function _wtRing(pct,label){const R=25,C=2*Math.PI*R,off=C*(1-pct);return '<svg viewBox="0 0 62 62" class="wt-ring"><circle cx="31" cy="31" r="'+R+'" fill="none" stroke="rgba(255,255,255,.28)" stroke-width="6"/><circle cx="31" cy="31" r="'+R+'" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" stroke-dashoffset="'+off.toFixed(1)+'" transform="rotate(-90 31 31)" style="transition:stroke-dashoffset .6s ease"/><text x="31" y="36" text-anchor="middle" font-size="14" font-weight="800" fill="#fff">'+label+'</text></svg>';}
function renderTrilhaEsc(){
  const b=document.getElementById('trilha-body');if(!b)return;const st=gWt();
  if(!st){
    b.innerHTML='<div class="mt">✍️ Trilha de escrita</div><div class="mb c" style="margin-bottom:14px">Um mini-percurso de journaling: <b>7 dias, um tema</b>. Escolha por onde começar.</div>'+WTRILHAS.map(function(t){return '<button class="wt-card" style="--c:'+t.c+';--c2:'+t.c2+'" onclick="wtStart(\''+t.k+'\')"><div class="wt-card-glow"></div><div class="wt-card-e">'+t.e+'</div><div class="wt-card-b"><div class="wt-card-n">'+esc(t.n)+'</div><div class="wt-card-d">'+esc(t.d)+'</div><div class="wt-card-tag">✍️ 7 dias · escrita guiada</div></div></button>';}).join('');
    return;
  }
  const t=WTRILHAS.find(function(x){return x.k===st.k;});const feitos=st.feitos||[];const n=feitos.filter(Boolean).length;
  if(_wtWrite>=0){
    const p=t.ps[_wtWrite];const jaFeito=feitos[_wtWrite];
    b.innerHTML='<div class="wt-wr-h" style="--c:'+t.c+';--c2:'+t.c2+'"><button aria-label="Voltar" title="Voltar" class="wt-x" onclick="_wtWrite=-1;renderTrilhaEsc()">←</button><div class="wt-wr-tt"><div class="wt-wr-d">Dia '+(_wtWrite+1)+' de 7</div><div class="wt-wr-n">'+esc(t.n)+'</div></div><span class="wt-wr-e">'+t.e+'</span></div>'+
      '<div class="wt-prompt2" style="--c:'+t.c+'"><span class="wt-prompt2-k">💭 Prompt do dia</span>'+esc(p)+'</div>'+
      '<textarea class="ft" id="wt-tx" rows="6" placeholder="Escreva no seu ritmo… não precisa caprichar, só ser sincero(a).">'+esc((st.txt&&st.txt[_wtWrite])||'')+'</textarea>'+
      '<button class="btn bv bfull" style="margin-top:11px;background:'+t.c+'" onclick="wtSaveDay()">'+(jaFeito?'Salvar alterações':'Guardar e concluir dia ✓')+'</button>';
    setTimeout(function(){try{document.getElementById('wt-tx').focus();}catch(e){}},60);
    return;
  }
  let firstUndone=feitos.findIndex(function(x){return !x;});if(firstUndone<0)firstUndone=(n<7?n:-1);
  let h='<div class="wt-jhd" style="--c:'+t.c+';--c2:'+t.c2+'"><button aria-label="Fechar" title="Fechar" class="wt-jx" onclick="wtReset()">✕</button><span class="wt-je">'+t.e+'</span><div class="wt-jt"><div class="wt-jn">'+esc(t.n)+'</div><div class="wt-js">'+(n>=7?'Trilha concluída! 🏆':(n>0?n+' de 7 dias escritos':'Comece pelo dia 1'))+'</div></div>'+_wtRing(n/7,n+'/7')+'</div>';
  if(n>=7)h+='<div class="wt-done">🏆<div class="wt-done-t">Você concluiu a trilha!</div><div class="wt-done-x">Reler ou reescrever qualquer dia continua liberado.</div></div>';
  h+='<div class="wt-trail">'+t.ps.map(function(p,i){const done=feitos[i];const now=(i===firstUndone);return '<button class="wt-node'+(done?' done':(now?' now':''))+'" style="--c:'+t.c+'" onclick="_wtWrite='+i+';renderTrilhaEsc()"><span class="wt-ndot">'+(done?'✓':(i+1))+'</span><span class="wt-nb"><span class="wt-nd">Dia '+(i+1)+(now?' · seu próximo':(done?' · escrito':''))+'</span><span class="wt-np">'+esc(p)+'</span></span><span class="wt-nchev">›</span></button>';}).join('')+'</div>';
  h+='<button class="btn bout bsm bfull" style="margin-top:14px" onclick="wtReset()">Trocar de tema</button>';
  b.innerHTML=h;
}
function wtStart(k){sWt({k:k,feitos:[],txt:[]});try{vib(8);}catch(e){}renderTrilhaEsc();}
function wtReset(){if(!confirm('Trocar de tema? As reflexões que você já escreveu continuam salvas no diário, mas a trilha reinicia.'))return;sWt(null);_wtWrite=-1;renderTrilhaEsc();}
function wtSaveDay(){
  const st=gWt();if(!st)return;const t=WTRILHAS.find(function(x){return x.k===st.k;});const tx=(document.getElementById('wt-tx').value||'').trim();
  if(!tx){toast('Escreva algo 💚');return;}
  st.txt=st.txt||[];st.feitos=st.feitos||[];
  const jaFeito=st.feitos[_wtWrite];
  st.txt[_wtWrite]=tx;st.feitos[_wtWrite]=true;sWt(st);
  addReflex('✍️ '+t.n+' · '+t.ps[_wtWrite]+'\n'+tx,t.e,'trilha');
  try{vib(12);sfx('star');}catch(e){}
  const n=st.feitos.filter(Boolean).length;
  toast(jaFeito?'✓ Atualizado':'✓ Dia guardado no diário 💚');
  if(!jaFeito&&n>=7){try{confete();sfx('day');}catch(e){}}
  _wtWrite=-1;renderTrilhaEsc();
}

function renderArts(goal){
  const c=document.getElementById('arts-l');if(!c)return;
  c.innerHTML=ARTS.slice(0,8).map(a=>`<button class="hshelf-c" onclick="abrirArt('${a.id}')"><div class="hshelf-img" style="background:${a.bg}">${a.svg||''}</div><div class="hshelf-t">${a.ti}</div><div class="hshelf-x">⏱ ${a.tm}</div></button>`).join('');
  const cc=document.getElementById('libcard-count');if(cc)cc.textContent=`${ARTS.length} textos · ${ARTCATS.length-1} temas`;
}

const ARTCATS=[
  {k:'todos',n:'Todos os textos',col:'#2E7D32',tint:'#E8F5E9',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H10a2 2 0 0 1 2 2v13a2 2 0 0 0-2-1.5H5.5A1.5 1.5 0 0 1 4 16z"/><path d="M20 5.5A1.5 1.5 0 0 0 18.5 4H14a2 2 0 0 0-2 2v13a2 2 0 0 1 2-1.5h4.5A1.5 1.5 0 0 0 20 16z"/></svg>'},
  {k:'rd',n:'Redução de danos',col:'#00897B',tint:'#E0F2F1',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3 20 6v5c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/></svg>'},
  {k:'subs',n:'Substâncias',col:'#8E24AA',tint:'#F3E5F5',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 3h6M10 3v6l-5.2 9.4A2 2 0 0 0 6.5 21h11a2 2 0 0 0 1.7-2.6L14 9V3"/><path d="M7.5 14h9"/></svg>'},
  {k:'pol',n:'Política & direitos',col:'#3949AB',tint:'#E8EAF6',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M6 21h12M5 7h14M7 7l-3 6a3 3 0 0 0 6 0zM17 7l-3 6a3 3 0 0 0 6 0z"/></svg>'},
  {k:'mov',n:'Vozes & movimento',col:'#E64A19',tint:'#FBE9E7',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11v2a1 1 0 0 0 1 1h2l4 4V6L6 10H4a1 1 0 0 0-1 1z"/><path d="M15 8a5 5 0 0 1 0 8M18 5.5a9 9 0 0 1 0 13"/></svg>'},
  {k:'mito',n:'Mitos e verdades',col:'#F9A825',tint:'#FFF9C4',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.7.5 1 1.3 1 2.1h5c0-.8.3-1.6 1-2.1A6 6 0 0 0 12 3z"/></svg>'},
  {k:'mente',n:'Mente & corpo',col:'#5E35B1',tint:'#EDE7F6',svg:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5a3 3 0 0 0-3 3 3 3 0 0 0-2 5.2A3 3 0 0 0 9 18a3 3 0 0 0 6 0 3 3 0 0 0 2-4.8A3 3 0 0 0 15 8a3 3 0 0 0-3-3z"/><path d="M12 5v13"/></svg>'}
];
// categoria dos artigos já existentes (os novos trazem .cat no próprio objeto)
const ARTCAT={fissura:'mente',sono:'subs',settsetting:'subs',rdconceito:'rd',gatilhos:'mente',recaida:'mente',dependencia:'mente',cannabis:'subs',alcool:'subs',ansiedade:'mente'};
function artCat(a){return a.cat||ARTCAT[a.id]||'rd';}
function artCard(a){return `<div class="artc" onclick="abrirArt('${a.id}')"><div class="artcimg" style="background:${a.bg}">${a.svg||''}</div><div class="artcb"><div class="artctag">${a.tag}</div><div class="artct">${a.ti}</div><div class="artcx">⏱ ${a.tm} de leitura</div></div></div>`;}
let _artCat='todos';
function renderArtsGrid(){
  const grid=document.getElementById('varts-grid');if(!grid)return;
  const q=(document.getElementById('arts-search')?.value||'').trim().toLowerCase();
  const list=ARTS.filter(a=>(_artCat==='todos'||artCat(a)===_artCat)&&(!q||(a.ti+' '+a.tag).toLowerCase().includes(q)));
  grid.innerHTML=list.length?list.map(artCard).join(''):'<div style="grid-column:1/-1;text-align:center;color:var(--txm);font-size:calc(14px*var(--fz,1));padding:28px 10px">Nada encontrado.<br>Tente outro tema ou outra busca.</div>';
  const cnt=document.getElementById('varts-count');
  if(cnt)cnt.textContent=list.length+(list.length===1?' texto':' textos');
}
function renderFeatured(){
  const el=document.getElementById('lib-featured');if(!el)return;
  const a=ARTS.find(x=>x.id==='rdconceito')||ARTS[0];
  el.innerHTML=`<button class="lib-feat" onclick="abrirArt('${a.id}')"><div class="lib-feat-img" style="background:${a.bg}">${a.svg||''}</div><div class="lib-feat-b"><span class="lib-feat-tag">${a.tag}</span><div class="lib-feat-t">${a.ti}</div><div class="lib-feat-x">⏱ ${a.tm} · Ler agora →</div></div></button>`;
}
function renderCats(){
  const el=document.getElementById('lib-cats');if(!el)return;
  el.innerHTML=ARTCATS.map(c=>{const n=c.k==='todos'?ARTS.length:ARTS.filter(a=>artCat(a)===c.k).length;return `<button class="libcat" style="--cc:${c.col};--ct:${c.tint}" onclick="openCat('${c.k}')"><span class="libcat-ic">${c.svg}</span><span class="libcat-tx"><span class="libcat-n">${c.n}</span><span class="libcat-c">${n} ${n===1?'texto':'textos'}</span></span></button>`;}).join('');
}
function libHome(){
  const h=document.getElementById('lib-home'),l=document.getElementById('lib-list');
  if(h)h.style.display='';if(l)l.style.display='none';
  const s=document.getElementById('arts-search');if(s)s.value='';
  _artCat='todos';renderFeatured();renderCats();
  try{document.querySelector('#varts .sc').scrollTop=0;}catch(e){}
}
function openCat(k){
  _artCat=k;
  const h=document.getElementById('lib-home'),l=document.getElementById('lib-list');
  if(h)h.style.display='none';if(l)l.style.display='';
  const c=ARTCATS.find(x=>x.k===k);
  document.getElementById('lib-list-h').textContent=c?c.n:'Textos';
  renderArtsGrid();
  try{document.querySelector('#varts .sc').scrollTop=0;}catch(e){}
}
function libSearch(){
  const q=(document.getElementById('arts-search')?.value||'').trim();
  if(!q){libHome();return;}
  _artCat='todos';
  const h=document.getElementById('lib-home'),l=document.getElementById('lib-list');
  if(h)h.style.display='none';if(l)l.style.display='';
  document.getElementById('lib-list-h').textContent='Resultados';
  renderArtsGrid();
}
function abrirArts(cat){
  showV('varts');
  const s=document.getElementById('arts-search');if(s)s.value='';
  if(cat&&cat!=='todos')openCat(cat);else libHome();
}

function abrirArt(id){
  const a=ARTS.find(x=>x.id===id);if(!a)return;
  const bk=document.getElementById('art-tit-h')?.closest('.V')?.querySelector('.bk');
  document.getElementById('art-tit-h').textContent=a.ti;
  document.getElementById('art-body').innerHTML=`<div style="background:${a.bg};border-radius:15px;padding:18px;margin-bottom:18px;text-align:center;overflow:hidden">${a.svg||(a.ic?`<span style="font-size:calc(44px*var(--fz,1))">${a.ic}</span>`:'')}<div style="display:inline-block;background:var(--vf);color:var(--ve);font-size:calc(14px*var(--fz,1));font-weight:700;padding:3px 10px;border-radius:20px;margin-top:7px">${a.tag}</div></div><h3 style="font-family:Figtree,sans-serif;font-size:calc(21px*var(--fz,1));font-weight:800;color:var(--dk);margin-bottom:6px">${a.ti}</h3><div style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:18px">⏱ ${a.tm} de leitura</div><div class="artbody">${a.corpo}</div>`;
  showV('vart');
}

let _cmpEo=null;
function selECmp(btn,e,l){document.querySelectorAll('#cmpemg .emb').forEach(b=>b.classList.remove('on'));btn.classList.add('on');_cmpEo={emoji:e,label:l};}
function expCmp(){document.getElementById('cmpex').style.display='';document.getElementById('composer').classList.add('foc');}
function fechaCmp(){document.getElementById('cmpex').style.display='none';document.getElementById('composer').classList.remove('foc');document.getElementById('cmpta').value='';_cmpEo=null;blurAll();}
function autoR(el){el.style.height='auto';el.style.height=el.scrollHeight+'px';}
function focaCmp(){expCmp();document.getElementById('cmpta').focus();}
function respPrm(){if(getComputedStyle(document.getElementById('p-ref')).display==='none')goPg('p-ref');const obj=gO();const p=prmp(obj?.goal);document.getElementById('cmpta').value=p+'\n\n';expCmp();document.getElementById('cmpta').focus();}
function salvRef(){
  blurAll();const tx=document.getElementById('cmpta').value.trim();if(!tx){toast('⚠️ Escreva algo antes.');return;}
  const obj=gO();const p=prmp(obj?.goal);const isP=tx.startsWith(p);
  const ref={id:'f'+Date.now(),texto:isP?tx.replace(p+'\n\n',''):tx,prompt:isP?p:null,emocao:_cmpEo?.emoji||'✍️',tag:isP?'resposta':'reflexão',data:hoje(),criado:new Date().toISOString()};
  const refs=gRef();refs.push(ref);sRef(refs);fechaCmp();try{addXP(8,'reflexao');}catch(e){}toast('✓ Reflexão guardada 💚');renderRefFeed();
}

/* ══ CONFIG ══ */
function renderCfg(){
  const nm=U?.nome||'—';const in2=ini(nm);const obj=gO();const goal=OBJS.find(g=>g.id===obj?.goal);
  document.getElementById('pfav').textContent=in2;document.getElementById('pfn').textContent=nm;document.getElementById('pfe').textContent=U?.email||'—';document.getElementById('pfm').textContent='🎯 '+(goal?.nome||'—');document.getElementById('cfg-obj').textContent=goal?.nome||'—';
  const cfg=gC();document.getElementById('tog-n').checked=cfg.notif;document.getElementById('tog-d').checked=cfg.dicas;document.getElementById('tog-ck').checked=cfg.ck!==false;document.getElementById('lim-d').value=cfg.limD||3;document.getElementById('lim-s').value=cfg.limS||12;
  try{setPushStatus();}catch(e){}
  {const sa=document.getElementById('tog-showall');if(sa)sa.checked=_showAll;}
  const pl=gP();document.getElementById('plano-prev').textContent=pl.frase||'Não configurado ainda';
  document.getElementById('tog-dark').checked=!!cfg.dark;
  try{ var _fz=(cfg.fz)||0; var _bs=document.querySelectorAll('#fz-seg .fzb'); for(var _i=0;_i<_bs.length;_i++){ _bs[_i].classList.toggle('on',(+_bs[_i].getAttribute('data-lv'))===_fz); } }catch(e){}
  document.getElementById('tog-disc').checked=!!cfg.discreto;
  try{document.getElementById('tog-sfx').checked=sfxOn();}catch(e){}
  document.getElementById('pin-status').textContent=gPin()?'Ativado · toque para remover':'Desativado · toque para criar';
  const isPro=U?.tipo==='pro';
  document.getElementById('pf-badge').style.display=isPro?'inline-flex':'none';
  document.getElementById('pro-area').style.display=isPro?'block':'none';
  if(isPro)document.getElementById('pro-reg-show').textContent=U?.reg||'Registro não informado';
  // admin (só dono)
  const admOn=ehAdmin();
  const asec=document.getElementById('admin-sec');if(asec)asec.style.display=admOn?'block':'none';
  if(admOn)atualizarBadgeAdmin();
  try{_checkAdmin();}catch(e){}
}
/* ══ ADMIN — aprovação de profissionais ══ */
let _isAdmin=false;
function ehAdmin(){return _isAdmin;}
async function _checkAdmin(){
  try{ if(!_SB||typeof U==='undefined'||!U||U.id==='demo'){ _isAdmin=false; }
       else { const r=await _SB.rpc('eh_admin'); _isAdmin=!!(r&&r.data); } }catch(e){ _isAdmin=false; }
  try{ var asec=document.getElementById('admin-sec'); if(asec) asec.style.display=_isAdmin?'block':'none';
       if(_isAdmin&&typeof atualizarBadgeAdmin==='function') atualizarBadgeAdmin(); }catch(e){}
}
let _admStatus='pendente';let _admProfs={};
async function atualizarBadgeAdmin(){
  if(!_SB)return;
  try{const{data}=await _SB.from('profissionais').select('id').eq('status','pendente');
    const n=(data||[]).length;const b=document.getElementById('admin-pend');if(b)b.textContent=n||'';}catch(e){}
}
function abrirAdmin(){if(!ehAdmin()){toast('Acesso restrito.');return;}_admStatus='pendente';document.querySelectorAll('.adm-tab').forEach(t=>t.classList.toggle('on',t.dataset.s==='pendente'));showV('vadmin');renderAdmin();}
function admTab(s,btn){_admStatus=s;document.querySelectorAll('.adm-tab').forEach(t=>t.classList.remove('on'));btn.classList.add('on');renderAdmin();}
async function renderAdmin(){
  const c=document.getElementById('adm-list');
  c.innerHTML='<div class="adm-empty"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>';
  if(!_SB){c.innerHTML='<div class="adm-empty">Sem conexão com o servidor.</div>';return;}
  let profs=[];
  try{const{data,error}=await _SB.from('profissionais').select('*').eq('status',_admStatus);if(error)throw error;profs=(data||[]).sort((a,b)=>String(b.criado_em||b.created_at||'').localeCompare(String(a.criado_em||a.created_at||'')));}
  catch(e){c.innerHTML='<div class="adm-empty">Erro ao carregar: '+esc(e.message||'')+'</div>';return;}
  if(!profs.length){c.innerHTML='<div class="adm-empty">Nenhum profissional '+({pendente:'pendente',reaprovar:'com edicao pendente',aprovado:'aprovado',rejeitado:'reprovado'}[_admStatus])+'.</div>';return;}
  _admProfs={}; profs.forEach(p=>{_admProfs[p.id]=p;});
  const modLabel=m=>{const s=m||'';return s.includes('online')&&s.includes('presencial')?'💻📍 Online e presencial':s.includes('online')?'💻 Online':s.includes('presencial')?'📍 Presencial':'—';};
  c.innerHTML=profs.map(p=>{
    const acts=_admStatus==='aprovado'
      ? `<button class="adm-rj" onclick="admSet('${p.id}','rejeitado')">Reprovar</button>`
      : _admStatus==='rejeitado'
      ? `<button class="adm-ap" onclick="admSet('${p.id}','aprovado')">Aprovar</button>`
      : `<button class="adm-ap" onclick="admSet('${p.id}','aprovado')">✓ Aprovar</button><button class="adm-rj" onclick="admSet('${p.id}','rejeitado')">Reprovar</button>`;
    // sinaliza: cadastro inicial vs alteração (com diff)
    let sinal='';
    if(_admStatus==='pendente'||_admStatus==='reaprovar'){
      const snap=p.snapshot_aprovado;
      if(!snap){ sinal='<div class="ac-badge novo">📋 Cadastro inicial — primeira aprovação</div>'; }
      else{
        const dif=admDiff(p);
        if(dif&&dif.length){
          sinal='<div class="ac-badge edit">✏️ Alteração de perfil — '+dif.length+' campo(s) alterado(s)</div>'
            +'<div class="ac-diff">'+dif.map(d=>`<div class="dfrow"><div class="dfk">${d.label}</div><div class="dfv"><span class="antes">${esc(d.antes)}</span> <span class="seta">→</span> <span class="depois">${esc(d.depois)}</span></div></div>`).join('')+'</div>';
        } else {
          sinal='<div class="ac-badge edit">✏️ Reenviado para análise (sem mudanças detectadas nos campos principais)</div>';
        }
      }
    }
    return `<div class="adm-card">
      <div class="ac-h"><div class="ac-av">${ini(p.nome||'?')}</div><div><div class="ac-n">${esc(p.nome||'—')}</div><div class="ac-r">${esc(p.tipo_prof||'')} · ${esc(p.reg||'sem registro')}</div></div></div>
      ${sinal}
      ${p.bio?`<div class="ac-bio">${esc(p.bio)}</div>`:''}
      ${p.especialidades?`<div class="ac-row"><b>Especialidades:</b> ${esc(p.especialidades)}</div>`:''}
      <div class="ac-row"><b>Modalidade:</b> ${modLabel(p.modalidade)}${p.cidade?` · ${esc(p.cidade)}`:''}</div>
      ${(p.valor||p.duracao||p.disponibilidade)?`<div class="ac-row">${p.valor?`<b>Valor:</b> ${esc(p.valor)} `:''}${p.duracao?`· ${esc(p.duracao)} `:''}${p.disponibilidade?`· ${esc(p.disponibilidade)}`:''}</div>`:''}
      ${p.telefone?`<div class="ac-row"><b>WhatsApp:</b> ${esc(p.telefone)}</div>`:''}
      <div class="ac-row"><b>Contato:</b> ${esc(p.email||'—')}</div>
      <div class="adm-acts">${acts}</div>
    </div>`;
  }).join('');
}
const ADM_DIFF_CAMPOS=[['tipo_prof','Tipo'],['bio','Bio'],['especialidades','Especialidades'],['modalidade','Modalidade'],['cidade','Cidade'],['valor','Valor'],['duracao','Duração'],['disponibilidade','Disponibilidade'],['telefone','WhatsApp']];
function admDiff(p){
  const snap=p.snapshot_aprovado; if(!snap||typeof snap!=='object')return null;
  const out=[];
  ADM_DIFF_CAMPOS.forEach(([k,label])=>{
    const a=((snap[k]==null?'':snap[k])+'').trim();
    const b=((p[k]==null?'':p[k])+'').trim();
    if(a!==b) out.push({label,antes:a||'(vazio)',depois:b||'(vazio)'});
  });
  return out;
}
function admSnapshot(p){const s={};ADM_DIFF_CAMPOS.forEach(([k])=>s[k]=p[k]||'');s.nome=p.nome||'';s.reg=p.reg||'';return s;}
async function admSet(id,status){
  if(status==='rejeitado'&&!confirm('Reprovar este profissional? Ele deixará de aparecer para os usuários.'))return;
  try{
    const upd={status};
    if(status==='aprovado'){ const p=_admProfs[id]; if(p) upd.snapshot_aprovado=admSnapshot(p); }
    let{error}=await _SB.from('profissionais').update(upd).eq('id',id);
    if(error&&/snapshot_aprovado/.test(error.message||'')){ const r=await _SB.from('profissionais').update({status}).eq('id',id); error=r.error; } // coluna ainda não criada
    if(error)throw error;
    toast(status==='aprovado'?'✓ Profissional aprovado':'Profissional reprovado');
    renderAdmin();atualizarBadgeAdmin();
  }catch(e){toast('Não consegui concluir. Tenta de novo.');}
}
function salvCfg(){blurAll();sC({notif:document.getElementById('tog-n').checked,dicas:document.getElementById('tog-d').checked,ck:document.getElementById('tog-ck').checked,limD:parseInt(document.getElementById('lim-d').value)||4,limS:parseInt(document.getElementById('lim-s').value)||15,dark:document.getElementById('tog-dark').checked,discreto:document.getElementById('tog-disc').checked});}

/* ══ PLANO ══ */
function openPlanoMod(){const pl=gP();document.getElementById('pl-sinais').value=pl.sinais||'';document.getElementById('pl-pess').value=pl.pess||'';document.getElementById('pl-ajuda').value=pl.ajuda||'';document.getElementById('pl-frase').value=pl.frase||'';openMod('mplano');}
function salvPlano(){blurAll();sP({sinais:document.getElementById('pl-sinais').value.trim(),pess:document.getElementById('pl-pess').value.trim(),ajuda:document.getElementById('pl-ajuda').value.trim(),frase:document.getElementById('pl-frase').value.trim()});closeMod('mplano');toast('✓ Plano de segurança salvo 🛡️');renderCfg();}
function abrirPlanoCrise(){
  const pl=gP();const c=document.getElementById('plano-crise-c');
  if(!pl.frase&&!pl.sinais&&!pl.pess&&!pl.ajuda){
    c.innerHTML='<div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.6);margin-top:4px;line-height:1.6">Você ainda não configurou seu plano.<br>Vá em <strong style="color:#fff">Configurações, em Plano de segurança</strong> para criar agora.</div>';
    openMod('mplanocrise');return;
  }
  let html='';
  if(pl.frase)html+=`<div style="background:rgba(255,255,255,.1);border-radius:13px;padding:14px;margin-bottom:11px"><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.5);margin-bottom:6px;font-weight:700">Minha frase de ancoragem</div><div style="font-size:calc(16px*var(--fz,1));font-weight:700;color:#fff;line-height:1.4">"${esc(pl.frase)}"</div></div>`;
  if(pl.sinais)html+=`<div style="margin-bottom:11px"><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.5);margin-bottom:5px;font-weight:700">Sinais de alerta</div><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.85);line-height:1.6">${esc(pl.sinais)}</div></div>`;
  if(pl.pess)html+=`<div style="margin-bottom:11px"><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.5);margin-bottom:5px;font-weight:700">Pessoas de confiança</div><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.85);line-height:1.6">${esc(pl.pess)}</div></div>`;
  if(pl.ajuda)html+=`<div style="margin-bottom:11px"><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.5);margin-bottom:5px;font-weight:700">O que me ajuda</div><div style="font-size:calc(14px*var(--fz,1));color:rgba(255,255,255,.85);line-height:1.6">${esc(pl.ajuda)}</div></div>`;
  c.innerHTML=html;
  openMod('mplanocrise');
}

/* ══ WPP ══ */
/* ═══════════ REDE DE PROFISSIONAIS ═══════════ */
const PROFS=[
  {id:'p1',nome:'Dra. Helena Vasconcelos',cat:'psi',esp:'Psicóloga · Gestalt-terapia',reg:'CRP 06/12345',av:'👩🏻‍⚕️',avbg:'var(--vf)',
   bio:'Atendimento focado em uso de substâncias sob a ótica da redução de danos, sem metas de abstinência impostas.',
   valor:'R$ 150',dur:'50 min',mod:['online'],cidade:'Atende de todo o Brasil',
   tags:['Redução de danos','Ansiedade','Uso de álcool'],disp:'Seg, Qua e Sex · tarde e noite'},
  {id:'p2',nome:'Dr. Rafael Antunes',cat:'med',esp:'Psiquiatra',reg:'CRM 52.98765',av:'👨🏽‍⚕️',avbg:'var(--saf)',
   bio:'Manejo medicamentoso e acompanhamento de dependência química com abordagem humanizada e antiproibicionista.',
   valor:'R$ 320',dur:'45 min',mod:['online','presencial'],cidade:'Vitória · ES',
   tags:['Redução de danos','Dependência','Medicação'],disp:'Ter e Qui · manhã'},
  {id:'p3',nome:'Mariana Lopes',cat:'rd',esp:'Redutora de danos · Educadora social',reg:'Coletivo Maloca RD',av:'🧑🏾‍⚕️',avbg:'var(--lrjf)',
   bio:'Acompanhamento de campo e escuta para pessoas que usam drogas, com foco em segurança, testagem e informação.',
   valor:'Gratuito',dur:'Livre',mod:['online','presencial'],cidade:'São Paulo · SP',
   tags:['Redução de danos','Acolhimento','Testagem'],disp:'Plantão Qua e Sáb'},
  {id:'p4',nome:'Dra. Camila Ribeiro',cat:'psi',esp:'Psicóloga · TCC',reg:'CRP 07/45678',av:'👩🏼‍⚕️',avbg:'var(--roxof)',
   bio:'Terapia cognitivo-comportamental aplicada ao manejo de fissura, gatilhos e prevenção de recaída.',
   valor:'R$ 180',dur:'50 min',mod:['online'],cidade:'Atende de todo o Brasil',
   tags:['Fissura','Recaída','Compulsão'],disp:'Seg a Sex · horário comercial'},
  {id:'p5',nome:'Dr. Eduardo Khalil',cat:'med',esp:'Psiquiatra · Medicina canábica',reg:'CRM 49.11223',av:'🧔🏻‍⚕️',avbg:'var(--vf)',
   bio:'Atendimento em saúde mental e prescrição canábica, com escuta sobre uso de substâncias sem julgamento.',
   valor:'R$ 400',dur:'60 min',mod:['online','presencial'],cidade:'Belo Horizonte · MG',
   tags:['Cannabis medicinal','Ansiedade','Sono'],disp:'Qui e Sex · tarde'},
  {id:'p6',nome:'Juliana Prado',cat:'psi',esp:'Psicóloga · Psicanálise',reg:'CRP 05/33445',av:'👩🏽‍⚕️',avbg:'var(--saf)',
   bio:'Escuta clínica de longo prazo para questões ligadas a vínculos, sofrimento psíquico e relação com o uso.',
   valor:'R$ 200',dur:'50 min',mod:['presencial'],cidade:'Rio de Janeiro · RJ',
   tags:['Psicanálise','Vínculos','Sofrimento psíquico'],disp:'Seg e Qua · manhã e tarde'},
  {id:'p7',nome:'Dra. Sofia Nakamura',cat:'rd',esp:'Médica de família · Redução de danos',reg:'CRM 31.55778',av:'👩🏻‍⚕️',avbg:'var(--lrjf)',
   bio:'Cuidado primário com perspectiva de redução de danos: prevenção, vacinação, testagem e orientação de uso seguro.',
   valor:'R$ 120',dur:'40 min',mod:['online','presencial'],cidade:'Curitiba · PR',
   tags:['Redução de danos','Saúde geral','Testagem'],disp:'Ter e Qui · manhã'},
];
let _pfFilt={mod:'',cat:''};
let _profRnd={}; // ordem de rodízio (sorteada 1x por abertura da aba; estável durante a busca)
function abrirProfs(){_pfFilt={mod:'',cat:''};_profRnd={};document.getElementById('pf-q').value='';document.querySelectorAll('.pf-chip').forEach(c=>c.classList.toggle('on',c.dataset.v===''));showV('vprofs');try{pfTab('buscar');}catch(e){renderProfs();}try{contarNaoLidasUser();}catch(e){}}
function fecharProfs(){if(U?.tipo==='pro')entrarPro();else showV('vapp');}

/* ══ PERFIL PROFISSIONAL ══ */
async function checkProStatus(){
  if(!_SB||U.id==='demo')return null;
  try{
    const q=_SB.from('profissionais').select('status').eq('id',U.id).maybeSingle();
    const{data}=await Promise.race([q,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),8000))]);
    return data?.status||null;
  }catch(e){return null;}
}
async function salvarPerfilPro(){
  const tipo=document.getElementById('pp-tipo').value.trim();
  const bio=document.getElementById('pp-bio').value.trim();
  const mod=document.getElementById('pp-mod').value.trim();
  let ok=true;
  const chk=(id,eid,cond,msg)=>{const el=document.getElementById(id),er=document.getElementById(eid);if(!cond){el.classList.add('err');er.classList.add('on');if(msg)er.textContent=msg;shk(el);ok=false;}else{el.classList.remove('err');er.classList.remove('on');}};
  chk('pp-tipo','pp-tipoe',tipo,'Selecione o tipo.');
  chk('pp-bio','pp-bioe',bio&&bio.length>=20,'Escreva pelo menos 20 caracteres.');
  chk('pp-mod','pp-mode',mod,'Selecione a modalidade.');
  if(!ok)return;
  const btn=document.getElementById('pp-btn');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  const payload={
    id:U.id,nome:U.nome,email:U.email,reg:U.reg||'',
    tipo_prof:tipo,bio,
    especialidades:document.getElementById('pp-esp').value.trim(),
    modalidade:mod,
    cidade:document.getElementById('pp-cidade').value.trim(),
    valor:document.getElementById('pp-valor').value.trim(),
    duracao:document.getElementById('pp-dur').value.trim(),
    disponibilidade:document.getElementById('pp-disp').value.trim(),
    status:'pendente'
  };
  const{error}=await _SB.from('profissionais').upsert(payload).catch(e=>({error:e}));
  btn.disabled=false;btn.textContent='Enviar perfil para aprovação';
  if(error){toast('Não consegui salvar. Tenta de novo.');return;}
  // re-check status (edit case: already approved)
  const st=await checkProStatus();if(st==='aprovado'){toast('✓ Perfil atualizado!');entrarPro();}else{showV('vpro-aguarda');}
}
// rotearPro definida abaixo
function setFiltro(f,v,btn){_pfFilt[f]=v;btn.parentElement.querySelectorAll('.pf-chip').forEach(c=>c.classList.remove('on'));btn.classList.add('on');renderProfs();}
function fecharProfAviso(){ try{ var a=document.getElementById('prof-aviso'); if(a)a.style.display='none'; localStorage.setItem('dr_profaviso_x','1'); }catch(e){} }
let _profsCache=null,_profsCacheAt=0,_avMap={};
function tcNome(s){ if(!s) return s; const str=String(s).trim(); if(!str||str!==str.toUpperCase()) return s;
  const min={de:1,da:1,do:1,das:1,dos:1,e:1,di:1,du:1,della:1,van:1,von:1};
  return str.toLowerCase().split(/\s+/).map((w,i)=>(i>0&&min[w])?w:(w.charAt(0).toUpperCase()+w.slice(1))).join(' '); }
async function _carregarProfs(force){
  if(!_SB){ if(!_profsCache)_profsCache=[]; return; }
  if(!force && _profsCache && (Date.now()-_profsCacheAt)<180000) return; // reusa por até 3 min
  try{
    // Só as colunas da listagem + a MINIATURA leve (foto_mini). A foto cheia (data URL
    // grande) e os JSONs de bio NÃO vêm aqui; a ficha aberta carrega o registro completo.
    const cols='id,nome,tipo_prof,reg,cidade,modalidade,especialidades,bio,duracao,agenda_config,destaque,ativo,em_teste,oculto_diretorio,status,telefone';
    const tmo=()=>new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),9000));
    let resp=await Promise.race([_SB.from('profissionais_pub').select(cols+',foto_mini').eq('status','aprovado'),tmo()]);
    if(resp&&resp.error){ resp=await Promise.race([_SB.from('profissionais_pub').select(cols).eq('status','aprovado'),tmo()]); } // view sem foto_mini ainda
    const data=resp&&resp.data;
    if(data){ _profsCache=data; _profsCacheAt=Date.now(); } else if(!_profsCache) _profsCache=[];
  }catch(e){ if(!_profsCache)_profsCache=[]; }
  (_profsCache||[]).forEach(p=>{ p.nome=tcNome(p.nome); _profsById[p.id]=Object.assign(_profsById[p.id]||{},p); if(_profRnd[p.id]===undefined)_profRnd[p.id]=Math.random(); });
  try{
    if(_profsCache&&_profsCache.length){ const ids=_profsCache.map(p=>p.id); const{data:avs}=await _SB.from('avaliacoes_prof').select('prof_id,nota').in('prof_id',ids); const m={}; (avs||[]).forEach(a=>{(m[a.prof_id]=m[a.prof_id]||[]).push(a.nota);}); _avMap=m; }
  }catch(e){}
}
async function renderProfs(force){
  try{ if(localStorage.getItem('dr_profaviso_x')==='1'){ var _pa=document.getElementById('prof-aviso'); if(_pa)_pa.style.display='none'; } }catch(e){}
  const c=document.getElementById('pf-list');
  if(!_profsCache){ c.innerHTML='<div style="text-align:center;padding:40px;color:var(--txm)"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>'; }
  await _carregarProfs(force);
  const profs=_profsCache||[];
  const avMap=_avMap;
  const avResumo=id=>{const arr=avMap[id];if(!arr||!arr.length)return '';const m=arr.reduce((s,n)=>s+n,0)/arr.length;return `<span style="display:inline-flex;align-items:center;gap:3px"><span class="pc-star" data-icon="pf-star" style="display:inline-flex;width:14px;height:14px"></span><span style="color:#E5920A;font-weight:800;font-size:calc(14px*var(--fz,1))">${m.toFixed(1)}</span> <span style="color:var(--txm);font-size:calc(14px*var(--fz,1))">(${arr.length})</span></span>`;};
  const q=(document.getElementById('pf-q').value||'').toLowerCase().trim();
  const list=profs.filter(p=>{
    if(p.ativo===false)return false; // só profissionais com acesso liberado (pagantes)
    if(p.em_teste===true)return false; // em teste grátis ainda não aparece no diretório
    if(p.oculto_diretorio===true)return false; // profissional escolheu ocultar o perfil
    if(_pfFilt.mod&&!(p.modalidade||'').includes(_pfFilt.mod))return false;
    if(q){const hay=(p.nome+' '+p.tipo_prof+' '+(p.cidade||'')+' '+(p.especialidades||'')).toLowerCase();if(!hay.includes(q))return false;}
    return true;
  }).sort((a,b)=>((b.destaque?1:0)-(a.destaque?1:0)) || ((_profRnd[a.id]||0)-(_profRnd[b.id]||0)));
  // Destaques (planos Profissional e Clínica) sempre primeiro; dentro de cada grupo,
  // rodízio aleatório sorteado a cada abertura da aba (justo — ninguém fica sempre no fim).
  const modtag=m=>{const ms=m||'';return ms.includes('online')&&ms.includes('presencial')?'<span class="pc-modtag mt-am"><span data-icon="pf-online"></span>Online e presencial</span>':ms.includes('online')?'<span class="pc-modtag mt-on"><span data-icon="pf-online"></span>Online</span>':'<span class="pc-modtag mt-pr"><span data-icon="pf-local"></span>Presencial</span>';};
  c.innerHTML=`<div class="pf-count">${list.length} profissio${list.length===1?'nal':'nais'} ${list.length===1?'encontrado':'encontrados'}</div>`+
    (list.length?list.map(p=>`
    <div class="pcard" onclick="abrirPerfilProf('${p.id}')" style="cursor:pointer">
      <div class="pc-head">
        <div class="pc-av" style="background:var(--roxof)${p.foto_mini?';padding:0;overflow:hidden':''}">${p.foto_mini?`<img src="${p.foto_mini}" style="width:100%;height:100%;object-fit:cover">`:ini(p.nome)}</div>
        <div class="pc-id"><div class="pc-nome">${esc(p.nome)}${p.destaque?' <span class="pc-destaque">★ Destaque</span>':''}</div><div class="pc-esp">${esc(p.tipo_prof||'')}</div><div class="pc-reg">${esc(p.reg||'')}</div>${avResumo(p.id)?`<div style="margin-top:2px">${avResumo(p.id)}</div>`:''}<div style="margin-top:7px">${modtag(p.modalidade)}</div></div>
      </div>
      ${p.bio?`<div class="pc-bio">${esc(p.bio)}</div>${p.bio.length>170?`<div class="pc-bio-more">ler mais →</div>`:''}`:''}
      <div class="pc-meta">
        
        ${p.duracao?`<div class="pc-mi"><span class="ic" data-icon="pf-duracao"></span><span class="tx"><span class="k">Duração</span><span class="v">${esc(p.duracao)}</span></span></div>`:''}
        ${p.cidade?`<div class="pc-mi"><span class="ic" data-icon="pf-local"></span><span class="tx"><span class="k">Local</span><span class="v">${esc(p.cidade)}</span></span></div>`:''}
        ${(p.agenda_config&&p.agenda_config.dias&&Object.keys(p.agenda_config.dias).length)?`<div class="pc-mi"><span class="ic" data-icon="pf-agenda"></span><span class="tx"><span class="k">Agendamento</span><span class="v" style="color:var(--ve)">Online</span></span></div>`:''}
      </div>
      ${p.especialidades?`<div class="pc-tags">${p.especialidades.split(',').map(t=>`<span class="pc-tg">${esc(t.trim())}</span>`).join('')}</div>`:''}
      <div class="pc-cta"><button class="pc-btn solid" onclick="event.stopPropagation();abrirPerfilProf('${p.id}')">Ver perfil →</button></div>
    </div>`).join(''):'<div style="text-align:center;color:var(--txm);font-size:calc(14px*var(--fz,1));padding:40px 20px">Nenhum profissional encontrado.<br>Tente ampliar a busca.</div>');
  try{aplicarIcones(c);}catch(e){}
}
/* ══ Perfil do profissional (detalhe) + agendamento por horários ══ */
async function abrirPerfilProf(id){
  let p=_profsById[id];
  const _body0=document.getElementById('profdet-body');
  if(_SB && (!p || p.foto===undefined)){
    if(_body0) _body0.innerHTML='<div style="text-align:center;padding:60px;color:var(--txm)"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>';
    try{ showV('vprofdet'); }catch(e){}
    try{ const{data}=await _SB.from('profissionais_pub').select('*').eq('id',id).maybeSingle(); if(data){ p=Object.assign(_profsById[id]||{},data); _profsById[id]=p; } }catch(e){}
  }
  p=_profsById[id]; if(!p){toast('Perfil indisponível');return;} if(p.nome)p.nome=tcNome(p.nome);
  const modLabel=(p.modalidade||'').includes('online')&&(p.modalidade||'').includes('presencial')?'💻📍 Online e presencial':(p.modalidade||'').includes('online')?'💻 Online':'📍 Presencial';
  const temAgenda=p.agenda_config&&p.agenda_config.dias&&Object.keys(p.agenda_config.dias).length;
  const body=document.getElementById('profdet-body');
  const capa=CAPAS[p.capa]||CAPAS.verde;
  body.innerHTML=`
    <div class="pd-hero" style="background:${capa.grad}">
      <div class="pd-avwrap">
        <div class="pd-av"${p.foto?' style="padding:0;overflow:hidden"':''}>${p.foto?`<img src="${p.foto}" style="width:100%;height:100%;object-fit:cover;border-radius:50%">`:ini(p.nome)}</div>
        <button class="pd-seal" data-icon="pf-verificado" onclick="verifInfo(event)" aria-label="Profissional verificado"></button>
      </div>
      <div class="pd-nome">${esc(p.nome)}</div>
      <div class="pd-tipo">${esc(p.tipo_prof||'')}</div>
      ${p.reg?`<div class="pd-reg">${esc(p.reg)}</div>`:''}
      ${(()=>{const lk=proLink(p.link);return lk?`<a href="${esc(lk.href)}" target="_blank" rel="noopener" class="pd-link" style="display:inline-flex;align-items:center;gap:5px;margin-top:8px;color:#fff;font-size:calc(14px*var(--fz,1));font-weight:600;text-decoration:none;background:rgba(255,255,255,.18);padding:5px 13px;border-radius:20px"><svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 15l6-6M10.5 6.5l1-1a3.5 3.5 0 0 1 5 5l-1 1M13.5 17.5l-1 1a3.5 3.5 0 0 1-5-5l1-1"/></svg>${esc(lk.label)}</a>`:'';})()}
      <div id="pd-hero-rate"></div>
    </div>
    <div class="pd-body">
      ${p.bio?`<div class="pd-sec">Sobre</div><div class="pd-bio">${esc(p.bio)}</div>`:''}
      ${p.especialidades?`<div class="pd-sec">Especialidades</div><div class="pd-tags">${p.especialidades.split(',').map(t=>`<span class="pd-tg">${esc(t.trim())}</span>`).join('')}</div>`:''}
      <div class="pd-sec">Atendimento</div>
      <div class="pd-meta">
        <div class="pd-mi"><span class="ic" data-icon="${(p.modalidade||'').includes('presencial')&&!(p.modalidade||'').includes('online')?'pf-local':'pf-online'}"></span><span class="tx"><span class="k">Modalidade</span><span class="v">${modLabel.replace(/^[^ ]+ /,'')}</span></span></div>
        
        ${p.duracao?`<div class="pd-mi"><span class="ic" data-icon="pf-duracao"></span><span class="tx"><span class="k">Duração</span><span class="v">${esc(p.duracao)}</span></span></div>`:''}
        ${(p.cidade||p.estado)?`<div class="pd-mi"><span class="ic" data-icon="pf-local"></span><span class="tx"><span class="k">Local</span><span class="v">${esc([p.cidade,p.estado].filter(Boolean).join(' · '))}</span></span></div>`:''}
        ${p.publicos?`<div class="pd-mi" style="grid-column:1/-1"><span class="ic" data-icon="pf-online"></span><span class="tx"><span class="k">Públicos atendidos</span><span class="v">${esc(p.publicos)}</span></span></div>`:''}
        ${p.idiomas?`<div class="pd-mi" style="grid-column:1/-1"><span class="ic" data-icon="pf-disp"></span><span class="tx"><span class="k">Idiomas</span><span class="v">${esc(p.idiomas)}</span></span></div>`:''}
        ${p.disponibilidade?`<div class="pd-mi" style="grid-column:1/-1"><span class="ic" data-icon="pf-disp"></span><span class="tx"><span class="k">Disponibilidade</span><span class="v">${esc(p.disponibilidade)}</span></span></div>`:''}
        ${temAgenda?`<div class="pd-mi" style="grid-column:1/-1;background:var(--vf);border-color:color-mix(in srgb,var(--v) 24%,transparent)"><span class="ic" data-icon="pf-agenda" style="background:#fff"></span><span class="tx"><span class="k" style="color:var(--ve)">Agendamento online</span><span class="v" style="color:var(--ve)">Escolha um horário abaixo ✓</span></span></div>`:''}
      </div>
      ${(p.instituicao||p.ano_formacao||p.especializacao)?`
      <div class="pd-sec">Formação</div>
      <div class="pd-meta">
        ${p.especializacao?`<div class="pd-mi" style="grid-column:1/-1"><span class="ic" data-icon="pf-verificado"></span><span class="tx"><span class="k">Especialização</span><span class="v">${esc(p.especializacao)}</span></span></div>`:''}
        ${p.instituicao?`<div class="pd-mi"><span class="ic" data-icon="pf-local"></span><span class="tx"><span class="k">Instituição</span><span class="v">${esc(p.instituicao)}</span></span></div>`:''}
        ${p.ano_formacao?`<div class="pd-mi"><span class="ic" data-icon="pf-agenda"></span><span class="tx"><span class="k">Formado(a) em</span><span class="v">${esc(p.ano_formacao)}</span></span></div>`:''}
      </div>`:''}
      ${(()=>{const r=[];
        if(p.instagram){const h=String(p.instagram).trim().replace(/^@/,'');if(h)r.push(['Instagram','https://instagram.com/'+encodeURIComponent(h.split('/').pop())]);}
        if(p.site){let s=String(p.site).trim();if(s){if(!/^https?:\/\//i.test(s))s='https://'+s;r.push(['Site',s]);}}
        if(p.linkedin){let s=String(p.linkedin).trim();if(s){if(!/^https?:\/\//i.test(s))s='https://'+s;r.push(['LinkedIn',s]);}}
        return r.length?`<div class="pd-sec">Redes</div><div class="pd-tags">${r.map(([lb,href])=>`<a class="pd-tg" href="${esc(href)}" target="_blank" rel="noopener" style="text-decoration:none">${lb} ↗</a>`).join('')}</div>`:'';
      })()}
      <div class="pd-sec">Avaliações</div>
      <div id="pd-avaliacoes"><div style="text-align:center;padding:16px;color:var(--txm)"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div></div>
    </div>
    <div class="pd-acts">
      <button class="pd-contato" onclick="contatarProf('${p.id}')"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:5px"><path d="M21 11.5a8.4 8.4 0 0 1-8.5 8.4 8.6 8.6 0 0 1-3.8-.9L3 20.5l1.5-4.4A8.4 8.4 0 0 1 12.5 3 8.4 8.4 0 0 1 21 11.5Z"/></svg>Conversar</button>
      ${temAgenda?`<button class="pd-agendar" onclick="abrirAgenda('${p.id}')"><svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-3px;margin-right:5px"><rect x="3.5" y="5" width="17" height="16" rx="2.5"/><path d="M3.5 9.3h17M8 3v3.4M16 3v3.4"/></svg>Agendar horário</button>`:''}
    </div>`;
  try{aplicarIcones(body);}catch(e){}
  showV('vprofdet');
  carregarAvaliacoes(p.id);
}
function verifInfo(ev){ if(ev){ev.stopPropagation();} try{sfx('tap');}catch(e){} toast('✓ Profissional verificado — identidade e registro conferidos pela equipe dichava.',4200); }
// ── Temas de capa da ficha do profissional ──
const CAPAS={
  verde:{nome:'Verde',grad:'linear-gradient(#2FA35F,#2FA35F)',sw:'#2FA35F'},
  oceano:{nome:'Oceano',grad:'linear-gradient(#1E7FB0,#1E7FB0)',sw:'#1E7FB0'},
  roxo:{nome:'Roxo',grad:'linear-gradient(#6B4BCE,#6B4BCE)',sw:'#6B4BCE'},
  porsol:{nome:'Pôr do sol',grad:'linear-gradient(#E0642F,#E0642F)',sw:'#E0642F'},
  rosa:{nome:'Rosa',grad:'linear-gradient(#C93E77,#C93E77)',sw:'#C93E77'},
  grafite:{nome:'Grafite',grad:'linear-gradient(#3A424C,#3A424C)',sw:'#3A424C'}
};
// ── Estrelas (render) ──
function estrelas(n,tam){n=Math.round(n||0);tam=tam||15;let s='';for(let i=1;i<=5;i++)s+=`<span style="color:${i<=n?'#F5A623':'var(--cinm)'};font-size:${tam}px">★</span>`;return s;}
// ── Avaliações do profissional (paciente → profissional) ──
async function carregarAvaliacoes(profId){
  const box=document.getElementById('pd-avaliacoes');if(!box)return;
  let avs=[];
  if(_SB){try{const{data}=await _SB.from('avaliacoes_prof').select('*').eq('prof_id',profId).order('criado_em',{ascending:false});avs=data||[];}catch(e){avs=[];}}
  const podeAvaliar=U&&U.id&&U.id!=='demo';
  const minha=podeAvaliar?avs.find(a=>a.user_id===U.id):null;
  const media=avs.length?avs.reduce((s,a)=>s+a.nota,0)/avs.length:0;
  const hr=document.getElementById('pd-hero-rate');
  if(hr)hr.innerHTML=avs.length?`<div class="pd-hero-rate">⭐ ${media.toFixed(1)} · ${avs.length} avaliaç${avs.length===1?'ão':'ões'}</div>`:'';
  const cabec=avs.length
    ? `<div style="display:flex;align-items:center;gap:12px;margin-bottom:12px">
        <div style="font-family:Gabarito,sans-serif;font-size:calc(30px*var(--fz,1));font-weight:800;color:var(--tx);line-height:1">${media.toFixed(1)}</div>
        <div><div>${estrelas(media,17)}</div><div style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-top:2px">${avs.length} avaliaç${avs.length===1?'ão':'ões'}</div></div>
      </div>`
    : `<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-bottom:10px">Ainda sem avaliações. ${podeAvaliar?'Seja o primeiro a avaliar.':''}</div>`;
  const lista=avs.slice(0,6).map(a=>`
    <div style="border-top:1px solid var(--line);padding:10px 0">
      <div style="display:flex;align-items:center;gap:8px"><span style="font-weight:700;font-size:calc(14px*var(--fz,1))">${esc(a.user_nome||'Paciente')}</span><span>${estrelas(a.nota,12)}</span></div>
      ${a.comentario?`<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);margin-top:3px;line-height:1.5">${esc(a.comentario)}</div>`:''}
    </div>`).join('');
  const btn=podeAvaliar?`<button class="btn bout bfull" style="margin-top:12px" onclick="abrirAvaliar('${profId}')">${minha?'✏️ Editar minha avaliação':'⭐ Avaliar profissional'}</button>`:'';
  box.innerHTML=cabec+lista+btn;
}
let _avNota=0,_avProf=null;
function renderAvStars(){const s=document.getElementById('av-stars');if(s)s.innerHTML=[1,2,3,4,5].map(i=>`<span onclick="setAvNota(${i})" style="cursor:pointer;font-size:calc(40px*var(--fz,1));color:${i<=_avNota?'#F5A623':'var(--cinm)'}">★</span>`).join('');}
function abrirAvaliar(profId){
  if(!U||U.id==='demo'){toast('Entre na sua conta para avaliar.');return;}
  _avNota=0;_avProf=profId;
  const c=document.getElementById('av-coment');if(c)c.value='';
  document.getElementById('av-del').innerHTML='';
  renderAvStars();
  openMod('mavaliar');
  // pré-carrega minha avaliação, se existir
  if(_SB)_SB.from('avaliacoes_prof').select('*').eq('prof_id',profId).eq('user_id',U.id).maybeSingle().then(({data})=>{
    if(data){_avNota=data.nota;const cc=document.getElementById('av-coment');if(cc)cc.value=data.comentario||'';renderAvStars();
      const d=document.getElementById('av-del');if(d)d.innerHTML=`<button onclick="excluirAvaliacao('${profId}')" style="width:100%;background:none;border:none;color:var(--txm);font-size:calc(14px*var(--fz,1));margin-top:12px;cursor:pointer;text-decoration:underline">Excluir minha avaliação</button>`;}
  });
}
function setAvNota(n){_avNota=n;renderAvStars();try{sfx('star');}catch(e){}}
async function salvarAvaliacao(){
  if(!_avNota){toast('Escolha de 1 a 5 estrelas.');return;}
  if(!_SB){toast('Sem conexão.');return;}
  const coment=(document.getElementById('av-coment')?.value||'').trim().slice(0,600);
  const{error}=await _SB.from('avaliacoes_prof').upsert({prof_id:_avProf,user_id:U.id,user_nome:U.nome||'Paciente',nota:_avNota,comentario:coment},{onConflict:'prof_id,user_id'});
  if(error){toast('Não consegui salvar. Tenta de novo.');return;}
  closeMod('mavaliar');toast('✓ Avaliação enviada. Obrigado!');carregarAvaliacoes(_avProf);
}
async function excluirAvaliacao(profId){
  if(!confirm('Excluir sua avaliação?'))return;
  try{await _SB.from('avaliacoes_prof').delete().eq('prof_id',profId).eq('user_id',U.id);}catch(e){}
  closeMod('mavaliar');toast('Avaliação removida.');carregarAvaliacoes(profId);
}
function gerarSlots(p){
  const cfg=p.agenda_config; if(!cfg||!cfg.dias)return [];
  const ocup=new Set(cfg.ocupados||[]);       // 'YYYY-MM-DD HH:MM' já agendados
  const out=[];
  for(let i=0;i<=27;i++){
    const d=new Date(); d.setDate(d.getDate()+i); const wd=d.getDay();
    let times=cfg.dias[wd]||cfg.dias[String(wd)]; if(!times||!times.length)continue;
    const ds=d.toISOString().slice(0,10); const agora=new Date();
    const livres=times.filter(t=>{
      if(ocup.has(ds+' '+t))return false;                          // já ocupado
      if(i===0){ const[h,m]=t.split(':').map(Number); const dt=new Date(); dt.setHours(h,m,0,0); if(dt<=agora)return false; } // hoje: só futuro
      return true;
    }).sort();
    if(livres.length) out.push({data:ds,chip:d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')+' '+d.toLocaleDateString('pt-BR',{day:'2-digit'}),label:d.toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'}),times:livres});
  }
  return out;
}
let _slotDias=[], _slotProf='', _slotIdx=0;
// abre a TELA DE AGENDA dedicada (modal limpo)
function abrirAgenda(id){
  const p=_profsById[id]; if(!p)return;
  _slotDias=gerarSlots(p); _slotProf=id; _slotIdx=0;
  renderAgenda(0);
  openMod('magendar');
}
function renderAgenda(idx){
  _slotIdx=idx;
  const body=document.getElementById('agendar-body'); if(!body)return;
  const p=_profsById[_slotProf]||{};
  const head=`<div class="agd-head">
      <div class="agd-av">${p.foto?`<img src="${p.foto}" alt="">`:ini(p.nome||'?')}</div>
      <div style="min-width:0"><div class="agd-nome">${esc(p.nome||'Profissional')}</div><div class="agd-tipo">${esc(p.tipo_prof||'')}${p.valor?' · '+esc(p.valor)+'/sessão':''}</div></div>
    </div>`;
  if(!_slotDias.length){
    body.innerHTML=head+`<div class="agd-empty"><div style="font-size:calc(34px*var(--fz,1));margin-bottom:8px">🗓️</div><b>Sem horários livres agora</b><div style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-top:5px;line-height:1.5">Toque em <b>Conversar</b> pra combinar um horário direto com o profissional.</div></div>
      <button class="btn bout bfull" style="margin-top:14px" onclick="closeMod('magendar')">Fechar</button>`;
    return;
  }
  const d=_slotDias[idx];
  const dates=_slotDias.map((x,i)=>{
    const dt=new Date(x.data+'T12:00');
    const wd=dt.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','');
    const dd=dt.toLocaleDateString('pt-BR',{day:'2-digit'});
    const mo=dt.toLocaleDateString('pt-BR',{month:'short'}).replace('.','');
    return `<button class="agd-date${i===idx?' on':''}" onclick="renderAgenda(${i})"><span class="agd-wd">${wd}</span><span class="agd-dd">${dd}</span><span class="agd-mo">${mo}</span></button>`;
  }).join('');
  const times=d.times.map(t=>`<button class="agd-time" onclick="agendarSlot('${_slotProf}','${d.data}','${t}')">${t}</button>`).join('');
  body.innerHTML=head+`
    <div class="agd-sec">1 · Escolha o dia</div>
    <div class="agd-dates">${dates}</div>
    <div class="agd-sec" style="text-transform:capitalize">2 · Horários — ${esc(d.label)}</div>
    <div class="agd-times">${times}</div>
    <div class="agd-hint">Você envia uma <b>solicitação</b>; o profissional confirma com você.</div>`;
}
function agendarSlot(id,data,hora){
  const p=_profsById[id]; if(!p)return;
  const codigo=p.agenda_codigo||'';
  if(!codigo){toast('Este profissional ainda não configurou o agendamento.');return;}
  const nome=(typeof U!=='undefined'&&U&&U.nome)||'';
  const body=document.getElementById('agendar-body');
  body.innerHTML=`<button class="agd-back" onclick="renderAgenda(${_slotIdx})">← escolher outro horário</button>
    <div class="agd-confirm">
      <div class="agd-confirm-ic" data-icon="pf-agenda"></div>
      <div class="agd-confirm-t">Confirmar solicitação</div>
      <div class="agd-confirm-d">Com <b>${esc(p.nome)}</b><br>${new Date(data+'T12:00').toLocaleDateString('pt-BR',{weekday:'long',day:'2-digit',month:'long'})} às <b>${hora}</b></div>
    </div>
    <div class="fld"><div class="lbl">Seu nome</div><input class="inp" id="ag-nome" value="${esc(nome)}" placeholder="Como se chama"></div>
    <div class="fld"><div class="lbl">WhatsApp / telefone</div><input class="inp" id="ag-tel" type="tel" inputmode="tel" placeholder="(00) 00000-0000"></div>
    <div class="fld"><div class="lbl">Mensagem (opcional)</div><textarea class="ft" id="ag-msg" rows="2" placeholder="Algo que queira adiantar"></textarea></div>
    <button class="btn bv bfull" id="ag-btn" onclick="confirmarAgendamento('${codigo}','${data}','${hora}')">Enviar solicitação</button>`;
  try{aplicarIcones(body);}catch(e){}
}
async function confirmarAgendamento(codigo,data,hora){
  const nome=(document.getElementById('ag-nome').value||'').trim();
  const tel=(document.getElementById('ag-tel').value||'').trim();
  const msg=(document.getElementById('ag-msg').value||'').trim();
  if(!nome){toast('Informe seu nome',1);return;}
  if(!tel){toast('Informe um telefone para contato',1);return;}
  if(!_SB){toast('Sem conexão',1);return;}
  const btn=document.getElementById('ag-btn'); btn.disabled=true; btn.textContent='Enviando…';
  try{
    const args={p_codigo:codigo,p_nome:nome,p_tel:tel,p_data:data,p_hora:hora,p_msg:msg};
    if(U&&U.id&&U.id!=='demo')args.p_user_id=U.id;
    let{error}=await _SB.rpc('solicitar_agendamento',args);
    if(error&&/p_user_id|function/.test(error.message||'')){ // RPC antiga sem user_id
      const r=await _SB.rpc('solicitar_agendamento',{p_codigo:codigo,p_nome:nome,p_tel:tel,p_data:data,p_hora:hora,p_msg:msg}); error=r.error;
    }
    if(error)throw error;
    closeMod('magendar'); toast('✓ Solicitação enviada! O profissional confirma com você.',4000);
  }catch(e){ toast('⚠️ Não consegui enviar. Tenta de novo.',5000); btn.disabled=false; btn.textContent='Solicitar este horário'; }
}
/* ══ CHAT usuário ↔ profissional ══ */
let _profsById={};
let _chat={conv:null,otherNome:'',otherInfo:'',otherTel:'',asPro:false,from:'vprofs',prefill:'',poll:null,lastN:0};
function ini2(n){return (n||'?').trim().split(/\s+/).slice(0,2).map(w=>w[0]||'').join('').toUpperCase();}
async function garantirSessao(){
  if(!_SB) return false;
  try{
    const g=await _SB.auth.getSession();
    let session=g&&g.data&&g.data.session;
    const exp=session&&session.expires_at?session.expires_at*1000:0;
    if(!session||(exp&&exp-Date.now()<60000)){
      const r=await _SB.auth.refreshSession();
      session=(r&&r.data&&r.data.session)||session;
    }
    return !!session;
  }catch(e){ return false; }
}
let _avisoConvId=null;
async function contatarProf(id){
  try{vib(12);}catch(e){}
  if(typeof U==='undefined'||!U){toast('Entre na sua conta para conversar.');return;}
  if(U.id==='demo'){toast('🎬 No modo demonstração o chat fica desativado. Crie sua conta grátis pra conversar com profissionais 💚',4500);return;}
  if(!_SB){toast('Sem conexão com o servidor.');return;}
  _avisoConvId=id; openMod('mavisoconv');
}
function _avisoConvGo(){ closeMod('mavisoconv'); if(_avisoConvId) _abrirConversaProf(_avisoConvId); }
async function _abrirConversaProf(id){
  try{vib(12);}catch(e){}
  if(typeof U==='undefined'||!U){toast('Entre na sua conta para conversar.');return;}
  if(U.id==='demo'){toast('🎬 No modo demonstração o chat fica desativado. Crie sua conta grátis pra conversar com profissionais 💚',4500);return;}
  if(!_SB){toast('Sem conexão com o servidor.');return;}
  try{ await garantirSessao(); }catch(_){}
  const p=_profsById[id]||{};
  // cria (ou recupera) a conversa via função no servidor (define user_id = você, sem erro de RLS)
  const chamar=async()=>{
    const{data,error}=await _SB.rpc('iniciar_conversa',{p_prof_id:id,p_user_nome:U.nome||'',p_prof_nome:p.nome||''});
    if(error) throw error;
    return Array.isArray(data)?data[0]:data;
  };
  try{
    let conv;
    try{ conv=await chamar(); }
    catch(e1){
      // sessão pode ter vencido → renova em silêncio e tenta de novo, sem incomodar
      if(/login_required|JWT|token/i.test((e1&&e1.message)||'')){
        try{ await _SB.auth.refreshSession(); }catch(_){}
        conv=await chamar();
      } else throw e1;
    }
    if(!conv){ throw new Error('não consegui abrir a conversa'); }
    const prefill='Olá! Vi seu perfil no dichava.app e gostaria de conversar sobre seus atendimentos. Você tem disponibilidade?';
    // Conversa nova/vazia: já ENVIA essa mensagem, pra o profissional receber uma
    // solicitação de contato de verdade (e não uma conversa vazia só com o nome).
    if(conv && !conv.ultima_msg){
      try{
        const _ag=new Date().toISOString();
        await _SB.from('mensagens').insert({conversa_id:conv.id,de_id:U.id,texto:prefill});
        await _SB.from('conversas').update({ultima_msg:prefill.slice(0,120),atualizado_em:_ag,user_lida_em:_ag}).eq('id',conv.id);
        conv.ultima_msg=prefill;
      }catch(_){}
    }
    abrirChat(conv,false,p.nome||conv.prof_nome||'Profissional',p.telefone||'','vprofs',p.tipo_prof||'','');
  }catch(e){
    const m=(e&&e.message)||'';
    if(/login_required/.test(m)){ toast('Sua sessão expirou. Faça login de novo pra conversar.',4500); try{await _SB.auth.signOut();}catch(_){} U=null; try{ls('dr_session',null);}catch(_){} try{closeMod('mavisoconv');}catch(_){} try{showV('va');}catch(_){} }
    else toast('⚠️ '+(m||'não consegui abrir a conversa'),5000);
  }
}
function abrirChat(conv,asPro,otherNome,otherTel,from,otherInfo,prefill){
  _chat={conv,otherNome,otherInfo:otherInfo||'',otherTel:otherTel||'',asPro:!!asPro,from:from||(asPro?'vpro-dash':'vprofs'),prefill:prefill||'',poll:null,lastN:0};
  document.getElementById('chat-nome').textContent=otherNome||'Conversa';
  const w=document.getElementById('chat-wpp');
  const tel=(otherTel||'').replace(/[^0-9]/g,'');
  if(w){ if(tel.length>=10){w.style.display='';}else{w.style.display='none';} }
  document.getElementById('chat-scroll').innerHTML='<div class="chat-empty"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>';
  try{chatKbReset();}catch(e){}
  showV('vchat');
  try{renderChatAcomp();}catch(e){}
  try{refreshAcomp();}catch(e){}
  // paciente: se já autorizou, atualiza o resumo compartilhado (dado bruto nunca sai)
  if(!asPro && conv && conv.acomp==='ativo'){ try{const resumo=calcResumoPaciente();_chat.conv.resumo=resumo;_SB.from('conversas').update({resumo,resumo_em:new Date().toISOString()}).eq('id',conv.id);}catch(e){} }
  carregarMsgs(true);
  marcarLida(conv,!!asPro);
  clearInterval(_chat.poll); _chat.poll=setInterval(()=>{carregarMsgs(false);refreshAcomp();},4000);
}
// marca a conversa como lida por mim (usa a coluna do meu lado)
async function marcarLida(conv,asPro){
  if(!_SB||!conv)return;
  const col=asPro?'prof_lida_em':'user_lida_em';
  try{ const upd={}; upd[col]=new Date().toISOString(); await _SB.from('conversas').update(upd).eq('id',conv.id); }catch(e){}
}
function convNaoLida(c,asPro){
  const minha=asPro?c.prof_lida_em:c.user_lida_em;
  if(!c.atualizado_em)return false;
  if(!minha)return !!c.ultima_msg;
  return new Date(c.atualizado_em)>new Date(minha);
}
async function contarNaoLidasPro(){
  if(!_SB||typeof U==='undefined'||!U)return;
  try{const{data}=await _SB.from('conversas').select('atualizado_em,prof_lida_em,ultima_msg').eq('prof_id',U.id);
    const n=(data||[]).filter(c=>convNaoLida(c,true)).length;
    const b=document.getElementById('pd-msgs-badge'); if(b){b.textContent=n||'';b.style.display=n?'':'none';}
  }catch(e){}
}
async function contarNaoLidasUser(){
  if(!_SB||typeof U==='undefined'||!U)return;
  try{const{data}=await _SB.from('conversas').select('atualizado_em,user_lida_em,ultima_msg').eq('user_id',U.id);
    const n=(data||[]).filter(c=>convNaoLida(c,false)).length;
    const b=document.getElementById('pf-convs-badge'); if(b){b.textContent=n||'';b.style.display=n?'':'none';}
  }catch(e){}
}
function voltarChat(){ clearInterval(_chat.poll); try{chatKbReset();}catch(e){} if(_chat.asPro){entrarPro();} else {showV('vprofs');try{pfTab(_pfLastTab||'buscar');}catch(e){}} }
async function carregarMsgs(scroll){
  if(!_SB||!_chat.conv)return;
  try{
    const{data}=await _SB.from('mensagens').select('*').eq('conversa_id',_chat.conv.id).order('criado_em',{ascending:true});
    const msgs=data||[];
    const prevN=_chat.lastN;
    if(msgs.length===prevN && !scroll)return;   // nada novo
    _chat.lastN=msgs.length;
    // som ao receber mensagem nova (não na carga inicial, não nas minhas)
    if(prevN>0 && msgs.length>prevN){ const last=msgs[msgs.length-1]; if(last && last.de_id!==U.id){ try{sfx('msg');vib(30);}catch(e){} } }
    const sc=document.getElementById('chat-scroll');
    if(!msgs.length){
      sc.innerHTML='<div class="chat-intro"><div class="ci-av">'+ini2(_chat.otherNome)+'</div><b>'+esc(_chat.otherNome||'Conversa')+'</b><small>'+esc(_chat.otherInfo||(_chat.asPro?'Usuário do app':'Profissional parceiro'))+'<br>'+(_chat.asPro?'Responda com atenção e acolhimento.':'Envie uma mensagem para iniciar o contato.')+'</small></div>';
      if(!_chat.asPro && _chat.prefill){ const inp=document.getElementById('chat-input'); if(inp && !inp.value){ inp.value=_chat.prefill; try{chatAutoGrow(inp);}catch(e){} } _chat.prefill=''; }
      return;
    }
    let lastDay='';
    sc.innerHTML=msgs.map(m=>{
      const dt=new Date(m.criado_em); const dia=dt.toLocaleDateString('pt-BR'); let head='';
      if(dia!==lastDay){lastDay=dia;head=`<div class="chat-day">${dia}</div>`;}
      const mine=m.de_id===U.id;
      const hora=dt.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
      return head+`<div class="msg-b ${mine?'msg-mine':'msg-them'}">${esc(m.texto)}<div class="t">${hora}</div></div>`;
    }).join('');
    if(scroll||true) sc.scrollTop=sc.scrollHeight;
  }catch(e){}
}
function chatAutoGrow(el){ el.style.height='auto'; el.style.height=Math.min(el.scrollHeight,110)+'px'; }
async function enviarMsg(){
  const el=document.getElementById('chat-input'); const txt=(el.value||'').trim();
  if(!txt||!_chat.conv||!_SB)return;
  el.value=''; el.style.height='auto';
  try{
    const agora=new Date().toISOString();
    await _SB.from('mensagens').insert({conversa_id:_chat.conv.id,de_id:U.id,texto:txt});
    const upd={ultima_msg:txt.slice(0,120),atualizado_em:agora}; upd[_chat.asPro?'prof_lida_em':'user_lida_em']=agora;
    await _SB.from('conversas').update(upd).eq('id',_chat.conv.id);
    try{sfx('send');}catch(e){}
    // dispara o push pro destinatário (não bloqueia; ignora erro se a função não existir)
    try{ _SB.functions.invoke('push-msg',{body:{conversa_id:_chat.conv.id,de_id:U.id,texto:txt}}); }catch(e){}
    carregarMsgs(true);
  }catch(e){ toast('⚠️ Não consegui enviar. Tenta de novo.',4000); el.value=txt; }
}
function chatWhatsApp(){
  const tel=(_chat.otherTel||'').replace(/[^0-9]/g,'');
  if(tel.length<10){toast('Sem WhatsApp cadastrado.');return;}
  const num=tel.length<=11?('55'+tel):tel;
  window.open('https://wa.me/'+num,'_blank');
}
// ── teclado no chat: ajusta SÓ o #vchat pra a barra não ficar atrás do teclado (iOS) ──
function chatKbReset(){ const el=document.getElementById('vchat'); if(el){el.style.top='';el.style.height='';el.style.bottom='';} }
function chatKbAdjust(){
  const el=document.getElementById('vchat'); if(!el)return;
  const vv=window.visualViewport;
  if(!vv || !el.classList.contains('on')){ chatKbReset(); return; }
  // encaixa o container na área realmente visível (acima do teclado)
  el.style.top=vv.offsetTop+'px';
  el.style.bottom='auto';
  el.style.height=vv.height+'px';
  const sc=document.getElementById('chat-scroll'); if(sc) sc.scrollTop=sc.scrollHeight;
}
(function(){
  if(!window.visualViewport)return;
  window.visualViewport.addEventListener('resize',()=>{ if(document.getElementById('vchat')?.classList.contains('on')) chatKbAdjust(); });
  window.visualViewport.addEventListener('scroll',()=>{ if(document.getElementById('vchat')?.classList.contains('on')) chatKbAdjust(); });
  document.addEventListener('focusin',e=>{ if(e.target&&e.target.id==='chat-input') setTimeout(chatKbAdjust,60); });
  document.addEventListener('focusout',e=>{ if(e.target&&e.target.id==='chat-input') setTimeout(chatKbReset,60); });
})();
/* ══ RAIO-X: acompanhamento consentido (o app do paciente calcula e compartilha só o resumo) ══ */
function calcResumoPaciente(){
  const regs=(typeof gR==='function'?gR():[])||[], fs=(typeof gFs==='function'?gFs():[])||[];
  const d=new Date();d.setDate(d.getDate()-30);const lim=d.toISOString().slice(0,10);
  const r30=regs.filter(r=>r.data>=lim), f30=fs.filter(f=>f.data>=lim);
  const soma=(arr,k)=>arr.reduce((s,x)=>s+(typeof parseBRL==='function'?parseBRL(x[k]):(parseFloat(x[k])||0)),0);
  const topN=(arr,fn,n)=>{const m={};arr.forEach(x=>{const vs=fn(x);(Array.isArray(vs)?vs:[vs]).filter(Boolean).forEach(v=>{m[v]=(m[v]||0)+1;});});return Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,n||4).map(([nm,c])=>({n:nm,c}));};
  const serie=[];for(let w=7;w>=0;w--){const a=new Date();a.setDate(a.getDate()-w*7-6);const b=new Date();b.setDate(b.getDate()-w*7);const ai=a.toISOString().slice(0,10),bi=b.toISOString().slice(0,10);serie.push(regs.filter(r=>r.data>=ai&&r.data<=bi).length);}
  let strk=0;try{strk=streak(regs);}catch(e){}
  return {atualizado:new Date().toISOString(),usos30:r30.length,resist30:f30.length,gasto30:Math.round(soma(r30,'custo')),eco30:Math.round(soma(f30,'economia')),streak:strk,
    topSubs:topN(r30,x=>x.substancias||[x.substancia],4),topEmo:topN(r30,x=>x.emoLabel,3),topCtx:topN(r30,x=>x.ctx,3),serie};
}
function renderChatAcomp(){
  const box=document.getElementById('chat-acomp'); if(!box)return;
  const st=(_chat.conv||{}).acomp; box.innerHTML='';
  if(_chat.asPro){
    if(st==='ativo') box.innerHTML='<div class="acx ativo"><div class="acx-ic">🔓</div><div class="acx-tx"><b>Acompanhamento ativo</b><span>Veja a evolução do paciente entre as sessões.</span></div><button class="acx-b acx-vx" onclick="verRaioX()">Ver raio-x</button></div>';
    else if(st==='pendente') box.innerHTML='<div class="acx pend"><div class="acx-ic">⏳</div><div class="acx-tx"><b>Aguardando autorização</b><span>O paciente precisa autorizar o acompanhamento no app dele.</span></div></div>';
    else box.innerHTML='<div class="acx"><div class="acx-ic">📊</div><div class="acx-tx"><b>Acompanhar a evolução</b><span>Peça acesso a um resumo dos registros do paciente no app.</span></div><button class="acx-b acx-ok" onclick="solicitarAcomp()">Solicitar</button></div>';
  } else {
    if(st==='pendente') box.innerHTML='<div class="acx pend col"><div class="acx-top"><div class="acx-ic">🔒</div><div class="acx-tx"><b>'+esc(_chat.otherNome)+' quer acompanhar sua evolução</b><span>Você compartilha só um <b>resumo</b> (uso, humor, resistências, economia). Seus registros detalhados <b>continuam privados</b> e você pode revogar quando quiser.</span></div></div><div class="acx-btns"><button class="acx-b acx-ok" onclick="responderAcomp(true)">✓ Autorizar</button><button class="acx-b acx-no" onclick="responderAcomp(false)">Agora não</button></div></div>';
    else if(st==='ativo') box.innerHTML='<div class="acx ativo"><div class="acx-ic">🔓</div><div class="acx-tx"><b>Acompanhamento autorizado</b><span>Você está compartilhando seu resumo de evolução.</span></div><button class="acx-b acx-rev" onclick="revogarAcomp()">Revogar</button></div>';
  }
}
async function refreshAcomp(){
  if(!_SB||!_chat.conv)return;
  try{
    const{data}=await _SB.from('conversas').select('acomp,resumo').eq('id',_chat.conv.id).maybeSingle();
    if(data){ const changed=(data.acomp||null)!==(_chat.conv.acomp||null); _chat.conv.acomp=data.acomp; _chat.conv.resumo=data.resumo; if(changed) renderChatAcomp(); }
  }catch(e){}
}
async function solicitarAcomp(){
  if(!_SB||!_chat.conv)return;
  try{
    const{error}=await _SB.from('conversas').update({acomp:'pendente'}).eq('id',_chat.conv.id);
    if(error){ toast('⚠️ Servidor sem os campos de acompanhamento. Rode o SQL (conversas.acomp/resumo) e tente de novo. '+(error.message||''),7000); return; }
    _chat.conv.acomp='pendente';
    const t='🔒 Pedi para acompanhar sua evolução no app. Você pode autorizar no aviso acima.';
    await _SB.from('mensagens').insert({conversa_id:_chat.conv.id,de_id:U.id,texto:t});
    await _SB.from('conversas').update({ultima_msg:t.slice(0,120),atualizado_em:new Date().toISOString()}).eq('id',_chat.conv.id);
    renderChatAcomp(); carregarMsgs(true); toast('Pedido enviado — o paciente vai ver o aviso para autorizar.');
  }catch(e){ toast('⚠️ Algo deu errado. Tenta de novo.',5000); }
}
async function responderAcomp(ok){
  if(!_SB||!_chat.conv)return;
  try{
    if(ok){ const resumo=calcResumoPaciente();
      const{error}=await _SB.from('conversas').update({acomp:'ativo',resumo,resumo_em:new Date().toISOString()}).eq('id',_chat.conv.id);
      if(error){ toast('⚠️ Não consegui salvar agora. Tenta de novo.',7000); return; }
      _chat.conv.acomp='ativo'; _chat.conv.resumo=resumo;
      const t='✅ Autorizei o acompanhamento da minha evolução.';
      await _SB.from('mensagens').insert({conversa_id:_chat.conv.id,de_id:U.id,texto:t});
      await _SB.from('conversas').update({ultima_msg:t,atualizado_em:new Date().toISOString()}).eq('id',_chat.conv.id);
      toast('Acompanhamento autorizado 💚');
    } else { await _SB.from('conversas').update({acomp:'revogado'}).eq('id',_chat.conv.id); _chat.conv.acomp='revogado'; }
    renderChatAcomp(); carregarMsgs(true);
  }catch(e){ toast('⚠️ Algo deu errado. Tenta de novo.',5000); }
}
async function revogarAcomp(){
  if(!confirm('Revogar o acompanhamento? O profissional deixa de ver seu resumo.'))return;
  try{ await _SB.from('conversas').update({acomp:'revogado',resumo:null}).eq('id',_chat.conv.id); _chat.conv.acomp='revogado'; _chat.conv.resumo=null; renderChatAcomp(); toast('Acompanhamento revogado'); }catch(e){}
}
function verRaioX(){ const r=_chat.conv&&_chat.conv.resumo; if(!r){toast('O paciente ainda não gerou o resumo. Peça para ele abrir o chat.');return;} renderRaioX(r,_chat.otherNome); openMod('mraiox'); }
function renderRaioX(r,nome){
  const body=document.getElementById('raiox-body'); if(!body)return;
  const bars=r.serie||[],max=Math.max(1,...bars);
  const spark='<svg viewBox="0 0 200 40" width="100%" height="40" preserveAspectRatio="none">'+bars.map((v,i)=>{const w=200/bars.length,h=(v/max)*34;return '<rect x="'+(i*w+2).toFixed(1)+'" y="'+(38-h).toFixed(1)+'" width="'+(w-4).toFixed(1)+'" height="'+h.toFixed(1)+'" rx="2" fill="var(--v)"/>';}).join('')+'</svg>';
  const chips=a=>((a||[]).map(x=>'<span class="rx-tag">'+esc(x.n)+' ('+x.c+')</span>').join(''))||'—';
  let at='—';try{at=new Date(r.atualizado).toLocaleDateString('pt-BR');}catch(e){}
  body.innerHTML='<div style="font-size:calc(28px*var(--fz,1));text-align:center">📊</div><div class="mt c">Raio-x · '+esc(nome||'')+'</div><div class="mb c" style="margin-bottom:6px">Resumo compartilhado pelo paciente · atualizado em '+at+'</div>'
   +'<div class="rx-kpis"><div class="rx-k"><b>'+r.usos30+'</b><span>usos (30 dias)</span></div><div class="rx-k"><b>'+r.resist30+'</b><span>resistências (30d)</span></div><div class="rx-k"><b>'+r.streak+'</b><span>dias seq. sem uso</span></div><div class="rx-k"><b>R$ '+r.eco30+'</b><span>economia (30d)</span></div></div>'
   +'<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);font-weight:700;margin:8px 0 2px">USOS POR SEMANA (8 semanas)</div>'+spark
   +'<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);font-weight:700;margin:12px 0 4px">SUBSTÂNCIAS MAIS FREQUENTES</div><div>'+chips(r.topSubs)+'</div>'
   +(r.topEmo&&r.topEmo.length?'<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);font-weight:700;margin:12px 0 4px">EMOÇÕES ANTES DO USO</div><div>'+chips(r.topEmo)+'</div>':'')
   +(r.topCtx&&r.topCtx.length?'<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);font-weight:700;margin:12px 0 4px">CONTEXTOS</div><div>'+chips(r.topCtx)+'</div>':'')
   +'<p style="font-size:calc(14px*var(--fz,1));color:var(--txm);margin-top:14px">Resumo agregado, autorizado pelo paciente. Os registros detalhados permanecem privados no app dele. Ferramenta de apoio — não substitui a avaliação clínica.</p>';
}
// lista de conversas do profissional (aba Mensagens)
async function renderConversasPro(){
  const box=document.getElementById('pd-msgs'); if(!box)return;
  if(!_SB){return;}
  box.innerHTML='<div style="text-align:center;padding:30px"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>';
  try{
    const{data}=await _SB.from('conversas').select('*').eq('prof_id',U.id).order('atualizado_em',{ascending:false});
    const convs=data||[];
    if(!convs.length){ box.innerHTML='<div class="msg-empty"><div class="msg-empty-ic">💬</div><div class="msg-empty-t">Nenhuma mensagem ainda</div><div class="msg-empty-s">Quando um usuário solicitar contato, a conversa aparecerá aqui.</div></div>'; const b=document.getElementById('pd-msgs-badge');if(b)b.style.display='none'; return; }
    let nu=0;
    box.innerHTML=convs.map(c=>{const nova=convNaoLida(c,true);if(nova)nu++;return `<div class="conv-item${nova?' nova':''}" onclick='abrirChatPro(${JSON.stringify(c).replace(/'/g,"&#39;")})'>
      <div class="av">${ini2(c.user_nome||'?')}</div>
      <div class="cbody"><div class="cn">${esc(c.user_nome||'Usuário')}</div><div class="csub">Paciente</div><div class="cl">${nova?'<b style="color:var(--ve)">Nova · </b>':''}${esc(c.ultima_msg||'Iniciar conversa')}</div></div>
      <div class="cmeta"><span class="ctime">${tempoRel(c.atualizado_em)}</span><div class="cmrow">${nova?'<span class="conv-dot"></span>':''}<span class="cchev">›</span></div></div>
    </div>`}).join('');
    const b=document.getElementById('pd-msgs-badge'); if(b){b.textContent=nu||'';b.style.display=nu?'':'none';}
  }catch(e){ box.innerHTML='<div class="msg-empty"><div class="msg-empty-s">Não consegui carregar as conversas.</div></div>'; }
}
function abrirChatPro(c){ abrirChat(c,true,c.user_nome||'Usuário','','vpro-dash'); }
// ── abas da tela "Fale com um profissional": Profissionais / Minhas conversas ──
let _pfLastTab='buscar';
function pfTab(t){
  _pfLastTab=t; const buscar=t==='buscar';
  const b=document.getElementById('pf-tab-buscar'),cv=document.getElementById('pf-tab-convs');
  if(b)b.classList.toggle('on',buscar); if(cv)cv.classList.toggle('on',!buscar);
  const sb=document.getElementById('pf-searchbox'),bb=document.getElementById('pf-buscar-body'),pc=document.getElementById('pf-convs');
  if(sb)sb.style.display=buscar?'':'none';
  if(bb)bb.style.display=buscar?'':'none';
  if(pc)pc.style.display=buscar?'none':'';
  if(buscar){renderProfs();}else{renderMinhasConversas();}
}
// tempo relativo curto (agora, 14:32, ontem, 3d, 12/03)
function tempoRel(iso){
  if(!iso)return '';
  const d=new Date(iso), now=new Date(); if(isNaN(d))return '';
  const seg=Math.floor((now-d)/1000);
  if(seg<60)return 'agora';
  const mesmoDia=d.toDateString()===now.toDateString();
  if(mesmoDia)return d.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
  const ont=new Date(now); ont.setDate(now.getDate()-1);
  if(d.toDateString()===ont.toDateString())return 'ontem';
  const dias=Math.floor(seg/86400);
  if(dias<7)return dias+'d';
  return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'});
}
async function renderMinhasConversas(){
  const box=document.getElementById('pf-convs'); if(!box)return;
  if(!_SB||typeof U==='undefined'||!U){box.innerHTML='<div class="chat-empty" style="padding:40px 20px">Entre na sua conta para ver conversas.</div>';return;}
  box.innerHTML='<div id="mc-consultas"></div><div style="text-align:center;padding:30px"><span class="spin" style="border-color:var(--cinm);border-top-color:var(--v)"></span></div>';
  try{carregarConsultasUser();}catch(e){}
  try{
    const{data}=await _SB.from('conversas').select('*').eq('user_id',U.id).order('atualizado_em',{ascending:false});
    const convs=data||[];
    // busca tipo/foto dos profissionais (1 query) p/ enriquecer os cards
    let profMap={};
    if(convs.length){try{const ids=[...new Set(convs.map(c=>c.prof_id).filter(Boolean))];if(ids.length){const{data:ps}=await _SB.from('profissionais_pub').select('id,tipo_prof,foto').in('id',ids);(ps||[]).forEach(p=>{profMap[p.id]=p;});}}catch(e){}}
    const convsHTML=convs.length
      ? '<div class="pd-sec" style="margin:16px 2px 8px">Conversas</div>'+(()=>{let nu=0;const h=convs.map(c=>{const nova=convNaoLida(c,false);if(nova)nu++;const p=profMap[c.prof_id]||{};const av=p.foto?`<img src="${p.foto}" alt="">`:ini2(c.prof_nome||'?');return `<div class="conv-item${nova?' nova':''}" onclick='abrirChatUser(${JSON.stringify(c).replace(/'/g,"&#39;")})'>
        <div class="av">${av}</div>
        <div class="cbody"><div class="cn">${esc(c.prof_nome||'Profissional')}</div>${p.tipo_prof?`<div class="csub">${esc(p.tipo_prof)}</div>`:''}<div class="cl">${nova?'<b style="color:var(--ve)">Nova · </b>':''}${esc(c.ultima_msg||'Iniciar conversa')}</div></div>
        <div class="cmeta"><span class="ctime">${tempoRel(c.atualizado_em)}</span><div class="cmrow">${nova?'<span class="conv-dot"></span>':''}<span class="cchev">›</span></div></div>
      </div>`}).join('');const b=document.getElementById('pf-convs-badge');if(b){b.textContent=nu||'';b.style.display=nu?'':'none';}return h;})()
      : '<div class="chat-empty" style="padding:30px 20px">Você ainda não tem conversas.<br>Toque em um profissional e em <b>"Solicitar contato"</b>.</div>';
    box.innerHTML='<div id="mc-consultas"></div>'+convsHTML;
    try{carregarConsultasUser();}catch(e){}
  }catch(e){box.innerHTML='<div id="mc-consultas"></div><div class="chat-empty" style="padding:40px 20px">Não consegui carregar as conversas.</div>';try{carregarConsultasUser();}catch(_){}}
}
// ── Minhas consultas (paciente): confirma presença nas consultas agendadas ──
async function carregarConsultasUser(){
  const box=document.getElementById('mc-consultas'); if(!box||!_SB||!U||U.id==='demo')return;
  let rows=[];
  const hoje=isoLocal(new Date());
  try{const{data}=await _SB.from('solicitacoes').select('*').eq('user_id',U.id).gte('data_pref',hoje).order('data_pref',{ascending:true});rows=data||[];}catch(e){return;}
  rows=rows.filter(r=>r.status==='nova'||r.status==='confirmada');
  if(!rows.length){box.innerHTML='';return;}
  const fmt=d=>{try{const[y,m,dd]=d.split('-');return `${dd}/${m}`;}catch(e){return d;}};
  box.innerHTML='<div class="pd-sec" style="margin:2px 2px 6px">Minhas consultas</div>'+rows.map(r=>{
    const conf=r.presenca==='confirmada';
    const st=r.status==='nova'
      ? '<span style="font-size:calc(14px*var(--fz,1));background:var(--amf,#FFF4D6);color:#9A6B00;padding:2px 8px;border-radius:20px">⏳ Aguardando confirmação do profissional</span>'
      : '<span style="font-size:calc(14px*var(--fz,1));background:var(--vf);color:var(--v);padding:2px 8px;border-radius:20px">✓ Confirmada</span>';
    const acao=r.status==='confirmada'
      ? (conf
        ? '<div style="font-size:calc(14px*var(--fz,1));color:var(--v);font-weight:700;margin-top:7px">✅ Presença confirmada</div>'
        : `<button class="btn bv" style="margin-top:8px;padding:8px 14px;font-size:calc(14px*var(--fz,1))" onclick="confirmarPresenca('${r.id}')">Confirmar presença</button>`)
      : '';
    return `<div class="card" style="padding:13px 15px;margin-bottom:9px;border-radius:14px;background:var(--card);border:1px solid var(--line)">
      <div style="font-weight:800;font-size:calc(14.5px*var(--fz,1))">📅 ${fmt(r.data_pref||'')}${r.hora_pref?' · '+esc(r.hora_pref):''}</div>
      <div style="margin-top:5px">${st}</div>${acao}
    </div>`;
  }).join('');
}
async function confirmarPresenca(id){
  if(!_SB){toast('Sem conexão');return;}
  const{error}=await _SB.from('solicitacoes').update({presenca:'confirmada'}).eq('id',id);
  if(error){toast('Não consegui confirmar. Tenta de novo.');return;}
  try{sfx('star');}catch(e){}
  toast('✓ Presença confirmada!');carregarConsultasUser();
}
async function abrirChatUser(c){
  let tel='',info='';
  try{const{data:p}=await _SB.from('profissionais_pub').select('telefone,tipo_prof').eq('id',c.prof_id).maybeSingle();if(p){tel=p.telefone||'';info=p.tipo_prof||'';}}catch(e){}
  abrirChat(c,false,c.prof_nome||'Profissional',tel,'vprofs',info,'');
}
function abrirConversasUser(){ abrirProfs(); setTimeout(()=>{try{pfTab('convs');}catch(e){}},60); }
// indicador de conversas na home (só aparece se o usuário tiver conversas)
async function atualizarChatHome(){
  const btn=document.getElementById('h-chat'),bd=document.getElementById('h-chat-badge');
  if(!btn||!_SB||typeof U==='undefined'||!U){if(btn)btn.style.display='none';return;}
  try{
    const{data}=await _SB.from('conversas').select('atualizado_em,user_lida_em,ultima_msg').eq('user_id',U.id);
    const convs=data||[];
    if(!convs.length){btn.style.display='none';return;}
    btn.style.display='';
    const n=convs.filter(c=>convNaoLida(c,false)).length;
    if(bd){ if(n){bd.textContent=n;bd.style.display='';}else{bd.style.display='none';} }
  }catch(e){ btn.style.display='none'; }
}

/* ══ PERFIL PROFISSIONAL ══ */
async function checkProStatus(){
  if(!_SB||U.id==='demo')return null;
  try{
    const q=_SB.from('profissionais').select('status').eq('id',U.id).maybeSingle();
    const{data}=await Promise.race([q,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),8000))]);
    return data?.status||null;
  }catch(e){return null;}
}
async function salvarPerfilPro(){
  const tipo=document.getElementById('pp-tipo').value.trim();
  const bio=document.getElementById('pp-bio').value.trim();
  const mod=document.getElementById('pp-mod').value.trim();
  let ok=true;
  const chk=(id,eid,cond,msg)=>{const el=document.getElementById(id),er=document.getElementById(eid);if(!cond){el.classList.add('err');er.classList.add('on');if(msg)er.textContent=msg;shk(el);ok=false;}else{el.classList.remove('err');er.classList.remove('on');}};
  chk('pp-tipo','pp-tipoe',tipo,'Selecione o tipo.');
  chk('pp-bio','pp-bioe',bio&&bio.length>=20,'Escreva pelo menos 20 caracteres.');
  chk('pp-mod','pp-mode',mod,'Selecione a modalidade.');
  if(!ok)return;
  const editando=(document.getElementById('pp-btn').textContent||'').indexOf('alteraç')>=0;
  if(editando && !confirm('Ao salvar, seu perfil volta para análise e fica temporariamente indisponível na rede até a nova aprovação. Deseja continuar?'))return;
  const btn=document.getElementById('pp-btn');btn.disabled=true;btn.innerHTML='<span class="spin"></span>';
  const payload={id:U.id,nome:U.nome,email:U.email,reg:U.reg||'',tipo_prof:tipo,bio,especialidades:document.getElementById('pp-esp').value.trim(),modalidade:mod,cidade:document.getElementById('pp-cidade').value.trim(),valor:document.getElementById('pp-valor').value.trim(),duracao:document.getElementById('pp-dur').value.trim(),disponibilidade:document.getElementById('pp-disp').value.trim(),telefone:(document.getElementById('pp-tel')?.value||'').trim(),foto:_ppFoto||null,link:(document.getElementById('pp-link')?.value||'').trim(),capa:_ppCapa||'verde',status:'pendente'};
  let error=null;
  try{
    if(!_SB)throw new Error('sem conexão com o servidor');
    let q=_SB.from('profissionais').upsert(payload);
    let res=await Promise.race([q,new Promise((_,rej)=>setTimeout(()=>rej(new Error('tempo esgotado — verifique sua conexão')),12000))]);
    // fallback: colunas foto/link/capa ainda não criadas no banco
    if(res&&res.error&&/(foto|link|capa)/.test(res.error.message||'')){
      const {foto,link,capa,...base}=payload;
      res=await _SB.from('profissionais').upsert(base);
    }
    error=res&&res.error;
  }catch(e){error=e;}
  btn.disabled=false;btn.textContent='Enviar perfil para aprovação';
  if(error){toast('⚠️ Não consegui salvar agora. Tenta de novo.',6000);return;}
  toast('✓ Perfil enviado para aprovação!');
  showV('vpro-aguarda');
}
// ── Foto de perfil do profissional (redimensiona no cliente p/ data URL leve) ──
let _ppFoto=null;
function ppFotoSel(input){
  const f=input.files&&input.files[0];if(!f)return;
  if(f.size>8*1024*1024){toast('Imagem muito grande (máx. 8 MB).');input.value='';return;}
  const rd=new FileReader();
  rd.onload=e=>{
    const img=new Image();
    img.onload=()=>{
      const max=320;let{width:w,height:h}=img;
      if(w>h){if(w>max){h=Math.round(h*max/w);w=max;}}else{if(h>max){w=Math.round(w*max/h);h=max;}}
      const cv=document.createElement('canvas');cv.width=w;cv.height=h;
      cv.getContext('2d').drawImage(img,0,0,w,h);
      _ppFoto=cv.toDataURL('image/jpeg',0.82);
      ppFotoRender();
    };
    img.onerror=()=>toast('Não consegui ler a imagem.');
    img.src=e.target.result;
  };
  rd.readAsDataURL(f);
}
function ppFotoRm(){_ppFoto=null;ppFotoRender();const i=document.getElementById('pp-foto');if(i)i.value='';}
// ── Tema da capa (seletor no form do profissional) ──
let _ppCapa='verde';
function renderCapas(){
  const box=document.getElementById('pp-capas');if(!box)return;
  box.innerHTML=Object.keys(CAPAS).map(k=>{const c=CAPAS[k];const sel=k===_ppCapa;
    return `<button aria-label="Escolher capa" type="button" onclick="setPpCapa('${k}')" title="${c.nome}" style="width:46px;height:46px;border-radius:12px;background:${c.grad};cursor:pointer;border:3px solid ${sel?'var(--v)':'transparent'};box-shadow:0 1px 5px rgba(0,0,0,.15);outline:${sel?'2px solid var(--v)':'none'};outline-offset:1px"></button>`;
  }).join('');
  const pv=document.getElementById('pp-capa-prev');if(pv)pv.style.background=(CAPAS[_ppCapa]||CAPAS.verde).grad;
}
function setPpCapa(k){_ppCapa=k;renderCapas();try{sfx('tap');}catch(e){}}
function ppFotoRender(){
  const pv=document.getElementById('pp-foto-prev'),rm=document.getElementById('pp-foto-rm');if(!pv)return;
  if(_ppFoto){pv.innerHTML=`<img src="${_ppFoto}" style="width:100%;height:100%;object-fit:cover">`;if(rm)rm.style.display='inline';}
  else{pv.innerHTML='<span data-icon="pf-camera" style="width:30px;height:30px;display:block;opacity:.6"></span>';try{aplicarIcones(pv);}catch(e){}if(rm)rm.style.display='none';}
}
// ── Link Instagram/site → {href,label} clicável ──
function proLink(v){
  v=(v||'').trim();if(!v)return null;
  if(v[0]==='@'){const h=v.slice(1).replace(/[^\w.]/g,'');return {href:'https://instagram.com/'+h,label:'@'+h};}
  if(/instagram\.com/i.test(v)){const h=(v.split('instagram.com/')[1]||'').replace(/[/?#].*$/,'').replace(/[^\w.]/g,'');return {href:'https://instagram.com/'+h,label:'@'+h};}
  let href=v;if(!/^https?:\/\//i.test(href))href='https://'+href;
  const label=v.replace(/^https?:\/\//i,'').replace(/\/$/,'');
  return {href,label};
}
async function rotearPro(){
  // Se o usuário clicou "Voltar ao app" no painel, NÃO redireciona de volta:
  // encerra a sessão de profissional e mostra a tela inicial do app.
  try{
    if(localStorage.getItem('dr_voltar_app')==='1'){
      localStorage.removeItem('dr_voltar_app');
      if(_SB)await _SB.auth.signOut().catch(()=>{});
      U=null; ls('dr_session',null); showV('va'); return;
    }
  }catch(e){}
  // A área profissional agora vive no Painel dos profissionais (/clinica/).
  // Contas de profissional são redirecionadas pra lá — o app é só pra pacientes.
  window.location.href='/clinica/';
}
function proTab(id,btn){
  document.querySelectorAll('.pro-tab').forEach(b=>b.classList.remove('on'));
  document.querySelectorAll('.pro-panel').forEach(p=>p.classList.remove('on'));
  btn.classList.add('on');
  document.getElementById('pd-'+id).classList.add('on');
  if(id==='msgs'){try{renderConversasPro();}catch(e){}}
}
async function entrarPro(){
  // fetch professional profile (com timeout p/ nunca travar o boot)
  let prof=null;
  if(_SB){try{const q=_SB.from('profissionais').select('*').eq('id',U.id).maybeSingle();const{data}=await Promise.race([q,new Promise((_,rej)=>setTimeout(()=>rej(new Error('timeout')),8000))]);prof=data;}catch(e){prof=null;}}
  // fill header
  document.getElementById('pd-nome').textContent=U.nome||'—';
  document.getElementById('pd-reg').textContent=U.reg||'';
  document.getElementById('pd-cfg-nome').textContent=U.nome||'—';
  document.getElementById('pd-cfg-email').textContent=U.email||'—';
  document.getElementById('pd-cfg-reg').textContent=U.reg||'—';
  // fill profile panel
  const pc=document.getElementById('pd-perfil-content');
  if(prof){
    const tags=prof.especialidades?prof.especialidades.split(',').map(t=>`<span class="pc-tg">${esc(t.trim())}</span>`).join(''):'';
    const modLabel=prof.modalidade?.includes('online')&&prof.modalidade?.includes('presencial')?'💻📍 Online e presencial':prof.modalidade?.includes('online')?'💻 Online':'📍 Presencial';
    const lk=proLink(prof.link);
    pc.innerHTML=`
    <div class="pro-card" id="pd-minhas-aval" style="text-align:center;padding:14px"><div style="color:var(--txm);font-size:calc(14px*var(--fz,1))">Carregando avaliações…</div></div>
    <div class="pro-card">
      <div class="pro-card-tit">Informações públicas</div>
      ${prof.foto?`<div style="text-align:center;margin-bottom:10px"><img src="${prof.foto}" style="width:88px;height:88px;border-radius:50%;object-fit:cover;border:2px solid var(--line)"></div>`:''}
      <div class="pro-field"><div class="lbl">Tipo</div><div class="val">${esc(prof.tipo_prof||'—')}</div></div>
      ${lk?`<div class="pro-field"><div class="lbl">Instagram / site</div><div class="val"><a href="${esc(lk.href)}" target="_blank" rel="noopener" style="color:var(--v);text-decoration:none">${esc(lk.label)} ↗</a></div></div>`:''}
      <div class="pro-field"><div class="lbl">Bio</div><div class="val">${esc(prof.bio||'—')}</div></div>
      <div class="pro-field"><div class="lbl">Especialidades</div><div class="val">${tags||'—'}</div></div>
      <div class="pro-field"><div class="lbl">Modalidade</div><div class="val">${modLabel}</div></div>
      ${prof.cidade?`<div class="pro-field"><div class="lbl">Cidade/região</div><div class="val">${esc(prof.cidade)}</div></div>`:''}
      
      ${prof.duracao?`<div class="pro-field"><div class="lbl">Duração</div><div class="val">${esc(prof.duracao)}</div></div>`:''}
      ${prof.disponibilidade?`<div class="pro-field"><div class="lbl">Disponibilidade</div><div class="val">${esc(prof.disponibilidade)}</div></div>`:''}
    </div>
    <button class="pro-edit-btn" onclick="abrirEdicaoPerfil()">Editar perfil</button>
    <div style="height:30px"></div>`;
  } else {
    pc.innerHTML='<div class="pro-card"><div style="color:var(--txm);font-size:calc(14px*var(--fz,1))">Perfil não encontrado.</div></div>';
  }
  showV('vpro-dash');
  // reset to first tab
  document.querySelectorAll('.pro-tab').forEach((b,i)=>{b.classList.toggle('on',i===0);});
  document.querySelectorAll('.pro-panel').forEach((p,i)=>{p.classList.toggle('on',i===0);});
  try{contarNaoLidasPro();}catch(e){}
  try{carregarMinhasAval(U.id);}catch(e){}
}
// Avaliações recebidas pelo profissional (visão do próprio profissional)
async function carregarMinhasAval(profId){
  const box=document.getElementById('pd-minhas-aval');if(!box)return;
  let avs=[];
  if(_SB){try{const{data}=await _SB.from('avaliacoes_prof').select('*').eq('prof_id',profId).order('criado_em',{ascending:false});avs=data||[];}catch(e){}}
  if(!avs.length){box.innerHTML='<div class="pro-card-tit" style="margin-bottom:4px">Avaliações</div><div style="color:var(--txm);font-size:calc(14px*var(--fz,1))">Você ainda não recebeu avaliações. Elas aparecem aqui quando um paciente avalia seu atendimento.</div>';return;}
  const media=avs.reduce((s,a)=>s+a.nota,0)/avs.length;
  box.style.textAlign='left';
  box.innerHTML=`<div class="pro-card-tit" style="margin-bottom:8px">Avaliações recebidas</div>
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:10px">
      <div style="font-family:Gabarito,sans-serif;font-size:calc(28px*var(--fz,1));font-weight:800;line-height:1">${media.toFixed(1)}</div>
      <div><div>${estrelas(media,16)}</div><div style="font-size:calc(14px*var(--fz,1));color:var(--txm)">${avs.length} avaliaç${avs.length===1?'ão':'ões'}</div></div>
    </div>
    ${avs.slice(0,5).map(a=>`<div style="border-top:1px solid var(--line);padding:8px 0"><div style="display:flex;gap:7px;align-items:center"><b style="font-size:calc(14px*var(--fz,1))">${esc(a.user_nome||'Paciente')}</b><span>${estrelas(a.nota,11)}</span></div>${a.comentario?`<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);margin-top:2px">${esc(a.comentario)}</div>`:''}</div>`).join('')}`;
}
function abrirClinica(){try{vib(12);}catch(e){}window.location.href='/clinica/';}
function abrirEdicaoPerfil(){
  // Pre-fill form with existing data and show form
  if(_SB) _SB.from('profissionais').select('*').eq('id',U.id).maybeSingle().then(({data:prof})=>{
    if(!prof)return;
    document.getElementById('pp-tipo').value=prof.tipo_prof||'';
    document.getElementById('pp-bio').value=prof.bio||'';
    document.getElementById('pp-esp').value=prof.especialidades||'';
    document.getElementById('pp-mod').value=prof.modalidade||'';
    document.getElementById('pp-cidade').value=prof.cidade||'';
    document.getElementById('pp-valor').value=prof.valor||'';
    document.getElementById('pp-dur').value=prof.duracao||'';
    document.getElementById('pp-disp').value=prof.disponibilidade||'';
    {const tel=document.getElementById('pp-tel');if(tel)tel.value=prof.telefone||'';}
    {const lk=document.getElementById('pp-link');if(lk)lk.value=prof.link||'';}
    _ppFoto=prof.foto||null;ppFotoRender();
    _ppCapa=(prof.capa&&CAPAS[prof.capa])?prof.capa:'verde';renderCapas();
    document.getElementById('pp-btn').textContent='Salvar alterações';
    {const av=document.getElementById('pp-aviso');if(av)av.innerHTML='⚠️ <strong>Atenção:</strong> ao salvar qualquer alteração, seu perfil volta para <strong>análise</strong> e fica <strong>temporariamente indisponível</strong> na rede até a nova aprovação da equipe (até 48h úteis).';}
    showV('vproperfil');
  });
}

/* ═══════════ SONS DA NATUREZA (Web Audio, offline, em loop) ═══════════ */
let _ac=null,_somNodes=null,_somAtual=null,_somTempo=10,_somTimerId=null,_somFim=0,_somTickId=null,_somAudio=null;
// ── SINAIS SONOROS (feedback de interação) ──
function sfxOn(){return ls('dr_sfx')!=='0';}
function setSfxCfg(on){ls('dr_sfx',on?'1':'0');if(on){try{sfx('star');}catch(e){}}toast(on?'🔔 Sons de interação ativados':'🔕 Sons desativados');}
function _sfxCtx(){try{if(!_ac)_ac=new(window.AudioContext||window.webkitAudioContext)();if(_ac.state==='suspended')_ac.resume().catch(()=>{});return _ac;}catch(e){return null;}}
// toca uma sequência de notas [freq,inicio(s),dur(s),ganho]
function _sfxSeq(notes,type){const ac=_sfxCtx();if(!ac)return;const t0=ac.currentTime;notes.forEach(function(n){const o=ac.createOscillator(),g=ac.createGain();o.type=type||'sine';o.frequency.value=n[0];const st=t0+n[1],du=n[2],gain=(n[3]||0.14);o.connect(g);g.connect(ac.destination);g.gain.setValueAtTime(0.0001,st);g.gain.exponentialRampToValueAtTime(gain,st+0.012);g.gain.exponentialRampToValueAtTime(0.0001,st+du);o.start(st);o.stop(st+du+0.02);});}
function sfx(kind){
  if(!sfxOn())return;
  try{
    switch(kind){
      case 'tap': _sfxSeq([[660,0,0.06,0.05]],'sine');break;
      case 'star': _sfxSeq([[880,0,0.10,0.10],[1320,0.06,0.12,0.09]],'triangle');break;
      case 'day': _sfxSeq([[659,0,0.12,0.11],[784,0.10,0.12,0.11],[1047,0.20,0.22,0.12]],'triangle');break;
      case 'unlock': _sfxSeq([[523,0,0.10,0.09],[698,0.09,0.14,0.09]],'sine');break;
      case 'start': _sfxSeq([[392,0,0.10,0.09],[523,0.09,0.10,0.09],[659,0.18,0.16,0.10]],'triangle');break;
      case 'complete': _sfxSeq([[523,0,0.14,0.12],[659,0.12,0.14,0.12],[784,0.24,0.14,0.12],[1047,0.36,0.30,0.13],[1319,0.52,0.34,0.11]],'triangle');break;
      case 'xp': _sfxSeq([[784,0,0.08,0.08],[1047,0.07,0.12,0.09]],'sine');break;
      case 'send': _sfxSeq([[880,0,0.05,0.05],[1175,0.04,0.07,0.05]],'sine');break;
      case 'msg': _sfxSeq([[1047,0,0.08,0.08],[784,0.09,0.12,0.08]],'triangle');break;
      case 'nav': _sfxSeq([[587,0,0.05,0.045]],'sine');break;
      default: _sfxSeq([[660,0,0.06,0.05]],'sine');
    }
  }catch(e){}
}
// tap sonoro leve e global em itens de navegação/seleção (conquistas têm som próprio)
document.addEventListener('click',function(ev){try{if(!sfxOn())return;const el=ev.target&&ev.target.closest&&ev.target.closest('.ni,.fab,.chip,.tb-track,.tbm-h,.tbfaq-h,.plncard,.btn,.qac,.qac-wide,.crc,.cfgi,.pcard,.slot-chip,.acx-b,.pd-acts button,.hero-prem,.hchat,.icon-btn,.pc-btn,.conv-item,.adm-tab,.pf-tab,.pro-tab');if(!el)return;const nav=ev.target.closest('.ni,.pf-tab,.pro-tab,.adm-tab');sfx(nav?'nav':'tap');}catch(e){}},true);
const SOM_INFO={rain:{e:'🌧️',n:'Chuva'},ocean:{e:'🌊',n:'Oceano'},night:{e:'🦗',n:'Noite'},stream:{e:'🏞️',n:'Riacho'},wind:{e:'🍃',n:'Vento'},forest:{e:'🌲',n:'Floresta'},branco:{e:'⚪',n:'Ruído branco'},marrom:{e:'🟤',n:'Ruído marrom'},f432:{e:'🎵',n:'432 Hz'},f528:{e:'🎶',n:'528 Hz'},binaural:{e:'🧘',n:'Binaural θ'},f528r:{e:'💚',n:'Bem-estar · 528 Hz'},aguas:{e:'💧',n:'Águas serenas'},luz:{e:'✨',n:'Luz que cura'},yoga:{e:'🧘',n:'Yoga & meditação'},cura:{e:'🔮',n:'Frequências de cura'},deriva:{e:'🌊',n:'À deriva'},serenidade:{e:'🕊️',n:'Serenidade'},ceuazul:{e:'🌌',n:'Céu azul'},sono:{e:'🌙',n:'Sono profundo'}};
// Sons reais hospedados no Supabase Storage (bucket público "sons"). Se o arquivo não existir, cai no som sintetizado.
const _SOM_BUCKET='https://gnpwaywyexcevtzbwiyq.supabase.co/storage/v1/object/public/sons/';
const SOM_SRC={rain:'chuva.mp3',ocean:'oceano.mp3',night:'noite.mp3',stream:'riacho.mp3',wind:'vento.mp3',forest:'floresta.mp3',f528r:'freq-528.mp3',aguas:'amb-aguas.mp3',luz:'amb-luz.mp3',yoga:'amb-yoga.mp3',cura:'freq-cura.mp3',deriva:'bin-deriva.mp3',serenidade:'bin-serenidade.mp3',ceuazul:'bin-ceu-azul.mp3',sono:'bin-sono.mp3'};

function _noiseBuffer(tipo){
  const len=_ac.sampleRate*4,buf=_ac.createBuffer(1,len,_ac.sampleRate),d=buf.getChannelData(0);
  if(tipo==='white'){
    for(let i=0;i<len;i++)d[i]=Math.random()*2-1;
  } else if(tipo==='pink'){
    let b0=0,b1=0,b2=0,b3=0,b4=0,b5=0,b6=0;
    for(let i=0;i<len;i++){
      const w=Math.random()*2-1;
      b0=0.99886*b0+w*0.0555179;b1=0.99332*b1+w*0.0750759;b2=0.96900*b2+w*0.1538520;
      b3=0.86650*b3+w*0.3104856;b4=0.55000*b4+w*0.5329522;b5=-0.7616*b5-w*0.0168980;
      d[i]=(b0+b1+b2+b3+b4+b5+b6+w*0.5362)*0.11;b6=w*0.115926;
    }
  } else {
    let last=0;
    for(let i=0;i<len;i++){const w=Math.random()*2-1;d[i]=(last+0.02*w)/1.02;last=d[i];d[i]*=3.5;}
  }
  return buf;
}
function _src(tipo){const s=_ac.createBufferSource();s.buffer=_noiseBuffer(tipo||'brown');s.loop=true;return s;}
function _lfoTo(target,freq,depth,base){
  const lfo=_ac.createOscillator();lfo.type='sine';lfo.frequency.value=freq;
  const g=_ac.createGain();g.gain.value=depth;
  lfo.connect(g).connect(target);
  if(base!==undefined)target.value=base;
  return[lfo,g];
}

function _buildSom(tipo){
  // retorna {nodes:[...], stop()} — cada som montado com filtros/LFOs
  const out=_ac.createGain();out.gain.value=0;out.connect(_ac.destination);
  const nodes=[out];const started=[];
  const reg=n=>{nodes.push(n);return n};
  function startAll(){started.forEach(s=>{try{s.start()}catch(e){}});}
  if(tipo==='rain'){
    // chuva: camada de fundo (chuvisco contínuo) + médios + gotas aleatórias + leve movimento
    const s1=reg(_src('pink'));const lp1=reg(_ac.createBiquadFilter());lp1.type='lowpass';lp1.frequency.value=3200;
    const hp1=reg(_ac.createBiquadFilter());hp1.type='highpass';hp1.frequency.value=500;
    const g1=reg(_ac.createGain());g1.gain.value=.42;
    s1.connect(hp1).connect(lp1).connect(g1).connect(out);started.push(s1);
    // chiado mais agudo (textura de chuva fina)
    const s2=reg(_src('white'));const hp2=reg(_ac.createBiquadFilter());hp2.type='highpass';hp2.frequency.value=3500;
    const g2=reg(_ac.createGain());g2.gain.value=.05;
    s2.connect(hp2).connect(g2).connect(out);started.push(s2);
    // movimento lento de intensidade (vai e vem da chuva)
    const[l,lg]=_lfoTo(g1.gain,0.05,.12,.42);reg(l);reg(lg);started.push(l);
    // pingos ocasionais
    let dropT=null;
    (function drop(){if(!_ac)return;
      const o=_ac.createOscillator();o.type='sine';const og=_ac.createGain();og.gain.value=0;
      const f=900+Math.random()*1500;o.frequency.setValueAtTime(f,_ac.currentTime);
      o.frequency.exponentialRampToValueAtTime(f*0.5,_ac.currentTime+.06);
      og.gain.linearRampToValueAtTime(.03+Math.random()*.04,_ac.currentTime+.005);
      og.gain.exponentialRampToValueAtTime(.0001,_ac.currentTime+.09);
      o.connect(og).connect(out);o.start();o.stop(_ac.currentTime+.1);
      dropT=setTimeout(drop,120+Math.random()*420);
    })();
    nodes._extra=()=>{if(dropT)clearTimeout(dropT)};
  } else if(tipo==='ocean'){
    // ondas: ruído grave com swell lento (sobe e quebra) + espuma aguda na crista
    const s=reg(_src('brown'));const lp=reg(_ac.createBiquadFilter());lp.type='lowpass';lp.frequency.value=550;
    const g=reg(_ac.createGain());g.gain.value=.04;
    s.connect(lp).connect(g).connect(out);started.push(s);
    // swell — modula volume e abertura do filtro juntos (sensação de onda quebrando)
    const swell=reg(_ac.createOscillator());swell.type='sine';swell.frequency.value=.09;
    const sg=reg(_ac.createGain());sg.gain.value=.5;swell.connect(sg).connect(g.gain);started.push(swell);
    const fg=reg(_ac.createGain());fg.gain.value=420;swell.connect(fg).connect(lp.frequency);
    // espuma (chiado agudo que aparece na crista)
    const s2=reg(_src('white'));const hp=reg(_ac.createBiquadFilter());hp.type='highpass';hp.frequency.value=2200;
    const g2=reg(_ac.createGain());g2.gain.value=.0;
    s2.connect(hp).connect(g2).connect(out);started.push(s2);
    const fo=reg(_ac.createGain());fo.gain.value=.018;
    const sh=reg(_ac.createWaveShaper());// retifica o swell pra espuma só na crista
    swell.connect(fo).connect(g2.gain);
  } else if(tipo==='wind'){
    // vento: ruído filtrado com banda que varia (rajadas) + assobio leve
    const s=reg(_src('brown'));const bp=reg(_ac.createBiquadFilter());bp.type='bandpass';bp.frequency.value=500;bp.Q.value=.6;
    const g=reg(_ac.createGain());g.gain.value=.16;
    s.connect(bp).connect(g).connect(out);started.push(s);
    const[l1,lg1]=_lfoTo(bp.frequency,0.07,340,500);reg(l1);reg(lg1);started.push(l1);
    const[l2,lg2]=_lfoTo(g.gain,0.11,.09,.16);reg(l2);reg(lg2);started.push(l2);
    // segunda camada mais aguda (vento entre folhas)
    const s2=reg(_src('pink'));const bp2=reg(_ac.createBiquadFilter());bp2.type='bandpass';bp2.frequency.value=2400;bp2.Q.value=.8;
    const g2=reg(_ac.createGain());g2.gain.value=.04;
    s2.connect(bp2).connect(g2).connect(out);started.push(s2);
    const[l3,lg3]=_lfoTo(g2.gain,0.13,.03,.04);reg(l3);reg(lg3);started.push(l3);
  } else if(tipo==='stream'){
    // riacho: borbulhar (banda média modulada rápido) + água corrente aguda + glugs
    const s=reg(_src('white'));const hp=reg(_ac.createBiquadFilter());hp.type='highpass';hp.frequency.value=700;
    const lp=reg(_ac.createBiquadFilter());lp.type='lowpass';lp.frequency.value=4800;
    const g=reg(_ac.createGain());g.gain.value=.22;
    s.connect(hp).connect(lp).connect(g).connect(out);started.push(s);
    const[l,lg]=_lfoTo(lp.frequency,3.2,900,3600);reg(l);reg(lg);started.push(l);
    // borbulhas ocasionais (glug)
    let bT=null;
    (function bub(){if(!_ac)return;
      const o=_ac.createOscillator();o.type='sine';const og=_ac.createGain();og.gain.value=0;
      const f=400+Math.random()*700;o.frequency.setValueAtTime(f,_ac.currentTime);
      o.frequency.exponentialRampToValueAtTime(f*1.8,_ac.currentTime+.05);
      og.gain.linearRampToValueAtTime(.04,_ac.currentTime+.01);
      og.gain.exponentialRampToValueAtTime(.0001,_ac.currentTime+.08);
      o.connect(og).connect(out);o.start();o.stop(_ac.currentTime+.09);
      bT=setTimeout(bub,90+Math.random()*260);
    })();
    nodes._extra=()=>{if(bT)clearTimeout(bT)};
  } else if(tipo==='night'){
    // noite: fundo grave + grilos pulsantes em camadas + sapo ocasional
    const s=reg(_src('brown'));const lp=reg(_ac.createBiquadFilter());lp.type='lowpass';lp.frequency.value=400;
    const g=reg(_ac.createGain());g.gain.value=.1;s.connect(lp).connect(g).connect(out);started.push(s);
    // grilos: dois osciladores agudos com pulsação rítmica
    [4400,5200].forEach((freq,idx)=>{
      const cri=reg(_ac.createOscillator());cri.type='triangle';cri.frequency.value=freq;
      const cg=reg(_ac.createGain());cg.gain.value=0;
      const pulse=reg(_ac.createOscillator());pulse.type='square';pulse.frequency.value=14+idx*4;
      const pg=reg(_ac.createGain());pg.gain.value=.004;
      // banda estreita pra dar timbre de grilo
      const bp=reg(_ac.createBiquadFilter());bp.type='bandpass';bp.frequency.value=freq;bp.Q.value=8;
      pulse.connect(pg).connect(cg.gain);cri.connect(cg).connect(bp).connect(out);
      started.push(cri);started.push(pulse);
    });
    // modulação lenta de presença dos grilos (vão e voltam)
  } else if(tipo==='forest'){
    // floresta: brisa suave + pássaros variados aleatórios
    const s=reg(_src('pink'));const bp=reg(_ac.createBiquadFilter());bp.type='bandpass';bp.frequency.value=900;bp.Q.value=.5;
    const g=reg(_ac.createGain());g.gain.value=.06;s.connect(bp).connect(g).connect(out);started.push(s);
    const[l,lg]=_lfoTo(g.gain,0.09,.03,.06);reg(l);reg(lg);started.push(l);
    let chirpT=null;
    function chirp(){
      if(!_ac)return;
      const n=1+(Math.random()*3|0); // sequência de 1-3 notas
      for(let i=0;i<n;i++){
        const t0=_ac.currentTime+i*.13;
        const o=_ac.createOscillator();o.type='sine';const og=_ac.createGain();og.gain.value=0;
        const f=1700+Math.random()*1800;o.frequency.setValueAtTime(f,t0);
        o.frequency.linearRampToValueAtTime(f+(Math.random()*500-150),t0+.1);
        og.gain.linearRampToValueAtTime(.09,t0+.03);
        og.gain.exponentialRampToValueAtTime(.0001,t0+.14);
        o.connect(og).connect(out);o.start(t0);o.stop(t0+.16);
      }
      chirpT=setTimeout(chirp,900+Math.random()*3200);
    }
    chirpT=setTimeout(chirp,600);
    nodes._extra=()=>{if(chirpT)clearTimeout(chirpT)};
  } else if(tipo==='branco'){
    const s=reg(_ac.createBufferSource());const len=_ac.sampleRate*2;const buf=_ac.createBuffer(1,len,_ac.sampleRate);const d=buf.getChannelData(0);
    for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*.5;
    s.buffer=buf;s.loop=true;const g=reg(_ac.createGain());g.gain.value=.13;s.connect(g).connect(out);started.push(s);
  } else if(tipo==='marrom'){
    const s=reg(_src('brown'));const lp=reg(_ac.createBiquadFilter());lp.type='lowpass';lp.frequency.value=1100;
    const g=reg(_ac.createGain());g.gain.value=.15;s.connect(lp).connect(g).connect(out);started.push(s);
  } else if(tipo==='f432'||tipo==='f528'){
    const hz=tipo==='f432'?432:528;
    const o=reg(_ac.createOscillator());o.type='sine';o.frequency.value=hz;
    const o2=reg(_ac.createOscillator());o2.type='sine';o2.frequency.value=hz*2;
    const g=reg(_ac.createGain());g.gain.value=.17;const g2=reg(_ac.createGain());g2.gain.value=.04;
    o.connect(g).connect(out);o2.connect(g2).connect(out);started.push(o);started.push(o2);
    const[l,lg]=_lfoTo(g.gain,0.06,.04,.17);reg(l);reg(lg);started.push(l);
  } else if(tipo==='binaural'){
    const base=200,beat=6;const merger=reg(_ac.createChannelMerger(2));
    const oL=reg(_ac.createOscillator());oL.type='sine';oL.frequency.value=base;
    const oR=reg(_ac.createOscillator());oR.type='sine';oR.frequency.value=base+beat;
    const gL=reg(_ac.createGain());gL.gain.value=.18;const gR=reg(_ac.createGain());gR.gain.value=.18;
    oL.connect(gL).connect(merger,0,0);oR.connect(gR).connect(merger,0,1);
    merger.connect(out);started.push(oL);started.push(oR);
  }
  startAll();
  // fade-in suave
  out.gain.linearRampToValueAtTime(.9,_ac.currentTime+1.2);
  return {nodes,stop(){try{out.gain.linearRampToValueAtTime(0,_ac.currentTime+.4)}catch(e){}
    setTimeout(()=>{nodes.forEach(n=>{try{n.stop&&n.stop()}catch(e){}try{n.disconnect&&n.disconnect()}catch(e){}});if(nodes._extra)nodes._extra();},450);}};
}

function _destravaAudio(){
  // iOS/Android exigem que um buffer toque dentro do gesto de toque para liberar o áudio
  try{
    const b=_ac.createBuffer(1,1,22050);
    const s=_ac.createBufferSource();s.buffer=b;s.connect(_ac.destination);
    s.start(0);
  }catch(e){}
}
function toggleSom(tipo,el){
  if(!_ac){try{_ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){toast('Áudio não suportado neste navegador');return;}}
  if(_ac.state==='suspended'||_ac.state!=='running'){_ac.resume().catch(()=>{});}
  _destravaAudio();
  if(_somAtual===tipo){pararSom();return;}
  if(_somNodes){_somNodes.stop();_somNodes=null;}
  if(_somAudio){try{_somAudio.pause()}catch(e){}_somAudio=null;}
  document.querySelectorAll('.snd').forEach(s=>s.classList.remove('on'));
  el.classList.add('on');
  try{xpPausa();}catch(e){}
  _somAtual=tipo;
  _playSom(tipo);
  const info=SOM_INFO[tipo];
  document.getElementById('sb-ic').textContent=info.e;
  document.getElementById('sb-t').textContent=info.n;
  document.getElementById('sndbar').classList.add('on');
  vib(8);
  _iniciarTimerSom();
  // iOS: tocar áudio pode reexibir a barra do Safari e encolher a viewport.
  // Recalcula a altura real algumas vezes enquanto a barra anima, evitando a faixa branca embaixo.
  try{if(window.__setH){window.__setH();[250,600,1200].forEach(t=>setTimeout(window.__setH,t));}}catch(e){}
}
// tenta tocar o som real (Supabase Storage); se faltar/der erro, usa o sintetizado.
// IMPORTANTE (iOS): o play() precisa começar DENTRO do toque, por isso tocamos já aqui
// e NÃO esperamos 'canplaythrough' (que roda depois e faz o iPhone bloquear o áudio).
function _playSom(tipo){
  const file=SOM_SRC[tipo];
  if(file){
    const a=new Audio(_SOM_BUCKET+file);
    a.loop=true;a.preload='auto';a.volume=0;
    _somAudio=a;
    try{ const p=a.play(); if(p&&p.catch) p.catch(()=>{ if(_somAtual===tipo&&_somAudio===a&&!_somNodes)_fallbackSynth(tipo); }); }catch(e){ if(_somAtual===tipo&&!_somNodes)_fallbackSynth(tipo); }
    a.addEventListener('playing',function(){ if(_somAudio!==a)return; let v=0;const iv=setInterval(()=>{if(_somAudio!==a){clearInterval(iv);return;}v=Math.min(.9,v+.05);a.volume=v;if(v>=.9)clearInterval(iv);},60); },{once:true});
    a.addEventListener('error',()=>{if(_somAtual===tipo&&_somAudio===a&&!_somNodes)_fallbackSynth(tipo);},{once:true});
    setTimeout(()=>{if(_somAtual===tipo&&_somAudio===a&&a.paused&&!_somNodes)_fallbackSynth(tipo);},4000);
  } else {
    _fallbackSynth(tipo);
  }
}
// Plano B sintetizado para os sons que não têm versão própria no _buildSom,
// pra nenhum som ficar mudo se o arquivo não tocar.
const _SOM_FALLBACK={f528r:'f528',cura:'f432',aguas:'ocean',luz:'f528',yoga:'binaural',deriva:'binaural',serenidade:'binaural',ceuazul:'binaural',sono:'binaural'};
function _fallbackSynth(tipo){
  if(_somAudio){try{_somAudio.pause()}catch(e){}_somAudio=null;}
  if(_somAtual!==tipo)return;
  if(!_ac){try{_ac=new(window.AudioContext||window.webkitAudioContext)()}catch(e){return;}}
  if(_somNodes)_somNodes.stop();
  _somNodes=_buildSom(_SOM_FALLBACK[tipo]||tipo);
}
function pararSom(){
  if(_somNodes){_somNodes.stop();_somNodes=null;}
  if(_somAudio){try{_somAudio.pause();_somAudio.src='';}catch(e){}_somAudio=null;}
  _somAtual=null;
  document.querySelectorAll('.snd').forEach(s=>s.classList.remove('on'));
  document.getElementById('sndbar').classList.remove('on');
  if(_somTimerId){clearTimeout(_somTimerId);_somTimerId=null;}
  if(_somTickId){clearInterval(_somTickId);_somTickId=null;}
}
function setSomTempo(min,el){
  _somTempo=min;
  document.querySelectorAll('#snd-times .snd-time').forEach(t=>t.classList.remove('on'));
  el.classList.add('on');
  if(_somAtual)_iniciarTimerSom();
}
function _iniciarTimerSom(){
  if(_somTimerId){clearTimeout(_somTimerId);_somTimerId=null;}
  if(_somTickId){clearInterval(_somTickId);_somTickId=null;}
  const tEl=document.getElementById('sb-timer');
  if(!_somTempo){tEl.textContent='∞';return;}
  _somFim=Date.now()+_somTempo*60000;
  const tick=()=>{
    const ms=_somFim-Date.now();
    if(ms<=0){tEl.textContent='0:00';pararSom();toast('Sessão de som concluída 🌙');return;}
    const s=Math.ceil(ms/1000),m=Math.floor(s/60),ss=s%60;
    tEl.textContent=m+':'+String(ss).padStart(2,'0');
  };
  tick();
  _somTickId=setInterval(tick,1000);
  _somTimerId=setTimeout(()=>{},_somTempo*60000);
}

/* estrelas decorativas do fundo */
function popularEstrelas(){
  const c=document.getElementById('zen-stars');if(!c||c.dataset.done)return;
  let h='';
  for(let i=0;i<40;i++){
    const sz=1+Math.random()*2,top=Math.random()*55,left=Math.random()*100,dl=Math.random()*3;
    h+=`<div class="zen-star" style="width:${sz}px;height:${sz}px;top:${top}%;left:${left}%;animation-delay:${dl}s"></div>`;
  }
  c.innerHTML=h;c.dataset.done='1';
}

/* ═══════════ JOGOS ═══════════ */
let _game=null,_gameType=null,_gRAF=null;
const gBest=t=>ls('dr_gbest_'+t+'_'+uid())||0;
const gSetBest=(t,v)=>ls('dr_gbest_'+t+'_'+uid(),v);

/* ══ TUTORIAL (primeiro acesso) ══ */
const TIC={
  check:'<svg class="tico" viewBox="0 0 24 24"><path d="M5 13l4 4L19 7" fill="none" stroke="#fff" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>',
  crownW:'<svg class="tico" viewBox="0 0 24 24"><path d="M3 8.6l4.3 3.1L12 5l4.7 6.7L21 8.6 19.4 18H4.6Z" fill="#fff"></path></svg>',
  crown:'<svg class="tico" viewBox="0 0 24 24"><path d="M3 8.6l4.3 3.1L12 5l4.7 6.7L21 8.6 19.4 18H4.6Z" fill="#FFC93C"></path><rect x="4.6" y="17.4" width="14.8" height="2.6" rx="1" fill="#F2B705"></rect></svg>',
  heart:'<svg class="tico" viewBox="0 0 24 24"><path d="M12 20.2S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 6.7 4.4 4.4 0 0 1 20.5 8.9C20.5 14.6 12 20.2 12 20.2Z" fill="#5FCF74"></path></svg>',
  heartW:'<svg class="tico" viewBox="0 0 24 24"><path d="M12 20.2S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 6.7 4.4 4.4 0 0 1 20.5 8.9C20.5 14.6 12 20.2 12 20.2Z" fill="#fff"></path></svg>',
  chart:'<svg class="tico" viewBox="0 0 24 24"><rect x="3.4" y="3.4" width="17.2" height="17.2" rx="4.6" fill="#12B5A3"></rect><rect x="6.6" y="12.6" width="2.8" height="4.8" rx="1.4" fill="#fff"></rect><rect x="10.6" y="9.4" width="2.8" height="8" rx="1.4" fill="#fff"></rect><rect x="14.6" y="6.6" width="2.8" height="10.8" rx="1.4" fill="#fff"></rect></svg>',
  wallet:'<svg class="tico" viewBox="0 0 24 24"><rect x="3.4" y="6.2" width="17.2" height="12.4" rx="2.8" fill="#fff"></rect><rect x="13.8" y="10.6" width="6.8" height="4.2" rx="1.3" fill="#0C9C8C"></rect><circle cx="16.6" cy="12.7" r="1.1" fill="#fff"></circle></svg>',
  pencil:'<svg class="tico" viewBox="0 0 24 24"><path d="M4 20l1-4L15 6a1.8 1.8 0 0 1 2.5 0l.5.5a1.8 1.8 0 0 1 0 2.5L8 19Z" fill="#2E7D32"></path></svg>',
};
const TUTORIAL=[
  {id:'welcome',bg:'radial-gradient(120% 80% at 50% 0%,#2a1e52,#0d1017)',c1:'#6B43D6',c2:'#2E9244',mascot:true,t:'Bem-vindo(a)! '+TIC.heart,x:'Que bom te ver aqui. Em 30 segundos eu te mostro as ferramentas — e o que é <b>grátis pra sempre</b>.',badges:[]},
  {id:'registrar',bg:'radial-gradient(120% 80% at 50% 0%,#123a1e,#0d1017)',c1:'#2E9244',c2:'#5CE3CF',t:'Registre em segundos',x:'Toque no <b>+</b> pra registrar um uso, uma resistência ou uma compra. Cada registro revela seus padrões.',badges:[{t:'Registro de uso e resistência',f:true},{t:'Registro de compras',f:false}]},
  {id:'pausa',bg:'radial-gradient(120% 80% at 50% 0%,#241a4d,#0d1017)',c1:'#6B43D6',c2:'#0C9C8C',t:'Atravesse a fissura',x:'Na <b>Pausa pra mente</b>: respiração, grounding e sons pra acalmar. E o <b>Modo SOS</b> pra crise.',badges:[{t:'Respiração, grounding, SOS e sons',f:true},{t:'Sons/frequências e jogos extras',f:false}]},
  {id:'padroes',bg:'radial-gradient(120% 80% at 50% 0%,#0e3b39,#0d1017)',c1:'#0C9C8C',c2:'#6B45C4',t:'Entenda seus padrões',x:'Em <b>Registros</b> e <b>Progresso</b>: calendário, humor, atividade e insights do seu padrão.',badges:[{t:'Histórico, humor e metas',f:true},{t:'Insights avançados e relatórios em PDF',f:false}]},
  {id:'cuidar',bg:'radial-gradient(120% 80% at 50% 0%,#4a2415,#0d1017)',c1:'#EA580C',c2:'#E0509E',t:'Cuide da mente e do bolso',x:'Em <b>Reflexões</b>: diário e carta pro seu eu do futuro. E o controle de <b>Finanças</b>.',badges:[{t:'Diário e reflexões',f:true},{t:'Cartas pra mim e finanças',f:false}]},
  {id:'trilha',bg:'radial-gradient(120% 80% at 50% 0%,#0e2f4a,#0d1017)',c1:'#3E7BF0',c2:'#5CE3CF',mascot:true,t:'O app cresce com você',x:'Pra não te sobrecarregar, ele começa <b>enxuto</b> e vai <b>liberando ferramentas aos poucos</b>, sozinho. Cada novidade abre por <b>uso</b> (quantos registros você fez) <b>ou</b> por <b>tempo</b> (dias no app) — o que acontecer primeiro. Quando algo abre, aparece uma tela de <b>✨ Função desbloqueada</b> com um mini-tutorial. Sem pressa: tudo no seu ritmo. 🌱',badges:[{t:'Todas as ferramentas do dia a dia',f:true},{t:'Recursos extras marcados com a coroa',f:false}]},
  {id:'final',bg:'radial-gradient(120% 80% at 50% 0%,#12401f,#0d1017)',c1:'#2E9244',c2:'#5CE3CF',mascot:true,t:'O essencial é sempre grátis',x:'Registro, SOS, respiração e informação <b>nunca custam nada</b>. A coroa '+TIC.crown+' Premium libera só os extras. E você pode ligar <b>"Mostrar tudo"</b> em Configurações se quiser ver todas as ferramentas de uma vez. Comece no seu ritmo!',badges:[]},
];
let _tutI=0;
function tutStars(){const c=document.getElementById('tut-stars');if(!c||c.childElementCount)return;let h='';for(let i=0;i<28;i++){const sz=(Math.random()*2+1).toFixed(1);h+=`<span class="tut-star" style="width:${sz}px;height:${sz}px;left:${(Math.random()*100).toFixed(1)}%;top:${(Math.random()*100).toFixed(1)}%;animation-delay:${(Math.random()*2.6).toFixed(1)}s"></span>`;}c.innerHTML=h;}
function tutSwipe(){const el=document.getElementById('tut-slide');if(!el||el._sw)return;el._sw=1;let x0=null;
  el.addEventListener('touchstart',e=>{x0=e.touches[0].clientX;},{passive:true});
  el.addEventListener('touchend',e=>{if(x0==null)return;const dx=e.changedTouches[0].clientX-x0;x0=null;if(Math.abs(dx)>50)tutIr(dx<0?1:-1);});}
function tutMock(id){
  const scr={
    registrar:`<div class="tm-screen tm-green"><div class="tm-notch"></div><div class="tm-ring"><b>2</b></div><div class="tm-lb">dias seguidos</div><div class="tm-fab">+</div></div>`,
    pausa:`<div class="tm-screen tm-dark"><div class="tm-notch"></div><div class="tm-breathe"></div><div class="tm-cap">inspira · segura · solta</div></div>`,
    padroes:`<div class="tm-screen tm-white"><div class="tm-notch" style="background:rgba(0,0,0,.15)"></div><div class="tm-bars"><i></i><i></i><i></i><i></i></div><div class="tm-lb2">${TIC.chart} Insights</div></div>`,
    cuidar:`<div class="tm-screen tm-cream"><div class="tm-notch" style="background:rgba(0,0,0,.12)"></div><div class="tm-note"><div class="tnrow">${TIC.pencil} Hoje eu senti…</div><div class="tm-line"></div><div class="tm-line s"></div></div><div class="tm-fin"><span>${TIC.wallet} Finanças</span><span>R$ 320 <small>economia</small></span></div></div>`,
  };
  return `<div class="tmock">${scr[id]||''}</div>`;
}
function abrirTutorial(){_tutI=0;showV('vtutorial');tutStars();tutSwipe();tutRender();}
function fecharTutorial(){try{ls('dr_tut_'+uid(),1);}catch(e){}showV('vapp');try{pedirPushPrimeiroAcesso();}catch(e){}}
function tutIr(d){_tutI+=d;if(_tutI<0)_tutI=0;if(_tutI>=TUTORIAL.length){fecharTutorial();return;}tutRender();}
function tutRender(){
  const s=TUTORIAL[_tutI],el=document.getElementById('tut-slide');if(!el)return;
  try{document.getElementById('tut-bg').style.background=`radial-gradient(62% 46% at 14% 6%, ${s.c1}66, transparent 72%),radial-gradient(62% 46% at 86% 94%, ${s.c2}55, transparent 72%),${s.bg}`;}catch(e){}
  const visual=s.mascot
    ?`<div class="tut-visual"><div class="tut-mascot"><span class="tut-halo"></span><span class="tut-halo d"></span><img id="tut-masc" alt=""></div></div>`
    :`<div class="tut-visual">${tutMock(s.id)}</div>`;
  const badges=(s.badges||[]).filter(bd=>bd.f).map(bd=>`<div class="tut-badge free"><span class="tb-i">${TIC.check}</span><span>${bd.t}</span></div>`).join('');
  el.innerHTML=`${visual}<div class="tut-t">${s.t}</div><div class="tut-x">${s.x}</div>${badges?`<div class="tut-badges">${badges}</div>`:''}`;
  if(s.mascot){const m=document.getElementById('tut-masc');if(m&&typeof brotoDataURI==='function'){try{m.src=brotoDataURI();}catch(e){}}}
  document.getElementById('tut-prog').innerHTML=TUTORIAL.map((_,i)=>`<span class="tut-seg ${i<=_tutI?'on':''}"><i></i></span>`).join('');
  document.getElementById('tut-back').style.display=_tutI>0?'':'none';
  document.getElementById('tut-next').innerHTML=(_tutI===TUTORIAL.length-1)?('Começar '+TIC.heartW):'Próximo →';
  document.getElementById('tut-skip').style.display=(_tutI===TUTORIAL.length-1)?'none':'';
}

/* ══ RELATÓRIOS AVANÇADOS (premium) ══ */
let _relDias=30;
function isoNAgo(n){const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-n);return isoLocal(d);}
function abrirRelatorios(){_relDias=30;showV('vrelatorios');relChips();renderRelatorio();try{setTimeout(function(){nudgeIndica('relatorio');},1000);}catch(e){}}
function relSet(d){_relDias=d;relChips();renderRelatorio();}
function relChips(){document.querySelectorAll('#rel-periods .relchip').forEach(c=>c.classList.toggle('on',+c.dataset.d===_relDias));}
function relStats(ini,fim){
  const regs=gR().filter(x=>x.data>=ini&&x.data<=fim),compras=gCompras().filter(x=>x.data>=ini&&x.data<=fim),fiss=gFs().filter(x=>x.data>=ini&&x.data<=fim);
  return {regs,compras,fiss,usos:regs.length,gasto:compras.reduce((a,c)=>a+parseBRL(c.valor),0),resist:fiss.length,eco:fiss.reduce((a,f)=>a+parseBRL(f.economia),0)};
}
function relDelta(cur,prev,goodWhenDown){
  if(prev===0)return '';
  const p=Math.round((cur-prev)/prev*100);if(p===0)return '<span class="rel-delta">0%</span>';
  const good=goodWhenDown?p<0:p>0;return `<span class="rel-delta ${good?'good':'bad'}">${p>0?'+':''}${p}%</span>`;
}
function relBars(vals){const m={};vals.filter(Boolean).forEach(v=>m[v]=(m[v]||0)+1);const arr=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!arr.length)return '<div class="rel-empty">Sem registros no período.</div>';const max=arr[0][1];return '<div class="inschart">'+arr.map(([k,n])=>`<div class="insbar"><div class="ibl">${esc(k)}</div><div class="ibt"><div class="ibf" style="width:${Math.round(n/max*100)}%"></div></div><div class="ibn">${n}</div></div>`).join('')+'</div>';}
function relBarsVals(obj){const arr=Object.entries(obj).sort((a,b)=>b[1]-a[1]).slice(0,6);if(!arr.length)return '';const max=Math.max(...arr.map(x=>x[1]),1);return '<div class="inschart">'+arr.map(([k,v])=>`<div class="insbar"><div class="ibl">${esc(k)}</div><div class="ibt"><div class="ibf" style="width:${Math.round(v/max*100)}%"></div></div><div class="ibn" style="width:auto;min-width:40px">${brl(v).replace('R$ ','')}</div></div>`).join('')+'</div>';}
function relTrendSVG(regs,ini,dias){
  const bd=dias<=14?1:(dias<=90?7:30);const n=Math.max(2,Math.ceil(dias/bd));
  const counts=new Array(n).fill(0);const iniD=new Date(ini+'T12:00');
  regs.forEach(r=>{const idx=Math.floor((new Date(r.data+'T12:00')-iniD)/86400000/bd);if(idx>=0&&idx<n)counts[idx]++;});
  const max=Math.max(1,...counts);const W=300,H=90,pad=8;
  const pts=counts.map((c,i)=>[pad+(W-2*pad)*(n<=1?0:i/(n-1)),H-pad-(H-2*pad)*(c/max)]);
  const poly=pts.map(p=>p[0].toFixed(1)+','+p[1].toFixed(1)).join(' ');
  const area=`${pad},${H-pad} `+poly+` ${W-pad},${H-pad}`;
  const dots=pts.map(p=>`<circle cx="${p[0].toFixed(1)}" cy="${p[1].toFixed(1)}" r="2.6" fill="#6B45C4"></circle>`).join('');
  const lbl=bd===1?'por dia':(bd===7?'por semana':'por mês');
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block"><polygon points="${area}" fill="rgba(107,69,196,.12)"></polygon><polyline points="${poly}" fill="none" stroke="#6B45C4" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"></polyline>${dots}</svg><div style="font-size:calc(14px*var(--fz,1));color:var(--txm);text-align:center;margin-top:4px">Registros de uso ${lbl} · pico de ${max}</div>`;
}
function relHeatmap(regs){
  const per=['Madrugada','Manhã','Tarde','Noite'],wd=['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];
  const m=Array.from({length:7},()=>[0,0,0,0]);
  regs.forEach(r=>{const d=new Date(r.data+'T12:00').getDay();const pi=per.indexOf(r.hr);if(pi>=0)m[d][pi]++;});
  const max=Math.max(1,...m.flat());
  let h='<div class="rel-heat"><div class="hd"></div>'+per.map(p=>`<div class="hh">${p==='Madrugada'?'Madru':p}</div>`).join('');
  for(let d=0;d<7;d++){h+=`<div class="hd">${wd[d]}</div>`+m[d].map(c=>{const o=c/max;const bg=c?`background:rgba(107,69,196,${(0.16+o*0.8).toFixed(2)})`:'background:var(--cin)';return `<div class="hc" style="${bg}">${c||''}</div>`;}).join('');}
  return h+'</div>';
}
const RIC={resumo:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-ch" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#B692F6"/><stop offset="1" stop-color="#7B54D3"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5" fill="url(#ric-ch)"/><g fill="#fff"><rect x="6.4" y="12" width="2.6" height="5.6" rx="1"/><rect x="10.7" y="9" width="2.6" height="8.6" rx="1"/><rect x="15" y="6.5" width="2.6" height="11.1" rx="1"/></g></svg>`,trend:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-tr" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#8FE06B"/><stop offset="1" stop-color="#2DA257"/></linearGradient></defs><rect x="3" y="3" width="18" height="18" rx="5" fill="url(#ric-tr)"/><path d="M6 15.4l3.6-3.6 3 2.5 4.9-5.4" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M15.2 7.9h2.9v2.9" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`,cal:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-cal" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#6FC3FF"/><stop offset="1" stop-color="#3E7BF0"/></linearGradient></defs><rect x="3.5" y="5" width="17" height="15.5" rx="3.5" fill="url(#ric-cal)"/><path d="M3.5 9.3h17" stroke="#fff" stroke-width="1.1" opacity=".6"/><path d="M8 3.3v3.4M16 3.3v3.4" stroke="url(#ric-cal)" stroke-width="2" stroke-linecap="round"/><g fill="#fff"><circle cx="8" cy="13" r="1.1"/><circle cx="12" cy="13" r="1.1"/><circle cx="16" cy="13" r="1.1"/><circle cx="8" cy="16.6" r="1.1"/><circle cx="12" cy="16.6" r="1.1"/></g></svg>`,target:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-tg" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFA98A"/><stop offset="1" stop-color="#E5605A"/></linearGradient></defs><circle cx="12" cy="12" r="9.2" fill="url(#ric-tg)"/><circle cx="12" cy="12" r="5.6" fill="#fff" opacity=".3"/><circle cx="12" cy="12" r="2.5" fill="#fff"/></svg>`,money:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-mn" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFD86B"/><stop offset="1" stop-color="#E7A400"/></linearGradient></defs><circle cx="12" cy="12" r="9.2" fill="url(#ric-mn)"/><path d="M12 6.6v10.8M14.6 9.2c-.7-.8-1.7-1.1-2.7-1.1-1.6 0-2.8.8-2.8 2s1.2 1.7 2.8 2 2.8.9 2.8 2.1-1.2 2-2.9 2c-1.1 0-2.1-.4-2.8-1.2" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round"/></svg>`,shield:`<svg viewBox="0 0 24 24" style="width:20px;height:20px;display:inline-block;vertical-align:-4px;margin-right:7px" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="ric-sh" x1="0.15" y1="0" x2="0.85" y2="1"><stop offset="0" stop-color="#FFC463"/><stop offset="1" stop-color="#F5871F"/></linearGradient></defs><path d="M12 3l7.5 2.6v5.4c0 4.6-3.1 8-7.5 9.2-4.4-1.2-7.5-4.6-7.5-9.2V5.6L12 3Z" fill="url(#ric-sh)"/><path d="M8.7 12.2l2.2 2.2 4.3-4.6" fill="none" stroke="#fff" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/></svg>`};
function renderRelatorio(){
  const hj=hoje();const dias=_relDias>=9999?3650:_relDias;const iniCur=isoNAgo(dias-1);
  const cur=relStats(iniCur,hj);const showCmp=_relDias<9999;
  let prev={usos:0,gasto:0,resist:0,eco:0};if(showCmp)prev=relStats(isoNAgo(2*dias-1),isoNAgo(dias));
  let html='';
  const cmpLbl=showCmp?`<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);margin-top:9px">vs. os ${dias} dias anteriores</div>`:'';
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.resumo}Resumo do período</div><div class="rel-cmp">
    <div class="rel-metric"><div class="rm-v">${cur.usos}${showCmp?relDelta(cur.usos,prev.usos,true):''}</div><div class="rm-l">registros de uso</div></div>
    <div class="rel-metric"><div class="rm-v">${cur.resist}${showCmp?relDelta(cur.resist,prev.resist,false):''}</div><div class="rm-l">resistências</div></div>
    <div class="rel-metric"><div class="rm-v">${brl(cur.gasto)}${showCmp?relDelta(cur.gasto,prev.gasto,true):''}</div><div class="rm-l">gasto</div></div>
    <div class="rel-metric"><div class="rm-v">${brl(cur.eco)}${showCmp?relDelta(cur.eco,prev.eco,false):''}</div><div class="rm-l">economia</div></div>
  </div>${cmpLbl}</div>`;
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.trend}Tendência de uso</div>${cur.usos?relTrendSVG(cur.regs,iniCur,dias):'<div class="rel-empty">Sem registros no período.</div>'}</div>`;
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.cal}Quando você mais usa</div>${cur.usos?relHeatmap(cur.regs):'<div class="rel-empty">Sem registros no período.</div>'}</div>`;
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.target}Substâncias</div>${relBars(cur.regs.map(r=>r.substancia))}</div>`;
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.money}Financeiro</div>`;
  if(cur.compras.length){const bySub={};cur.compras.forEach(c=>{const k=c.substancia||c.item||'Outro';bySub[k]=(bySub[k]||0)+parseBRL(c.valor);});html+=relBarsVals(bySub)+`<div style="font-size:calc(14px*var(--fz,1));color:var(--txs);margin-top:9px">Gasto total: <b style="color:var(--dk)">${brl(cur.gasto)}</b> · Economia: <b style="color:#2DA257">${brl(cur.eco)}</b></div>`;}
  else html+='<div class="rel-empty">Nenhuma compra registrada no período.</div>';
  html+=`</div>`;
  const total=cur.usos+cur.resist;const taxa=total?Math.round(cur.resist/total*100):0;
  html+=`<div class="rel-card"><div class="rel-ct">${RIC.shield}Resistências</div><div style="font-size:calc(14px*var(--fz,1));color:var(--txs);line-height:1.55">Você resistiu <b style="color:var(--dk)">${cur.resist}</b> vez(es) no período. Taxa de resistência: <b style="color:#6B43D6">${taxa}%</b> das vezes em que a vontade apareceu.</div></div>`;
  document.getElementById('rel-body').innerHTML=html;
}
function exportarRelatorioPDF(){
  try{
    const dias=_relDias>=9999?3650:_relDias;const cur=relStats(isoNAgo(dias-1),hoje());
    const periodoTxt=_relDias>=9999?'Todo o período':`Últimos ${_relDias} dias`;
    const bySub={};cur.compras.forEach(c=>{const k=c.substancia||c.item||'Outro';bySub[k]=(bySub[k]||0)+parseBRL(c.valor);});
    const subCount={};cur.regs.forEach(r=>{const k=r.substancia||'—';subCount[k]=(subCount[k]||0)+1;});
    const rows=Object.entries(subCount).sort((a,b)=>b[1]-a[1]).map(([k,n])=>`<tr><td>${esc(k)}</td><td style="text-align:right">${n}</td></tr>`).join('');
    const gastoRows=Object.entries(bySub).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<tr><td>${esc(k)}</td><td style="text-align:right">${brl(v)}</td></tr>`).join('');
    const total=cur.usos+cur.resist;const taxa=total?Math.round(cur.resist/total*100):0;
    const html=`<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Relatório · dichava.app</title><style>body{font-family:-apple-system,system-ui,sans-serif;color:#1B2A1C;max-width:720px;margin:0 auto;padding:28px 22px;line-height:1.5}h1{color:#2E7D32;font-size:calc(24px*var(--fz,1));margin:0 0 2px}.sub{color:#888;font-size:calc(14px*var(--fz,1));margin-bottom:20px}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.m{border:1px solid #e6e6e2;border-radius:12px;padding:12px}.m b{font-size:calc(22px*var(--fz,1));display:block}.m span{font-size:calc(14px*var(--fz,1));color:#888}h2{font-size:calc(15px*var(--fz,1));margin:24px 0 8px;color:#2E7D32}table{width:100%;border-collapse:collapse;font-size:calc(14px*var(--fz,1))}td{padding:6px 0;border-bottom:1px solid #eee}.foot{margin-top:28px;font-size:calc(14px*var(--fz,1));color:#999;border-top:1px solid #eee;padding-top:12px}@media print{.noprint{display:none}}</style></head><body>
<h1>Relatório · dichava.app</h1><div class="sub">${periodoTxt} · gerado em ${new Date().toLocaleDateString('pt-BR')}</div>
<div class="grid"><div class="m"><b>${cur.usos}</b><span>registros de uso</span></div><div class="m"><b>${cur.resist}</b><span>resistências (taxa ${taxa}%)</span></div><div class="m"><b>${brl(cur.gasto)}</b><span>gasto</span></div><div class="m"><b>${brl(cur.eco)}</b><span>economia</span></div></div>
<h2>Substâncias registradas</h2><table>${rows||'<tr><td>Sem registros no período</td></tr>'}</table>
${gastoRows?`<h2>Gastos por item</h2><table>${gastoRows}</table>`:''}
<div class="foot">Gerado pelo dichava.app · ferramenta de autoconhecimento e redução de danos. Não substitui acompanhamento profissional. Você pode compartilhar este relatório com seu terapeuta ou médico.</div>
<p class="noprint" style="text-align:center;margin-top:22px"><button onclick="window.print()" style="background:#2E7D32;color:#fff;border:none;padding:12px 26px;border-radius:30px;font-size:calc(15px*var(--fz,1));font-weight:700;cursor:pointer">🖨️ Salvar como PDF / Imprimir</button></p>
</body></html>`;
    const blob=new Blob([html],{type:'text/html'});const url=URL.createObjectURL(blob);const w=window.open(url,'_blank');
    if(!w)toast('Permita pop-ups pra abrir o relatório 💚');else vib(15);
  }catch(e){toast('Não consegui gerar o relatório agora.');}
}

/* ══ JOGO DA MEMÓRIA (premium) ══ */
const MEM_EMOJIS=['🌿','🌙','💧','☀️','🍄','🌊','✨','🌱','🦋','🍃','🔥','🪷','⭐','🌸','🐝','🌈'];
let _memFase=1,_memFlip=[],_memLock=false,_memPairs=0,_memMoves=0,_memTotal=0;
function memConfig(f){const paresArr=[4,6,8,10];const pares=paresArr[Math.min(f-1,paresArr.length-1)];const cols=pares<=8?4:5;return{pares,cols};}
function abrirMemoria(){_memFase=1;showV('vmemoria');memBuild();}
function fecharMemoria(){document.getElementById('mem-over').classList.remove('on');showV('vapp');}
function memBuild(){
  const{pares,cols}=memConfig(_memFase);
  _memFlip=[];_memLock=false;_memPairs=0;_memMoves=0;_memTotal=pares;
  document.getElementById('mem-fase').textContent=_memFase;
  document.getElementById('mem-moves').textContent='0';
  document.getElementById('mem-pairs').textContent='0/'+pares;
  document.getElementById('mem-over').classList.remove('on');
  const emojis=MEM_EMOJIS.slice(0,pares);let deck=emojis.concat(emojis);
  for(let i=deck.length-1;i>0;i--){const j=(Math.random()*(i+1))|0;[deck[i],deck[j]]=[deck[j],deck[i]];}
  const g=document.getElementById('mem-grid');g.style.gridTemplateColumns='repeat('+cols+',1fr)';
  g.innerHTML=deck.map(e=>`<div class="mem-card" data-e="${e}" onclick="memClick(this)"><div class="mem-card-in"><div class="mem-face mem-back"></div><div class="mem-face mem-front">${e}</div></div></div>`).join('');
}
function memClick(el){
  if(_memLock||el.classList.contains('flip')||el.classList.contains('done'))return;
  el.classList.add('flip');_memFlip.push(el);try{vib(8);}catch(e){}
  if(_memFlip.length===2){
    _memMoves++;document.getElementById('mem-moves').textContent=_memMoves;_memLock=true;
    const[a,b]=_memFlip;
    if(a.dataset.e===b.dataset.e){
      setTimeout(()=>{a.classList.add('done');b.classList.add('done');_memFlip=[];_memLock=false;_memPairs++;
        document.getElementById('mem-pairs').textContent=_memPairs+'/'+_memTotal;try{vib(15);}catch(e){}
        if(_memPairs>=_memTotal)memVenceu();},380);
    }else{
      setTimeout(()=>{a.classList.remove('flip');b.classList.remove('flip');_memFlip=[];_memLock=false;},760);
    }
  }
}
function memVenceu(){
  try{vib([30,50,30]);confete();}catch(e){}
  try{const best=+(ls('dr_membest_'+uid())||0);if(_memFase>best)ls('dr_membest_'+uid(),_memFase);}catch(e){}
  try{xpPausa();}catch(e){}
  document.getElementById('mem-over-t').textContent='Fase '+_memFase+' completa! 🎉';
  document.getElementById('mem-over-p').textContent='Você achou os pares em '+_memMoves+' jogadas. Sua mente deu um respiro. 💚';
  document.getElementById('mem-next').style.display=_memFase>=10?'none':'';
  document.getElementById('mem-over').classList.add('on');
}
function memProxFase(){_memFase++;memBuild();}
function abrirJogo(tipo){
  _gameType=tipo;
  try{xpPausa();}catch(e){}
  const titulos={flap:'Flappy Marola',pop:'Estoura bolhas',tetris:'Blocos',pong:'Ping-pong retrô'};
  const labels={flap:'pontos',pop:'estouradas',tetris:'linhas',pong:'rebatidas'};
  document.getElementById('gv-title').textContent=titulos[tipo]||'Jogo';
  document.getElementById('gv-score-l').textContent=labels[tipo]||'pontos';
  document.getElementById('gv-best').textContent=gBest(tipo);
  document.getElementById('gv-pad').classList.toggle('on',tipo==='tetris');
  if(tipo==='tetris')bindTetPad();
  showV('vgame');
  setTimeout(()=>{
    if(tipo==='flap')initFlap();
    else if(tipo==='pop')initPop();
    else if(tipo==='tetris')initTetris();
    else if(tipo==='pong')initPong();
  },80);
}
function fecharJogo(){
  if(_gRAF)cancelAnimationFrame(_gRAF);_gRAF=null;
  if(_game&&_game.cleanup)_game.cleanup();
  _game=null;_tet=null;
  document.getElementById('gv-pad').classList.remove('on');
  showV('vapp');
}
function restartJogo(){
  document.getElementById('gv-over').classList.remove('on');
  if(_gRAF)cancelAnimationFrame(_gRAF);_gRAF=null;
  if(_game&&_game.cleanup)_game.cleanup();
  if(_gameType==='flap')initFlap();
  else if(_gameType==='pop')initPop();
  else if(_gameType==='tetris')initTetris();
  else if(_gameType==='pong')initPong();
}
function fimJogo(score){
  const b=gBest(_gameType);
  if(score>b){gSetBest(_gameType,score);document.getElementById('gv-best').textContent=score;}
  const o=document.getElementById('gv-over');
  document.getElementById('gv-over-t').textContent=score>b?'Novo recorde! 🎉':'Fim de jogo';
  document.getElementById('gv-over-p').textContent=score>b?`${score} ponto${score!==1?'s':''}. E a vontade — como está agora?`:'A vontade já não está igual a quando você começou. Respira fundo.';
  o.classList.add('on');
  vib(20);
}

/* ── Flappy Marola ── */
let _beeImg=null;
function _getBeeImg(){
  if(_beeImg)return _beeImg;
  _beeImg=new Image();
  try{_beeImg.src=brotoDataURI();}catch(e){}
  return _beeImg;
}
function initFlap(){
  if(_gRAF)cancelAnimationFrame(_gRAF);
  const cv=document.getElementById('game-cv'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height;
  let by=H/2,vy=0,score=0,started=false,dead=false;
  const G=0.45,JUMP=-7.4,R=15;
  let pipes=[];const GAP=150,PW=58,SPD=2.3;
  function spawn(x){const top=50+Math.random()*(H-GAP-160);pipes.push({x,top,passed:false});}
  spawn(W+60);spawn(W+60+(W+60)/2);
  document.getElementById('gv-hint').textContent='Toque para voar';
  document.getElementById('gv-score').textContent='0';
  function jump(){if(dead)return;if(!started){started=true;document.getElementById('gv-hint').style.visibility='hidden';}vy=JUMP;vib(5);}
  function draw(){
    ctx.fillStyle='#bfe3f0';ctx.fillRect(0,0,W,H);
    // nuvens decorativas
    ctx.fillStyle='rgba(255,255,255,.55)';
    ctx.beginPath();ctx.arc(70,90,22,0,7);ctx.arc(95,90,28,0,7);ctx.arc(120,90,20,0,7);ctx.fill();
    ctx.beginPath();ctx.arc(280,150,18,0,7);ctx.arc(300,150,24,0,7);ctx.fill();
    // pipes (troncos verdes)
    pipes.forEach(p=>{
      ctx.fillStyle='#4CAF5A';
      ctx.fillRect(p.x,0,PW,p.top);
      ctx.fillRect(p.x,p.top+GAP,PW,H-p.top-GAP);
      ctx.fillStyle='#3d9249';
      ctx.fillRect(p.x-3,p.top-14,PW+6,14);
      ctx.fillRect(p.x-3,p.top+GAP,PW+6,14);
    });
    // mascote (PNG do ícone do jogo)
    ctx.save();ctx.translate(80,by);ctx.rotate(Math.max(-0.4,Math.min(0.8,vy*0.06)));
    const bi=_getBeeImg();
    if(bi&&bi.complete&&bi.naturalWidth){const s=42;ctx.drawImage(bi,-s/2,-s/2,s,s);}
    else{ctx.fillStyle='#FFD600';ctx.beginPath();ctx.arc(0,0,14,0,7);ctx.fill();}
    ctx.restore();
    // score
    ctx.fillStyle='rgba(27,42,28,.85)';ctx.font='bold 30px sans-serif';ctx.textAlign='center';
    ctx.fillText(score,W/2,54);
  }
  function loop(){
    if(started&&!dead){
      vy+=G;by+=vy;
      pipes.forEach(p=>p.x-=SPD);
      if(pipes.length&&pipes[0].x<-PW){pipes.shift();spawn(pipes[pipes.length-1].x+(W+60)/1.6);}
      pipes.forEach(p=>{
        if(!p.passed&&p.x+PW<80){p.passed=true;score++;document.getElementById('gv-score').textContent=score;vib(4);}
        if(80+R>p.x&&80-R<p.x+PW&&(by-R<p.top||by+R>p.top+GAP))dead=true;
      });
      if(by+R>H||by-R<0)dead=true;
    }
    draw();
    if(dead){fimJogo(score);return;}
    _gRAF=requestAnimationFrame(loop);
  }
  const onTap=e=>{e.preventDefault();jump();};
  cv.ontouchstart=onTap;cv.onmousedown=onTap;
  _game={cleanup(){cv.ontouchstart=null;cv.onmousedown=null;}};
  loop();
}

/* ── Estoura bolhas ── */
function initPop(){
  if(_gRAF)cancelAnimationFrame(_gRAF);
  const cv=document.getElementById('game-cv'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height;
  let score=0,bubbles=[],t=0,lost=0,dead=false,level=1,spawnInt=54,boom=false,endFrames=0;
  const COL=['#4CAF5A','#00897B','#6B45C4','#EA580C','#FFB300'];
  document.getElementById('gv-hint').textContent='Toque nas bolhas — mas NÃO toque nas bombas 💣';
  document.getElementById('gv-score').textContent='0';
  function spawn(){
    const bombChance=Math.min(0.30,0.05+level*0.025);        // bombas ficam mais frequentes a cada nível
    const isBomb=Math.random()<bombChance;
    const r=isBomb?25:(20+Math.random()*15);
    const vy=(0.75+level*0.16)*(0.85+Math.random()*0.5);      // sobem mais rápido a cada nível
    bubbles.push({x:r+Math.random()*(W-2*r),y:H+r,r,vy,c:isBomb?'#22262e':COL[(Math.random()*COL.length)|0],pop:0,bomb:isBomb});
  }
  function draw(){
    ctx.fillStyle='#0E1712';ctx.fillRect(0,0,W,H);
    bubbles.forEach(b=>{
      ctx.globalAlpha=b.pop?Math.max(0,1-b.pop/8):1;
      const rr=b.pop?b.r*(1+b.pop/6):b.r;
      ctx.beginPath();ctx.arc(b.x,b.y,rr,0,7);ctx.fillStyle=b.c;ctx.fill();
      if(b.bomb){
        ctx.globalAlpha=b.pop?Math.max(0,1-b.pop/8):1;
        ctx.font='bold '+(rr*1.15)+'px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
        ctx.fillText('💣',b.x,b.y);ctx.textBaseline='alphabetic';
      } else {
        ctx.beginPath();ctx.arc(b.x-rr/3,b.y-rr/3,rr/4,0,7);ctx.fillStyle='rgba(255,255,255,.45)';ctx.fill();
      }
      ctx.globalAlpha=1;
    });
    ctx.fillStyle='rgba(255,255,255,.9)';ctx.font='bold 26px sans-serif';ctx.textAlign='center';ctx.fillText(score,W/2,42);
    ctx.font='bold 13px sans-serif';ctx.fillStyle='rgba(120,230,150,.95)';ctx.textAlign='left';ctx.fillText('Nível '+level,12,26);
    ctx.font='15px sans-serif';ctx.fillStyle='rgba(255,255,255,.5)';ctx.textAlign='right';
    ctx.fillText('escaparam: '+lost+'/5',W-12,26);
  }
  function loop(){
    if(!dead){
      t++;
      if(t%spawnInt===0)spawn();
      bubbles.forEach(b=>{if(!b.pop)b.y-=b.vy;else b.pop++;});
      bubbles=bubbles.filter(b=>{
        if(b.pop>8)return false;
        if(b.y+b.r<0&&!b.pop){if(!b.bomb){lost++;vib(8);if(lost>=5)dead=true;}return false;} // bomba que escapa NÃO penaliza
        return true;
      });
    }
    draw();
    if(dead){
      if(boom&&endFrames<10){endFrames++;ctx.fillStyle='rgba(230,60,60,'+(0.5-endFrames*0.05)+')';ctx.fillRect(0,0,W,H);_gRAF=requestAnimationFrame(loop);return;}
      fimJogo(score);return;
    }
    _gRAF=requestAnimationFrame(loop);
  }
  const hit=(cx,cy)=>{
    if(dead)return;
    const rect=cv.getBoundingClientRect(),sx=cv.width/rect.width,sy=cv.height/rect.height;
    const x=(cx-rect.left)*sx,y=(cy-rect.top)*sy;
    for(let i=bubbles.length-1;i>=0;i--){const b=bubbles[i];if(!b.pop&&Math.hypot(b.x-x,b.y-y)<b.r+6){
      if(b.bomb){b.pop=1;boom=true;dead=true;vib([50,40,70]);return;}   // tocou na bomba = fim
      b.pop=1;score++;document.getElementById('gv-score').textContent=score;vib(6);
      if(score%10===0&&spawnInt>18){level++;spawnInt-=3;}               // sobe de nível a cada 10 estouradas
      break;
    }}
  };
  cv.ontouchstart=e=>{e.preventDefault();const tt=e.changedTouches[0];hit(tt.clientX,tt.clientY);};
  cv.onmousedown=e=>{e.preventDefault();hit(e.clientX,e.clientY);};
  _game={cleanup(){cv.ontouchstart=null;cv.onmousedown=null;}};
  loop();
}

/* ── Blocos (Tetris) ── */
let _tet=null;
const TET_COLS=10,TET_ROWS=18;
const TET_SHAPES=[
  {c:'#00BCD4',b:[[1,1,1,1]]},               // I
  {c:'#FFC107',b:[[1,1],[1,1]]},             // O
  {c:'#9C27B0',b:[[0,1,0],[1,1,1]]},         // T
  {c:'#4CAF50',b:[[0,1,1],[1,1,0]]},         // S
  {c:'#F44336',b:[[1,1,0],[0,1,1]]},         // Z
  {c:'#3F51B5',b:[[1,0,0],[1,1,1]]},         // J
  {c:'#FF9800',b:[[0,0,1],[1,1,1]]},         // L
];
function initTetris(){
  if(_gRAF)cancelAnimationFrame(_gRAF);
  const cv=document.getElementById('game-cv'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height;
  const CS=Math.floor(Math.min(W/TET_COLS,H/TET_ROWS));
  const OX=Math.floor((W-CS*TET_COLS)/2),OY=Math.floor((H-CS*TET_ROWS)/2);
  let grid=Array.from({length:TET_ROWS},()=>Array(TET_COLS).fill(null));
  let cur=null,lines=0,dead=false,dropT=0,dropI=42;
  document.getElementById('gv-hint').textContent='Setas movem (segure pra repetir) · A gira · B solta';
  document.getElementById('gv-score').textContent='0';
  function newPiece(){
    const s=TET_SHAPES[(Math.random()*TET_SHAPES.length)|0];
    cur={b:s.b.map(r=>r.slice()),c:s.c,x:((TET_COLS-s.b[0].length)/2)|0,y:0};
    if(collide(cur.x,cur.y,cur.b)){dead=true;fimJogo(lines);}
  }
  function collide(x,y,b){
    for(let r=0;r<b.length;r++)for(let c=0;c<b[r].length;c++){
      if(!b[r][c])continue;
      const nx=x+c,ny=y+r;
      if(nx<0||nx>=TET_COLS||ny>=TET_ROWS)return true;
      if(ny>=0&&grid[ny][nx])return true;
    }
    return false;
  }
  function merge(){
    cur.b.forEach((row,r)=>row.forEach((v,c)=>{if(v){const ny=cur.y+r;if(ny>=0)grid[ny][cur.x+c]=cur.c;}}));
    let cleared=0;
    for(let r=TET_ROWS-1;r>=0;r--){
      if(grid[r].every(c=>c)){grid.splice(r,1);grid.unshift(Array(TET_COLS).fill(null));cleared++;r++;}
    }
    if(cleared){lines+=cleared;document.getElementById('gv-score').textContent=lines;vib(cleared>1?[20,40,20]:10);dropI=Math.max(14,42-Math.floor(lines/4)*3);}
    newPiece();
  }
  function rotate(){
    const b=cur.b,nb=b[0].map((_,i)=>b.map(r=>r[i]).reverse());
    if(!collide(cur.x,cur.y,nb))cur.b=nb;
    else if(!collide(cur.x-1,cur.y,nb)){cur.x--;cur.b=nb;}
    else if(!collide(cur.x+1,cur.y,nb)){cur.x++;cur.b=nb;}
  }
  function step(){if(!collide(cur.x,cur.y+1,cur.b))cur.y++;else merge();}
  function cell(x,y,col){ctx.fillStyle=col;ctx.fillRect(OX+x*CS+1,OY+y*CS+1,CS-2,CS-2);ctx.fillStyle='rgba(255,255,255,.18)';ctx.fillRect(OX+x*CS+1,OY+y*CS+1,CS-2,4);}
  function draw(){
    ctx.fillStyle='#11161f';ctx.fillRect(0,0,W,H);
    ctx.strokeStyle='rgba(255,255,255,.05)';ctx.lineWidth=1;
    for(let r=0;r<TET_ROWS;r++)for(let c=0;c<TET_COLS;c++)ctx.strokeRect(OX+c*CS,OY+r*CS,CS,CS);
    for(let r=0;r<TET_ROWS;r++)for(let c=0;c<TET_COLS;c++)if(grid[r][c])cell(c,r,grid[r][c]);
    if(cur)cur.b.forEach((row,r)=>row.forEach((v,c)=>{if(v&&cur.y+r>=0)cell(cur.x+c,cur.y+r,cur.c);}));
  }
  function loop(){
    if(!dead){dropT++;if(dropT>=dropI){dropT=0;step();}draw();}
    if(dead)return;
    _gRAF=requestAnimationFrame(loop);
  }
  function onKey(e){if(dead)return;if(e.key==='ArrowLeft'){if(!collide(cur.x-1,cur.y,cur.b))cur.x--;}else if(e.key==='ArrowRight'){if(!collide(cur.x+1,cur.y,cur.b))cur.x++;}else if(e.key==='ArrowUp'){rotate();}else if(e.key==='ArrowDown'){step();}draw();}
  document.addEventListener('keydown',onKey);
  _tet={move(d){if(dead)return;if(!collide(cur.x+d,cur.y,cur.b)){cur.x+=d;draw();vib(4);}},rot(){if(dead)return;rotate();draw();vib(5);},soft(){if(dead)return;step();draw();vib(3);},drop(){if(dead)return;while(!collide(cur.x,cur.y+1,cur.b))cur.y++;merge();draw();vib(8);}};
  _game={cleanup(){document.removeEventListener('keydown',onKey);_tet=null;}};
  newPiece();loop();
}
function tetMove(d){if(_tet)_tet.move(d);}
function tetRot(){if(_tet)_tet.rot();}
function tetDrop(){if(_tet)_tet.drop();}
function tetDown(){if(_tet)_tet.soft();}

// liga os botões do D-pad com auto-repeat (segurar = repetir)
let _padBound=false;
function bindTetPad(){
  if(_padBound)return;_padBound=true;
  const map=[
    ['pad-l',()=>tetMove(-1),true],
    ['pad-r',()=>tetMove(1),true],
    ['pad-rot',()=>tetRot(),false],
    ['pad-down',()=>tetDown(),true],
    ['pad-drop',()=>tetDrop(),false],
  ];
  map.forEach(([id,fn,repeat])=>{
    const b=document.getElementById(id);if(!b)return;
    let rep=null,delay=null;
    const start=e=>{
      e.preventDefault();b.classList.add('held');fn();
      if(repeat){delay=setTimeout(()=>{rep=setInterval(fn,90);},260);}
    };
    const stop=()=>{b.classList.remove('held');if(rep){clearInterval(rep);rep=null;}if(delay){clearTimeout(delay);delay=null;}};
    b.addEventListener('pointerdown',start);
    b.addEventListener('pointerup',stop);
    b.addEventListener('pointerleave',stop);
    b.addEventListener('pointercancel',stop);
  });
}

/* ── Ping-pong retrô (estilo minigame analógico) ── */
function initPong(){
  if(_gRAF)cancelAnimationFrame(_gRAF);
  const cv=document.getElementById('game-cv'),ctx=cv.getContext('2d');
  const W=cv.width,H=cv.height;
  let started=false,dead=false,score=0;
  const PW=12,PH=78;
  let py=(H-PH)/2;                 // jogador (esquerda)
  let ay=(H-PH)/2;                 // CPU (direita)
  let bx=W/2,by=H/2,bvx=-2.6,bvy=1.7,sp=1;
  const aiSpd=2.6;
  document.getElementById('gv-hint').textContent='Arraste pra cima e pra baixo pra mover a raquete';
  document.getElementById('gv-score').textContent='0';
  function reset(dir){bx=W/2;by=H/2;const ang=(Math.random()*0.8-0.4);bvx=dir*3.4;bvy=4*ang;sp=1;}
  function draw(){
    // estética monocromática verde tipo LCD/minigame
    ctx.fillStyle='#9bb83f';ctx.fillRect(0,0,W,H);       // tela verde-oliva tipo Game Boy
    ctx.fillStyle='rgba(20,40,10,.10)';for(let y=0;y<H;y+=4)ctx.fillRect(0,y,W,1); // scanlines
    ctx.strokeStyle='#2c3a14';ctx.lineWidth=4;ctx.setLineDash([10,10]);
    ctx.beginPath();ctx.moveTo(W/2,0);ctx.lineTo(W/2,H);ctx.stroke();ctx.setLineDash([]);
    ctx.fillStyle='#2c3a14';
    ctx.fillRect(14,py,PW,PH);                 // jogador
    ctx.fillRect(W-14-PW,ay,PW,PH);            // cpu
    ctx.fillRect(bx-7,by-7,14,14);             // bola quadrada (retrô)
    ctx.font='bold 40px monospace';ctx.textAlign='center';ctx.fillStyle='rgba(44,58,20,.45)';
    ctx.fillText(score,W/2,52);
  }
  function loop(){
    if(started&&!dead){
      bx+=bvx*sp;by+=bvy*sp;
      if(by<7){by=7;bvy=Math.abs(bvy);}if(by>H-7){by=H-7;bvy=-Math.abs(bvy);}
      // raquete jogador (esquerda) — detecção por cruzamento de plano (evita "furar" em alta velocidade)
      const plL=14+PW;
      if(bvx<0 && bx-7<=plL && (bx-7)-bvx*sp>plL){
        if(by>py-7 && by<py+PH+7){bx=plL+7;bvx=Math.abs(bvx);const hit=Math.max(-1,Math.min(1,(by-(py+PH/2))/(PH/2)));bvy=hit*4.5;score++;document.getElementById('gv-score').textContent=score;sp=Math.min(2.3,sp+0.04);vib(6);}
      }
      // cpu segue a bola com folga
      const tgt=by-PH/2;ay+=Math.max(-aiSpd,Math.min(aiSpd,(tgt-ay)*0.12));
      // raquete cpu (direita) — mesmo método
      const plR=W-14-PW;
      if(bvx>0 && bx+7>=plR && (bx+7)-bvx*sp<plR){
        if(by>ay-7 && by<ay+PH+7){bx=plR-7;bvx=-Math.abs(bvx);const hit=Math.max(-1,Math.min(1,(by-(ay+PH/2))/(PH/2)));bvy=hit*4.5;}
      }
      if(bx<0){dead=true;fimJogo(score);}      // jogador perdeu
      if(bx>W){reset(-1);}                       // cpu perdeu ponto, recomeça (modo treino infinito)
    }
    draw();
    if(dead)return;
    _gRAF=requestAnimationFrame(loop);
  }
  function moveTo(cy){
    const rect=cv.getBoundingClientRect(),sy=cv.height/rect.height;
    py=Math.max(0,Math.min(H-PH,(cy-rect.top)*sy-PH/2));
    if(!started){started=true;document.getElementById('gv-hint').style.visibility='hidden';}
  }
  cv.ontouchstart=e=>{e.preventDefault();moveTo(e.changedTouches[0].clientY);};
  cv.ontouchmove=e=>{e.preventDefault();moveTo(e.changedTouches[0].clientY);};
  cv.onmousemove=e=>moveTo(e.clientY);
  cv.onmousedown=e=>moveTo(e.clientY);
  _game={cleanup(){cv.ontouchstart=null;cv.ontouchmove=null;cv.onmousemove=null;cv.onmousedown=null;}};
  draw();loop();
}

function chamarTerapeuta(){
  const n=U?.nome||'Paciente';
  const msg=encodeURIComponent('Olá! Sou '+n+' e preciso de apoio agora. Estou usando o app dichava.app.');
  window.location.href='https://wa.me/'+WPP+'?text='+msg;
}
function envWPP(e){
  e.preventDefault();const regs=gR();const refs=gRef();const n=U?.nome||'Paciente';const obj=gO();const goal=OBJS.find(g=>g.id===obj?.goal);
  const ur=regs.slice(-5).reverse().map(r=>`• ${fdt(r.data)}: ${r.substancia}${r.qtd?' ('+r.qtd+')':''} — ${r.emocao||''} ${r.emoLabel||''}`).join('\n');
  const urf=refs.slice(-2).reverse().map(r=>`• ${fdt(r.data)}: "${r.texto.slice(0,120)}…"`).join('\n');
  const msg=encodeURIComponent(`dichava.app — Resumo de ${n}\n\n🎯 Objetivo: ${goal?.nome||'—'}\n📊 Total de registros: ${regs.length}\n🔥 Sequência: ${streak(regs)} dias\n💪 Fissuras superadas: ${gFs().length}\n\n📓 Últimos registros:\n${ur||'Nenhum.'}\n\n✍️ Reflexões recentes:\n${urf||'Nenhuma.'}\n\nGostaria de conversar sobre meu acompanhamento.`);
  window.open(`https://wa.me/${WPP}?text=${msg}`,'_blank');
}
function exportar(){
  const regs=gR();const refs=gRef();const fiss=gFs();let tx=`dichava.app — Exportação de dados\n${new Date().toLocaleDateString('pt-BR')}\n\n`;
  tx+=`REGISTROS (${regs.length}):\n`;regs.forEach(r=>{tx+=`${fdt(r.data)} — ${r.substancia}${r.qtd?' ('+r.qtd+')':''} — ${r.emoLabel||''} — ${r.ctx||''}\n`});
  tx+=`\nFISSURAS (${fiss.length}):\n`;fiss.forEach(f=>{tx+=`${fdt(f.data)} — ${f.substancia} — int.${f.intens} — ${f.fez||'—'}\n`});
  tx+=`\nREFLEXÕES (${refs.length}):\n`;refs.forEach(r=>{tx+=`${fdt(r.data)}: ${r.texto}\n`});
  const blob=new Blob([tx],{type:'text/plain;charset=utf-8'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='dichavard-dados.txt';a.click();URL.revokeObjectURL(url);toast('✓ Dados exportados!');
}

/* ══ RESPIRAÇÃO ══ */
function initResp(){_rOn=false;clearTimeout(_rT);_rT=null;document.getElementById('respf').textContent='Pronto para começar';document.getElementById('respc').style.opacity='0';document.getElementById('respin').textContent='Toque para\ncomeçar';document.getElementById('resp-btn').textContent='Começar';document.getElementById('respci').style.transform='scale(1)';}
function toggleResp(){_rOn?pararResp():iniciarResp();}
function iniciarResp(){_rOn=true;_rFase=0;_rSeg=0;document.getElementById('resp-btn').textContent='Pausar';document.getElementById('respc').style.opacity='1';rodaResp();}
function rodaResp(){
  if(!_rOn)return;
  const fases=[{n:'Inspire',d:4,s:'scale(1.25)'},{n:'Segure',d:7,s:'scale(1.25)'},{n:'Expire',d:8,s:'scale(1)'}];
  const f=fases[_rFase%3];
  if(_rSeg===0){document.getElementById('respf').textContent=f.n;document.getElementById('respci').style.transform=f.s;document.getElementById('respin').textContent=f.n;}
  document.getElementById('respc').textContent=f.d-_rSeg;
  _rSeg++;if(_rSeg>=f.d){_rFase++;_rSeg=0;}
  _rT=setTimeout(rodaResp,1000);
}
function pararResp(sair=false){_rOn=false;clearTimeout(_rT);_rT=null;document.getElementById('resp-btn').textContent='Começar';document.getElementById('respf').textContent='Pronto para começar';document.getElementById('respc').style.opacity='0';document.getElementById('respin').textContent='Toque para\ncomeçar';document.getElementById('respci').style.transform='scale(1)';if(sair)voltarTool();}

/* ══ GROUNDING ══ */
function initGrd(){_grP=0;renderGrd();}
function renderGrd(){
  const p=GRPS[_grP];document.getElementById('grd-n').textContent=p.n;document.getElementById('grd-i').textContent=p.i;document.getElementById('grd-t').textContent=p.t;document.getElementById('grd-x').textContent=p.x;
  const btn=document.getElementById('grd-btn');if(_grP>=GRPS.length-1){btn.textContent='Concluir ✓';btn.onclick=()=>voltarTool();}else{btn.textContent='Próximo →';btn.onclick=grdNext;}
}
function grdNext(){_grP=Math.min(_grP+1,GRPS.length-1);renderGrd();}

/* ══ CONFETE ══ */
function confete(){
  const cores=['#4CAF5A','#FFD600','#6B45C4','#EA580C','#00897B'];
  const shell=document.getElementById('shell');
  for(let i=0;i<26;i++){
    const c=document.createElement('div');c.className='cfp';
    c.style.left=(5+Math.random()*90)+'%';
    c.style.background=cores[i%cores.length];
    c.style.borderRadius=Math.random()>.5?'50%':'2px';
    c.style.animationDelay=(Math.random()*.4)+'s';
    c.style.animationDuration=(1.2+Math.random()*.9)+'s';
    shell.appendChild(c);
    setTimeout(()=>c.remove(),2400);
  }
}


/* ══════════ v6: TEMPO SEM USO ══════════ */
function renderTempo(){
  const c=document.getElementById('h-tempo');if(!c)return;
  const regs=gR();const obj=gO();
  const subs=(obj?.subs||[]).map(x=>x.replace(/^[^\wÀ-ú]+ /,'')).filter(x=>x!=='Outra');
  if(!subs.length||!regs.length){c.innerHTML='';return;}
  const hj=new Date();hj.setHours(12,0,0,0);
  let html='';
  subs.slice(0,5).forEach(sb=>{
    const rs=regs.filter(r=>r.substancia===sb);if(!rs.length)return;
    const last=rs.map(r=>r.data).sort().pop();
    const d=Math.round((hj-new Date(last+'T12:00:00'))/864e5);
    const ic=(typeof subIcon==='function'&&subIcon(sb))||nemSvg(sb);
    html+=`<div class="tsup"><div class="tsu-ic">${ic}</div><div class="tsu-tx"><div class="tsun">${d===0?'hoje':d}</div><div class="tsul">${d===0?'último uso de':'dia'+(d>1?'s':'')+' sem'} ${esc(sb)}</div></div></div>`;
  });
  c.innerHTML=html?`<div style="padding:14px 18px 8px;font-size:calc(14px*var(--fz,1));font-weight:700;color:var(--txm);letter-spacing:.6px">⏳ Tempo desde o último uso</div><div class="tsu">${html}</div>`:'';
}

/* ══════════ v6: CHECK-IN D+1 ══════════ */
const gD1=()=>ls('dr_d1_'+uid())||{};
const sD1=d=>ls('dr_d1_'+uid(),d);
function renderD1(regs){
  const ontem=(()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-1);return isoLocal(d)})();
  const usouOntem=regs.some(r=>r.data===ontem);
  const d1=gD1();
  if(!usouOntem||d1.ref===ontem)return'';
  return `<div class="alt inf" id="d1-card"><div class="alti">☀️</div><div class="altb"><div class="altt">Como você acordou hoje?</div><div class="altx" style="margin-bottom:8px">Você fez registros ontem. Como está o dia seguinte?</div><div style="display:flex;gap:7px"><button aria-label="Como acordei: mal" title="Como acordei: mal" class="cke" style="width:40px;height:40px;font-size:calc(19px*var(--fz,1))" onclick="salvD1('😣','mal')">😣</button><button aria-label="Como acordei: ok" title="Como acordei: ok" class="cke" style="width:40px;height:40px;font-size:calc(19px*var(--fz,1))" onclick="salvD1('😐','ok')">😐</button><button aria-label="Como acordei: bem" title="Como acordei: bem" class="cke" style="width:40px;height:40px;font-size:calc(19px*var(--fz,1))" onclick="salvD1('😊','bem')">😊</button><button aria-label="Como acordei: ótimo" title="Como acordei: ótimo" class="cke" style="width:40px;height:40px;font-size:calc(19px*var(--fz,1))" onclick="salvD1('💪','ótimo')">💪</button></div></div></div>`;
}
function salvD1(emoji,label){
  const ontem=(()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-1);return isoLocal(d)})();
  sD1({ref:ontem,data:hoje(),emoji,label});
  const el=document.getElementById('d1-card');if(el)el.remove();
  vib(12);toast('✓ Anotado. Esse dado vale ouro nos seus padrões 💚');
}

/* ══════════ v6: INSIGHTS ══════════ */
function topOf(arr){const m={};arr.forEach(x=>{if(x)m[x]=(m[x]||0)+1});const e=Object.entries(m).sort((a,b)=>b[1]-a[1]);return e.length?{k:e[0][0],n:e[0][1],tot:arr.filter(Boolean).length}:null}
// mini gráfico de barras: conta ocorrências e mostra top 5
function distBars(vals,titulo){
  const m={};vals.filter(Boolean).forEach(v=>{m[v]=(m[v]||0)+1});
  const arr=Object.entries(m).sort((a,b)=>b[1]-a[1]).slice(0,5);
  if(!arr.length)return'';
  const max=arr[0][1];
  return`<div class="inschart-t">${titulo}</div><div class="inschart">`+arr.map(([k,n])=>`<div class="insbar"><div class="ibl">${esc(k)}</div><div class="ibt"><div class="ibf" style="width:${Math.round(n/max*100)}%"></div></div><div class="ibn">${n}</div></div>`).join('')+`</div>`;
}
/* insights separados por substância (sugestão da comunidade): mostra a emoção, o contexto e o gatilho predominantes de cada substância */
function insightsPorSub(regs){
  const bySub={};
  regs.forEach(r=>{const s=r.substancia;if(!s)return;(bySub[s]=bySub[s]||[]).push(r);});
  const subs=Object.entries(bySub).filter(([,rs])=>rs.length>=2).sort((a,b)=>b[1].length-a[1].length).slice(0,6);
  if(subs.length<2)return'';
  const rows=subs.map(([s,rs])=>{
    const emo=topOf(rs.map(r=>r.emoLabel));
    const ctx=topOf(rs.map(r=>r.ctx));
    const gat=topOf(rs.flatMap(r=>r.gatilhos||[]));
    const ic=(typeof subIcon==='function'&&subIcon(s))||nemSvg(s);
    const det=[];
    if(emo)det.push(`Emoção: <strong>${esc(emo.k)}</strong>`);
    if(ctx)det.push(`Contexto: <strong>${esc(ctx.k)}</strong>`);
    if(gat)det.push(`Gatilho: <strong>${esc(gat.k)}</strong>`);
    const dtx=det.length?det.join(' · '):'Registre emoção e contexto para revelar o padrão.';
    return `<div class="inssub"><div class="inssub-ic">${ic}</div><div class="inssub-b"><div class="inssub-h"><span class="inssub-n">${esc(s)}</span><span class="inssub-c">${rs.length} registro${rs.length>1?'s':''}</span></div><div class="inssub-d">${dtx}</div></div></div>`;
  }).join('');
  return `<div class="inschart-t">Por substância · 30 dias</div><div class="inssub-wrap">${rows}</div>`;
}
function renderInsights(){
  const c=document.getElementById('insights-l');if(!c)return;
  const corte=(()=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-30);return isoLocal(d)})();
  const regs=gR().filter(r=>r.data>=corte);
  if(regs.length<5){c.classList.remove('premgate','locked');c.innerHTML='<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);padding:0 18px 4px">Com pelo menos 5 registros em 30 dias, o app começa a revelar seus padrões aqui. 🔍</div>';return;}
  const II={
    ctx:'<svg viewBox="0 0 24 24"><path d="M12 2.6c-3.6 0-6.5 2.9-6.5 6.5 0 4.6 6.5 12.3 6.5 12.3s6.5-7.7 6.5-12.3c0-3.6-2.9-6.5-6.5-6.5Z" fill="#EA5A45"></path><circle cx="12" cy="9" r="2.4" fill="#fff"></circle></svg>',
    emo:'<svg viewBox="0 0 24 24"><path d="M12 20.2S3.5 14.6 3.5 8.9A4.4 4.4 0 0 1 12 6.7 4.4 4.4 0 0 1 20.5 8.9C20.5 14.6 12 20.2 12 20.2Z" fill="#E0509E"></path></svg>',
    gat:'<svg viewBox="0 0 24 24"><path d="M13 2 4 13h6l-1 9 9-11h-6l1-9Z" fill="#FBB431"></path></svg>',
    hr:'<svg viewBox="0 0 24 24"><path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5Z" fill="#7C6BE0"></path></svg>',
    sub:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#12B5A3"></circle><circle cx="12" cy="12" r="5.4" fill="#fff"></circle><circle cx="12" cy="12" r="2.3" fill="#12B5A3"></circle></svg>',
    gasto:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#EA5A45"></circle><path d="M14.3 9.6c0-1.1-1-1.9-2.3-1.9s-2.3.8-2.3 1.8c0 1.1.9 1.6 2.3 1.9 1.4.3 2.4.8 2.4 2 0 1.1-1 1.9-2.4 1.9s-2.4-.8-2.4-2M12 6.2v11.6" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"></path></svg>',
    res:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#4DBE63"></circle><path d="M7.5 13.6 10.5 10l2.4 2.4 3.6-3.9" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path><path d="M13.9 8.5h2.7v2.7" fill="none" stroke="#fff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"></path></svg>'
  };
  const ins=[];
  const tCtx=topOf(regs.map(r=>r.ctx));
  if(tCtx&&tCtx.n/tCtx.tot>=.4)ins.push({i:II.ctx,t:'Contexto mais comum',x:`${Math.round(tCtx.n/tCtx.tot*100)}% dos seus registros aconteceram em: <strong>${esc(tCtx.k)}</strong>. O ambiente é parte do padrão.`});
  const tEmo=topOf(regs.map(r=>r.emoLabel));
  if(tEmo)ins.push({i:II.emo,t:'Emoção mais presente',x:`"<strong>${esc(tEmo.k)}</strong>" apareceu em ${tEmo.n} de ${regs.length} registros. O que essa emoção está pedindo?`});
  const gat=regs.flatMap(r=>r.gatilhos||[]);const tGat=topOf(gat);
  if(tGat)ins.push({i:II.gat,t:'Gatilho número 1',x:`<strong>${esc(tGat.k)}</strong> foi seu gatilho mais frequente (${tGat.n}x). Vale planejar uma alternativa para esse momento.`});
  const tHr=topOf(regs.map(r=>r.hr));
  if(tHr&&tHr.n/tHr.tot>=.5)ins.push({i:II.hr,t:'Horário de atenção',x:`${Math.round(tHr.n/tHr.tot*100)}% do seu uso acontece à <strong>${esc(tHr.k.toLowerCase())}</strong>. Que tal preparar esse horário com antecedência?`});
  const tSub=topOf(regs.map(r=>r.substancia));
  if(tSub&&tSub.n/regs.length>=.5)ins.push({i:II.sub,t:'Substância principal',x:`<strong>${esc(tSub.k)}</strong> representa ${Math.round(tSub.n/regs.length*100)}% dos registros dos últimos 30 dias.`});
  const custo=regs.reduce((a,r)=>a+(parseFloat(String(r.custo||'').replace(',','.'))||0),0);
  if(custo>0)ins.push({i:II.gasto,t:'Gasto em 30 dias',x:`Você registrou <strong>R$ ${custo.toFixed(2).replace('.',',')}</strong> em uso no último mês. Sem julgamento — só informação.`});
  const fiss=gFs().filter(f=>f.data>=corte).length;
  if(fiss>0)ins.push({i:II.res,t:'Resistências no mês',x:`Você atravessou <strong>${fiss} fissura${fiss>1?'s':''}</strong> sem usar nos últimos 30 dias. Isso é capacidade real e crescente.`});
  const chart=distBars(regs.map(r=>r.substancia),'Substâncias · 30 dias')+distBars(regs.map(r=>r.emoLabel),'Emoções · 30 dias');
  const cards=ins.slice(0,5).map(n=>`<div class="insc"><div class="insci">${n.i}</div><div><div class="insct">${n.t}</div><div class="inscx">${n.x}</div></div></div>`).join('');
  const porSub=insightsPorSub(regs);
  const full=chart+porSub+cards||'<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);padding:0 18px 4px">Continue registrando para gerar insights.</div>';
  if(isPremium()){
    c.classList.remove('premgate','locked');c.innerHTML=full;
  }else{
    c.classList.add('premgate','locked');
    c.innerHTML=`<div class="premgate-body">${full}</div>`+premOverlayHTML('Insights avançados','Veja seus padrões em gráficos e descubra o que mais se repete — disponível no premium.');
  }
}

/* ══════════ v6: SURFAR A ONDA ══════════ */
let _ondaT=null,_ondaSeg=0;
const ONDA_TOTAL=20*60;
const ONDA_MSGS=[
  [0,'A vontade é uma onda. Ela sobe, atinge o pico e desce. Você só precisa ficar na prancha.'],
  [120,'Os primeiros minutos são os mais intensos. Respire fundo. Você está no pico agora.'],
  [300,'5 minutos. A intensidade já começou a cair, mesmo que não pareça. Continue.'],
  [600,'Metade do caminho. O que você está sentindo no corpo agora? Só observe.'],
  [900,'15 minutos. A onda está quebrando. Você está mais perto do fim do que do começo.'],
  [1080,'Quase lá. Olhe para trás: você atravessou quase 20 minutos. Isso é força real.'],
];
function iniciarOnda(){_ondaSeg=0;showV('vonda');clearInterval(_ondaT);_ondaT=setInterval(ondaTick,1000);ondaRender();}
function ondaTick(){
  _ondaSeg++;
  if(_ondaSeg>=ONDA_TOTAL){pararOnda(true);return;}
  if(_ondaSeg%300===0&&_ondaSeg<ONDA_TOTAL){document.getElementById('onda-ck').classList.add('on');vib(20);}
  ondaRender();
}
function ondaRender(){
  const rest=ONDA_TOTAL-_ondaSeg;
  const m=String(Math.floor(rest/60)).padStart(2,'0'),sg=String(rest%60).padStart(2,'0');
  document.getElementById('onda-t').textContent=m+':'+sg;
  document.getElementById('onda-fill').style.width=(_ondaSeg/ONDA_TOTAL*100)+'%';
  const msg=ONDA_MSGS.filter(x=>x[0]<=_ondaSeg).pop();
  document.getElementById('onda-f').textContent=msg[1];
}
function ondaCk(nivel){
  document.getElementById('onda-ck').classList.remove('on');
  if(nivel===1){toast('💚 A onda está passando. Continue até o fim se quiser.');}
  else if(nivel===3){toast('🔥 Forte ainda — normal. Respire. Ela VAI descer.');}
  else toast('〰️ No caminho. Continue na prancha.');
}
function pararOnda(completou=false){
  clearInterval(_ondaT);_ondaT=null;
  showV('vapp');
  if(completou){vib([30,50,30]);confete();toast('🏆 20 minutos! Você surfou a onda inteira.');setTimeout(()=>openMod('mfiss'),900);}
}

/* ══════════ v6: PIN LOCK ══════════ */
const gPin=()=>ls('dr_pin_'+uid());
let _lockBuf='',_lockMode='check',_lockTmp='';
function maybeLock(){if(gPin()){_lockBuf='';_lockMode='check';document.getElementById('lock-msg').textContent='Digite seu PIN';lockDots();document.getElementById('vlock').classList.add('on');}}
let _lockShow=false;
function togLockShow(btn){_lockShow=!_lockShow;btn.innerHTML=icon(_lockShow?'pw-eyeoff':'pw-eye');document.getElementById('lock-dots').classList.toggle('showing',_lockShow);lockDots();}
function lockDots(){document.querySelectorAll('#lock-dots .lockdot').forEach((d,i)=>{const filled=i<_lockBuf.length;d.classList.toggle('full',filled);d.textContent=(_lockShow&&filled)?_lockBuf[i]:'';});}
function lockKey(n){
  if(_lockBuf.length>=4)return;
  _lockBuf+=n;vib(6);lockDots();
  if(_lockBuf.length===4)setTimeout(lockEval,180);
}
function lockDel(){_lockBuf=_lockBuf.slice(0,-1);lockDots();}
function lockEval(){
  if(_lockMode==='check'){
    if(btoa(_lockBuf)===gPin()){document.getElementById('vlock').classList.remove('on');vib(12);}
    else{vib([40,40,40]);document.getElementById('lock-msg').textContent='PIN incorreto. Tente de novo.';shk(document.getElementById('lock-dots'));_lockBuf='';lockDots();}
  } else if(_lockMode==='set1'){
    _lockTmp=_lockBuf;_lockBuf='';lockDots();_lockMode='set2';
    document.getElementById('lock-msg').textContent='Repita o PIN para confirmar';
  } else if(_lockMode==='set2'){
    if(_lockBuf===_lockTmp){ls('dr_pin_'+uid(),btoa(_lockBuf));document.getElementById('vlock').classList.remove('on');toast('🔒 PIN ativado!');renderCfg();}
    else{vib([40,40,40]);document.getElementById('lock-msg').textContent='Não bateu. Comece de novo.';_lockMode='set1';_lockTmp='';shk(document.getElementById('lock-dots'));}
    _lockBuf='';lockDots();
  }
}
function cfgPin(){
  if(gPin()){if(confirm('Remover o PIN de bloqueio?')){ls('dr_pin_'+uid(),null);localStorage.removeItem('dr_pin_'+uid());toast('PIN removido.');renderCfg();}return;}
  _lockBuf='';_lockTmp='';_lockMode='set1';lockDots();
  document.getElementById('lock-msg').textContent='Crie um PIN de 4 dígitos';
  document.getElementById('vlock').classList.add('on');
}

/* ══════════ v6: BACKUP / RESTORE ══════════ */
function backupJSON(){
  const keys=Object.keys(localStorage).filter(k=>k.startsWith('dr_'));
  const data={app:'dichava.app',versao:6,exportado:new Date().toISOString(),dados:{}};
  keys.forEach(k=>data.dados[k]=localStorage.getItem(k));
  const blob=new Blob([JSON.stringify(data,null,1)],{type:'application/json'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='dichavard-backup-'+hoje()+'.json';a.click();URL.revokeObjectURL(a.href);
  toast('💾 Backup salvo! Guarde o arquivo em local seguro.');
}
function restoreJSON(inp){
  const f=inp.files[0];if(!f)return;
  const r=new FileReader();
  r.onload=()=>{
    try{
      const d=JSON.parse(r.result);
      if((d.app!=='dichava.app'&&d.app!=='dichava.app')||!d.dados)throw 0;
      if(!confirm('Restaurar backup de '+(d.exportado?d.exportado.split('T')[0]:'?')+'? Os dados atuais serão substituídos.'))return;
      Object.entries(d.dados).forEach(([k,v])=>localStorage.setItem(k,v));
      toast('📥 Backup restaurado!');setTimeout(()=>location.reload(),900);
    }catch{toast('⚠️ Arquivo de backup inválido.');}
  };
  r.readAsText(f);inp.value='';
}

/* ══════════ v6: TABELA DE INTERAÇÕES (dados TripSit) ══════════ */
const CMB_SUBS=['Álcool','Cannabis','Tabaco','Cocaína / Crack','MDMA','LSD','Cogumelo','Ketamina','Opioide','Benzodiaz.','Cafeína'];
// classificação farmacológica e dados de dosagem (baseado em TripSit / PsychonautWiki — apenas redução de danos)
const SUB_INFO={
  'Álcool':{cls:'Depressor',vias:[{via:'Oral',un:'doses',leve:'1-2',comum:'3-4',forte:'5-7',pesada:'8+',inicio:'10-30 min',dur:'1-3 h',res:'6-24 h (ressaca)'}],aviso:'Uma "dose" ≈ uma lata de cerveja, uma taça de vinho ou um drinque destilado. Beba água entre as doses.'},
  'Cannabis':{cls:'Depressor / Psicodélico leve',vias:[{via:'Fumada',un:'',leve:'1-2 tragadas',comum:'3-5 tragadas',forte:'várias',pesada:'—',inicio:'segundos a min',dur:'1-3 h',res:'2-6 h'},{via:'Comestível',un:'mg THC',leve:'2,5-5',comum:'5-15',forte:'15-30',pesada:'30+',inicio:'30 min-2 h',dur:'4-8 h',res:'até 12 h'}],aviso:'Comestível demora a fazer efeito: não repita a dose por impaciência. Espere pelo menos 2 horas.'},
  'Tabaco':{cls:'Estimulante',vias:[{via:'Fumado',un:'',leve:'1 tragada',comum:'1 cigarro',forte:'—',pesada:'—',inicio:'segundos',dur:'5-30 min',res:'—'}],aviso:'Nicotina cria dependência rápida. Combinar com outras substâncias aumenta o consumo.'},
  'Cocaína / Crack':{cls:'Estimulante',vias:[{via:'Nasal',un:'mg',leve:'15-30',comum:'30-60',forte:'60-90',pesada:'90+',inicio:'1-5 min',dur:'15-30 min',res:'1-2 h'}],aviso:'O efeito curto leva à redosagem. Espaçar doses reduz a sobrecarga no coração. Pureza muito variável.'},
  'MDMA':{cls:'Estimulante / Empatógeno',vias:[{via:'Oral',un:'mg',leve:'40-75',comum:'75-125',forte:'125-180',pesada:'180+',inicio:'30-60 min',dur:'3-5 h',res:'1-3 dias'}],aviso:'Dose comum ≈ 1,5 mg por kg de peso. Hidrate com moderação (≈ 500 ml/h) e evite superaquecer. Não redose mais que metade da dose inicial.'},
  'LSD':{cls:'Psicodélico',vias:[{via:'Oral',un:'µg',leve:'25-75',comum:'75-150',forte:'150-300',pesada:'300+',inicio:'30-90 min',dur:'8-12 h',res:'2-5 h'}],aviso:'Dose muito difícil de medir em "selos". Set e setting (estado emocional e ambiente) importam tanto quanto a dose.'},
  'Cogumelo':{cls:'Psicodélico',vias:[{via:'Oral',un:'g secos',leve:'0,25-1',comum:'1-2,5',forte:'2,5-5',pesada:'5+',inicio:'20-60 min',dur:'4-6 h',res:'2-4 h'}],aviso:'A potência varia muito entre espécies e exemplares. Comece baixo, especialmente em material desconhecido.'},
  'Ketamina':{cls:'Dissociativo',vias:[{via:'Nasal',un:'mg',leve:'20-50',comum:'50-100',forte:'100-150',pesada:'150+ (k-hole)',inicio:'5-15 min',dur:'45-90 min',res:'1-3 h'}],aviso:'Doses altas levam ao "k-hole" (imobilidade dissociativa). Use sentado/deitado em local seguro. Risco de vômito.'},
  'Opioide':{cls:'Depressor',vias:[{via:'Varia',un:'',leve:'—',comum:'—',forte:'—',pesada:'—',inicio:'min a 1 h',dur:'3-6 h',res:'horas'}],aviso:'Potência altíssima e variável (especialmente fentanil). Risco de depressão respiratória. Tenha naloxona por perto e nunca use sozinho(a).'},
  'Benzodiaz.':{cls:'Depressor',vias:[{via:'Oral',un:'',leve:'—',comum:'—',forte:'—',pesada:'—',inicio:'15-60 min',dur:'4-12 h',res:'até 24 h'}],aviso:'Dose varia muito conforme o tipo. Causa amnésia: anote o que tomou. Não combine com álcool ou opioides.'},
  'Cafeína':{cls:'Estimulante',vias:[{via:'Oral',un:'mg',leve:'20-100',comum:'100-200',forte:'200-400',pesada:'400+',inicio:'10-45 min',dur:'3-6 h',res:'até 12 h'}],aviso:'Um café ≈ 80-120 mg. Acima de 400 mg/dia: ansiedade, tremor e taquicardia. Energéticos somam bastante.'},
};
const CMB_ALERTA={
  'Álcool|Ketamina':'Vômito com inconsciência, parada respiratória.',
  'Álcool|Benzodiaz.':'Apagão, depressão respiratória, amnésia.',
  'Álcool|Opioide':'Respiração lenta ou que para, lábios azulados.',
  'Álcool|Cocaína / Crack':'Dor no peito, palpitação, dano hepático (cocaetileno).',
  'Álcool|Cannabis':'Náusea intensa, tontura, "green out" (branco).',
  'Álcool|MDMA':'Desidratação, superaquecimento mascarado.',
  'Cocaína / Crack|Opioide':'Overdose silenciosa — o estimulante esconde a depressão respiratória.',
  'Cocaína / Crack|MDMA':'Taquicardia, hipertensão, dor no peito.',
  'Cocaína / Crack|Ketamina':'Pressão alta, batimentos acelerados.',
  'Ketamina|Opioide':'Sedação profunda, parada respiratória.',
  'Ketamina|Benzodiaz.':'Inconsciência com risco de aspirar vômito.',
  'Opioide|Benzodiaz.':'Depressão respiratória — combinação central em overdoses.',
  'Cannabis|LSD':'Ansiedade intensa, pânico, reativação do pico.',
  'MDMA|LSD':'Sobrecarga sensorial; reduza as duas doses.',
  'MDMA|Cocaína / Crack':'Coração sobrecarregado, superaquecimento.',
  'Cafeína|Cocaína / Crack':'Ansiedade, taquicardia, pressão alta.',
  'Cafeína|Álcool':'Você bebe mais do que percebe — embriaguez mascarada.',
};
const CMB_NIVEIS={
  P:{t:'🔴 PERIGOSO',cor:'#C62828',bg:'#FFEBEE',x:'Combinação de altíssimo risco, com potencial de morte. Evite sempre.'},
  I:{t:'🟠 INSEGURO',cor:'#EA580C',bg:'#FFF7ED',x:'Alto risco de dano físico. Reações imprevisíveis.'},
  C:{t:'🟡 CAUTELA',cor:'#795548',bg:'#FFF9C4',x:'Risco moderado. Se for combinar, reduza as doses e tenha alguém por perto.'},
  B:{t:'🟢 BAIXO RISCO',cor:'#2E7D32',bg:'#E8F5E9',x:'Risco físico relativamente baixo, mas efeitos somados ainda pedem atenção.'},
  S:{t:'🟣 SINERGIA',cor:'#6B45C4',bg:'#F5F3FF',x:'Uma potencializa a outra — a experiência fica mais intensa e imprevisível. Doses menores.'},
  N:{t:'⚪ SEM DADOS',cor:'#666',bg:'#F5F5F0',x:'Sem informação confiável. Trate como risco desconhecido e pesquise em combo.tripsit.me.'},
};
const CMB_NOTAS={
  'Álcool|Ketamina':'Ambos deprimem o sistema nervoso: risco alto de apagar, vomitar inconsciente e aspirar.',
  'Álcool|Benzodiaz.':'Depressores somados: perda de consciência, depressão respiratória e amnésia. Combinação presente em muitas mortes.',
  'Álcool|Opioide':'Depressão respiratória severa. Uma das combinações mais letais que existem.',
  'Álcool|Cocaína / Crack':'O fígado produz cocaetileno, mais cardiotóxico que a cocaína sozinha.',
  'Álcool|Cannabis':'Álcool antes da cannabis intensifica muito o efeito: náusea e "branco" (green out).',
  'Álcool|MDMA':'Desidrata e mascara sinais de superaquecimento. Hidrate e modere o álcool.',
  'Cocaína / Crack|Opioide':'Estimulante mascara a depressão respiratória do opioide. Overdose silenciosa.',
  'Cocaína / Crack|MDMA':'Sobrecarga cardiovascular: taquicardia, hipertensão e vasoconstrição somadas.',
  'Cocaína / Crack|Ketamina':'Pressão e frequência cardíaca sobem; julgamento despenca.',
  'Ketamina|Opioide':'Sedação somada com risco real de parada respiratória.',
  'Ketamina|Benzodiaz.':'Sedação profunda, ataxia e risco de inconsciência com aspiração de vômito.',
  'Opioide|Benzodiaz.':'Depressão respiratória multiplicada. Combinação central nas mortes por overdose.',
  'Cannabis|LSD':'Cannabis potencializa psicodélicos de forma forte e imprevisível, podendo reativar o pico.',
  'Cannabis|Cogumelo':'Mesma sinergia imprevisível: pode intensificar muito ou gerar ansiedade.',
  'MDMA|LSD':'O "candyflip". Sinergia intensa: reduza a dose das duas.',
  'MDMA|Cogumelo':'Sinergia intensa ("hippieflip"). Doses menores e ambiente seguro.',
  'MDMA|Benzodiaz.':'Benzo reduz a estimulação — usado até em manejo de crises. Atenção à sedação posterior.',
  'MDMA|Opioide':'Mistura estimulante+depressor confunde o corpo e mascara sinais de overdose.',
  'LSD|Cogumelo':'Efeitos somam-se; tolerância cruzada torna doses difíceis de calcular.',
  'Cafeína|Cocaína / Crack':'Estimulação dupla: ansiedade, taquicardia e pressão alta.',
  'Cafeína|MDMA':'Aumenta a estimulação e o risco de superaquecimento.',
  'Cafeína|Álcool':'Cafeína mascara a embriaguez — você bebe mais do que percebe.',
};
const CMB_MAP={
  'Álcool|Cannabis':'C','Álcool|Tabaco':'B','Álcool|Cocaína / Crack':'I','Álcool|MDMA':'C','Álcool|LSD':'C','Álcool|Cogumelo':'C','Álcool|Ketamina':'P','Álcool|Opioide':'P','Álcool|Benzodiaz.':'P','Álcool|Cafeína':'C',
  'Cannabis|Tabaco':'B','Cannabis|Cocaína / Crack':'C','Cannabis|MDMA':'S','Cannabis|LSD':'S','Cannabis|Cogumelo':'S','Cannabis|Ketamina':'C','Cannabis|Opioide':'C','Cannabis|Benzodiaz.':'C','Cannabis|Cafeína':'B',
  'Tabaco|Cocaína / Crack':'C','Tabaco|MDMA':'B','Tabaco|LSD':'B','Tabaco|Cogumelo':'B','Tabaco|Ketamina':'B','Tabaco|Opioide':'B','Tabaco|Benzodiaz.':'B','Tabaco|Cafeína':'B',
  'Cocaína / Crack|MDMA':'I','Cocaína / Crack|LSD':'C','Cocaína / Crack|Cogumelo':'C','Cocaína / Crack|Ketamina':'I','Cocaína / Crack|Opioide':'P','Cocaína / Crack|Benzodiaz.':'C','Cocaína / Crack|Cafeína':'I',
  'MDMA|LSD':'S','MDMA|Cogumelo':'S','MDMA|Ketamina':'C','MDMA|Opioide':'I','MDMA|Benzodiaz.':'B','MDMA|Cafeína':'C',
  'LSD|Cogumelo':'S','LSD|Ketamina':'C','LSD|Opioide':'C','LSD|Benzodiaz.':'B','LSD|Cafeína':'C',
  'Cogumelo|Ketamina':'C','Cogumelo|Opioide':'C','Cogumelo|Benzodiaz.':'B','Cogumelo|Cafeína':'C',
  'Ketamina|Opioide':'P','Ketamina|Benzodiaz.':'I','Ketamina|Cafeína':'N',
  'Opioide|Benzodiaz.':'P','Opioide|Cafeína':'N',
  'Benzodiaz.|Cafeína':'N',
};
let _cmbPick=[];
function _cmbTheme(s){return DZ_THEME[s]||{emo:'✨',cor:'#888'};}
function renderCmbLegend(){
  const el=document.getElementById('cmb-legend');if(!el)return;
  const ord=['P','I','C','S','B','N'];
  el.innerHTML='<div class="cmb-lg-t">Como ler as cores</div>'+ord.map(function(k){const n=CMB_NIVEIS[k];const lab=n.t.replace(/^[^\s]+\s/,'');return '<span class="cmb-lg" style="--c:'+n.cor+'">'+n.t.split(' ')[0]+' '+lab+'</span>';}).join('');
}
function renderCmbSlots(){
  for(let i=0;i<2;i++){
    const el=document.getElementById('cmb-slot'+i);if(!el)continue;
    const s=_cmbPick[i];
    if(s){const th=_cmbTheme(s);el.classList.add('filled');el.style.setProperty('--c',th.cor);el.innerHTML='<span class="cmb-slot-x">✕</span><span class="cmb-slot-e">'+(_doseIcon(s)||th.emo)+'</span><span class="cmb-slot-n">'+esc(s)+'</span>';}
    else{el.classList.remove('filled');el.style.removeProperty('--c');el.innerHTML='<span class="cmb-slot-q">?</span><span class="cmb-slot-lbl">'+(i===0?'1ª substância':'2ª substância')+'</span>';}
  }
}
function renderCmbGrid(){
  const el=document.getElementById('cmb-grid');if(!el)return;
  el.innerHTML=CMB_SUBS.map(function(s){const th=_cmbTheme(s);const on=_cmbPick.indexOf(s)>=0;return '<button type="button" class="cmb-tile'+(on?' on':'')+'" style="--c:'+th.cor+'" onclick="cmbTileTap(\''+s.replace(/'/g,"\\'")+'\')"><span class="cmb-tile-ic">'+(_doseIcon(s)||th.emo)+'</span><span class="cmb-tile-n">'+esc(s.replace(' / Crack',''))+'</span></button>';}).join('');
}
function _cmbSync(){
  const sa=document.getElementById('cmb-a'),sb=document.getElementById('cmb-b');
  sa.value=_cmbPick[0]||'';sb.value=_cmbPick[1]||'';
  renderCmbSlots();renderCmbGrid();
  const leg=document.getElementById('cmb-legend'),res=document.getElementById('cmb-res');
  if(_cmbPick.length>=2){if(leg)leg.style.display='none';calcCombo();try{sfx('tap');}catch(e){}setTimeout(function(){if(res)res.scrollIntoView({behavior:'smooth',block:'nearest'});},90);}
  else{if(leg)leg.style.display='';if(res)res.innerHTML='';}
}
function cmbTileTap(s){
  vib(6);const i=_cmbPick.indexOf(s);
  if(i>=0){_cmbPick.splice(i,1);}                 // já escolhida → tira
  else{if(_cmbPick.length>=2)_cmbPick.shift();_cmbPick.push(s);}  // senão adiciona (máx 2)
  _cmbSync();
}
function cmbSlotTap(i){if(_cmbPick[i]){vib(6);_cmbPick.splice(i,1);_cmbSync();}}
function openCombo(){
  const sa=document.getElementById('cmb-a'),sb=document.getElementById('cmb-b');
  if(sa.options.length<=1){CMB_SUBS.forEach(x=>{sa.add(new Option(x,x));sb.add(new Option(x,x));});}
  _cmbPick=[];sa.value='';sb.value='';
  document.getElementById('cmb-res').innerHTML='';
  renderCmbLegend();_cmbSync();
  openMod('mcombo');
}
const DZ_THEME={
  'Álcool':{k:'depre',cor:'#5B8DEF',emo:'🌙',bg:['#dbe9ff','#b9d3ff']},
  'Cannabis':{k:'erva',cor:'#4CAF5A',emo:'🌿',bg:['#dcf3df','#b9e6c0']},
  'Tabaco':{k:'estim',cor:'#C2700A',emo:'🚬',bg:['#f6e4c8','#ecd0a3']},
  'Cocaína / Crack':{k:'estim',cor:'#F0584A',emo:'⚡',bg:['#ffe0db','#ffc4bb']},
  'MDMA':{k:'empat',cor:'#EC5B95',emo:'💗',bg:['#ffdcec','#ffbcd9']},
  'LSD':{k:'psico',cor:'#9B5DE5',emo:'🔮',bg:['#ece0ff','#d6bdff']},
  'Cogumelo':{k:'psico',cor:'#8D6E63',emo:'🍄',bg:['#ece2db','#dbc8bd']},
  'Ketamina':{k:'dissoc',cor:'#2BB3A3',emo:'🌀',bg:['#d3f4ef','#b0e8e0']},
  'Opioide':{k:'depre',cor:'#7E57C2',emo:'⚠️',bg:['#e6ddf5','#cdbceb']},
  'Benzodiaz.':{k:'depre',cor:'#5C6BC0',emo:'💤',bg:['#dde1f7','#c3cbef']},
  'Cafeína':{k:'estim',cor:'#A1887F',emo:'☕',bg:['#ece4df','#d8c9c1']}
};
function _doseIcon(sub){
  const m={'Álcool':'alcool','Cannabis':'cannabis','Tabaco':'tabaco','Cocaína / Crack':'cocaina','MDMA':'mdma','LSD':'lsd','Cogumelo':'cogumelo','Ketamina':'ketamina','Opioide':'opioide','Benzodiaz.':'benzo','Cafeína':'cafeina'};
  const k=m[sub];return (k&&SUBICONS[k])?SUBICONS[k]:'';
}
function _doseTable(sub){
  const info=SUB_INFO[sub];if(!info)return'';
  const th=DZ_THEME[sub]||{k:'neutro',cor:'#888',emo:'✨',bg:['#eee','#ddd']};
  const ic=_doseIcon(sub);
  let h=`<div class="pkc pkc-${th.k}" style="--pkc:${th.cor}">`;
  h+=`<div class="pkc-top"><span class="pkc-stage">Substância</span><span class="pkc-name">${esc(sub)}</span><span class="pkc-type">${th.emo}</span></div>`;
  h+=`<div class="pkc-art" style="background:linear-gradient(${th.bg[1]},${th.bg[1]})"><div class="pkc-art-in">${ic||'<span style=\"font-size:calc(54px*var(--fz,1))\">'+th.emo+'</span>'}</div></div>`;
  h+=`<div class="pkc-cls">${esc(info.cls)}</div>`;
  h+=`<div class="pkc-body">`;
  info.vias.forEach(v=>{
    h+=`<div class="pkc-via">${esc(v.via)}${v.un?` <span class="pkc-un">(${esc(v.un)})</span>`:''}</div>`;
    if(v.leve!=='—'){
      h+=`<div class="pkc-atks">
        <div class="pkc-atk s-leve"><span class="pkc-atk-n">Leve</span><span class="pkc-atk-v">${esc(v.leve)}</span></div>
        <div class="pkc-atk s-comum"><span class="pkc-atk-n">Comum</span><span class="pkc-atk-v">${esc(v.comum)}</span></div>
        <div class="pkc-atk s-forte"><span class="pkc-atk-n">Forte</span><span class="pkc-atk-v">${esc(v.forte)}</span></div>
        <div class="pkc-atk s-pesada"><span class="pkc-atk-n">Pesada</span><span class="pkc-atk-v">${esc(v.pesada)}</span></div>
      </div>`;
    } else {
      h+=`<div class="pkc-novar">Dose muito variável — sem faixa segura definida.</div>`;
    }
    h+=`<div class="pkc-stats"><div><small>⏱️ Início</small><b>${esc(v.inicio)}</b></div><div><small>⏳ Duração</small><b>${esc(v.dur)}</b></div>${v.res&&v.res!=='—'?`<div><small>🌙 Resíduo</small><b>${esc(v.res)}</b></div>`:''}</div>`;
  });
  h+=`</div>`;
  if(info.aviso)h+=`<div class="pkc-flavor">💡 ${esc(info.aviso)}</div>`;
  h+=`<div class="pkc-warn">⚠️ Faixas aproximadas (TripSit/PsychonautWiki) — não validadas clinicamente. RD, não prescrição.</div>`;
  h+=`</div>`;
  return h;
}
function _doseCard(sub){
  const info=SUB_INFO[sub];if(!info)return'';
  const th=DZ_THEME[sub]||{cor:'#888',emo:'✨'};
  const ic=_doseIcon(sub);
  return `<div class="dzc"><button type="button" class="dzc-btn" style="--pkc:${th.cor}" onclick="dzToggle(this)">
    <span class="dzc-ic">${ic||th.emo}</span>
    <span class="dzc-txt"><b>${esc(sub)}</b><small>${esc(info.cls)}</small></span>
    <span class="dzc-act">ver doses <i>▼</i></span>
  </button><div class="dzc-full">${_doseTable(sub)}</div></div>`;
}
function dzToggle(btn){const c=btn.closest('.dzc');if(!c)return;c.classList.toggle('open');vib(6);}
function calcCombo(){
  const a=document.getElementById('cmb-a').value,b=document.getElementById('cmb-b').value;
  const res=document.getElementById('cmb-res');
  if(!a||!b){res.innerHTML='';return;}
  vib(8);
  const ca=SUB_INFO[a]?SUB_INFO[a].cls:'',cb=SUB_INFO[b]?SUB_INFO[b].cls:'';
  if(a===b){
    res.innerHTML=`<div class="cmb-head" style="border-color:#999;background:var(--cin)">
      <div class="cmb-badge" style="background:#999">MESMA</div>
      <div class="cmb-tt">${esc(a)} + ${esc(a)}</div>
      <div class="cmb-tx">Atenção à <strong>redosagem</strong>: somar doses da mesma substância aumenta o risco de forma não-linear. O efeito não dobra — o risco, sim.</div>
    </div>`+`<div class="dz-stack">${_doseCard(a)}</div>`;
    return;
  }
  const k1=a+'|'+b,k2=b+'|'+a;
  const nv=CMB_MAP[k1]||CMB_MAP[k2]||'N';
  const n=CMB_NIVEIS[nv];
  const nota=CMB_NOTAS[k1]||CMB_NOTAS[k2]||'';
  const alerta=CMB_ALERTA[k1]||CMB_ALERTA[k2]||'';
  const badge=n.t.replace(/^[^\s]+\s/,'');
  let h=`<div class="cmb-head" style="border-color:${n.cor};background:${n.bg}">
    <div class="cmb-subs"><span class="cmb-cls">${esc(a)}<small>${esc(ca)}</small></span><span class="cmb-plus">+</span><span class="cmb-cls">${esc(b)}<small>${esc(cb)}</small></span></div>
    <div class="cmb-badge" style="background:${n.cor}">${esc(badge)}</div>
    <div class="cmb-tx" style="color:${n.cor}">${esc(n.x)}</div>`;
  if(nota)h+=`<div class="cmb-obs"><strong>Nessa combinação:</strong> ${esc(nota)}</div>`;
  if(alerta)h+=`<div class="cmb-alert"><strong><span class="tic">${icon('mix-flag')}</span> Sinais de alerta:</strong> ${esc(alerta)}</div>`;
  h+=`</div>`;
  // cartas de dosagem das duas (expansíveis)
  h+=`<div class="dz-stack">${_doseCard(a)}${_doseCard(b)}</div>`;
  res.innerHTML=h;
}

/* ── FAQ CHAT ── */
const FAQ_CATS={mix:{l:'Combinações',i:'⚗️'},efeitos:{l:'Efeitos & duração',i:'⏳'},alerta:{l:'Sinais de alerta',i:'🚨'},seguranca:{l:'Uso mais seguro',i:'🛡️'},corpo:{l:'Corpo & saúde',i:'🩺'},dependencia:{l:'Dependência & recaída',i:'🔁'},legal:{l:'Direitos & exames',i:'⚖️'}};
const FAQ_DATA=[
  {c:'mix',q:'Posso misturar álcool e maconha?',a:'É uma das combinações mais comuns, mas álcool antes da cannabis costuma intensificar muito o efeito — náusea, tontura e o famoso "branco" (green out) são frequentes. Se for combinar, vá com calma: menos álcool, cannabis com THC mais baixo, e espere para sentir o efeito antes de repetir qualquer um dos dois.'},
  {c:'mix',q:'Cocaína e álcool juntos, que cuidados tomar?',a:'O fígado transforma essa combinação em <strong>cocaetileno</strong>, uma substância mais cardiotóxica que a cocaína isolada — sobrecarrega ainda mais o coração. Hidrate-se, evite repetir doses de cocaína para "compensar" o álcool, e fique atento a dor no peito, palpitação forte ou falta de ar — nesses casos, procure ajuda.'},
  {c:'mix',q:'MDMA com antidepressivo (ISRS) — pode?',a:'ISRS (ex: sertralina, fluoxetina) costumam reduzir bastante o efeito do MDMA, porque ocupam os receptores que o MDMA usaria. Já com <strong>IMAO</strong> (um tipo mais raro de antidepressivo), a combinação é perigosa e pode causar síndrome serotoninérgica — risco real de vida. Na dúvida sobre seu medicamento, pesquise antes ou converse com seu prescritor.'},
  {c:'mix',q:'Posso usar benzodiazepínico para "descer" de um estimulante?',a:'É uma prática comum, mas tem riscos: sedação inesperada, esquecimento de quanto você tomou e repetição da dose, além de criar um padrão de dependência cruzada. Se usar, prefira doses baixas, evite combinar com álcool no mesmo momento e não use sozinho(a) — a sedação pode mascarar outros sinais de alerta.'},
  {c:'mix',q:'Álcool com energético/cafeína, o que muda?',a:'A cafeína te mantém "ligado(a)" e mascara a sensação de embriaguez, então é comum beber mais álcool do que perceberia normalmente — sem reduzir o quanto seu corpo está, de fato, intoxicado. Também soma estimulação cardiovascular. Controle pela quantidade de álcool, não pela sensação de estar "acordado(a)".'},
  {c:'mix',q:'LSD e cannabis combinam?',a:'Cannabis pode potencializar muito o efeito do LSD, de forma imprevisível — pode intensificar visuais e introspecção, mas também aumentar bastante a ansiedade ou reativar o pico ("re-trip"). Se for combinar, espere o LSD assentar primeiro e use doses bem pequenas de cannabis.'},
  {c:'efeitos',q:'Quanto tempo dura o efeito do MDMA?',a:'O efeito costuma começar em 30-60 min, atinge o pico em 1-2h e dura no total cerca de 3-5h, com uma "descida" gradual depois. Os dias seguintes (1-3 dias) costumam vir acompanhados de cansaço, baixa de humor e dificuldade de concentração — é o conhecido "blue Tuesday". Hidratação, sono e alimentação ajudam na recuperação.'},
  {c:'efeitos',q:'Quanto tempo dura uma viagem de LSD?',a:'Geralmente 8-12 horas, com pico entre a 2ª e a 5ª hora. É um tempo longo — planeje seu dia, ambiente (setting) e estado emocional (set) antes de começar, e evite compromissos durante esse período.'},
  {c:'efeitos',q:'Qual a diferença entre fumar e ingerir cannabis (comestíveis)?',a:'Fumada, a cannabis faz efeito em minutos e dura cerca de 1-3h, sendo mais fácil dosar. Ingerida, o efeito demora 30min-2h para começar, mas pode durar 4-8h e ser muito mais intenso — o erro mais comum é repetir a dose por impaciência, achando que "não fez efeito". Regra de ouro: espere pelo menos 2h antes de considerar tomar mais.'},
  {c:'efeitos',q:'Quanto tempo a cocaína fica no organismo (e detectável)?',a:'O efeito psicoativo dura cerca de 20-30min (cheirada), o que leva muita gente a repetir doses seguidas. Já a substância pode ser detectada em exames por 2-4 dias (urina) e em alguns casos mais. Repetir doses em curto intervalo aumenta muito a sobrecarga cardiovascular — não é só "a mesma dose de novo".'},
  {c:'efeitos',q:'O que é tolerância e por que ela muda os riscos?',a:'Tolerância é quando seu corpo passa a precisar de mais substância para sentir o mesmo efeito. O problema é que a tolerância a diferentes efeitos não cresce no mesmo ritmo — por exemplo, com opioides a tolerância ao "barato" aumenta mais rápido do que a tolerância à depressão respiratória, o que é parte do motivo de overdoses acontecerem em pessoas que "sempre usaram aquela dose".'},
  {c:'efeitos',q:'Como é a "descida" (comedown) e o que ajuda?',a:'Depois do efeito de estimulantes ou MDMA é comum sentir cansaço extremo, irritabilidade, tristeza ou ansiedade por até alguns dias — o cérebro está repondo neurotransmissores. Sono, água, comida de verdade (não só carboidrato), luz solar e companhia de pessoas de confiança ajudam bastante. Se a tristeza for muito intensa ou persistir, vale conversar com alguém de confiança ou buscar apoio profissional.'},
  {c:'alerta',q:'Quais são os sinais de overdose de opioides?',a:'Respiração muito lenta, superficial ou que para; lábios/unhas arroxeados ou azulados; pele fria e pálida; a pessoa não responde a estímulos (chamar pelo nome, beliscar). Isso é uma <strong>emergência médica</strong>: ligue para o SAMU (192) imediatamente, coloque a pessoa de lado (posição lateral de segurança) e, se houver naloxona disponível, use-a.'},
  {c:'alerta',q:'Como saber se é uma bad trip e o que fazer?',a:'Sinais incluem pânico intenso, paranoia, sensação de estar "preso" na experiência ou de que algo terrível vai acontecer. O primeiro passo é mudar o ambiente: lugar calmo, com pouca luz e ruído, e alguém de confiança por perto que lembre a pessoa de que é a substância agindo e que vai passar. A respiração guiada do app pode ajudar. Se houver risco físico (autolesão, comportamento muito desorganizado), procure ajuda médica.'},
  {c:'alerta',q:'Quando devo procurar ajuda médica de emergência?',a:'Procure ajuda imediatamente se houver: perda de consciência, convulsão, dor no peito, dificuldade para respirar, febre muito alta (superaquecimento), vômito enquanto inconsciente, ou pensamento de se machucar. Em qualquer dessas situações, ligue para o <strong>SAMU 192</strong>. Para apoio emocional em crise, o <strong>CVV 188</strong> atende 24h. O app também tem um modo de crise com ferramentas rápidas.'},
  {c:'alerta',q:'O que fazer se alguém perder a consciência depois de usar algo?',a:'1) Verifique a respiração. 2) Coloque a pessoa em posição lateral de segurança (de lado, com a cabeça apoiada), para evitar que vômito seja aspirado. 3) Ligue para o SAMU (192) e informe o que a pessoa usou, se souber — isso ajuda muito o atendimento. 4) Não deixe a pessoa sozinha até a ajuda chegar.'},
  {c:'alerta',q:'Como reconhecer hipertermia (superaquecimento)?',a:'Sinais incluem pele muito quente e seca (ou suor excessivo que para de repente), confusão mental, batimentos cardíacos muito acelerados e câimbras. É comum em uso de estimulantes em ambientes quentes/aglomerados, especialmente com pouca hidratação. Leve a pessoa para um local fresco, ofereça água em pequenos goles, ventile e procure ajuda médica se a confusão mental ou febre não melhorarem rápido.'},
  {c:'alerta',q:'Onde posso testar substâncias (kits de reagente)?',a:'Em algumas cidades brasileiras, organizações de redução de danos e Centros de Referência em Redução de Danos (CRR) distribuem kits de teste gratuitamente em eventos ou pontos fixos. Reagentes não garantem 100% de pureza, mas ajudam a identificar adulterantes perigosos. Buscar por "redução de danos" + sua cidade, ou projetos como Psicotropicus e Centro de Convivência É de Lei, é um bom ponto de partida.'},
  {c:'seguranca',q:'O que é redução de danos, afinal?',a:'É uma abordagem de saúde que parte de uma ideia simples: se a pessoa vai usar, que use da forma menos arriscada possível. Em vez de exigir abstinência como única opção, foca em <strong>reduzir os danos</strong> — testar substâncias, ajustar doses, hidratar, não usar sozinho(a), espaçar o uso. Cuidar de você não depende de você parar primeiro.'},
  {c:'seguranca',q:'Quais cuidados básicos antes de usar qualquer coisa?',a:'Alguns princípios que valem pra quase tudo: comece com <strong>dose baixa</strong> (especialmente material novo), não use sozinho(a), avise alguém de confiança, cuide do ambiente (set e setting), tenha água por perto, não dirija, e evite misturar. Pesquisar a substância antes — efeitos, duração, interações — já reduz muito risco.'},
  {c:'seguranca',q:'Por que dizem para "começar baixo e ir devagar"?',a:'Porque a pureza e a potência variam muito, e a resposta de cada corpo é diferente. Uma dose que foi tranquila para alguém pode ser demais para você. Começar com pouco e esperar o efeito completo antes de considerar mais reduz o risco de exagerar — é mais fácil tomar mais depois do que reverter uma dose alta.'},
  {c:'seguranca',q:'Como usar de forma mais segura se eu estiver sozinho(a)?',a:'O ideal é não usar sozinho(a). Se for inevitável, avise alguém de confiança por mensagem dizendo o que vai usar e combine um horário para se falarem. Deixe a porta destrancada para socorro, evite doses altas e tenha água e o telefone por perto.'},
  {c:'seguranca',q:'Vale a pena pesar as doses? Como?',a:'Para substâncias ativas em miligramas (como MDMA), uma balança de precisão (0,001 g) faz muita diferença — estimar "no olho" é uma das principais causas de overdose acidental. Para doses muito pequenas, diluir em líquido medido (volumetric dosing) é mais seguro que tentar pesar quantidades minúsculas.'},
  {c:'seguranca',q:'O que é set e setting?',a:'São dois fatores que moldam muito a experiência, principalmente com psicodélicos. <strong>Set</strong> é o seu estado interno: humor, expectativas, saúde mental. <strong>Setting</strong> é o ambiente: lugar, pessoas, som, segurança. Um bom set e setting reduz muito o risco de experiências difíceis. Evite usar em momentos de crise emocional ou em lugares inseguros.'},
  {c:'seguranca',q:'Posso dirigir depois de usar?',a:'Não. Praticamente todas as substâncias afetam reflexos, percepção e julgamento, mesmo quando você "se sente bem". Programe transporte (carona, app, transporte público) antes de usar. Além do risco de vida, dirigir alterado é crime.'},
  {c:'seguranca',q:'Como cuidar de um amigo que usou demais?',a:'Fique perto e mantenha a calma. Leve para um lugar tranquilo e arejado, ofereça água em pequenos goles, e converse para manter a pessoa consciente. Se houver vômito, vire de lado. Observe a respiração. Se surgir qualquer sinal grave (desmaio, respiração lenta, convulsão, dor no peito), chame o SAMU (192) sem hesitar.'},
  {c:'seguranca',q:'Hidratação: quanto de água é seguro?',a:'Tanto desidratar quanto beber água demais são perigosos — especialmente com MDMA. A referência geral é beber por volta de <strong>500 ml por hora</strong> se estiver dançando/suando, e menos se estiver parado(a). Beber litros de uma vez pode causar hiponatremia (sódio baixo), que é grave. Equilíbrio é a chave.'},
  {c:'seguranca',q:'Posso usar se estou tomando medicação psiquiátrica?',a:'Depende muito do medicamento e da substância — algumas combinações são inofensivas, outras perigosas (ISRS + MDMA reduz efeito; IMAO + vários é risco de vida). Não interrompa sua medicação por conta própria para usar — isso costuma ser mais arriscado. Pesquise a interação específica ou converse com seu prescritor.'},
  {c:'efeitos',q:'O que é a "curva" da fissura e por que ela passa?',a:'A fissura costuma funcionar como uma onda: sobe rápido, atinge um pico em poucos minutos e depois desce sozinha, mesmo que você não use. Saber que ela tem fim ajuda a atravessar — distração, respiração, mudar de ambiente ou conversar com alguém costumam bastar para "surfar" até a onda baixar. O app tem ferramentas pra isso na aba de jogos e no modo crise.'},
  {c:'efeitos',q:'Quanto tempo dura o efeito da cannabis?',a:'Fumada, o pico vem em poucos minutos e dura cerca de 1-3h. Comestível demora 30min-2h para começar e dura 4-8h, podendo ser bem mais intenso. Os efeitos residuais podem durar mais algumas horas. No uso frequente, traços ficam detectáveis em exame por semanas.'},
  {c:'efeitos',q:'Por que o álcool dá ressaca e o que ajuda?',a:'A ressaca vem de desidratação, acúmulo de acetaldeído (subproduto tóxico), inflamação e sono ruim. O que realmente ajuda é prevenção: alternar com água, comer antes, e moderar. No dia seguinte: hidratação, comida leve, sais minerais e descanso. Não existe cura milagrosa — e beber de novo só adia o problema.'},
  {c:'efeitos',q:'O que é tolerância cruzada?',a:'É quando usar uma substância reduz o efeito de outra parecida — por exemplo, LSD e cogumelos compartilham tolerância, então usar um logo após o outro rende muito menos efeito (e tenta a redosar perigosamente). Por isso psicodélicos pedem dias de intervalo para "resetar" a tolerância.'},
  {c:'efeitos',q:'Por que estimulantes "cortam" o sono e a fome?',a:'Estimulantes (cocaína, MDMA, anfetaminas, cafeína em excesso) aceleram o sistema nervoso e suprimem fome e sono. O corpo gasta energia sem repor — por isso a "descida" vem com exaustão, fome e queda de humor. Comer algo leve e hidratar antes e durante ajuda a amenizar.'},
  {c:'efeitos',q:'O que é "redose" e por que é arriscado?',a:'Redose é tomar mais durante um efeito que já está rolando. O risco é que você ainda não sente a dose anterior por completo (comum em comestíveis e MDMA), então soma doses sem perceber. Com estimulantes, redoses sucessivas sobrecarregam o coração. Regra geral: espere o efeito completo, e se redosar, use bem menos que a dose inicial.'},
  {c:'efeitos',q:'Café e energéticos contam como droga?',a:'A cafeína é a substância psicoativa mais usada do mundo e, sim, é um estimulante — com tolerância, abstinência (dor de cabeça, irritação) e limites de segurança. Até 400 mg/dia costuma ser seguro para adultos saudáveis. Acima disso, ou combinada com álcool e outros estimulantes, traz ansiedade, taquicardia e insônia.'},
  {c:'corpo',q:'Usar afeta a saúde mental?',a:'Pode afetar nos dois sentidos. Algumas substâncias aliviam sintomas no curto prazo, mas o uso frequente pode piorar ansiedade, sono, humor e, em pessoas predispostas, desencadear ou agravar quadros como psicose. Se você percebe que usa para lidar com sofrimento emocional, isso não é fraqueza — é sinal de que vale buscar apoio. O app tem uma rede de profissionais.'},
  {c:'corpo',q:'Cannabis pode desencadear crises psicóticas?',a:'Em pessoas com predisposição (histórico pessoal ou familiar de psicose/esquizofrenia), o uso — especialmente potente, frequente e começando cedo — está associado a maior risco de desencadear quadros psicóticos. Para a maioria não acontece, mas se você tem esse histórico ou já sentiu paranoia/desorganização ao usar, vale muita cautela ou evitar.'},
  {c:'corpo',q:'Que substâncias mais sobrecarregam o coração?',a:'Estimulantes em geral — cocaína, anfetaminas, MDMA — aumentam frequência cardíaca e pressão, e o risco cresce com a dose, o calor e a combinação entre eles. Quem tem problema cardíaco, pressão alta ou usa certos medicamentos corre mais risco. Dor no peito, palpitação forte ou falta de ar pedem socorro imediato.'},
  {c:'corpo',q:'O que o uso faz com o sono?',a:'Quase tudo atrapalha o sono. Estimulantes impedem de dormir; álcool dá sono mas piora a qualidade; cannabis pode ajudar a pegar no sono mas reduz o sono REM. Sono ruim piora humor e fissura — vira um ciclo. Recuperar o sono é uma das coisas que mais ajuda na descida.'},
  {c:'corpo',q:'Uso ocasional vicia?',a:'Vício não é só frequência — envolve o quanto a substância passa a ocupar espaço na sua vida e fatores pessoais e de contexto. Uso ocasional tem risco menor de dependência, mas algumas substâncias "fisgam" mais rápido (nicotina, opioides, crack). O sinal de alerta não é "quantas vezes", e sim se você sente que perdeu o controle ou continua apesar dos prejuízos.'},
  {c:'dependencia',q:'Como saber se meu uso virou um problema?',a:'Alguns sinais: usar mais ou por mais tempo do que pretendia, tentar reduzir e não conseguir, gastar muito tempo em função do uso, largar coisas que importavam, continuar mesmo com prejuízos claros. Não precisa "bater todos" — se você se preocupa com isso, já é motivo válido pra conversar com alguém.'},
  {c:'dependencia',q:'Diferença entre uso, abuso e dependência?',a:'<strong>Uso</strong> é o consumo sem prejuízo significativo; <strong>uso problemático</strong> é quando começa a trazer danos (saúde, relações, responsabilidades); <strong>dependência</strong> envolve tolerância, abstinência e perda de controle. As fronteiras não são rígidas — é um espectro, e dá para buscar ajuda em qualquer ponto dele.'},
  {c:'dependencia',q:'O que é síndrome de abstinência?',a:'É o conjunto de sintomas que aparece quando alguém com dependência reduz ou para de usar. De álcool e benzodiazepínicos pode ser <strong>grave e até perigosa</strong> (convulsões), exigindo acompanhamento médico; de opioides é muito desconfortável mas raramente fatal; de estimulantes vem como exaustão e depressão. Parar certas substâncias sozinho(a) e de uma vez pode ser arriscado — busque orientação.'},
  {c:'dependencia',q:'Recaída significa que eu falhei?',a:'Não. A recaída faz parte do processo de mudança para muita gente, e é uma oportunidade de aprender o que disparou — não uma prova de fracasso. O que importa é o que você faz depois: acolher sem se afundar em culpa, entender o gatilho e retomar. Tratar recaída como informação, não como veredito, é parte central da redução de danos.'},
  {c:'dependencia',q:'Como lidar com os gatilhos de uso?',a:'Primeiro, identifique os seus — pessoas, lugares, emoções, horários. Depois planeje respostas: evitar o gatilho quando possível, ter uma atividade alternativa pronta, avisar alguém de confiança, usar técnicas de "surfar a fissura". O app ajuda a mapear seus padrões em Registros, na parte Progresso, mostrando quais contextos e emoções mais aparecem.'},
  {c:'dependencia',q:'Quero reduzir, não parar. Isso é válido?',a:'Totalmente. Reduzir frequência, quantidade, ou trocar por formas menos arriscadas são metas legítimas e muitas vezes mais sustentáveis que a abstinência imediata. O importante é ter clareza do objetivo e acompanhar o progresso. O app foi desenhado pra isso — você define a meta no seu ritmo, sem cobrança de abstinência.'},
  {c:'dependencia',q:'Como ajudar alguém que usa sem afastar?',a:'Acolhimento funciona melhor que sermão. Evite julgamento, ameaças e ultimatos — costumam afastar. Demonstre que se importa, ouça sem tentar "consertar" na marra, ofereça informação de redução de danos e apoio para buscar ajuda quando a pessoa quiser. Cuide de você também. A mudança é da pessoa; você pode ser uma presença segura.'},
  {c:'legal',q:'Posso ser preso por usar ou portar?',a:'No Brasil, a Lei 11.343/2006 diferencia usuário de traficante, mas não define quantidade exata — quem usa ou porta para consumo próprio não pega prisão (penas como advertência e serviços comunitários), mas a distinção é decidida caso a caso, o que gera insegurança. Isto não é orientação jurídica: para casos concretos, procure um(a) advogado(a) ou a Defensoria Pública.'},
  {c:'legal',q:'Por quanto tempo cada substância aparece em exame?',a:'Varia conforme o exame (urina, sangue, cabelo), a frequência de uso e o metabolismo. Em urina, em linhas gerais: cocaína 2-4 dias; MDMA 2-4 dias; cannabis de poucos dias (uso único) a semanas (uso frequente); álcool até cerca de 12-24h. Cabelo detecta por meses. São estimativas — não há garantia.'},
  {c:'legal',q:'Tenho direitos se for parado pela polícia?',a:'Sim. Você tem direito de ficar em silêncio, de não produzir prova contra si, e de ser tratado(a) sem violência. Mantenha a calma, não resista fisicamente e evite confronto. Anote identificação se puder e relate abusos depois. Isto é informação geral, não aconselhamento jurídico — a Defensoria Pública é gratuita e pode orientar.'},
  {c:'legal',q:'Onde encontro ajuda gratuita no SUS?',a:'O SUS oferece atendimento gratuito em redução de danos e saúde mental, principalmente nos <strong>CAPS-AD</strong> (Centros de Atenção Psicossocial Álcool e Drogas) e nas UBS. O atendimento não exige abstinência e é sigiloso. Busque "CAPS AD" + sua cidade. Para apoio emocional imediato, o CVV (188) atende 24h, de graça.'},
  {c:'legal',q:'Meus dados no app ficam seguros?',a:'Sim. Tudo o que você registra fica salvo apenas <strong>no seu aparelho</strong> (armazenamento local do navegador), não vai para nenhum servidor e ninguém além de você tem acesso. Você pode fazer backup, exportar e apagar tudo quando quiser nas configurações. Se compartilhar o celular, ative o PIN de bloqueio.'},
];
let faqCat='all';
let _faqOpen=null;
function openFAQ(){
  faqCat='all';_faqOpen=null;
  document.getElementById('faq-search').value='';
  renderFAQchips();
  renderFAQlist();
  openMod('mfaq');
}
function faqSetCat(c){faqCat=c;_faqOpen=null;renderFAQchips();renderFAQlist()}
function renderFAQchips(){
  const cats=[{k:'all',l:'Todas',i:'💬'},...Object.entries(FAQ_CATS).map(([k,v])=>({k,l:v.l,i:v.i}))];
  document.getElementById('faq-chips').innerHTML=cats.map(c=>`<div class="chip${faqCat===c.k?' on':''}" onclick="faqSetCat('${c.k}')">${c.i} ${esc(c.l)}</div>`).join('');
}
function renderFAQlist(){
  const term=document.getElementById('faq-search').value.trim().toLowerCase();
  const list=FAQ_DATA.map((x,i)=>({...x,i})).filter(x=>(faqCat==='all'||x.c===faqCat)&&(!term||x.q.toLowerCase().includes(term)||x.a.toLowerCase().includes(term)));
  document.getElementById('faq-qs').innerHTML=list.length?list.map(x=>{
    const cat=FAQ_CATS[x.c];const open=_faqOpen===x.i;
    return `<div class="faqac${open?' open':''}"><button class="faqac-h" onclick="faqToggle(${x.i})"><span class="faqac-ic">${cat?cat.i:'💬'}</span><span class="faqac-q">${esc(x.q)}</span><span class="faqac-ar">${open?'−':'+'}</span></button><div class="faqac-a">${x.a}</div></div>`;
  }).join(''):'<div style="font-size:calc(14px*var(--fz,1));color:var(--txm);text-align:center;padding:14px">Nenhuma pergunta encontrada. Tente outra palavra-chave.</div>';
}
function faqToggle(i){_faqOpen=_faqOpen===i?null:i;vib(6);renderFAQlist();}

/* ══════════ v6: ÁUDIO-REFLEXÃO ══════════ */
let _rec=null,_recOn=false;
function togMic(){
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
  const btn=document.getElementById('micbtn');
  if(!SR){toast('⚠️ Seu navegador não suporta ditado por voz. Tente o Chrome.');return;}
  if(_recOn){_rec.stop();return;}
  expCmp();
  _rec=new SR();_rec.lang='pt-BR';_rec.continuous=true;_rec.interimResults=false;
  _rec.onresult=e=>{
    const ta=document.getElementById('cmpta');
    for(let i=e.resultIndex;i<e.results.length;i++)if(e.results[i].isFinal)ta.value=(ta.value?ta.value+' ':'')+e.results[i][0].transcript.trim();
    autoR(ta);
  };
  _rec.onend=()=>{_recOn=false;btn.classList.remove('rec');btn.textContent='🎙️';};
  _rec.onerror=()=>{_recOn=false;btn.classList.remove('rec');btn.textContent='🎙️';toast('⚠️ Não consegui acessar o microfone.');};
  _rec.start();_recOn=true;btn.classList.add('rec');btn.textContent='⏸';vib(10);toast('🎙️ Pode falar — toque de novo para parar.');
}

/* ══════════ v6: TEMA (dark + discreto) ══════════ */
function applyTheme(){
  const cfg=gC();
  document.getElementById('shell').classList.toggle('dkm',!!cfg.dark);
  document.title=cfg.discreto?'Diário':'dichava.app';
  document.querySelectorAll('.tlogo').forEach(l=>l.innerHTML=cfg.discreto?'diário<em>.</em>':'dichava<em>.</em>app');
  document.querySelectorAll('.alogo').forEach(l=>l.innerHTML=cfg.discreto?'diário<em>.</em>':'dichava<em>.app</em>');
  applyFontScale();
}
function applyFontScale(){
  var lv=(gC().fz)||0; var sh=document.getElementById('shell'); if(!sh) return;
  sh.classList.toggle('fzG', lv===1); sh.classList.toggle('fzX', lv===2);
}
function setFontScale(lv){
  try{ var c=gC(); c.fz=lv; sC(c); }catch(e){}
  applyFontScale();
  try{ var bs=document.querySelectorAll('#fz-seg .fzb'); for(var i=0;i<bs.length;i++){ bs[i].classList.toggle('on', (+bs[i].getAttribute('data-lv'))===lv); } }catch(e){}
  try{ if(navigator.vibrate) navigator.vibrate(8); }catch(e){}
}

/* ══════════ v6: SERVICE WORKER ══════════ */
if('serviceWorker' in navigator && location.protocol.indexOf('http')===0){
  var _hadController=!!navigator.serviceWorker.controller;
  var _refreshing=false;
  navigator.serviceWorker.addEventListener('controllerchange',function(){
    if(_refreshing)return;_refreshing=true;
    if(_hadController)location.reload(); // recarrega só em ATUALIZAÇÃO (não na 1ª instalação)
  });
  window.addEventListener('load',function(){
    navigator.serviceWorker.register('sw.js').then(function(reg){
      try{reg.update();}catch(_){}
      // checa nova versão sempre que o app volta pro primeiro plano
      document.addEventListener('visibilitychange',function(){if(!document.hidden){try{reg.update();}catch(_){}}});
    }).catch(function(){});
  });
}
// força atualização: apaga caches, atualiza/reinstala o SW e recarrega do servidor
async function atualizarApp(){
  try{toast('🔄 Buscando a versão mais nova…');}catch(_){}
  try{
    if('caches' in window){const ks=await caches.keys();await Promise.all(ks.map(k=>caches.delete(k)));}
    if('serviceWorker' in navigator){
      const regs=await navigator.serviceWorker.getRegistrations();
      await Promise.all(regs.map(r=>r.update().catch(()=>r.unregister())));
    }
  }catch(_){}
  setTimeout(function(){
    try{const u=new URL(location.href);u.searchParams.set('v',Date.now());location.replace(u.toString());}
    catch(_){location.reload(true);}
  },600);
}
// captura o prompt de instalação (Android/Chrome)
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();window._deferredPrompt=e;try{renderInstall();}catch(x){}});
window.addEventListener('appinstalled',()=>{window._deferredPrompt=null;try{renderInstall();}catch(x){}});
/* ── Botão Voltar (Android): volta uma tela de cada vez, nunca fecha o app sem querer ── */
(function(){
  // guarda referências ORIGINAIS antes de qualquer hook
  var _showV=window.showV,_goPg=window.goPg,_closeMod=window.closeMod;
  function armed(){var s;try{s=history.state;}catch(_){return false;}return !!(s&&s.dr);}
  function guard(){try{history.pushState({dr:1},'');}catch(_){}}     // empurra um estado-tampão
  function ensure(){if(!armed())guard();}
  function curPageId(){try{for(var i=0;i<PAGES.length;i++){var el=document.getElementById(PAGES[i]);if(el&&getComputedStyle(el).display!=='none')return PAGES[i];}}catch(_){}return null;}

  guard();                                                    // arma imediatamente
  window.addEventListener('DOMContentLoaded',ensure);
  window.addEventListener('load',function(){setTimeout(guard,300);});
  window.addEventListener('pageshow',function(){setTimeout(guard,60);});    // volta do bfcache
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(ensure,80);});
  window.addEventListener('focus',function(){setTimeout(ensure,80);});

  // Cada navegação "pra frente" empurra um estado — assim o Voltar sempre tem o que consumir,
  // e desfaz exatamente UMA tela por vez (modal → sub-tela → página → Início).
  function hook(name){var o=window[name];if(typeof o!=='function')return;window[name]=function(){var r;try{r=o.apply(this,arguments);}finally{try{guard();}catch(_){}}return r;};}
  hook('showV');hook('goPg');hook('openMod');

  window.addEventListener('popstate',function(){
    try{
      // 1) modal (bottom sheet) aberto? fecha o de cima
      var mods=document.querySelectorAll('.ov.on');
      if(mods.length){try{_closeMod(mods[mods.length-1].id);}catch(_){}return;}
      // 1.5) login/onboarding: NUNCA sai nem expõe o app (corrige swipe do trackpad)
      var cur=document.querySelector('.V.on');var id=cur&&cur.id;
      if(id==='va'||id==='vo'||typeof U==='undefined'||!U){return;}
      // 2) tela sobreposta (pausa, crise, respiração, cartas, artigos…)? volta pro app
      if(id&&id!=='vapp'){try{_showV('vapp');}catch(_){}return;}
      // 3) dentro do app, fora da Início? volta pra Início
      var pg=curPageId();
      if(pg&&pg!=='p-home'){try{_goPg('p-home');}catch(_){}return;}
      // 4) na Início: mantém no app (não sai sem querer)
    }finally{guard();}                                        // re-arma SEMPRE
  });
})();

/* ══════════ NOTIFICAÇÕES PUSH (Web Push + Supabase) ══════════ */
/* ── Link do grupo de feedback (beta). Cole aqui o convite do WhatsApp quando criar. ── */

const VAPID_PUB='BN_L3cK5MByNbFTBYghnja6ryWbnN99_J2JfMiQDu-hKVkPqNJBAKLnnyBDHHSxvGNfaoIBCG1fQemYrExmUDzE';
function _b64ToU8(s){const pad='='.repeat((4-s.length%4)%4);const b=(s+pad).replace(/-/g,'+').replace(/_/g,'/');const r=atob(b);const a=new Uint8Array(r.length);for(let i=0;i<r.length;i++)a[i]=r.charCodeAt(i);return a;}
function pushSuportado(){return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;}
function pushInstaladoIOS(){const standalone=window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone;const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent);return !(isIOS&&!standalone);}
async function togglePush(){
  const inp=document.getElementById('tog-push');
  const reg=await navigator.serviceWorker?.ready?.catch(()=>null);
  const jaInscrito=reg&&await reg.pushManager.getSubscription();
  if(jaInscrito){await desativarPush();setPushStatus();return;}
  if(!pushSuportado()){toast('Seu navegador não suporta notificações push.');return;}
  if(!pushInstaladoIOS()){toast('📲 No iPhone: toque em Compartilhar → "Adicionar à Tela de Início", abra pelo ícone e ative aqui.');return;}
  try{
    const perm=await Notification.requestPermission();
    if(perm!=='granted'){toast('Permissão negada. Ative nas configurações do aparelho se mudar de ideia.');setPushStatus();return;}
    const r=await navigator.serviceWorker.ready;
    const sub=await r.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:_b64ToU8(VAPID_PUB)});
    await salvarPush(sub);
    setPushStatus();vib(15);toast('🔔 Notificações ativadas! Você vai receber avisos de cuidado 💚');
  }catch(e){toast('Não consegui ativar agora. Tente novamente.');}
}
async function salvarPush(sub){
  if(!_SB||!U||U.id==='demo')return;
  const j=sub.toJSON();
  const obj=gO();
  try{await _SB.from('push_subs').upsert({user_id:U.id,endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth,goal:obj?.goal||null,tz:Intl.DateTimeFormat().resolvedOptions().timeZone||'America/Sao_Paulo',updated_at:new Date().toISOString()},{onConflict:'endpoint'});}catch(e){}
}
async function desativarPush(){
  try{const r=await navigator.serviceWorker.ready;const sub=await r.pushManager.getSubscription();if(sub){const ep=sub.endpoint;await sub.unsubscribe();if(_SB)await _SB.from('push_subs').delete().eq('endpoint',ep);}}catch(e){}
  toast('Notificações de cuidado desativadas.');
}
function setPushStatus(){
  const el=document.getElementById('push-status'),inp=document.getElementById('tog-push');if(!inp)return;
  if(!pushSuportado()){inp.checked=false;if(el)el.textContent='Indisponível neste navegador';return;}
  navigator.serviceWorker.ready.then(r=>r.pushManager.getSubscription()).then(s=>{inp.checked=!!s;if(el)el.textContent=s?'Ativadas — avisos de cuidado mesmo com o app fechado':(pushInstaladoIOS()?'Avisos no seu ritmo, mesmo com o app fechado':'No iPhone, instale o app na Tela de Início primeiro');}).catch(()=>{});
}
// Pede permissão de notificação no PRIMEIRO acesso (sem precisar ir em Config).
// Mostra uma vez por usuário; o toggle em Config segue valendo pra ativar/desativar depois.
async function pedirPushPrimeiroAcesso(){
  try{
    if(!U||U.id==='demo')return;
    if(ls('dr_pushask_'+uid()))return;                 // já perguntamos a este usuário
    if(!pushSuportado()){ls('dr_pushask_'+uid(),true);return;}
    // já inscrito? não pergunta de novo
    const reg=await navigator.serviceWorker?.ready?.catch(()=>null);
    const sub=reg&&await reg.pushManager.getSubscription();
    if(sub){ls('dr_pushask_'+uid(),true);return;}
    const txt=document.getElementById('mpush-txt'),ok=document.getElementById('mpush-ok');
    if(!pushInstaladoIOS()){
      // iOS sem instalar: push não funciona ainda — orienta instalar em vez de ativar
      if(txt)txt.innerHTML='Pra receber lembretes de cuidado no iPhone, primeiro instale o app: toque em <b>Compartilhar</b> → <b>“Adicionar à Tela de Início”</b> e abra pelo ícone. Depois é só ativar aqui ou em Configurações. 💚';
      if(ok)ok.style.display='none';
    }else{
      if(ok)ok.style.display='';
    }
    openMod('mpush');
  }catch(e){}
}
function pushAtivar(){ls('dr_pushask_'+uid(),true);closeMod('mpush');togglePush();}
function pushLater(){ls('dr_pushask_'+uid(),true);closeMod('mpush');}

/* ══ DICHAVA PREMIUM ══ */
// _premServer = verdade do servidor (Supabase, tabela perfis). Fonte segura.
// dr_prem_ = simulação LOCAL de teste (some quando o pagamento real entrar).
let _premServer=false,_premExpira=null,_premTipo=null;
const isPremium=()=>true;/* lançamento: todas as ferramentas gratuitas pro paciente */
// lê o plano do servidor no login e re-renderiza os gates
async function carregarPlano(){
  const antes=!!ls('dr_premsrv_'+uid())||_premServer;   // estado premium conhecido
  try{_premServer=!!ls('dr_premsrv_'+uid());_premExpira=ls('dr_premexp_'+uid())||null;_premTipo=ls('dr_premtipo_'+uid())||null;}catch(e){}   // cache (funciona offline)
  try{
    if(typeof _SB!=='undefined'&&_SB&&U&&U.id&&U.id!=='demo'){
      const{data}=await _SB.from('perfis').select('plano,plano_expira,plano_tipo').eq('user_id',U.id).maybeSingle();
      const ativo=!!(data&&data.plano==='premium'&&(!data.plano_expira||new Date(data.plano_expira)>new Date()));
      _premServer=ativo;ls('dr_premsrv_'+uid(),ativo?1:0);
      _premExpira=data?(data.plano_expira||null):null;_premTipo=data?(data.plano_tipo||null):null;
      try{ls('dr_premexp_'+uid(),_premExpira||'');ls('dr_premtipo_'+uid(),_premTipo||'');}catch(e){}
    }
  }catch(e){}
  try{renderPremUI();reRenderGated();}catch(e){}
  try{checkPremWelcome();}catch(e){}
}
// mostra a tela de boas-vindas ao premium UMA ÚNICA VEZ (quando a pessoa vira premium)
function checkPremWelcome(){
  return; // LANÇAMENTO: premium oculto/gratuito — não mostra a tela de "bem-vindo ao premium"
  if(!isPremium())return;
  var k='dr_premwelcome_'+uid();
  try{if(localStorage.getItem(k))return;}catch(e){}
  var cur=document.querySelector('.V.on');
  if(!cur||cur.id!=='vapp')return;   // só quando o app já está aberto (não na auth/onboarding)
  try{localStorage.setItem(k,'1');}catch(e){}
  try{abrirPremWin();}catch(e){}
}
function abrirPremium(){try{toast('Tudo liberado — o app é 100% gratuito 💚');}catch(e){}}
// ── Tela de boas-vindas ao Premium ──
function planoNomeAtual(){const exp=_premExpira?new Date(_premExpira):null;const isVita=(_premTipo==='vita')||(exp&&exp.getFullYear()>=2099);const N={mensal:'Mensal',anual:'Anual',vita:'Vitalício'};return isVita?'Vitalício':(N[_premTipo]||'Premium');}
function pwConfete(){const host=document.getElementById('prem-welcome');if(!host)return;const cores=['#F2B705','#E5C877','#B387F2','#6B45C4','#8FE3A6','#ffffff'];for(let i=0;i<42;i++){const c=document.createElement('div');c.className='cfp';c.style.left=(3+Math.random()*94)+'%';c.style.background=cores[i%cores.length];c.style.borderRadius=Math.random()>.5?'50%':'2px';c.style.animationDelay=(Math.random()*.6)+'s';c.style.animationDuration=(1.7+Math.random()*1.3)+'s';host.appendChild(c);setTimeout(()=>c.remove(),3400);}}
function abrirPremWin(){
  const el=document.getElementById('prem-welcome');if(!el)return;
  try{const sub=document.getElementById('pw-sub');if(sub)sub.innerHTML='Seu plano <b style="color:#E5C877">'+planoNomeAtual()+'</b> está ativo. Obrigado por apoiar o dichava — isso mantém a redução de danos viva pra quem precisa. 💚';}catch(e){}
  try{const mc=document.getElementById('pw-mascot');if(mc&&typeof brotoDataURI==='function')mc.src=brotoDataURI();}catch(e){}
  el.classList.add('on');document.body.style.overflow='hidden';
  try{sfx('complete');vib([20,40,20,40,60]);}catch(e){}
  pwConfete();setTimeout(pwConfete,600);setTimeout(pwConfete,1200);
}
function fecharPremWin(){const el=document.getElementById('prem-welcome');if(el)el.classList.remove('on');document.body.style.overflow='';try{vib(10);}catch(e){}try{renderPremUI();reRenderGated();}catch(e){}}
function renderPremHook(){
  const el=document.getElementById('prem-hook');if(!el)return;
  const regs=(typeof gR==='function'?gR():[]);
  const nReg=regs.length;
  const nRes=(typeof gFs==='function'?gFs().length:0);
  const dias=(typeof streak==='function'?streak(regs):0);
  let eco=0;try{eco=calcFin().eco;}catch(e){}
  if(nReg<1){
    el.innerHTML=`<div class="prem-hook"><div class="prem-hook-t">📊 Seu raio-x começa aqui</div><div class="prem-hook-x">Comece a registrar e o premium transforma seus dados em <b>padrões, gatilhos e economia</b> — o raio-x da sua relação com o uso.</div></div>`;
    return;
  }
  const cells=[`<div><b>${nReg}</b><span>registros</span></div>`,`<div><b>${nRes}</b><span>resistências</span></div>`];
  if(eco>0)cells.push(`<div><b>${brl(eco)}</b><span>economia</span></div>`);else cells.push(`<div><b>${dias}</b><span>dias seq.</span></div>`);
  el.innerHTML=`<div class="prem-hook"><div class="prem-hook-t">📊 O que já dá pra ver nos seus dados</div><div class="prem-hook-row">${cells.join('')}</div><div class="prem-hook-x">Você já construiu uma baita base. O premium transforma isso no seu <b>raio-x completo</b>: horários, gatilhos, emoções e o dinheiro que você recupera.</div></div>`;
}
function renderPremMod(){
  const on=isPremium();
  const f=document.getElementById('prem-free'),a=document.getElementById('prem-active');
  if(f)f.style.display=on?'none':'';
  if(a)a.style.display=on?'':'none';
  if(!on){try{renderPremHook();}catch(e){}}
  if(on){
    const fmt=d=>{try{return d.toLocaleDateString('pt-BR',{day:'2-digit',month:'short',year:'numeric'})}catch(e){return isoLocal(d)}};
    const nCartas=(typeof gCt==='function'?gCt().length:0),nCompras=(typeof gCompras==='function'?gCompras().length:0),nReg=(typeof gR==='function'?gR().length:0);
    // plano real (do servidor). Vitalício = data bem no futuro (2099) ou tipo 'vita'.
    const exp=_premExpira?new Date(_premExpira):null;
    const isVita=(_premTipo==='vita')||(exp&&exp.getFullYear()>=2099);
    const NOMES={mensal:'Mensal · R$ 12,90',anual:'Anual · R$ 99,90',vita:'Vitalício'};
    const planoNome=isVita?'Vitalício 👑':(NOMES[_premTipo]||'Premium');
    const info=document.getElementById('prem-info');
    if(info)info.innerHTML=`<div class="preminfo"><div class="pinfr"><span>Plano</span><b>${planoNome}</b></div><div class="pinfr"><span>${isVita?'Acesso':'Válido até'}</span><b>${isVita?'Pra sempre ✨':(exp?fmt(exp):'—')}</b></div></div>`
      +`<div class="premsec-t">Recursos liberados pra você 👑</div><div class="premfeats"><div class="pf">📊 Insights avançados</div><div class="pf">💰 Finanças</div><div class="pf">✉️ Cartas pra mim</div><div class="pf">🧘 Sons extras</div><div class="pf">🎮 Jogos extras</div><div class="pf">☁️ Backup na nuvem</div></div>`
      +`<div class="premsec-t">Seu uso até agora</div><div class="premuse"><div class="pu"><b>${nReg}</b><span>registros</span></div><div class="pu"><b>${nCartas}</b><span>cartas</span></div><div class="pu"><b>${nCompras}</b><span>compras</span></div></div>`;
  }
}
// ── PLANOS (paywall estilo dedicado) ──
const PLANOS=[
  {k:'mensal',n:'Mensal',preco:'R$ 12,90',ciclo:'por mês',sem:'R$ 2,98'},
  {k:'anual',n:'Anual',preco:'R$ 99,90',ciclo:'por ano',sem:'R$ 1,92',best:true,save:'economize 35%'},
  {k:'vita',n:'Vitalício',preco:'R$ 189,90',ciclo:'pagamento único',sem:null}
];
let _planoSel='anual';
function renderPlanos(){
  const el=document.getElementById('plns-list');if(!el)return;
  el.innerHTML=PLANOS.map(p=>`<button class="plncard${p.k===_planoSel?' on':''}" data-p="${p.k}" onclick="selPlano('${p.k}')">${p.best?'<span class="plncard-badge">Recomendado pra você</span>':''}<div class="plncard-l"><div class="plncard-n">${p.n}</div><div class="plncard-d">${p.preco} · ${p.ciclo}</div>${p.save?`<div class="plncard-save">${p.save}</div>`:''}</div><div class="plncard-r">${p.sem?`<b>${p.sem}</b><span>/semana</span>`:'<span>sem<br>assinatura</span>'}</div></button>`).join('');
  const cta=document.getElementById('plns-cta');const sel=PLANOS.find(p=>p.k===_planoSel);
  if(cta)cta.textContent=sel?`Assinar · ${sel.preco}`:'Assinar premium';
}
function selPlano(k){_planoSel=k;renderPlanos();try{vib(8);}catch(e){}}
function openPlanos(){try{closeMod('mprem');}catch(e){}renderPlanos();showV('vplanos');try{document.querySelector('#vplanos .sc').scrollTop=0;}catch(e){}}
function fecharPlanos(){showV('vapp');}
// Pagamento real ATIVO pra todos (PagBank produção). Pra pausar: return false;
function pagamentoAtivo(){return true;}
async function resgatarCodigoPremium(){
  if(!_SB||!U||U.id==='demo'){toast('Entre na sua conta pra resgatar 💚');return;}
  const cod=(prompt('Digite o código de presente (ex: DICHA-XXXXXX):')||'').trim();
  if(!cod)return;
  try{
    const{data,error}=await _SB.rpc('resgatar_codigo_premium',{p_codigo:cod});
    if(error)throw error;
    // atualiza cache local de premium e re-renderiza
    _premServer=true; try{ls('dr_premsrv_'+uid(),1);if(data&&data.expira){ls('dr_premexp_'+uid(),data.expira);}ls('dr_premtipo_'+uid(),'cortesia');}catch(e){}
    try{renderPremUI();reRenderGated();}catch(e){}
    closeMod('mprem');
    toast('🎁 Código válido! Premium ativado 💜');
    try{abrirPremWin();}catch(e){}
  }catch(e){
    const m=(e&&e.message)||'';
    toast(/já foi usado/i.test(m)?'Este código já foi usado.':/não encontrado/i.test(m)?'Código não encontrado.':'Não consegui resgatar: '+m,1);
  }
}
async function assinarPlano(){
  const chk=document.getElementById('plns-chk');
  if(chk&&!chk.checked){toast('Marque que você leu e aceita os Termos da Assinatura 💚');try{const l=chk.closest('.plns-accept');l.classList.add('shake');setTimeout(()=>l.classList.remove('shake'),450);}catch(e){}return;}
  if(!pagamentoAtivo()){assinarPremiumDemo();setTimeout(()=>showV('vapp'),120);return;}
  const btn=document.getElementById('plns-cta');const orig=btn?btn.textContent:'';
  try{
    if(btn){btn.disabled=true;btn.textContent='Gerando pagamento seguro…';}
    if(!_SB){throw new Error('sem conexão com o servidor');}
    const{data,error}=await _SB.functions.invoke('pagamento-criar',{body:{user_id:U.id,email:U.email||'',nome:U.nome||'',plano:_planoSel}});
    if(error)throw new Error('função: '+(error.message||error.name||JSON.stringify(error)).slice(0,120));
    if(!data||!data.pay_url)throw new Error('resposta: '+JSON.stringify(data||{}).slice(0,160));
    window.location.href=data.pay_url;   // vai pro checkout do PagBank
  }catch(e){toast('⚠️ Algo deu errado. Tenta de novo.',6500);if(btn){btn.disabled=false;btn.textContent=orig;}}
}
// Volta do checkout (?pago=1): confere o premium por alguns segundos (o webhook pode demorar)
window.addEventListener('load',function(){
  if(!/[?&]pago=1/.test(location.search))return;
  try{history.replaceState(null,'',location.pathname);}catch(e){}
  toast('⏳ Confirmando seu pagamento…');
  var n=0,iv=setInterval(async function(){n++;try{await carregarPlano();}catch(e){}
    if(isPremium()){clearInterval(iv);try{checkPremWelcome();}catch(e){}}   // comemora uma vez (respeita o flag)
    else if(n>=24){clearInterval(iv);toast('Se você já pagou, o acesso libera em até 1–2 min. Reabra o app. Dúvidas: contato@dichava.app');}
  },2500);
});

// ── DOCUMENTOS (termos, privacidade, base científica) ──
const DOCS={
  termos:{t:'Termos de Uso',h:`<h2>Termos de Uso</h2><div class="doc-upd">dichava.app · atualizado em jul/2026</div><p>Bem-vindo(a) ao <b>dichava.app</b>. Ao usar o aplicativo, você concorda com estes Termos. Leia com atenção.</p><h3>1. O que é o dichava.app</h3><p>É uma ferramenta de <b>autoconhecimento e redução de danos</b>: registro de uso, reflexões, modo de crise, respiração, informação e ferramentas de cuidado. <b>Não é um serviço médico</b> e não realiza diagnóstico ou tratamento.</p><h3>2. Quem pode usar</h3><p>Destinado a pessoas com <b>18 anos ou mais</b>. Ao usar, você declara ter a idade mínima e capacidade civil.</p><h3>3. Sua conta</h3><p>Você é responsável por manter a confidencialidade da sua senha e pelas atividades na sua conta. Avise-nos em caso de uso não autorizado.</p><h3>4. Uso adequado</h3><p>Você concorda em usar o app de forma pessoal e lícita, sem tentar burlar mecanismos de segurança, sobrecarregar o serviço ou usar os conteúdos para fins ilegais.</p><h3>5. Conteúdo informativo</h3><p>Os artigos e materiais têm caráter <b>educativo</b>, baseados em evidências e em política de saúde pública. Não constituem prescrição nem recomendação individual — decisões sobre sua saúde devem contar com profissionais.</p><h3>6. Premium e pagamentos</h3><p>Algumas funções são oferecidas em um plano <b>premium</b> pago. O núcleo de redução de danos permanece <b>gratuito</b>. Preços e forma de pagamento são exibidos antes da confirmação. <b>Não há cobrança recorrente automática</b> e você tem <b>direito de arrependimento de 7 dias</b> (art. 49 do CDC). As regras completas estão nos <b>Termos da Assinatura Premium</b>.</p><h3>7. Propriedade intelectual</h3><p>Nome, marca, conteúdo e código do dichava.app são protegidos. É vedada a reprodução sem autorização — exceto seus próprios dados, que são seus.</p><h3>8. Isenção de responsabilidade</h3><p>O app é oferecido "no estado em que se encontra". Não garantimos disponibilidade contínua ou ausência de erros. <b>Em emergências, procure ajuda imediata</b> (SAMU 192 · CVV 188).</p><h3>9. Limitação</h3><p>Na máxima extensão permitida por lei, não nos responsabilizamos por danos indiretos decorrentes do uso ou da impossibilidade de uso do app.</p><h3>10. Alterações</h3><p>Podemos atualizar estes Termos. Mudanças relevantes serão comunicadas no app; o uso contínuo após a atualização significa concordância.</p><h3>11. Lei aplicável</h3><p>Estes Termos são regidos pelas leis do <b>Brasil</b>.</p><h3>12. Contato</h3><p>Dúvidas: <b>contato@dichava.app</b>.</p>`},
  assinatura:{t:'Termos da Assinatura Premium',h:`<h2>Termos da Assinatura Premium</h2><div class="doc-upd">dichava.app · atualizado em jul/2026 · em conformidade com o Código de Defesa do Consumidor (Lei nº 8.078/1990)</div><p>Estes termos valem para quem contrata o <b>dichava premium</b>. O núcleo de redução de danos do app <b>é e continua gratuito</b>.</p><h3>1. O que você contrata</h3><p>O Premium libera recursos adicionais (insights avançados, finanças detalhadas, relatórios em PDF, pausa de tolerância guiada, backup na nuvem, entre outros). A lista vigente é a exibida na <b>tela de planos</b> no momento da compra.</p><h3>2. Planos e preços</h3><p>Os valores de cada plano (mensal, anual e vitalício) são exibidos <b>antes da confirmação</b>, em reais (BRL). O pagamento é feito de forma <b>direta</b> (ex.: Pix ou cartão), sem loja de aplicativos intermediária.</p><h3>3. Renovação</h3><p><b>Não há cobrança recorrente automática.</b> Cada plano é um pagamento avulso pelo período contratado. Ao fim do período, o acesso premium se encerra até que você opte por renovar — <b>nenhuma cobrança é feita sem uma nova ação sua</b>. O plano <b>vitalício</b> é pagamento único.</p><h3>4. Cancelamento</h3><p>Você pode deixar de renovar quando quiser, <b>sem multa e sem fidelidade</b>. O acesso permanece ativo até o fim do período já pago. Como não há cobrança recorrente, não é preciso "cancelar" para evitar cobranças futuras.</p><h3>5. Direito de arrependimento (7 dias)</h3><p>Por ser uma compra fora do estabelecimento físico, você tem <b>7 (sete) dias corridos</b>, contados do pagamento, para desistir e receber a <b>devolução integral</b> do valor pago, nos termos do <b>art. 49 do Código de Defesa do Consumidor</b>. Basta solicitar por e-mail (item 8), informando o e-mail da sua conta.</p><h3>6. Reembolso</h3><p>Dentro dos 7 dias de arrependimento, o reembolso é <b>integral</b>. Após esse prazo, não há reembolso proporcional do período já contratado, salvo em caso de <b>falha do serviço</b> atribuível ao dichava (ex.: indisponibilidade prolongada por nossa causa). O reembolso é feito pelo mesmo meio de pagamento sempre que possível, em prazo razoável.</p><h3>7. Mudanças de preço</h3><p>Eventuais mudanças de preço <b>não afetam</b> períodos já pagos e valem apenas para novas contratações. Você sempre vê o valor antes de confirmar.</p><h3>8. Como cancelar ou pedir reembolso</h3><p>Envie um e-mail para <b>contato@dichava.app</b> com o e-mail da sua conta e o que deseja (arrependimento, reembolso ou dúvida). Respondemos o quanto antes.</p><h3>9. Suporte e disponibilidade</h3><p>Fazemos o possível para manter o serviço no ar, mas ele é oferecido "no estado em que se encontra". Falhas pontuais podem ocorrer e serão tratadas com boa-fé.</p><h3>10. Lei aplicável e foro</h3><p>Aplica-se a legislação brasileira, em especial o Código de Defesa do Consumidor. Fica eleito o <b>foro do domicílio do consumidor</b> para eventuais controvérsias.</p><h3>11. Aceite</h3><p>Ao marcar "Li e aceito os Termos da Assinatura Premium" e confirmar a compra, você declara que leu e concorda com estes termos.</p><h3>12. Pagamento</h3><p>O pagamento é processado com segurança por meio de um provedor de pagamentos (PagBank). O acesso premium é liberado após a confirmação do pagamento.</p><h3>13. Contato</h3><p><b>contato@dichava.app</b></p>`},
  privacidade:{t:'Política de Privacidade',h:`<h2>Política de Privacidade</h2><div class="doc-upd">Em conformidade com a LGPD (Lei nº 13.709/2018) · jan/2027</div><p>Sua privacidade é levada a sério, ainda mais por tratarmos de um tema sensível. Esta política explica o que fazemos com seus dados.</p><h3>1. Quem trata seus dados</h3><p>O dichava.app, projeto de redução de danos criado por Alexandre Monteiro (@dichavandoard). Contato do encarregado: <b>contato@dichava.app</b>.</p><h3>2. Quais dados tratamos</h3><p>Apenas os que <b>você mesmo(a) insere</b>: registros de uso, humor, reflexões, metas, valores e gastos, cartas e configurações; e dados de conta (<b>e-mail e senha</b>). Não acessamos a <b>localização do seu aparelho</b>, e não coletamos seus contatos nem dados para publicidade. Se quiser participar do Mapa de luzes, você mesmo(a) escolhe seu estado. Se você conversar com o Dichavaldo (nosso assistente de IA, o mascote de apoio do app), tratamos também as mensagens que você escolhe enviar a ele.</p><h3>3. Para que usamos</h3><p>Somente para o app funcionar: exibir seu histórico e insights, sincronizar entre aparelhos (backup) e enviar as notificações de cuidado que você ativar.</p><h3>4. Recursos coletivos</h3><p>O app tem recursos em que uma pessoa apoia a outra. Neles, ninguém digita texto, e as outras pessoas <b>nunca veem seu nome, seu e-mail nem seus registros</b>. No nosso banco de dados, essas informações ficam ligadas à sua conta, para o recurso funcionar.</p><p><b>Respirar junto.</b> Ao fazer a respiração, guardamos que você está respirando agora e em que dia participou. As outras pessoas veem só a quantidade.</p><p><b>Mandar força.</b> Só se você pedir. Guardamos o horário do pedido e quem mandou força para quem. Não guardamos o motivo nem a substância. O pedido deixa de aparecer em 24 horas.</p><p><b>Floresta.</b> Quando você se cuida no app, guardamos quantos cuidados fez no dia, até cinco, sem dizer quais.</p><p><b>O que ajudou.</b> Só se você responder. Guardamos o humor e as opções marcadas. A rede vê porcentagens, a partir de cinco pessoas.</p><p><b>Mapa de luzes.</b> Só se você escolher seu estado. O mapa mostra apenas a intensidade da luz.</p><p><b>Dupla de pausa.</b> Só se você entrar. A outra pessoa vê um apelido sorteado, o dia e a duração da sua pausa e os sinais prontos que você enviar.</p><p><b>Ranking dos jogos.</b> Só se você autorizar. Aparecem um apelido sorteado e sua pontuação. Ao sair, tudo é apagado.</p><p><b>Termômetro, contagem de pausas e Passa adiante.</b> Guardamos o humor que você marcou no dia, as datas da sua Pausa de Tolerância e a frase pronta que você escolheu deixar. As outras pessoas veem só os totais ou a frase, sem saber de quem veio.</p><p>Você pode sair dos recursos coletivos quando quiser, em <b>Configurações, Termo de consentimento</b>. O app continua funcionando sem eles.</p><h3>5. Base legal</h3><p>Tratamos seus dados com base no <b>seu consentimento</b>, inclusive os dados sensíveis de saúde (art. 7º, I, e art. 11, I, da LGPD). Você pode <b>retirar o consentimento a qualquer momento</b>.</p><h3>6. Onde ficam os dados</h3><p>A maior parte fica <b>no seu aparelho</b> (armazenamento local). O que é sincronizado vai para o <b>Supabase</b>, provedor de banco de dados e autenticação, com acesso restrito por regras de segurança (RLS) ao próprio dono dos dados.</p><h3>7. Compartilhamento</h3><p>Seus dados <b>não são vendidos</b> nem compartilhados com terceiros para fins comerciais. Usamos apenas operadores necessários ao funcionamento (ex.: Supabase), que tratam os dados por nossa conta. Quando você conversa com o Dichavaldo (nosso assistente de IA de apoio), as mensagens que você envia são processadas pela Anthropic (provedora do modelo de inteligência artificial), como operadora, apenas para gerar a resposta naquele momento. O conteúdo das conversas não é armazenado por nós: guardamos apenas uma contagem anônima por aparelho, para evitar abuso e controlar custos. O Dichavaldo é um apoio automático, não é profissional de saúde e não substitui atendimento.</p><h3>8. Segurança</h3><p>Adotamos autenticação, regras de acesso por usuário, além de <b>PIN de bloqueio</b> e <b>Modo discreto</b> no app. Nenhum sistema é 100% infalível, mantenha seu aparelho protegido.</p><h3>9. Retenção</h3><p>Mantemos seus dados enquanto a conta existir. Os dados dos recursos coletivos ficam guardados enquanto sua conta existir ou até você apagá-los. Em Configurações, <b>Apagar meus dados</b> remove o que você registrou e sua participação nesses recursos, e <b>Excluir minha conta</b> remove também o seu login. O que um profissional anotou no prontuário dele continua com ele.</p><h3>10. Seus direitos</h3><p>Você pode a qualquer momento <b>acessar, corrigir, exportar e apagar</b> seus dados (em Configurações), além de <b>revogar o consentimento</b>.</p><h3>11. Transferência internacional</h3><p>Os servidores do provedor podem estar fora do Brasil (por exemplo, a Anthropic, provedora de IA que processa as mensagens do Dichavaldo, nos Estados Unidos); nesses casos, o tratamento observa as salvaguardas da LGPD.</p><h3>12. Menores</h3><p>O app é para maiores de 18 anos e não é direcionado a crianças e adolescentes.</p><h3>13. Alterações</h3><p>Podemos atualizar esta política; mudanças relevantes serão avisadas no app.</p><h3>14. Contato</h3><p><b>contato@dichava.app</b>.</p>`},
  ciencia:{t:'Base científica',h:`<h2>O que embasa o dichava</h2><div class="doc-upd">Base científica, ética e legal · jul/2026</div><p>O dichava.app não é opinião solta: apoia-se na <b>redução de danos</b>, em <b>política pública de saúde</b> e em conhecimento científico. Aqui está o que fundamenta o app.</p><h3>1. Nossa abordagem: redução de danos</h3><p>Partimos de um princípio pragmático e humanista: o uso de substâncias existe, e o cuidado deve <b>reduzir riscos e sofrimento</b> sem exigir abstinência como condição. A pessoa no centro, sem julgamento.</p><h3>2. Respaldo legal no Brasil</h3><p>A redução de danos é reconhecida oficialmente: <b>Portaria GM/MS nº 1.028/2005</b> (institui a RD como estratégia de saúde pública no SUS), <b>Lei nº 11.343/2006</b> (Lei de Drogas) e a Política Nacional sobre Drogas.</p><h3>3. Fundamentos das ferramentas</h3><p><b>Automonitoramento:</b> registrar comportamento e emoções aumenta a consciência e apoia mudança — base de intervenções psicológicas. <b>Respiração e grounding:</b> técnicas de regulação do sistema nervoso usadas no manejo de ansiedade e fissura. <b>Reflexão guiada e metas:</b> inspiradas em abordagens como a Terapia Cognitivo-Comportamental e a entrevista motivacional.</p><h3>4. Fontes e referências</h3><p>Organização Mundial da Saúde (OMS), UNODC, Ministério da Saúde, <b>Conselho Federal de Psicologia</b> (Referências Técnicas para atuação em álcool e outras drogas), <b>Plataforma Brasileira de Política de Drogas</b>, CETAD/UFBA, Centro de Convivência É de Lei, além de autores como Claude Olievenstein, Antônio Nery Filho e Denis Petuco.</p><h3>5. Quem constrói</h3><p>Idealizado por <b>Alexandre Monteiro</b> — psicólogo clínico e gestalt-terapeuta (CRP-16/7696), antiproibicionista, com atuação e especialização em saúde mental, dependência química e educação sobre drogas — a partir do trabalho do <b>@dichavandoard</b>.</p><h3>6. O que o app NÃO é</h3><p>Não faz diagnóstico, não prescreve e <b>não substitui</b> acompanhamento médico, psicológico ou serviços de saúde.</p><h3>7. Em caso de emergência</h3><p>Procure ajuda imediatamente: <b>SAMU 192</b> · <b>CVV 188</b> (apoio emocional, 24h).</p>`}
};
let _docFrom='cfg';
function openDoc(id,from){const d=DOCS[id];if(!d)return;_docFrom=from||'cfg';document.getElementById('doc-tit').textContent=d.t;document.getElementById('doc-body').innerHTML=d.h;showV('vdoc');try{document.querySelector('#vdoc .sc').scrollTop=0;}catch(e){}}
function fecharDoc(){if(_docFrom==='planos'){showV('vplanos');}else{showV('vapp');try{goPg('p-cfg');}catch(e){}}}
// leitura de documento em modal (sem sair do onboarding/consentimento)
function verDoc(id){const d=DOCS[id];if(!d)return;try{document.getElementById('mdocread-t').textContent=d.t;document.getElementById('mdocread-b').innerHTML=d.h;openMod('mdocread');const sc=document.querySelector('#mdocread .sheet');if(sc)sc.scrollTop=0;}catch(e){}}

// ── GATILHOS CONTEXTUAIS DO PREMIUM ──
let _snackTO=null;
function showPremSnack(msg){const s=document.getElementById('premsnack');if(!s)return;document.getElementById('premsnack-t').textContent=msg;s.classList.add('on');clearTimeout(_snackTO);_snackTO=setTimeout(hidePremSnack,6500);}
function hidePremSnack(){const s=document.getElementById('premsnack');if(s)s.classList.remove('on');}
function premSnackTap(){hidePremSnack();abrirPremium();}
function premNudge(kind){
  try{
    if(isPremium())return;
    const k='dr_premnudge_'+uid();const last=+(ls(k)||0);const now=Date.now();
    if(now-last < 2*864e5)return;   // no máximo 1x a cada 2 dias
    ls(k,now);
    let msg='📊 Descubra seu raio-x completo no premium';
    if(kind==='resist')msg='💪 Resistência registrada! Veja quanto você já economizou';
    else if(kind==='streak')msg='🔥 Que sequência! Veja seu padrão completo';
    setTimeout(()=>showPremSnack(msg),1100);
  }catch(e){}
}

// ══ GUIA DO T-BREAK (pausa canábica) ══
const TB_HUMOR=['😣','😕','😐','🙂','😌'];
// REVISÃO: libera todos os dias (trocar para false antes do lançamento p/ voltar ao desbloqueio diário)
const TB_UNLOCK_ALL=false;
function tbLiberadoAte(tb){return TB_UNLOCK_ALL?tb.trilha:tbDiaAtual(tb);}
// check-in diário (inspirado nos formulários de acompanhamento do grupo de pausa — Desprô/Platô)
const TB_SINT=['Dor de cabeça','Náusea','Irritabilidade','Concentração','Apetite','Humor','Insônia'];
const TB_SUBS=['Álcool','Tabaco','Outra'];
let _tbQ={};
function tbQScale(k,n,el){_tbQ[k]=n;try{const row=el.parentElement;row.querySelectorAll('button').forEach(function(b){b.classList.remove('on');});el.classList.add('on');}catch(e){}vib(5);}
function tbQBool(k,v,el){_tbQ[k]=v;try{el.parentElement.querySelectorAll('button').forEach(function(b){b.classList.remove('on');});el.classList.add('on');}catch(e){}if(k==='sonho'){const box=document.getElementById('tbq-sonhotxt');if(box)box.style.display=v?'block':'none';}vib(5);}
function tbQChip(k,v,el){
  if(k==='subs'&&v==='Nenhuma'){_tbQ.subs=[];_tbQ.subsNone=true;}
  else if(k==='sint'&&v==='Nenhum'){_tbQ.sint=[];_tbQ.sintNone=true;}
  else{
    const arr=_tbQ[k]||[];const i=arr.indexOf(v);if(i>=0)arr.splice(i,1);else arr.push(v);_tbQ[k]=arr;
    if(k==='subs')_tbQ.subsNone=false;if(k==='sint')_tbQ.sintNone=false;
  }
  // re-render chips do grupo
  try{
    const wrap=el.closest('.tbq-chips');if(wrap){const isN=(k==='sint'?_tbQ.sintNone:_tbQ.subsNone);wrap.querySelectorAll('button').forEach(function(b){const val=b.getAttribute('data-v');const none=(val==='Nenhum'||val==='Nenhuma');b.classList.toggle('on',none?!!isN:((_tbQ[k]||[]).indexOf(val)>=0));});}
  }catch(e){}
  vib(5);
}
const TBREAK7=[
  {ic:'🌱',tema:'O primeiro passo',esperar:'No começo o corpo ainda está se ajustando — talvez você sinta pouca coisa hoje, ou uma leve inquietação. O mais importante agora é a <b>decisão</b> e o porquê dela.',ferramenta:{t:'Defina sua intenção',x:'Antes de tudo: por que você quer essa pausa? Ter isso claro é o que te segura nos dias difíceis. Respire fundo 3 vezes e escreva.'},prompt:'Por que decidi fazer essa pausa agora? O que espero sentir ou ganhar?',ref:'Guia de Pausa Canábica — Desprô/@dichavando.'},
  {ic:'🌊',tema:'A onda começa a subir',esperar:'Entre 24 e 72h os sintomas costumam aparecer: sono mais agitado, irritabilidade, talvez menos apetite. Não é fraqueza — é o cérebro <b>reajustando os receptores</b>.',ferramenta:{t:'Respiração 4-7-8',x:'Inspire por 4, segure por 7, solte por 8. Ativa o sistema nervoso parassimpático e acalma a fissura.',acao:{label:'Abrir respiração',fn:"showV('vresp')"}},prompt:'Como está meu corpo hoje? O que eu sinto quando bate a vontade?'},
  {ic:'⛰️',tema:'O pico',esperar:'Aqui costuma ser o dia mais intenso — o <b>pico da abstinência</b>. Irritabilidade, ansiedade, insônia e sonhos vívidos são comuns e passam. Lembre: a onda tem pico E fim.',ferramenta:{t:'Mexa o corpo',x:'Exercício aeróbico (caminhar, correr, pedalar) aumenta a anandamida — um canabinoide natural ligado ao bem-estar — e ajuda o sistema endocanabinoide a se reequilibrar.',acao:{label:'Grounding 5-4-3-2-1',fn:"showV('vgrd')"}},prompt:'Qual foi o momento mais difícil hoje e como eu atravessei?',ref:'Exercício ↑ anandamida — Guia Desprô; literatura de abstinência de cannabis.'},
  {ic:'🥗',tema:'Cuidar do corpo',esperar:'O pico começa a ceder, mas o sono ainda pode estar instável. Cuidar da <b>alimentação e da hidratação</b> faz diferença agora.',ferramenta:{t:'Ômega-3 no prato',x:'O corpo usa ácidos graxos ômega-3 pra produzir endocanabinoides. Peixes, linhaça, chia, nozes e soja ajudam. Beba água e vá com calma na cafeína.'},prompt:'Como andam meu sono e minha alimentação? Como quero cuidar do corpo amanhã?',ref:'Ômega-3 e endocanabinoides — Guia Desprô.'},
  {ic:'🔄',tema:'Os rituais',esperar:'A tolerância não é só química — é <b>comportamental</b>. Os rituais e horários do uso puxam a vontade. Perceber isso é meio caminho.',ferramenta:{t:'Troque um ritual',x:'Pense num momento que puxava o uso (depois do trampo, antes de dormir…). Escolha algo pra colocar no lugar: um chá, um alongamento, uma música.'},prompt:'Qual ritual mais puxa minha vontade? Por o que eu posso trocar?',ref:'Tolerância comportamental — Guia Desprô.'},
  {ic:'🌅',tema:'A onda desce',esperar:'Muita gente começa a notar melhoras agora: <b>sono mais profundo, mais clareza, humor estabilizando</b>. Repare nos ganhos — isso motiva.',ferramenta:{t:'Colha os ganhos',x:'Feche os olhos e note: o que está melhor do que no dia 1? Reconhecer o progresso fortalece a decisão.'},prompt:'O que melhorou desde que comecei? Do que tenho orgulho?'},
  {ic:'🏆',tema:'Uma semana atravessada',esperar:'Sete dias! Para muitos, <b>uma semana já causa impacto real na tolerância</b>. A fase mais aguda costuma ficar pra trás agora — daqui pra frente é consolidar.',ferramenta:{t:'Marque a conquista',x:'Pare um instante e reconheça: você atravessou a parte mais dura. Se sua trilha termina aqui, siga com consciência; se continua, o corpo agora joga a seu favor.'},prompt:'O que essa semana me ensinou sobre mim e sobre meu uso?',ref:'1 semana já impacta a tolerância — Guia Desprô.'},
  {ic:'😴',tema:'Sono em reconstrução',esperar:'Na segunda semana o sono costuma <b>firmar aos poucos</b>. Sonhos muito vívidos ainda podem aparecer — é o cérebro recuperando as fases de sono REM que o uso suprimia.',ferramenta:{t:'Higiene do sono',x:'Horário fixo pra deitar, tela longe 30 min antes, quarto escuro e fresco. Se não dormir, levante e faça algo calmo até o sono voltar — não force.'},prompt:'Como tenho dormido? O que ajuda e o que atrapalha meu sono?',ref:'Recuperação do sono REM na abstinência — literatura de cannabis.'},
  {ic:'🧠',tema:'A névoa levanta',esperar:'Foco e memória costumam <b>clarear</b> nesta fase. Coisas que pareciam nubladas ficam mais nítidas. Aproveite essa lucidez pra algo que importa.',ferramenta:{t:'Uma tarefa adiada',x:'Escolha UMA coisa que você vinha empurrando e faça só o primeiro passo hoje. A clareza mental nova é combustível — use a favor de você.'},prompt:'O que ficou mais claro na minha cabeça? No que quero usar essa lucidez?'},
  {ic:'💪',tema:'Energia de volta',esperar:'A disposição tende a <b>voltar</b> agora. O corpo pede movimento — e movimento acelera todo o reequilíbrio químico.',ferramenta:{t:'Movimente-se hoje',x:'20 minutos que seja: caminhar, dançar, pedalar, alongar. Além de melhorar o humor, ajuda o sistema endocanabinoide a se restaurar.',acao:{label:'Abrir respiração',fn:"showV('vresp')"}},prompt:'Como está minha energia? O que meu corpo pede hoje?'},
  {ic:'🫂',tema:'As situações sociais',esperar:'Rolês, amigos e ambientes ligados ao uso são <b>gatilhos fortes</b>. Não dá pra evitar tudo — dá pra chegar preparado.',ferramenta:{t:'Seu plano social',x:'Pense numa situação que vem por aí. Combine consigo: o que vai responder se te oferecerem, com quem pode contar, e uma saída se apertar.'},prompt:'Que situação social me preocupa? Como quero me cuidar nela?'},
  {ic:'🎯',tema:'Reencontrar o prazer',esperar:'Nos primeiros dias muita coisa parece sem graça — é a <b>anedonia</b> temporária, o cérebro recalibrando a dopamina. Ela cede, e o prazer nas coisas simples volta.',ferramenta:{t:'Cardápio de prazeres',x:'Liste 3 coisas que te davam prazer sem uso: um som, uma comida, um lugar, uma pessoa. Escolha uma pra fazer hoje, de verdade e presente.'},prompt:'O que me dá prazer sem depender do uso? O que quero reaproximar?',ref:'Anedonia e recalibração da dopamina — literatura de abstinência.'},
  {ic:'📝',tema:'Seus padrões',esperar:'Você já tem dias de registro. Olhar pra trás revela <b>o que dispara a vontade</b> e o que te ajuda a atravessar. Autoconhecimento vira estratégia.',ferramenta:{t:'Releia seu diário',x:'Volte nos registros desta pausa. Que padrões aparecem? Horários, emoções, situações? Anote o que mais se repete.'},prompt:'Que padrão se repete nos meus registros? O que faço com isso?'},
  {ic:'🌟',tema:'Duas semanas!',esperar:'Quinze dias. Sono, humor e clareza costumam estar <b>bem mais estáveis</b> agora. Você provou que consegue sustentar — isso muda a relação de força com o hábito.',ferramenta:{t:'Reconheça o quanto andou',x:'Compare como você estava no dia 1 e hoje. Escreva 3 diferenças que você sente. Guardar isso é combustível pros próximos dias.'},prompt:'Como estou diferente de duas semanas atrás? Do que tenho mais orgulho?',ref:'Estabilização em ~2 semanas — Guia Desprô.'},
  {ic:'🧭',tema:'Quem sou sem isso',esperar:'Nesta fase surge uma pergunta boa: <b>quem eu sou fora do uso?</b> Sem a substância mediando tudo, você reencontra gostos, ritmos e vontades próprias.',ferramenta:{t:'Sua bússola',x:'Escreva 3 valores que importam pra você (ex.: liberdade, cuidado, criatividade). Como o seu dia de hoje conversa com eles?'},prompt:'O que é importante pra mim, no fundo? Estou vivendo perto disso?'},
  {ic:'🔥',tema:'Quando a vontade volta',esperar:'Mesmo mais firme, a vontade pode <b>reaparecer forte e do nada</b>, puxada por estresse ou memória. Isso é normal e não apaga seu progresso.',ferramenta:{t:'Surfar a fissura',x:'Quando bater: não lute nem obedeça. Observe onde sente no corpo, respire, e acompanhe a onda subir e descer. Em geral passa em 15-20 min.',acao:{label:'Grounding 5-4-3-2-1',fn:"showV('vgrd')"}},prompt:'Quando a vontade bate hoje, o que ela está tentando me dizer?'},
  {ic:'🌿',tema:'Respira e consolida',esperar:'Dia de <b>assentar</b>. Menos sintoma, mais rotina. A pausa vai deixando de ser esforço e virando um jeito novo de estar.',ferramenta:{t:'Um momento só seu',x:'Reserve 10 minutos de silêncio hoje — um chá, uma janela, um som ambiente. Sem tela. Só você e o momento.'},prompt:'Como é estar comigo mesmo sem pressa hoje?'},
  {ic:'🤝',tema:'Vínculos que sustentam',esperar:'Atravessar sozinho é mais difícil. <b>Apoio</b> — de gente, de grupo, de profissional — multiplica sua força. Pedir ajuda é estratégia, não fraqueza.',ferramenta:{t:'Chegue em alguém',x:'Mande mensagem pra uma pessoa de confiança e conte que você está numa pausa. Dividir a jornada a torna mais leve e mais real.'},prompt:'Com quem eu posso contar nessa? Como quero cuidar dos meus vínculos?'},
  {ic:'🎨',tema:'Canalizar a energia',esperar:'Com a disposição de volta, sobra energia. <b>Direcioná-la</b> pra algo que te move — criar, aprender, construir — preenche o espaço que o uso ocupava.',ferramenta:{t:'Faça algo com as mãos',x:'Cozinhar, desenhar, escrever, mexer numa planta, tocar algo. Uma atividade com as mãos ancora a mente no presente.'},prompt:'O que eu gostaria de criar ou retomar com essa energia nova?'},
  {ic:'🌤️',tema:'Humor mais firme',esperar:'A irritabilidade dos primeiros dias costuma ter <b>ficado pra trás</b>. O humor fica mais constante — menos altos e baixos puxados pela química.',ferramenta:{t:'Termômetro do humor',x:'Repare como seu humor variou nesta semana. Está mais estável? O que mais influenciou os dias bons?'},prompt:'Como está meu humor agora, comparado ao início?'},
  {ic:'🏅',tema:'Três semanas!',esperar:'Vinte e um dias. Diz o ditado que 3 semanas ajudam a <b>firmar um novo hábito</b> — e você está construindo o seu. O uso já não comanda sua rotina.',ferramenta:{t:'Escreva pra você',x:'Deixe um recado pro você do dia 1, contando como é estar aqui. Guardar essa carta fortalece o caminho que você escolheu.'},prompt:'O que eu diria hoje pra mim mesmo de três semanas atrás?',ref:'Formação de hábitos — literatura comportamental.'},
  {ic:'🪞',tema:'Autoconhecimento',esperar:'Longe do piloto automático, você enxerga melhor <b>seus gatilhos, defesas e necessidades</b>. Essa é a colheita silenciosa da pausa.',ferramenta:{t:'O que o uso cobria',x:'Com honestidade e sem julgamento: o que o uso costumava anestesiar ou adiar? Nomear isso é o começo de cuidar de verdade.'},prompt:'O que eu percebo em mim agora que antes passava batido?'},
  {ic:'💰',tema:'O que você recuperou',esperar:'Além da saúde, a pausa devolve <b>tempo e dinheiro</b>. Ver isso concreto costuma ser um empurrão e tanto.',ferramenta:{t:'Faça as contas',x:'Estime quanto você deixou de gastar e quantas horas ganhou nestas semanas. O que você quer fazer com esse tempo e essa grana?'},prompt:'O que eu ganhei de tempo e dinheiro? Onde quero investir isso?'},
  {ic:'🌊',tema:'Ondas cada vez mais raras',esperar:'A fissura ainda pode dar as caras, mas <b>mais espaçada e mais fraca</b>. Você já tem repertório pra atravessar sem drama.',ferramenta:{t:'Sua âncora',x:'Escolha uma frase-âncora pra quando a vontade vier (ex.: isso passa, e eu escolho como agora). Repita e respire.'},prompt:'Qual frase me segura nos momentos de vontade?'},
  {ic:'🛠️',tema:'Sua caixa de ferramentas',esperar:'Você foi juntando o que funciona: respiração, movimento, apoio, rituais novos. Essa <b>caixa de ferramentas</b> fica com você pra sempre.',ferramenta:{t:'Liste o que funciona',x:'Anote as 3 estratégias que mais te ajudaram nesta pausa. É seu kit de emergência pra qualquer momento difícil, agora ou depois.'},prompt:'Quais são as ferramentas que mais me ajudaram até aqui?'},
  {ic:'🌅',tema:'Nova rotina',esperar:'O dia a dia já tem <b>outra forma</b> sem o uso no centro. Vale olhar o que dessa rotina nova você quer manter.',ferramenta:{t:'Desenhe seu dia bom',x:'Como seria um dia realista e bom pra você daqui pra frente? Escreva os pontos principais, do acordar ao dormir.'},prompt:'Que partes da minha rotina nova eu quero guardar?'},
  {ic:'💚',tema:'Autocompaixão',esperar:'Talvez tenha tido tropeços no caminho — tudo bem. <b>Redução de danos não é perfeição</b>, é cuidado. Falar consigo com gentileza sustenta mudança melhor que cobrança.',ferramenta:{t:'Fale como a um amigo',x:'Pense em algo que você se cobrou nesta pausa. Agora responda como responderia a um amigo querido na mesma situação.'},prompt:'Onde eu posso ser mais gentil comigo nessa jornada?'},
  {ic:'🧩',tema:'Integrar o aprendido',esperar:'Perto do fim, a pergunta muda: <b>o que dessa experiência fica?</b> A pausa foi um laboratório sobre você e seu uso.',ferramenta:{t:'Suas 3 descobertas',x:'Resuma em 3 frases o que você aprendeu sobre sua relação com a substância nestas semanas.'},prompt:'Quais foram minhas maiores descobertas nesta pausa?'},
  {ic:'🗺️',tema:'O plano do depois',esperar:'Chegou a hora de decidir <b>o próximo passo com consciência</b>: seguir sem uso, retomar de forma mais consciente e ocasional, ou repetir a pausa quando precisar. Não há certo — há o seu.',ferramenta:{t:'Escreva seu plano',x:'Defina como você quer se relacionar com o uso a partir daqui. Se for voltar, com quais limites? Se for seguir, com quais apoios?'},prompt:'Como quero me relacionar com o uso a partir de agora?',ref:'Uso consciente e prevenção de recaída — redução de danos.'},
  {ic:'✨',tema:'Véspera',esperar:'Falta um passo. Antes do fim, vale <b>sentir o caminho inteiro</b> — de onde você saiu até aqui.',ferramenta:{t:'Olhe pra trás',x:'Releia seu diário do dia 1 até agora. Perceba a distância que você percorreu. Amanhã você fecha essa jornada.'},prompt:'Olhando toda a pausa, o que mais me marca?'},
  {ic:'🏆',tema:'Um mês inteiro!',esperar:'Trinta e um dias. Um mês de pausa é uma <b>reconfiguração profunda</b>: tolerância, sono, humor e clareza reequilibrados. Você fez isso. O que vem agora, você escolhe de olhos abertos.',ferramenta:{t:'Celebre e decida',x:'Reconheça o tamanho do que você atravessou. E leve com você o plano que traçou — a pausa acaba, o que você aprendeu não.'},prompt:'Quem eu me tornei neste mês? O que levo daqui pra vida?',ref:'Um mês de pausa e reequilíbrio — Guia Desprô; literatura de cannabis.'}
];
function gTb(){return ls('dr_tb_'+uid())||null;}
function sTb(o){ls('dr_tb_'+uid(),o);}
function tbInfo(d){return TBREAK7[Math.min(d-1,TBREAK7.length-1)];}
function tbDiaAtual(tb){if(!tb)return 0;const i=new Date(tb.inicio+'T12:00:00'),h=new Date(hoje()+'T12:00:00');const d=Math.floor((h-i)/864e5)+1;return Math.max(1,Math.min(tb.trilha,d));}
function abrirTbreak(){showV('vtbreak');if(!ls('dr_tbtut_'+uid())){ls('dr_tbtut_'+uid(),1);setTimeout(()=>openMod('mtbtut'),200);}renderTbreak();}
function tbIniciar(n){if(![7,14,31].includes(n))return;sTb({trilha:n,inicio:hoje(),dias:{}});vib(12);try{sfx('start');}catch(e){}renderTbreak();tbNudgePush();}
// sugere ativar notificações pra receber o lembrete diário da pausa (1x)
function tbNudgePush(){
  try{
    if(ls('dr_tbpushnudge_'+uid()))return;
    if(typeof pushSuportado==='function'&&!pushSuportado())return;
    navigator.serviceWorker.ready.then(function(r){return r.pushManager.getSubscription();}).then(function(sub){
      if(sub)return; // já recebe notificações
      ls('dr_tbpushnudge_'+uid(),1);
      setTimeout(function(){toast('🔔 Ative as notificações de cuidado (em Configurações) pra receber o lembrete diário da pausa 💚');},1400);
    }).catch(function(){});
  }catch(e){}
}
function tbReset(){if(!confirm('Recomeçar a jornada? O diário desta pausa será apagado.'))return;ls('dr_tb_'+uid(),null);try{if(_SB&&U&&U.id!=='demo')_SB.rpc('tbreak_fim');}catch(e){}renderTbreak();}
// ── CERTIFICADO / STORY compartilhável ──
function _roundRect(ctx,x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function tbDesenharCert(cb){
  const tb=gTb();if(!tb){cb(null);return;}
  const N=tb.trilha;let feitos=0;for(let d=1;d<=N;d++){if(tbDayDone(tb,d))feitos++;}
  const W=1080,H=1920,cv=document.createElement('canvas');cv.width=W;cv.height=H;const c=cv.getContext('2d');
  // fundo — tom floresta ao amanhecer
  const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#0d2a1e');g.addColorStop(.42,'#123141');g.addColorStop(.74,'#1f2b52');g.addColorStop(1,'#2a1e46');
  c.fillStyle=g;c.fillRect(0,0,W,H);
  // estrelas
  c.fillStyle='#fff';const sr=[[90,150,2],[300,90,1.5],[520,180,1.6],[760,120,2],[960,220,1.5],[140,360,1.5],[900,420,2],[1000,700,1.6],[70,620,1.7],[980,1000,1.6],[60,980,1.5],[120,1500,1.6],[1010,1420,1.7],[80,1650,1.5],[960,1650,1.6]];
  sr.forEach(function(s){c.globalAlpha=.5;c.beginPath();c.arc(s[0],s[1],s[2],0,7);c.fill();});c.globalAlpha=1;
  // brilhos
  const glow1=c.createRadialGradient(180,300,0,180,300,420);glow1.addColorStop(0,'rgba(91,192,111,.35)');glow1.addColorStop(1,'transparent');c.fillStyle=glow1;c.fillRect(0,0,W,H);
  const glow2=c.createRadialGradient(920,1500,0,920,1500,460);glow2.addColorStop(0,'rgba(179,135,242,.35)');glow2.addColorStop(1,'transparent');c.fillStyle=glow2;c.fillRect(0,0,W,H);
  c.textAlign='center';
  // wordmark
  c.fillStyle='rgba(255,255,255,.72)';c.font='700 40px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('dichava.app', W/2, 180);
  c.fillStyle='#8FE3A6';c.font='800 30px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('GUIA DO T-BREAK', W/2, 232);
  // troféu
  c.font='210px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('🏆', W/2, 560);
  // título
  c.fillStyle='#fff';c.font='800 92px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('Concluí minha', W/2, 720);c.fillText('pausa canábica', W/2, 820);
  // badge dias
  const bw=520,bx=(W-bw)/2,by=900,bh=150;const bg=c.createLinearGradient(bx,by,bx+bw,by+bh);bg.addColorStop(0,'#5BC06F');bg.addColorStop(1,'#6B45C4');c.fillStyle=bg;_roundRect(c,bx,by,bw,bh,42);c.fill();
  c.fillStyle='#fff';c.font='800 110px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText(N+' dias', W/2, by+108);
  // estrelas conquistadas
  c.font='64px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('⭐⭐⭐⭐⭐', W/2, 1180);
  c.fillStyle='rgba(255,255,255,.85)';c.font='700 46px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText((feitos*3)+' estrelas conquistadas', W/2, 1270);
  // frase
  c.fillStyle='rgba(255,255,255,.7)';c.font='400 44px -apple-system,Segoe UI,Roboto,sans-serif';
  c.fillText('Provei pra mim que consigo.', W/2, 1400);c.fillText('Um passo de cada vez. 💚', W/2, 1466);
  // data
  try{const dt=new Date(tb.inicio+'T12:00:00');const opt={day:'2-digit',month:'short',year:'numeric'};const ini=dt.toLocaleDateString('pt-BR',opt);const fim=new Date().toLocaleDateString('pt-BR',opt);c.fillStyle='rgba(255,255,255,.5)';c.font='400 36px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText(ini+'  —  '+fim, W/2, 1560);}catch(e){}
  // rodapé
  c.fillStyle='rgba(255,255,255,.55)';c.font='700 40px -apple-system,Segoe UI,Roboto,sans-serif';c.fillText('@dichavandoard · redução de danos', W/2, 1800);
  // mascote (se disponível) no topo
  try{if(typeof brotoDataURI==='function'){const img=new Image();img.onload=function(){c.drawImage(img,W/2-70,260,140,140);cv.toBlob(function(b){cb(b);},'image/png');};img.onerror=function(){cv.toBlob(function(b){cb(b);},'image/png');};img.src=brotoDataURI();return;}}catch(e){}
  cv.toBlob(function(b){cb(b);},'image/png');
}
function tbResumo(){
  const tb=gTb();if(!tb)return null;const N=tb.trilha;
  let dias=0,sono=[],bfis=[],bemo=[],exerc=0,exercTot=0,sonhos=0,sonhoTot=0,subsDias=0,sint={},serie=[];
  for(let d=1;d<=N;d++){const x=tb.dias&&tb.dias[d];if(!x)continue;const q=x.q||{};
    const has=x.humor||q.sono||q.bfis||q.sonho!==undefined||q.exerc!==undefined||(q.sint&&q.sint.length)||(q.subs&&q.subs.length)||x.texto;if(!has)continue;dias++;
    const bm=(x.humor&&TB_HVAL[x.humor])?TB_HVAL[x.humor]:0;
    if(q.sono)sono.push(q.sono);if(q.bfis)bfis.push(q.bfis);if(bm)bemo.push(bm);
    if(q.exerc!==undefined){exercTot++;if(q.exerc===1)exerc++;}
    if(q.sonho!==undefined){sonhoTot++;if(q.sonho===1)sonhos++;}
    if((q.subs&&q.subs.length))subsDias++;
    (q.sint||[]).forEach(function(s){sint[s]=(sint[s]||0)+1;});
    serie.push({d:d,sono:q.sono||0,bemo:bm,bfis:q.bfis||0});
  }
  const avg=function(a){return a.length?(a.reduce(function(x,y){return x+y;},0)/a.length):0;};
  const sintTop=Object.keys(sint).sort(function(a,b){return sint[b]-sint[a];}).slice(0,4).map(function(k){return [k,sint[k]];});
  return {dias:dias,sono:avg(sono),bfis:avg(bfis),bemo:avg(bemo),exerc:exerc,exercTot:exercTot,sonhos:sonhos,sonhoTot:sonhoTot,subsDias:subsDias,sintTop:sintTop,serie:serie};
}
function _tbDonut(part,tot,color,emoji,label){
  const pct=tot?Math.max(0,Math.min(1,part/tot)):0;const R=32,C=2*Math.PI*R,fin=C*(1-pct);
  return '<div class="tba-donut"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="'+R+'" fill="none" stroke="rgba(140,140,160,.15)" stroke-width="9"/><circle class="tba-ring" cx="40" cy="40" r="'+R+'" fill="none" stroke="'+color+'" stroke-width="9" stroke-linecap="round" stroke-dasharray="'+C.toFixed(1)+'" style="--c:'+C.toFixed(1)+';--fin:'+fin.toFixed(1)+'" transform="rotate(-90 40 40)"/></svg><div class="tba-donut-c"><div class="tba-donut-e">'+emoji+'</div><b>'+part+'/'+tot+'</b></div><div class="tba-donut-l">'+label+'</div></div>';
}
function abrirTbAnalise(){
  const r=tbResumo();const el=document.getElementById('mtbanalise-c');if(!el)return;
  if(!r||r.dias===0){el.innerHTML='<div class="tba-empty">🌱<br>Faça os check-ins diários e sua análise aparece aqui — médias de sono, bem-estar, sintomas e mais.</div>';openMod('mtbanalise');return;}
  const f1=function(v){return v?v.toFixed(1).replace('.',','):'—';};
  let h='<div class="tba-sub">✨ Compilado dos seus <b>'+r.dias+'</b> check-in'+(r.dias>1?'s':'')+' — o retrato da sua pausa.</div>';
  // médias em destaque
  h+='<div class="tba-grid">';
  h+='<div class="tba-tile" style="--i:0"><div class="tba-emo">😴</div><b>'+f1(r.sono)+'</b><span>sono médio</span></div>';
  h+='<div class="tba-tile" style="--i:1"><div class="tba-emo">💪</div><b>'+f1(r.bfis)+'</b><span>bem-estar físico</span></div>';
  h+='<div class="tba-tile" style="--i:2"><div class="tba-emo">💚</div><b>'+f1(r.bemo)+'</b><span>ânimo médio</span></div>';
  h+='</div>';
  // donuts
  h+='<div class="tba-sect">🎯 Hábitos na pausa</div><div class="tba-donuts">';
  h+=_tbDonut(r.exerc,r.exercTot||0,'#5BC06F','🏃','dias c/ exercício');
  h+=_tbDonut(r.sonhos,r.sonhoTot||0,'#6B45C4','💭','noites c/ sonhos');
  h+=_tbDonut(r.subsDias,r.dias,'#F2B705','🌿','dias c/ subst.');
  h+='</div>';
  // candles — ritmo dia a dia
  if(r.serie.length>=2){
    const maxBars=14,serie=r.serie.slice(-maxBars);
    h+='<div class="tba-sect">🕯️ Ritmo dia a dia</div><div class="tba-legend"><span class="tbl-s tbl-sono">Sono</span><span class="tbl-s tbl-emo">Ânimo</span></div>';
    h+='<div class="tba-candles">'+serie.map(function(o,i){
      var hs=o.sono?(o.sono/5*100):0,he=o.bemo?(o.bemo/5*100):0;
      return '<div class="tba-cd" style="--i:'+i+'"><div class="tba-cd-bars"><span class="tba-cbar tba-cb-sono" style="height:'+hs+'%"></span><span class="tba-cbar tba-cb-emo" style="height:'+he+'%"></span></div><div class="tba-cd-d">'+o.d+'</div></div>';
    }).join('')+'</div>';
    if(r.serie.length>maxBars)h+='<div class="tba-note" style="margin-top:6px">Mostrando os últimos '+maxBars+' dias.</div>';
  }
  // sintomas
  if(r.sintTop.length){h+='<div class="tba-sect">🤕 Sintomas mais frequentes</div><div class="tba-sint">'+r.sintTop.map(function(o){return '<span class="tba-chip">'+o[0]+' · '+o[1]+'x</span>';}).join('')+'</div>';}
  else h+='<div class="tba-sect">🙌 Sintomas</div><div class="tba-sint"><span class="tba-chip tba-chip-ok">Nenhum sintoma registrado!</span></div>';
  h+='<div class="tba-note">Escala de 1 (muito ruim) a 5 (muito bom). É um retrato pessoal do seu processo — leve pra reflexão, não é diagnóstico. 💚</div>';
  el.innerHTML=h;openMod('mtbanalise');
}
function tbGerarCert(){
  toast('🎨 Gerando seu certificado...');
  try{sfx('star');}catch(e){}
  tbDesenharCert(function(blob){
    if(!blob){toast('Não consegui gerar agora.');return;}
    const file=new File([blob],'meu-tbreak-dichava.png',{type:'image/png'});
    const txt='Concluí minha pausa canábica no dichava.app 🌱🏆';
    if(navigator.canShare&&navigator.canShare({files:[file]})){
      navigator.share({files:[file],title:'Meu T-break',text:txt}).catch(function(){});
    }else{
      const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='meu-tbreak-dichava.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href);},2000);
      toast('📥 Certificado salvo! É só postar nos stories 💚');
    }
  });
}
function tbMissOf(tb,d){const x=(tb.dias&&tb.dias[d])||{};return x.m||[false,false,false];}
function tbDayDone(tb,d){const m=tbMissOf(tb,d);return m[0]&&m[1]&&m[2];}
const TB_GUIA=['Cada dia é um passo. Bora começar? \u{1F331}','Respira — você consegue atravessar. \u{1F4AA}','Hoje pode ser o mais difícil, e você já está aqui.','Seu corpo agradece o cuidado. \u{1F957}','Perceba os padrões, sem se julgar. \u{1F504}','Sente a onda descendo? \u{1F305}','Você chegou até aqui. Que orgulho! \u{1F3C6}'];
const TB_ART=[
'<svg viewBox="0 0 100 100"><circle cx="74" cy="27" r="13" fill="#FFD86B"/><path d="M50 84V52" stroke="#2E7D32" stroke-width="5" stroke-linecap="round"/><path d="M50 58c-11 0-20-7-22-18 12 0 21 7 22 18Z" fill="#7BD98A"/><path d="M50 52c0-12 9-21 21-21 0 12-9 21-21 21Z" fill="#5BC06F"/><ellipse cx="50" cy="88" rx="24" ry="4" fill="#6B4A2E" opacity=".22"/></svg>',
'<svg viewBox="0 0 100 100"><path d="M10 72c11-3 15 5 26 5s15-8 26-8 13 5 24 5" fill="none" stroke="#4FC3E8" stroke-width="6" stroke-linecap="round"/><path d="M14 56c15-30 34-13 40-4 8-30 30-11 34-3" fill="none" stroke="#2E9AC4" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="24" r="9" fill="#BEE7F5"/></svg>',
'<svg viewBox="0 0 100 100"><circle cx="72" cy="28" r="11" fill="#FFD86B"/><path d="M50 18 84 80H16Z" fill="#7C8FA6"/><path d="M50 18 68 50 58 58 50 47 42 58 32 50Z" fill="#EAF0F6"/><path d="M50 18 84 80H50Z" fill="#5E7286"/></svg>',
'<svg viewBox="0 0 100 100"><path d="M50 84S16 62 16 39a17 17 0 0 1 34-6 17 17 0 0 1 34 6c0 23-34 45-34 45Z" fill="#F06A8C"/><path d="M50 60c0-12 9-20 20-20 0 12-9 20-20 20Z" fill="#5BC06F"/><path d="M50 60c0-9-7-15-16-15 0 10 7 15 16 15Z" fill="#7BD98A"/></svg>',
'<svg viewBox="0 0 100 100"><path d="M26 40a28 28 0 0 1 50-5" fill="none" stroke="#9575CD" stroke-width="6.5" stroke-linecap="round"/><path d="M78 18v18H60" fill="none" stroke="#9575CD" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M74 60a28 28 0 0 1-50 5" fill="none" stroke="#6B45C4" stroke-width="6.5" stroke-linecap="round"/><path d="M22 82V64h18" fill="none" stroke="#6B45C4" stroke-width="6.5" stroke-linecap="round" stroke-linejoin="round"/><circle cx="50" cy="50" r="7" fill="#B387F2"/></svg>',
'<svg viewBox="0 0 100 100"><path d="M18 66a32 32 0 0 1 64 0Z" fill="#FFB86B"/><circle cx="50" cy="66" r="18" fill="#FFD86B"/><g stroke="#FF9A4D" stroke-width="4.5" stroke-linecap="round"><path d="M50 32v-8"/><path d="M22 44l-6-5"/><path d="M78 44l6-5"/></g><path d="M12 80c11-3 15 3 26 3s15-6 24-6 13 3 26 3" fill="none" stroke="#4FC3E8" stroke-width="5" stroke-linecap="round"/></svg>',
'<svg viewBox="0 0 100 100"><path d="M33 20h34v15a17 17 0 0 1-34 0Z" fill="#FFD86B"/><path d="M33 25H21c0 11 5 17 13 19M67 25h12c0 11-5 17-13 19" fill="none" stroke="#F2B705" stroke-width="5" stroke-linecap="round"/><rect x="44" y="53" width="12" height="12" fill="#E0A106"/><path d="M32 76a10 10 0 0 1 10-8h16a10 10 0 0 1 10 8v6H32Z" fill="#7A4A28"/><path d="M50 29l3.2 6.4 7 1-5 5 1.2 7-6.4-3.4-6.4 3.4 1.2-7-5-5 7-1Z" fill="#fff"/></svg>'
];
const TB_HVAL={'😣':1,'😕':2,'😐':3,'🙂':4,'😌':5};
function renderTbreak(){
  const c=document.getElementById('tb-body');if(!c)return;
  const tb=gTb();
  if(!tb){
    const tracks=[[7,'⚡','Reset rápido','Uma semana já impacta a tolerância.','',''],[14,'🌟','Pausa firme','Duas semanas pra um reajuste mais profundo.','mais escolhida','best'],[31,'🏆','Reinício','Um mês pra reencontrar sua relação com a erva.','transformação','']];
    let s='<div class="tb-welcome"><img class="tb-guide-av" alt=""><div class="tb-welcome-b"><div class="tb-welcome-t">Bora começar sua pausa? 🌱</div><div class="tb-welcome-x">Uma pausa planejada pra reequilibrar seu corpo e sua relação com a erva — <b>dia a dia</b>, no seu ritmo.</div></div></div>';
    s+='<div id="tb-coletivo" class="tb-coletivo"></div>';
    s+='<div class="tb-sec">Escolha sua trilha</div><div class="tb-tracks">'+tracks.map(function(t){return '<button class="tb-track'+(t[5]==='best'?' tb-track-best':'')+'" onclick="tbIniciar('+t[0]+')">'+(t[4]?'<span class="tb-track-tag">'+t[4]+'</span>':'')+'<span class="tbt-n"><b>'+t[0]+'</b><span>dias</span></span><span class="tbt-ic">'+t[1]+'</span><span style="flex:1;min-width:0"><span class="tbt-t">'+t[2]+'</span><div class="tbt-d">'+t[3]+'</div></span><span class="tbt-go">→</span></button>';}).join('')+'</div>';
    s+='<div class="premnote" style="margin:8px 20px 0">Conteúdo inspirado no Guia de Pausa Canábica (Desprô/@dichavando) e na literatura sobre abstinência. Não substitui acompanhamento profissional.</div>';
    c.innerHTML=s;
    try{tbColetivo(false);}catch(e){}
    try{const av=c.querySelector('.tb-guide-av');if(av&&typeof brotoDataURI==='function')av.src=brotoDataURI();}catch(e){}
    return;
  }
  const N=tb.trilha,atual=tbDiaAtual(tb),info=tbInfo(atual);
  let feitos=0;for(let d=1;d<=N;d++){if(tbDayDone(tb,d))feitos++;}
  const allDone=feitos>=N;
  let h='';
  if(!allDone)h+='<button class="tb-analise-top" onclick="abrirTbAnalise()"><span>📊</span> Ver análise da pausa <b>›</b></button>';
  if(allDone){
    if(!ls('dr_tbdone_'+uid())){ls('dr_tbdone_'+uid(),1);setTimeout(function(){try{confete();}catch(e){}try{sfx('complete');}catch(e){}},350);}
    h+='<div class="tb-complete"><div class="tb-aur-c"></div><div class="tb-complete-tro">🏆</div><div class="tb-complete-t">Você completou a pausa!</div><div class="tb-complete-x">'+N+' dias atravessados · '+(feitos*3)+' estrelas conquistadas ⭐</div><div class="tb-complete-m">Você provou pra si mesmo(a) que consegue. Seja qual for o próximo passo, ele é seu. 💚</div><button class="tbcert-btn" onclick="tbGerarCert()">📤 Compartilhar meu certificado</button><button class="tbcert-btn tbcert-ghost" onclick="abrirTbAnalise()">📊 Ver análise da pausa</button></div>';
  } else {
    h+='<div class="tb-guide"><img class="tb-guide-av" alt=""><div class="tb-guide-b"><div class="tb-guide-t">Dia '+atual+' de '+N+' · '+info.tema+'</div><div class="tb-guide-x">'+TB_GUIA[(atual-1)%7]+'</div><div class="tb-prog-bar"><div style="width:'+Math.round(feitos/N*100)+'%"></div></div></div></div>';
    h+='<div id="tb-coletivo" class="tb-coletivo"></div>';
  }
  const W=320,cx0=160,amp=86,rowH=110,r=31;
  const pts=[];for(let d=1;d<=N;d++)pts.push({x:cx0+amp*Math.sin((d-1)*0.85),y:46+(d-1)*rowH});
  const totalH=pts[N-1].y+96;
  function curve(list){if(list.length<2)return list.length?('M '+list[0].x+' '+list[0].y):'';let s='M '+list[0].x+' '+list[0].y;for(let i=0;i<list.length-1;i++){const a=list[i],b=list[i+1],my=(a.y+b.y)/2;s+=' C '+a.x+' '+my+' '+b.x+' '+my+' '+b.x+' '+b.y;}return s;}
  let lastDone=0;for(let d=1;d<=N;d++){if(tbDayDone(tb,d))lastDone=d;}
  const upto=Math.max(1,Math.min(atual,lastDone+1));
  h+='<div class="tb-path" style="height:'+totalH+'px;width:'+W+'px"><svg class="tb-svg" viewBox="0 0 '+W+' '+totalH+'" width="'+W+'" height="'+totalH+'"><defs><linearGradient id="tbgrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8FE3A6"></stop><stop offset="1" stop-color="#B387F2"></stop></linearGradient></defs><path d="'+curve(pts)+'" fill="none" stroke="rgba(255,255,255,.16)" stroke-width="10" stroke-linecap="round"></path><path d="'+curve(pts.slice(0,upto))+'" fill="none" stroke="url(#tbgrad)" stroke-width="9" stroke-linecap="round" style="filter:drop-shadow(0 0 6px rgba(143,227,166,.5))"></path></svg>';
  for(let d=1;d<=N;d++){
    const m=tbMissOf(tb,d),dn=m[0]&&m[1]&&m[2],avail=d<=tbLiberadoAte(tb),now=!dn&&d===atual,lit=(m[0]?1:0)+(m[1]?1:0)+(m[2]?1:0),p=pts[d-1];
    const st=dn?' done':(now?' now':(avail?' avail':' locked'));
    const inner=dn?'✓':(avail?('<span class="tb-art">'+TB_ART[(d-1)%7]+'</span>'):'🔒');
    let stars='';for(let s=0;s<3;s++)stars+='<span class="'+(s<lit?'on':'')+'">★</span>';
    h+='<div class="tb-node'+st+'" style="left:'+(p.x-40)+'px;top:'+(p.y-r)+'px" onclick="abrirTbDia('+d+')"><div class="tb-dot">'+inner+'</div><div class="tb-stars">'+stars+'</div>'+(now?'<div class="tb-now-tag">HOJE</div>':'')+'</div>';
  }
  h+='</div>';
  const hd=[];for(let d=1;d<=N;d++){const x=tb.dias&&tb.dias[d];if(x&&x.humor&&tbDayDone(tb,d))hd.push([d,TB_HVAL[x.humor]||3,x.humor]);}
  if(hd.length>=2){
    h+='<div class="tb-sec">Sua jornada 📈</div><div class="tb-chart">'+hd.map(function(o){const pct=o[1]/5*100;return '<div class="tbc-col"><div class="tbc-bar-wrap"><div class="tbc-bar" style="height:'+pct+'%"></div></div><div class="tbc-emo">'+o[2]+'</div><div class="tbc-day">'+o[0]+'</div></div>';}).join('')+'</div><div class="tbc-cap">Seu humor a cada dia da pausa</div>';
  }
  const logs=[];for(let d=N;d>=1;d--){const x=tb.dias&&tb.dias[d];if(x&&tbDayDone(tb,d)&&(x.texto||x.humor))logs.push([d,x]);}
  if(logs.length)h+='<div class="tb-sec">Meu diário da pausa 📔</div>'+logs.map(function(l){return '<div class="tbdi"><div class="tbdi-h">'+(l[1].humor||'🌱')+' Dia '+l[0]+' · '+tbInfo(l[0]).tema+'</div>'+(l[1].texto?'<div class="tbdi-x">'+esc(l[1].texto)+'</div>':'')+'</div>';}).join('');
  h+='<div style="text-align:center;padding:18px 16px"><button class="btn bout bsm" onclick="tbReset()">'+(allDone?'Fazer outra pausa':'Recomeçar jornada')+'</button></div>';
  c.innerHTML=h;
  try{ if(allDone){ if(_SB&&U&&U.id!=='demo')_SB.rpc('tbreak_fim'); } else { tbColetivo(true,tb); } }catch(e){}
  try{const av=c.querySelector('.tb-guide-av');if(av&&typeof brotoDataURI==='function')av.src=brotoDataURI();}catch(e){}
}
async function tbColetivo(ativa,tb){
  const el=document.getElementById('tb-coletivo');if(!el)return;
  if(!_SB||!U||U.id==='demo'){el.style.display='none';return;}
  try{
    let n;
    if(ativa&&tb&&redePode('tbreak_ping')){const{data}=await _SB.rpc('tbreak_ping',{p_inicio:tb.inicio,p_trilha:tb.trilha});n=data;}
    else{const{data}=await _SB.rpc('tbreak_ativos');n=data;}
    n=parseInt(n,10);if(isNaN(n))n=0;
    el.innerHTML=tbColetivoHTML(ativa,n);
    el.style.display='flex';
  }catch(e){el.style.display='none';}
}
function tbColetivoHTML(ativa,n){
  let txt;
  if(ativa){
    const o=Math.max(0,n-1);
    txt=o>=1?('Voc\u00ea e mais <b>'+o+'</b> '+(o===1?'pessoa':'pessoas')+' est\u00e3o numa pausa de toler\u00e2ncia agora.'):'Voc\u00ea est\u00e1 cuidando da sua pausa hoje. \ud83c\udf31';
  }else{
    txt=n>=1?('<b>'+n+'</b> '+(n===1?'pessoa est\u00e1':'pessoas est\u00e3o')+' numa pausa de toler\u00e2ncia agora. Comece a sua.'):'Seja uma das primeiras a come\u00e7ar uma pausa hoje. \ud83c\udf31';
  }
  return '<span class="tb-col-ic">\ud83e\udd1d</span><span class="tb-col-tx">'+txt+'</span>';
}
let _tbSelDia=null,_tbHumor=null;
function abrirTbDia(d){
  const tb=gTb();if(!tb)return;const atual=tbLiberadoAte(tb);
  if(d>atual){toast('🔒 Esse dia libera em '+(d-atual)+(d-atual===1?' dia':' dias'));return;}
  _tbSelDia=d;const _dd=((tb.dias&&tb.dias[d])||{});_tbHumor=_dd.humor||null;_tbQ=Object.assign({},_dd.q||{});renderTbDiaModal();openMod('mtbdia');
}
function tbMissToggle(hEl){hEl.parentElement.classList.toggle('open');}
function tbFaqTog(hEl){hEl.parentElement.classList.toggle('open');}
function _tbScaleHTML(k,lo,hi){let s='<div class="tbq-scale">';for(let n=1;n<=5;n++)s+='<button class="'+(_tbQ[k]===n?'on':'')+'" onclick="tbQScale(\''+k+'\','+n+',this)">'+n+'</button>';return s+'</div><div class="tbq-ends"><span>'+lo+'</span><span>'+hi+'</span></div>';}
function _tbBoolHTML(k){return '<div class="tbq-bool"><button class="'+(_tbQ[k]===1?'on':'')+'" onclick="tbQBool(\''+k+'\',1,this)">Sim</button><button class="'+(_tbQ[k]===0?'on':'')+'" onclick="tbQBool(\''+k+'\',0,this)">Não</button></div>';}
function _tbChipsHTML(k,opts,noneLabel){
  const isN=(k==='sint'?_tbQ.sintNone:_tbQ.subsNone);let s='<div class="tbq-chips">';
  s+='<button class="'+(isN?'on':'')+'" data-v="'+noneLabel+'" onclick="tbQChip(\''+k+'\',\''+noneLabel+'\',this)">'+noneLabel+'</button>';
  opts.forEach(function(o){s+='<button class="'+(((_tbQ[k]||[]).indexOf(o)>=0)?'on':'')+'" data-v="'+o+'" onclick="tbQChip(\''+k+'\',\''+o+'\',this)">'+o+'</button>';});
  return s+'</div>';
}
function tbCheckinHTML(dd){
  let h='<div class="tbq-intro">Um check-in rápido do seu dia — vira parte da sua <b>análise da pausa</b> no fim. 💚</div>';
  h+='<div class="tbd-label" style="margin-top:2px">Como está seu ânimo hoje?</div><div class="tbd-emorow" id="tbd-humor">'+TB_HUMOR.map(function(e){return '<button class="'+(dd.humor===e?'on':'')+'" onclick="tbSelHumor(\''+e+'\',this)">'+e+'</button>';}).join('')+'</div>';
  h+='<div class="tbd-label">Como você dormiu na noite passada?</div>'+_tbScaleHTML('sono','Muito ruim','Muito bem');
  h+='<div class="tbd-label">Bem-estar físico hoje</div>'+_tbScaleHTML('bfis','Muito ruim','Muito bom');
  h+='<div class="tbd-label">Você lembra se sonhou?</div>'+_tbBoolHTML('sonho');
  h+='<textarea class="ft" id="tbq-sonhotxt" rows="2" style="margin-top:8px;display:'+(_tbQ.sonho===1?'block':'none')+'" placeholder="Se lembrar, relate o sonho — um lugar, uma pessoa, um sentimento...">'+esc(_tbQ.sonhoTxt||'')+'</textarea>';
  h+='<div class="tbd-label">Fez exercício físico hoje?</div>'+_tbBoolHTML('exerc');
  h+='<div class="tbd-label">Sentiu algum destes sintomas?</div>'+_tbChipsHTML('sint',TB_SINT,'Nenhum');
  h+='<div class="tbd-label">Usou outra substância?</div>'+_tbChipsHTML('subs',TB_SUBS,'Nenhuma');
  h+='<div class="tbd-label">Considerações (opcional)</div><textarea class="ft" id="tbd-texto" rows="2" placeholder="'+esc(tbInfo(_tbSelDia).prompt)+'">'+esc(dd.texto||'')+'</textarea>';
  return h;
}
function renderTbDiaModal(){
  const d=_tbSelDia,tb=gTb();if(!tb)return;const info=tbInfo(d),art=TB_ART[(d-1)%7],dd=(tb.dias&&tb.dias[d])||{},m=dd.m||[false,false,false];
  const lit=(m[0]?1:0)+(m[1]?1:0)+(m[2]?1:0);let sb='';for(let s=0;s<3;s++)sb+='<span class="'+(s<lit?'on':'')+'">★</span>';
  let h='<div class="tbd-head"><div class="tbd-art">'+art+'</div><div class="tbd-dia">Dia '+d+' · '+lit+'/3 missões</div><div class="tbd-tema">'+info.tema+'</div><div class="tbd-starsbig">'+sb+'</div></div>';
  h+='<div class="tbm'+(m[0]?' done':' open')+'"><div class="tbm-h" onclick="tbMissToggle(this)"><span class="tbm-ic">📖</span><b>Entenda a fase</b><span class="tbm-st">'+(m[0]?'★':'○')+'</span><span class="tbm-chev">▾</span></div><div class="tbm-b">'+info.esperar+(m[0]?'':'<button class="tbm-btn" onclick="tbDoMiss(0)">Entendi ✓</button>')+'</div></div>';
  h+='<div class="tbm'+(m[1]?' done':' open')+'"><div class="tbm-h" onclick="tbMissToggle(this)"><span class="tbm-ic">🧰</span><b>'+info.ferramenta.t+'</b><span class="tbm-st">'+(m[1]?'★':'○')+'</span><span class="tbm-chev">▾</span></div><div class="tbm-b">'+info.ferramenta.x+(info.ferramenta.acao?'<br><span class="tbd-act" onclick="closeMod(\'mtbdia\');'+info.ferramenta.acao.fn+'">'+info.ferramenta.acao.label+' →</span>':'')+(m[1]?'':'<br><button class="tbm-btn" onclick="tbDoMiss(1)">Fiz isso ✓</button>')+'</div></div>';
  h+='<div class="tbm open'+(m[2]?' done':'')+'"><div class="tbm-h" onclick="tbMissToggle(this)"><span class="tbm-ic">📝</span><b>Check-in do dia</b><span class="tbm-st">'+(m[2]?'★':'○')+'</span><span class="tbm-chev">▾</span></div><div class="tbm-b">'+tbCheckinHTML(dd)+'<button class="tbm-btn" onclick="tbDoMiss(2)">'+(m[2]?'Salvar alterações':'Guardar check-in ✓')+'</button></div></div>';
  if(info.ref)h+='<div class="tbd-ref">📚 '+info.ref+'</div>';
  if(m[0]&&m[1]&&m[2])h+='<div class="tbd-done">🎉 Dia '+d+' completo! '+(d<tb.trilha?'O próximo libera amanhã.':'Você concluiu a jornada! 🏆')+'</div>';
  document.getElementById('mtbdia-c').innerHTML=h;
}
function tbSelHumor(e,btn){document.querySelectorAll('#tbd-humor button').forEach(function(b){b.classList.remove('on');});btn.classList.add('on');_tbHumor=e;vib(6);}
function tbDoMiss(i){
  const tb=gTb(),d=_tbSelDia;if(!tb)return;tb.dias=tb.dias||{};const dd=tb.dias[d]||{};dd.m=dd.m||[false,false,false];
  const already=dd.m[i];
  if(i===2){if(_tbHumor)dd.humor=_tbHumor;const ta=document.getElementById('tbd-texto');if(ta)dd.texto=ta.value.trim();const st=document.getElementById('tbq-sonhotxt');if(st)_tbQ.sonhoTxt=st.value.trim();dd.q=Object.assign({},_tbQ);blurAll();}
  dd.m[i]=true;dd.data=hoje();tb.dias[d]=dd;sTb(tb);vib(12);
  const full=dd.m[0]&&dd.m[1]&&dd.m[2];
  if(full&&!dd._cel){dd._cel=1;tb.dias[d]=dd;sTb(tb);try{addXP(20,'tbreak');}catch(e){}vib([20,40,20]);try{confete();}catch(e){}try{sfx('day');}catch(e){}toast('🌱 Dia '+d+' completo!');renderTbDiaModal();setTimeout(function(){closeMod('mtbdia');renderTbreak();},1100);return;}
  if(!already){try{sfx('star');}catch(e){}}
  toast(already?'✓ Salvo':'⭐ Estrela conquistada!');renderTbDiaModal();
}
function assinarPremiumDemo(){ls('dr_prem_'+uid(),1);if(!ls('dr_prem_since_'+uid()))ls('dr_prem_since_'+uid(),new Date().toISOString());vib(20);toast('✨ Premium ativado! (simulação de teste)');renderPremMod();renderPremUI();reRenderGated();}
function cancelarPremiumDemo(){ls('dr_prem_'+uid(),0);toast('Assinatura de teste cancelada.');renderPremMod();renderPremUI();reRenderGated();closeMod('mprem');}
// recurso premium: libera se assinante, senão abre o convite
function premGate(nome){if(isPremium()){toast('🔓 '+nome+' — em breve! 💚');return;}abrirPremium();}
// overlay de "recurso premium" pra sobrepor conteúdo embaçado
function premOverlayHTML(titulo,desc,dark){
  return `<div class="premgate-over${dark?' premdark':''}"><div class="pgo-crown">👑</div><div class="pgo-t">${titulo}</div><div class="pgo-d">${desc}</div><button class="pgo-btn" onclick="abrirPremium()">✨ Desbloquear premium</button></div>`;
}
// executa uma ação premium; se conta grátis, abre o convite em vez da ação
function premDo(fn){if(isPremium()){try{fn();}catch(e){}}else{abrirPremium();}}
// gate dos sons/frequências extras + jogos extras (básico continua grátis)
function aplicarGateSons(){
  const on=isPremium();
  // sons & frequências extras
  const el=document.getElementById('zen-freq');
  if(el){const ov=el.querySelector(':scope > .premgate-over');
    if(on){el.classList.remove('premgate','locked');if(ov)ov.remove();}
    else{el.classList.add('premgate','locked');if(!ov)el.insertAdjacentHTML('beforeend',premOverlayHTML('Sons & frequências extras','Ruído branco, frequências e batidas binaurais pra foco e sono — no premium.',true));}
  }
  // jogos extras (Flappy Marola segue grátis)
  const jg=document.getElementById('zen-jogos-extra');
  if(jg){const ov=jg.querySelector(':scope > .premgate-over');
    if(on){jg.classList.remove('premgate','locked');if(ov)ov.remove();}
    else{jg.classList.add('premgate','locked');if(!ov)jg.insertAdjacentHTML('beforeend',premOverlayHTML('Mais jogos pra distrair','Blocos, ping-pong e estourar bolhas — no premium. O Flappy Marola é grátis.',true));}
  }
}
// re-renderiza as seções com gating quando o plano muda
function reRenderGated(){
  try{renderInsights();}catch(e){}
  try{renderCartas();}catch(e){}
  try{const m=document.getElementById('mfin');if(m&&m.classList.contains('on'))renderFinModal();}catch(e){}
  try{renderCompras();}catch(e){}
  try{aplicarGateSons();}catch(e){}
}
// atualiza banner (Config) + botão coroa (hero) + cadeados
function renderPremUI(){
  const on=isPremium();
  const b=document.getElementById('prem-banner');
  if(b){
    b.classList.toggle('on',on);
    const t=b.querySelector('.pbt'),d=b.querySelector('.pbd'),ic=b.querySelector('.pbic');
    if(t)t.textContent=on?'Você é premium 💚':'Seja dichava premium';
    if(d)d.textContent=on?'Todos os recursos liberados · gerenciar':'Relatórios, temas, backup e mais';
    if(ic)ic.textContent=on?'👑':'✨';
  }
  const hp=document.getElementById('hero-prem'),hpl=document.getElementById('hero-prem-lb');
  if(hp){hp.classList.toggle('on',on);if(hpl)hpl.textContent=on?'Premium':'Premium';}
  document.querySelectorAll('.premlock').forEach(el=>{el.style.display=on?'none':'';});
}

/* ══ NOTIF ══ */
function agNotif(){
  const cfg=gC();if(!cfg.notif)return;
  const h=new Date().getHours();const regs=gR();
  if(h>=20&&!regs.some(r=>r.data===hoje()))setTimeout(()=>notif('📝','Lembrete gentil','Você ainda não fez um registro hoje. Sem pressão!'),3000);
  const obj=gO();if(obj&&cfg.dicas)setTimeout(()=>notif('💭','Pergunta do dia',prmp(obj?.goal).slice(0,80)+'…'),14000);
}

/* ══ HUMOR CHART na aba de reflexões ══ */
// Precisamos do canvas no HTML de reflexões
/* ══ INIT ══ */
document.addEventListener('touchstart',function(e){if(!e.target.closest('input,textarea,select'))blurAll();},{passive:true});
// rede de segurança: se o boot travar/falhar e nenhuma tela aparecer, mostra algo (nunca tela branca)
window.addEventListener('unhandledrejection',function(ev){try{console.error('rejeição não tratada:',ev.reason);}catch(e){}});
setTimeout(function(){
  try{
    if(document.querySelector('.V.on'))return;           // já tem tela visível → ok
    if(typeof U!=='undefined'&&U){
      if(U.tipo==='pro'){try{renderCapas();}catch(_){}showV('vproperfil');}
      else{showV('vapp');}
    }else{showV('va');}
  }catch(e){try{showV('va');}catch(_){}}
},7000);
