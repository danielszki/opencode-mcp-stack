---
name: estilo-mongarde
description: Aplica o estilo visual de Matheus Mongarde (o do ZapFlow OS) em qualquer interface - painel sóbrio em preto, branco e cinza, cartões muito arredondados, menu lateral flutuante, medidores de vidro com acento coral, temas claro e escuro. Use sempre que pedirem "estilo ZapFlow", "estilo Mongarde", "design do zapflow", "igual ao zapflow", ou um redesign/tela nova de dashboard, CRM, sistema financeiro ou painel administrativo "nesse estilo", mesmo sem citar o nome. Também cobre o modo vitrine, para landing page no estilo do site deidegraca.com.br - bonecos ou robozinhos de pelúcia em 3D andando, mascote e demo jogável - e o modo carteira, para painel de investimentos, finanças ou métricas no estilo do Carteirada - fundo areia e caramelo ou terminal escuro e laranja, números em letra mono, fita de cotações, mini-gráficos, calendário de proventos, simulador, linha do tempo de crises tela de abertura com mural de cotações e widget de resumo. Também o modo garimpo, para sistema de vendas, prospecção ou CRM no estilo do Garimpo - paisagem com céu, mapa de curvas de nível e terreno em corte, menu em camadas de terra, destaque em ouro, funil em losangos e esteira em colunas.
---

# Estilo Mongarde

> Estilo criado por **Matheus Mongarde** no [ZapFlow OS](https://github.com/matheusmongarde/zapflow) (licença MIT).
> Esta skill só empacota o trabalho dele. O crédito do visual é dele.

## Atualização

Se `~/.estilo-mongarde` existir, rode `bash ~/.estilo-mongarde/install.sh --check` (Windows: `install.ps1 -Check`) antes de começar. Havendo versão nova, avise o usuário em uma linha e só atualize se ele pedir.

## Versões

Padrão é o original. Se o usuário pedir outra cara, ofereça: `energia` (fundo quente e coral, números condensados, para academia, loja, operação), `oceano` (azul), `floresta` (verde). Carregue `assets/temas/<nome>.css` depois do CSS original e ponha `data-estilo="<nome>"` no `<html>`. Peças extras (cartões de número grande, blocos, anel, anilhas, calendário de calor, faixa por hora): `assets/temas/pecas.css`, classes `.vr-*`.

As versões e peças `.vr-*` são acréscimos desta skill, não do design original: não as atribua a Matheus Mongarde.

## Painel, vitrine, carteira ou garimpo

- **Painel** (padrão): sistema, CRM, dashboard. Siga o resto deste arquivo.
- **Vitrine**: landing page ou página de divulgação, "igual ao deidegraca", bonecos, robozinhos, mascote, demo jogável. Leia `references/vitrine.md` e use só `assets/vitrine/`. Não misture com `styles.css` e `kit.css` na mesma página.
- **Carteira**: painel de números (investimentos, renda, finanças pessoais, vendas), "igual ao Carteirada", cara de terminal, fita de cotações, calendário de proventos, simulador, linha do tempo de crises, tela de entrada com mural de cotações, widget de resumo (barra de menus), célula editável. Leia `references/carteira.md` e use só `assets/carteira/`. Também não misture com o CSS do painel.
- **Garimpo**: sistema com funil (prospecção, vendas, CRM, cobranças), "igual ao Garimpo", paisagem no fundo, menu em camadas, esteira. Leia `references/garimpo.md` e use só `assets/garimpo/`.

## Antes de codar

1. Abra as imagens de `assets/telas/` que mais parecem com o pedido. Elas são a referência que manda: CSS certo com composição errada não parece o original.
   - `mesa.jpg` menu lateral, cabeçalho, medidores de vidro · `processos.jpg` indicadores, painéis brancos, linha do tempo · `central.jpg` saudação grande e mapa · `conexoes.jpg`, `empresas.jpg`, `construtor.jpg` formulários e listas.
2. Olhe o projeto alvo (framework, CSS atual, Tailwind ou não) e diga em poucas linhas o que vai mudar.
3. Mude só a aparência. Regras de negócio, rotas e dados ficam como estão.

## Instalar

```bash
npm i @fontsource-variable/plus-jakarta-sans @fontsource/ibm-plex-mono lucide-react
```

```ts
import '@fontsource-variable/plus-jakarta-sans';
import '@fontsource/ibm-plex-mono/400.css';
import './styles.css';  // sistema inteiro: tokens, casca, telas
import './kit.css';     // depois: indicadores, painéis, vidro, ajustes finais
```

Copie os dois de `assets/original/`, **mantendo o comentário de crédito e o `LICENSE-ZapFlow.txt`** (condição da MIT). São grandes de propósito: traga o sistema completo e só enxugue se o usuário pedir. Tema escuro: `data-theme="dark"` no `<html>`.

Em projeto Tailwind, importe estes CSS depois do preflight e leve os tokens (`:root` e `[data-theme='dark']`) para o tema.

## O que faz parecer o original

- **Cor é informação.** Base preta, branca e cinza. Verde, laranja, vermelho e azul só para estado. Sem neon, sem brilho, sem degradê decorativo.
- **Um acento só no painel de vidro:** coral (`--ci-acento`), e apenas para progresso, "agora" e pico.
- **Ação principal é preta** no claro e branca no escuro (`--acao`), em pílula.
- **Raios grandes:** cartões 20 a 26px, painel externo maior, controles 12px, chips 999px.
- **Profundidade suave:** borda quase invisível mais sombra larga e fraca.
- **Tipografia:** Plus Jakarta Sans. Títulos grandes e **leves** (400, letter-spacing negativo); números grandes, `tabular-nums`, com o contexto pequeno e cinza ao lado.
- **Ícones** `lucide-react`, em círculo ou quadrado arredondado neutro.
- **Menu lateral solto** da borda, arredondado; item ativo é bloco escuro inteiro, contadores à direita.
- **Respiro:** grade de 8px, vãos de 12 a 16px, uma coluna central (até ~1280px).

## Onde procurar

| Preciso de | Abra |
|---|---|
| Como montar tela, janela, abas, conversa | `references/padroes.md` |
| Ícone certo e tamanhos | `references/icones.md` (arquivos em `assets/icones/`) |
| Landing page, bonecos 3D, demo jogável | `references/vitrine.md` (arquivos em `assets/vitrine/`) |
| Painel de investimentos, finanças, números com mini-gráficos | `references/carteira.md` (arquivos em `assets/carteira/`) |
| Vendas, funil, CRM com paisagem | `references/garimpo.md` (arquivos em `assets/garimpo/`) |
| Menu lateral em camadas no painel, "menu do Garimpo" | `references/menu-camadas.md` (arquivos em `assets/menu-camadas/`) |
| Achar uma classe | `references/classes.md`, depois `grep` em `assets/original/` |
| Componentes React prontos | `assets/componentes/` (`Kit.tsx`, `Medidores.tsx`, `BuscaCliente.tsx`, animações) |
| Como o original montou uma tela | `assets/codigo-telas/` (referência: depende dos dados dele, copie a marcação) |

Os componentes perderam as pastas originais: ajuste imports como `../../lib/fotos` para `./fotos`.

**Ícones são parte do estilo.** Use os do Lucide em menu, botões, abas, indicadores e cabeçalhos de painel. Nunca emoji nem caractere no lugar de ícone. Sem React, cole o SVG de `assets/icones/svg/`.

## Antes de entregar

- Compare sua tela lado a lado com a imagem de referência (screenshot, se der).
- Confira claro, escuro e largura de celular.
- Não use o nome nem o logo do ZapFlow no produto de destino.
- Informe na entrega: estilo de Matheus Mongarde (ZapFlow OS, MIT).
