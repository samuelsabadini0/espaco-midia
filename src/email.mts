// Envio de e-mail pelo Resend (https://resend.com).
// PENDENTE: criar a conta no Resend, verificar o domínio (ex.: alugamidia.com.br) e salvar
// RESEND_API_KEY e EMAIL_REMETENTE nas variáveis do site na Netlify.
import { env } from './servidor.mts';

export async function enviarEmail(para: string, assunto: string, texto: string) {
  const chave = env('RESEND_API_KEY');
  if (!chave) {
    // sem provedor configurado: no computador, o link aparece no terminal do netlify dev
    if (env('NETLIFY_DEV') === 'true') console.log(`[e-mail não enviado: falta RESEND_API_KEY]\nPara: ${para}\nAssunto: ${assunto}\n${texto}`);
    else console.warn('[e-mail] RESEND_API_KEY não configurada; e-mail não enviado:', assunto);
    return false;
  }
  const r = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: { authorization: `Bearer ${chave}`, 'content-type': 'application/json' },
    body: JSON.stringify({ from: env('EMAIL_REMETENTE') || 'Aluga Mídia <nao-responda@alugamidia.com.br>', to: [para], subject: assunto, text: texto }),
  });
  if (!r.ok) console.error('[e-mail] falhou', r.status, await r.text().catch(() => ''));
  return r.ok;
}
