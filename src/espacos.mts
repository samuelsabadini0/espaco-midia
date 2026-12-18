// Conversão entre a linha do banco e o formato que o site usa, e validação do cadastro de mídia.
import { AREA, CIDADES, RECURSOS, TIPOS } from './catalogo.mts';
import { digitos, erro, texto, type Linha } from './servidor.mts';

const iso = (d: unknown) => d ? (d instanceof Date ? d.toISOString().slice(0, 10) : String(d).slice(0, 10)) : null;
export const urlFoto = (chave: string) => '/api/fotos/' + chave.split('/').map(encodeURIComponent).join('/');

// formato do site (mesmos nomes de campo do protótipo)
export function paraSite(e: Linha, dono = false) {
  const out: Linha = {
    id: String(e.id), tipo: e.tipo, titulo: e.titulo, desc: e.descricao, end: e.endereco, cidade: e.cidade,
    lat: e.lat, lng: e.lng, preco: e.preco, dim: e.dimensoes, min: e.minimo, rec: e.recursos || [],
    fotos: (e.fotos || []).map(urlFoto), dono: e.dono_nome || '',
  };
  if (dono) Object.assign(out, { status: e.status, ate: iso(e.pago_ate), desde: iso(e.no_ar_desde), wa: e.whatsapp });
  return out;
}

// lê e valida os campos enviados pelo assistente de cadastro
export function lerCampos(b: Linha, usuarioId: number | string) {
  const tipo = texto(b.tipo, 20);
  if (!(TIPOS as readonly string[]).includes(tipo)) throw erro(422, 'Escolha o tipo de mídia.', 'tipo');
  const preco = b.preco === '' || b.preco == null ? 0 : Math.round(Number(b.preco));
  if (!Number.isFinite(preco) || preco < 0 || preco > 200000) throw erro(422, 'Informe um preço por mês entre R$ 1 e R$ 200.000.', 'preco');
  let lat = b.lat == null || b.lat === '' ? null : Number(b.lat), lng = b.lng == null || b.lng === '' ? null : Number(b.lng);
  if (lat != null && lng != null) {
    if (!(lat >= AREA.latMin && lat <= AREA.latMax && lng >= AREA.lngMin && lng <= AREA.lngMax)) throw erro(422, 'O local precisa ficar no Oeste de Santa Catarina.', 'local');
  } else { lat = null; lng = null; }
  const cidade = texto(b.cidade, 60);
  // cidade fora da lista vale, desde que o pino esteja marcado dentro da região
  if (cidade && !(CIDADES as readonly string[]).includes(cidade) && lat == null) throw erro(422, 'Cidade fora da lista: marque o ponto no mapa.', 'cidade');
  const wa = digitos(b.wa);
  if (wa && (wa.length < 10 || wa.length > 13)) throw erro(422, 'Informe o WhatsApp com DDD.', 'whatsapp');
  const rec = Array.isArray(b.rec) ? [...new Set(b.rec.map(String).filter((k: string) => (RECURSOS as readonly string[]).includes(k)))] : [];
  // fotos: só as enviadas por este dono (chaves "u<id>/...")
  const fotos = (Array.isArray(b.fotos) ? b.fotos : []).map((u: unknown) => {
    const m = String(u).match(/^\/api\/fotos\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : '';
  }).filter((k: string) => k.startsWith(`u${usuarioId}/`)).slice(0, 10);
  return {
    tipo, titulo: texto(b.titulo, 60), descricao: texto(b.desc, 600), endereco: texto(b.end, 120), cidade,
    lat, lng, preco, dimensoes: texto(b.dim, 60), minimo: texto(b.min, 20) || '1 mês', recursos: rec, fotos, whatsapp: wa,
  };
}
