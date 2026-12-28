---
name: proposta-interativa
description: Página de proposta/orçamento interativa em um único HTML para cliente brasileiro: 3 pacotes clicáveis (Essencial, Completo, Sob medida), adicionais por checkbox, total e prazo em tempo real e botão de WhatsApp já preenchido com o escopo escolhido. Use para "proposta interativa", "orçamento clicável", "página de proposta", "proposta.html", "cliente monta o pacote", "calculadora de orçamento".
---

# Página de proposta interativa

Em vez de mandar PDF de orçamento, entregue uma página HTML que o cliente abre, monta o próprio pacote e vê o preço e o prazo mudarem na hora. Quando ele escolhe o que cabe no bolso, para de pedir desconto.

## Quando usar

- Cliente pediu orçamento e você quer fechar mais rápido (dev, designer, agência, consultoria).
- Precisa apresentar 3 níveis de serviço sem mandar planilha.
- O escopo tem opcionais que mudam valor e prazo (itens avulsos, urgência, revisões extras).

## Prompt base (para gerar com OpenCode)

> Cria um arquivo `proposta.html` claro, responsivo e sem dependência externa.
> Coloca 3 pacotes clicáveis (Essencial, Completo e Sob medida) com adicionais opcionais por checkbox.
> Calcula o preço total e o prazo em tempo real com `tabular-nums` conforme o cliente marca cada item.
> Adiciona um botão final que abre o WhatsApp já preenchido com o escopo escolhido e o valor fechado.

## O que a página deve ter

1. **Cabeçalho**: nome de quem contrata, projeto e promessa em uma linha. Sem menu, sem distração.
2. **3 pacotes** em cartões (ou radio) — Essencial, Completo (pré-selecionado) e Sob medida. Cada um com o que inclui, prazo base e preço base em R$.
3. **Adicionais** por checkbox (ex.: página extra, copy, SEO, urgência, revisões). Cada adicional soma valor e dias ao total.
4. **Resumo fixo** (lateral no desktop, barra inferior no mobile): total em R$, prazo estimado em dias úteis e quantidade de itens. Use `font-variant-numeric: tabular-nums`.
5. **Botão de WhatsApp**: abre `https://wa.me/55<DDD><numero>?text=<mensagem>` com o pacote, adicionais marcados, prazo e valor total em texto legível; encode com `encodeURIComponent`.
6. **Validade** da proposta (data) e opção de imprimir/salvar em PDF (`window.print()` com CSS de impressão limpa).

## Regras de implementação

- Um único `.html` autocontido: CSS e JS inline, sem CDN, sem build, sem frameworks. Fontes do sistema.
- Valores e prazos num `const CONFIG` no topo do script, fáceis de editar.
- Acessível: `<fieldset>`/`<legend>`, `<label>` ligado a cada checkbox, foco visível, contraste AA, navegação por teclado e área de toque >= 44px no mobile.
- Responsivo de 360px para cima; nada de overflow horizontal; resumo sempre visível.
- Formatar moeda com `Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })`.
- Preços padrão em R$ e prazo em dias úteis; deixe claro que é estimativa até a confirmação do escopo.
- Nada de dependência externa, rastreadores ou backend: funciona aberto direto do disco ou hospedado como página estática.
- Teste mental de impressão: `@media print` esconde botões e mostra o escopo escolhido.

## Entrega

1. `proposta.html` preenchido com os dados reais do projeto/cliente.
2. Mensagem curta de WhatsApp para acompanhar o link.
3. Cópia do link/arquivo; se hospedar, use página estática (ex.: GitHub Pages/Netlify Drop) e confira no celular antes de enviar.

## Regras

- Não invente preço, prazo ou adicional: use os números que o dono passou.
- A oferta em si (o que está incluso, garantia, urgência) segue a skill `proposta` quando ela existir.
- Sem jargão, sem juridiquês; linguagem do cliente, não do fornecedor.
