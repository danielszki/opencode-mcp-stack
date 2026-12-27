# Menu em camadas (modo painel)

O menu lateral do Garimpo, de Matheus Mongarde, levado para o modo painel: camadas em onda com textura, escada, bateia que anda até a tela aberta, um módulo aberto por vez e rodapé escuro. Use quando pedirem "o menu do Garimpo", "sidebar em camadas" ou o painel com esse menu. Código próprio.

Exemplo no repositório: [exemplos/menu-camadas.html](https://github.com/xCONEx/estilo-mongarde/blob/main/exemplos/menu-camadas.html).

## Montar

1. Monte o painel como sempre (`styles.css`, `kit.css`, `casca.js`).
2. Depois deles, carregue `assets/menu-camadas/menu-camadas.css` e, no fim da página, `menu-camadas.js`.
3. Use `class="sidebar camadas"`. Para só cinzas, fiel à regra de cor do painel: `class="sidebar camadas neutro"`.

O HTML do menu não muda: cada `<p class="sb-secao menu-txt">` com os `.nav-item` seguintes vira uma camada que abre e fecha. Os itens antes da primeira seção ficam sempre à vista. A soma dos `.nav-badge-red` aparece no módulo fechado.

Rodapé opcional, depois do `nav`: `<div class="mc-pe">` com `.nav-item` (conexões, conta, usuário).

Em app com rotas, chame `MongardeCamadas.marcar()` depois de mudar o `.nav-item.active`. Em React, o script mexe no DOM do menu: prefira escrever as camadas no próprio componente, usando só o CSS e as classes `.mc-camada`, `.mc-ramo` e `.mc-pe`.
