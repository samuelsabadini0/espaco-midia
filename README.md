# Aluga Mídia

Protótipo visual de um marketplace de mídia exterior e indoor para o Oeste de Santa Catarina.
Donos de outdoors, telões, TVs e fachadas cadastram seus espaços. Quem quer anunciar busca na lista ou no mapa e fala direto com o dono pelo WhatsApp.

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

## Identidade visual

- **Símbolo:** uma placa amarela com ponteira de mapa, a mesma forma dos pinos de preço no mapa.
- **Tipografia:** [Funnel Display](https://fonts.google.com/specimen/Funnel+Display) nos títulos, preços e marca; [Funnel Sans](https://fonts.google.com/specimen/Funnel+Sans) no texto.
- **Cores:** amarelo placa `#FFD400` nos botões de ação, uma escala de amarelos claros (`#FFFCEE`, `#FFF5CC`, `#FFEA8F`) para fundos e destaques, tinta `#141412`, papel branco e areia `#F6F5F1`.
- **Formas:** botões totalmente arredondados. Sem sombras projetadas: cards e menus se separam por um fio fino.
- **Fotos:** os espaços de exemplo não têm fotos; o espaço da foto mostra o tipo da mídia. As fotos que o dono envia no cadastro aparecem nos cards e na página do espaço.

## Telas

- **Home** (`#inicio`): banner com o título (com ícones 3D de outdoor, telão e TV entre as palavras) e a busca, tendo ao fundo o mapa da região com os preços. A busca segue a ordem da jornada: primeiro **Onde você quer anunciar?** (cidade, rua, avenida, rodovia ou nome do lugar, com sugestões agrupadas em Cidades, Ruas e rodovias e Espaços), o valor máximo e o botão Buscar; embaixo, o **tipo de mídia, opcional** (sem escolher, aparecem todos). Dá para buscar só com a cidade. A busca não mostra contagens: no sistema real, os resultados vêm da API de busca (e a busca por rua, de um serviço de endereços). Ao lado, o card **Pesquise no mapa** (ícone, título e botão) abre o Explorar com o mapa ligado; um clique no mapa do banner faz o mesmo.
- Abaixo do banner, a home não supõe a cidade de ninguém: mostra **Explore por cidade** (todas as cidades da região) e fileiras por tipo (Outdoors, Telões e TVs, Fachadas/front-lights/muros, À beira de rodovia), para deixar claro que é um marketplace com de tudo. Quando a cidade é conhecida (a do cadastro ou a última buscada, guardada no navegador), aparece antes uma fileira **Espaços em <cidade>** com "Trocar cidade". No sistema real, a primeira visita pode usar a cidade aproximada pelo IP, sem pedir permissão, como sugestão que a pessoa troca. Por fim, a chamada para donos.
- **Explorar** (`#explorar`): abre em lista. O botão **Mapa** liga a busca no mapa (lista e mapa lado a lado, com "Buscar ao mover o mapa"); **Lista** ou **Fechar mapa** desliga. No celular, o botão flutuante alterna entre lista e mapa.
- **Página do espaço** (`#espaco-<id>`): fotos, recursos, localização, cálculo do período e botão de WhatsApp (só para quem está logado).
- **Login e cadastro** (`#entrar`, `#criar-conta`): tela que cabe inteira no monitor. À direita, o formulário enxuto: escolha entre "Tenho um espaço" e "Quero anunciar" e campos em duas colunas. À esquerda, um painel amarelo com a mensagem comercial, que muda conforme o perfil: para donos, os 10 créditos grátis no primeiro mês; para anunciantes, as vantagens de buscar no Aluga Mídia. No celular, o painel fica abaixo do formulário.
- **Painel do proprietário** (`#painel`): créditos, métricas e lista de anúncios (ativa, pausada, rascunho).
- **Cadastrar mídia** (`#nova-midia`): passo a passo com tipo, local no mapa, detalhes, recursos, fotos e revisão.
- **Créditos** (`#creditos`): saldo, pacotes (pagamento simulado) e extrato. Cada mídia ativa usa 10 créditos por mês e a compra mínima é de 30 créditos (pacotes de 30, 60 e 120). Os preços em reais dos pacotes ainda são de exemplo.
- **Favoritos** (`#favoritos`).

## Modelo de créditos (freemium)

- Toda conta nova de proprietário recebe 10 créditos grátis no primeiro mês.
- Cada mídia ativa usa 10 créditos por mês, cobrados ao publicar e na renovação do dia 1º.
- Com isso, a primeira mídia fica no ar por 30 dias sem custo. Depois, ou para mais mídias, o dono compra créditos.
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

O mapa desenha os municípios a partir de `data/municipios.json`. Quando o site roda num servidor comum, ele também carrega as ruas do [OpenStreetMap](https://www.openstreetmap.org/copyright), mostradas em tons neutros. Se essas imagens forem bloqueadas, fica só o desenho dos municípios.

## Publicar uma mudança

O GitHub Pages manda o navegador guardar os arquivos por 10 minutos. Ao mudar `app.css`, `app.js` ou `data.js`, troque o número `?v=` nos três links do `index.html` (por exemplo, pela data e hora). Assim quem já abriu o site recebe a versão nova logo no próximo carregamento.
