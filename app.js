{
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const brl = n => 'R$ ' + Number(n || 0).toLocaleString('pt-BR');
const tipoN = k => (TIPOS.find(t => t.k === k) || {}).n || 'Espaço';
const tipoC = k => { const t = TIPOS.find(t => t.k === k) || {}; return t.c || t.n || 'Espaço'; };
const recN = k => (RECURSOS.find(r => r.k === k) || {}).n || k;
const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const today = new Date();
const mKey = d => d.getFullYear() + '-' + (d.getMonth() + 1);
const curM = mKey(today);
const dstr = d => d.toLocaleDateString('pt-BR', {day:'2-digit', month:'2-digit', year:'numeric'});
const nextRenew = new Date(today.getFullYear(), today.getMonth() + 1, 1);
const mesN = d => d.toLocaleDateString('pt-BR', {month:'long'});
const cityKey = q => Object.keys(CIDADES).find(c => norm(c) === norm(q));

/* ---------- ícones ---------- */
const P = d => `<path d="${d}"/>`;
const ICON = {
  todos:P('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),
  outdoor:P('M3 5h18v9H3zM8 14v7M16 14v7M6 21h4M14 21h4'),
  led:P('M3 4h18v12H3zM12 16v5M8 21h8M7 8h6M7 11.5h4')+'<circle cx="16.5" cy="10" r="1.6"/>',
  tv:P('M3 7h18v11H3zM8 21h8M12 18v3M8.5 3.5L12 7l3.5-3.5'),
  frontlight:P('M3 8h18v8H3zM8 16v5M16 16v5M6 8L4.5 4M18 8l1.5-4M3 4h3M18 4h3'),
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
  menu:P('M4 7h16M4 12h16M4 17h16'),
  user:'<circle cx="12" cy="8" r="4"/>'+P('M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6'),
  share:P('M12 3v12M7.5 7.5L12 3l4.5 4.5M5 12v8h14v-8'),
  heart:P('M12 20.5s-7.5-4.6-9.5-9.4C1 7.3 3.6 4 7 4c2 0 3.6 1.1 5 3 1.4-1.9 3-3 5-3 3.4 0 6 3.3 4.5 7.1C19.5 15.9 12 20.5 12 20.5z'),
  close:P('M6 6l12 12M18 6L6 18'),
  left:P('M15 5l-7 7 7 7'), right:P('M9 5l7 7-7 7'),
  check:P('M5 12.5l4.5 4.5L19 7.5'),
  pin:P('M12 21.5s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12z')+'<circle cx="12" cy="9.5" r="2.5"/>',
  chat:P('M4 19.5l1.4-4A8 8 0 1 1 8.5 19z'),
  plus:P('M12 5v14M5 12h14'),
  camera:P('M3 8h4l2-3h6l2 3h4v12H3z')+'<circle cx="12" cy="13.5" r="3.5"/>',
  home:P('M3 11l9-7.5 9 7.5M5.5 9.5V20h13V9.5'),
  grid:P('M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z'),
  coin:'<circle cx="12" cy="12" r="8.5"/>'+P('M12 7.5v9M9.5 10a2.5 2 0 0 1 2.5-1.7c1.5 0 2.5.8 2.5 1.9 0 2.6-5 1.4-5 4 0 1.1 1 1.9 2.5 1.9a2.5 2 0 0 0 2.5-1.7')
};
const ic = (k, cls = '') => `<span class="ic ${cls}">${'<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[k] || '') + '</svg>'}</span>`;
const hydrate = root => root.querySelectorAll('.ic[data-i]').forEach(s => { if (!s.firstChild) s.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true">' + (ICON[s.dataset.i] || '') + '</svg>'; });
const TDESC = {outdoor:'Placa grande em terreno ou rodovia', led:'Tela digital em via pública', tv:'Telas em lojas, academias e shoppings', frontlight:'Placa com refletores na frente', empena:'Lateral de prédio ou fachada', outro:'Muro, totem, banca e afins'};
const HL = {ilum:'Visível também à noite', digital:'Sua arte troca sem custo de impressão', dupla:'Visto nos dois sentidos da via', fluxo:'Muitos carros passam por aqui todo dia', pedestre:'Muita gente a pé passa de perto', semaforo:'Os carros param bem na frente', rodovia:'Visto por quem chega e sai da cidade', impressao:'Você só envia a arte', instalacao:'O dono cuida da instalação', alvara:'Documentação em dia com a prefeitura', audio:'Seu vídeo passa com som', relatorio:'Você recebe os números de exibição'};

/* ---------- estado (fica só neste navegador) ---------- */
const KEY = 'espacomidia.v1';
let S = {user:null, credits:0, ledger:[], mine:[], favs:[]};
try { const raw = localStorage.getItem(KEY); if (raw) S = Object.assign(S, JSON.parse(raw)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify({...S, mine:S.mine.map(m => ({...m, fotos:(m.fotos || []).filter(f => !f.startsWith('blob:'))}))})); } catch (e) {} };

function seedOwner(name, email, wa, city) {
  const pm = new Date(today.getFullYear(), today.getMonth() - 1, 1);
  const d = (base, day) => dstr(new Date(base.getFullYear(), base.getMonth(), day));
  const m1 = new Date(today.getFullYear(), today.getMonth(), 1);
  const e1 = ESPACOS.find(e => e.id === 'e1'), e4 = ESPACOS.find(e => e.id === 'e4');
  S.user = {name, email, wa, city, role:'dono'};
  S.mine = [
    {...e1, status:'ativa', paid:curM, fotos:[]},
    {...e4, status:'pausada', paid:curM, fotos:[]},
    {id:'d1', tipo:'led', titulo:'Telão no posto da BR-282', cidade:'Xaxim', end:'BR-282, posto Trevo', lat:-26.9660, lng:-52.5420, preco:1400, dim:'4 × 3 m · inserção de 15 s', min:'1 mês', rec:['digital','ilum','rodovia'], dono:name, wa:'49999110001', desc:'Telão novo na loja de conveniência, de frente para a rodovia.', status:'rascunho', fotos:[]}
  ];
  S.credits = 10;
  S.ledger = [
    {d:d(pm,5), t:'Créditos grátis de boas-vindas', v:10},
    {d:d(pm,5), t:'Publicou: ' + e1.titulo, v:-10},
    {d:d(pm,12), t:'Compra: pacote de 30 créditos', v:30},
    {d:d(pm,12), t:'Publicou: ' + e4.titulo, v:-10},
    {d:dstr(m1), t:'Créditos grátis de ' + mesN(m1), v:10},
    {d:dstr(m1), t:'Renovação: ' + e1.titulo, v:-10},
    {d:dstr(m1), t:'Renovação: ' + e4.titulo, v:-10},
    {d:dstr(m1), t:'Pausou: ' + e4.titulo, v:0}
  ];
}

/* ---------- ilustrações dos espaços ---------- */
let artN = 0;
const PAL = ['#E63946','#1D4ED8','#F59E0B','#0EA5E9','#7C3AED','#EC4899','#111827','#EA580C'];
const VB = {perto:'60 22 200 125', esq:'0 30 200 125', dir:'120 30 200 125', meio:'30 12 260 162'};
function art(tipo, seed, v) {
  const h = hash(seed), c1 = PAL[h % PAL.length], c2 = PAL[(h >> 3) % PAL.length] === c1 ? '#FFD21F' : PAL[(h >> 3) % PAL.length];
  const night = /noite/.test(v || '') && tipo !== 'tv';
  const vb = VB[(v || '').replace('-noite', '')] || '0 0 320 200';
  const g = 'g' + (++artN);
  const ad = (x, y, w, hh) => `<rect x="${x}" y="${y}" width="${w}" height="${hh}" fill="${c1}"/><circle cx="${x + hh * .55}" cy="${y + hh / 2}" r="${hh * .3}" fill="${c2}"/><rect x="${x + hh * 1.05}" y="${y + hh * .28}" width="${w * .5}" height="${hh * .16}" rx="2" fill="#fff"/><rect x="${x + hh * 1.05}" y="${y + hh * .56}" width="${w * .32}" height="${hh * .11}" rx="2" fill="#fff" opacity=".7"/>`;
  const sky = night ? ['#0b1230', '#2b3a6b'] : ['#8EC1EE', '#EAF3FB'];
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${esc(tipoN(tipo))}"><defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${sky[0]}"/><stop offset="1" stop-color="${sky[1]}"/></linearGradient><linearGradient id="${g}s" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`;
  if (tipo === 'tv') {
    s += `<rect width="320" height="200" fill="#EFE8DA"/><rect y="150" width="320" height="50" fill="#CDBB9C"/><rect x="0" y="146" width="320" height="6" fill="#B5A182"/>
    <rect x="22" y="112" width="58" height="40" rx="3" fill="#8C6A4A"/><rect x="250" y="20" width="50" height="70" rx="3" fill="#fff" opacity=".6"/>
    <rect x="86" y="36" width="148" height="90" rx="5" fill="#141414"/><rect x="92" y="42" width="136" height="78" fill="url(#${g}s)"/>
    <rect x="104" y="64" width="70" height="10" rx="3" fill="#fff"/><rect x="104" y="80" width="46" height="7" rx="3" fill="#fff" opacity=".75"/><circle cx="200" cy="80" r="18" fill="#fff" opacity=".9"/>
    <rect x="156" y="126" width="8" height="12" fill="#333"/>`;
    return s + '</svg>';
  }
  s += `<rect width="320" height="200" fill="url(#${g})"/>`;
  if (night) s += [[30,20],[70,40],[120,15],[250,30],[290,12],[210,50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.3" fill="#fff"/>`).join('');
  s += `<path d="M0 140 Q60 110 120 132 T240 124 T320 128 V200 H0Z" fill="${night ? '#1d2b2a' : '#A7B886'}"/>`;
  s += `<rect y="150" width="320" height="50" fill="${night ? '#24242c' : '#DCD5C0'}"/><rect y="168" width="320" height="22" fill="${night ? '#17171c' : '#727272'}"/>` + [0,1,2,3,4,5].map(i => `<rect x="${i * 60 + 10}" y="178" width="30" height="3" fill="#fff" opacity=".8"/>`).join('');
  const lit = night ? `<rect x="83" y="43" width="154" height="52" fill="#FFF3B8" opacity=".22"/><circle cx="98" cy="34" r="6" fill="#FFE9A0" opacity=".7"/><circle cx="218" cy="34" r="6" fill="#FFE9A0" opacity=".7"/>` : '';
  if (tipo === 'outdoor' || tipo === 'frontlight') {
    s += `<rect x="146" y="98" width="7" height="72" fill="#3a3a3a"/><rect x="168" y="98" width="7" height="72" fill="#3a3a3a"/>`;
    if (tipo === 'outdoor') s += `<rect x="96" y="32" width="4" height="8" fill="#222"/><rect x="216" y="32" width="4" height="8" fill="#222"/>`;
    s += `<rect x="78" y="38" width="164" height="62" fill="#222"/>` + ad(83, 43, 154, 52);
    if (tipo === 'frontlight') {
      s += [100, 160, 220].map(x => `<path d="M${x} 100 L${x} 112 L${x + 4} 116" stroke="#222" stroke-width="3" fill="none"/><rect x="${x}" y="113" width="9" height="5" fill="#222"/>`).join('');
      if (night) s += `<polygon points="80,100 160,40 240,100" fill="#FFE9A0" opacity=".25"/>`;
    } else s += lit;
  } else if (tipo === 'led') {
    if (night) s += `<rect x="80" y="22" width="162" height="108" rx="10" fill="${c1}" opacity=".3"/>`;
    s += `<rect x="156" y="110" width="9" height="60" fill="#3a3a3a"/><rect x="92" y="32" width="138" height="84" rx="4" fill="#111"/><rect x="98" y="38" width="126" height="72" fill="url(#${g}s)"/>
    <rect x="110" y="58" width="64" height="11" rx="3" fill="#fff"/><rect x="110" y="75" width="42" height="7" rx="3" fill="#fff" opacity=".75"/><circle cx="198" cy="74" r="17" fill="#fff" opacity=".9"/>`;
  } else if (tipo === 'empena') {
    s += `<rect x="96" y="6" width="150" height="160" fill="${night ? '#3b3b44' : '#CBC4B3'}"/><rect x="246" y="20" width="40" height="146" fill="${night ? '#2c2c33' : '#B5AC99'}"/>`;
    s += ad(106, 16, 130, 92);
    for (let r = 0; r < 3; r++) for (let c = 0; c < 5; c++) s += `<rect x="${108 + c * 26}" y="${118 + r * 15}" width="14" height="9" fill="${night && (r + c + h) % 3 ? '#FFD86B' : '#6c7a86'}"/>`;
  } else {
    s += `<rect x="14" y="112" width="292" height="50" fill="${night ? '#3b3b44' : '#E5DDCD'}"/><rect x="14" y="108" width="292" height="6" fill="${night ? '#2b2b33' : '#C9BFA9'}"/>` + ad(30, 120, 260, 36);
  }
  return s + '</svg>';
}
const cover = (e, v) => (e.fotos && e.fotos[0]) ? `<img src="${esc(e.fotos[0])}" alt="">` : art(e.tipo, e.id, v);
function shots(e) {
  const a = (e.fotos || []).map(f => `<img src="${esc(f)}" alt="">`);
  const v = e.tipo === 'tv' ? ['dia', 'meio', 'perto', 'esq', 'dir'] : ['dia', 'noite', 'perto', 'esq-noite', 'dir'];
  for (let i = a.length; i < 5; i++) a.push(art(e.tipo, e.id, v[i]));
  return a;
}

/* ---------- listagem pública ---------- */
const mineIds = () => new Set(S.mine.map(m => m.id));
const allPublic = () => ESPACOS.filter(e => !(S.user?.role === 'dono' && mineIds().has(e.id))).concat(S.user?.role === 'dono' ? S.mine.filter(m => m.status === 'ativa') : []);
const byId = id => S.mine.find(m => m.id === id) || ESPACOS.find(e => e.id === id);

const heartSvg = '<svg viewBox="0 0 24 24" aria-hidden="true">' + ICON.heart + '</svg>';
function card(e) {
  const fav = S.favs.includes(e.id);
  const top = e.rec.includes('digital') ? ['digital', 'Digital'] : e.rec.includes('ilum') ? ['ilum', 'Iluminado'] : null;
  return `<article class="lc" data-id="${esc(e.id)}" tabindex="0" aria-label="${esc(e.titulo)}">
    <div class="ph">${cover(e)}<span class="tag">${esc(tipoC(e.tipo))}</span><button class="fav${fav ? ' on' : ''}" data-fav="${esc(e.id)}" aria-label="Salvar nos favoritos">${heartSvg}</button></div>
    <div class="bd"><div class="t1"><span>${esc(e.cidade)}</span>${top ? `<span class="feat-star">${ic(top[0])}${top[1]}</span>` : ''}</div>
    <span class="muted">${esc(e.titulo)}</span><span class="muted">${esc(e.dim)}</span>
    <span class="pr"><b>${brl(e.preco)}</b> por mês</span></div></article>`;
}

/* ---------- mapa base (malha municipal IBGE; ruas quando disponíveis) ---------- */
let geoP;
const geo = () => geoP || (geoP = fetch('data/municipios.json').then(r => r.json()).catch(() => null));
const OESTE = [[-27.55, -53.85], [-26.2, -50.95]];
function baseMap(el, opts = {}) {
  const map = L.map(el, Object.assign({zoomControl:true, minZoom:7, maxZoom:17, maxBounds:[[-29.6, -55.2], [-25.6, -48]], zoomSnap:.25}, opts));
  map.attributionControl.setPrefix(false).addAttribution('Malha municipal: IBGE');
  map.fitBounds(OESTE);
  const tiles = L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {subdomains:'abcd', maxZoom:19, attribution:'© OpenStreetMap © CARTO'});
  let ok = false, bad = 0;
  tiles.on('tileload', () => { if (!ok) { ok = true; el.classList.add('tiles-ok'); } });
  tiles.on('tileerror', () => { if (!ok && ++bad > 3) map.removeLayer(tiles); });
  tiles.addTo(map);
  geo().then(g => { if (g) L.geoJSON(g, {style:{className:'mun', weight:.8}, interactive:false}).addTo(map); });
  const lbl = L.layerGroup().addTo(map);
  Object.entries(CIDADES).forEach(([n, ll]) => L.marker(ll, {interactive:false, keyboard:false, icon:L.divIcon({className:'city-lbl', html:`<span>${esc(n)}</span>`, iconSize:[0,0]})}).addTo(lbl));
  const z = () => el.classList.toggle('far', map.getZoom() < 9.5);
  map.on('zoomend', z); z();
  return map;
}
function pinsLayer(map, list, onPick) {
  const layer = L.layerGroup().addTo(map);
  const draw = () => {
    layer.clearLayers();
    // agrupa pinos que ficariam sobrepostos na tela (como no Google Maps)
    const groups = [];
    list().forEach(e => {
      const pt = map.latLngToLayerPoint([e.lat, e.lng]);
      const g = groups.find(g => Math.abs(g.pt.x - pt.x) < 78 && Math.abs(g.pt.y - pt.y) < 34);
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
const markSvg = '<span class="mark"><svg viewBox="0 0 24 24"><path d="M3 5h18v9H3zM9 14v6M15 14v6"/></svg></span>';
function miniSearch() {
  return `<form class="minisearch" id="miniS" role="search"><input id="msq" list="dlCidades" placeholder="Qualquer cidade" aria-label="Cidade" value="${esc($('fq')?.value || F.city || '')}" autocomplete="off"><i></i><select id="mst" aria-label="Tipo de mídia"><option value="">Qualquer tipo</option>${TIPOS.map(t => `<option value="${t.k}"${F.type === t.k ? ' selected' : ''}>${esc(t.c || t.n)}</option>`).join('')}</select><button aria-label="Buscar">${ic('search')}</button></form>`;
}
function header(v) {
  const u = S.user;
  const a = (h, t, i) => `<a href="#${h}"${v === h ? ' class="cur"' : ''}>${i ? ic(i) : ''}${t}</a>`;
  const search = ['explorar', 'espaco', 'favoritos'].includes(v) && u?.role !== 'dono';
  let mid = search ? miniSearch() : '', right = '', menu, bottom;
  const initials = u ? esc(u.name.split(' ').map(p => p[0]).slice(0, 2).join('').toUpperCase()) : '';
  if (!u) {
    right = `<a class="ghost-link wide" href="#criar-conta" data-role="dono">Anuncie seu espaço</a>`;
    menu = `<a class="b" href="#entrar">Entrar</a><a href="#criar-conta">Cadastrar-se</a><hr><a href="#criar-conta" data-role="dono">Anuncie seu espaço</a><a href="#explorar">Explorar no mapa</a>`;
    bottom = a('inicio', 'Início', 'home') + a('explorar', 'Explorar', 'search') + a('entrar', 'Entrar', 'user');
  } else if (u.role === 'dono') {
    mid = `<nav class="tablinks">${a('painel', 'Painel')}${a('nova-midia', 'Cadastrar mídia')}${a('creditos', 'Créditos')}</nav>`;
    right = `<a class="cred-chip" href="#creditos" title="Saldo de créditos"><i class="coin sm"></i>${S.credits}<span class="lt"> créditos</span></a><a class="ghost-link wide" href="#explorar">Ver mapa</a>`;
    menu = `<p class="who"><b>${esc(u.name)}</b><br><span class="muted">Proprietário de espaço</span></p><hr><a href="#painel">Painel</a><a href="#nova-midia">Cadastrar mídia</a><a href="#creditos">Créditos</a><a href="#explorar">Ver no mapa</a><hr><button type="button" data-switch>Ver como anunciante</button><button type="button" data-logout>Sair</button>`;
    bottom = a('painel', 'Painel', 'grid') + a('nova-midia', 'Cadastrar', 'plus') + a('creditos', 'Créditos', 'coin') + a('explorar', 'Mapa', 'map');
  } else {
    menu = `<p class="who"><b>${esc(u.name)}</b><br><span class="muted">Anunciante</span></p><hr><a href="#explorar">Explorar no mapa</a><a href="#favoritos">Favoritos${S.favs.length ? ' (' + S.favs.length + ')' : ''}</a><hr><button type="button" data-switch>Ver como proprietário</button><button type="button" data-logout>Sair</button>`;
    bottom = a('explorar', 'Explorar', 'search') + a('favoritos', 'Favoritos', 'heart');
  }
  right += `<div class="menu"><button class="menubtn" id="avBtn" aria-label="Menu da conta" aria-expanded="false">${ic('menu')}<span class="av${u ? ' in' : ''}">${u ? initials : ic('user')}</span></button><div class="menu-pop" id="avPop">${menu}</div></div>`;
  $('top').innerHTML = `<div class="wrap nav"><a class="logo" href="${u ? (u.role === 'dono' ? '#painel' : '#explorar') : '#inicio'}">${markSvg}<span class="lt">Espaço Mídia</span></a><div class="nav-mid">${mid}</div><div class="nav-r">${right}</div></div><nav class="bottom-nav">${bottom}</nav>`;
  $('miniS')?.addEventListener('submit', ev => {
    ev.preventDefault();
    F.type = $('mst').value;
    pendingCity = $('msq').value;
    if (view === 'explorar') explore(); else go('explorar');
  });
}

/* ---------- roteamento ---------- */
const OWNER = ['painel', 'nova-midia', 'creditos'], AUTH = ['favoritos'];
let view = '', detId = null;
function route() {
  let v = location.hash.slice(1) || 'inicio';
  detId = null;
  if (v.startsWith('espaco-')) { detId = v.slice(7); v = 'espaco'; }
  if (!document.querySelector(`[data-view="${v}"]`)) v = 'inicio';
  if (OWNER.includes(v) && S.user?.role !== 'dono') { pendingRole = 'dono'; v = S.user ? 'explorar' : 'entrar'; }
  if (AUTH.includes(v) && !S.user) { pendingRole = 'anunciante'; v = 'entrar'; }
  if ((v === 'entrar' || v === 'criar-conta') && S.user) v = S.user.role === 'dono' ? 'painel' : 'explorar';
  const want = v === 'espaco' ? 'espaco-' + detId : v;
  if (location.hash && '#' + want !== location.hash) history.replaceState(null, '', '#' + want);
  const changed = want !== view;
  view = v === 'espaco' ? want : v;
  document.querySelectorAll('[data-view]').forEach(s => s.classList.toggle('on', s.dataset.view === v));
  $('foot').style.display = ['explorar', 'nova-midia'].includes(v) ? 'none' : '';
  document.body.classList.toggle('on-det', v === 'espaco');
  document.body.classList.toggle('on-wiz', v === 'nova-midia');
  document.body.classList.toggle('on-ex', v === 'explorar');
  header(v);
  ({inicio:home, entrar:loginV, 'criar-conta':signupV, explorar:explore, espaco:detail, favoritos:favs, painel:panel, 'nova-midia':newMedia, creditos:credits}[v] || (() => {}))(changed);
  if (changed && v !== 'explorar') scrollTo(0, 0);
  closeModal();
}
addEventListener('hashchange', route);
const go = h => { if (location.hash === '#' + h) route(); else location.hash = h; };

/* ---------- home ---------- */
let heroMap;
const catBtns = sel => `<button type="button" class="cat${!sel ? ' on' : ''}" data-cat="">${ic('todos')}Todos</button>` + TIPOS.map(t => `<button type="button" class="cat${sel === t.k ? ' on' : ''}" data-cat="${t.k}">${ic(t.k)}${esc(t.c || t.n)}</button>`).join('');
function row(title, list, attrs) {
  if (!list.length) return '';
  const id = 'tr' + hash(title);
  return `<section class="row"><div class="row-h"><h2>${esc(title)}</h2><div class="arrows"><a href="#explorar" ${attrs}>Ver no mapa</a><button type="button" data-scroll="${id}" data-dir="-1" aria-label="Anterior">${ic('left')}</button><button type="button" data-scroll="${id}" data-dir="1" aria-label="Próximo">${ic('right')}</button></div></div><div class="track" id="${id}">${list.map(card).join('')}</div></section>`;
}
function home() {
  const all = allPublic();
  $('homeCats').innerHTML = catBtns(null).replace('cat on', 'cat');
  $('rows').innerHTML =
    row('Em alta em Chapecó', all.filter(e => e.cidade === 'Chapecó'), 'data-city="Chapecó"') +
    row('Telões e painéis de LED', all.filter(e => e.tipo === 'led' || e.tipo === 'tv'), 'data-rec="digital"') +
    row('Outdoors à beira de rodovia', all.filter(e => e.rec.includes('rodovia')), 'data-rec="rodovia"') +
    row('Por até R$ 700 por mês', all.filter(e => e.preco <= 700).sort((a, b) => a.preco - b.preco), 'data-max="700"');
  if (!heroMap) {
    heroMap = baseMap($('heroMap'), {zoomControl:false, scrollWheelZoom:false, attributionControl:true});
    pinsLayer(heroMap, allPublic, e => go('espaco-' + e.id));
  }
  setTimeout(() => { heroMap.invalidateSize(); heroMap.fitBounds([[-27.45, -53.8], [-26.2, -50.9]], {paddingTopLeft:[innerWidth > 700 ? 380 : 0, 0]}); }, 0);
}
$('ht').innerHTML += TIPOS.map(t => `<option value="${t.k}">${esc(t.n)}</option>`).join('');
$('dlCidades').innerHTML = Object.keys(CIDADES).map(c => `<option value="${esc(c)}">`).join('');
$('heroSearch').addEventListener('submit', ev => {
  ev.preventDefault();
  F.type = $('ht').value; F.max = +$('hp').value || 0;
  pendingCity = $('hq').value;
  go('explorar');
});

/* ---------- login e cadastro ---------- */
let pendingRole = null, afterLogin = null;
function loginV() { if (pendingRole) $(pendingRole === 'dono' ? 'lr1' : 'lr2').checked = true; }
function signupV() { if (pendingRole) $(pendingRole === 'dono' ? 'sr1' : 'sr2').checked = true; syncRole(); }
function syncRole() {
  const dono = $('sr1').checked;
  $('gift').hidden = !dono;
  $('suBtn').textContent = dono ? 'Criar conta e ganhar 10 créditos' : 'Criar conta grátis';
}
document.querySelectorAll('[name=srole]').forEach(r => r.addEventListener('change', syncRole));
function enter(role, name, email, wa, city, fresh) {
  if (role === 'dono') {
    seedOwner(name, email, wa, city);
    if (fresh) { S.mine = []; S.credits = 10; S.ledger = [{d:dstr(today), t:'Créditos grátis de boas-vindas', v:10}]; }
  } else S.user = {name, email, wa, city, role};
  save();
  pendingRole = null;
  toast(role === 'dono' ? `Olá, ${name.split(' ')[0]}! Este é o seu painel.` : `Olá, ${name.split(' ')[0]}! Agora você vê o WhatsApp dos donos.`);
  if (afterLogin) { const id = afterLogin; afterLogin = null; go('espaco-' + id); return; }
  go(role === 'dono' ? 'painel' : 'explorar');
}
$('loginForm').addEventListener('submit', ev => {
  ev.preventDefault();
  const role = $('lr1').checked ? 'dono' : 'anunciante';
  const em = $('le').value;
  const nm = em.split('@')[0].replace(/[._]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  $('lp').value = '';
  enter(role, role === 'dono' ? 'Carlos Bertoldi' : nm || 'Anunciante', em, '', 'Chapecó');
});
$('signupForm').addEventListener('submit', ev => {
  ev.preventDefault();
  $('sp').value = '';
  enter($('sr1').checked ? 'dono' : 'anunciante', $('sn').value.trim(), $('se').value, $('sw').value, $('sc').value, true);
});
const demo = r => enter(r, r === 'dono' ? 'Carlos Bertoldi' : 'Juliana Menegatti', 'demo@exemplo.com', '49999110001', 'Chapecó');
document.querySelectorAll('[data-demo]').forEach(b => b.addEventListener('click', () => demo(b.dataset.demo)));
$('forgot').addEventListener('click', ev => { ev.preventDefault(); toast('Enviaríamos um link para o seu e-mail (protótipo).'); });

/* ---------- explorar ---------- */
const F = {type:'', max:0, recs:new Set(), sort:'rel', bounds:true, city:''};
let exMap, exPins, pendingCity = null, hlId = null;
const match = (e, f) => (!f.type || e.tipo === f.type) && (!f.max || e.preco <= f.max) && [...f.recs].every(r => e.rec.includes(r));
function filtered() {
  const l = allPublic().filter(e => match(e, F));
  if (F.sort === 'pa') l.sort((a, b) => a.preco - b.preco);
  if (F.sort === 'pd') l.sort((a, b) => b.preco - a.preco);
  return l;
}
function renderList() {
  let l = filtered();
  if (F.bounds && exMap && exMap.getSize().x > 0) { const b = exMap.getBounds(); l = l.filter(e => b.contains([e.lat, e.lng])); }
  $('exCount').textContent = l.length === 1 ? '1 espaço nesta área do mapa' : `${l.length} espaços nesta área do mapa`;
  $('exGrid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">${ic('search', 'big')}<h3>Nenhum espaço por aqui</h3><p>Afaste o mapa ou tire alguns filtros para ver mais opções.</p><button class="btn line" type="button" data-reset>Limpar filtros</button></div>`;
}
function refresh() {
  $('exCats').innerHTML = catBtns(F.type);
  const n = (F.max ? 1 : 0) + F.recs.size;
  $('filtN').hidden = !n; $('filtN').textContent = n;
  $('fSort').value = F.sort; $('fBounds').checked = F.bounds;
  exPins && exPins.draw();
  renderList();
}
function explore() {
  if (!exMap) {
    exMap = baseMap($('map'));
    exPins = pinsLayer(exMap, filtered, e => go('espaco-' + e.id));
    exMap.on('moveend', () => F.bounds && renderList());
  }
  setTimeout(() => {
    exMap.invalidateSize();
    if (pendingCity != null) {
      const c = cityKey(pendingCity);
      F.city = c || '';
      if ($('msq')) $('msq').value = F.city;
      if (c) exMap.setView(CIDADES[c], 12.5); else { exMap.fitBounds(OESTE); if (pendingCity) toast('Cidade não encontrada na região.'); }
      pendingCity = null;
    }
    refresh();
  }, 0);
  refresh();
}
function highlight(id) {
  hlId = id;
  document.querySelectorAll('.pin.hl,.lc.hl').forEach(x => x.classList.remove('hl'));
  document.querySelector(`.pin[data-pin="${CSS.escape(id || '')}"]`)?.classList.add('hl');
}
const resetF = () => { F.type = ''; F.max = 0; F.recs.clear(); F.city = ''; if ($('msq')) $('msq').value = ''; exMap && exMap.flyToBounds(OESTE, {duration:.6}); refresh(); };
$('fSort').addEventListener('change', e => { F.sort = e.target.value; renderList(); });
$('fBounds').addEventListener('change', e => { F.bounds = e.target.checked; renderList(); });
$('toggleView').addEventListener('click', () => {
  const m = $('exBody').classList.toggle('show-map');
  $('tvTxt').textContent = m ? 'Mostrar lista' : 'Mostrar mapa';
  $('tvIc').innerHTML = '<svg viewBox="0 0 24 24">' + ICON[m ? 'list' : 'map'] + '</svg>';
  if (m) setTimeout(() => exMap.invalidateSize(), 0); else renderList();
});
$('exGrid').addEventListener('mouseover', ev => { const c = ev.target.closest('.lc'); if (c && c.dataset.id !== hlId) highlight(c.dataset.id); });
$('exGrid').addEventListener('mouseleave', () => highlight(null));

/* filtros (janela) */
let D;
function filters() {
  D = {type:F.type, max:F.max, recs:new Set(F.recs)};
  const draw = () => {
    const n = allPublic().filter(e => match(e, D)).length;
    $('mBody').innerHTML = `<div class="m-head" id="mTitle">Filtros</div><div class="m-pad">
      <section><h3>Tipo de mídia</h3><div class="chipset">${[{k:'', n:'Todos'}].concat(TIPOS).map(t => `<button type="button" class="chip${D.type === t.k ? ' on' : ''}" data-dt="${t.k}">${esc(t.c || t.n)}</button>`).join('')}</div></section>
      <section><h3>Preço por mês</h3><div class="chipset">${[0, 500, 1000, 1500, 2500].map(p => `<button type="button" class="chip${D.max === p ? ' on' : ''}" data-dp="${p}">${p ? 'Até ' + brl(p) : 'Qualquer preço'}</button>`).join('')}</div></section>
      <section><h3>O que o espaço oferece</h3><div class="checks">${RECURSOS.map(r => `<label><input type="checkbox" data-dr="${r.k}"${D.recs.has(r.k) ? ' checked' : ''}>${esc(r.n)}</label>`).join('')}</div></section>
    </div><div class="m-foot"><button class="link" type="button" data-dclear>Limpar tudo</button><button class="btn dark" type="button" data-dapply>Mostrar ${n} ${n === 1 ? 'espaço' : 'espaços'}</button></div>`;
  };
  openModal('', 'wide');
  draw();
  $('mBody').onclick = ev => {
    const t = ev.target;
    if (t.dataset.dt !== undefined) { D.type = t.dataset.dt; draw(); }
    else if (t.dataset.dp !== undefined) { D.max = +t.dataset.dp; draw(); }
    else if (t.dataset.dr) { t.checked ? D.recs.add(t.dataset.dr) : D.recs.delete(t.dataset.dr); const bx = document.querySelector('.m-box'), y = bx.scrollTop; draw(); bx.scrollTop = y; }
    else if (t.closest('[data-dclear]')) { D = {type:'', max:0, recs:new Set()}; draw(); }
    else if (t.closest('[data-dapply]')) { F.type = D.type; F.max = D.max; F.recs = D.recs; closeModal(); refresh(); }
  };
}
$('filtBtn').addEventListener('click', filters);

/* ---------- página do espaço ---------- */
let detMap;
function bookCard(e) {
  const u = S.user;
  const own = u?.role === 'dono' && mineIds().has(e.id);
  const mins = [1, 2, 3, 6, 12].filter(n => n >= (parseInt(e.min) || 1));
  const months = [...Array(6)].map((_, i) => new Date(today.getFullYear(), today.getMonth() + 1 + i, 1));
  const num = String(e.wa || '').replace(/\D/g, '');
  const pretty = num.length >= 10 ? `(${num.slice(0, 2)}) ${num.slice(2, -4)}-${num.slice(-4)}` : num;
  let act;
  if (own) act = `<div class="lockbox">Este anúncio é seu. É assim que os anunciantes o veem.</div><button class="btn big" type="button" data-edit="${esc(e.id)}">Editar anúncio</button>`;
  else if (u) act = `<a class="btn wa big" id="waLink" href="#" target="_blank" rel="noopener" data-wa>${ic('chat')}Chamar no WhatsApp</a><p class="wa-num">WhatsApp do dono: ${esc(pretty)}</p>`;
  else act = `<div class="lockbox">Crie sua conta grátis para ver o WhatsApp do dono.</div><button class="btn big" type="button" data-lockreg="${esc(e.id)}">Criar conta e ver contato</button><p class="center small">Já tem conta? <button class="link small" type="button" data-locklog="${esc(e.id)}">Entrar</button></p>`;
  return `<div class="pr">${brl(e.preco)} <small>por mês</small></div>
    <div class="bk-box"><label><b>Início</b><select id="bkStart">${months.map(m => `<option>${esc(m.toLocaleDateString('pt-BR', {month:'long', year:'numeric'}))}</option>`).join('')}</select></label>
    <label><b>Período</b><select id="bkN">${mins.map(n => `<option value="${n}">${n} ${n === 1 ? 'mês' : 'meses'}</option>`).join('')}</select></label></div>
    ${act}
    <p class="note">Você combina tudo direto com o dono. Sem taxa do Espaço Mídia.</p>
    <div class="bk-sum"><div><span class="muted" id="bkCalc"></span><span id="bkSub"></span></div><div class="tot"><span>Total estimado</span><span id="bkTot"></span></div></div>`;
}
function bookCalc(e) {
  const n = +($('bkN')?.value || 1);
  $('bkCalc').textContent = `${brl(e.preco)} × ${n} ${n === 1 ? 'mês' : 'meses'}`;
  $('bkSub').textContent = brl(e.preco * n);
  $('bkTot').textContent = brl(e.preco * n);
  const w = $('waLink');
  if (w) {
    const msg = `Olá! Vi o espaço "${e.titulo}" no Espaço Mídia. Tenho interesse por ${n} ${n === 1 ? 'mês' : 'meses'} a partir de ${$('bkStart').value}. Está disponível?`;
    w.href = `https://wa.me/55${String(e.wa || '').replace(/\D/g, '')}?text=${encodeURIComponent(msg)}`;
  }
}
function detail() {
  const e = byId(detId);
  if (!e) { $('det').innerHTML = `<div class="empty">${ic('search', 'big')}<h3>Este espaço não está mais disponível</h3><p>Ele pode ter sido pausado pelo dono.</p><a class="btn" href="#explorar">Ver outros espaços</a></div>`; return; }
  const fav = S.favs.includes(e.id);
  const sh = shots(e);
  const has = RECURSOS.filter(r => e.rec.includes(r.k)), not = RECURSOS.filter(r => !e.rec.includes(r.k));
  const near = allPublic().filter(x => x.id !== e.id).map(x => [x, (x.lat - e.lat) ** 2 + (x.lng - e.lng) ** 2]).sort((a, b) => a[1] - b[1]).slice(0, 8).map(x => x[0]);
  const u = S.user, own = u?.role === 'dono' && mineIds().has(e.id);
  const mbtn = own ? `<button class="btn" type="button" data-edit="${esc(e.id)}">Editar</button>` : u ? `<a class="btn wa" href="#" data-wa id="waLink2" target="_blank" rel="noopener">WhatsApp</a>` : `<button class="btn" type="button" data-lockreg="${esc(e.id)}">Ver contato</button>`;
  $('det').innerHTML = `
    <div class="d-top"><h1>${esc(e.titulo)}</h1><div class="d-acts"><button type="button" data-share>${ic('share')}Compartilhar</button><button type="button" data-fav="${esc(e.id)}" class="${fav ? 'on' : ''}">${ic('heart')}Salvar</button></div></div>
    <div class="mosaic">${sh.map((s, i) => `<div data-gal="${i}">${s}</div>`).join('')}<button class="btn line all" type="button" data-gal="0">${ic('grid')}Mostrar todas as fotos</button></div>
    <div class="d-body">
      <div class="d-main">
        <section><h2>${esc(tipoN(e.tipo))} em ${esc(e.cidade)}</h2><p class="muted">${esc(e.dim)} · período mínimo de ${esc(e.min)}</p></section>
        <section class="d-host"><span class="av">${esc((e.dono || '?')[0])}</span><div><b>Anunciado por ${esc(e.dono)}</b><br><span class="muted small">Dono do espaço · responde pelo WhatsApp</span></div></section>
        ${has.length ? `<section class="hl3">${has.slice(0, 3).map(r => `<div>${ic(r.k)}<b>${esc(r.n)}</b><span>${esc(HL[r.k] || '')}</span></div>`).join('')}</section>` : ''}
        <section><p>${esc(e.desc)}</p></section>
        <section><h3>O que este espaço oferece</h3><div class="amen">${has.map(r => `<div>${ic(r.k)}${esc(r.n)}</div>`).join('')}${not.slice(0, Math.max(0, 8 - has.length)).map(r => `<div class="no">${ic(r.k)}${esc(r.n)}</div>`).join('')}</div></section>
        <section><h3>Onde fica</h3><div id="detMap"></div><p style="margin-top:14px"><b>${esc(e.end)}</b><br><span class="muted">${esc(e.cidade)}, Santa Catarina</span></p></section>
      </div>
      <aside class="book">${bookCard(e)}</aside>
    </div>
    ${near.length ? `<div class="more">${row('Outros espaços perto deste', near, `data-city="${esc(e.cidade)}"`)}</div>` : ''}
    <div class="mbar"><div><b>${brl(e.preco)}</b> <span class="muted">por mês</span><br><span class="small muted">${esc(e.cidade)}</span></div>${mbtn}</div>`;
  ['bkN', 'bkStart'].forEach(i => $(i)?.addEventListener('change', () => { bookCalc(e); if ($('waLink2')) $('waLink2').href = $('waLink').href; }));
  bookCalc(e);
  if ($('waLink2')) $('waLink2').href = $('waLink').href;
  if (detMap) detMap.remove();
  detMap = baseMap($('detMap'), {scrollWheelZoom:false});
  detMap.setView([e.lat, e.lng], 12.5);
  L.marker([e.lat, e.lng], {icon:L.divIcon({className:'pinw', html:`<div class="pin hl">${brl(e.preco)}</div>`, iconSize:[0,0]}), keyboard:false}).addTo(detMap);
}
function gallery(i) {
  const e = byId(detId);
  openModal(`<div class="gal">${shots(e).map((s, k) => `<div id="gp${k}">${s}</div>`).join('')}</div>`, 'wide');
  setTimeout(() => $('gp' + i)?.scrollIntoView({block:'start'}), 30);
}

/* ---------- janelas e avisos ---------- */
function openModal(html, cls) {
  $('mBody').innerHTML = html;
  $('mBody').onclick = null;
  document.querySelector('.m-box').className = 'm-box' + (cls ? ' ' + cls : '');
  $('modal').hidden = false;
  document.body.style.overflow = 'hidden';
  document.querySelector('.m-x').focus();
}
function closeModal() { $('modal').hidden = true; $('mBody').innerHTML = ''; document.body.style.overflow = ''; }
let tt;
function toast(t) { const el = $('toast'); el.textContent = t; el.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('on'), 3000); }
function ask(title, text, okLabel, onOk, danger) {
  openModal(`<div class="m-head" id="mTitle">${esc(title)}</div><div class="m-pad"><p>${text}</p></div><div class="m-foot"><button class="link" type="button" data-close>Cancelar</button><button class="btn${danger ? ' dark' : ''}" type="button" id="askOk">${esc(okLabel)}</button></div>`);
  $('askOk').onclick = () => { closeModal(); onOk(); };
}

/* ---------- favoritos ---------- */
function favs() {
  const l = S.favs.map(byId).filter(Boolean);
  $('favGrid').innerHTML = l.length ? l.map(card).join('') : `<div class="empty">${ic('heart', 'big')}<h3>Nenhum favorito ainda</h3><p>Toque no coração dos espaços que você quer comparar depois.</p><a class="btn" href="#explorar">Explorar espaços</a></div>`;
}

/* ---------- painel do proprietário ---------- */
let stF = '';
const actives = () => S.mine.filter(m => m.status === 'ativa').length;
const views = m => 300 + hash(m.id) % 900, clicks = m => 3 + hash(m.id + 'w') % 14;
function panel() {
  const u = S.user, a = actives();
  $('dHello').textContent = `Olá, ${u.name.split(' ')[0]}`;
  $('kCred').textContent = S.credits;
  $('kCredSub').textContent = S.credits >= 10 ? `dá para ${Math.floor(S.credits / 10)} ${S.credits >= 20 ? 'meses' : 'mês'} de mídia` : 'sem saldo para publicar';
  $('kAct').textContent = a;
  $('kActSub').textContent = `usam ${a * 10} créditos por mês`;
  const act = S.mine.filter(m => m.status === 'ativa');
  $('kViews').textContent = act.reduce((s, m) => s + views(m), 0).toLocaleString('pt-BR');
  $('kWa').textContent = act.reduce((s, m) => s + clicks(m), 0);
  const after = S.credits + 10 - a * 10;
  $('renew').className = 'renew' + (after < 0 ? ' warn' : '');
  $('renew').innerHTML = `${ic('coin')}<span>Renovação em <b>${dstr(nextRenew)}</b>: +10 grátis − ${a * 10} das mídias ativas = <b>${after} créditos</b>${after < 0 ? '. Falta saldo: compre créditos ou pause uma mídia.' : ''}</span>${after < 0 ? '<a href="#creditos">Comprar créditos</a>' : ''}`;
  const cnt = k => S.mine.filter(m => !k || m.status === k).length;
  $('stTabs').innerHTML = [['', 'Todos'], ['ativa', 'Ativas'], ['pausada', 'Pausadas'], ['rascunho', 'Rascunhos']].map(([k, n]) => `<button type="button" class="${stF === k ? 'on' : ''}" data-stf="${k}">${n} (${cnt(k)})</button>`).join('');
  const list = S.mine.filter(m => !stF || m.status === stF);
  $('myList').innerHTML = !S.mine.length
    ? `<div class="empty">${ic('outdoor', 'big')}<h3>Cadastre sua primeira mídia</h3><p>Você tem ${S.credits} créditos: dá para deixar uma mídia no ar por um mês sem pagar nada.</p><a class="btn" href="#nova-midia">Cadastrar mídia</a></div>`
    : !list.length ? `<p class="muted" style="padding:24px 0">Nenhuma mídia nesta lista.</p>`
    : `<div class="mine">${list.map(m => {
      const lab = {ativa:'Ativa', pausada:'Pausada', rascunho:'Rascunho'}[m.status];
      const main = m.status === 'ativa'
        ? `<button class="btn line sm" data-act="pause" data-id="${esc(m.id)}">Pausar</button>`
        : `<button class="btn sm" data-act="pub" data-id="${esc(m.id)}">${m.status === 'pausada' && m.paid === curM ? 'Reativar' : 'Publicar · 10 créditos'}</button>`;
      return `<div class="mi"><div class="ph" data-act="see" data-id="${esc(m.id)}">${cover(m)}</div>
        <div><span class="st ${m.status}">${lab}</span><h3>${esc(m.titulo || 'Sem título')}</h3>
        <div class="meta"><span>${esc(tipoN(m.tipo))} · ${esc(m.cidade)}</span><span><b>${brl(m.preco)}</b> por mês</span>${m.status === 'ativa' ? `<span><b>${views(m)}</b> visualizações</span><span><b>${clicks(m)}</b> cliques no WhatsApp</span>` : ''}</div></div>
        <div class="mi-act">${main}<button class="btn line sm" data-act="edit" data-id="${esc(m.id)}">Editar</button>${m.status === 'ativa' ? `<button class="btn line sm" data-act="see" data-id="${esc(m.id)}">Ver anúncio</button>` : `<button class="btn line sm" data-act="del" data-id="${esc(m.id)}">Excluir</button>`}</div></div>`;
    }).join('')}</div>`;
}
$('stTabs').addEventListener('click', ev => { const b = ev.target.closest('[data-stf]'); if (b) { stF = b.dataset.stf; panel(); } });
function charge(m, label) {
  if (S.credits < 10) { needCredits(); return false; }
  S.credits -= 10;
  S.ledger.push({d:dstr(today), t:label + ': ' + (m.titulo || 'mídia'), v:-10});
  m.paid = curM;
  return true;
}
function publish(m) {
  if (m.status === 'pausada' && m.paid === curM) { m.status = 'ativa'; S.ledger.push({d:dstr(today), t:'Reativou: ' + m.titulo, v:0}); save(); toast('Mídia reativada. Ela já estava paga neste mês.'); route(); return; }
  if (!charge(m, 'Publicou')) return;
  m.status = 'ativa'; save(); toast('Mídia publicada! Ela já aparece no mapa.'); route();
}
$('myList').addEventListener('click', ev => {
  const b = ev.target.closest('[data-act]'); if (!b) return;
  const m = S.mine.find(x => x.id === b.dataset.id); if (!m) return;
  const act = b.dataset.act;
  if (act === 'pause') ask('Pausar esta mídia?', `<b>${esc(m.titulo)}</b> sai do mapa agora e não é renovada em ${dstr(nextRenew)}. Os créditos deste mês não voltam, mas você pode reativar sem custo até o fim do mês.`, 'Pausar mídia', () => { m.status = 'pausada'; S.ledger.push({d:dstr(today), t:'Pausou: ' + m.titulo, v:0}); save(); toast('Mídia pausada.'); route(); });
  if (act === 'pub') {
    if (m.status === 'pausada' && m.paid === curM) return publish(m);
    ask('Publicar esta mídia?', `Serão usados <b>10 créditos</b> para deixar <b>${esc(m.titulo)}</b> no ar até ${dstr(new Date(nextRenew - 864e5))}. Seu saldo é de ${S.credits} créditos.`, 'Publicar por 10 créditos', () => publish(m));
  }
  if (act === 'edit') { editId = m.id; go('nova-midia'); }
  if (act === 'see') go('espaco-' + m.id);
  if (act === 'del') ask('Excluir esta mídia?', `<b>${esc(m.titulo || 'Rascunho')}</b> será apagada. Isso não pode ser desfeito.`, 'Excluir', () => { S.mine = S.mine.filter(x => x !== m); save(); toast('Mídia excluída.'); route(); }, true);
});

/* ---------- créditos ---------- */
const PACKS = [{c:10, p:'19,90'}, {c:30, p:'49,90', best:1}, {c:60, p:'89,90'}, {c:120, p:'159,90'}];
const packHTML = () => PACKS.map(k => `<div class="pack${k.best ? ' best' : ''}">${k.best ? '<span class="badge2">Mais escolhido</span>' : ''}<b>${k.c}</b><span>créditos · ${k.c / 10} ${k.c === 10 ? 'mês' : 'meses'} de mídia</span><span class="pp">R$ ${k.p}</span><button class="btn${k.best ? '' : ' line'}" type="button" data-buy="${k.c}" data-price="${k.p}">Comprar</button></div>`).join('');
function needCredits() {
  openModal(`<div class="m-head" id="mTitle">Faltam créditos</div><div class="m-pad"><p>Você tem <b>${S.credits} créditos</b> e cada mídia ativa usa 10 por mês. Escolha um pacote para publicar.</p><div class="packs" style="grid-template-columns:1fr 1fr;margin-top:12px">${packHTML()}</div><p class="muted small">Preços de exemplo. Pagamento simulado neste protótipo.</p></div>`);
}
function buy(c, p) {
  openModal(`<div class="m-head" id="mTitle">Confirmar compra</div><div class="m-pad"><div class="costbox"><div class="hc-row"><span>Pacote</span><b>${c} créditos</b></div><div class="hc-row"><span>Saldo depois</span><b>${S.credits + c} créditos</b></div><div class="hc-row tot"><span>Total</span><b>R$ ${esc(p)}</b></div></div><button class="btn big" type="button" id="payBtn">Pagar com Pix</button><p class="muted small center">Pagamento simulado: nenhum valor é cobrado.</p></div>`);
  $('payBtn').onclick = () => {
    S.credits += c; S.ledger.push({d:dstr(today), t:`Compra: pacote de ${c} créditos`, v:c}); save();
    closeModal(); toast(`${c} créditos adicionados. Saldo: ${S.credits}.`);
    if (view === 'nova-midia') { header('nova-midia'); costBox(); } else route();
  };
}
function credits() {
  $('cBal').textContent = S.credits;
  const a = actives();
  $('cCover').innerHTML = `${a} ${a === 1 ? 'mídia ativa' : 'mídias ativas'}. Na renovação de <b>${dstr(nextRenew)}</b>: +10 grátis − ${a * 10} = <b>${S.credits + 10 - a * 10} créditos</b>.`;
  $('packs').innerHTML = packHTML();
  $('ledger').innerHTML = S.ledger.slice().reverse().map(l => `<tr><td>${esc(l.d)}</td><td>${esc(l.t)}</td><td class="r ${l.v > 0 ? 'pos' : l.v < 0 ? 'neg' : ''}">${l.v > 0 ? '+' : ''}${l.v || '—'}</td></tr>`).join('');
}

/* ---------- cadastro de mídia (passo a passo) ---------- */
let editId = null, pickMap, pickPin, M, step = 1;
const STEPS = 6;
$('mType').innerHTML = TIPOS.map(t => `<input type="radio" name="mtipo" id="mt-${t.k}" value="${t.k}"><label for="mt-${t.k}">${ic(t.k)}<span>${esc(t.n)}<br><small class="muted" style="font-weight:400">${esc(TDESC[t.k])}</small></span></label>`).join('');
$('mFeats').innerHTML = RECURSOS.map(r => `<input type="checkbox" id="mf-${r.k}" value="${r.k}"><label for="mf-${r.k}">${ic(r.k)}${esc(r.n)}</label>`).join('');
$('prog').innerHTML = '<i></i>'.repeat(STEPS);
function newMedia(changed) {
  if (!changed) return;
  const m = editId ? S.mine.find(x => x.id === editId) : null;
  M = m ? {...m, rec:[...m.rec], fotos:[...(m.fotos || [])]} : {id:'m' + Date.now(), tipo:'', titulo:'', desc:'', dim:'', preco:'', min:'1 mês', cidade:S.user.city || '', end:'', lat:null, lng:null, rec:[], fotos:[], wa:S.user.wa || '', dono:S.user.name, status:'novo'};
  document.querySelectorAll('[name=mtipo]').forEach(r => r.checked = r.value === M.tipo);
  $('mT').value = M.titulo; $('mD').value = M.desc; $('mDim').value = M.dim; $('mP').value = M.preco; $('mMin').value = M.min;
  $('mC').value = M.cidade; $('mE').value = M.end; $('mW').value = M.wa;
  RECURSOS.forEach(r => $('mf-' + r.k).checked = M.rec.includes(r.k));
  if (pickPin) { pickPin.remove(); pickPin = null; }
  thumbs();
  setStep(m ? 6 : 1);
}
function setStep(n) {
  step = n;
  document.querySelectorAll('.step').forEach(s => s.classList.toggle('on', +s.dataset.step === n));
  document.querySelectorAll('#prog i').forEach((x, i) => x.classList.toggle('done', i < n));
  $('wStep').textContent = `Passo ${n} de ${STEPS}`;
  $('wBack').textContent = n === 1 ? 'Cancelar' : 'Voltar';
  $('wNext').hidden = n === STEPS;
  $('nmErr').textContent = '';
  if (n === 2) {
    if (!pickMap) { pickMap = baseMap($('pickMap')); pickMap.on('click', ev => setPin(ev.latlng.lat, ev.latlng.lng)); }
    setTimeout(() => {
      pickMap.invalidateSize();
      if (M.lat) { setPin(M.lat, M.lng); pickMap.setView([M.lat, M.lng], 15); }
      else { const c = cityKey($('mC').value); c ? pickMap.setView(CIDADES[c], 13) : pickMap.fitBounds(OESTE); }
    }, 0);
  }
  if (n === STEPS) { preview(); costBox(); }
  scrollTo(0, 0);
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
function check(n) {
  readForm();
  const miss = {
    1:[!M.tipo && 'escolha o tipo de mídia'],
    2:[!M.cidade && 'cidade', !M.end && 'endereço', M.cidade && !cityKey(M.cidade) && !M.lat && 'marque o ponto no mapa'],
    3:[!M.titulo && 'título', !M.preco && 'preço por mês']
  }[n]?.filter(Boolean) || [];
  $('nmErr').textContent = miss.length ? 'Falta: ' + miss.join(', ') + '.' : '';
  return !miss.length;
}
function preview() {
  readForm();
  $('preview').innerHTML = card({...M, tipo:M.tipo || 'outdoor', titulo:M.titulo || 'Título do anúncio', cidade:M.cidade || 'Cidade', dim:M.dim || 'Medidas', preco:+M.preco || 0});
}
function costBox() {
  const m = editId && S.mine.find(x => x.id === editId);
  const free = m && m.status !== 'rascunho';
  $('nmBal').textContent = S.credits;
  $('nmAfter').textContent = free ? S.credits : S.credits - 10;
  $('cLbl').textContent = free ? 'Editar mídia publicada' : 'Publicar por 1 mês';
  $('cVal').textContent = free ? 'sem custo' : '10 créditos';
  $('pubBtn').textContent = free ? 'Salvar alterações' : (S.credits >= 10 ? 'Publicar por 10 créditos' : 'Comprar créditos para publicar');
  $('draftBtn').hidden = !!free;
}
function thumbs() {
  $('thumbs').innerHTML = M.fotos.map((f, i) => `<div><img src="${esc(f)}" alt="Foto ${i + 1}">${i === 0 ? '<span class="cap">Capa</span>' : ''}<button type="button" data-rm="${i}" aria-label="Remover foto">${ic('close')}</button></div>`).join('');
}
$('wNext').addEventListener('click', () => { if (check(step)) setStep(step + 1); });
$('wBack').addEventListener('click', () => { if (step === 1) { editId = null; go('painel'); } else setStep(step - 1); });
$('mediaForm').addEventListener('input', readForm);
$('mediaForm').addEventListener('submit', ev => ev.preventDefault());
$('mediaForm').addEventListener('click', ev => { const g = ev.target.closest('[data-goto]'); if (g) setStep(+g.dataset.goto); });
$('mC').addEventListener('change', () => { const c = cityKey($('mC').value); if (c && pickMap && !M.lat) pickMap.setView(CIDADES[c], 13); });
function addFiles(files) {
  [...files].filter(f => f.type.startsWith('image/')).slice(0, 8 - M.fotos.length).forEach(f => M.fotos.push(URL.createObjectURL(f)));
  thumbs();
}
$('mF').addEventListener('change', e => { addFiles(e.target.files); e.target.value = ''; });
const drop = $('drop');
['dragenter', 'dragover'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.add('over'); }));
['dragleave', 'drop'].forEach(t => drop.addEventListener(t, e => { e.preventDefault(); drop.classList.remove('over'); }));
drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
$('thumbs').addEventListener('click', e => { const b = e.target.closest('[data-rm]'); if (b) { M.fotos.splice(+b.dataset.rm, 1); thumbs(); } });
function commit(status) {
  readForm();
  if (!M.lat) { const c = cityKey(M.cidade); if (c) { M.lat = CIDADES[c][0] + (Math.random() - .5) * .01; M.lng = CIDADES[c][1] + (Math.random() - .5) * .01; } }
  const rec = {...M, preco:+M.preco || 0, status};
  const i = S.mine.findIndex(x => x.id === M.id);
  if (i >= 0) S.mine[i] = rec; else S.mine.unshift(rec);
  return rec;
}
$('pubBtn').addEventListener('click', () => {
  for (const n of [1, 2, 3]) if (!check(n)) { setStep(n); check(n); return; }
  if (!M.wa) { $('nmErr').textContent = 'Falta: WhatsApp que recebe os interessados.'; return; }
  const old = editId && S.mine.find(x => x.id === editId);
  if (old && old.status !== 'rascunho') { commit(old.status); save(); toast('Alterações salvas.'); editId = null; go('painel'); return; }
  if (S.credits < 10) { needCredits(); return; }
  const rec = commit('rascunho');
  charge(rec, 'Publicou'); rec.status = 'ativa';
  save(); editId = null; toast('Mídia publicada! Ela já aparece no mapa.'); go('painel');
});
$('draftBtn').addEventListener('click', () => { readForm(); if (!M.titulo) { setStep(3); $('nmErr').textContent = 'Dê um título para salvar o rascunho.'; return; } commit('rascunho'); save(); editId = null; toast('Rascunho salvo.'); go('painel'); });

/* ---------- cliques gerais ---------- */
document.addEventListener('click', ev => {
  const t = ev.target;
  const fav = t.closest('[data-fav]');
  if (fav) {
    ev.preventDefault(); ev.stopPropagation();
    if (!S.user) { pendingRole = 'anunciante'; toast('Crie sua conta para salvar favoritos.'); go('criar-conta'); return; }
    const id = fav.dataset.fav;
    S.favs = S.favs.includes(id) ? S.favs.filter(x => x !== id) : S.favs.concat(id);
    save();
    document.querySelectorAll(`[data-fav="${CSS.escape(id)}"]`).forEach(b => b.classList.toggle('on', S.favs.includes(id)));
    toast(S.favs.includes(id) ? 'Salvo nos favoritos.' : 'Removido dos favoritos.');
    if (view === 'favoritos') favs();
    return;
  }
  const lc = t.closest('.lc');
  if (lc && !t.closest('#preview')) { go('espaco-' + lc.dataset.id); return; }
  if (t.closest('[data-close]')) { closeModal(); return; }
  const cat = t.closest('[data-cat]');
  if (cat) { F.type = cat.dataset.cat; if (view === 'explorar') refresh(); else go('explorar'); return; }
  const sc = t.closest('[data-scroll]');
  if (sc) { const tr = $(sc.dataset.scroll); tr.scrollBy({left:tr.clientWidth * .9 * +sc.dataset.dir, behavior:'smooth'}); return; }
  const g = t.closest('[data-gal]');
  if (g && view.startsWith('espaco-')) { gallery(+g.dataset.gal); return; }
  if (t.closest('[data-share]')) { navigator.clipboard?.writeText(location.href).then(() => toast('Link copiado.'), () => toast('Copie o link na barra de endereço.')); return; }
  const ed = t.closest('[data-edit]');
  if (ed) { editId = ed.dataset.edit; go('nova-midia'); return; }
  const lr = t.closest('[data-lockreg]'), ll = t.closest('[data-locklog]');
  if (lr || ll) { afterLogin = (lr || ll).dataset.lockreg || (lr || ll).dataset.locklog; pendingRole = 'anunciante'; go(lr ? 'criar-conta' : 'entrar'); return; }
  const role = t.closest('[data-role]');
  if (role) pendingRole = role.dataset.role;
  const a = t.closest('a[href="#explorar"]');
  if (a && (a.dataset.city || a.dataset.rec || a.dataset.max)) {
    F.type = ''; F.recs = new Set(a.dataset.rec ? [a.dataset.rec] : []); F.max = +a.dataset.max || 0;
    pendingCity = a.dataset.city || '';
  }
  if (t.closest('[data-reset]')) resetF();
  const by = t.closest('[data-buy]');
  if (by) { buy(+by.dataset.buy, by.dataset.price); return; }
  if (t.closest('[data-wa]')) toast('Abrindo o WhatsApp…');
  if (t.closest('#avBtn')) { const p = $('avPop'); p.classList.toggle('open'); $('avBtn').setAttribute('aria-expanded', p.classList.contains('open')); return; }
  if (t.closest('[data-logout]')) { S.user = null; save(); toast('Você saiu da conta.'); go('inicio'); return; }
  if (t.closest('[data-switch]')) { demo(S.user.role === 'dono' ? 'anunciante' : 'dono'); return; }
  $('avPop')?.classList.remove('open');
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (!$('modal').hidden) closeModal(); $('avPop')?.classList.remove('open'); }
  if (e.key === 'Enter' && e.target.classList?.contains('lc')) go('espaco-' + e.target.dataset.id);
});

hydrate(document);
route();
}
