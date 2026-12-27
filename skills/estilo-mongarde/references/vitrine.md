# Modo vitrine

Para página de divulgação. Inspirado em [deidegraca.com.br](https://deidegraca.com.br), de Matheus Mongarde. O código e os bonecos daqui são próprios: **não copie os personagens, textos, imagens ou arquivos do site dele**. Crie a turma do projeto do usuário.

**Inspire-se, não replique.** Escreva títulos novos, escolha cores e cenário do ramo do usuário (o toldo e o piso xadrez são da padaria de exemplo) e mude a composição quando o produto pedir.

Os exemplos ficam no repositório, fora da pasta da skill: [página completa](https://github.com/xCONEx/estilo-mongarde/blob/main/exemplos/vitrine.html), [peças extras](https://github.com/xCONEx/estilo-mongarde/blob/main/exemplos/vitrine-pecas.html) e [tutorial com página mínima](https://github.com/xCONEx/estilo-mongarde/blob/main/docs/vitrine.md).

## O que faz parecer

- **Topo chapado em uma cor só**, a do projeto, com texto quase preto do mesmo matiz. Borda de toldo embaixo (`.vt-toldo`), e o resto da página quase preto (`#08080a`).
- **Título enorme e curto** em Passion One 900, entrelinha 0.88. Duas linhas, com ponto final. Texto corrido em Source Sans 3.
- **Frase falada e bem-humorada**, sem jargão. Uma ideia por seção.
- **O produto se prova na página:** a demo funciona de verdade, sem cadastro. Print não substitui.
- **Mascote sentado na borda da demo**, que pula quando a pessoa termina.
- **Poucas peças:** pílulas, cartões chapados sem borda, dourado só na ação principal fora do topo.

## Montar

1. Copie `desfile.js`, `vitrine.js` e `vitrine.css`. Ponha `class="vt"` no `<body>` e carregue as fontes Passion One (700, 900) e Source Sans 3 (400, 600, 700).
2. Defina `--vt-cor` e `--vt-tinta` no `<body>`. Contraste mínimo entre as duas: 4.5:1.
3. Carregue `desfile.js` antes de `vitrine.js`.

| Peça | Como |
|---|---|
| Entrada ao rolar | `class="vt-entra"`, atraso com `style="--i:1"` |
| Palavra riscada que vira outra | `<span class="vt-vira" data-novo="certa.">no chute.</span>` |
| Abas | `.vt-abas` com `role="tab"` e `aria-controls` |
| Demo jogável | `MongardeVitrine.demo(caixa, opções)` |
| Desfile com barra de escolha | `MongardeVitrine.rua(seção, { itens })` |
| Foto do boneco (PNG transparente) | `await MongardeDesfile.retrato(item, { tamanho, giro, feliz })` |
| Boneco comemorando | `festa(id)`, no retorno de `rua` ou `criar` |

## Bonecos

```js
{ id: 'bipe', nome: 'Bipe', selo: 'novo', texto: 'O robô que responde os clientes.', link: '/bipe',
  cor: '#3f83f0', forma: 'cubo', rosto: 'tela', acessorio: 'antena' }
```

- `forma`: `cubo`, `bola`, `gota`, `torre`
- `rosto`: `olhos` (padrão), `feliz`, `pisca`, `tela` (robô, com visor aceso)
- `acessorio`: `antena`, `folha`, `fone`, `bone`

Dê a cada um cor e silhueta diferentes. De 5 a 14 itens fica bom; com menos de 8 a turma se repete para fechar a volta. Forma nova: acrescente em `FORMAS` (largura, altura, profundidade e expoente: 2 é esfera, maior é mais quadrado).

Eles andam sozinhos, piscam, olham para o mouse, acenam e pulam ao ser escolhidos. Dá para arrastar, clicar ou usar o teclado.

## Demo

Escolha a tarefa mais comum do produto e deixe a pessoa fazê-la em até um minuto. `passos` são as etapas, `vezes` quantas repetições, `ajustes` os números que ela muda, `soma` o que entra no placar e `pausa` a tela de contagem (opcional). Use dados inventados e diga que são de exemplo.

## Peças extras

Copie também `pecas.css` e `pecas.js`, carregados depois de `vitrine.css` e `vitrine.js`. Escolha **uma** por produto, a que mais parece com o uso real.

```js
const V = MongardeVitrine;

// cartas: aprovar ou passar, arrastando ou nos botões
V.cartas(caixa, { titulo, aprovar: 'Aprovar', passar: 'Passar', mascote,
  cartas: [{ de: 'Estoque', sobre: 'Compra da semana', destaque: 'Faltam 12 kg.', texto: 'Acaba na quinta.', sim: 'Pedido feito.', nao: 'Fica para depois.' }],
  fim: (aprovadas, total) => ({ nome: 'Pilha vazia.', texto: `${aprovadas} de ${total} aprovadas.` }) });

// conversa: respostas prontas, por botão ou palavra-chave (ignora acento e maiúscula)
V.conversa(caixa, { nome, status: 'online', inicio: ['Oi!'],
  respostas: [{ pergunta: 'Quanto custa?', chaves: ['preço', 'quanto'], resposta: 'R$ 45.' }],
  semResposta: 'Vou chamar alguém.', aoResponder: (resposta, quantas) => {} });

// trocas: cada decisão liga a classe tem-<id> em `pagina`; escreva o CSS de cada uma
V.trocas(caixa, { pagina, decisoes: [{ id: 'cor', nome: 'Escolher uma cor' }], placar: (faltam) => 'problemas', tudo: 'Arrumar tudo', volta: 'Voltar', mascote });

// cofre: brincadeira, não segurança. Prêmio de verdade se confere no servidor, em `confere` (aceita Promise)
V.cofre(caixa, { titulo, casas: 3, confere: (codigo) => codigo === '612', dicas: ['...'], premio: { nome, texto, link, acao }, mascote });

// rolagem: põe --p (0 a 1) na seção e liga cada .vt-passo na sua faixa
V.rolagem(secao, (p) => {});
```

`trocas` fica ao lado da página dentro de `.vt-antes-depois`. A marcação da `rolagem`:

```html
<section class="vt-rolagem" style="--altura: 350vh"><div class="vt-fixo">
  <video src="cena.mp4" muted playsinline preload="auto"></video>
  <p class="vt-passo" data-de="0" data-ate=".4">Role.</p>
</div></section>
```

O vídeo é opcional: sem ele, anime com `calc(var(--p) * ...)`. Com ele, use MP4 curto e com muitos quadros-chave (`ffmpeg -i entrada.mp4 -an -c:v libx264 -g 8 -movflags +faststart cena.mp4`), senão a rolagem engasga.

Várias cores na mesma página: ponha `--vt-cor` e `--vt-tinta` em cada seção, e `--vt-depois` com a cor da próxima, para a borda emendar.

## Cuidados

- O Three.js (MIT) vem do jsDelivr só quando o desfile se aproxima da tela. O `retrato` baixa na hora: em produção, gere a foto uma vez, salve em WebP e use o arquivo.
- Com Three.js instalado no projeto, passe `three: await import('three')` e nada vem de fora. Com CSP, libere o domínio ou use essa opção.
- Em React, crie dentro de `useEffect` com `MongardeDesfile.criar` e chame `destruir()` na limpeza.
- O desfile pausa fora da tela, reduz a qualidade em aparelho lento, fica parado com `prefers-reduced-motion` e vira lista de nomes sem WebGL. Não remova isso.
- Na entrega, informe: inspirado no estilo de Matheus Mongarde (deidegraca.com.br).
