// Dados de exemplo (protótipo): espaços, cidades e tipos fictícios
window.TIPOS = [
  {k:'outdoor', n:'Outdoor'},
  {k:'led', n:'Painel LED / Telão', c:'Telão LED'},
  {k:'tv', n:'TV indoor'},
  {k:'frontlight', n:'Front-light'},
  {k:'empena', n:'Empena / Fachada', c:'Fachada'},
  {k:'outro', n:'Outro espaço', c:'Outros'}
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

window.ESPACOS = [
  {id:'e1', tipo:'outdoor', titulo:'Outdoor na Av. Getúlio Vargas', cidade:'Chapecó', end:'Av. Getúlio Dorneles Vargas, 1450 N', lat:-27.0880, lng:-52.6120, preco:1200, dim:'9 × 3 m', min:'1 mês', rec:['ilum','fluxo','semaforo','alvara'], dono:'Carlos Bertoldi', wa:'49999110001', desc:'Ponto em frente ao semáforo mais movimentado do centro. Visível para quem desce a avenida no sentido bairro–centro. Lona trocada a cada contrato.'},
  {id:'e2', tipo:'led', titulo:'Telão LED no trevo da BR-282', cidade:'Chapecó', end:'Trevo de acesso pela BR-282', lat:-27.1300, lng:-52.6650, preco:2400, dim:'6 × 4 m · inserção de 15 s', min:'1 mês', rec:['digital','ilum','fluxo','rodovia','relatorio'], dono:'Painéis Oeste', wa:'49999110002', desc:'Painel digital com 1.200 exibições por dia, das 6h às 24h. Até 10 anunciantes em rodízio. Enviamos relatório mensal de exibição.'},
  {id:'e3', tipo:'tv', titulo:'TVs no Shopping Pátio Chapecó', cidade:'Chapecó', end:'Praça de alimentação, piso 2', lat:-27.1120, lng:-52.5980, preco:650, dim:'4 TVs de 55"', min:'3 meses', rec:['digital','pedestre','audio','relatorio'], dono:'Ana Ritter', wa:'49999110003', desc:'Quatro TVs na praça de alimentação, com vídeo de 30 s em loop junto com a programação do shopping.'},
  {id:'e4', tipo:'frontlight', titulo:'Front-light na Marechal Bormann', cidade:'Chapecó', end:'Rua Marechal Bormann, 800', lat:-27.1040, lng:-52.6400, preco:1500, dim:'8 × 3 m', min:'2 meses', rec:['ilum','fluxo','instalacao'], dono:'Carlos Bertoldi', wa:'49999110001', desc:'Iluminação frontal com refletores de LED. Instalação da lona por nossa conta.'},
  {id:'e5', tipo:'outdoor', titulo:'Outdoor na entrada de Xanxerê', cidade:'Xanxerê', end:'BR-282, km 512', lat:-26.8840, lng:-52.4220, preco:900, dim:'9 × 3 m', min:'1 mês', rec:['rodovia','fluxo','dupla'], dono:'Família Zanella', wa:'49999110004', desc:'Terreno próprio na chegada da cidade, com face dupla: quem entra e quem sai de Xanxerê.'},
  {id:'e6', tipo:'empena', titulo:'Empena de prédio no centro de Xaxim', cidade:'Xaxim', end:'Rua Rui Barbosa, 210', lat:-26.9602, lng:-52.5360, preco:1800, dim:'12 × 18 m', min:'6 meses', rec:['pedestre','fluxo','alvara'], dono:'Edifício Primavera', wa:'49999110005', desc:'Lateral inteira de prédio de 8 andares, visível da praça central e da avenida principal.'},
  {id:'e7', tipo:'led', titulo:'Painel LED na Rua Leoberto Leal', cidade:'Concórdia', end:'Rua Leoberto Leal, 1020', lat:-27.2312, lng:-52.0246, preco:1900, dim:'5 × 3 m · inserção de 10 s', min:'1 mês', rec:['digital','ilum','pedestre','semaforo','relatorio'], dono:'Concórdia Mídia', wa:'49999110006', desc:'Painel na esquina mais movimentada do comércio de Concórdia.'},
  {id:'e8', tipo:'outdoor', titulo:'Outdoor na SC-283', cidade:'Concórdia', end:'SC-283, saída para Seara', lat:-27.2205, lng:-52.0480, preco:750, dim:'9 × 3 m', min:'1 mês', rec:['rodovia','fluxo'], dono:'Ivo Schneider', wa:'49999110007', desc:'Terreno às margens da SC-283, com boa visibilidade nos dois sentidos.'},
  {id:'e9', tipo:'outdoor', titulo:'Outdoor na Av. Willy Barth', cidade:'São Miguel do Oeste', end:'Av. Willy Barth, 2300', lat:-26.7290, lng:-53.5150, preco:850, dim:'9 × 3 m', min:'1 mês', rec:['ilum','fluxo','alvara'], dono:'Marli Kunz', wa:'49999110008', desc:'Avenida principal da cidade, em frente a posto de combustível.'},
  {id:'e10', tipo:'tv', titulo:'TV em academia', cidade:'São Miguel do Oeste', end:'Rua Duque de Caxias, 455', lat:-26.7222, lng:-53.5210, preco:280, dim:'2 TVs de 50"', min:'1 mês', rec:['digital','pedestre'], dono:'Academia Corpo Ativo', wa:'49999110009', desc:'Público de 600 alunos por mês. TVs na recepção e na área de musculação.'},
  {id:'e11', tipo:'frontlight', titulo:'Front-light na Av. Brasília', cidade:'Pinhalzinho', end:'Av. Brasília, 1700', lat:-26.8500, lng:-52.9880, preco:700, dim:'6 × 3 m', min:'2 meses', rec:['ilum','fluxo','impressao'], dono:'Rogério Lazzari', wa:'49999110010', desc:'Placa iluminada com impressão da lona inclusa no primeiro contrato.'},
  {id:'e12', tipo:'outdoor', titulo:'Outdoor no trevo de Maravilha', cidade:'Maravilha', end:'Trevo da BR-282', lat:-26.7700, lng:-53.1800, preco:800, dim:'9 × 3 m', min:'1 mês', rec:['rodovia','fluxo','dupla','ilum'], dono:'Neusa Fritzen', wa:'49999110011', desc:'Face dupla no trevo de acesso, com refletores.'},
  {id:'e13', tipo:'led', titulo:'Telão na Praça da Matriz', cidade:'Joaçaba', end:'Praça Adolfo Konder', lat:-27.1770, lng:-51.5040, preco:1600, dim:'4 × 3 m · inserção de 15 s', min:'1 mês', rec:['digital','pedestre','ilum','relatorio'], dono:'Vale Mídia', wa:'49999110012', desc:'Telão na praça central, com eventos e grande circulação no fim de semana.'},
  {id:'e14', tipo:'outdoor', titulo:'Outdoor na Rua XV de Novembro', cidade:'Videira', end:'Rua XV de Novembro, 900', lat:-27.0070, lng:-51.1510, preco:780, dim:'9 × 3 m', min:'1 mês', rec:['fluxo','semaforo','alvara'], dono:'Paulo Dal Bó', wa:'49999110013', desc:'Ponto no cruzamento com sinaleira, no centro de Videira.'},
  {id:'e15', tipo:'empena', titulo:'Fachada de supermercado', cidade:'Caçador', end:'Av. Barão do Rio Branco, 300', lat:-26.7760, lng:-51.0180, preco:1100, dim:'15 × 4 m', min:'3 meses', rec:['pedestre','fluxo','ilum','instalacao'], dono:'Mercado Bom Preço', wa:'49999110014', desc:'Faixa superior da fachada, de frente para o estacionamento e a avenida.'},
  {id:'e16', tipo:'outro', titulo:'Muro de 30 m para pintura', cidade:'Campos Novos', end:'Rua Expedicionário João Batista, 120', lat:-27.4000, lng:-51.2230, preco:450, dim:'30 × 2,5 m', min:'6 meses', rec:['fluxo','pedestre'], dono:'Lourdes Bassani', wa:'49999110015', desc:'Muro de esquina para pintura de marca. Pintura por conta do anunciante.'},
  {id:'e17', tipo:'outdoor', titulo:'Outdoor na entrada de Seara', cidade:'Seara', end:'SC-283, km 40', lat:-27.1600, lng:-52.3000, preco:650, dim:'9 × 3 m', min:'1 mês', rec:['rodovia','fluxo'], dono:'Ivo Schneider', wa:'49999110007', desc:'Primeira placa de quem chega a Seara vindo de Concórdia.'},
  {id:'e18', tipo:'tv', titulo:'TVs em rede de farmácias', cidade:'Palmitos', end:'3 lojas no centro', lat:-27.0690, lng:-53.1560, preco:420, dim:'3 TVs de 43"', min:'2 meses', rec:['digital','pedestre','relatorio'], dono:'Farmácias Saúde+', wa:'49999110016', desc:'Uma TV em cada loja, no balcão de atendimento.'},
  {id:'e19', tipo:'outdoor', titulo:'Outdoor na Av. Uruguai', cidade:'Itapiranga', end:'Av. Uruguai, 400', lat:-27.1680, lng:-53.7100, preco:600, dim:'9 × 3 m', min:'1 mês', rec:['fluxo','ilum'], dono:'Gerson Hoffmann', wa:'49999110017', desc:'Ponto central, perto do acesso à balsa.'},
  {id:'e20', tipo:'led', titulo:'Painel LED na Av. Getúlio Vargas', cidade:'São Lourenço do Oeste', end:'Av. Getúlio Vargas, 600', lat:-26.3600, lng:-52.8500, preco:1300, dim:'4 × 2 m · inserção de 10 s', min:'1 mês', rec:['digital','ilum','semaforo'], dono:'Sul Painéis', wa:'49999110018', desc:'Painel na avenida principal, ao lado da prefeitura.'},
  {id:'e21', tipo:'outdoor', titulo:'Outdoor na BR-163', cidade:'Dionísio Cerqueira', end:'BR-163, perto da aduana', lat:-26.2600, lng:-53.6380, preco:700, dim:'9 × 3 m', min:'1 mês', rec:['rodovia','fluxo'], dono:'Tânia Lopes', wa:'49999110019', desc:'Fluxo de caminhões e turistas na fronteira com a Argentina.'},
  {id:'e22', tipo:'frontlight', titulo:'Front-light na Av. Brasil', cidade:'Abelardo Luz', end:'Av. Brasil, 1100', lat:-26.5660, lng:-52.3300, preco:550, dim:'6 × 3 m', min:'2 meses', rec:['ilum','fluxo'], dono:'Família Zanella', wa:'49999110004', desc:'Placa iluminada no centro da cidade.'}
];
