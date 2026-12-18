// Listas fixas do negócio. O site usa as mesmas listas em public/data.js:
// ao mudar uma, mude a outra (PENDENTE: gerar uma a partir da outra).

export const TIPOS = ['outdoor', 'led', 'tv', 'frontlight', 'empena', 'outro'] as const;

export const RECURSOS = ['ilum', 'digital', 'dupla', 'fluxo', 'pedestre', 'semaforo', 'rodovia',
  'impressao', 'instalacao', 'alvara', 'audio', 'relatorio'] as const;

export const CIDADES = ['Chapecó', 'Xanxerê', 'Xaxim', 'Concórdia', 'São Miguel do Oeste', 'Pinhalzinho',
  'Maravilha', 'Joaçaba', 'Videira', 'Caçador', 'Campos Novos', 'Seara', 'Palmitos', 'Itapiranga',
  'Dionísio Cerqueira', 'Abelardo Luz', 'Quilombo', 'São Lourenço do Oeste'] as const;

// regra de créditos: 10 por mídia a cada 30 dias; 10 grátis para quem cadastra o primeiro espaço
export const CUSTO_MIDIA = 10;
export const PERIODO_DIAS = 30;
export const CREDITOS_BOAS_VINDAS = 10;

// pacotes à venda (compra mínima de 30). Preços provisórios definidos pelo cliente.
export const PACOTES: Record<number, { centavos: number, rotulo: string }> = {
  30: { centavos: 4990, rotulo: 'Pacote de 30 créditos' },
  60: { centavos: 8990, rotulo: 'Pacote de 60 créditos' },
  120: { centavos: 15990, rotulo: 'Pacote de 120 créditos' },
};

// área atendida (Oeste e Meio-Oeste de SC, com folga): o pino do espaço precisa estar aqui dentro
export const AREA = { latMin: -28.2, latMax: -25.8, lngMin: -54.0, lngMax: -50.5 };
