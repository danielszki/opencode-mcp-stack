# Skills externas instaladas (créditos e licenças)

Estas skills foram copiadas de repositórios públicos de terceiros e redistribuídas
sob suas licenças originais. Os autores e as licenças constam abaixo.

## Skills de registry (autoskills)

| Skill | Autor | Repo | Licença |
|---|---|---|---|
| 203 skills de stack | 75 projetos upstream, curados por midudev | https://github.com/midudev/autoskills | CC BY-NC 4.0 (registry) / licença de cada origem |

### autoskills registry (CC BY-NC 4.0)
Stack curado e auditado de 203 skills que cobrem 118 tecnologias (React, Next.js,
Vue, Expo, Flutter, Android, Cloudflare, Three.js, GSAP, Rails, Django, Terraform,
WordPress e mais), com manifesto SHA-256 e parecer de revisão por skill. Detalhes,
cobertura completa e flags em `docs/autoskills-registry.md`.

## Instaladas (Apache 2.0)

| Skill | Autor | Repo | Licença |
|---|---|---|---|
| `openmotion` (+ 6 especialistas) | nexu-io | https://github.com/nexu-io/openmotion | Apache 2.0 |
| `impeccable` | Paul Bakaus (pbakaus) | https://github.com/pbakaus/impeccable | Apache 2.0 |

## Instaladas (MIT)

| Skill | Autor | Repo | Licença |
|---|---|---|---|
| `motion-design` | LottieFiles | https://github.com/LottieFiles/motion-design-skill | MIT |
| `hairline-create` | Lucas Marques | https://github.com/lucasmarkes/hairline | MIT |
| `hairline-adopt` | Lucas Marques | https://github.com/lucasmarkes/hairline | MIT |
| `anatomy` | Ryan (@wheresryan22) | https://github.com/wheresryan22/anatomy | MIT |
| `unslop-ui` | Felipe Basurto | https://github.com/felipebasurto/unslop-ui | MIT |
| `humanizer` | Siqi Chen | https://github.com/blader/humanizer | MIT |
| `00-operador-garimpo` … `08-arquitetura-operacao-24-7` (9 skills) | Matheus Mongarde | https://github.com/matheusmongarde/garimpo | MIT |
| `chicote` | Matheus Mongarde | https://github.com/matheusmongarde/chicote | MIT |
| `yichen-research` | mcncarl | https://github.com/mcncarl/yichen-research-skill | MIT |

### chicote
Constrói sites e landing pages que vendem e depois mede a página num Chromium
de verdade até bater 100: 70 pontos de portões (CTA na dobra, contraste, alvo
de toque, LCP, CLS, peso, SEO, tipografia, profundidade, eixo) em três
aparelhos, mais 30 de rubrica com evidência. Exige `npm install` e
`npm run instalar` (Chromium) para os passos de medição. Detalhes em
`docs/chicote.md`.

### garimpo (prospecção e vendas)
Nove skills de operação comercial de ponta a ponta — do Google Maps ao Pix:
prospecção fria multi-canal, pesquisa de lead, negociação consultiva, quebra de
objeções, follow-up, lista negra/anti-jargão, psicologia por perfil e
arquitetura de operação 24/7. A `00-operador-garimpo` opera o sistema garimpo
pela API `/api/v1`; as `01`–`08` são as mesmas do repo `skill-prospeccao`.
Detalhes em `docs/garimpo.md`.

### motion-design
Universal motion design principles for AI agents — timing, easing, choreography,
and Disney animation principles adapted for UI. Filosofia-first,
implementation-agnostic (CSS, Framer Motion, GSAP, Lottie, Spring, etc.).
Estrutura: `SKILL.md` + `director/` + `patterns/` + `reference/`.

### hairline-create / hairline-adopt
Isometric line figures that answer the pointer, no engine Hairline.
`hairline-create` desenha uma figura nova a partir de uma ideia;
`hairline-adopt` reconstrói um SVG que você já tem como figura Hairline.
Ambas entregam um HTML autocontido sem dependências.

### unslop-ui
Corta os tells de IA de copy de interface e gráficos: eyebrows, numeração 01/02/03,
subtítulos redundantes, legendas que explicam o visível, badges e status dots
decorativos. Com `--surface` também corrige gradientes, espaçamento fora de escala,
pesos pesados e movimento decorativo. Detalhes em `docs/unslop-ui.md`.

### humanizer
Reescreve prosa removendo os padrões de escrita que denunciam IA (não-X-mas-Y,
fechos de linha única, tríades forçadas, travessões, inflação, vocabulário gasto)
sem alterar o conteúdo nem a voz do autor. Complementa o `unslop-ui` (prosa vs.
interface). Detalhes em `docs/humanizer.md`.

### openmotion (Apache 2.0)
7 skills de produção de vídeo/motion graphics com o OpenMotion Studio (alternativa
open-source a Claude Motion/CapCut): director, media, production, recreate,
template-to-video, video-to-template, mais a skill raiz que conecta o MCP local.
Detalhes em `docs/openmotion.md`.

### anatomy
Figuras isométricas interativas que explicam ideias técnicas como objetos
físicos reais (SVG, opcional WebGL shaders e 3D, PDF A4 imprimível).
Framework-free (TS/JS) e React/Next.js. Requer Node.js 20.10+ e Chrome/Chromium
para os checks.

### impeccable (Apache 2.0)
Vocabulário de design para agentes de código com 24 comandos (`init`,
`document`, `critique`, `audit`, `polish`, `bolder`, `quieter`, `harden`,
`typeset`, `layout`, `animate`, `adapt`, `optimize`, `live`, `generate` etc.)
para criar, revisar e polir sites, landing pages, dashboards, componentes e
telas nativas. Inclui o comando `/impeccable` em `commands/impeccable.md`.
Detalhes em `docs/impeccable.md`.

### yichen-research (MIT)
Pesquisa posts, perfis, comentários, transcrições e tendências públicas em 16
plataformas (X, TikTok, YouTube, Reddit, LinkedIn, Instagram, Bilibili, Weibo,
WeChat, Zhihu, Douyin, Xiaohongshu, Kuaishou, Facebook, Threads etc.). Funciona
offline com CSV e com fontes gratuitas; Python 3.9+ padrão, sem chave. Detalhes
em `docs/yichen-research.md`.

## Skills iart.ai (motion graphics / vídeo)

Este repo também traz `skills/iart-motion/` — 55 skills de motion graphics,
animação e vídeo (iart.ai, MIT), ver `docs/iart-motion-skills.md`.

## Não instaladas

- `motiondivision/ai-kit` — **sem licença** no repo. Não redistribuível.
- `remotion-dev/skills` — **sem licença** no repo (package.json privado). Não redistribuível.
- `www.typingmind.com/skills` — não é uma skill, é um diretório de ~98k skills
  de terceiros, cada uma com sua própria licença.

## Atualização manual

```bash
cd /tmp/opencode
git clone https://github.com/LottieFiles/motion-design-skill.git
git clone https://github.com/lucasmarkes/hairline.git
git clone https://github.com/wheresryan22/anatomy.git
# compare com skills/<id>/ e replique o que mudou
```

## Instalação global no OpenCode V2

Além deste repo, as skills ficam disponíveis globalmente em
`~/.config/opencode/skills/<id>/` (cópia idêntica). O OpenCode V2 descobre
automaticamente por esse caminho. Para carregar sem confirmação, adicione ao
`opencode.json`:

```json
{
  "permissions": [
    { "action": "skill", "resource": "motion-design", "effect": "allow" },
    { "action": "skill", "resource": "hairline-create", "effect": "allow" },
    { "action": "skill", "resource": "hairline-adopt", "effect": "allow" },
    { "action": "skill", "resource": "anatomy", "effect": "allow" }
  ]
}
```

## Instalação direta (upstream)

Com o CLI `skills` (vercel-labs/skills) ou `npx skills add <user>/<repo>`:

```bash
npx skills add LottieFiles/motion-design-skill
npx skills add lucasmarkes/hairline
npx skills add wheresryan22/anatomy
npx skills add felipebasurto/unslop-ui -g
```
