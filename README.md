# PaleoMundo — Fósseis e Dinossauros

Projeto desenvolvido para a disciplina **Linguagem de Script para Web** (IFTM - Campus Uberaba Parque Tecnológico, 2026).

- **Tema escolhido:** 10. Fósseis e dinossauros
- **Site publicado (GitHub Pages):** [https://guilhermeyamato70752-lab.github.io/F-sseis-e-dinossauros-/](https://guilhermeyamato70752-lab.github.io/F-sseis-e-dinossauros-/)

## Atividade 1 — Página Semântica
Nesta etapa foi desenvolvida a página inicial do projeto utilizando exclusivamente HTML5 semântico e CSS3 externo responsivo:
- Estruturação com landmarks (`header`, `nav`, `main`, `aside`, `footer`) e link de acessibilidade "Pular para o conteúdo".
- Hierarquia estrita de títulos (`h1` único até `h3` sem saltos de nível).
- Três artigos em destaque utilizando `figure`, `figcaption`, atributos `alt` descritivos e dimensões (`width` e `height`).
- Tabela de períodos geológicos estruturada com `caption`, `thead`, `tbody` e `th` com `scope`.
- Formulário de contato acessível agrupado com `fieldset`/`legend` e todos os campos associados a `label`.

### Validação W3C
![Print do validador W3C com zero erros](img/validacao-w3c.png)
![Print do validador W3C com zero erros](img/validacao-w3c-catalogo.png)

## Atividade 2 — SEO Técnico
Nesta etapa o site recebeu otimizações de SEO técnico, documentadas em detalhe no relatório [SEO.md](SEO.md):
- Segunda página (`sobre-paleontologia.html`) com `title`, `meta description` e `canonical` próprios, ligada à página inicial por links internos descritivos.
- Tags Open Graph, imagem de compartilhamento em 1200×630 px (`img/og-paleomundo.jpg`) e `favicon.svg`.
- Dados estruturados em JSON-LD: `CollectionPage` na página inicial e `Article` na página "Sobre", ambos validados no validator.schema.org.
- Imagens em WebP, com `alt` descritivo, `width` e `height` reais e `loading="lazy"` nas imagens abaixo da primeira tela.
- `robots.txt` e `sitemap.xml` na raiz do projeto.

### Validação do JSON-LD
![Validação do JSON-LD da página inicial](img/validacao-schema-index.png)
![Validação do JSON-LD da página Sobre](img/validacao-schema-sobre.png)
![Validação do JSON-LD da página catalogo](img/validacao-schema-catalogo.png)

### Resultado no Lighthouse
Os valores completos (antes e depois) estão no [SEO.md](SEO.md).

![Lighthouse depois das otimizações](img/lighthouse-depois.png)

## Atividade 3 — Catálogo Dinâmico em JSON
Nova página [`catalogo.html`](catalogo.html) (com link no menu das três páginas), que carrega os dados de [`dados.json`](dados.json) e monta um catálogo interativo de dinossauros.

- **Página publicada:** [https://guilhermeyamato70752-lab.github.io/F-sseis-e-dinossauros-/catalogo.html](https://guilhermeyamato70752-lab.github.io/F-sseis-e-dinossauros-/catalogo.html)
- **Arquivos novos:** `catalogo.html`, `catalogo.js`, `dados.json` (e novas regras no final de `estilo.css`).
- **Para testar localmente:** abra a pasta com o **Live Server** do VS Code. Abrir o HTML com duplo clique (`file://`) bloqueia o `fetch`.

### Como atende aos requisitos
| Requisito | Onde está |
| :--- | :--- |
| `dados.json` válido, 14 itens, 11 campos (number, boolean, array e objeto aninhado) | `dados.json` |
| `fetch` + `async/await`, verificação de `r.ok` e erro amigável na tela | `carregar()` e `mostrarErro()` em `catalogo.js` |
| Renderização com `<template>` + `textContent` (sem `innerHTML`) | `<template id="tpl-dino">` e `criarCartao()` |
| Busca por texto (ignora maiúsculas e acentos), filtro por grupo (`select` gerado a partir dos dados) e 5 ordenações | `preencherCategorias()` e `filtrar()` |
| Resumo com `reduce` que muda com o filtro: comprimento médio, maior, menor, mais antigo e favoritos exibidos | `atualizarResumo()` |
| Favoritos salvos com `JSON.stringify` no `localStorage` e restaurados ao abrir | `lerFavoritos()` e `salvarFavoritos()` |
| Mensagem quando o filtro não encontra nada; contador com `aria-live` | `#vazio` e `#contador` (`role="status"`) |
| Página nova no site publicado, com link no menu | `catalogo.html`, `sitemap.xml` e nav das páginas |

Também foram usados: delegação de eventos (um único ouvinte de clique para todos os botões de favorito), `aria-pressed` nos botões, filtros extras "Só do Brasil" e "Só favoritos" e `data-brasil` para destacar com borda dourada os dinossauros encontrados no Brasil.

### Campos do `dados.json`
Cada item do array representa um dinossauro:

| Campo | Tipo | Descrição | Exemplo |
| :--- | :--- | :--- | :--- |
| `id` | number | Identificador único (usado nos favoritos) | `2` |
| `nome` | string | Nome popular em português | `"Uberabatitan"` |
| `nomeCientifico` | string | Nome científico da espécie | `"Uberabatitan ribeiroi"` |
| `grupo` | string | Categoria usada no filtro: `Terópode`, `Saurópode`, `Ornitísquio` ou `Basal` | `"Saurópode"` |
| `periodo` | string | Período da Era Mesozoica: `Triássico`, `Jurássico` ou `Cretáceo` | `"Cretáceo"` |
| `idadeMa` | number | Idade aproximada, em milhões de anos (Ma) | `68` |
| `comprimentoM` | number | Comprimento aproximado, em metros | `26` |
| `dieta` | string | `Carnívoro` ou `Herbívoro` | `"Herbívoro"` |
| `brasil` | boolean | `true` se há fósseis da espécie encontrados no Brasil | `true` |
| `tags` | array de strings | Características e palavras-chave (usadas na busca) | `["titanossauro", "gigante"]` |
| `descoberta` | objeto | Dados da descrição científica | veja abaixo |
| `descoberta.ano` | number | Ano da descrição científica | `2008` |
| `descoberta.local` | string | Local onde o material foi encontrado | `"Uberaba, Minas Gerais"` |
| `descoberta.pais` | string | País do achado | `"Brasil"` |

> Idades e comprimentos são **valores aproximados** (estimativas publicadas em fontes de divulgação científica, como a Wikipédia e o Natural History Museum de Londres); podem variar entre autores.

