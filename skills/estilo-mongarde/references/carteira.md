# Modo carteira

Para painel de números: investimentos, finanças pessoais, renda, vendas, métricas. Inspirado no Carteirada, de Matheus Mongarde (claro em areia e caramelo, escuro com cara de terminal). O código daqui é próprio: **não copie telas, textos, marca ou arquivos do produto dele**.

**Inspire-se, não replique.** Escreva títulos e rótulos do produto do usuário, troque o acento pela cor dele e escolha só as peças que o produto usa.

Os exemplos ficam no repositório, fora da pasta da skill: [página completa](https://github.com/xCONEx/estilo-mongarde/blob/main/exemplos/carteira.html) e [tutorial](https://github.com/xCONEx/estilo-mongarde/blob/main/docs/carteira.md).

## O que faz parecer

- **Fundo areia, cartões papel**, um acento caramelo. Verde só para dinheiro que entra ou sobe, vermelho só para queda. No escuro: quase preto, laranja e bordas finas no lugar de sombra.
- **Três letras com funções fixas:** títulos em Oswald 600 maiúsculo; **todo número** em IBM Plex Mono com `tabular-nums`; texto em Plus Jakarta Sans.
- **Centavos menores** que o valor (`R$ 569` + `,34` pequeno e apagado).
- **Cada número tem um mini-gráfico e uma frase** que diz como ler ("cada barra é um mês").
- **Menu em trilho flutuante**, pílula alta e centrada na altura. Item ativo em caramelo claro.
- **Seções em pílula** no topo, ativa cheia de caramelo (no escuro, sublinhado laranja).
- **Fita de cotações** logo abaixo do topo, com indicadores fixos à esquerda.
- **Raios grandes** no claro (28px), pequenos no escuro (8 a 14px).

## Montar

1. Copie `assets/carteira/carteira.css` e `carteira.js`. Ponha `class="ct"` no `<body>`.
2. Fontes: Oswald (500, 600), IBM Plex Mono (400, 500) e Plus Jakarta Sans (400 a 700).
3. Tema: `data-tema="claro"` ou `"escuro"` no `<html>`. Um botão com `data-ct-tema` troca e lembra a escolha.
4. Não misture com `styles.css`/`kit.css` do modo painel na mesma página.

Casca: `.ct-app` > `nav.ct-trilho` + `main.ct-meio`. Dentro do `main`: `header.ct-topo` (`.ct-titulo`, `.ct-segmento`, `.ct-busca`, `.ct-redondo`), a fita, e `section.ct-cartao` (`.is-claro` para o tom mais claro), com `.ct-cartao-topo`, `.ct-h2` e `.ct-sub`.

## Abertura: tela de entrada

Para a primeira tela do produto (boas-vindas, cadastro em etapas, tela de login). Fica melhor no escuro: mural de cotações correndo no fundo, sumindo no centro, e o conteúdo no meio.

```html
<main class="ct-abertura" data-ct-passos>
  <div class="ct-mural" id="mural"></div>
  <section class="ct-tela ct-abertura-miolo" data-nome="Boas-vindas">
    <span class="ct-selo"><svg>…ícone da marca…</svg></span>
    <h1 class="ct-chamada">Frase curta do produto</h1>
    <p class="ct-abertura-sub">Uma linha do que ele faz.</p>
    <div class="ct-placar"><div><b data-ct-valor="18" data-casas="0">18</b><span>anos de histórico</span></div> …</div>
    <button class="ct-bt is-cheio is-grande" data-ct-proximo>Começar</button>
    <p class="ct-letrinha">Termos e aviso legal.</p>
  </section>
  <section class="ct-tela ct-abertura-miolo" data-nome="Escolha" hidden>
    <h2 class="ct-chamada">Pergunta</h2>
    <div class="ct-opcoes" aria-label="…"><button class="ct-opcao" data-valor="a"><b>Opção</b><span>Explicação.</span></button> …</div>
    <div class="ct-abertura-acoes"><button class="ct-bt" data-ct-voltar>Voltar</button><button class="ct-bt is-cheio is-grande" data-ct-proximo>Continuar</button></div>
  </section>
</main>
```

```js
C.mural(document.getElementById('mural'), { ativos: [{ cod: 'ABCD3', preco: 31.4, var: 0.84 }, { cod: 'EFGH11' }], linhas: 9, tempo: 90 });
```

- `.ct-mural`: linhas de cotações em sentidos alternados, cada uma num ritmo, com alguns itens piscando. Some no centro por máscara (`--ct-clareira` muda o tamanho da área limpa). Ativo sem `preco` mostra só o código. É enfeite: fica escondido do leitor de tela e parado com "reduzir movimento".
- `[data-ct-passos]` liga sozinho: cria os tracinhos de etapa no topo (`.ct-passos`), mostra uma `.ct-tela` por vez e põe o foco no título da nova tela. `data-ct-proximo` e `data-ct-voltar` andam; só dá para pular para etapas já vistas.
- `.ct-opcoes` vira escolha única (setas do teclado funcionam) e só libera o `data-ct-proximo` da tela depois de escolher. A escolha dispara o evento `ct-escolha` (`e.detail.valor`). Para ir a uma etapa pelo código: `elemento.ctPassos.vai(2)`.
- Só uma tela? Dispense `data-ct-passos` e os `.ct-tela`: o miolo funciona sozinho.
- Escreva a chamada do produto do usuário. Números do `.ct-placar` precisam ser verdadeiros ou marcados como exemplo.

## Widget: resumo compacto

Painel estreito com o essencial: interruptor, total com olho para esconder valores, variação do dia, linha, atalhos, destaque do que entrou, lista do que vem, escala comparando a renda com inflação e juros, e quatro cartõezinhos. Serve para abrir de um botão no topo, para a janela de um app de bandeja ou barra de menus (Electron, Tauri) ou para ficar fixo ao lado. Não é widget nativo do sistema: é HTML.

```js
C.widget(caixa, { total: 48230.75, saudacao: 'Boa tarde', variacao: { pct: 0.42, valor: 201.3 }, serie: [41, 43, 42, 46],
  indicadores: [{ nome: 'Índice', var: 0.18 }], ligado: true, desde: 'hoje às 12:00', aoLigar: (sim) => {},
  atalhos: [{ nome: 'Proventos', icone: 'moeda', href: '#proventos' }],
  destaque: { valor: 86.4, rotulo: 'entrou na sua conta hoje', cod: 'ABCD3' },
  lista: { titulo: 'A caminho', total: 312.1, itens: [{ cod: 'ABCD3', texto: 'Dividendo · em 2 dias', valor: 148 }] },
  medidor: { titulo: 'Renda ao ano', valor: 6.8, min: 4.1, max: 11.5, pisoNome: 'Inflação', tetoNome: 'Juros', frase: 'acima da inflação' },
  cartoes: [{ icone: 'alvo', valor: 310, texto: 'de renda por mês', barras: [3, 2, 7, 4] }, { icone: 'certo', titulo: 'Imposto', texto: 'nada a pagar' }],
  rodape: 'atualizado 12:00' });

// abrir de um botão: ponha o botão e a caixa dentro de um .ct-w-ancora
C.flutuante(botao, caixa);   // fecha com Esc ou clique fora
```

- Só aparece o que você passar. Ícones: `olho`, `moeda`, `agenda`, `alvo`, `bolsa`, `relogio`, `certo`.
- `valor` numérico num cartão é dinheiro e some com o olho; texto (`'+4,90%'`) fica, com `sobe: true|false` para a cor.
- O olho só esconde da vista (ombro, gravação de tela). Os dados continuam na página.

## Célula editável, pendências e preço na data

```js
// célula da tabela que vira campo; vazia mostra "informar". Enter salva, Esc cancela
C.celula(td, { valor: '', rotulo: 'Corretora', sugestoes: ['Corretora A'], salvar: async (v) => { /* rejeite para desfazer */ } });

// cartão "faltam dados" + gaveta lateral com um campo por item; some quando tudo for preenchido
C.pendencias(caixa, { titulo: 'Faltam datas', texto: 'Por que isso importa.', botao: 'Informar datas',
  itens: [{ cod: 'ABCD3', texto: '30 ações' }], campo: 'date', salvar: async (dados) => {} });

// ao escolher ativo e data, preenche o preço daquele dia (não apaga o que a pessoa digitou)
C.precoNaData({ ativo, data, preco, dica, buscar: async (cod, dia) => null });
```

`buscar` vem do seu servidor: devolva o número ou `null`. A skill não traz cotações.

## Peças só com HTML

| Peça | Como |
|---|---|
| Número que conta ao aparecer | `<span class="ct-kpi-valor" data-ct-valor="569.34" data-prefixo="R$ "></span>` (`data-sufixo`, `data-casas`, `data-inteiro`) |
| Linha mini | `<span data-ct-mini="linha" data-valores="4,9,3,7"></span>` |
| Barras mini | `data-ct-mini="barras"` com `data-forte="maior"`, `"ultima"` ou `"ultimas:2"`; `data-cor="sobe"` para verde |
| Barra de meta | `<span class="ct-meta" data-v="47" data-rotulo="47% da meta"></span>` |
| Faixa de indicadores | `.ct-kpis` > `.ct-kpi` com `.ct-kpi-nome`, `.ct-kpi-valor`, mini-gráfico e `.ct-kpi-pe` |
| Abas em pílula | `.ct-segmento` com `role="tablist"` e botões `role="tab"` (`aria-controls` opcional) |
| Filtro | `.ct-filtro` com botões `aria-pressed` |
| Tabela densa | `table.ct-tabela`, números em `td.is-num` |
| Aviso de demonstração | `p.ct-aviso` |
| Menu que acompanha a rolagem | links `href="#id-da-seção"` no `.ct-trilho`: o item da seção na tela fica marcado sozinho. Em app com rotas, marque `aria-current="page"` no item da rota |
| Selo com número no menu | `<span class="ct-conta" aria-label="3 novos">3</span>` dentro do `a` do trilho |
| Item ativo cheio de acento | `nav.ct-trilho.is-cheio` (o ícone vira pílula cheia) |
| Cores de estado | `.ct-sobe`, `.ct-desce`, `.ct-acento`, `.ct-apagado` |

## Peças com JavaScript

```js
const C = MongardeCarteira;

// fita de cotações que corre e para no mouse
C.fita(caixa, { fixos: [{ nome: 'Juros', valor: '11,25%' }], ativos: [{ cod: 'ABCD3', preco: 31.4, var: 0.84 }], tempo: 40 });

// régua: cada fatia vira um trecho de tracinhos proporcional
C.regua(caixa, { titulo: 'De onde vem a sua renda', fatias: [{ nome: 'ABCD3', pct: 38, valor: 'R$ 488,13' }], nota: 'Toque numa fatia.', aoEscolher: (f) => {} });

// calendário do mês com marcações e detalhe do dia
C.calendario(caixa, { hoje: '2026-12-19', tipos: { com: 'Último dia para ter', paga: 'Dinheiro cai' },
  fontes: { 'Minha carteira': [{ data: '2026-12-15', cod: 'ABCD3', tipo: 'paga', texto: 'R$ 0,31 por ação' }], 'Todo o mercado': [] } });
//  com uma fonte só: eventos: [...] no lugar de fontes

// simulador: quanto um valor viraria reinvestindo a renda
C.neve(caixa, { nome: 'ABCD3', unidade: 'ações', preco: 9.8, sobeAno: 9, rendeAno: 5.5, anos: [5, 10, 15, 20], inicial: 10000, aporte: 0 });

// quedas do ativo perto do índice, crise a crise
C.quedas(caixa, [{ quando: '2020', nome: 'Parada geral', texto: 'Voltou em 5 meses.', ativo: -31.8, indice: -44.9 }], { ativo: 'ABCD3', indice: 'Índice' });

// linha do tempo: pontos clicáveis (setas do teclado também) e detalhe embaixo
C.linhaTempo(caixa, { rotulo: 'Sua carteira hoje teria', chipsTitulo: 'O que mexeu', ativosTitulo: 'Seus ativos naquela época',
  eventos: [{ ano: 2020, nome: 'Parada geral', pct: -18.6, quando: '2020 (março)', tipo: 'Saúde', titulo: 'O mundo fecha as portas', perda: '−R$ 2.540',
    resumo: 'Uma frase do que houve.', secoes: [{ titulo: 'Por que aconteceu', texto: '...' }], licao: 'O que levar disso.',
    chips: [{ nome: 'Ouro', pct: 18 }], ativos: [{ cod: 'ABCD3', pct: -31.8 }], nota: 'Fonte ou aviso.' }] });
//  devolve { abre(i) }; aoEscolher(evento, i) avisa a troca

// velas com média móvel (dados inventados a partir de uma semente)
C.velas(caixa, { qtd: 70, inicio: 17.2, semente: 11, media: 12, rotulo: 'ABCD3', altura: 280 });
```

Utilidades: `C.valor(elemento, 569.34, { prefixo: 'R$ ' })`, `C.mini(elemento, 'barras', [1, 2, 3])`, `C.util.fmt(1234.5)` dá `1.234,50`.

Fora de finanças, as mesmas peças servem: a régua mostra de onde vêm as vendas, o calendário marca entregas, o simulador projeta assinaturas, as quedas comparam meses ruins, a linha do tempo conta a história de lançamentos ou incidentes.

## Cuidados

- Dado de exemplo precisa de aviso (`.ct-aviso`). O simulador é conta simples, **não é recomendação de investimento**: diga isso se a página for pública.
- Com dados reais, passe valores já calculados pelo servidor. As funções só desenham.
- Em React, chame as funções dentro de `useEffect`, num `ref`. As peças com `data-*` ligam no carregamento: em SPA, chame `C.conta(el)` e `C.mini(el, tipo, valores)` à mão.
- A fita para com o mouse ou o foco e fica parada com `prefers-reduced-motion`. Números e barras aparecem prontos nesse caso. Não remova isso.
- Celular: o trilho vira barra fixa embaixo, a faixa de indicadores empilha e a régua rola de lado.
- Na entrega, informe: inspirado no estilo de Matheus Mongarde (Carteirada).
