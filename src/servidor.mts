// Peças comuns da API: banco, respostas, rotas, cookies, senhas e sessões.
import { getDatabase } from '@netlify/database';
import { createHash, randomBytes, scrypt as scryptCb, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';

const scrypt = promisify(scryptCb) as (s: string, salt: Buffer, len: number, o: object) => Promise<Buffer>;

export const env = (k: string): string | undefined =>
  (globalThis as any).Netlify?.env?.get(k) ?? process.env[k];

/* ---------- banco ---------- */
let conexao: ReturnType<typeof getDatabase> | null = null;
const db = () => conexao || (conexao = getDatabase());

export type Linha = Record<string, any>;
export interface Cliente { query: (sql: string, params?: unknown[]) => Promise<{ rows: Linha[], rowCount: number | null }> }

export const q = async (sql: string, params: unknown[] = []) => (await db().pool.query(sql, params)).rows as Linha[];
export const q1 = async (sql: string, params: unknown[] = []) => (await q(sql, params))[0] as Linha | undefined;

// transação: tudo ou nada (usado em tudo que mexe com créditos)
export async function tx<T>(fn: (c: Cliente) => Promise<T>): Promise<T> {
  const c = await db().pool.connect();
  try {
    await c.query('BEGIN');
    const r = await fn(c as unknown as Cliente);
    await c.query('COMMIT');
    return r;
  } catch (e) {
    await c.query('ROLLBACK').catch(() => {});
    throw e;
  } finally {
    c.release();
  }
}

/* ---------- respostas ---------- */
export class ErroHttp extends Error {
  status: number;
  campo?: string;
  constructor(status: number, message: string, campo?: string) { super(message); this.status = status; this.campo = campo; }
}
export const erro = (status: number, msg: string, campo?: string) => new ErroHttp(status, msg, campo);
export const json = (dados: unknown, status = 200, extra: HeadersInit = {}) =>
  new Response(JSON.stringify(dados), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', ...extra } });

/* ---------- rotas ---------- */
export interface Req { req: Request, url: URL, params: Record<string, string>, ip: string, cookies: Record<string, string>, corpo: () => Promise<any> }
type Handler = (r: Req) => Promise<Response>;
const rotas: { metodo: string, padrao: RegExp, nomes: string[], fn: Handler }[] = [];

export function rota(metodo: string, caminho: string, fn: Handler) {
  const nomes: string[] = [];
  const re = caminho.replace(/:(\w+)/g, (_, n) => { nomes.push(n); return '([^/]+)'; }).replace(/\*$/, '(.+)');
  if (caminho.endsWith('*')) nomes.push('resto');
  rotas.push({ metodo, padrao: new RegExp('^' + re + '$'), nomes, fn });
}

export async function atender(req: Request, ip = ''): Promise<Response> {
  const url = new URL(req.url);
  try {
    // proteção contra envio de outro site: pedidos que mudam dados precisam vir do próprio site
    if (req.method !== 'GET' && req.method !== 'HEAD' && !url.pathname.startsWith('/api/pagamentos/')) {
      const origem = req.headers.get('origin');
      if (origem && new URL(origem).host !== url.host) throw erro(403, 'Origem não permitida.');
    }
    let achouCaminho = false;
    for (const r of rotas) {
      const m = url.pathname.match(r.padrao);
      if (!m) continue;
      achouCaminho = true;
      if (r.metodo !== req.method) continue;
      const params: Record<string, string> = {};
      r.nomes.forEach((n, i) => params[n] = decodeURIComponent(m[i + 1]));
      let lido: any;
      const corpo = async () => {
        if (lido !== undefined) return lido;
        try { lido = await req.json(); } catch { throw erro(400, 'Envie os dados em JSON.'); }
        if (!lido || typeof lido !== 'object') throw erro(400, 'Dados inválidos.');
        return lido;
      };
      return await r.fn({ req, url, params, ip, cookies: lerCookies(req), corpo });
    }
    throw erro(achouCaminho ? 405 : 404, achouCaminho ? 'Método não permitido.' : 'Não encontrado.');
  } catch (e: any) {
    if (e instanceof ErroHttp) return json({ erro: e.message, campo: e.campo }, e.status);
    console.error('[api] erro inesperado', req.method, url.pathname, e);
    return json({ erro: 'Algo deu errado do nosso lado. Tente de novo em instantes.' }, 500);
  }
}

/* ---------- cookies ---------- */
export const COOKIE = 'am_sessao';
function lerCookies(req: Request) {
  const out: Record<string, string> = {};
  (req.headers.get('cookie') || '').split(';').forEach(p => {
    const i = p.indexOf('=');
    if (i > 0) out[p.slice(0, i).trim()] = decodeURIComponent(p.slice(i + 1).trim());
  });
  return out;
}
export function cookieSessao(url: URL, token: string | null, dias = 30) {
  const seguro = url.protocol === 'https:' ? '; Secure' : '';
  return token
    ? `${COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${dias * 86400}${seguro}`
    : `${COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${seguro}`;
}

/* ---------- senhas ---------- */
const N = 16384;
export async function hashSenha(senha: string) {
  const sal = randomBytes(16);
  const h = await scrypt(senha, sal, 32, { N, r: 8, p: 1 });
  return `scrypt$${N}$${sal.toString('base64')}$${h.toString('base64')}`;
}
export async function confereSenha(senha: string, guardado: string) {
  const [alg, n, sal, h] = guardado.split('$');
  if (alg !== 'scrypt') return false;
  const alvo = Buffer.from(h, 'base64');
  const calc = await scrypt(senha, Buffer.from(sal, 'base64'), alvo.length, { N: Number(n), r: 8, p: 1 });
  return timingSafeEqual(alvo, calc);
}

/* ---------- sessões ---------- */
export const sha256 = (s: string) => createHash('sha256').update(s).digest('hex');
export const novoToken = () => randomBytes(32).toString('base64url');

export async function criarSessao(usuarioId: number | string) {
  const token = novoToken();
  await q(`INSERT INTO sessoes (token_hash, usuario_id, expira_em) VALUES ($1, $2, now() + interval '30 days')`, [sha256(token), usuarioId]);
  return token;
}
export async function usuarioDaSessao(r: Req): Promise<Linha | null> {
  const token = r.cookies[COOKIE];
  if (!token) return null;
  return (await q1(`SELECT u.* FROM sessoes s JOIN usuarios u ON u.id = s.usuario_id
                    WHERE s.token_hash = $1 AND s.expira_em > now()`, [sha256(token)])) || null;
}
export async function exigeUsuario(r: Req) {
  const u = await usuarioDaSessao(r);
  if (!u) throw erro(401, 'Entre na sua conta para continuar.');
  return u;
}

/* ---------- validação ---------- */
export const texto = (v: unknown, max: number) => String(v ?? '').trim().slice(0, max);
export const digitos = (v: unknown) => String(v ?? '').replace(/\D/g, '');
export const emailOk = (e: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e) && e.length <= 160;
export function whatsappOk(w: string) { return w.length >= 10 && w.length <= 13; }
