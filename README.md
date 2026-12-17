# Espaço Mídia

Protótipo visual de um marketplace de mídia exterior e indoor para o Oeste de Santa Catarina.
Donos de outdoors, telões, TVs e fachadas cadastram seus espaços. Quem quer anunciar busca pelo mapa e fala direto com o dono pelo WhatsApp.

> Só o visual por enquanto: não há servidor nem banco de dados. O que é cadastrado fica salvo no navegador (localStorage). Espaços, nomes, números de WhatsApp e preços são de exemplo.

## Site publicado

https://samuelsabadini0.github.io/espaco-midia/

O workflow `.github/workflows/deploy.yml` publica no GitHub Pages a cada push no `main`.

## Como rodar

O site é estático (HTML, CSS e JavaScript, sem build). Ele precisa ser servido por HTTP, porque carrega o mapa dos municípios com `fetch`:

```bash
python3 -m http.server 8080
```

Depois abra http://localhost:8080.

Na tela de login, os botões **Proprietário** e **Anunciante** entram direto em cada versão, sem preencher nada.

## Telas

- **Home** (`#inicio`): busca por cidade, tipo e preço, categorias, fileiras de espaços, mapa e chamada para donos de espaço.
- **Explorar** (`#explorar`): lista de cards e mapa lado a lado, categorias, janela de filtros e lista que acompanha a área do mapa.
- **Página do espaço** (`#espaco-<id>`): fotos, recursos, localização, cálculo do período e botão de WhatsApp (só para quem está logado).
- **Login e cadastro** (`#entrar`, `#criar-conta`): escolha entre "Tenho um espaço" e "Quero anunciar".
- **Painel do proprietário** (`#painel`): créditos, métricas e lista de anúncios (ativa, pausada, rascunho).
- **Cadastrar mídia** (`#nova-midia`): passo a passo com tipo, local no mapa, detalhes, recursos, fotos e revisão.
- **Créditos** (`#creditos`): saldo, pacotes (pagamento simulado) e extrato.
- **Favoritos** (`#favoritos`).

## Modelo de créditos (freemium)

- Toda conta de proprietário recebe 10 créditos grátis por mês.
- Cada mídia ativa usa 10 créditos por mês, cobrados ao publicar e na renovação do dia 1º.
- Com isso, uma mídia fica no ar sem custo. Para mais mídias, o dono compra créditos.
- Mídia pausada não é renovada no mês seguinte e pode ser reativada sem custo dentro do mês já pago.

## Arquivos

| Arquivo | O que é |
|---|---|
| `index.html` | Estrutura de todas as telas |
| `app.css` | Estilos |
| `app.js` | Navegação, mapa, filtros, créditos e cadastro |
| `data.js` | Tipos de mídia, recursos, cidades e espaços de exemplo |
| `data/municipios.json` | Malha municipal de SC simplificada (IBGE, via [geodata-br](https://github.com/tbrugz/geodata-br)) |
| `lib/` | [Leaflet](https://leafletjs.com) 1.9.4 |

## Mapa

O mapa desenha os municípios a partir de `data/municipios.json`. Quando o site roda num servidor comum, ele também carrega ruas e nomes do mapa base da CARTO (dados do OpenStreetMap). Se essas imagens forem bloqueadas, fica só o desenho dos municípios.
