// Carrega contas e espaços de exemplo no banco LOCAL (só roda com netlify dev).
// Uso: com o netlify dev rodando, abra http://localhost:8888/#dev ou rode
//   curl -X POST http://localhost:8888/api/dev/exemplos -H 'content-type: application/json'
// Contas criadas (senha: aluga123): carlos@exemplo.com (dono) e juliana@exemplo.com (anunciante).
import { EXEMPLOS } from './exemplos-dados.mts';
import { hashSenha, q, q1, tx } from '../src/servidor.mts';
import { movimentar } from '../src/creditos.mts';

const slug = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');

export async function carregarExemplos() {
  if (await q1(`SELECT 1 FROM usuarios WHERE email = 'carlos@exemplo.com'`)) return { ok: true, jaExistia: true };
  const senha = await hashSenha('aluga123');
  const donos = new Map<string, string>();
  await tx(async c => {
    const conta = async (nome: string, email: string, perfil: string, wa: string, cidade: string) =>
      (await c.query(`INSERT INTO usuarios (nome, email, senha_hash, whatsapp, cidade, perfil, boas_vindas) VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
        [nome, email, senha, wa, cidade, perfil, perfil === 'dono'])).rows[0].id as string;
    await conta('Juliana Menegatti', 'juliana@exemplo.com', 'anunciante', '49990000099', 'Chapecó');
    let n = 0;
    for (const e of EXEMPLOS) {
      if (!donos.has(e.dono)) {
        const email = e.dono === 'Carlos Bertoldi' ? 'carlos@exemplo.com' : `${slug(e.dono)}@exemplo.com`;
        const id = await conta(e.dono, email, 'dono', '4999000' + String(++n).padStart(4, '0'), e.cidade);
        await movimentar(c, id, 10, 'Créditos grátis de boas-vindas');
        await movimentar(c, id, 60, 'Compra: pacote de 60 créditos (exemplo)');
        donos.set(e.dono, id);
      }
      const dono = donos.get(e.dono)!;
      const dias = 5 + (e.id.charCodeAt(1) * 7) % 25;
      const r = (await c.query(`INSERT INTO espacos (dono_id, status, tipo, titulo, descricao, endereco, cidade, lat, lng, preco, dimensoes, minimo, recursos, whatsapp, pago_ate, no_ar_desde)
        VALUES ($1, 'ativa', $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, (SELECT whatsapp FROM usuarios WHERE id = $1), hoje() + $13::int, hoje() - (30 - $13::int)) RETURNING id`,
        [dono, e.tipo, e.titulo, e.desc, e.end, e.cidade, e.lat, e.lng, e.preco, e.dim, e.min, e.rec, dias])).rows[0];
      await movimentar(c, dono, -10, `Publicou: ${e.titulo}`, { espacoId: r.id });
      // números de exemplo para o painel
      await c.query(`INSERT INTO metricas (espaco_id, dia, visualizacoes, cliques) SELECT $1, hoje() - g, 5 + (g * 7) % 23, (g % 4 = 0)::int FROM generate_series(1, 25) g`, [r.id]);
    }
  });
  return { ok: true, espacos: EXEMPLOS.length, donos: donos.size };
}
