// Pagamento dos créditos pelo Mercado Pago (Checkout Pro: Pix, cartão e boleto).
// PENDENTE: criar a aplicação no painel de desenvolvedor do Mercado Pago e salvar
// MP_ACCESS_TOKEN nas variáveis do site na Netlify. Testar primeiro com o token de teste.
// O aviso de pagamento chega em /api/pagamentos/mercadopago e é conferido na API do Mercado Pago.
import { env, erro } from './servidor.mts';

const API = 'https://api.mercadopago.com';
const auth = () => ({ authorization: `Bearer ${env('MP_ACCESS_TOKEN')}`, 'content-type': 'application/json' });

export async function criarPreferencia(p: { pagamentoId: number | string, titulo: string, centavos: number, email: string, origem: string }) {
  const r = await fetch(`${API}/checkout/preferences`, {
    method: 'POST',
    headers: { ...auth(), 'x-idempotency-key': `pagamento-${p.pagamentoId}` },
    body: JSON.stringify({
      items: [{ id: `creditos-${p.pagamentoId}`, title: p.titulo, quantity: 1, currency_id: 'BRL', unit_price: p.centavos / 100 }],
      payer: { email: p.email },
      external_reference: String(p.pagamentoId),
      notification_url: `${p.origem}/api/pagamentos/mercadopago`,
      back_urls: { success: `${p.origem}/#creditos?pagamento=aprovado`, pending: `${p.origem}/#creditos?pagamento=pendente`, failure: `${p.origem}/#creditos?pagamento=falhou` },
      auto_return: 'approved',
      statement_descriptor: 'ALUGAMIDIA',
    }),
  });
  if (!r.ok) { console.error('[mercadopago] preferência falhou', r.status, await r.text().catch(() => '')); throw erro(502, 'Não conseguimos abrir o pagamento agora. Tente de novo em instantes.'); }
  const d = await r.json();
  return (env('MP_SANDBOX') === '1' ? d.sandbox_init_point : d.init_point) as string;
}

export async function consultarPagamento(id: string) {
  if (!/^\d+$/.test(id) || !env('MP_ACCESS_TOKEN')) return null;
  const r = await fetch(`${API}/v1/payments/${id}`, { headers: auth() });
  if (!r.ok) { console.error('[mercadopago] consulta falhou', id, r.status); return null; }
  return await r.json() as { status: string, external_reference: string, transaction_amount: number };
}
