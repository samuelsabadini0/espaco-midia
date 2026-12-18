// Listas fixas do site: tipos de mídia, recursos e cidades atendidas.
// O servidor usa as mesmas listas em src/catalogo.mts: ao mudar uma, mude a outra.
window.TIPOS = [
  {k:'outdoor', n:'Outdoor'},
  {k:'led', n:'Telão LED'},
  {k:'tv', n:'TV indoor'},
  {k:'frontlight', n:'Front-light'},
  {k:'empena', n:'Fachada'},
  {k:'outro', n:'Muro e outros'}
];

window.RECURSOS = [
  {k:'ilum', n:'Iluminação noturna'},
  {k:'digital', n:'Digital / LED'},
  {k:'dupla', n:'Face dupla'},
  {k:'fluxo', n:'Alto fluxo de veículos'},
  {k:'pedestre', n:'Alto fluxo de pedestres'},
  {k:'semaforo', n:'Perto de semáforo'},
  {k:'rodovia', n:'À beira de rodovia'},
  {k:'impressao', n:'Impressão inclusa'},
  {k:'instalacao', n:'Instalação inclusa'},
  {k:'alvara', n:'Alvará em dia'},
  {k:'audio', n:'Com áudio'},
  {k:'relatorio', n:'Relatório de exibição'}
];

window.CIDADES = {
  'Chapecó':[-27.1004,-52.6152],
  'Xanxerê':[-26.8770,-52.4045],
  'Xaxim':[-26.9617,-52.5347],
  'Concórdia':[-27.2335,-52.0260],
  'São Miguel do Oeste':[-26.7254,-53.5185],
  'Pinhalzinho':[-26.8481,-52.9913],
  'Maravilha':[-26.7656,-53.1737],
  'Joaçaba':[-27.1782,-51.5051],
  'Videira':[-27.0086,-51.1543],
  'Caçador':[-26.7753,-51.0150],
  'Campos Novos':[-27.4014,-51.2250],
  'Seara':[-27.1564,-52.3105],
  'Palmitos':[-27.0702,-53.1586],
  'Itapiranga':[-27.1696,-53.7125],
  'Dionísio Cerqueira':[-26.2550,-53.6400],
  'Abelardo Luz':[-26.5650,-52.3280],
  'Quilombo':[-26.7264,-52.7206],
  'São Lourenço do Oeste':[-26.3590,-52.8510]
};

// os espaços vêm da API (/api/espacos)
