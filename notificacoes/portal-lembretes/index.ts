// ════════════════════════════════════════════════════════════
// dichava.app — Edge Function "portal-lembretes"
// Roda 1x/dia (pg_cron). Varre portal_acessos e envia e-mail de
// lembrete para quem tem sessão AMANHÃ no espelho do portal e não
// desativou os lembretes (prefs.lembretes != false).
//
// Deploy:  supabase functions deploy portal-lembretes --no-verify-jwt
// Secrets: SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, RESEND_API_KEY,
//          EMAIL_FROM, WEBHOOK_SECRET
// ════════════════════════════════════════════════════════════
import { createClient } from "npm:@supabase/supabase-js@2";

const SB_URL  = Deno.env.get("SUPABASE_URL")!;
const SRK     = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const RESEND  = Deno.env.get("RESEND_API_KEY") || "";
const FROM    = Deno.env.get("EMAIL_FROM") || "Portal dichava <onboarding@resend.dev>";
const SECRET  = Deno.env.get("WEBHOOK_SECRET") || "";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type, x-webhook-secret",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const J = (o: unknown, s = 200) =>
  new Response(JSON.stringify(o), { status: s, headers: { ...cors, "content-type": "application/json" } });

const esc = (s: string) => String(s ?? "").replace(/[&<>"]/g, (c) =>
  ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" } as Record<string, string>)[c]);

function fmtBR(iso: string) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
const btZone = (d: Date) => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Sao_Paulo" }).format(d);

function corpo(nome: string, data: string, hora: string, prof: string) {
  const primeiro = (nome || "").trim().split(/\s+/)[0] || "";
  const ola = primeiro ? `Olá, ${esc(primeiro)}!` : "Olá!";
  const quando = `${fmtBR(data)}${hora ? " às " + esc(hora) : ""}`;
  return `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8">
   <meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light only"></head>
   <body style="margin:0;background:#eef2ea;font-family:-apple-system,Segoe UI,Roboto,Arial,sans-serif">
   <div style="padding:26px 12px">
     <div style="max-width:460px;margin:0 auto;background:#fff;border-radius:20px;overflow:hidden;border:1px solid #e6ece7">
       <div style="background:#1f3d2b;padding:26px 24px;text-align:center">
         <div style="font-size:26px;font-weight:800;color:#fff">dichava<span style="color:#f0a742">.app</span></div>
         <div style="color:#a9c6b6;font-size:11px;letter-spacing:2.5px;text-transform:uppercase;margin-top:7px">Lembrete de sessão</div>
       </div>
       <div style="padding:30px 28px 22px;color:#243024;font-size:15px;line-height:1.7">
         <div style="font-size:20px;font-weight:800;color:#1f3d2b;margin-bottom:14px">${ola}</div>
         <p style="margin:0 0 14px">Passando para lembrar da sua sessão <b>amanhã</b>, dia <b>${quando}</b>${prof ? `, com ${esc(prof)}` : ""}.</p>
         <p style="margin:0 0 14px">Se precisar confirmar, remarcar ou avisar que não vai poder, é só entrar no seu portal.</p>
         <table role="presentation" cellpadding="0" cellspacing="0" style="margin:22px auto"><tr><td style="border-radius:12px;background:#2FA35F">
           <a href="https://dichava.app/portal/" style="display:inline-block;padding:14px 30px;color:#fff;text-decoration:none;font-weight:700;font-size:15px">Abrir meu portal</a>
         </td></tr></table>
         <p style="margin:0;color:#8a9a86;font-size:12.5px">Se não quiser mais receber estes lembretes, você pode desativar em Configurações, no portal.</p>
       </div>
     </div>
   </div></body></html>`;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (SECRET && (req.headers.get("x-webhook-secret") || "") !== SECRET) return J({ erro: "forbidden" }, 403);
  if (!RESEND) return J({ erro: "sem RESEND_API_KEY" }, 500);

  const sb = createClient(SB_URL, SRK);
  const alvo = btZone(new Date(Date.now() + 24 * 3600 * 1000)); // amanhã em BRT (YYYY-MM-DD)

  const { data, error } = await sb
    .from("portal_acessos")
    .select("id,email,nome,dados,prefs,lembrete_data")
    .eq("ativo", true);
  if (error) return J({ erro: String(error.message || error) }, 500);

  let enviados = 0;
  const erros: string[] = [];
  for (const a of data || []) {
    try {
      const prefs = (a as any).prefs || {};
      if (prefs.lembretes === false) continue;
      if ((a as any).lembrete_data === alvo) continue; // já avisado para essa data
      const email = String((a as any).email || "").trim();
      if (!email || !/.+@.+\..+/.test(email)) continue;
      const prox = (((a as any).dados || {}).proximas) || [];
      const sess = prox.find((s: any) => s && s.data === alvo);
      if (!sess) continue;
      const prof = (((a as any).dados || {}).prof || {}).nome || "";

      const r = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: { "Authorization": `Bearer ${RESEND}`, "Content-Type": "application/json" },
        body: JSON.stringify({ from: FROM, to: [email], subject: "Lembrete: você tem sessão amanhã", html: corpo((a as any).nome, sess.data, sess.hora || "", prof) }),
      });
      if (!r.ok) { erros.push(email + ":" + r.status); continue; }
      await sb.from("portal_acessos").update({ lembrete_data: alvo }).eq("id", (a as any).id);
      enviados++;
    } catch (e) { erros.push(String((e as any)?.message || e)); }
  }
  return J({ ok: true, alvo, enviados, erros });
});
