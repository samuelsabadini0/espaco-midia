{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR');
const tipoN = k => (TIPOS.find(t => t.k === k) || {}).n || 'Espaço';
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const today = new Date();
const mKey = d => d.getFullYear() + '-' + (d.getMonth() + 1);
const curM = mKey(today);
const dstr = d => d.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit', year:'numeric'});
// cada mídia fica 30 dias no ar por 10 créditos; renova 30 dias depois de publicada (não no dia 1º)
const DAY = 864e5, PERIOD = 30;
const iso = d => d.toISOString().slice(0, 10);
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const fromIso = s => { const [y, m, d] = String(s).split('-').map(Number); return new Date(y, m - 1, d); };
const paidUntil = m => m.ate ? fromIso(m.ate) : null;
const isPaid = m => !!m.ate && fromIso(m.ate) > today;
const ddmm = d => d.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit'});
const mesN = d => d.toLocaleDateString('pt-BR', {month:'long'});
const cityKey = q => Object.keys(CIDADES).find(c => norm(c) === norm(q));
const plural = (n, a, b) => n + ' ' + (n === 1 ? a : b);

/* ---------- ícones (traço 1.6, cantos arredondados) ---------- */
const P = d => `<path d="${d}"/>`;
const ICON = {
  chev:P('M7 10l5 5 5-5'),
  todos:P('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),
  outdoor:P('M3 5h18v9H3zM8 14v7M16 14v7M6 21h4M14 21h4'),
  led:P('M3 4h18v12H3zM12 16v5M8 21h8')+'<circle cx="7.5" cy="8" r=".6"/><circle cx="10.5" cy="8" r=".6"/><circle cx="7.5" cy="11.5" r=".6"/><circle cx="10.5" cy="11.5" r=".6"/>'+P('M14 9.5h3.5M14 12h2'),
  tv:P('M3 7h18v11H3zM8 21h8M12 18v3M8.5 3.5L12 7l3.5-3.5'),
  frontlight:P('M3 9h18v8H3zM8 17v4M16 17v4M7 9V6.5h3M14 6.5h3V9M8.5 6.5l-1-2M15.5 6.5l1-2'),
  empena:P('M4 21V3h11v18M15 8h5v13M7 6h5v7H7zM2 21h20M7 16h1M11 16h1M17 11h1M17 15h1'),
  outro:P('M2 8h20v11H2zM2 13.5h20M8 8v5.5M16 8v5.5M12 13.5V19M5 13.5V19M19 13.5V19'),
  ilum:P('M9 18h6M10 21.5h4M12 2.5a6.5 6.5 0 0 0-4 11.6c.8.7 1 1.4 1 2.4h6c0-1 .2-1.7 1-2.4A6.5 6.5 0 0 0 12 2.5z'),
  digital:P('M3 5h18v12H3zM9 21h6M12 17v4M7 9l2.5 2L7 13M12 13h4'),
  dupla:P('M2 6h9v12H2zM13 6h9v12h-9z'),
  fluxo:P('M4 16l1.6-5.2A2 2 0 0 1 7.5 9.4h9a2 2 0 0 1 1.9 1.4L20 16v3.5H4zM4 16h16M6.5 19.5V21M17.5 19.5V21')+'<circle cx="7.5" cy="13.5" r=".6"/><circle cx="16.5" cy="13.5" r=".6"/>',
  pedestre:'<circle cx="12" cy="4.5" r="1.8"/>'+P('M12 8v6.5M8.5 21.5l3.5-7 3.5 7M7.5 11.5L12 8.5l4.5 3'),
  semaforo:'<rect x="8" y="2" width="8" height="17" rx="2.5"/><circle cx="12" cy="6.2" r="1.4"/><circle cx="12" cy="10.5" r="1.4"/><circle cx="12" cy="14.8" r="1.4"/>'+P('M12 19v3'),
  rodovia:P('M8.5 2.5L4 21.5M15.5 2.5l4.5 19M12 3.5v3M12 10v3M12 16.5v3'),
  impressao:P('M7 8V3h10v5M5 8h14a2 2 0 0 1 2 2v6h-4M7 16H3v-6a2 2 0 0 1 2-2M7 13h10v8H7z'),
  instalacao:P('M7 2.5v19M17 2.5v19M7 7h10M7 12h10M7 17h10'),
  alvara:P('M6 2.5h8.5L18 6v15.5H6zM9 13l2 2 4-4.5'),
  audio:P('M4 9h4l5-4v14l-5-4H4zM16.5 9a4 4 0 0 1 0 6M19 6.5a7.5 7.5 0 0 1 0 11'),
  relatorio:P('M4 3v17h17M8 16v-4M12 16V8M16 16v-6M20 16V6'),
  search:'<circle cx="10.5" cy="10.5" r="6.5"/>'+P('M20 20l-4.8-4.8'),
  map:P('M9 4L3 6.5v13L9 17l6 2.5 6-2.5V4l-6 2.5zM9 4v13M15 6.5v13'),
  list:P('M8 6h13M8 12h13M8 18h13M3.5 6h.01M3.5 12h.01M3.5 18h.01'),
  sliders:P('M4 7h10M18 7h2M4 17h4M12 17h8')+'<circle cx="16" cy="7" r="2"/><circle cx="10" cy="17" r="2"/>',
  menu:P('M4 8h16M4 16h16'),
  user:'<circle cx="12" cy="8" r="4"/>'+P('M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'),
  share:P('M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8'),
  heart:P('M12 20.5s-7.5-4.6-9.5-9.4C1 7.3 3.6 4 7 4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 6 3.3 4.5 7.1C19.5 15.9 12 20.5 12 20.5z'),
  close:P('M6 6l12 12M18 6L6 18'),
  left:P('M15 5l-7 7 7 7'), right:P('M9 5l7 7-7 7'), arrow:P('M5 12h14M13 6l6 6-6 6'),
  check:P('M5 12.5l4.5 4.5L19 7.5'),
  pin:P('M12 21.5s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z')+'<circle cx="12" cy="9.5" r="2.5"/>',
  chat:P('M4 19.5l1.4-4A8 8 0 1 1 8.5 19z'),
  plus:P('M12 5v14M5 12h14'),
  camera:P('M3 8h4l2-3h6l2 3h4v12H3z')+'<circle cx="12" cy="13.5" r="3.5"/>',
  home:P('M3 11l9-7.5 9 7.5M5.5 9.5V20h13V9.5'),
  grid:P('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),
  cal:P('M4 6h16v14H4zM4 10.5h16M8.5 3.5v5M15.5 3.5v5'),
  coin:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="2.5"/>'
};
const svgI = k => '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[k] || '') + '</svg>';
const ic = (k, cls = '') => `<span class="ic ${cls}">${svgI(k)}</span>`;
const hydrate = root => root.querySelectorAll('.ic[data-i]').forEach(s => { if (!s.firstChild) s.innerHTML = svgI(s.dataset.i); });
const TDESC = {outdoor:'Placa grande em terreno ou rodovia', led:'Tela digital em via pública', tv:'Telas em lojas, academias e shoppings', frontlight:'Placa com refletores na frente', empena:'Lateral de prédio ou fachada', outro:'Muro, totem, banca e afins'};
const HL = {ilum:'Visível também à noite', digital:'Sua arte troca sem custo de impressão', dupla:'Visto nos dois sentidos da via', fluxo:'Muitos carros passam por aqui todo dia', pedestre:'Muita gente a pé passa de perto', semaforo:'Os carros param bem na frente', rodovia:'Visto por quem chega e sai da cidade', impressao:'Você só envia a arte', instalacao:'O dono cuida da instalação', alvara:'Documentação em dia com a prefeitura', audio:'Seu vídeo passa com som', relatorio:'Você recebe os números de exibição'};

/* marca: placa amarela com ponteira de mapa */
const MARK = '<svg viewBox="0 0 40 40" aria-hidden="true"><path class="bm-board" d="M8 6h24a5 5 0 0 1 5 5v13a5 5 0 0 1-5 5h-8.5L20 35l-3.5-6H8a5 5 0 0 1-5-5V11a5 5 0 0 1 5-5z"/><circle class="bm-dot" cx="20" cy="17.5" r="4.5"/></svg>';
const LOGO = MARK + '<b>aluga mídia</b>';

/* ---------- dados: vêm da API (/api, ver netlify/functions/api.mts) ---------- */
let S = {user:null, credits:0, ledger:[], mine:[], favs:[]};
let ESPACOS = [];
// chamada à API: devolve o JSON ou lança um erro com a mensagem pronta para mostrar
async function api(metodo, caminho, corpo) {
  const op = {method:metodo, headers:{}, credentials:'same-origin'};
  if (corpo instanceof Blob) { op.body = corpo; op.headers['content-type'] = corpo.type; }
  else if (corpo !== undefined) { op.body = JSON.stringify(corpo); op.headers['content-type'] = 'application/json'; }
  let r;
  try { r = await fetch('/api' + caminho, op); }
  catch (e) { throw Object.assign(new Error('Sem conexão. Confira sua internet e tente de novo.'), {status:0}); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) {
    if (r.status === 401 && S.user) { S.user = null; header(view); }
    throw Object.assign(new Error(d.erro || 'Algo deu errado. Tente de novo.'), {status:r.status, campo:d.campo});
  }
  return d;
}
// guarda a situação da conta que a API devolve (usuário, créditos, extrato, mídias e favoritos)
function setSit(d) {
  if (!d || !('usuario' in d)) return;
  S.user = d.usuario;
  S.credits = d.creditos || 0;
  S.ledger = (d.extrato || []).map(l => ({...l, d:dstr(fromIso(l.d))}));
  S.mine = d.minhas || [];
  S.favs = d.favoritos || [];
  // as mídias ativas do dono aparecem na busca na hora
  const meus = new Set(S.mine.map(m => m.id));
  ESPACOS = ESPACOS.filter(e => !meus.has(e.id)).concat(S.mine.filter(m => m.status === 'ativa'));
}
// botão ocupado enquanto a API responde
async function busy(btn, fn) {
  if (btn?.disabled) return;
  const txt = btn?.innerHTML;
  if (btn) { btn.disabled = true; btn.classList.add('wait'); }
  try { return await fn(); }
  catch (e) { toast(e.message); }
  finally { if (btn) { btn.disabled = false; btn.classList.remove('wait'); btn.innerHTML = txt; } }
}

/* ---------- fotos ---------- */
// fotos: só as que o dono envia no cadastro (window.FOTOS pode trazer fotos de exemplo, com t = tipo)
const POOL = {outdoor:['outdoor'], frontlight:['frontlight', 'outdoor'], led:['led'], tv:['tv', 'led'], empena:['empena', 'outro'], outro:['outro', 'empena']};
const FOTO = (window.FOTOS || []);
function photosOf(e) {
  if (e.fotos && e.fotos.length) return e.fotos.map(f => ({f}));
  const kinds = POOL[e.tipo] || [e.tipo];
  let pool = [];
  kinds.forEach(k => pool = pool.concat(FOTO.filter(p => p.t === k && !pool.includes(p))));
  if (!pool.length) return [];
  const same = ESPACOS.filter(x => x.tipo === e.tipo).map(x => x.id);
  const i = same.indexOf(e.id) >= 0 ? same.indexOf(e.id) : hash(e.id);
  const own = FOTO.filter(p => p.t === e.tipo);
  const start = own.length ? pool.indexOf(own[i % own.length]) : i % pool.length;
  return pool.slice(start).concat(pool.slice(0, start)).slice(0, 3);
}
/* ---------- capa ilustrada (quando o espaço ainda não tem fotos) ---------- */
const SK = {sky:'#F3F1EA', far:'#E7E4DA', near:'#DEDACD', gnd:'#E9E6DC', ink:'#141412', y:'#FFD400', w:'#FFFFFF'};
const R = (x, y, w, h, f, o = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}"${o}/>`;
const INK = ` stroke="${SK.ink}" stroke-width="3" stroke-linejoin="round"`;
function adArt(x, y, w, h, v, dark) {
  const a = dark ? SK.y : SK.ink, b = dark ? SK.w : SK.w, p = Math.round(h * .17);
  if (v === 0) return R(x + p, y + p, w * .5, h * .13, a, ' rx="2"') + R(x + p, y + p + h * .21, w * .34, h * .13, a, ' rx="2"') + R(x + p, y + h - p - h * .15, w * .22, h * .15, b, ` rx="${h * .075}"${dark ? '' : INK.replace('3', '2')}`) + `<circle cx="${x + w * .77}" cy="${y + h * .5}" r="${h * .25}" fill="${b}"${dark ? '' : INK.replace('3', '2')}/>`;
  if (v === 1) return `<circle cx="${x + w * .25}" cy="${y + h * .5}" r="${h * .27}" fill="${a}"/>` + R(x + w * .48, y + h * .3, w * .38, h * .13, a, ' rx="2"') + R(x + w * .48, y + h * .5, w * .26, h * .13, a, ' rx="2"') + R(x + w * .48, y + h * .7 - 2, w * .14, h * .06, a, ' rx="1"');
  return R(x + p, y + p, w * .68, h * .16, a, ' rx="2"') + R(x + p, y + p + h * .25, w * .44, h * .16, a, ' rx="2"') + [0, 1, 2].map(i => R(x + w - p - h * .16 * (3 - i) - 6 * (2 - i), y + h - p - h * .16, h * .16, h * .16, i === 2 ? b : a, ' rx="2"')).join('');
}
function skyline(v) {
  const sets = [[[18, 150, 46, 86], [70, 176, 38, 60], [300, 160, 40, 76], [346, 130, 44, 106]], [[10, 170, 60, 66], [330, 146, 36, 90], [372, 176, 30, 60]], [[24, 132, 34, 104], [62, 168, 44, 68], [316, 172, 58, 64]]];
  return sets[v].map(([x, y, w, h]) => R(x, y, w, h, SK.far)).join('');
}
function scene(e, wide) {
  const t = e.tipo || 'outdoor', hv = hash(e.id || e.titulo || t), v = hv % 3, s = (hv >> 3) % 3;
  let bg = R(0, 0, 400, 300, SK.sky), g = R(0, 236, 400, 64, SK.gnd), o = '';
  const sun = s !== 1 ? `<circle cx="${s ? 332 : 66}" cy="62" r="18" fill="#FFEA8F"/>` : '';
  if (t === 'tv') {
    bg = R(0, 0, 400, 300, '#F2EFE7') + R(0, 236, 400, 64, '#E6E1D5');
    o = R(186, 166, 28, 10, SK.ink) + R(104, 58, 192, 114, SK.ink, ' rx="10"') + R(113, 67, 174, 96, SK.y, ' rx="3"') + adArt(113, 67, 174, 96, v)
      + R(56, 204, 212, 52, SK.w, ' rx="4"' + INK) + R(56, 204, 212, 10, SK.ink)
      + `<path d="M318 256h36l-5-34h-26z" fill="${SK.w}"${INK}/><path d="M336 222c-2-22-16-30-26-34 14 0 24 10 26 22 0-16 8-28 22-32-8 10-12 22-12 34" fill="none"${INK}/>`;
    g = '';
  } else if (t === 'empena') {
    o = skyline(v) + R(96, 96, 40, 140, SK.near) + R(118, 34, 176, 202, SK.w, INK)
      + [0, 1, 2, 3, 4, 5].map(r => [0, 1].map(c => R(132 + c * 22, 52 + r * 30, 14, 18, SK.sky, INK.replace('3', '2'))).join('')).join('')
      + R(184, 50, 96, 146, SK.y, INK) + `<circle cx="232" cy="96" r="26" fill="${SK.w}"${INK.replace('3', '2')}/>` + R(198, 138, 68, 12, SK.ink, ' rx="2"') + R(198, 156, 46, 12, SK.ink, ' rx="2"') + R(198, 176, 30, 8, SK.ink, ' rx="2"') + R(130, 214, 24, 22, SK.ink);
  } else if (t === 'outro') {
    const br = [0, 1, 2, 3].map(r => `<path d="M24 ${160 + r * 19}h312" stroke="#CFC8B6" stroke-width="1.5"/>`).join('');
    o = skyline((v + 1) % 3) + R(24, 140, 312, 96, '#EDE6D6') + br + R(18, 132, 324, 10, SK.ink, ' rx="2"')
      + R(24, 140, 312, 96, 'none', INK) + R(56, 156, 248, 66, SK.y, INK) + adArt(56, 156, 248, 66, v)
      + `<path d="M364 236v-50" stroke="${SK.ink}" stroke-width="3"/><circle cx="364" cy="170" r="24" fill="${SK.near}"${INK}/>`;
  } else if (t === 'led') {
    o = skyline(v) + R(84, 42, 232, 168, SK.y, ' rx="18" opacity=".22"') + R(190, 196, 20, 40, SK.ink) + R(170, 230, 60, 8, SK.ink, ' rx="2"')
      + R(96, 54, 208, 144, SK.ink, ' rx="8"') + R(106, 64, 188, 124, '#26251F', ' rx="2"') + adArt(106, 64, 188, 124, v, 1)
      + `<path d="M106 76h188M106 100h188M106 124h188M106 148h188M106 172h188" stroke="#000" stroke-opacity=".18" stroke-width="1"/>`;
  } else {
    const fl = t === 'frontlight';
    const lamps = fl ? [128, 200, 272].map(x => `<path d="M${x} 66V46h16" fill="none" stroke="${SK.ink}" stroke-width="3" stroke-linejoin="round"/><path d="M${x + 12} 42h14l2 9h-18z" fill="${SK.ink}"/><path d="M${x + 12} 51h14l18 30h-50z" fill="${SK.w}" opacity=".5"/>`).join('') : '';
    const legs = fl ? R(193, 186, 14, 50, SK.ink) : R(138, 182, 10, 54, SK.ink) + R(252, 182, 10, 54, SK.ink);
    o = sun + skyline(v) + legs + `<path d="M70 190h260" stroke="${SK.ink}" stroke-width="3" stroke-linecap="round"/>`
      + (fl ? '' : [96, 136, 176, 216, 256, 296].map(x => `<path d="M${x} 182v8" stroke="${SK.ink}" stroke-width="2"/>`).join(''))
      + R(80, 66, 240, 116, SK.y, ' rx="3"' + INK) + adArt(80, 66, 240, 116, v) + lamps;
  }
  return `<svg class="scene" viewBox="0 0 400 300" preserveAspectRatio="xMidYMid ${wide ? 'meet' : 'slice'}" aria-hidden="true">${bg}${g}${o}</svg>`;
}
const emptyPh = (e, wide) => `<div class="ph-empty pe-${esc(e.tipo || 'outdoor')}${wide ? ' wide' : ''}">${scene(e, wide)}</div>`;
const cover = e => { const p = photosOf(e)[0]; return p ? `<img src="${esc(p.f)}" alt="" loading="lazy">` : emptyPh(e); };

/* ---------- listagem pública ---------- */
const mineIds = () => new Set(S.mine.map(m => m.id));
const allPublic = () => ESPACOS.filter(e => !(S.user?.role === 'dono' && mineIds().has(e.id))).concat(S.user?.role === 'dono' ? S.mine.filter(m => m.status === 'ativa') : []);
const byId = id => S.mine.find(m => m.id === id) || ESPACOS.find(e => e.id === id);

function card(e) {
  const fav = S.favs.includes(e.id);
  return `<article class="lc" data-id="${esc(e.id)}" tabindex="0" aria-label="${esc(e.titulo)}">
    <div class="ph">${cover(e)}<span class="tag">${ic(e.tipo)}${esc(tipoN(e.tipo))}</span><button class="fav${fav ? ' on' : ''}" data-fav="${esc(e.id)}" aria-label="Salvar nos favoritos">${svgI('heart')}</button></div>
    <div class="bd"><span class="t1">${esc(e.titulo)}</span><span class="t2"><b class="cty">${ic('pin')}${esc(e.cidade)}</b>${e.dim ? ' · ' + esc(e.dim) : ''}</span>
    <span class="pr"><b>${brl(e.preco)}</b> por mês</span></div></article>`;
}

/* ---------- mapa base: ruas (OpenStreetMap, em tons neutros) com malha municipal do IBGE como reserva ---------- */
let geoP;
const geo = () => geoP || (geoP = fetch('data/municipios.json').then(r => r.json()).catch(() => null));
const OESTE = [[-27.55, -53.85], [-26.2, -50.95]];
function baseMap(el, opts = {}, onVector) {
  const map = L.map(el, Object.assign({zoomControl:false, minZoom:7, maxZoom:17, maxBounds:[[-29.6, -55.2], [-25.6, -48]], zoomSnap:.25}, opts));
  if (opts.zoomControl !== false) L.control.zoom({position:'bottomright'}).addTo(map);
  map.attributionControl.setPrefix(false).addAttribution('Malha municipal: IBGE');
  map.fitBounds(OESTE);
  const tiles = L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {maxZoom:19, attribution:'© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'});
  let ok = false, bad = 0;
  tiles.on('tileload', () => { if (!ok) { ok = true; el.classList.add('tiles-ok'); } });
  tiles.on('tileerror', () => { if (!ok && ++bad > 3 && map.hasLayer(tiles)) { map.removeLayer(tiles); map.vector = true; onVector && onVector(map); } });
  tiles.addTo(map);
  geo().then(g => { if (g) L.geoJSON(g, {style:{className:'mun', weight:.9}, interactive:false}).addTo(map).bringToBack(); });
  const lbl = L.layerGroup().addTo(map);
  Object.entries(CIDADES).forEach(([n, ll]) => L.marker(ll, {interactive:false, keyboard:false, icon:L.divIcon({className:'city-lbl', html:`<span>${esc(n)}</span>`, iconSize:[0,0]})}).addTo(lbl));
  const z = () => el.classList.toggle('far', map.getZoom() < 9.5);
  map.on('zoomend', z); z();
  return map;
}
let hlId = null;
function pinsLayer(map, list, onPick) {
  const layer = L.layerGroup().addTo(map);
  const draw = () => {
    layer.clearLayers();
    // junta pinos que ficariam um em cima do outro na tela
    const groups = [];
    list().forEach(e => {
      const pt = map.latLngToLayerPoint([e.lat, e.lng]);
      const g = groups.find(g => Math.abs(g.pt.x - pt.x) < 80 && Math.abs(g.pt.y - pt.y) < 36);
      if (g) g.items.push(e); else groups.push({pt, items:[e]});
    });
    groups.forEach(({items}) => {
      if (items.length === 1) {
        const e = items[0];
        L.marker([e.lat, e.lng], {icon:L.divIcon({className:'pinw', html:`<div class="pin${hlId === e.id ? ' hl' : ''}" data-pin="${esc(e.id)}">${brl(e.preco)}</div>`, iconSize:[0,0]}), title:e.titulo, riseOnHover:true}).on('click', () => onPick(e)).addTo(layer);
      } else {
        const b = L.latLngBounds(items.map(e => [e.lat, e.lng]));
        L.marker(b.getCenter(), {icon:L.divIcon({className:'pinw', html:`<div class="pin grp">${items.length} espaços</div>`, iconSize:[0,0]}), title:items.length + ' espaços', riseOnHover:true})
          .on('click', () => map.flyToBounds(b.pad(.6), {maxZoom:16, duration:.6})).addTo(layer);
      }
    });
  };
  map.on('zoomend', draw);
  draw();
  return {draw};
}

/* ---------- topo ---------- */
function miniSearch() {
  return `<form class="minisearch" id="miniS" role="search"><input id="msq" list="dlCidades" placeholder="Cidade ou rua" aria-label="Cidade, rua ou lugar" value="${esc(F.q || F.city || '')}" autocomplete="off"><button aria-label="Buscar">${ic('search')}</button></form>`;
}
function header(v) {
  const u = S.user;
  const a = (h, t, i) => `<a href="#${h}"${v === h ? ' class="cur"' : ''}>${i ? ic(i) : ''}${t}</a>`;
  const search = ['explorar', 'espaco', 'favoritos'].includes(v) && u?.role !== 'dono';
  let mid = search ? miniSearch() : '', right = '', menu, bottom;
  const initials = u ? esc(u.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()) : '';
  const first = u ? esc(u.name.split(' ')[0]) : '';
  if (!u) {
    // padrão de marketplace: links à esquerda do centro, "Entrar" e "Criar conta" bem visíveis à direita
    if (!search) mid = `<nav class="toplinks"><a href="#explorar" data-all="1">Explorar espaços</a><a href="#explorar" data-map="1">Ver no mapa</a><a href="#inicio" data-howto>Como funciona</a></nav>`;
    right = `<a class="own-link wide" href="#criar-conta" data-role="dono">${ic('plus')}Anuncie seu espaço</a><span class="nav-sep wide"></span><a class="nb nb-line" href="#entrar">Entrar</a><a class="nb nb-ink wide" href="#criar-conta">Criar conta</a>`;
    bottom = a('inicio', 'Início', 'home') + a('explorar', 'Explorar', 'search') + a('entrar', 'Entrar', 'user');
  } else if (u.role === 'dono') {
    mid = `<nav class="tablinks">${a('painel', 'Painel')}${a('nova-midia', 'Cadastrar mídia')}${a('creditos', 'Créditos')}</nav>`;
    right = `<a class="cred-chip" href="#creditos" title="Saldo de créditos"><i class="coin"></i>${S.credits}<span class="lt"> créditos</span></a>`;
    menu = `<p class="who"><b>${esc(u.name)}</b><br><span class="muted">Dono de espaço</span></p><hr><a href="#painel">Painel</a><a href="#nova-midia">Cadastrar mídia</a><a href="#creditos">Créditos</a><a href="#explorar">Ver anúncios</a><hr><button type="button" data-switch>Usar como anunciante</button><button type="button" data-logout>Sair</button>`;
    bottom = a('painel', 'Painel', 'grid') + a('nova-midia', 'Cadastrar', 'plus') + a('creditos', 'Créditos', 'coin') + a('explorar', 'Anúncios', 'search');
  } else {
    if (!search) mid = `<nav class="toplinks"><a href="#explorar" data-all="1">Explorar espaços</a><a href="#explorar" data-map="1">Ver no mapa</a><a href="#favoritos">Favoritos${S.favs.length ? ' (' + S.favs.length + ')' : ''}</a></nav>`;
    menu = `<p class="who"><b>${esc(u.name)}</b><br><span class="muted">Anunciante</span></p><hr><a href="#explorar">Explorar espaços</a><a href="#favoritos">Favoritos${S.favs.length ? ' (' + S.favs.length + ')' : ''}</a><hr><button type="button" data-switch>Usar como dono de espaço</button><button type="button" data-logout>Sair</button>`;
    bottom = a('inicio', 'Início', 'home') + a('explorar', 'Explorar', 'search') + a('favoritos', 'Favoritos', 'heart');
  }
  if (u) right += `<div class="menu"><button class="acct" id="avBtn" aria-label="Minha conta" aria-haspopup="true" aria-expanded="false"><span class="av">${initials}</span><span class="nm">${first}</span>${ic('chev')}</button><div class="menu-pop" id="avPop">${menu}</div></div>`;
  $('top').innerHTML = `<div class="wrap nav"><a class="logo" href="${u?.role === 'dono' ? '#painel' : '#inicio'}" aria-label="Aluga Mídia, início">${LOGO}</a><div class="nav-mid">${mid}</div><div class="nav-r">${right}</div></div><nav class="bottom-nav">${bottom}</nav>`;
  $('miniS')?.addEventListener('submit', ev => {
    ev.preventDefault();
    searchText($('msq').value);
  });
}

/* ---------- roteamento ---------- */
const OWNER = ['painel', 'nova-midia', 'creditos'], AUTH = ['favoritos'];
let view = '', detId = null;
function route() {
  let v = location.hash.slice(1) || 'inicio', qs = '';
  if (v.includes('?')) { qs = v.slice(v.indexOf('?') + 1); v = v.slice(0, v.indexOf('?')); }
  if (v === 'explorar' && qs) readURL(qs);
  if (v === 'nova-senha') { const t = new URLSearchParams(qs).get('t'); history.replaceState(null, '', '#inicio'); v = 'inicio'; if (t) setTimeout(() => newPassword(t), 0); }
  if (v === 'creditos' && qs.includes('pagamento=')) { const st = new URLSearchParams(qs).get('pagamento'); setTimeout(() => payReturn(st), 0); }
  detId = null;
  if (v.startsWith('espaco-')) { detId = v.slice(7); v = 'espaco'; }
  if (!document.querySelector(`[data-view="${v}"]`)) v = 'inicio';
  if (OWNER.includes(v) && S.user?.role !== 'dono') { pendingRole = 'dono'; v = S.user ? 'explorar' : 'entrar'; }
  if (AUTH.includes(v) && !S.user) { pendingRole = 'anunciante'; v = 'entrar'; }
  if ((v === 'entrar' || v === 'criar-conta') && S.user) v = S.user.role === 'dono' ? 'painel' : 'explorar';
  const want = v === 'espaco' ? 'espaco-' + detId : v;
  if (location.hash && '#' + want !== location.hash.split('?')[0]) history.replaceState(null, '', '#' + want);
  const prev = view, changed = want !== view;
  view = v === 'espaco' ? want : v;
  document.querySelectorAll('[data-view]').forEach(s => s.classList.toggle('on', s.dataset.view === v));
  $('foot').style.display = ['explorar', 'nova-midia', 'entrar', 'criar-conta'].includes(v) ? 'none' : '';
  document.body.classList.toggle('on-det', v === 'espaco');
  document.body.classList.toggle('on-wiz', v === 'nova-midia');
  document.body.classList.toggle('on-ex', v === 'explorar');
  header(v);
  ({inicio:home, entrar:loginV, 'criar-conta':signupV, explorar:explore, espaco:detail, favoritos:favs, painel:panel, 'nova-midia':newMedia, creditos:credits}[v] || (() => {}))(changed);
  // ao voltar de um anúncio para a lista, mantém a rolagem; nos outros casos, começa do topo
  if (changed && !(v === 'explorar' && prev.startsWith('espaco-'))) scrollTo(0, 0);
  closeModal();
}
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- home ---------- */
let heroMap;
const catBtns = sel => `<button type="button" class="cat${!sel.size ? ' on' : ''}" data-cat="" aria-pressed="${!sel.size}">${ic('todos')}Todos</button>` + TIPOS.map(t => `<button type="button" class="cat${sel.has(t.k) ? ' on' : ''}" data-cat="${t.k}" aria-pressed="${sel.has(t.k)}">${ic(t.k)}${esc(t.n)}</button>`).join('');
function row(title, list, attrs, kick, extra) {
  if (!list.length) return '';
  return `<section class="row"><div class="row-h"><div>${kick ? `<p class="row-k">${kick}</p>` : ''}<h2>${esc(title)}</h2></div><div class="row-a">${extra || ''}<a href="#explorar" ${attrs}>Ver todos${ic('arrow')}</a></div></div><div class="track">${list.slice(0, 4).map(card).join('')}</div></section>`;
}
// cidade conhecida: a do cadastro ou a última buscada. Sem isso, a home mostra o Oeste inteiro.
// No sistema real, a primeira visita também pode usar a cidade aproximada pelo IP (sem pedir permissão).
const CITY_KEY = 'espacomidia.cidade';
const lastCity = () => { try { return localStorage.getItem(CITY_KEY) || ''; } catch (e) { return ''; } };
const keepCity = c => { if (c && CIDADES[c]) try { localStorage.setItem(CITY_KEY, c); } catch (e) {} };
function knownCity() {
  if (S.user?.city && CIDADES[S.user.city]) return {c:S.user.city, k:'Na sua cidade'};
  const c = lastCity();
  return CIDADES[c] ? {c, k:'Sua última busca'} : null;
}
function home() {
  const all = allPublic(), near = knownCity();
  $('hostImg').innerHTML = `<div class="hv-card">${card({id:'exemplo', tipo:'outdoor', titulo:'Seu outdoor aqui', cidade:'Chapecó', dim:'9 × 3 m', preco:1200, rec:[]})}</div>`;
  const cities = Object.keys(CIDADES).map(c => `<a class="cityc" href="#explorar" data-city="${esc(c)}">${ic('pin')}${esc(c)}</a>`).join('');
  $('rows').innerHTML =
    (near ? row(`Espaços em ${near.c}`, all.filter(e => e.cidade === near.c), `data-city="${esc(near.c)}"`, near.k, '<button type="button" class="link" data-trocar>Trocar cidade</button>') : '') +
    `<section class="row"><div class="row-h"><div><p class="row-k">Oeste de Santa Catarina</p><h2>Explore por cidade</h2></div></div><div class="cities">${cities}</div></section>` +
    row('Outdoors pelo Oeste', all.filter(e => e.tipo === 'outdoor'), 'data-type="outdoor"', 'Outdoor') +
    row('Telões e TVs', all.filter(e => e.tipo === 'led' || e.tipo === 'tv'), 'data-rec="digital"', 'Mídia digital') +
    row('Fachadas, front-lights e muros', all.filter(e => ['frontlight', 'empena', 'outro'].includes(e.tipo)), 'data-all="1"', 'No ponto de venda') +
    row('À beira de rodovia', all.filter(e => e.rec.includes('rodovia')), 'data-rec="rodovia"', 'Para quem passa de carro');
  hsRender();
  // fundo do banner: o mapa da região com os preços (só para ver; a busca no mapa fica no Explorar)
  if (!heroMap) {
    heroMap = baseMap($('heroMap'), {zoomControl:false, maxBounds:null, minZoom:5, dragging:false, scrollWheelZoom:false, doubleClickZoom:false, boxZoom:false, keyboard:false, touchZoom:false});
    pinsLayer(heroMap, allPublic, e => go('espaco-' + e.id));
    heroMap.on('click', () => { hsClose(); hsApply(true); go('explorar'); });
  }
  setTimeout(() => {
    heroMap.invalidateSize();
    // no computador os pinos ficam à direita da busca e acima do card do mapa; no celular o mapa é uma faixa acima dela
    const wide = innerWidth > 1000, left = Math.round($('heroSearch').getBoundingClientRect().right - $('heroMap').getBoundingClientRect().left + 40);
    heroMap.fitBounds([[-27.4, -53.75], [-26.25, -51.0]], {paddingTopLeft:[wide ? left : 20, wide ? 70 : 30], paddingBottomRight:[wide ? 50 : 20, wide ? 290 : 50]});
  }, 0);
}

/* ---------- busca da home ---------- */
// "Onde": cidade, rua/avenida/rodovia ou nome do lugar. Sem contagens: no sistema real isso vem da API de busca.
const H = {types:new Set(), city:'', q:'', max:0};
const hqLabel = () => H.q ? (H.city ? H.q + ', ' + H.city : H.q) : H.city;
const HWY = /^(br|sc)-\d|^rodovia/;
const PRICES = [0, 500, 800, 1000, 1500, 2500];
// normaliza e expande abreviações, para "av getulio" achar "Av. Getúlio Dorneles Vargas"
const expand = s => norm(s).replace(/[.,;()"]/g, ' ').replace(/\bav\b/g, 'avenida').replace(/\br\b/g, 'rua').replace(/\bpca\b/g, 'praca').replace(/\s+/g, ' ').trim();
const qMatch = (e, q) => { const hay = expand([e.titulo, e.end, e.cidade, e.desc].join(' ')); return expand(q).split(' ').every(t => hay.includes(t)); };
const STREET = /^(rua|avenida|rodovia|travessa|alameda|estrada|br-\d|sc-\d|praca (?!de ))/;
function streets() {
  const m = new Map();
  allPublic().forEach(e => { const st = e.end.split(',')[0].trim(); if (STREET.test(expand(st))) m.set(st + '|' + e.cidade, {st, city:e.cidade}); });
  return [...m.values()];
}
function hsRender() {
  $('hsTypes').innerHTML = TIPOS.map(t => `<button type="button" class="hs-chip${H.types.has(t.k) ? ' on' : ''}" data-ht="${t.k}" aria-pressed="${H.types.has(t.k)}">${ic(t.k)}<span>${esc(t.n)}</span></button>`).join('');
  $('hpBtn').textContent = H.max ? brl(H.max) + ' por mês' : 'Qualquer valor';
  $('ddPrice').classList.toggle('set', !!H.max);
  $('hqClear').hidden = !$('hq').value;
  $('ddCity').classList.toggle('set', !!(H.city || H.q));
}
function hsClose(except) {
  [['hqList', 'hq'], ['hpList', 'hpBtn']].forEach(([l, b]) => { if (l !== except) { $(l).hidden = true; $(b).setAttribute('aria-expanded', 'false'); } });
}
let hqActive = -1;
function hqOpen() {
  const raw = $('hq').value, q = expand(raw), toks = q ? q.split(' ') : [];
  const has = s => { const h = expand(s); return toks.every(t => h.includes(t)); };
  const opt = (kind, v, city, label, sub, icon) => ({kind, v, city, label, sub, icon});
  const groups = [];
  const cities = Object.keys(CIDADES).filter(c => !q || has(c)).sort((a, b) => a.localeCompare(b));
  if (!q) groups.push(['', [opt('city', '', '', 'Todo o Oeste de SC', '', 'todos')]]);
  if (cities.length) groups.push(['Cidades', cities.slice(0, q ? 5 : 30).map(c => opt('city', c, c, c, 'Santa Catarina', 'pin'))]);
  if (q) {
    const st = streets().filter(x => has(x.st + ' ' + x.city));
    // rodovia: primeiro a rodovia inteira, depois o trecho de cada cidade
    const hw = [...new Set(st.filter(x => HWY.test(expand(x.st))).map(x => x.st))];
    const so = hw.map(h => opt('street', h, '', h, 'Toda a rodovia, em todas as cidades', 'rodovia')).concat(st.map(x => opt('street', x.st, x.city, x.st, x.city, 'rodovia'))).slice(0, 6);
    if (so.length) groups.push(['Ruas e rodovias', so]);
    const sp = allPublic().filter(e => qMatch(e, raw)).slice(0, 4);
    if (sp.length) groups.push(['Espaços', sp.map(e => opt('space', e.id, e.cidade, e.titulo, e.cidade + ' · ' + tipoN(e.tipo), e.tipo))]);
  }
  let n = 0;
  $('hqList').innerHTML = groups.length ? groups.map(([g, os]) => (g ? `<li class="grp" role="presentation">${g}</li>` : '') + os.map(o => `<li role="option" id="hqo${n++}" data-kind="${o.kind}" data-v="${esc(o.v)}" data-city="${esc(o.city)}" aria-selected="${o.kind === 'city' ? H.city === o.v && !H.q : H.q === o.v && H.city === o.city}">${ic(o.icon)}<span>${esc(o.label)}${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></li>`).join('')).join('')
    : `<li class="none">Nada encontrado. Aperte Enter para buscar por “${esc(raw)}”.</li>`;
  hqActive = -1;
  hsClose('hqList');
  $('hqList').hidden = false; $('hq').setAttribute('aria-expanded', 'true');
}
function hqPick(li) {
  const {kind, v, city} = li ? li.dataset : {kind:'city', v:'', city:''};
  if (kind === 'space') { hsClose(); go('espaco-' + v); return; }
  if (kind === 'city') { H.city = v; H.q = ''; $('hq').value = v; }
  else { H.city = city; H.q = v; $('hq').value = hqLabel(); }
  hsClose(); hsRender();
}
// texto digitado sem escolher sugestão: vira cidade se for o nome de uma, senão busca livre
function hqFree() { const v = $('hq').value.trim(), c = cityKey(v); H.city = c || ''; H.q = c ? '' : v; }
// no celular, sobe o campo para a lista de sugestões não ficar atrás do teclado e da barra de baixo
$('hq').addEventListener('focus', () => { if (innerWidth <= 760) { const y = $('hq').getBoundingClientRect().top + scrollY - 84; if (Math.abs(scrollY - y) > 8) scrollTo({top:y, behavior:'smooth'}); } hqOpen(); });
$('hq').addEventListener('input', () => { H.city = ''; H.q = $('hq').value.trim(); hqOpen(); hsRender(); });
$('hq').addEventListener('keydown', ev => {
  const items = [...$('hqList').querySelectorAll('[role=option]')];
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
    ev.preventDefault();
    if ($('hqList').hidden) hqOpen();
    hqActive = Math.max(0, Math.min(items.length - 1, hqActive + (ev.key === 'ArrowDown' ? 1 : -1)));
    items.forEach((li, i) => li.classList.toggle('act', i === hqActive));
    if (items[hqActive]) { $('hq').setAttribute('aria-activedescendant', items[hqActive].id); items[hqActive].scrollIntoView({block:'nearest'}); }
  } else if (ev.key === 'Enter' && !$('hqList').hidden && items[hqActive]) {
    ev.preventDefault(); hqPick(items[hqActive]);
  } else if (ev.key === 'Escape') { hsClose(); }
});
$('hq').addEventListener('blur', () => setTimeout(() => { if (!$('hqList').hidden && document.activeElement !== $('hq')) hsClose(); hsRender(); }, 160));
$('hqList').addEventListener('mousedown', ev => ev.preventDefault());
$('hqList').addEventListener('click', ev => { const li = ev.target.closest('[role=option]'); if (li) hqPick(li); });
$('hqClear').addEventListener('click', () => { $('hq').value = ''; hqPick(null); $('hq').focus(); });
$('hpBtn').addEventListener('click', () => {
  if (!$('hpList').hidden) { hsClose(); return; }
  $('hpList').innerHTML = PRICES.map(p => `<li role="option" tabindex="-1" data-max="${p}" aria-selected="${H.max === p}"><span>${p ? 'Até ' + brl(p) + ' por mês' : 'Qualquer valor'}</span></li>`).join('');
  hsClose('hpList');
  $('hpList').hidden = false; $('hpBtn').setAttribute('aria-expanded', 'true');
  ($('hpList').querySelector('[aria-selected=true]') || $('hpList').firstChild).focus();
});
$('hpList').addEventListener('click', ev => { const li = ev.target.closest('[data-max]'); if (li) { H.max = +li.dataset.max; hsClose(); hsRender(); $('hpBtn').focus(); } });
$('hpList').addEventListener('keydown', ev => {
  const li = ev.target.closest('[data-max]'); if (!li) return;
  if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') { ev.preventDefault(); (ev.key === 'ArrowDown' ? li.nextElementSibling : li.previousElementSibling)?.focus(); }
  if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); li.click(); }
  if (ev.key === 'Escape' || ev.key === 'Tab') { hsClose(); $('hpBtn').focus(); }
});
$('hsTypes').addEventListener('click', ev => { const b = ev.target.closest('[data-ht]'); if (b) { const k = b.dataset.ht; H.types.has(k) ? H.types.delete(k) : H.types.add(k); hsRender(); } });
document.addEventListener('mousedown', ev => { if (!ev.target.closest('.hs-dd')) hsClose(); });
const hsApply = map => {
  const v = $('hq').value.trim();
  if (!v) { H.city = ''; H.q = ''; } else if (v !== hqLabel()) hqFree();
  F.types = new Set(H.types); F.max = H.max; F.recs.clear(); F.q = H.q; pendingCity = H.city; pendingMap = map;
  if (v && !H.city && !H.q) pendingCity = v;
};
$('heroSearch').addEventListener('submit', ev => { ev.preventDefault(); hsClose(); hsApply(false); go('explorar'); });
document.querySelectorAll('[data-hsmap]').forEach(a => a.addEventListener('click', ev => { ev.preventDefault(); ev.stopPropagation(); hsClose(); hsApply(true); go('explorar'); }));
[['tabAd', 'heroSearch'], ['tabOwn', 'hsOwner']].forEach(([t, p], i, all) => $(t).addEventListener('click', () => {
  all.forEach(([t2, p2]) => { const on = t2 === t; $(t2).setAttribute('aria-selected', on); $(p2).hidden = !on; });
  $('hsMapCard').hidden = t === 'tabOwn';
}));
$('dlCidades').innerHTML = Object.keys(CIDADES).map(c => `<option value="${esc(c)}">`).join('');
$('footLogo').innerHTML = LOGO;

/* ---------- login e cadastro ---------- */
let pendingRole = null, afterLogin = null;
// painel comercial ao lado do formulário (muda conforme o perfil escolhido no cadastro)
const SIDE = {
  dono: {k:'Para donos de espaço', h:'Ganhe <em>10 créditos grátis</em> no primeiro mês', p:'Sua mídia fica 30 dias no mapa do Oeste sem você pagar nada.',
    li:[['map', 'Seu espaço no mapa, com preço e fotos'], ['chat', 'Interessados chegam direto no seu WhatsApp'], ['coin', 'Sem comissão sobre o que você fechar'], ['cal', 'Depois, 10 créditos por mídia a cada 30 dias']],
    vis:`<div class="as-hc"><p class="hc-k">${ic('cal')}Seu primeiro mês</p><div class="hc-row"><i class="hc-ic">${ic('coin')}</i><span>Créditos de boas-vindas<small>Grátis no primeiro mês</small></span><b>+10</b></div><div class="hc-row"><i class="hc-ic">${ic('outdoor')}</i><span>1 mídia ativa<small>30 dias no mapa</small></span><b>−10</b></div><div class="hc-tot"><span>Você paga</span><em>Grátis</em><b>R$ 0</b></div></div>`},
  anunciante: {k:'Para quem quer anunciar', h:'Ache o espaço certo no <em>Oeste</em> em minutos', p:'Outdoor, telão, TV indoor e fachada, com o preço à vista.',
    li:[['pin', 'Espaços de mídia em 18 cidades da região'], ['map', 'O preço de cada espaço direto no mapa'], ['chat', 'Fale com o dono no WhatsApp, sem intermediário']]},
  login: {k:'Aluga Mídia', h:'Seu próximo cliente passa por um outdoor <em>todo dia</em>.', p:'O marketplace de mídia exterior do Oeste de Santa Catarina.',
    li:[['pin', 'Espaços de mídia em 18 cidades da região'], ['chat', 'Contato direto pelo WhatsApp'], ['coin', 'Sem comissão e sem intermediário']]}
};
const asCard = () => `<div class="as-card"><span class="as-ph">${ic('led')}</span><span class="as-b"><b>Telão LED no trevo da BR-282</b><span class="cty">${ic('pin')}Chapecó · 6 × 4 m</span><span class="as-pr"><b>R$ 2.400</b> por mês</span></span><span class="as-wa">${ic('chat')}Chamar</span></div>`;
function side(el, kind) {
  const d = SIDE[kind];
  el.innerHTML = `<div class="as-in"><p class="as-k">${d.k}</p><h2>${d.h}</h2><p class="as-p">${d.p}</p><ul class="as-li">${d.li.map(([i, t]) => `<li><i>${ic(i)}</i>${t}</li>`).join('')}</ul></div><div class="as-vis">${d.vis || asCard()}</div>`;
}
// quando a pessoa chega aqui vindo de um anúncio, explica por que precisa da conta
function authCtx(id) {
  const e = afterLogin && byId(afterLogin);
  $(id).hidden = !e;
  if (e) $(id).innerHTML = `${ic(pendingFav ? 'heart' : 'chat')}<span>${pendingFav ? 'Para salvar' : 'Para ver o WhatsApp do dono de'} <b>${esc(e.titulo)}</b>${pendingFav ? ' nos favoritos' : ''}, ${id === 'liCtx' ? 'entre na sua conta' : 'crie sua conta grátis. Leva menos de um minuto'}.</span>`;
}
function loginV() { side(document.querySelector('[data-side=login]'), 'login'); authCtx('liCtx'); $('leBox').querySelector('.fe')?.remove(); $('leBox').classList.remove('bad'); }
function signupV() { if (pendingRole) $(pendingRole === 'dono' ? 'sr1' : 'sr2').checked = true; syncRole(); authCtx('suCtx'); }
function syncRole() {
  const dono = $('sr1').checked;
  side(document.querySelector('[data-side=signup]'), dono ? 'dono' : 'anunciante');
  $('suBtn').textContent = dono ? 'Criar conta e ganhar 10 créditos' : 'Criar conta grátis';
}
document.querySelectorAll('[name=srole]').forEach(r => r.addEventListener('change', syncRole));
let pendingFav = null;
// depois de entrar ou criar a conta: volta para onde a pessoa estava
function enter(d, fresh) {
  setSit(d);
  pendingRole = null;
  const u = S.user, nome = u.name.split(' ')[0];
  toast(pendingFav ? (fresh ? 'Conta criada e espaço salvo nos favoritos.' : 'Espaço salvo nos favoritos.') : u.role === 'dono' ? `Olá, ${nome}! Este é o seu painel.` : `Olá, ${nome}! Agora você vê o WhatsApp dos donos.`);
  pendingFav = null;
  if (afterLogin) { const id = afterLogin; afterLogin = null; go('espaco-' + id); return; }
  go(u.role === 'dono' ? 'painel' : 'explorar');
}
function authErr(input, msg) {
  const box = $(input).closest('.fl');
  box.classList.add('bad');
  box.insertAdjacentHTML('beforeend', `<small class="fe">${ic('close')}${msg}</small>`);
  $(input).focus();
}
const clearAuthErr = form => form.querySelectorAll('.fl.bad').forEach(b => { b.classList.remove('bad'); b.querySelector('.fe')?.remove(); });
document.querySelectorAll('#loginForm, #signupForm').forEach(f => f.addEventListener('input', ev => { const b = ev.target.closest('.fl.bad'); if (b) { b.classList.remove('bad'); b.querySelector('.fe')?.remove(); } }));
// o login não pergunta o perfil: ele vem da conta
$('loginForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const f = ev.target;
  clearAuthErr(f);
  busy(f.querySelector('.btn.big'), async () => {
    try {
      const d = await api('POST', '/sessao', {email:$('le').value, senha:$('lp').value, favorito:pendingFav || undefined});
      $('lp').value = '';
      enter(d);
    } catch (e) {
      if (e.campo === 'email') authErr('le', `Não achamos uma conta com esse e-mail. <a href="#criar-conta">Criar conta grátis</a>`);
      else if (e.campo === 'senha') authErr('lp', 'Senha incorreta. Confira ou use "Esqueci minha senha".');
      else throw e;
    }
  });
});
$('signupForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const f = ev.target;
  clearAuthErr(f);
  busy($('suBtn'), async () => {
    try {
      const d = await api('POST', '/contas', {nome:$('sn').value, email:$('se').value, senha:$('sp').value, wa:$('sw').value, cidade:cityKey($('sc').value) || $('sc').value, perfil:$('sr1').checked ? 'dono' : 'anunciante', favorito:pendingFav || undefined});
      $('sp').value = '';
      enter(d, true);
    } catch (e) {
      const campo = {nome:'sn', email:'se', wa:'sw', senha:'sp'}[e.campo];
      if (!campo) throw e;
      authErr(campo, esc(e.message) + (e.status === 409 ? ' <a href="#entrar">Entrar</a>' : ''));
    }
  });
});
// trocar de perfil mantém a mesma pessoa; a primeira vez como dono ganha os 10 créditos de boas-vindas
async function switchRole() {
  const dono = S.user.role !== 'dono';
  try { setSit(await api('PATCH', '/eu', {perfil:dono ? 'dono' : 'anunciante'})); }
  catch (e) { toast(e.message); return; }
  if (dono) { toast('Agora você está no painel de dono.'); go('painel'); }
  else { toast('Agora você está vendo como anunciante.'); go('explorar'); }
}
// esqueci a senha: manda um link por e-mail; o link abre #nova-senha?t=...
$('forgot').addEventListener('click', ev => {
  ev.preventDefault();
  openModal(`<div class="m-head" id="mTitle">Esqueci minha senha</div><form class="m-pad" id="fgForm"><p>Informe o e-mail da sua conta. Vamos enviar um link para você criar uma nova senha.</p><label class="fl" style="margin-top:16px"><span>E-mail</span><input id="fgE" type="email" required autocomplete="email" value="${esc($('le').value)}"></label><button class="btn big" style="margin-top:18px">Enviar link</button></form>`);
  $('fgForm').addEventListener('submit', e2 => {
    e2.preventDefault();
    busy(e2.target.querySelector('.btn'), async () => {
      const d = await api('POST', '/senha/esqueci', {email:$('fgE').value});
      $('mBody').querySelector('.m-pad').innerHTML = `<p><b>Pronto.</b> Se existir uma conta com esse e-mail, o link chega em alguns minutos. Confira também a caixa de spam.</p>${d.enviado ? '' : '<p class="muted small" style="margin-top:10px">O envio de e-mails ainda está sendo configurado. Se o link não chegar, fale com a gente pelo WhatsApp.</p>'}<button class="btn big" type="button" data-close style="margin-top:18px">Fechar</button>`;
    });
  });
});
function newPassword(token) {
  openModal(`<div class="m-head" id="mTitle">Crie uma nova senha</div><form class="m-pad" id="npForm"><label class="fl"><span>Nova senha</span><input id="npS" type="password" required minlength="6" placeholder="Mínimo de 6 caracteres" autocomplete="new-password"></label><button class="btn big" style="margin-top:18px">Salvar e entrar</button></form>`);
  $('npForm').addEventListener('submit', ev => {
    ev.preventDefault();
    busy(ev.target.querySelector('.btn'), async () => {
      const d = await api('POST', '/senha/nova', {token, senha:$('npS').value});
      closeModal(); enter(d);
    });
  });
}

/* ---------- explorar: lista por padrão, mapa quando o usuário liga ---------- */
const F = {types:new Set(), max:0, recs:new Set(), sort:'rel', bounds:true, city:'', q:'', map:false};
let exMap, exPins, pendingCity = null, pendingMap = null;
const match = (e, f, noCity) => (!f.types.size || f.types.has(e.tipo)) && (!f.max || e.preco <= f.max) && [...f.recs].every(r => e.rec.includes(r)) && (noCity || !f.city || e.cidade === f.city) && (!f.q || qMatch(e, f.q));
const inArea = () => F.map && F.bounds && exMap && exMap.getSize().x > 0;
function filtered(noCity) {
  const l = allPublic().filter(e => match(e, F, noCity));
  if (F.sort === 'pa') l.sort((a, b) => a.preco - b.preco);
  if (F.sort === 'pd') l.sort((a, b) => b.preco - a.preco);
  return l;
}
const typesN = set => [...set].map(tipoN).join(', ');
const dist = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2;
// texto digitado num campo de busca do Explorar: cidade se for uma, senão busca livre
function searchText(v) {
  v = String(v || '').trim();
  const c = cityKey(v);
  F.q = c ? '' : v; pendingCity = c || '';
  if (view === 'explorar') explore(); else go('explorar');
}
// filtros ativos, sempre visíveis e removíveis
function activeChips() {
  const c = [];
  if (F.city && !inArea()) c.push(['city', ic('pin') + esc(F.city)]);
  if (F.q) c.push(['q', ic('search') + '“' + esc(F.q) + '”']);
  F.types.forEach(k => c.push(['t:' + k, ic(k) + esc(tipoN(k))]));
  if (F.max) c.push(['max', 'Até ' + brl(F.max)]);
  F.recs.forEach(k => c.push(['r:' + k, esc((RECURSOS.find(r => r.k === k) || {}).n || k)]));
  return c.length ? c.map(([k, t]) => `<button type="button" class="fchip" data-rmf="${k}" aria-label="Remover filtro">${t}${ic('close', 'x')}</button>`).join('') + (c.length > 1 ? '<button type="button" class="link small" data-reset>Limpar tudo</button>' : '') : '';
}
// sem resultado: mostra o que existe na cidade em outros tipos e o que existe nas cidades vizinhas
function noResults(area) {
  const pub = allPublic();
  // site recém-aberto, ainda sem nenhum espaço publicado
  if (!pub.length) return `<div class="empty">${ic('outdoor', 'big')}<h3>Os primeiros espaços estão chegando</h3><p>O Aluga Mídia acabou de abrir no Oeste de Santa Catarina. Tem um outdoor, telão ou fachada? Cadastre e ganhe 10 créditos para deixar o primeiro mês no ar sem pagar nada.</p><a class="btn" href="#criar-conta" data-role="dono">Cadastrar meu espaço grátis</a></div>`;
  let html = `<div class="empty">${ic('search', 'big')}`;
  if (F.q && !pub.some(e => qMatch(e, F.q)) && !F.city) {
    html += `<h3>Nada encontrado para “${esc(F.q)}”</h3><p>O Aluga Mídia tem espaços em ${Object.keys(CIDADES).length} cidades do Oeste de Santa Catarina. Confira o nome ou veja todos.</p><button class="btn" type="button" data-reset>Ver todos os espaços</button></div>`;
    return html;
  }
  const what = F.types.size ? typesN(F.types) : 'espaços';
  html += `<h3>${area ? 'Nenhum espaço nesta área do mapa' : `Nenhum resultado para ${esc(what)}${F.city ? ' em ' + esc(F.city) : ''}${F.max ? ' até ' + brl(F.max) : ''}`}</h3><p>${area ? 'Afaste o zoom ou arraste o mapa para outra região.' : 'Veja abaixo opções parecidas ou tire um filtro.'}</p></div>`;
  if (area) return html;
  const sec = (t, l, more) => l.length ? `<section class="alt"><div class="alt-h"><h3>${t}</h3>${more || ''}</div><div class="grid">${l.slice(0, 4).map(card).join('')}</div></section>` : '';
  if (F.city) {
    const sameCity = pub.filter(e => e.cidade === F.city && (!F.max || e.preco <= F.max) && !(F.types.size && F.types.has(e.tipo)));
    const others = pub.filter(e => e.cidade === F.city);
    html += sec(`Outros espaços em ${esc(F.city)}`, sameCity.length ? sameCity : others, '');
    const near = pub.filter(e => e.cidade !== F.city && match(e, F, true)).sort((a, b) => dist([a.lat, a.lng], CIDADES[F.city]) - dist([b.lat, b.lng], CIDADES[F.city]));
    html += sec(`${F.types.size ? esc(typesN(F.types)) : 'Espaços'} em cidades perto de ${esc(F.city)}`, near, `<button type="button" class="link small" data-rmf="city">Ver em todo o Oeste</button>`);
  } else {
    const loose = pub.filter(e => (!F.types.size || F.types.has(e.tipo)));
    html += sec('Sem o limite de preço', F.max ? loose : [], '');
  }
  return html;
}
function renderList() {
  const area = inArea();
  let l = filtered(area);
  if (area) { const b = exMap.getBounds(); l = l.filter(e => b.contains([e.lat, e.lng])); }
  const where = F.q ? `para “${F.q}”${F.city ? ' em ' + F.city : ''}` : F.city ? 'em ' + F.city : 'no Oeste de SC';
  $('exCount').innerHTML = area ? `${plural(l.length, 'espaço', 'espaços')} nesta área<small>Mova o mapa para ver outras regiões</small>`
    : `${plural(l.length, 'espaço', 'espaços')} ${esc(where)}<small>${F.types.size ? esc(typesN(F.types)) + ' · ' : ''}contato direto com o dono</small>`;
  $('exChips').innerHTML = activeChips();
  $('exGrid').classList.toggle('none', !l.length);
  $('exGrid').innerHTML = l.length ? l.map(card).join('') : noResults(area);
  syncURL();
}
function refresh() {
  $('exCats').innerHTML = catBtns(F.types);
  const n = (F.max ? 1 : 0) + F.recs.size;
  $('filtN').hidden = !n; $('filtN').textContent = n;
  $('fSort').value = F.sort; $('fBounds').checked = F.bounds;
  if ($('exq') && document.activeElement !== $('exq')) $('exq').value = F.q || F.city;
  exPins && exPins.draw();
  renderList();
}
// filtros no endereço, para compartilhar e para não perder ao recarregar
function syncURL() {
  if (view !== 'explorar') return;
  const p = new URLSearchParams();
  if (F.city) p.set('cidade', F.city);
  if (F.q) p.set('q', F.q);
  if (F.types.size) p.set('tipo', [...F.types].join(','));
  if (F.max) p.set('ate', F.max);
  if (F.recs.size) p.set('com', [...F.recs].join(','));
  if (F.map) p.set('mapa', '1');
  const h = '#explorar' + (p.toString() ? '?' + p : '');
  if (location.hash !== h) history.replaceState(null, '', h);
}
function readURL(qs) {
  const p = new URLSearchParams(qs);
  F.types = new Set((p.get('tipo') || '').split(',').filter(k => TIPOS.some(t => t.k === k)));
  F.max = +p.get('ate') || 0;
  F.recs = new Set((p.get('com') || '').split(',').filter(k => RECURSOS.some(r => r.k === k)));
  F.q = p.get('q') || '';
  pendingCity = p.get('cidade') || '';
  pendingMap = p.get('mapa') === '1';
}
function fitResults(animate) {
  if (!exMap) return;
  const l = filtered();
  if (F.city && !F.q && CIDADES[F.city]) exMap.setView(CIDADES[F.city], 12.5, {animate});
  else if (l.length) exMap.fitBounds(L.latLngBounds(l.map(e => [e.lat, e.lng])).pad(.15), {maxZoom:13, animate});
  else exMap.fitBounds(OESTE, {animate});
}
function setMap(on) {
  F.map = on;
  $('exBody').classList.toggle('map-on', on);
  document.body.classList.toggle('map-mode', on);
  $('mList').classList.toggle('on', !on); $('mList').setAttribute('aria-pressed', !on);
  $('mMap').classList.toggle('on', on); $('mMap').setAttribute('aria-pressed', on);
  $('fabT').textContent = on ? 'Ver lista' : 'Buscar no mapa';
  $('fab').querySelector('.ic').innerHTML = svgI(on ? 'grid' : 'map');
  $('mapCard').innerHTML = '';
  if (on) {
    if (!exMap) {
      exMap = baseMap($('map'));
      exPins = pinsLayer(exMap, () => filtered(inArea()), pick);
      exMap.on('moveend', () => F.map && F.bounds && renderList());
      exMap.on('click', () => { $('mapCard').innerHTML = ''; highlight(null); });
    }
    setTimeout(() => { exMap.invalidateSize(); fitResults(false); refresh(); }, 0);
  } else { highlight(null); refresh(); }
  if (on && innerWidth <= 1000) scrollTo(0, 0);
}
function pick(e) {
  highlight(e.id);
  const p = photosOf(e)[0];
  $('mapCard').innerHTML = `<div class="mapcard" data-open="${esc(e.id)}" role="link" tabindex="0">${p ? `<img src="${esc(p.f)}" alt="">` : emptyPh(e)}<div class="mc-b"><b>${esc(e.titulo)}</b><span class="muted">${esc(e.cidade)} · ${esc(tipoN(e.tipo))}</span><span class="muted">${esc(e.dim)}</span><span class="pr"><b>${brl(e.preco)}</b> por mês</span></div><button class="mc-x" type="button" data-mcx aria-label="Fechar">${ic('close')}</button></div>`;
}
function explore() {
  if (pendingCity != null) {
    const c = cityKey(pendingCity);
    F.city = c || ''; keepCity(F.city);
    if (pendingCity && !c && !F.q) F.q = pendingCity;
    if ($('msq')) $('msq').value = F.q || F.city;
    pendingCity = null;
    if (F.map) setTimeout(() => fitResults(true), 0);
  }
  if (pendingMap != null) { const m = pendingMap; pendingMap = null; if (m !== F.map) { setMap(m); return; } }
  if (F.map) setMap(true); else refresh();
}
function highlight(id) {
  hlId = id;
  document.querySelectorAll('.pin.hl').forEach(x => x.classList.remove('hl'));
  if (id) document.querySelector(`.pin[data-pin="${CSS.escape(id)}"]`)?.classList.add('hl');
}
const resetF = () => { F.types.clear(); F.max = 0; F.recs.clear(); F.city = ''; F.q = ''; if ($('msq')) $('msq').value = ''; if (F.map && exMap) exMap.flyToBounds(OESTE, {duration:.6}); refresh(); };
function rmFilter(k) {
  if (k === 'city') { F.city = ''; if (F.map && exMap) exMap.flyToBounds(OESTE, {duration:.6}); }
  else if (k === 'q') F.q = '';
  else if (k === 'max') F.max = 0;
  else if (k.startsWith('t:')) F.types.delete(k.slice(2));
  else if (k.startsWith('r:')) F.recs.delete(k.slice(2));
  if ($('msq')) $('msq').value = F.q || F.city;
  refresh();
}
$('fSort').addEventListener('change', e => { F.sort = e.target.value; renderList(); });
$('fBounds').addEventListener('change', e => { F.bounds = e.target.checked; refresh(); });
$('mList').addEventListener('click', () => F.map && setMap(false));
$('mMap').addEventListener('click', () => !F.map && setMap(true));
$('mapX').addEventListener('click', () => setMap(false));
$('fab').addEventListener('click', () => setMap(!F.map));
$('exMs').addEventListener('submit', ev => { ev.preventDefault(); $('exq').blur(); searchText($('exq').value); });
$('exGrid').addEventListener('mouseover', ev => { if (!F.map) return; const c = ev.target.closest('.lc'); if (c && c.dataset.id !== hlId) highlight(c.dataset.id); });
$('exGrid').addEventListener('mouseleave', () => F.map && !$('mapCard').firstChild && highlight(null));

/* filtros (janela) */
let D;
function filters() {
  D = {types:new Set(F.types), max:F.max, recs:new Set(F.recs), city:F.city, q:F.q};
  const draw = () => {
    const n = allPublic().filter(e => match(e, D)).length;
    $('mBody').innerHTML = `<div class="m-head" id="mTitle">Filtros</div><div class="m-pad">
      <section><h3>Tipo de mídia <small>escolha um ou mais</small></h3><div class="chipset">${[{k:'', n:'Todos'}].concat(TIPOS).map(t => `<button type="button" class="chip${t.k ? (D.types.has(t.k) ? ' on' : '') : (!D.types.size ? ' on' : '')}" data-dt="${t.k}">${esc(t.n)}</button>`).join('')}</div></section>
      <section><h3>Preço por mês</h3><div class="chipset">${[0, 500, 1000, 1500, 2500].map(p => `<button type="button" class="chip${D.max === p ? ' on' : ''}" data-dp="${p}">${p ? 'Até ' + brl(p) : 'Qualquer preço'}</button>`).join('')}</div></section>
      <section><h3>O que o espaço oferece</h3><div class="checks">${RECURSOS.map(r => `<label><input type="checkbox" data-dr="${r.k}"${D.recs.has(r.k) ? ' checked' : ''}>${esc(r.n)}</label>`).join('')}</div></section>
    </div><div class="m-foot"><button class="link" type="button" data-dclear>Limpar tudo</button><button class="btn" type="button" data-dapply>${n ? 'Mostrar ' + plural(n, 'espaço', 'espaços') : 'Nenhum espaço com esses filtros'}</button></div>`;
  };
  openModal('', 'wide');
  draw();
  $('mBody').onclick = ev => {
    const t = ev.target;
    if (t.dataset.dt !== undefined) { const k = t.dataset.dt; if (!k) D.types.clear(); else D.types.has(k) ? D.types.delete(k) : D.types.add(k); draw(); }
    else if (t.dataset.dp !== undefined) { D.max = +t.dataset.dp; draw(); }
    else if (t.dataset.dr) { t.checked ? D.recs.add(t.dataset.dr) : D.recs.delete(t.dataset.dr); const bx = document.querySelector('.m-box'), y = bx.scrollTop; draw(); bx.scrollTop = y; }
    else if (t.closest('[data-dclear]')) { D = {types:new Set(), max:0, recs:new Set(), city:F.city, q:F.q}; draw(); }
    else if (t.closest('[data-dapply]')) { F.types = D.types; F.max = D.max; F.recs = D.recs; closeModal(); refresh(); }
  };
}
$('filtBtn').addEventListener('click', filters);

/* ---------- página do espaço ---------- */
let detMap;
function bookCard(e) {
  const u = S.user;
  const own = u?.role === 'dono' && mineIds().has(e.id);
  const mins = [1, 2, 3, 6, 12].filter(n => n >= (parseInt(e.min) || 1));
  const months = [...Array(6)].map((_, i) => new Date(today.getFullYear(), today.getMonth() + (today.getDate() > 20 ? 1 : 0) + i, 1));
  const num = String(e.wa || '').replace(/\D/g, '');
  const pretty = num.length >= 10 ? `(${num.slice(0, 2)}) ${num.slice(2, -4)}-${num.slice(-4)}` : num;
  let act;
  if (own) act = `<div class="lockbox">Este anúncio é seu. É assim que os anunciantes o veem.</div><button class="btn big" type="button" data-edit="${esc(e.id)}">Editar anúncio</button>`;
  else if (u) act = `<a class="btn wa big" id="waLink" href="#" target="_blank" rel="noopener" data-wa>${ic('chat')}Chamar no WhatsApp</a><p class="wa-num">WhatsApp do dono: <span id="waNum">${pretty ? esc(pretty) : 'carregando…'}</span></p>`;
  else act = `<div class="lockbox">Crie sua conta grátis para ver o WhatsApp do dono.</div><button class="btn big" type="button" data-lockreg="${esc(e.id)}">Criar conta e ver contato</button><p class="center small">Já tem conta? <button class="link small" type="button" data-locklog="${esc(e.id)}">Entrar</button></p>`;
  return `<div class="pr">${brl(e.preco)} <small>por mês</small></div>
    <div class="bk-box"><label><b>Início</b><select id="bkStart">${months.map(m => `<option>${esc(m.toLocaleDateString('pt-BR', {month:'long', year:'numeric'}))}</option>`).join('')}</select></label>
    <label><b>Período</b><select id="bkN">${mins.map(n => `<option value="${n}">${n} ${n === 1 ? 'mês' : 'meses'}</option>`).join('')}</select></label></div>
    ${act}
    <p class="note">Você combina tudo direto com o dono. Sem taxa do Aluga Mídia.</p>
    <div class="bk-sum"><div><span class="muted" id="bkCalc"></span><span id="bkSub"></span></div><div class="tot"><span>Total estimado</span><span id="bkTot"></span></div></div>`;
}
function bookCalc(e) {
  const n = +($('bkN')?.value || 1);
  $('bkCalc').textContent = `${brl(e.preco)} × ${n} ${n === 1 ? 'mês' : 'meses'}`;
  $('bkSub').textContent = brl(e.preco * n);
  $('bkTot').textContent = brl(e.preco * n);
  const w = $('waLink');
  if (w) {
    const msg = `Olá! Vi o espaço "${e.titulo}" no Aluga Mídia. Tenho interesse por ${n} ${n === 1 ? 'mês' : 'meses'} a partir de ${$('bkStart').value}. Está disponível?`;
    w.href = `https://wa.me/55${String(e.wa || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  }
}
// o WhatsApp do dono só vem da API para quem está logado
let detWa = null, detMiss = null;
const prettyWa = n => { n = String(n || '').replace(/\D/g, ''); return n.length >= 10 ? `(${n.slice(0, 2)}) ${n.slice(2, -4)}-${n.slice(-4)}` : n; };
function detail() {
  const e = byId(detId);
  detWa = null;
  // espaço que ainda não está na lista carregada (ex.: link recebido): busca na API
  if (!e && detMiss !== detId && /^\d+$/.test(detId || '')) {
    const id = detId;
    $('det').innerHTML = `<div class="empty"><h3>Carregando…</h3></div>`;
    api('GET', '/espacos/' + id).then(d => { if (!byId(id)) ESPACOS.push(d.espaco); }).catch(() => { detMiss = id; }).finally(() => { if (detId === id) detail(); });
    return;
  }
  if (!e) { $('det').innerHTML = `<div class="empty">${ic('search', 'big')}<h3>Este espaço não está mais disponível</h3><p>Ele pode ter sido pausado pelo dono.</p><a class="btn" href="#explorar">Ver outros espaços</a></div>`; return; }
  const fav = S.favs.includes(e.id);
  const ph = photosOf(e);
  const tiles = ph.length ? ph.map(p => `<img src="${esc(p.f)}" alt="">`) : [emptyPh(e)];
  const has = RECURSOS.filter(r => e.rec.includes(r.k)), not = RECURSOS.filter(r => !e.rec.includes(r.k));
  const near = allPublic().filter(x => x.id !== e.id).map(x => [x, (x.lat - e.lat) ** 2 + (x.lng - e.lng) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 4).map(x => x[0]);
  const u = S.user, own = u?.role === 'dono' && mineIds().has(e.id);
  const mbtn = own ? `<button class="btn" type="button" data-edit="${esc(e.id)}">Editar</button>` : u ? `<a class="btn wa" href="#" data-wa id="waLink2" target="_blank" rel="noopener">${ic('chat')}WhatsApp</a>` : `<button class="btn" type="button" data-lockreg="${esc(e.id)}">Ver contato</button>`;
  $('det').innerHTML = `
    <nav class="d-crumb"><a href="#explorar">Explorar</a>${ic('right')}<a href="#explorar" data-city="${esc(e.cidade)}">${esc(e.cidade)}</a>${ic('right')}<span>${esc(tipoN(e.tipo))}</span></nav>
    <div class="d-top"><div><h1>${esc(e.titulo)}</h1><p class="loc">${esc(e.end)} · ${esc(e.cidade)}, SC</p></div><div class="d-acts"><button type="button" data-share aria-label="Compartilhar">${ic('share')}Compartilhar</button><button type="button" data-fav="${esc(e.id)}" class="${fav ? 'on' : ''}" aria-label="Salvar">${ic('heart')}Salvar</button></div></div>
    ${!ph.length ? `<div class="nophoto">${emptyPh(e, 1)}<p>${ic('camera')}<span><b>Fotos em breve</b>O dono ainda não enviou fotos deste espaço. Peça pelo WhatsApp.</span></p></div>` : ''}<div class="mosaic n${Math.min(3, tiles.length)}"${ph.length ? '' : ' hidden'}>${tiles.slice(0, 3).map((s, i) => `<div data-gal="${i}">${s}</div>`).join('')}${ph.length ? `<button class="btn line all" type="button" data-gal="0">${ic('grid')}Ver ${plural(ph.length, 'foto', 'fotos')}</button>` : ''}</div>
    <div class="d-body">
      <div class="d-main">
        <section><h2>${esc(tipoN(e.tipo))} em ${esc(e.cidade)}</h2><div class="d-facts">${e.dim ? `<span>${esc(e.dim)}</span>` : ''}<span>Mínimo de ${esc(e.min)}</span>${e.rec.includes('ilum') ? '<span>Iluminado</span>' : ''}${e.rec.includes('digital') ? '<span>Digital</span>' : ''}</div></section>
        <section class="d-host"><span class="av">${esc((e.dono || '?')[0])}</span><div><b>Anunciado por ${esc(e.dono)}</b><br><span class="muted small">Dono do espaço · responde pelo WhatsApp</span></div></section>
        ${has.length ? `<section class="hl3">${has.slice(0, 3).map(r => `<div>${ic(r.k)}<b>${esc(r.n)}</b><span>${esc(HL[r.k] || '')}</span></div>`).join('')}</section>` : ''}
        <section><p>${esc(e.desc)}</p></section>
        <section><h3>O que este espaço oferece</h3><div class="amen">${has.map(r => `<div>${ic(r.k)}${esc(r.n)}</div>`).join('')}${not.slice(0, Math.max(0, 8 - has.length)).map(r => `<div class="no">${ic(r.k)}${esc(r.n)}</div>`).join('')}</div></section>
        <section><h3>Onde fica</h3><div id="detMap"></div><p style="margin-top:14px"><b>${esc(e.end)}</b><br><span class="muted">${esc(e.cidade)}, Santa Catarina</span></p></section>
      </div>
      <aside class="book">${bookCard(e)}</aside>
    </div>
    ${near.length ? `<div class="more">${row('Outros espaços perto deste', near, `data-city="${esc(e.cidade)}"`)}</div>` : ''}
    <div class="mbar"><div><b>${brl(e.preco)}</b> <span class="muted">por mês</span><br><span class="small muted">${esc(e.cidade)} · ${esc(tipoN(e.tipo))}</span></div>${mbtn}</div>`;
  ['bkN', 'bkStart'].forEach(i => $(i)?.addEventListener('change', () => { bookCalc(e); if ($('waLink2')) $('waLink2').href = $('waLink').href; }));
  bookCalc(e);
  if ($('waLink2')) $('waLink2').href = $('waLink').href;
  if (detMap) detMap.remove();
  // sem as ruas, aproxima menos para mostrar as cidades em volta
  detMap = baseMap($('detMap'), {scrollWheelZoom:false}, m => m.setView([e.lat, e.lng], 10));
  detMap.setView([e.lat, e.lng], detMap.vector ? 10 : 14);
  L.marker([e.lat, e.lng], {icon:L.divIcon({className:'pinw', html:`<div class="pin hl">${brl(e.preco)}</div>`, iconSize:[0,0]}), keyboard:false}).addTo(detMap);
  if (!own) {
    fetch(`/api/espacos/${e.id}/visto`, {method:'POST', keepalive:true, credentials:'same-origin'}).catch(() => {});
    if (u) api('GET', `/espacos/${e.id}/contato`).then(d => {
      if (detId !== e.id) return;
      detWa = e.wa = d.wa;
      if ($('waNum')) $('waNum').textContent = prettyWa(d.wa);
      bookCalc(e);
      if ($('waLink2')) $('waLink2').href = $('waLink').href;
    }).catch(err => { if ($('waNum')) $('waNum').textContent = err.message; });
  } else detWa = e.wa;
}
function gallery(i) {
  const e = byId(detId), ph = photosOf(e);
  if (!ph.length) return;
  openModal(`<div class="gal">${ph.map((p, k) => `<figure id="gp${k}" style="margin:0"><img src="${esc(p.f)}" alt="">${p.by ? `<figcaption>Foto ilustrativa: ${esc(p.by)} · ${esc(p.lic)} · Wikimedia Commons</figcaption>` : ''}</figure>`).join('')}</div>`, 'wide');
  setTimeout(() => $('gp' + i)?.scrollIntoView({block:'start'}), 30);
}
/* ---------- janelas e avisos ---------- */
function openModal(html, cls) {
  $('mBody').innerHTML = html;
  $('mBody').onclick = null;
  document.querySelector('.m-box').className = 'm-box' + (cls ? ' ' + cls : '');
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('.m-box').scrollTop = 0;
  document.querySelector('.m-x').focus({preventScroll:true});
}
function closeModal() { $('modal').hidden = true; $('mBody').innerHTML = ''; document.body.style.overflow = ''; }
let tt;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3200); }
function ask(title, text, okLabel, onOk, danger) {
  openModal(`<div class="m-head" id="mTitle">${esc(title)}</div><div class="m-pad"><p>${text}</p></div><div class="m-foot"><button class="link" type="button" data-close>Cancelar</button><button class="btn${danger ? ' dark' : ''}" type="button" id="askOk">${esc(okLabel)}</button></div>`);
  $('askOk').onclick = () => { closeModal(); onOk(); };
}

/* ---------- favoritos ---------- */
function favs() {
  const l = S.favs.map(byId).filter(Boolean);
  $('favSub').textContent = l.length ? plural(l.length, 'espaço salvo', 'espaços salvos') + '. O contato é direto com cada dono, pelo WhatsApp.' : 'Os espaços que você salvar aparecem aqui.';
  $('favGrid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">${ic('heart', 'big')}<h3>Nenhum favorito ainda</h3><p>Toque no coração dos espaços que você quer comparar depois.</p><a class="btn" href="#explorar">Explorar espaços</a></div>`;
}

/* ---------- painel do dono ---------- */
let stF = '';
const actives = () => S.mine.filter(m => m.status === 'ativa').length;
// visualizações da página e cliques no WhatsApp dos últimos 30 dias (vêm da API)
const views = m => m.views || 0, clicks = m => m.clicks || 0;
// próximas renovações das mídias ativas, da mais próxima para a mais distante
function renewals() {
  return S.mine.filter(m => m.status === 'ativa' && m.ate).map(m => ({m, d:fromIso(m.ate)})).sort((a, b) => a.d - b.d);
}
function renewNote() {
  const r = renewals();
  if (!r.length) return null;
  const in30 = r.filter(x => x.d - today <= PERIOD * DAY), need = in30.length * 10;
  let left = S.credits, first = null;
  for (const x of r) { if (left >= 10) left -= 10; else { first = x; break; } }
  const nx = r[0];
  if (!first) return {cls:'', html:`Próxima renovação: <b>${esc(nx.m.titulo)}</b> em <b>${dstr(nx.d)}</b>, 10 créditos. Seu saldo cobre ${in30.length > 1 ? 'as renovações' : 'a renovação'} dos próximos 30 dias.`};
  const days = Math.ceil((first.d - today) / DAY);
  const soon = days <= 7;
  const msg = S.ledger.length <= 2 && S.mine.filter(m => m.status === 'ativa').length === 1 && S.ledger.some(l => l.t.startsWith('Créditos grátis'))
    ? `<b>${esc(first.m.titulo)}</b> fica no ar até <b>${dstr(first.d)}</b> com os créditos grátis. Para continuar depois disso, você vai precisar de 10 créditos.`
    : `Para renovar <b>${esc(first.m.titulo)}</b> em <b>${dstr(first.d)}</b> faltam ${10 - Math.max(0, left)} créditos.${soon ? ' Sem saldo, a mídia é pausada nesse dia.' : ' Dá tempo de comprar até lá.'}`;
  return {cls:soon ? ' warn' : ' info', html:msg, cta:true};
}
function panel() {
  const u = S.user, a = actives();
  $('dHello').textContent = `Olá, ${u.name.split(' ')[0]}`;
  $('kCred').textContent = S.credits;
  $('kCredSub').textContent = S.credits >= 10 ? `dá para ${plural(Math.floor(S.credits / 10), 'período', 'períodos')} de 30 dias` : 'compre a partir de 30 créditos';
  $('kAct').textContent = a;
  $('kActSub').textContent = a ? `10 créditos cada, a cada 30 dias` : 'nenhuma no ar agora';
  const act = S.mine.filter(m => m.status === 'ativa');
  $('kViews').textContent = act.reduce((s, m) => s + views(m), 0).toLocaleString('pt-BR');
  $('kWa').textContent = act.reduce((s, m) => s + clicks(m), 0);
  const rn = renewNote();
  $('renew').hidden = !rn;
  if (rn) { $('renew').className = 'renew' + rn.cls; $('renew').innerHTML = `${ic(rn.cls ? 'cal' : 'check')}<span>${rn.html}</span>${rn.cta ? '<a href="#creditos">Comprar créditos</a>' : ''}`; }
  const cnt = k => S.mine.filter(m => !k || m.status === k).length;
  $('stTabs').innerHTML = [['', 'Todos'], ['ativa', 'Ativas'], ['pausada', 'Pausadas'], ['rascunho', 'Rascunhos']].concat(cnt('expirada') ? [['expirada', 'Fora do ar']] : []).map(([k, n]) => `<button type="button" class="${stF === k ? 'on' : ''}" data-stf="${k}">${n} (${cnt(k)})</button>`).join('');
  const list = S.mine.filter(m => !stF || m.status === stF);
  $('myList').innerHTML = !S.mine.length
    ? `<div class="empty">${ic('outdoor', 'big')}<h3>Cadastre sua primeira mídia</h3><p>Você tem ${S.credits} créditos: dá para deixar uma mídia no ar por 30 dias sem pagar nada.</p><a class="btn" href="#nova-midia">Cadastrar mídia</a></div>`
    : !list.length ? `<p class="muted" style="padding:24px 0">Nenhuma mídia nesta lista.</p>`
    : `<div class="mine">${list.map(m => {
      const lab = {ativa:'Ativa', pausada:'Pausada', rascunho:'Rascunho', expirada:'Fora do ar'}[m.status];
      const main = m.status === 'ativa'
        ? `<button class="btn line sm" data-act="pause" data-id="${esc(m.id)}">Pausar</button>`
        : `<button class="btn sm" data-act="pub" data-id="${esc(m.id)}">${m.status === 'pausada' && isPaid(m) ? 'Reativar sem custo' : m.status === 'expirada' ? 'Voltar ao ar · 10 créditos' : 'Publicar · 10 créditos'}</button>`;
      return `<div class="mi"><div class="ph" data-act="see" data-id="${esc(m.id)}">${cover(m)}</div>
        <div><span class="st ${m.status}">${lab}</span><h3>${esc(m.titulo || 'Sem título')}</h3>
        <div class="meta"><span>${esc(tipoN(m.tipo))} · ${esc(m.cidade)}</span><span><b>${brl(m.preco)}</b> por mês</span>${m.status === 'ativa' ? `<span>Renova em <b>${ddmm(paidUntil(m) || today)}</b></span>` : m.status === 'pausada' && isPaid(m) ? `<span>Pago até <b>${ddmm(paidUntil(m))}</b></span>` : m.status === 'expirada' ? '<span>Saiu do ar por falta de créditos</span>' : ''}</div>${m.status === 'ativa' ? `<div class="mi-num"><span><b>${views(m).toLocaleString('pt-BR')}</b> visualizações</span><span><b>${clicks(m)}</b> cliques no WhatsApp</span></div>` : ''}</div>
        <div class="mi-act">${main}<button class="btn line sm" data-act="edit" data-id="${esc(m.id)}">Editar</button>${m.status === 'ativa' ? `<button class="btn line sm" data-act="see" data-id="${esc(m.id)}">Ver anúncio</button>` : `<button class="btn line sm" data-act="del" data-id="${esc(m.id)}">Excluir</button>`}</div></div>`;
    }).join('')}</div>`;
}
$('stTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-stf]'); if (b) { stF = b.dataset.stf; panel(); } });
// ações do painel: tudo passa pela API, que cuida dos créditos
async function mineAct(fn, ok) {
  try { setSit(await fn()); if (ok) toast(ok); route(); }
  catch (e) { if (e.status === 402) needCredits(); else toast(e.message); }
}
function publish(m) {
  const free = m.status === 'pausada' && isPaid(m);
  mineAct(() => api('POST', `/minhas/${m.id}/publicar`), free ? `Mídia reativada. Ela já estava paga até ${dstr(paidUntil(m))}.` : `Mídia publicada! Ela fica no ar até ${dstr(addDays(today, PERIOD))}.`);
}
$('myList').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const m = S.mine.find(x => x.id === b.dataset.id); if (!m) return;
  const act = b.dataset.act;
  if (act === 'pause') ask('Pausar esta mídia?', `<b>${esc(m.titulo)}</b> sai da busca agora e não é renovada. Ela já está paga até <b>${dstr(paidUntil(m) || today)}</b>: se reativar antes disso, não paga nada. Depois dessa data, reativar custa 10 créditos.`, 'Pausar mídia', () => mineAct(() => api('POST', `/minhas/${m.id}/pausar`), 'Mídia pausada.'));
  if (act === 'pub') {
    if (m.status === 'pausada' && isPaid(m)) return publish(m);
    if (S.credits < 10) return needCredits();
    ask('Publicar esta mídia?', `Serão usados <b>10 créditos</b> para deixar <b>${esc(m.titulo)}</b> no ar por 30 dias, até ${dstr(addDays(today, PERIOD))}. Seu saldo é de ${S.credits} créditos.`, 'Publicar por 10 créditos', () => publish(m));
  }
  if (act === 'edit') { editId = m.id; go('nova-midia'); }
  if (act === 'see') go('espaco-' + m.id);
  if (act === 'del') ask('Excluir esta mídia?', `<b>${esc(m.titulo || 'Rascunho')}</b> será apagada, com as fotos. Isso não pode ser desfeito.`, 'Excluir', () => mineAct(() => api('DELETE', `/minhas/${m.id}`), 'Mídia excluída.'), true);
});

/* ---------- créditos ---------- */
// a compra mínima é de 30 créditos (cada mídia ativa usa 10 a cada 30 dias). Os preços valem também em src/catalogo.mts.
const PACKS = [{c:30, p:'49,90', best:1}, {c:60, p:'89,90'}, {c:120, p:'159,90'}];
const packHTML = info => PACKS.map(k => `<div class="pack${k.best ? ' best' : ''}">${k.best ? '<span class="badge2">Mais escolhido</span>' : ''}<b>${k.c}</b><span>créditos · 1 mídia por ${k.c / 10} meses</span><span class="pp">R$ ${k.p}</span>${info ? '' : `<button class="btn${k.best ? '' : ' line'}" type="button" data-buy="${k.c}" data-price="${k.p}">Comprar</button>`}</div>`).join('');
// preços antes de criar a conta: o dono quer saber quanto custa
function pricesModal() {
  openModal(`<div class="m-head" id="mTitle">Quanto custa anunciar seu espaço</div><div class="m-pad"><ol class="cr-how in-modal"><li><i>1</i><b>10 créditos grátis no primeiro mês</b><span>Uma mídia no ar por 30 dias sem pagar nada.</span></li><li><i>2</i><b>10 créditos por mídia, a cada 30 dias</b><span>Você compra a partir de 30 créditos.</span></li><li><i>3</i><b>Sem comissão</b><span>O que você fechar com o anunciante é todo seu.</span></li></ol><div class="packs" style="margin-top:22px">${packHTML(true)}</div></div><div class="m-foot"><span></span><a class="btn" href="#criar-conta" data-role="dono" data-close>Cadastrar meu espaço grátis</a></div>`);
}
function needCredits() {
  openModal(`<div class="m-head" id="mTitle">Faltam créditos</div><div class="m-pad"><p>Você tem <b>${S.credits} créditos</b> e cada mídia usa 10 a cada 30 dias. Escolha um pacote para publicar. A compra mínima é de 30 créditos.</p><div class="packs" style="margin-top:20px">${packHTML()}</div><p class="muted small">Pagamento por Pix ou cartão, pelo Mercado Pago.</p></div>`);
}
function buy(c, p) {
  openModal(`<div class="m-head" id="mTitle">Confirmar compra</div><div class="m-pad"><div class="costbox"><div class="hc-row"><span>Pacote</span><b>${c} créditos</b></div><div class="hc-row"><span>Saldo depois</span><b>${S.credits + c} créditos</b></div><div class="hc-row tot"><span>Total</span><b>R$ ${esc(p)}</b></div></div><button class="btn big" type="button" id="payBtn" style="margin-top:18px">Pagar com Pix ou cartão</button><p class="muted small center" style="margin-top:10px">Você vai para a página segura do Mercado Pago e volta para cá depois de pagar.</p></div>`);
  $('payBtn').onclick = () => busy($('payBtn'), async () => {
    const d = await api('POST', '/creditos/comprar', {pacote:c});
    if (d.checkout) { location.href = d.checkout; return; }
    // modo de teste (sem Mercado Pago configurado): os créditos entram na hora
    setSit(d); closeModal();
    toast(`${c} créditos adicionados${d.teste ? ' (teste, sem cobrança)' : ''}. Saldo: ${S.credits}.`);
    if (view === 'nova-midia') { header('nova-midia'); costBox(); } else route();
  });
}
// volta do Mercado Pago: o aviso de pagamento pode levar alguns segundos para chegar
async function payReturn(st) {
  history.replaceState(null, '', '#creditos');
  if (st !== 'aprovado') { toast(st === 'pendente' ? 'Pagamento em análise. Os créditos entram assim que ele for aprovado.' : 'O pagamento não foi concluído. Nada foi cobrado.'); return; }
  const antes = S.credits;
  toast('Pagamento recebido! Atualizando seu saldo…');
  for (let i = 0; i < 6; i++) {
    await new Promise(r => setTimeout(r, 2500));
    try { setSit(await api('GET', '/eu')); } catch (e) { break; }
    if (S.credits > antes) { toast(`Créditos adicionados. Saldo: ${S.credits}.`); if (view === 'creditos') credits(); header(view); return; }
  }
  toast('Seu pagamento foi aprovado. Se o saldo não mudou, recarregue a página em instantes.');
}
function credits() {
  $('cBal').textContent = S.credits;
  const a = actives();
  const r = renewals();
  $('cCover').innerHTML = r.length ? `${plural(a, 'mídia ativa', 'mídias ativas')}. Próxima renovação em <b>${dstr(r[0].d)}</b>: 10 créditos.` : 'Nenhuma mídia no ar agora.';
  $('packs').innerHTML = packHTML();
  $('ledger').innerHTML = S.ledger.map(l => `<tr><td>${esc(l.d)}</td><td>${esc(l.t)}</td><td class="r ${l.v > 0 ? 'pos' : l.v < 0 ? 'neg' : ''}">${l.v > 0 ? '+' : ''}${l.v || '—'}</td></tr>`).join('');
}

/* ---------- cadastro de mídia (passo a passo) ---------- */
let editId = null, pickMap, pickPin, M, step = 1;
const STEPS = 6;
$('mType').innerHTML = TIPOS.map(t => `<input type="radio" name="mtipo" id="mt-${t.k}" value="${t.k}"><label for="mt-${t.k}"><span class="tl-ph">${emptyPh({tipo:t.k, id:'tile'})}</span><span class="tl-t">${esc(t.n)}<small>${esc(TDESC[t.k])}</small></span></label>`).join('');
$('mFeats').innerHTML = RECURSOS.map(r => `<input type="checkbox" id="mf-${r.k}" value="${r.k}"><label for="mf-${r.k}">${ic(r.k)}${esc(r.n)}</label>`).join('');
$('prog').innerHTML = '<i></i>'.repeat(STEPS);
// rascunho automático: o que foi preenchido sobrevive a recarregar a página ou sair sem querer
const DRAFT = 'espacomidia.rascunho';
const draftGet = () => { try { return JSON.parse(localStorage.getItem(DRAFT) || 'null'); } catch (e) { return null; } };
const draftSave = () => { if (!M || editId || view !== 'nova-midia') return; try { localStorage.setItem(DRAFT, JSON.stringify({M, step})); } catch (e) { try { localStorage.setItem(DRAFT, JSON.stringify({M:{...M, fotos:[]}, step})); } catch (e2) {} } };
const draftClear = () => { clearTimeout(window._dr); try { localStorage.removeItem(DRAFT); } catch (e) {} };
const hasContent = () => M && (M.tipo || M.titulo || M.end || M.preco || M.fotos.length);
function newMedia(changed) {
  if (!changed) return;
  const m = editId ? S.mine.find(x => x.id === editId) : null;
  const dr = !m && draftGet();
  M = m ? {...m, rec:[...m.rec], fotos:[...(m.fotos || [])]} : dr ? dr.M : {id:null, tipo:'', titulo:'', desc:'', dim:'', preco:'', min:'1 mês', cidade:cityKey(S.user.city) || S.user.city || '', end:'', lat:null, lng:null, rec:[], fotos:[], wa:S.user.wa || '', dono:S.user.name, status:'novo'};
  if (dr) setTimeout(() => toast('Continuamos de onde você parou.'), 300);
  document.querySelectorAll('[name=mtipo]').forEach(r => r.checked = r.value === M.tipo);
  $('mT').value = M.titulo; $('mD').value = M.desc; $('mDim').value = M.dim; $('mP').value = M.preco; $('mMin').value = M.min;
  $('mC').value = M.cidade; $('mE').value = M.end; $('mW').value = M.wa;
  RECURSOS.forEach(r => $('mf-' + r.k).checked = M.rec.includes(r.k));
  if (pickPin) { pickPin.remove(); pickPin = null; }
  thumbs();
  setStep(m ? 6 : dr ? dr.step || 1 : 1);
}
function setStep(n) {
  step = n;
  document.querySelectorAll('.step').forEach(s => s.classList.toggle('on', +s.dataset.step === n));
  document.querySelectorAll('#prog i').forEach((x, i) => x.classList.toggle('done', i < n));
  $('wStep').textContent = `Passo ${n} de ${STEPS}`;
  $('wBack').textContent = n === 1 ? 'Cancelar' : 'Voltar';
  // no último passo o botão do rodapé publica (no celular, o botão grande fica abaixo da dobra)
  $('wNext').textContent = n === STEPS ? $('pubBtn').textContent : 'Avançar';
  $('wNext').classList.toggle('pub', n === STEPS);
  clearErrs();
  if (n === 2) {
    if (!pickMap) { pickMap = baseMap($('pickMap')); pickMap.on('click', ev => setPin(ev.latlng.lat, ev.latlng.lng)); }
    setTimeout(() => {
      pickMap.invalidateSize();
      if (M.lat) { setPin(M.lat, M.lng); pickMap.setView([M.lat, M.lng], 15); }
      else { const c = cityKey($('mC').value); c ? pickMap.setView(CIDADES[c], 13) : pickMap.fitBounds(OESTE); }
    }, 0);
  }
  if (n === STEPS) { preview(); costBox(); $('wNext').textContent = $('pubBtn').textContent; }
  scrollTo(0, 0);
  draftSave();
}
function setPin(lat, lng) {
  M.lat = lat; M.lng = lng;
  if (!pickPin) {
    pickPin = L.marker([lat, lng], {draggable:true, icon:L.divIcon({className:'pinw', html:'<div class="pin hl">Seu espaço</div>', iconSize:[0,0]})}).addTo(pickMap);
    pickPin.on('dragend', () => { const p = pickPin.getLatLng(); M.lat = p.lat; M.lng = p.lng; });
  } else pickPin.setLatLng([lat, lng]);
}
function readForm() {
  M.tipo = document.querySelector('[name=mtipo]:checked')?.value || '';
  M.titulo = $('mT').value.trim(); M.desc = $('mD').value.trim(); M.dim = $('mDim').value.trim(); M.preco = $('mP').value; M.min = $('mMin').value;
  M.cidade = $('mC').value.trim(); M.end = $('mE').value.trim(); M.wa = $('mW').value.trim();
  M.rec = RECURSOS.filter(r => $('mf-' + r.k).checked).map(r => r.k);
  $('mTn').textContent = M.titulo.length;
}
// erros aparecem junto do campo, com borda, e a tela rola até o primeiro
function clearErrs() {
  document.querySelectorAll('#mediaForm .bad').forEach(x => x.classList.remove('bad'));
  document.querySelectorAll('#mediaForm .fe').forEach(x => x.remove());
  $('nmErr').textContent = ''; $('wErr').textContent = '';
}
function fieldErr(el, msg) {
  const box = el.closest('.fl'), tag = `<small class="fe">${ic('close')}${esc(msg)}</small>`;
  if (box) { box.classList.add('bad'); box.insertAdjacentHTML('beforeend', tag); }
  else { el.classList.add('bad'); el.insertAdjacentHTML('afterend', tag); }
}
function check(n) {
  readForm();
  clearErrs();
  const p = +M.preco;
  const errs = {
    1:[!M.tipo && [$('mType'), 'Escolha o tipo de mídia para continuar.']],
    2:[!M.cidade && [$('mC'), 'Informe a cidade.'], M.cidade && !cityKey(M.cidade) && !M.lat && [$('mC'), 'Cidade fora da lista: marque o ponto no mapa.'], !M.end && [$('mE'), 'Informe o endereço ou um ponto de referência.']],
    3:[!M.titulo && [$('mT'), 'Dê um título ao anúncio.'], (!M.preco || !(p > 0)) && [$('mP'), M.preco && p <= 0 ? 'O preço precisa ser maior que zero.' : 'Informe o preço por mês.'], p > 200000 && [$('mP'), 'Confira o preço: parece alto demais.']]
  }[n]?.filter(Boolean) || [];
  errs.forEach(([el, msg]) => fieldErr(el, msg));
  if (errs.length) {
    $('wErr').textContent = errs.length === 1 ? errs[0][1] : `Faltam ${errs.length} informações neste passo.`;
    const first = errs[0][0];
    first.scrollIntoView({behavior:'smooth', block:'center'});
    if (first.focus && first.tagName !== 'DIV') setTimeout(() => first.focus({preventScroll:true}), 250);
  }
  return !errs.length;
}
function preview() {
  readForm();
  $('preview').innerHTML = card({...M, tipo:M.tipo || 'outdoor', titulo:M.titulo || 'Título do anúncio', cidade:M.cidade || 'Cidade', dim:M.dim || 'Medidas', preco:+M.preco || 0});
}
function costBox() {
  const m = editId && S.mine.find(x => x.id === editId);
  const free = m && m.status !== 'rascunho';
  $('nmBal').textContent = `${S.credits} créditos`;
  const af = free ? S.credits : S.credits - 10;
  $('nmAfterL').textContent = af < 0 ? 'Faltam' : 'Saldo depois';
  $('nmAfter').textContent = af < 0 ? `${-af} créditos` : `${af} créditos`;
  $('nmAfter').parentElement.classList.toggle('short', af < 0);
  $('cLbl').textContent = free ? 'Editar mídia publicada' : 'Publicar por 30 dias';
  $('cVal').textContent = free ? 'sem custo' : '10 créditos';
  $('pubBtn').textContent = free ? 'Salvar alterações' : (S.credits >= 10 ? 'Publicar por 10 créditos' : 'Comprar créditos para publicar');
  if (step === STEPS) $('wNext').textContent = $('pubBtn').textContent;
  $('draftBtn').hidden = !!free;
}
function thumbs() {
  $('thumbs').innerHTML = M.fotos.map((f, i) => `<div><img src="${esc(f)}" alt="Foto ${i + 1}">${i === 0 ? '<span class="cap">Capa</span>' : ''}<button type="button" data-rm="${i}" aria-label="Remover foto">${ic('close')}</button></div>`).join('') + '<div class="up"><span></span>Enviando…</div>'.repeat(sending);
}
$('wNext').addEventListener('click', () => { if (step === STEPS) { $('pubBtn').click(); return; } if (check(step)) setStep(step + 1); });
$('wBack').addEventListener('click', () => {
  if (step > 1) { setStep(step - 1); return; }
  if (!editId && hasContent()) { ask('Sair do cadastro?', 'O que você já preencheu fica guardado. Quando voltar a cadastrar, continua de onde parou.', 'Sair', () => go('painel')); return; }
  editId = null; draftClear(); go('painel');
});
$('mediaForm').addEventListener('input', ev => { readForm(); const b = ev.target.closest('.bad'); if (b) { b.classList.remove('bad'); b.querySelector('.fe')?.remove(); } clearTimeout(window._dr); window._dr = setTimeout(draftSave, 400); });
$('mType').addEventListener('change', clearErrs);
$('mediaForm').addEventListener('submit', ev => ev.preventDefault());
$('mediaForm').addEventListener('click', ev => { const g = ev.target.closest('[data-goto]'); if (g) setStep(+g.dataset.goto); });
$('mC').addEventListener('change', () => { const c = cityKey($('mC').value); if (c && pickMap && !M.lat) pickMap.setView(CIDADES[c], 13); });
// fotos: reduzidas no navegador (até 1600 px, JPEG) e enviadas para o servidor (Netlify Blobs)
const shrink = f => new Promise(res => {
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { const k = Math.min(1, 1600 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(url); c.toBlob(b => res(b), 'image/jpeg', .8); };
  im.onerror = () => { URL.revokeObjectURL(url); res(null); };
  im.src = url;
});
let sending = 0;
async function addFiles(files) {
  const list = [...files].filter(f => f.type.startsWith('image/')).slice(0, 8 - M.fotos.length - sending);
  if (!list.length) return;
  sending += list.length; thumbs();
  for (const f of list) {
    try {
      const b = await shrink(f);
      if (!b) throw new Error(`Não conseguimos abrir ${f.name}.`);
      const d = await api('POST', '/fotos', b);
      M.fotos.push(d.url);
    } catch (e) { toast(e.message); }
    sending--; thumbs();
  }
  draftSave();
}
$('mF').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
const drop = $('drop');
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
$('thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { M.fotos.splice(+b.dataset.rm, 1); thumbs(); } });
// erro vindo da API: volta ao passo do campo e mostra a mensagem nele
const FIELD = {tipo:[1, 'mType'], local:[2, 'mE'], cidade:[2, 'mC'], titulo:[3, 'mT'], preco:[3, 'mP'], whatsapp:[6, 'mW']};
function apiErr(e) {
  if (e.status === 402) { needCredits(); return; }
  const f = FIELD[e.campo];
  if (!f) { $('wErr').textContent = e.message; toast(e.message); return; }
  setStep(f[0]); fieldErr($(f[1]), e.message); $('wErr').textContent = e.message;
  $(f[1]).scrollIntoView({behavior:'smooth', block:'center'});
}
async function saveMedia(publicar) {
  readForm();
  if (!M.lat) { const c = cityKey(M.cidade); if (c) { M.lat = CIDADES[c][0] + (Math.random() - .5) * .01; M.lng = CIDADES[c][1] + (Math.random() - .5) * .01; } }
  const body = {...M, preco:+M.preco || 0, publicar};
  const d = M.id ? await api('PATCH', '/minhas/' + M.id, body) : await api('POST', '/minhas', body);
  setSit(d);
  return d;
}
$('pubBtn').addEventListener('click', () => {
  if (sending) { toast('Espere as fotos terminarem de enviar.'); return; }
  for (const n of [1, 2, 3]) if (!check(n)) { setStep(n); check(n); return; }
  if (!M.wa) { clearErrs(); fieldErr($('mW'), 'Informe o WhatsApp que recebe os interessados.'); $('wErr').textContent = 'Falta o WhatsApp.'; $('mW').scrollIntoView({behavior:'smooth', block:'center'}); return; }
  const old = editId && S.mine.find(x => x.id === editId);
  const editing = old && old.status !== 'rascunho';
  if (!editing && S.credits < 10) { draftSave(); needCredits(); return; }
  busy($('wNext'), () => busy($('pubBtn'), async () => {
    try { await saveMedia(!editing); }
    catch (e) { apiErr(e); return; }
    draftClear(); editId = null;
    toast(editing ? 'Alterações salvas.' : `Mídia publicada! Ela fica no ar até ${dstr(addDays(today, PERIOD))}.`);
    go('painel');
  }));
});
$('draftBtn').addEventListener('click', () => {
  readForm();
  if (!M.titulo) { setStep(3); fieldErr($('mT'), 'Dê um título para salvar o rascunho.'); return; }
  if (!M.tipo) { setStep(1); check(1); return; }
  busy($('draftBtn'), async () => {
    try { await saveMedia(false); }
    catch (e) { apiErr(e); return; }
    draftClear(); editId = null; toast('Rascunho salvo no painel.'); go('painel');
  });
});

/* ---------- cliques gerais ---------- */
document.addEventListener('click', ev => {
  const t = ev.target;
  const fav = t.closest('[data-fav]');
  if (fav) {
    ev.preventDefault(); ev.stopPropagation();
    if (!S.user) { pendingRole = 'anunciante'; pendingFav = afterLogin = fav.dataset.fav; go('criar-conta'); return; }
    const id = fav.dataset.fav, on = !S.favs.includes(id);
    const paint = () => document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b => b.classList.toggle('on', S.favs.includes(id)));
    S.favs = on ? S.favs.concat(id) : S.favs.filter(x => x !== id);
    paint();
    toast(on ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
    if (view === 'favoritos') favs();
    api(on ? 'PUT' : 'DELETE', '/favoritos/' + id).then(d => { S.favs = d.favoritos; }).catch(e => { S.favs = on ? S.favs.filter(x => x !== id) : S.favs.concat(id); paint(); toast(e.message); if (view === 'favoritos') favs(); });
    return;
  }
  if (t.closest('[data-mcx]')) { $('mapCard').innerHTML = ''; highlight(null); return; }
  const op = t.closest('[data-open]');
  if (op) { go('espaco-' + op.dataset.open); return; }
  const lc = t.closest('.lc');
  if (lc && !t.closest('#preview')) { go('espaco-' + lc.dataset.id); return; }
  if (t.closest('[data-prices]')) { pricesModal(); return; }
  if (t.closest('[data-close]')) { const cl = t.closest('[data-close]'); closeModal(); if (cl.tagName !== 'A') return; }
  const cat = t.closest('[data-cat]');
  if (cat) { const k = cat.dataset.cat; if (!k) F.types.clear(); else F.types.has(k) ? F.types.delete(k) : F.types.add(k); if (view === 'explorar') { refresh(); if (F.map) fitResults(true); } else { pendingMap = false; go('explorar'); } return; }
  const rf = t.closest('[data-rmf]');
  if (rf) { rmFilter(rf.dataset.rmf); return; }
  const g = t.closest('[data-gal]');
  if (g && view.startsWith('espaco-')) { gallery(+g.dataset.gal); return; }
  if (t.closest('[data-share]')) { navigator.clipboard?.writeText(location.href).then(() => toast('Link copiado.'), () => toast('Copie o link na barra de endereço.')); return; }
  const ed = t.closest('[data-edit]');
  if (ed) { editId = ed.dataset.edit; go('nova-midia'); return; }
  const lr = t.closest('[data-lockreg]'), ll = t.closest('[data-locklog]');
  if (lr || ll) { afterLogin = (lr || ll).dataset.lockreg || (lr || ll).dataset.locklog; pendingFav = null; pendingRole = 'anunciante'; go(lr ? 'criar-conta' : 'entrar'); return; }
  const role = t.closest('[data-role]');
  if (role) pendingRole = role.dataset.role;
  const a = t.closest('a[href="#explorar"]');
  if (a) {
    pendingMap = a.dataset.map === '1';
    if (a.dataset.city || a.dataset.rec || a.dataset.max || a.dataset.type || a.dataset.all) {
      F.types = new Set(a.dataset.type ? [a.dataset.type] : []); F.q = ''; F.recs = new Set(a.dataset.rec ? [a.dataset.rec] : []); F.max = +a.dataset.max || 0;
      pendingCity = a.dataset.city || '';
    }
    if (view === 'explorar') { ev.preventDefault(); explore(); }
  }
  if (t.closest('[data-reset]')) resetF();
  if (t.closest('[data-howto]')) { ev.preventDefault(); const sc = () => document.querySelector('.how')?.scrollIntoView({behavior:'smooth', block:'center'}); if (view !== 'inicio') { go('inicio'); setTimeout(sc, 300); } else sc(); return; }
  if (t.closest('[data-trocar]')) { scrollTo({top:0, behavior:'smooth'}); setTimeout(() => { $('hq').focus(); hqOpen(); }, 250); return; }
  const by = t.closest('[data-buy]');
  if (by) { buy(+by.dataset.buy, by.dataset.price); return; }
  if (t.closest('[data-wa]')) { if (!detWa) { ev.preventDefault(); toast('Carregando o contato…'); return; } toast('Abrindo o WhatsApp…'); fetch(`/api/espacos/${detId}/clique`, {method:'POST', keepalive:true, credentials:'same-origin'}).catch(() => {}); }
  if (t.closest('#avBtn')) { const p = $('avPop'); p.classList.toggle('open'); $('avBtn').setAttribute('aria-expanded', p.classList.contains('open')); return; }
  if (t.closest('[data-logout]')) { api('DELETE', '/sessao').catch(() => {}); setSit({usuario:null}); toast('Você saiu da conta.'); go('inicio'); return; }
  if (t.closest('[data-switch]')) { switchRole(); return; }
  $('avPop')?.classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('modal').hidden) closeModal(); $('avPop')?.classList.remove('open'); }
  if (e.key === 'Enter' && e.target.classList?.contains('lc')) go('espaco-' + e.target.dataset.id);
  if (e.key === 'Enter' && e.target.dataset?.open) go('espaco-' + e.target.dataset.open);
});

hydrate(document);
(async () => {
  document.body.classList.add('loading');
  try {
    const [l, eu] = await Promise.all([api('GET', '/espacos'), api('GET', '/eu')]);
    ESPACOS = l.espacos;
    setSit(eu);
  } catch (e) {
    setTimeout(() => toast('Não conseguimos carregar os espaços agora. Tente recarregar a página.'), 200);
  }
  document.body.classList.remove('loading');
  route();
})();
}
