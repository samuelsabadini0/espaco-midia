// Servidor local sem depender da Netlify: site (public/), API (/api/*), banco Postgres
// embutido e armazenamento de fotos, tudo guardado na pasta .local/.
// Uso:  npm run local   →  http://localhost:8890
// O caminho oficial continua sendo "npm run dev" (netlify dev); este é o plano B
// (por exemplo, sem internet ou se o netlify dev der problema).
import http from 'node:http';
import { readFile, stat, mkdir } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NetlifyDB } from '@netlify/database-dev';
import { BlobsServer } from '@netlify/blobs/server';

const raiz = fileURLToPath(new URL('..', import.meta.url));
const PORTA = Number(process.env.PORT || 8890);
const memoria = process.argv.includes('--memoria');   // banco zerado a cada início (para testes)

await mkdir(join(raiz, '.local'), { recursive: true });
const banco = new NetlifyDB(memoria ? {} : { directory: join(raiz, '.local/banco') });
process.env.NETLIFY_DB_URL = await banco.start();
const aplicadas = await banco.applyMigrations(join(raiz, 'netlify/database/migrations'));
if (aplicadas.length) console.log('migrations aplicadas:', aplicadas.join(', '));

const fotos = new BlobsServer({ directory: join(raiz, memoria ? '.local/fotos-teste' : '.local/fotos'), token: 'local' });
const { port: portaFotos } = await fotos.start();
const urlFotos = `http://localhost:${portaFotos}`;
process.env.NETLIFY_BLOBS_CONTEXT = Buffer.from(JSON.stringify({ edgeURL: urlFotos, uncachedEdgeURL: urlFotos, siteID: 'local', token: 'local' })).toString('base64');
process.env.NETLIFY_DEV = 'true';
if (!process.env.PAGAMENTO_TESTE) process.env.PAGAMENTO_TESTE = '1';

const { default: api } = await import('../netlify/functions/api.mts');

const MIME: Record<string, string> = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.webp': 'image/webp',
};

http.createServer(async (req, res) => {
  const url = new URL(req.url || '/', `http://${req.headers.host}`);
  try {
    if (url.pathname.startsWith('/api/')) {
      const partes: Buffer[] = [];
      for await (const p of req) partes.push(p as Buffer);
      const corpo = partes.length ? Buffer.concat(partes) : undefined;
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) if (v != null) headers.set(k, Array.isArray(v) ? v.join(', ') : v);
      const r = await api(new Request(url, { method: req.method, headers, body: corpo && req.method !== 'GET' && req.method !== 'HEAD' ? corpo : undefined }), { ip: req.socket.remoteAddress || '' } as any);
      const h: Record<string, string> = {};
      r.headers.forEach((v, k) => { h[k] = v; });
      res.writeHead(r.status, h);
      res.end(Buffer.from(await r.arrayBuffer()));
      return;
    }
    let arq = normalize(join(raiz, 'public', decodeURIComponent(url.pathname)));
    if (!arq.startsWith(join(raiz, 'public'))) { res.writeHead(403).end(); return; }
    if ((await stat(arq).catch(() => null))?.isDirectory()) arq = join(arq, 'index.html');
    const dados = await readFile(arq).catch(() => null);
    if (!dados) { res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('Não encontrado'); return; }
    res.writeHead(200, { 'content-type': MIME[extname(arq)] || 'application/octet-stream', 'cache-control': 'no-cache' }).end(dados);
  } catch (e) {
    console.error(e);
    res.writeHead(500).end('erro');
  }
}).listen(PORTA, () => console.log(`Aluga Mídia rodando em http://localhost:${PORTA}${memoria ? ' (banco em memória)' : ''}`));

const sair = async () => { await banco.stop().catch(() => {}); await fotos.stop().catch(() => {}); process.exit(0); };
process.on('SIGINT', sair);
process.on('SIGTERM', sair);
