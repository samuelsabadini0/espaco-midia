-- Aluga Mídia: esquema inicial
-- Datas de negócio (pago até, renovação) seguem o fuso de Brasília.

CREATE OR REPLACE FUNCTION hoje() RETURNS date
  LANGUAGE sql STABLE
  AS $$ SELECT (now() AT TIME ZONE 'America/Sao_Paulo')::date $$;

CREATE TABLE usuarios (
  id            BIGSERIAL PRIMARY KEY,
  nome          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,              -- sempre em minúsculas
  senha_hash    TEXT NOT NULL,
  whatsapp      TEXT NOT NULL,                     -- só dígitos, com DDD
  cidade        TEXT NOT NULL DEFAULT '',
  perfil        TEXT NOT NULL CHECK (perfil IN ('dono', 'anunciante')),
  creditos      INTEGER NOT NULL DEFAULT 0 CHECK (creditos >= 0),
  boas_vindas   BOOLEAN NOT NULL DEFAULT false,    -- já recebeu os 10 créditos grátis
  admin         BOOLEAN NOT NULL DEFAULT false,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE sessoes (
  token_hash    TEXT PRIMARY KEY,                  -- sha256 do token do cookie
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em     TIMESTAMPTZ NOT NULL,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX sessoes_usuario ON sessoes(usuario_id);

CREATE TABLE senha_tokens (
  token_hash    TEXT PRIMARY KEY,
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  expira_em     TIMESTAMPTZ NOT NULL,
  usado_em      TIMESTAMPTZ
);

CREATE TABLE espacos (
  id            BIGSERIAL PRIMARY KEY,
  dono_id       BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  status        TEXT NOT NULL DEFAULT 'rascunho'
                CHECK (status IN ('rascunho', 'ativa', 'pausada', 'expirada')),
  tipo          TEXT NOT NULL,
  titulo        TEXT NOT NULL DEFAULT '',
  descricao     TEXT NOT NULL DEFAULT '',
  endereco      TEXT NOT NULL DEFAULT '',
  cidade        TEXT NOT NULL DEFAULT '',
  lat           DOUBLE PRECISION,
  lng           DOUBLE PRECISION,
  preco         INTEGER NOT NULL DEFAULT 0 CHECK (preco >= 0),   -- reais por mês
  dimensoes     TEXT NOT NULL DEFAULT '',
  minimo        TEXT NOT NULL DEFAULT '1 mês',
  recursos      TEXT[] NOT NULL DEFAULT '{}',
  fotos         TEXT[] NOT NULL DEFAULT '{}',      -- chaves no Netlify Blobs (loja "fotos")
  whatsapp      TEXT NOT NULL DEFAULT '',          -- quem recebe os interessados
  pago_ate      DATE,                              -- fica no ar até esta data (exclusiva)
  no_ar_desde   DATE,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  atualizado_em TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX espacos_status ON espacos(status);
CREATE INDEX espacos_dono ON espacos(dono_id);
CREATE INDEX espacos_renovacao ON espacos(pago_ate) WHERE status = 'ativa';

CREATE TABLE favoritos (
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  espaco_id     BIGINT NOT NULL REFERENCES espacos(id) ON DELETE CASCADE,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (usuario_id, espaco_id)
);

CREATE TABLE pagamentos (
  id            BIGSERIAL PRIMARY KEY,
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  creditos      INTEGER NOT NULL,
  valor_centavos INTEGER NOT NULL,
  provedor      TEXT NOT NULL,                     -- 'mercadopago' ou 'teste'
  provedor_id   TEXT,                              -- id do pagamento no provedor
  status        TEXT NOT NULL DEFAULT 'pendente'
                CHECK (status IN ('pendente', 'aprovado', 'recusado', 'cancelado')),
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now(),
  aprovado_em   TIMESTAMPTZ
);
CREATE INDEX pagamentos_usuario ON pagamentos(usuario_id);

-- extrato de créditos: toda entrada e saída fica registrada
CREATE TABLE extrato (
  id            BIGSERIAL PRIMARY KEY,
  usuario_id    BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  descricao     TEXT NOT NULL,
  valor         INTEGER NOT NULL,                  -- + entrada, - saída, 0 só registro
  espaco_id     BIGINT REFERENCES espacos(id) ON DELETE SET NULL,
  pagamento_id  BIGINT REFERENCES pagamentos(id) ON DELETE SET NULL,
  criado_em     TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX extrato_usuario ON extrato(usuario_id, criado_em DESC);

-- visualizações da página do espaço e cliques no WhatsApp, por dia
CREATE TABLE metricas (
  espaco_id     BIGINT NOT NULL REFERENCES espacos(id) ON DELETE CASCADE,
  dia           DATE NOT NULL DEFAULT hoje(),
  visualizacoes INTEGER NOT NULL DEFAULT 0,
  cliques       INTEGER NOT NULL DEFAULT 0,
  PRIMARY KEY (espaco_id, dia)
);
