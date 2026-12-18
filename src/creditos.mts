// Regras de créditos: 10 por mídia a cada 30 dias, renovação automática e extrato.
import { CUSTO_MIDIA, PERIODO_DIAS } from './catalogo.mts';
import { erro, q, tx, type Cliente, type Linha } from './servidor.mts';

interface Ref { espacoId?: number | string | null, pagamentoId?: number | string | null }

// soma (ou desconta) créditos e grava no extrato; nunca deixa o saldo negativo
export async function movimentar(c: Cliente, usuarioId: number | string, valor: number, descricao: string, ref: Ref = {}) {
  const r = await c.query(`UPDATE usuarios SET creditos = creditos + $2 WHERE id = $1 AND creditos + $2 >= 0 RETURNING creditos`, [usuarioId, valor]);
  if (!r.rows.length) throw erro(402, `Faltam créditos. Cada mídia usa ${CUSTO_MIDIA} créditos a cada ${PERIODO_DIAS} dias.`);
  await c.query(`INSERT INTO extrato (usuario_id, descricao, valor, espaco_id, pagamento_id) VALUES ($1, $2, $3, $4, $5)`,
    [usuarioId, descricao, valor, ref.espacoId ?? null, ref.pagamentoId ?? null]);
  return r.rows[0].creditos as number;
}

// coloca a mídia no ar. Pausada que ainda está paga volta sem custo; o resto paga 10 créditos.
export async function publicar(c: Cliente, usuarioId: number | string, espacoId: number | string) {
  const e = (await c.query(`SELECT *, (pago_ate IS NOT NULL AND pago_ate > hoje()) AS pago FROM espacos WHERE id = $1 AND dono_id = $2 FOR UPDATE`, [espacoId, usuarioId])).rows[0];
  if (!e) throw erro(404, 'Mídia não encontrada.');
  if (e.status === 'ativa') throw erro(409, 'Esta mídia já está no ar.');
  faltando(e);
  if (e.status === 'pausada' && e.pago) {
    await c.query(`UPDATE espacos SET status = 'ativa', atualizado_em = now() WHERE id = $1`, [e.id]);
    await movimentar(c, usuarioId, 0, `Reativou: ${e.titulo}`, { espacoId: e.id });
    return { cobrou: 0 };
  }
  await c.query(`SELECT id FROM usuarios WHERE id = $1 FOR UPDATE`, [usuarioId]);
  await movimentar(c, usuarioId, -CUSTO_MIDIA, `${e.no_ar_desde ? 'Reativou' : 'Publicou'}: ${e.titulo}`, { espacoId: e.id });
  await c.query(`UPDATE espacos SET status = 'ativa', pago_ate = hoje() + $2::int, no_ar_desde = COALESCE(no_ar_desde, hoje()), atualizado_em = now() WHERE id = $1`, [e.id, PERIODO_DIAS]);
  return { cobrou: CUSTO_MIDIA };
}

// o que precisa estar preenchido para ir ao ar
export function faltando(e: Linha) {
  if (!e.titulo) throw erro(422, 'Dê um título para a mídia antes de publicar.', 'titulo');
  if (!e.cidade || e.lat == null || e.lng == null) throw erro(422, 'Marque o local da mídia no mapa antes de publicar.', 'local');
  if (!(e.preco > 0)) throw erro(422, 'Informe o preço por mês antes de publicar.', 'preco');
  if (!e.whatsapp) throw erro(422, 'Informe o WhatsApp que recebe os interessados.', 'whatsapp');
}

export async function pausar(c: Cliente, usuarioId: number | string, espacoId: number | string) {
  const e = (await c.query(`UPDATE espacos SET status = 'pausada', atualizado_em = now() WHERE id = $1 AND dono_id = $2 AND status = 'ativa' RETURNING id, titulo`, [espacoId, usuarioId])).rows[0];
  if (!e) throw erro(409, 'Só dá para pausar uma mídia que está no ar.');
  await movimentar(c, usuarioId, 0, `Pausou: ${e.titulo}`, { espacoId: e.id });
}

// renova as mídias vencidas (pago_ate chegou). Sem créditos, a mídia sai do ar.
// Roda todo dia pela função agendada e também quando o dono abre o painel.
export async function renovarVencidas(usuarioId?: number | string) {
  const vencidas = await q(`SELECT id, dono_id FROM espacos WHERE status = 'ativa' AND pago_ate <= hoje()${usuarioId ? ' AND dono_id = $1' : ''} ORDER BY pago_ate, id`, usuarioId ? [usuarioId] : []);
  let renovadas = 0, sairam = 0;
  for (const v of vencidas) {
    await tx(async c => {
      const u = (await c.query(`SELECT creditos FROM usuarios WHERE id = $1 FOR UPDATE`, [v.dono_id])).rows[0];
      const e = (await c.query(`SELECT * FROM espacos WHERE id = $1 AND status = 'ativa' AND pago_ate <= hoje() FOR UPDATE`, [v.id])).rows[0];
      if (!u || !e) return;
      if (u.creditos >= CUSTO_MIDIA) {
        await movimentar(c, v.dono_id, -CUSTO_MIDIA, `Renovação: ${e.titulo}`, { espacoId: e.id });
        await c.query(`UPDATE espacos SET pago_ate = GREATEST(pago_ate, hoje()) + $2::int, atualizado_em = now() WHERE id = $1`, [e.id, PERIODO_DIAS]);
        renovadas++;
      } else {
        await c.query(`UPDATE espacos SET status = 'expirada', atualizado_em = now() WHERE id = $1`, [e.id]);
        await movimentar(c, v.dono_id, 0, `Saiu do ar por falta de créditos: ${e.titulo}`, { espacoId: e.id });
        sairam++;
        // PENDENTE: avisar o dono por e-mail/WhatsApp alguns dias antes de vencer e quando sair do ar
      }
    });
  }
  return { renovadas, sairam };
}
