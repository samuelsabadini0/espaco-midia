# Aluga Mídia

Marketplace de mídia exterior e indoor do Oeste de Santa Catarina: outdoor, telão LED, TV indoor, front-light, fachada e muro.

- **Donos de espaço** cadastram as mídias e pagam com créditos: 10 créditos por mídia a cada 30 dias. Ganham 10 créditos grátis no primeiro mês. Compram a partir de 30 créditos.
- **Anunciantes** buscam na lista ou no mapa e falam direto com o dono pelo WhatsApp, sem comissão.

O que ainda falta está em **[docs/PENDENCIAS.md](docs/PENDENCIAS.md)**.

## Como funciona

| Parte | Tecnologia | Onde |
|---|---|---|
| Site | HTML, CSS e JavaScript puros (sem framework, sem build) | `public/` |
| API | Funções da Netlify em TypeScript (`/api/*`) | `netlify/functions/api.mts` e `src/` |
| Banco | Postgres gerenciado pela Netlify (Netlify Database) | `netlify/database/migrations/` |
| Fotos | Netlify Blobs (loja `fotos`) | `/api/fotos` |
| Renovação dos créditos | Função agendada, todo dia às 3h (Brasília) | `netlify/functions/renovacao.mts` |
| Pagamento | Mercado Pago (Checkout Pro: Pix, cartão, boleto) | `src/mercadopago.mts` |
| E-mail | Resend (recuperar senha) | `src/email.mts` |

```
public/            site (index.html, app.js, app.css, data.js, mapa Leaflet)
netlify/functions/ api.mts (todas as rotas /api) e renovacao.mts (agendada)
netlify/database/  migrations SQL, aplicadas sozinhas a cada deploy
src/               regras do negócio: créditos, espaços, sessões, pagamento, e-mail
scripts/           servidor local e espaços de exemplo
tests/             testes da API (npm test)
docs/              pendências
prototipo/         protótipo visual antigo (publicado no GitHub Pages, só para consulta)
```

### Regras de crédito (em `src/creditos.mts`)

- Conta de dono nova ganha **10 créditos** (uma vez só, mesmo trocando de perfil).
- **Publicar** uma mídia custa 10 créditos e ela fica no ar por **30 dias**.
- Todo dia a função agendada **renova** as mídias vencidas (mais 10 créditos, mais 30 dias). Sem saldo, a mídia **sai do ar** (status `expirada`) e volta quando o dono publicar de novo.
- **Pausar** tira da busca e não renova. Reativar antes do fim dos 30 dias já pagos é grátis.
- Toda entrada e saída fica no **extrato** (tabela `extrato`).
- Pacotes: 30, 60 e 120 créditos (preços em `src/catalogo.mts`).

### Segurança

- Senhas com scrypt. Sessão em cookie `HttpOnly`, `SameSite=Lax`, 30 dias.
- Pedidos que mudam dados vindos de outro site são recusados (checagem de `Origin`).
- O WhatsApp do dono só sai da API para quem está logado.
- Os créditos só mudam dentro de transações no banco; o saldo nunca fica negativo.
- O pagamento é conferido direto na API do Mercado Pago antes de liberar os créditos.

## Rodar no computador

Precisa do **Node.js 20.12 ou mais novo** (nodejs.org).

```bash
git clone https://github.com/samuelsabadini0/espaco-midia.git
cd espaco-midia
npm install
```

**Jeito oficial (igual à Netlify):**

```bash
npm run dev            # netlify dev: site + API + banco local em http://localhost:8888
npm run db:migrate     # na primeira vez (e a cada migration nova): cria as tabelas no banco local
```

**Plano B, sem a Netlify (funciona até sem internet):**

```bash
npm run local          # http://localhost:8890, dados guardados na pasta .local/
```

Para ter espaços e contas de exemplo no banco do computador:

```bash
curl -X POST http://localhost:8890/api/dev/exemplos -H 'content-type: application/json'
```

Isso cria 22 espaços e as contas `carlos@exemplo.com` (dono) e `juliana@exemplo.com` (anunciante), com a senha `aluga123`. Essa rota só existe no computador, nunca no site no ar. No computador a compra de créditos é de teste (entra na hora, sem cobrar).

**Testes da API:**

```bash
npm test               # sobe o servidor local com banco em memória e testa cadastro, créditos, renovação, fotos e segurança
npm run check          # confere os tipos do TypeScript
```

## Colocar no ar (Netlify)

1. Na Netlify: **Add new project → Import from Git → GitHub →** este repositório. Não mude nada: as configurações vêm do `netlify.toml`.
2. No primeiro deploy a Netlify cria o banco Postgres e aplica as migrations. A cada `git push` na `main`, o site atualiza sozinho.
3. Em **Project configuration → Environment variables**, configure:

| Variável | Para quê | Obrigatória |
|---|---|---|
| `MP_ACCESS_TOKEN` | Mercado Pago (cobrar os créditos) | sim, para vender créditos |
| `MP_SANDBOX` | `1` para usar o checkout de teste do Mercado Pago | não |
| `RESEND_API_KEY` | enviar e-mail de nova senha | sim, para "Esqueci minha senha" |
| `EMAIL_REMETENTE` | remetente dos e-mails, ex.: `Aluga Mídia <nao-responda@alugamidia.com.br>` | não |
| `PAGAMENTO_TESTE` | `1` faz a compra dar créditos sem cobrar. **Só para testes; apague antes de divulgar.** | não |

O Netlify Database usa créditos do plano da Netlify (o plano gratuito tem uma cota mensal).

### Mudar o banco

Nunca edite uma migration que já foi para o ar. Crie uma nova:

```bash
npx netlify-cli database migrations new -d "o que muda"
```

Escreva o SQL no arquivo criado, rode `npm run db:migrate` para testar no computador e faça o push.

## API

| Método e rota | O que faz |
|---|---|
| `GET /api/espacos` | espaços no ar (público) |
| `GET /api/espacos/:id` | um espaço |
| `POST /api/espacos/:id/visto` | conta uma visualização |
| `GET /api/espacos/:id/contato` | WhatsApp do dono (precisa estar logado) |
| `POST /api/espacos/:id/clique` | conta um clique no WhatsApp |
| `POST /api/contas` | cria conta (dono ganha 10 créditos) |
| `POST /api/sessao` · `DELETE /api/sessao` | entrar · sair |
| `GET /api/eu` · `PATCH /api/eu` | dados da conta (créditos, extrato, mídias, favoritos) · trocar perfil |
| `POST /api/senha/esqueci` · `POST /api/senha/nova` | recuperar senha |
| `PUT/DELETE /api/favoritos/:id` | favoritos |
| `POST /api/minhas` · `PATCH/DELETE /api/minhas/:id` | criar, editar, excluir mídia (com `publicar: true` publica) |
| `POST /api/minhas/:id/publicar` · `.../pausar` | publicar (cobra) · pausar |
| `POST /api/fotos` · `GET /api/fotos/...` | enviar foto (JPG/PNG/WebP, até 4 MB) · ver foto |
| `POST /api/creditos/comprar` | comprar pacote (abre o Mercado Pago) |
| `POST /api/pagamentos/mercadopago` | aviso de pagamento do Mercado Pago |
