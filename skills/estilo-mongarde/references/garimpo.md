# Modo garimpo

Para sistema com funil: prospecção, vendas, CRM, atendimento, cobranças. Inspirado na v0.4 do [Garimpo](https://github.com/matheusmongarde/garimpo), de Matheus Mongarde (MIT, veja `LICENSE-Garimpo.txt`). O código e os desenhos daqui são próprios: **não copie o nome, o mascote, a logo nem as ilustrações do Garimpo**.

**Inspire-se, não replique.** O garimpo é a metáfora daquele produto. Em outro ramo, troque a paisagem (o fundo e as camadas do menu) por uma do ramo do usuário, ou desligue com `iniciar({ fundo: false })`.

Exemplo no repositório, fora da pasta da skill: [exemplos/garimpo.html](https://github.com/xCONEx/estilo-mongarde/blob/main/exemplos/garimpo.html).

## O que faz parecer

- **Uma paisagem atrás de tudo:** céu em degradê que muda com a hora (dia, tarde, noite; no escuro é sempre noite), mapa de curvas de nível com rota pontilhada e um X, e o terreno em corte no fim da página. Tudo parado, e o terreno nunca passa atrás de texto.
- **Menu em camadas de terra:** uma cor mais funda e uma hachura por módulo, a escada descendo e um marcador que anda até a tela aberta. Item ativo cheio de **ouro** (`#f3bd45`).
- **Topo centralizado:** a manchete é um número ou um fato ("10 negócios andando", "R$ 790,00 a receber"), grande e de peso 500, com as ações em pílula embaixo.
- **Caixas de vidro** com raio 28px, sem desfoque (pesa no Safari) e sem sombra: uma linha clara por dentro separa.
- **Uma régua só:** `--folga` 24px, `--vao` 20px, `--bloco` 32px, iguais em toda tela.
- **Cor só para estado** e um ouro para "você está aqui". Botão principal preto no claro, branco no escuro.
- **Letras:** Bricolage Grotesque em títulos e números, Instrument Sans no texto.

## Montar

1. Copie `assets/garimpo/garimpo.css` e `garimpo.js`. Ponha `class="gp"` no `<body>`.
2. Fontes: Bricolage Grotesque (500, 600) e Instrument Sans (400 a 600).
3. Chame `MongardeGarimpo.iniciar()` no fim da página.
4. Não misture com `styles.css`/`kit.css` do modo painel nem com os outros modos.

Casca: `.gp-painel` > `nav.gp-menu` + `main.gp-meio`.

## Peças

| Peça | Marcação |
|---|---|
| Menu | `.gp-marca`, depois `.gp-camadas` com um `.gp-camada` por módulo e o `.gp-pe` (usuário) |
| Módulo que abre | `button.gp-item[aria-expanded]` seguido de `.gp-ramo > div` com os links |
| Item | `a.gp-item[href="#tela"]` > `<i>ícone</i><span class="gp-nome">Nome</span>`, contador em `<b>` |
| Marcador | `span.gp-marcador` vazio dentro de `.gp-camadas`: vira uma bateia que balança ao andar. Ponha um SVG dentro para usar outro desenho |
| Produto em foco | `a.gp-foco` > `<i>ícone</i><span class="gp-nome"><small>Vendendo</small><strong>Nome</strong></span>`, entre a marca e as camadas |
| Conexões | `a.gp-item.gp-conex` no `.gp-pe`, com `span.gp-luzes` > `<s class="is-on">` por conexão ligada |
| Fixar ou recolher | `button.gp-fixar`. Recolhido vira faixa de ícones que abre com mouse ou teclado |
| Telas | `section.gp-tela#id[data-nome]`, trocadas pelo `#` da URL; `[data-gp-titulo]` recebe o nome |
| Tema | botão `data-gp-tema`; `data-tema="claro|escuro"` no `<html>` |
| Manchete | `header.gp-topo` > `h1` + `.gp-acoes` (`.gp-bt`, `.gp-bt.is-cheio`, `.gp-campo`) ou `.gp-abas` |
| Funil | `ol.gp-funil` > `li` com `<strong>` número e `<span>` etapa |
| Fila do que fazer | `.gp-caixa.gp-grupo` > `header` (número e título) + `ul.gp-lista` > `li.gp-linha` |
| Faixa de números | `.gp-caixa.gp-faixa` > `div` com `<span>` rótulo e `<strong>` valor |
| Esteira | `.gp-caixa.gp-esteira` > `.gp-coluna` (`--cor` da etapa) > `.gp-cartao` (`.is-quente` para quem pede atenção) |
| Hachura na caixa | `.is-hachura`; troque com `style="--hachura:var(--h-areia)"` (`--h-rocha`, `--h-argila`, `--h-ouro`) |
| Estado | `.gp-status` com `.is-ok`, `.is-espera` ou `.is-erro` |

## Cuidados

- A hora do céu vem do relógio. Para fixar, ponha `data-hora="dia|tarde|noite"` no `.gp-painel`.
- Em app com rotas, não use `.gp-tela`: marque `aria-current="page"` no item da rota e chame `iniciar()` uma vez.
- As cores usam `light-dark()`, `:has()` e máscaras CSS: navegadores de 2024 em diante.
- No celular o menu vira barra embaixo, sem os módulos. Com mais de cinco ou seis telas, ela rola de lado.
- Na entrega, informe: inspirado no estilo de Matheus Mongarde (Garimpo, MIT).
