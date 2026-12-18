# O que falta (pendências)

Lista do que ainda não está pronto ou precisa de uma conta/decisão de fora.
No código, cada ponto pendente está marcado com o comentário `PENDENTE:`
(procure com `grep -rn "PENDENTE" src netlify public scripts`).

Legenda: 🔴 precisa antes de abrir ao público · 🟡 importante logo depois · ⚪ melhoria

## Contas e serviços de fora

| | O quê | Como fazer | Onde no código |
|---|---|---|---|
| 🔴 | **Ligar o site na Netlify** | Netlify → Add new project → Import from Git → GitHub → `samuelsabadini0/espaco-midia`. As configurações vêm do `netlify.toml`. O banco é criado sozinho no primeiro deploy (porque o pacote `@netlify/database` está no projeto) e as tabelas também (migrations). | `netlify.toml` |
| 🔴 | **Pagamento dos créditos (Mercado Pago)** | Criar uma aplicação em mercadopago.com.br/developers, copiar o *Access Token* e salvar em `MP_ACCESS_TOKEN` nas variáveis do site na Netlify. Testar antes com o token de teste e `MP_SANDBOX=1`. O código já cria o pagamento (Pix, cartão, boleto) e recebe o aviso de aprovação em `/api/pagamentos/mercadopago`. **Nunca foi testado com o Mercado Pago de verdade** (o ambiente onde foi feito não acessa a internet deles). | `src/mercadopago.mts` |
| 🔴 | **E-mail (recuperar senha)** | Criar conta no resend.com, verificar o domínio, salvar `RESEND_API_KEY` e `EMAIL_REMETENTE` (ex.: `Aluga Mídia <nao-responda@alugamidia.com.br>`). Sem isso, "Esqueci minha senha" não envia nada (no computador, o link aparece no terminal). | `src/email.mts` |
| 🔴 | **Domínio** | Registrar `alugamidia.com.br` (registro.br) e apontar para a Netlify (Domain management). | — |
| 🔴 | **Termos de uso e política de privacidade (LGPD)** | O cadastro diz "ao criar a conta você aceita os termos", mas as páginas não existem. Precisa de texto jurídico. | `public/index.html` (`.terms`) |
| 🟡 | **Desligar o modo de teste do pagamento** | Enquanto `PAGAMENTO_TESTE=1` estiver nas variáveis da Netlify, "Comprar" dá créditos na hora, sem cobrar. Bom para testar; **apague a variável antes de divulgar o site**. | `netlify/functions/api.mts` (`/api/creditos/comprar`) |

## Funcionalidades

| | O quê | Observação |
|---|---|---|
| 🟡 | Avisar o dono antes de a mídia vencer e quando sair do ar por falta de créditos | Hoje a renovação é automática (todo dia às 3h), mas ninguém é avisado. Precisa do e-mail funcionando (ou WhatsApp). `src/creditos.mts` |
| 🟡 | Painel de administração | Ver contas, espaços, pagamentos; tirar do ar anúncio com problema; dar créditos manualmente. A coluna `usuarios.admin` já existe, a tela não. |
| 🟡 | Denunciar anúncio / moderação | Hoje qualquer dono publica na hora, sem revisão. |
| 🟡 | Limite de tentativas de login por e-mail | Existe só um limite geral por IP (180 pedidos/minuto). `netlify/functions/api.mts` (rota `/api/sessao`) |
| 🟡 | Excluir a própria conta e baixar os dados (LGPD) | — |
| 🟡 | Editar nome, WhatsApp e cidade da conta | A API já aceita (`PATCH /api/eu`), falta a tela. |
| 🟡 | Fotos órfãs | Foto enviada no cadastro e depois abandonada fica guardada. Criar uma limpeza periódica. `netlify/functions/api.mts` (`/api/fotos`) |
| ⚪ | Busca no servidor | Hoje o site baixa todos os espaços ativos e filtra no navegador. Funciona bem até uns 2 mil espaços; depois, filtrar e paginar na API. |
| ⚪ | Cidade pela localização (IP) na primeira visita | `context.geo` da Netlify dá a cidade aproximada. |
| ⚪ | Nota fiscal das compras de créditos | Depende do regime da empresa e do emissor escolhido. |
| ⚪ | Listas duplicadas | Tipos, recursos e cidades estão em `public/data.js` (site) e `src/catalogo.mts` (servidor). Ao mudar uma, mude a outra. |
| ⚪ | Testes automáticos do site no navegador | Os testes de hoje (`npm test`) cobrem a API. Os fluxos no navegador foram testados à mão com Playwright. |

## Decisões que ficam com o dono do negócio

- **Preços dos pacotes**: R$ 49,90 (30), R$ 89,90 (60), R$ 159,90 (120). Provisórios. Mudar em `src/catalogo.mts` (o que vale para cobrar) e em `public/app.js` (`PACKS`, o que aparece na tela).
- **Espaços de exemplo**: o site no ar começa **vazio** (os 22 espaços do protótipo têm telefones inventados e só entram no banco do computador, com `/api/dev/exemplos`). Cadastre os espaços reais pelo próprio site.
- O **protótipo antigo** continua no GitHub Pages (pasta `prototipo/`), só para consulta.
