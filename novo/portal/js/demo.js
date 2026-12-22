/* ?demo=1: abre a área do paciente com dados fictícios, sem tocar no banco. */
if (new URLSearchParams(location.search).get('demo') === '1') {
  const iso = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d.toISOString().slice(0, 10); };
  const N = [{ id: 'n1', texto: 'Semana mais leve. Consegui sair do trabalho sem passar no bar em três dias.', compartilhada: true, atualizado_em: iso(-2) }, { id: 'n2', texto: 'Lembrar de contar da conversa com a minha irmã.', compartilhada: false, atualizado_em: iso(-5) }];
  const P = [{ id: 'p1', tipo: 'declaracao', descricao: 'Para o trabalho, sessão do dia 15', status: 'concluido', resposta: 'Pronta. Te entrego impressa na próxima sessão.', criado_em: iso(-6) }];
  const F = { registro: { dados: { pesou: 'A volta para casa na sexta.' }, compartilhada: true }, plano: { dados: { gatilhos: 'Fim do expediente, sexta à noite.', sinais: 'Aperto no peito, pressa.', estrategias: 'Caminhar, ligar para alguém, comer antes de sair.', apoios: 'Minha irmã e o grupo de quinta.' }, compartilhada: false } };
  const E = [{ id: 'e1', escala: 'gad7', status: 'pendente', obs: 'Para a gente comparar com o mês passado.', pedido_em: iso(-1) }, { id: 'e2', escala: 'audit', status: 'respondida', pedido_em: iso(-34), respondida_em: iso(-32) }];
  let prefs = { lembretes: true };
  const dados = { prof: { nome: 'Dra. Marina Alves' }, atualizado_em: iso(0), proximas: [{ data: iso(2), hora: '10:00', tipo: 'Consulta', duracao: 50, status: 'agendado' }, { data: iso(9), hora: '10:00', tipo: 'Consulta', duracao: 50, status: 'agendado' }], historico: [[-5, 'atendido'], [-12, 'atendido'], [-19, 'faltou'], [-26, 'atendido']].map(x => ({ data: iso(x[0]), hora: '10:00', tipo: 'Consulta', status: x[1] })), pagamentos: { plano: { tipo: 'avulso' }, aberto: 180, atrasado: 0, itens: [{ data: iso(-5), descricao: 'Consulta', valor: 180, pago: false }, { data: iso(-12), descricao: 'Consulta', valor: 180, pago: true }, { data: iso(-26), descricao: 'Consulta', valor: 180, pago: true }] } };
  const R = {
    portal_login: () => ({ ok: true, nome: 'Rafael Nogueira', codigo: 'DEMO', dados }), portal_login_senha: () => ({ ok: true, nome: 'Rafael Nogueira', codigo: 'DEMO', dados }), portal_definir_senha: () => ({ ok: true, nome: 'Rafael Nogueira', codigo: 'DEMO', dados }),
    portal_conta: () => ({ nome: 'Rafael Nogueira', email: 'rafael@exemplo.com', prefs }), portal_prefs_salvar: a => prefs = { ...prefs, ...a.p_prefs },
    portal_materiais_listar: () => [{ titulo: 'Surfar a vontade: exercício de 5 minutos', descricao: 'Para usar quando a vontade apertar.', url: 'https://dichava.app', criado_em: iso(-8) }, { titulo: 'Diário de gatilhos', descricao: 'Folha para imprimir e trazer.', url: 'https://dichava.app', criado_em: iso(-20) }],
    portal_contratos: () => [{ id: 'c1', titulo: 'Contrato terapêutico', status: 'aceito', aceite_em: iso(-60) }], portal_sessao_respostas_listar: () => [],
    portal_notas_listar: () => N.map(n => ({ ...n })), portal_nota_apagar: a => { N.splice(N.findIndex(n => n.id === a.p_id), 1); },
    portal_nota_salvar: a => { const n = N.find(x => x.id === a.p_id); if (n) Object.assign(n, { texto: a.p_texto, compartilhada: a.p_compartilhada, atualizado_em: iso(0) }); else N.unshift({ id: 'n' + Date.now(), texto: a.p_texto, compartilhada: a.p_compartilhada, atualizado_em: iso(0) }); },
    portal_pedidos_listar: () => P.slice(), portal_pedido_criar: a => { P.unshift({ id: 'p' + Date.now(), tipo: a.p_tipo, descricao: a.p_descricao, status: 'aberto', criado_em: iso(0) }); },
    portal_ferramenta_ler: a => F[a.p_chave], portal_ferramenta_salvar: a => { F[a.p_chave] = { dados: a.p_dados, compartilhada: a.p_compartilhada }; }, portal_escalas_listar: () => E.map(e => ({ ...e })), portal_escala_responder: a => { const e = E.find(x => x.id === a.p_id); e.status = 'respondida'; e.respondida_em = iso(0); }
  };
  window.DEMO_SB = { rpc: async (n, a) => ({ data: R[n] ? R[n](a || {}) ?? null : null, error: null }) };
}
