---
name: trafego-pago
description: >
  Planeja e analisa tráfego pago no Meta Ads com duas estruturas de teste
  de criativos: teste e controle, ou teto de lance. Use quando o pedido for
  montar, ligar, cortar, escalar ou avaliar campanhas de anúncio no Meta,
  escolher a estrutura de teste, ou quando pedirem /trafego-pago.
---

# Tráfego pago no Meta Ads

Adaptado para este stack a partir do método público publicado em
https://github.com/Fl1ckking/trafego-pago (post salvo do @henriqueebs__).
Texto reescrito; consulte a fonte para a versão do autor.

## Princípio

Estrutura de campanha não compensa oferta fraca, criativo sem gancho ou
página que não converte. A estrutura serve para organizar o teste e
identificar qual criativo e qual oferta realmente funcionam. A maioria dos
anúncios testados não vai vingar; isso é esperado.

## Regras de segurança (obrigatórias)

- Nunca ligue, corte, escale ou altere orçamento sem aprovação explícita do
  dono da conta, com teto de gasto definido.
- Antes de qualquer mudança, apresente: conta, campanha, orçamento atual e
  proposto, critério de corte e prazo de leitura.
- Mudança de orçamento só é avaliada depois de um dia inteiro rodando no
  valor novo.
- Uma oferta por conta de anúncios e uma página por oferta. Não duplique o
  mesmo anúncio na mesma conta, para não competir consigo no leilão.
- Não misture as duas estruturas abaixo na mesma conta.

## Como escolher a estrutura

- **Teste e controle**: quando a conta ainda não tem um custo por aquisição
  (CPA) comprovado, ou quando a venda costuma acontecer dias depois do
  primeiro clique. Sem CPA conhecido, teto de lance é chute.
- **Teto de lance**: quando já se sabe quanto pode custar cada compra e o
  leilão precisa respeitar esse limite desde o primeiro dia.

## Estrutura 1 — Teste e controle

- Cada teste vira uma campanha nova (CBO, um conjunto com os anúncios).
- O que passa no teste vai para uma única campanha de controle.
- Teto de lance, se usado, entra por último e só na controle, depois que o
  CPA da conta estiver estabelecido.
- Teste com pelo menos 3 criativos, diferentes em formato, texto e ângulo.
- Orçamento do teste: cerca de 1 CPA por criativo, com piso prático por
  peça; não dilua verba pequena em muitos criativos.
- Orçamento da controle: cerca de 1 CPA por peça aprovada.

### Leitura e corte

Decida pelo CPA da conta inteira (gasto total dividido pelas vendas reais),
não pelo último clique nem pelo ROAS exibido no anúncio isolado. Um
criativo pode preparar a compra que outro fecha dias depois.

Antes de cortar, observe apenas:

1. Gastou ou não gastou.
2. O CPA da conta subiu ou caiu.

Critérios de referência:

- Produto novo: precisa vender no primeiro ou segundo dia.
- Conta já vendendo: aguarde cerca de 3 dias antes de decidir.
- Não gastou: corte, sem isolar a peça esperando.
- Gastou e o CPA da conta caiu: promova para a controle.
- Gastou e o CPA da conta subiu: corte.
- Na controle, retire peça que ficar uma semana sem gastar ou cujo CPA
  passar de 2x o preço do produto.
- Criativo novo não entra direto na controle; nasce como campanha de teste.

### Escala

- Suba o orçamento em degraus pequenos (referência: +20% a cada 2 dias).
- Mais criativos aprovados = mais capacidade de escala.
- Nem todo nicho escala; defina a meta de lucro diária antes de acelerar.

### Rastreamento

- Mantenha os dados no domínio da oferta; evite rastreadores automáticos que
  recebam o webhook de venda e enxerguem a operação inteira.
- Visita à página e início de checkout devem compartilhar o mesmo
  identificador, e a venda deve casar pelo código presente no link do
  checkout.

## Estrutura 2 — Teto de lance

- O teste já nasce com o custo máximo por compra definido e orçamento baixo.
- Formatos possíveis: uma campanha com um conjunto por ângulo, ou uma
  campanha por conjunto. A conta usa um formato só.
- Nos 3 primeiros dias, o que importa é volume de gasto e se o funil
  converte. Não gastar também é uma resposta.
- Pré-escala: mexa só no orçamento (referência: +20% a +50%), sem alterar o
  lance. Se instabilizar, reduza até voltar ao patamar estável.
- Escala grande não é esticar o teto: é migrar os anúncios vencedores para
  outra conta, sem teto de lance.

## Saída esperada do agente

Ao aplicar esta skill, entregue:

1. Estrutura escolhida e por quê.
2. Desenho das campanhas, conjuntos e criativos.
3. Orçamento por etapa e teto de gasto aprovado.
4. Critérios objetivos de corte, promoção e escala, com prazos de leitura.
5. Riscos e o que será observado no primeiro dia.
