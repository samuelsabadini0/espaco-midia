// Testes da API: sobem o servidor local com banco em memória e passam pelos fluxos principais.
// Rodar: npm test
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn, type ChildProcess } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const PORTA = 8970 + Math.floor(Math.random() * 20);
const BASE = `http://localhost:${PORTA}`;
let srv: ChildProcess;

before(async () => {
  srv = spawn(process.execPath, [fileURLToPath(new URL('../scripts/servidor-local.mts', import.meta.url)), '--memoria'], { env: { ...process.env, PORT: String(PORTA) }, stdio: ['ignore', 'pipe', 'pipe'] });
  await new Promise<void>((ok, falha) => {
    const t = setTimeout(() => falha(new Error('servidor não subiu')), 30000);
    srv.stdout!.on('data', d => { if (String(d).includes('rodando em')) { clearTimeout(t); ok(); } });
    srv.stderr!.on('data', d => process.stderr.write(d));
  });
});
after(() => { srv?.kill('SIGTERM'); });

// cliente simples que guarda o cookie de sessão
function cliente() {
  let cookie = '';
  return async (metodo: string, caminho: string, corpo?: unknown, headers: Record<string, string> = {}) => {
    const r = await fetch(BASE + caminho, {
      method: metodo,
      headers: { ...(corpo !== undefined && !(corpo instanceof Uint8Array) ? { 'content-type': 'application/json' } : {}), ...(cookie ? { cookie } : {}), ...headers },
      body: (corpo === undefined ? undefined : corpo instanceof Uint8Array ? corpo : JSON.stringify(corpo)) as BodyInit | undefined,
    });
    const sc = r.headers.get('set-cookie');
    if (sc) cookie = sc.split(';')[0];
    const tipo = r.headers.get('content-type') || '';
    return { status: r.status, dados: tipo.includes('json') ? await r.json() : await r.arrayBuffer() } as { status: number, dados: any };
  };
}

const MIDIA = { tipo: 'outdoor', titulo: 'Outdoor de teste', desc: 'Descrição', end: 'Rua Teste, 1', cidade: 'Chapecó', lat: -27.1, lng: -52.6, preco: 900, dim: '9 × 3 m', min: '1 mês', rec: ['ilum', 'xxx'], wa: '' };

test('dono: cadastro, 10 créditos grátis, publicar, pausar, reativar sem custo', async () => {
  const api = cliente();
  let r = await api('POST', '/api/contas', { nome: 'Dona Teste', email: 'Dona@Teste.com', senha: 'segredo1', wa: '(49) 99999-0000', cidade: 'Chapecó', perfil: 'dono' });
  assert.equal(r.status, 201);
  assert.equal(r.dados.creditos, 10);
  assert.equal(r.dados.usuario.email, 'dona@teste.com');
  assert.equal(r.dados.extrato[0].t, 'Créditos grátis de boas-vindas');

  r = await api('POST', '/api/contas', { nome: 'Outra', email: 'dona@teste.com', senha: 'segredo1', wa: '49999990000', perfil: 'dono' });
  assert.equal(r.status, 409, 'e-mail repetido');

  r = await api('POST', '/api/minhas', { ...MIDIA, publicar: true });
  assert.equal(r.status, 201);
  assert.equal(r.dados.creditos, 0);
  const m = r.dados.minhas[0];
  assert.equal(m.status, 'ativa');
  assert.deepEqual(m.rec, ['ilum'], 'recurso desconhecido é ignorado');
  assert.equal(m.wa, '49999990000', 'usa o WhatsApp da conta');
  assert.ok(m.ate > m.desde);

  r = await api('POST', '/api/minhas', { ...MIDIA, titulo: 'Segunda', publicar: true });
  assert.equal(r.status, 402, 'sem créditos não publica');

  r = await api('POST', `/api/minhas/${m.id}/pausar`);
  assert.equal(r.dados.minhas.find((x: any) => x.id === m.id).status, 'pausada');
  r = await api('GET', '/api/espacos');
  assert.ok(!r.dados.espacos.some((e: any) => e.id === m.id), 'pausada sai da busca');

  r = await api('POST', `/api/minhas/${m.id}/publicar`);
  assert.equal(r.dados.cobrou, 0, 'reativar dentro do período pago é grátis');
  assert.equal(r.dados.creditos, 0);

  r = await api('POST', '/api/creditos/comprar', { pacote: 30 });
  assert.equal(r.dados.creditos, 30);
  r = await api('POST', '/api/creditos/comprar', { pacote: 10 });
  assert.equal(r.status, 422, 'não existe pacote de 10');

  // rascunho não cobra; publicar depois cobra 10
  r = await api('POST', '/api/minhas', { ...MIDIA, titulo: 'Rascunho', lat: null, lng: null });
  const rasc = r.dados.minhas.find((x: any) => x.titulo === 'Rascunho');
  assert.equal(rasc.status, 'rascunho');
  r = await api('POST', `/api/minhas/${rasc.id}/publicar`);
  assert.equal(r.status, 422, 'sem local não publica');
  r = await api('PATCH', `/api/minhas/${rasc.id}`, { ...MIDIA, titulo: 'Rascunho', publicar: true });
  assert.equal(r.dados.creditos, 20);

  r = await api('DELETE', `/api/minhas/${rasc.id}`);
  assert.ok(!r.dados.minhas.some((x: any) => x.id === rasc.id));

  // sair e entrar de novo
  await api('DELETE', '/api/sessao');
  r = await api('GET', '/api/eu');
  assert.equal(r.dados.usuario, null);
  r = await api('POST', '/api/sessao', { email: 'dona@teste.com', senha: 'errada' });
  assert.equal(r.status, 401);
  r = await api('POST', '/api/sessao', { email: 'DONA@teste.com', senha: 'segredo1' });
  assert.equal(r.status, 200);
  assert.equal(r.dados.creditos, 20);
});

test('anunciante: favoritos, WhatsApp só logado, métricas do dono', async () => {
  const dono = cliente(), anun = cliente(), anon = cliente();
  let r = await dono('POST', '/api/contas', { nome: 'Dono Métricas', email: 'metricas@teste.com', senha: 'segredo1', wa: '49988887777', perfil: 'dono' });
  r = await dono('POST', '/api/minhas', { ...MIDIA, titulo: 'Para métricas', publicar: true });
  const id = r.dados.id;

  r = await anon('GET', `/api/espacos/${id}/contato`);
  assert.equal(r.status, 401, 'precisa estar logado para ver o WhatsApp');
  r = await anon('GET', `/api/espacos/${id}`);
  assert.equal(r.dados.espaco.wa, undefined, 'o WhatsApp não aparece na página pública');
  await anon('POST', `/api/espacos/${id}/visto`);

  r = await anun('POST', '/api/contas', { nome: 'Anunciante', email: 'anun@teste.com', senha: 'segredo1', wa: '49977776666', perfil: 'anunciante', favorito: id });
  assert.equal(r.dados.creditos, 0, 'anunciante não ganha créditos');
  assert.deepEqual(r.dados.favoritos, [id], 'favorito escolhido antes de criar a conta');
  r = await anun('GET', `/api/espacos/${id}/contato`);
  assert.equal(r.dados.wa, '49988887777');
  await anun('POST', `/api/espacos/${id}/clique`);
  await dono('POST', `/api/espacos/${id}/clique`);
  r = await anun('DELETE', `/api/favoritos/${id}`);
  assert.deepEqual(r.dados.favoritos, []);
  r = await anun('POST', '/api/minhas', MIDIA);
  assert.equal(r.status, 403, 'anunciante não cadastra mídia');

  r = await dono('GET', '/api/eu');
  const m = r.dados.minhas.find((x: any) => x.id === id);
  assert.equal(m.views, 1);
  assert.equal(m.clicks, 1);

  // virar dono pela primeira vez dá os 10 créditos; voltar e ir de novo não dá mais
  r = await anun('PATCH', '/api/eu', { perfil: 'dono' });
  assert.equal(r.dados.creditos, 10);
  await anun('PATCH', '/api/eu', { perfil: 'anunciante' });
  r = await anun('PATCH', '/api/eu', { perfil: 'dono' });
  assert.equal(r.dados.creditos, 10);
});

test('fotos: envio, leitura e dono certo', async () => {
  const api = cliente();
  await api('POST', '/api/contas', { nome: 'Dono Fotos', email: 'fotos@teste.com', senha: 'segredo1', wa: '49966665555', perfil: 'dono' });
  const jpg = new Uint8Array(2000).fill(7);
  let r = await api('POST', '/api/fotos', jpg, { 'content-type': 'image/jpeg' });
  assert.equal(r.status, 201);
  const url = r.dados.url;
  r = await api('POST', '/api/fotos', jpg, { 'content-type': 'text/html' });
  assert.equal(r.status, 415);
  const g = await fetch(BASE + url);
  assert.equal(g.status, 200);
  assert.equal((await g.arrayBuffer()).byteLength, 2000);
  r = await api('POST', '/api/minhas', { ...MIDIA, fotos: [url, '/api/fotos/u999/alheia.jpg'] });
  assert.deepEqual(r.dados.minhas[0].fotos, [url], 'foto de outro usuário é descartada');
});

test('segurança: outro site não consegue mudar dados', async () => {
  const r = await fetch(BASE + '/api/contas', { method: 'POST', headers: { 'content-type': 'application/json', origin: 'https://site-malicioso.com' }, body: '{}' });
  assert.equal(r.status, 403);
});

test('senha: esqueci e nova senha', async () => {
  const api = cliente();
  await api('POST', '/api/contas', { nome: 'Esquecido', email: 'esq@teste.com', senha: 'segredo1', wa: '49955554444', perfil: 'anunciante' });
  const r = await api('POST', '/api/senha/esqueci', { email: 'esq@teste.com' });
  assert.equal(r.status, 200);
  const n = await api('POST', '/api/senha/nova', { token: 'invalido', senha: 'novasenha' });
  assert.equal(n.status, 410);
});

test('renovação: desconta 10 a cada 30 dias e tira do ar sem saldo', async () => {
  const api = cliente();
  let r = await api('POST', '/api/contas', { nome: 'Dono Renova', email: 'renova@teste.com', senha: 'segredo1', wa: '49944443333', perfil: 'dono' });
  r = await api('POST', '/api/creditos/comprar', { pacote: 30 });
  assert.equal(r.dados.creditos, 40);
  r = await api('POST', '/api/minhas', { ...MIDIA, titulo: 'Renova', publicar: true });
  const id = r.dados.id, ate1 = r.dados.minhas[0].ate;
  assert.equal(r.dados.creditos, 30);
  r = await api('POST', `/api/dev/vencer/${id}`);
  assert.equal(r.dados.renovadas, 1);
  r = await api('GET', '/api/eu');
  assert.equal(r.dados.creditos, 20);
  assert.equal(r.dados.minhas[0].status, 'ativa');
  assert.ok(r.dados.minhas[0].ate >= ate1);
  assert.equal(r.dados.extrato[0].t, 'Renovação: Renova');
  await api('POST', `/api/dev/vencer/${id}`);
  await api('POST', `/api/dev/vencer/${id}`);
  r = await api('POST', `/api/dev/vencer/${id}`);
  assert.equal(r.dados.sairam, 1);
  r = await api('GET', '/api/eu');
  assert.equal(r.dados.creditos, 0);
  assert.equal(r.dados.minhas[0].status, 'expirada');
  r = await api('POST', `/api/minhas/${id}/publicar`);
  assert.equal(r.status, 402, 'sem saldo não volta ao ar');
});
