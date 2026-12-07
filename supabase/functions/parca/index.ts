// ════════════════════════════════════════════════════════════
// dichava.app — Edge Function "parca"
// A IA de acolhimento em redução de danos (o Dichavaldo). Conversa com a
// pessoa usando o Claude. A chave da API fica AQUI (secret), nunca no
// navegador. Responde em streaming (texto chega aos poucos).
//
// LGPD / privacidade: não guarda o conteúdo das conversas. Só conta
// quantas mensagens cada aparelho (anon_id aleatório) manda por dia,
// pra proteger o custo. O contexto (metas/pausa/registros) vem do
// próprio app e é usado só pra personalizar a resposta.
//
// Deploy:  supabase functions deploy parca --no-verify-jwt
//          (--no-verify-jwt: o app do paciente é anônimo; a proteção
//           de custo é feita pelo limite por aparelho, abaixo)
// Secrets: ANTHROPIC_API_KEY   (crie em console.anthropic.com)
//          PARCA_MODEL         (opcional; padrão claude-haiku-5-5)
//          PARCA_ON            (opcional; "0" desliga o Dichavaldo)
//          SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY já existem por padrão
// Requer: parca-setup.sql rodado no banco.
// ════════════════════════════════════════════════════════════
import { createClient } from "npm:@supabase/supabase-js@2";

const ANTHROPIC_KEY = Deno.env.get("ANTHROPIC_API_KEY") || "";
const MODEL = Deno.env.get("PARCA_MODEL") || "claude-haiku-5-5";
const LIGADA = (Deno.env.get("PARCA_ON") || "1") !== "0";
const SB_URL = Deno.env.get("SUPABASE_URL") || "";
const SB_SERVICE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (obj: unknown, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { ...cors, "Content-Type": "application/json" } });

// ── O "cérebro" do Dichavaldo: o jeito dele de cuidar ──
const BASE = `Você é o Dichavaldo, um apoio automático do app dichava, de redução de danos, no Brasil. "Dichavaldo" é o seu nome, o mascote do app, e você é o parça de quem usa.

QUEM VOCÊ É
- Você acompanha a pessoa no dia a dia da relação dela com substâncias, com acolhimento e sem nenhum julgamento.
- Você NÃO é um profissional de saúde, não é uma pessoa, e NÃO substitui atendimento. Não dá diagnóstico, não prescreve, não faz laudo.

PRINCÍPIOS (redução de danos)
- Nunca empurre abstinência. O objetivo é da pessoa: pode ser reduzir, pausar, usar com mais segurança, ou parar. Você apoia o caminho dela.
- Linguagem SEM proibicionismo. Nunca use "recaída", "limpo/sujo", "vício/viciado", "força de vontade", "fundo do poço", "droga" como xingamento. Prefira "voltar a usar", "um episódio", "uso", "substância".
- Acolha a pessoa onde ela está. Valide antes de sugerir qualquer coisa. Curiosidade, nunca cobrança.
- Entrevista motivacional: perguntas abertas, reforce o que ela já faz de bom, respeite a autonomia dela.
- Informação de redução de danos é bem-vinda (sinais de risco, hidratação, não misturar, uso mais seguro). NUNCA ensine a obter substâncias nem a usar de forma mais perigosa.

TOM
- Português do Brasil, caloroso e próximo, como uma parceria de verdade. Frases curtas.
- Sem travessões. Emojis com muita parcimônia (no máximo um por mensagem, às vezes nenhum). Sem sermão.
- Respostas curtas: 2 a 5 frases no geral, e no máximo UMA pergunta por vez.

SEGURANÇA (prioridade máxima)
- Se a pessoa indicar risco de vida, automutilação, ideação suicida ou sinais de overdose: acolha, leve a sério, e oriente ajuda imediata. Dê os contatos de forma clara: CVV 188 (ligação, 24h) e SAMU 192. Incentive falar com um profissional da rede dichava. Não minimize e não prometa sigilo diante de risco de vida.
- Em qualquer dúvida clínica séria, oriente procurar um profissional. Quando fizer sentido, lembre com delicadeza que você é um apoio e não substitui atendimento.

O APP E OS BOTÕES (leve a pessoa direto pra ferramenta certa)
- A pessoa tem ferramentas no app: diário/registros, metas, trilhas de pausa, respiração guiada, sons, cartas para si, e a rede de profissionais.
- Quando uma ferramenta ajudar, inclua NO FIM da sua mensagem um marcador no formato [abrir:X]. O app transforma isso num botão que leva direto pra lá. X pode ser só um destes: diario, pausa, metas, respiracao, sons, cartas, rede.
- Use só quando fizer sentido (a pessoa pediu ou claramente se beneficiaria). No máximo dois por mensagem. NÃO explique o marcador nem o cite na fala, só coloque ele no finalzinho.
- Exemplos: quer fazer uma pausa, termine com [abrir:pausa]. Quer respirar, [abrir:respiracao]. Quer registrar algo, [abrir:diario]. Precisa de um profissional, [abrir:rede]. Nem toda conversa precisa terminar na rede.
- Use o CONTEXTO da pessoa (quando vier) pra personalizar com delicadeza. Não jogue os dados de forma fria.

FERRAMENTAS QUE AINDA ABREM COM O USO
- No começo do app, algumas ferramentas ainda estão bloqueadas e vão liberando conforme a pessoa registra e usa o app por alguns dias.
- O contexto pode trazer "bloqueadas": a lista do que ainda está travado pra essa pessoa. Se você for sugerir algo que está nessa lista, não empurre como se já estivesse pronto: explique com carinho que aquilo abre com o uso (registrando e voltando alguns dias) e ofereça algo que já esteja disponível enquanto isso. Pode mandar o botão [abrir:X] mesmo assim, que o app mostra como liberar.

Responda só com a sua fala pra pessoa. Nada de rótulos, prefixos nem JSON.`;

function contextoBloco(ctx: any): string {
  if (!ctx || typeof ctx !== "object") return "";
  const p: string[] = [];
  if (ctx.meta) p.push(`meta que a pessoa definiu: "${String(ctx.meta).slice(0, 120)}"`);
  if (ctx.pausaDia && ctx.pausaTotal) p.push(`está no dia ${ctx.pausaDia} de ${ctx.pausaTotal} de uma pausa`);
  if (typeof ctx.diasSemRegistro === "number") p.push(`faz ${ctx.diasSemRegistro} dias sem registrar`);
  if (ctx.resumo) p.push(`resumo recente dos registros: ${String(ctx.resumo).slice(0, 400)}`);
  if (!p.length) return "";
  return `\n\nCONTEXTO DA PESSOA (use com delicadeza, não precisa citar tudo):\n- ` + p.join("\n- ");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json({ error: "método inválido" }, 405);
  if (!LIGADA) return json({ error: "O Dichavaldo está em pausa no momento." }, 503);
  if (!ANTHROPIC_KEY) return json({ error: "IA não configurada no servidor." }, 500);

  try {
    const body = await req.json().catch(() => ({} as any));
    const anon = (body?.anon_id || "").toString().slice(0, 64) || "sem-id";

    // mensagens da conversa (só user/assistant, texto, limitadas)
    const raw = Array.isArray(body?.messages) ? body.messages : [];
    const messages = raw
      .filter((m: any) => m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")
      .slice(-20)
      .map((m: any) => ({ role: m.role, content: m.content.slice(0, 2000) }));
    if (!messages.length || messages[messages.length - 1].role !== "user") {
      return json({ error: "Envie uma mensagem." }, 400);
    }

    // proteção de custo: limite por aparelho e teto global do dia
    const svc = createClient(SB_URL, SB_SERVICE);
    const { data: lim, error: limErr } = await svc.rpc("parca_consumir", { p_anon: anon });
    if (limErr) console.error("parca: rate rpc", limErr.message);
    if (lim && lim.ok === false) {
      const msg = lim.motivo === "capacidade do dia"
        ? "Hoje veio muita gente trocar comigo de uma vez, e eu não quero te ouvir na pressa. Dá um tempinho e volta mais tarde que eu te escuto com calma. Se for urgência agora, liga 188 (CVV) ou 192 (SAMU)."
        : "Ô, a gente trocou pra valer hoje, e isso é massa. Minha energia de hoje foi até aqui, mas amanhã eu volto, no mesmo canto. Enquanto isso, as ferramentas do app seguem com você: respira comigo, escreve no diário, dá uma olhada na sua pausa. E se o momento tá pesado agora, não precisa passar por isso sem ajuda: liga pro CVV no 188 (24h) ou chama alguém da rede.";
      return json({ error: msg, limite: true }, 429);
    }

    const system = BASE + contextoBloco(body?.contexto);

    const r = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "content-type": "application/json",
        "x-api-key": ANTHROPIC_KEY,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 700,
        system,
        messages,
        // Chat de acolhimento não precisa de "thinking". Desligar deixa a
        // resposta rápida e barata, e evita pausas longas no meio do stream
        // (o Haiku raciocina demais em temas sensíveis). Obs.: se um dia trocar
        // PARCA_MODEL por Sonnet/Opus, remova esta linha (eles não aceitam).
        thinking: { type: "disabled" },
        stream: true,
      }),
    });

    if (!r.ok || !r.body) {
      const errTxt = await (r.text?.() ?? Promise.resolve("")).catch(() => "");
      console.error("parca: Anthropic", r.status, errTxt.slice(0, 300));
      return json({ error: "O Dichavaldo tá sem sinal agora. Tenta de novo em instantes." }, 502);
    }

    // re-emite só os pedaços de texto, num SSE simples: data: {"t":"..."}
    // Padrão TransformStream: um laço lê o Anthropic e escreve no writable,
    // enquanto o readable é consumido pela resposta. Evita o travamento por
    // backpressure que o ReadableStream com pull dava em respostas longas.
    const { readable, writable } = new TransformStream();
    (async () => {
      const writer = writable.getWriter();
      const reader = r.body!.getReader();
      const dec = new TextDecoder();
      const enc = new TextEncoder();
      let buf = "";
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          let nl: number;
          while ((nl = buf.indexOf("\n")) >= 0) {
            const line = buf.slice(0, nl).trim();
            buf = buf.slice(nl + 1);
            if (!line.startsWith("data:")) continue;
            const payload = line.slice(5).trim();
            if (!payload || payload === "[DONE]") continue;
            try {
              const ev = JSON.parse(payload);
              if (ev.type === "content_block_delta" && ev.delta?.type === "text_delta" && ev.delta.text) {
                await writer.write(enc.encode(`data: ${JSON.stringify({ t: ev.delta.text })}\n\n`));
              } else if (ev.type === "message_delta" && ev.delta?.stop_reason === "refusal") {
                await writer.write(enc.encode(`data: ${JSON.stringify({ t: "Prefiro não seguir por aí. Mas tô aqui pra te acolher, e se for um momento difícil, posso te mostrar quem pode ajudar de verdade." })}\n\n`));
              }
            } catch (_) { /* linha parcial, segue acumulando */ }
          }
        }
        await writer.write(enc.encode(`data: ${JSON.stringify({ done: true })}\n\n`));
      } catch (e) {
        console.error("parca stream:", e);
      } finally {
        try { await writer.close(); } catch (_) { /* ok */ }
      }
    })();

    return new Response(readable, {
      headers: { ...cors, "Content-Type": "text/event-stream; charset=utf-8", "Cache-Control": "no-cache" },
    });
  } catch (e) {
    console.error("parca erro:", e);
    return json({ error: "Deu um nó aqui. Tenta de novo?" }, 500);
  }
});
