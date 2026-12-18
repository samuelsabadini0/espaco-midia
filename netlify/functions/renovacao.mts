// Todo dia às 3h da manhã (horário de Brasília = 6h UTC): renova as mídias vencidas,
// descontando 10 créditos de cada; quem não tem saldo sai do ar.
import type { Config } from '@netlify/functions';
import { renovarVencidas } from '../../src/creditos.mts';
import { q } from '../../src/servidor.mts';

export default async () => {
  const r = await renovarVencidas();
  await q(`DELETE FROM sessoes WHERE expira_em < now()`);
  await q(`DELETE FROM senha_tokens WHERE expira_em < now() - interval '1 day'`);
  console.log(`[renovação] ${r.renovadas} renovadas, ${r.sairam} saíram do ar`);
};

export const config: Config = { schedule: '0 6 * * *' };
