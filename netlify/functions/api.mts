// API do Aluga Mídia: tudo que o site chama em /api/*
import type { Config, Context } from '@netlify/functions';
import { getStore } from '@netlify/blobs';
import { randomUUID } from 'node:crypto';
import { CIDADES, CREDITOS_BOAS_VINDAS, PACOTES } from '../../src/catalogo.mts';
import { faltando, movimentar, pausar, publicar, renovarVencidas } from '../../src/creditos.mts';
import { lerCampos, paraSite } from '../../src/espacos.mts';
import { enviarEmail } from '../../src/email.mts';
import { criarPreferencia, consultarPagamento } from '../../src/mercadopago.mts';
import {
  atender, confereSenha, cookieSessao, COOKIE, criarSessao, digitos, emailOk, env, erro, exigeUsuario,
  hashSenha, json, novoToken, q, q1, rota, sha256, texto, tx, usuarioDaSessao, whatsappOk, type Linha, type Req,
} from '../../src/servidor.mts';

const fotos = () => getStore({ name: 'fotos', consistency: 'strong' });
const ehDev = () => env('NETLIFY_DEV') === 'true';

/* ---------- espaços públicos ---------- */
const SEL_PUBLICO = `SELECT e.*, u.nome AS dono_nome FROM espacos e JOIN usuarios u ON u.id = e.dono_id`;

// lista tudo que está no ar (a busca e o mapa filtram no navegador)
// PENDENTE: com milhares de espaços, filtrar e paginar aqui no servidor
rota('GET', '/api/espacos', async () => {
  const rows = await q(`${SEL_PUBLICO} WHERE e.status = 'ativa' ORDER BY e.no_ar_desde DESC NULLS LAST, e.id DESC`);
  return json({ espacos: rows.map(e => paraSite(e)) }, 200, { 'cache-control': 'public, max-age=30' });
});

rota('GET', '/api/espacos/:id', async r => {
  const id = idNum(r.params.id);
  const u = await usuarioDaSessao(r);
  const e = await q1(`${SEL_PUBLICO} WHERE e.id = $1`, [id]);
  if (!e || (e.status !== 'ativa' && String(e.dono_id) !== String(u?.id))) throw erro(404, 'Este espaço não está mais disponível.');
  return json({ espaco: paraSite(e, String(e.dono_id) === String(u?.id)) });
});

// conta uma visualização da página do espaço (o dono vendo o próprio não conta)
rota('POST', '/api/espacos/:id/visto', async r => {
  const id = idNum(r.params.id);
  const u = await usuarioDaSessao(r);
  await q(`INSERT INTO metricas (espaco_id, visualizacoes) SELECT id, 1 FROM espacos WHERE id = $1 AND status = 'ativa' AND dono_id IS DISTINCT FROM $2
           ON CONFLICT (espaco_id, dia) DO UPDATE SET visualizacoes = metricas.visualizacoes + 1`, [id, u?.id ?? null]);
  return json({ ok: true });
});

// mostra o WhatsApp do dono só para quem está logado
rota('GET', '/api/espacos/:id/contato', async r => {
  await exigeUsuario(r);
  const e = await q1(`SELECT whatsapp FROM espacos WHERE id = $1 AND status = 'ativa'`, [idNum(r.params.id)]);
  if (!e) throw erro(404, 'Este espaço não está mais disponível.');
  return json({ wa: e.whatsapp });
});

// conta o clique no botão do WhatsApp (o dono clicando no próprio não conta)
rota('POST', '/api/espacos/:id/clique', async r => {
  const u = await exigeUsuario(r);
  await q(`INSERT INTO metricas (espaco_id, cliques) SELECT id, 1 FROM espacos WHERE id = $1 AND status = 'ativa' AND dono_id <> $2
           ON CONFLICT (espaco_id, dia) DO UPDATE SET cliques = metricas.cliques + 1`, [idNum(r.params.id), u.id]);
  return json({ ok: true });
});

/* ---------- contas e sessão ---------- */
rota('POST', '/api/contas', async r => {
  const b = await r.corpo();
  const nome = texto(b.nome, 80), email = texto(b.email, 160).toLowerCase(), senha = String(b.senha || '');
  const wa = digitos(b.wa), cidade = texto(b.cidade, 60), perfil = b.perfil === 'dono' ? 'dono' : 'anunciante';
  if (nome.length < 2) throw erro(422, 'Informe seu nome.', 'nome');
  if (!emailOk(email)) throw erro(422, 'Informe um e-mail válido.', 'email');
  if (!whatsappOk(wa)) throw erro(422, 'Informe o WhatsApp com DDD.', 'wa');
  if (senha.length < 6 || senha.length > 200) throw erro(422, 'A senha precisa ter pelo menos 6 caracteres.', 'senha');
  if (await q1(`SELECT 1 FROM usuarios WHERE email = $1`, [email])) throw erro(409, 'Já existe uma conta com esse e-mail. Entre com a sua senha.', 'email');
  const hash = await hashSenha(senha);
  const id = await tx(async c => {
    const u = (await c.query(`INSERT INTO usuarios (nome, email, senha_hash, whatsapp, cidade, perfil) VALUES ($1, $2, $3, $4, $5, $6) RETURNING id`,
      [nome, email, hash, wa, (CIDADES as readonly string[]).includes(cidade) ? cidade : cidade.slice(0, 60), perfil])).rows[0];
    if (perfil === 'dono') await boasVindas(c, u.id);
    if (b.favorito) await c.query(`INSERT INTO favoritos (usuario_id, espaco_id) SELECT $1, id FROM espacos WHERE id = $2 AND status = 'ativa' ON CONFLICT DO NOTHING`, [u.id, idNum(b.favorito, false)]);
    return u.id;
  });
  const token = await criarSessao(id);
  return json(await situacao(id), 201, { 'set-cookie': cookieSessao(r.url, token) });
});

rota('POST', '/api/sessao', async r => {
  const b = await r.corpo();
  const email = texto(b.email, 160).toLowerCase();
  const u = await q1(`SELECT id, senha_hash FROM usuarios WHERE email = $1`, [email]);
  // PENDENTE: limitar tentativas por e-mail (hoje há só o limite por IP da função)
  if (!u) throw erro(404, 'Não achamos uma conta com esse e-mail.', 'email');
  if (!(await confereSenha(String(b.senha || ''), u.senha_hash))) throw erro(401, 'Senha incorreta.', 'senha');
  if (b.favorito) await q(`INSERT INTO favoritos (usuario_id, espaco_id) SELECT $1, id FROM espacos WHERE id = $2 AND status = 'ativa' ON CONFLICT DO NOTHING`, [u.id, idNum(b.favorito, false)]);
  const token = await criarSessao(u.id);
  return json(await situacao(u.id), 200, { 'set-cookie': cookieSessao(r.url, token) });
});

rota('DELETE', '/api/sessao', async r => {
  const token = r.cookies[COOKIE];
  if (token) await q(`DELETE FROM sessoes WHERE token_hash = $1`, [sha256(token)]);
  return json({ ok: true }, 200, { 'set-cookie': cookieSessao(r.url, null) });
});

// tudo que o site precisa saber da pessoa logada
rota('GET', '/api/eu', async r => {
  const u = await usuarioDaSessao(r);
  if (!u) return json({ usuario: null });
  if (u.perfil === 'dono') await renovarVencidas(u.id);
  return json(await situacao(u.id));
});

// trocar entre "dono de espaço" e "anunciante"; a primeira vez como dono ganha os créditos grátis
rota('PATCH', '/api/eu', async r => {
  const u = await exigeUsuario(r);
  const b = await r.corpo();
  await tx(async c => {
    if (b.perfil === 'dono' || b.perfil === 'anunciante') {
      await c.query(`UPDATE usuarios SET perfil = $2 WHERE id = $1`, [u.id, b.perfil]);
      if (b.perfil === 'dono') await boasVindas(c, u.id);
    }
    if (b.nome !== undefined) { const n = texto(b.nome, 80); if (n.length < 2) throw erro(422, 'Informe seu nome.', 'nome'); await c.query(`UPDATE usuarios SET nome = $2 WHERE id = $1`, [u.id, n]); }
    if (b.wa !== undefined) { const w = digitos(b.wa); if (!whatsappOk(w)) throw erro(422, 'Informe o WhatsApp com DDD.', 'wa'); await c.query(`UPDATE usuarios SET whatsapp = $2 WHERE id = $1`, [u.id, w]); }
    if (b.cidade !== undefined) await c.query(`UPDATE usuarios SET cidade = $2 WHERE id = $1`, [u.id, texto(b.cidade, 60)]);
  });
  return json(await situacao(u.id));
});

/* ---------- senha ---------- */
rota('POST', '/api/senha/esqueci', async r => {
  const b = await r.corpo();
  const email = texto(b.email, 160).toLowerCase();
  const u = await q1(`SELECT id, nome FROM usuarios WHERE email = $1`, [email]);
  // responde igual com ou sem conta, para não revelar quais e-mails estão cadastrados
  if (u) {
    const token = novoToken();
    await q(`INSERT INTO senha_tokens (token_hash, usuario_id, expira_em) VALUES ($1, $2, now() + interval '1 hour')`, [sha256(token), u.id]);
    const link = `${r.url.origin}/#nova-senha?t=${token}`;
    await enviarEmail(email, 'Crie uma nova senha no Aluga Mídia',
      `Olá, ${u.nome.split(' ')[0]}!\n\nPara criar uma nova senha, abra este link (vale por 1 hora):\n${link}\n\nSe não foi você que pediu, ignore este e-mail.`);
  }
  return json({ ok: true, enviado: !!env('RESEND_API_KEY') });
});

rota('POST', '/api/senha/nova', async r => {
  const b = await r.corpo();
  const senha = String(b.senha || '');
  if (senha.length < 6 || senha.length > 200) throw erro(422, 'A senha precisa ter pelo menos 6 caracteres.', 'senha');
  const t = await q1(`SELECT usuario_id FROM senha_tokens WHERE token_hash = $1 AND usado_em IS NULL AND expira_em > now()`, [sha256(String(b.token || ''))]);
  if (!t) throw erro(410, 'Este link expirou ou já foi usado. Peça um novo.');
  const hash = await hashSenha(senha);
  await tx(async c => {
    await c.query(`UPDATE senha_tokens SET usado_em = now() WHERE token_hash = $1`, [sha256(String(b.token))]);
    await c.query(`UPDATE usuarios SET senha_hash = $2 WHERE id = $1`, [t.usuario_id, hash]);
    await c.query(`DELETE FROM sessoes WHERE usuario_id = $1`, [t.usuario_id]);
  });
  const token = await criarSessao(t.usuario_id);
  return json(await situacao(t.usuario_id), 200, { 'set-cookie': cookieSessao(r.url, token) });
});

/* ---------- favoritos ---------- */
rota('PUT', '/api/favoritos/:id', async r => {
  const u = await exigeUsuario(r);
  await q(`INSERT INTO favoritos (usuario_id, espaco_id) SELECT $1, id FROM espacos WHERE id = $2 AND status = 'ativa' ON CONFLICT DO NOTHING`, [u.id, idNum(r.params.id)]);
  return json({ favoritos: await favoritosDe(u.id) });
});
rota('DELETE', '/api/favoritos/:id', async r => {
  const u = await exigeUsuario(r);
  await q(`DELETE FROM favoritos WHERE usuario_id = $1 AND espaco_id = $2`, [u.id, idNum(r.params.id)]);
  return json({ favoritos: await favoritosDe(u.id) });
});

/* ---------- mídias do dono ---------- */
const CAMPOS = ['tipo', 'titulo', 'descricao', 'endereco', 'cidade', 'lat', 'lng', 'preco', 'dimensoes', 'minimo', 'recursos', 'fotos', 'whatsapp'];

rota('POST', '/api/minhas', async r => {
  const u = await exigeDono(r);
  const b = await r.corpo();
  const f = lerCampos(b, u.id) as Linha;
  if (!f.whatsapp) f.whatsapp = u.whatsapp;
  const res = await tx(async c => {
    const e = (await c.query(`INSERT INTO espacos (dono_id, ${CAMPOS.join(', ')}) VALUES ($1, ${CAMPOS.map((_, i) => '$' + (i + 2)).join(', ')}) RETURNING id`,
      [u.id, ...CAMPOS.map(k => f[k])])).rows[0];
    if (b.publicar) await publicar(c, u.id, e.id);
    return e.id;
  });
  return json({ ...(await situacao(u.id)), id: String(res) }, 201);
});

rota('PATCH', '/api/minhas/:id', async r => {
  const u = await exigeDono(r);
  const id = idNum(r.params.id);
  const b = await r.corpo();
  const f = lerCampos(b, u.id) as Linha;
  const sairam: string[] = await tx(async c => {
    const atual = (await c.query(`SELECT * FROM espacos WHERE id = $1 AND dono_id = $2 FOR UPDATE`, [id, u.id])).rows[0];
    if (!atual) throw erro(404, 'Mídia não encontrada.');
    if (!f.whatsapp) f.whatsapp = atual.whatsapp || u.whatsapp;
    if (atual.status === 'ativa') faltando(f);   // no ar, não pode ficar sem o essencial
    await c.query(`UPDATE espacos SET ${CAMPOS.map((k, i) => `${k} = $${i + 3}`).join(', ')}, atualizado_em = now() WHERE id = $1 AND dono_id = $2`,
      [id, u.id, ...CAMPOS.map(k => f[k])]);
    if (b.publicar && atual.status !== 'ativa') await publicar(c, u.id, id);
    return (atual.fotos || []).filter((k: string) => !f.fotos.includes(k));
  });
  // apaga do armazenamento as fotos que saíram do anúncio (depois de gravar)
  for (const k of sairam) await fotos().delete(k).catch(() => {});
  return json(await situacao(u.id));
});

rota('POST', '/api/minhas/:id/publicar', async r => {
  const u = await exigeDono(r);
  const res = await tx(c => publicar(c, u.id, idNum(r.params.id)));
  return json({ ...(await situacao(u.id)), cobrou: res.cobrou });
});

rota('POST', '/api/minhas/:id/pausar', async r => {
  const u = await exigeDono(r);
  await tx(c => pausar(c, u.id, idNum(r.params.id)));
  return json(await situacao(u.id));
});

rota('DELETE', '/api/minhas/:id', async r => {
  const u = await exigeDono(r);
  const e = await q1(`DELETE FROM espacos WHERE id = $1 AND dono_id = $2 RETURNING fotos`, [idNum(r.params.id), u.id]);
  if (!e) throw erro(404, 'Mídia não encontrada.');
  for (const k of e.fotos || []) await fotos().delete(k).catch(() => {});
  return json(await situacao(u.id));
});

/* ---------- fotos (Netlify Blobs) ---------- */
const TIPOS_IMG: Record<string, string> = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' };
rota('POST', '/api/fotos', async r => {
  const u = await exigeDono(r);
  const tipo = (r.req.headers.get('content-type') || '').split(';')[0].trim();
  if (!TIPOS_IMG[tipo]) throw erro(415, 'Envie fotos em JPG, PNG ou WebP.');
  const dados = await r.req.arrayBuffer();
  if (dados.byteLength > 4 * 1024 * 1024) throw erro(413, 'A foto passou de 4 MB. Envie uma menor.');
  if (dados.byteLength < 100) throw erro(422, 'Arquivo de foto vazio.');
  const chave = `u${u.id}/${randomUUID()}.${TIPOS_IMG[tipo]}`;
  await fotos().set(chave, dados, { metadata: { tipo, usuario: String(u.id) } });
  // PENDENTE: fotos enviadas e nunca usadas num anúncio ficam guardadas; criar limpeza periódica
  return json({ url: '/api/fotos/' + chave }, 201);
});

rota('GET', '/api/fotos/*', async r => {
  const chave = r.params.resto;
  const b = await fotos().getWithMetadata(chave, { type: 'arrayBuffer' });
  if (!b) return new Response('Foto não encontrada', { status: 404 });
  return new Response(b.data as ArrayBuffer, { headers: { 'content-type': String(b.metadata?.tipo || 'image/jpeg'), 'cache-control': 'public, max-age=31536000, immutable' } });
});

/* ---------- créditos e pagamento ---------- */
rota('POST', '/api/creditos/comprar', async r => {
  const u = await exigeDono(r);
  const b = await r.corpo();
  const pac = PACOTES[Number(b.pacote)];
  if (!pac) throw erro(422, 'Escolha um pacote de 30, 60 ou 120 créditos.');
  const creditos = Number(b.pacote);
  if (env('MP_ACCESS_TOKEN')) {
    const p = await q1(`INSERT INTO pagamentos (usuario_id, creditos, valor_centavos, provedor) VALUES ($1, $2, $3, 'mercadopago') RETURNING id`, [u.id, creditos, pac.centavos]);
    const url = await criarPreferencia({ pagamentoId: p!.id, titulo: pac.rotulo, centavos: pac.centavos, email: u.email, origem: r.url.origin });
    return json({ checkout: url });
  }
  // sem Mercado Pago configurado: só funciona no modo de teste (os créditos entram na hora, sem cobrança)
  if (env('PAGAMENTO_TESTE') !== '1' && !ehDev()) throw erro(503, 'A compra de créditos ainda não está disponível. Fale com a gente pelo WhatsApp.');
  await tx(async c => {
    const p = (await c.query(`INSERT INTO pagamentos (usuario_id, creditos, valor_centavos, provedor, status, aprovado_em) VALUES ($1, $2, $3, 'teste', 'aprovado', now()) RETURNING id`, [u.id, creditos, pac.centavos])).rows[0];
    await movimentar(c, u.id, creditos, `Compra: pacote de ${creditos} créditos (teste, sem cobrança)`, { pagamentoId: p.id });
  });
  return json({ ...(await situacao(u.id)), teste: true });
});

// aviso do Mercado Pago: confirmamos direto na API deles antes de liberar os créditos
rota('POST', '/api/pagamentos/mercadopago', async r => {
  let id = r.url.searchParams.get('data.id') || r.url.searchParams.get('id');
  let tipo = r.url.searchParams.get('type') || r.url.searchParams.get('topic');
  try { const b = await r.req.clone().json(); id = id || b?.data?.id; tipo = tipo || b?.type; } catch {}
  if (tipo !== 'payment' || !id) return json({ ok: true });
  const pg = await consultarPagamento(String(id));
  if (!pg) return json({ ok: true });
  const ref = idNum(String(pg.external_reference || ''), false);
  if (!ref) return json({ ok: true });
  await tx(async c => {
    const p = (await c.query(`SELECT * FROM pagamentos WHERE id = $1 FOR UPDATE`, [ref])).rows[0];
    if (!p || p.status !== 'pendente') return;
    if (pg.status === 'approved' && Math.round(Number(pg.transaction_amount) * 100) === p.valor_centavos) {
      await c.query(`UPDATE pagamentos SET status = 'aprovado', provedor_id = $2, aprovado_em = now() WHERE id = $1`, [p.id, String(id)]);
      await movimentar(c, p.usuario_id, p.creditos, `Compra: pacote de ${p.creditos} créditos`, { pagamentoId: p.id });
    } else if (pg.status === 'rejected' || pg.status === 'cancelled') {
      await c.query(`UPDATE pagamentos SET status = $2, provedor_id = $3 WHERE id = $1`, [p.id, pg.status === 'rejected' ? 'recusado' : 'cancelado', String(id)]);
    }
  });
  return json({ ok: true });
});

/* ---------- dados de exemplo (só no computador, com netlify dev) ---------- */
rota('POST', '/api/dev/exemplos', async () => {
  if (!ehDev()) throw erro(404, 'Não encontrado.');
  const { carregarExemplos } = await import('../../scripts/exemplos.mts');
  return json(await carregarExemplos());
});

// simula o vencimento de uma mídia e roda a renovação (para testar a regra de créditos)
rota('POST', '/api/dev/vencer/:id', async r => {
  if (!ehDev()) throw erro(404, 'Não encontrado.');
  await q(`UPDATE espacos SET pago_ate = hoje() WHERE id = $1`, [idNum(r.params.id)]);
  return json(await renovarVencidas());
});

/* ---------- auxiliares ---------- */
function idNum(v: string): string;
function idNum(v: string, obrigatorio: false): string | null;
function idNum(v: string, obrigatorio = true): string | null {
  const s = String(v ?? '');
  if (!/^\d{1,15}$/.test(s)) { if (obrigatorio) throw erro(404, 'Não encontrado.'); return null; }
  return s;
}

async function exigeDono(r: Req) {
  const u = await exigeUsuario(r);
  if (u.perfil !== 'dono') throw erro(403, 'Esta área é para donos de espaço. Troque o perfil no menu da conta.');
  return u;
}

async function boasVindas(c: { query: Function }, usuarioId: number | string) {
  const r = await c.query(`UPDATE usuarios SET boas_vindas = true WHERE id = $1 AND NOT boas_vindas RETURNING id`, [usuarioId]);
  if (r.rows.length) await movimentar(c as any, usuarioId, CREDITOS_BOAS_VINDAS, 'Créditos grátis de boas-vindas');
}

async function favoritosDe(usuarioId: number | string) {
  return (await q(`SELECT espaco_id FROM favoritos WHERE usuario_id = $1 ORDER BY criado_em`, [usuarioId])).map(f => String(f.espaco_id));
}

async function situacao(usuarioId: number | string) {
  const u = await q1(`SELECT id, nome, email, whatsapp, cidade, perfil, creditos FROM usuarios WHERE id = $1`, [usuarioId]);
  if (!u) return { usuario: null };
  const [minhas, extrato, metr, favs] = await Promise.all([
    q(`SELECT e.*, u.nome AS dono_nome FROM espacos e JOIN usuarios u ON u.id = e.dono_id WHERE e.dono_id = $1 ORDER BY e.criado_em DESC`, [usuarioId]),
    q(`SELECT to_char(criado_em AT TIME ZONE 'America/Sao_Paulo', 'YYYY-MM-DD') AS d, descricao AS t, valor AS v FROM extrato WHERE usuario_id = $1 ORDER BY criado_em DESC, id DESC LIMIT 200`, [usuarioId]),
    q(`SELECT m.espaco_id, SUM(m.visualizacoes)::int AS v, SUM(m.cliques)::int AS c FROM metricas m JOIN espacos e ON e.id = m.espaco_id
       WHERE e.dono_id = $1 AND m.dia > hoje() - 30 GROUP BY m.espaco_id`, [usuarioId]),
    favoritosDe(usuarioId),
  ]);
  const met = Object.fromEntries(metr.map(m => [String(m.espaco_id), { v: m.v, c: m.c }]));
  return {
    usuario: { id: String(u.id), name: u.nome, email: u.email, wa: u.whatsapp, city: u.cidade, role: u.perfil },
    creditos: u.creditos,
    extrato,
    minhas: minhas.map(e => ({ ...paraSite(e, true), views: met[String(e.id)]?.v || 0, clicks: met[String(e.id)]?.c || 0 })),
    favoritos: favs,
  };
}

export default async (req: Request, context: Context) => atender(req, context.ip);

export const config: Config = {
  path: '/api/*',
  // limite simples por IP contra abuso (login, cadastro, envio de fotos)
  rateLimit: { windowLimit: 180, windowSize: 60, aggregateBy: ['ip', 'domain'] },
};
