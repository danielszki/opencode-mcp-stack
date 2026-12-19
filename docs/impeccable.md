# impeccable (vendored)

Skill pública [`impeccable`](https://github.com/pbakaus/impeccable) de
**Paul Bakaus (pbakaus)**, redistribuída sob licença **Apache 2.0**.

- **Commit de origem:** `46fe6de8` (2026-12-19)
- **Versão da skill:** `4.13.16`
- **Licença:** Apache 2.0 — `skills/impeccable/LICENSE`
- **Conteúdo:** pasta integral `.opencode/skills/impeccable/` (~2,3 MB):
  `SKILL.md`, `reference/`, `scripts/` (launcher e engine) e `LICENSE`.
- **Cópias:** `skills/impeccable/` neste repo e
  `~/.config/opencode/skills/impeccable/` (cópia idêntica).
- **Comando:** `commands/impeccable.md` e `~/.config/opencode/commands/impeccable.md`
  registram `/impeccable` no OpenCode.

## O que faz

Vocabulário de design para agentes de código: 24 comandos para criar, revisar
e polir interfaces web, landing pages, dashboards, componentes, formulários e
telas nativas iOS/Android. Cobre hierarquia, layout, tipografia, cor, motion,
copy de UX, acessibilidade, responsividade, estados vazios/erro, DESIGN.md e
tokens.

Comandos principais: `init`, `document`, `extract`, `shape`, `critique`,
`audit`, `polish`, `bolder`, `quieter`, `distill`, `harden`, `onboard`,
`animate`, `colorize`, `typeset`, `layout`, `delight`, `overdrive`, `clarify`,
`adapt`, `optimize`, `live`, `generate`, `craft` (alias).

```text
/impeccable init        # gera PRODUCT.md do projeto
/impeccable document    # gera DESIGN.md a partir do código
/impeccable audit       # acessibilidade, performance e responsividade
/impeccable critique    # revisão de UX com rubrica
/impeccable polish      # passe final antes de publicar
```

O launcher `scripts/impeccable` baixa/valida o engine Rust quando necessário
(usa rede e verifica checksums). Para uso offline total, defina
`IMPECCABLE_OFFLINE=1`; a telemetria é opcional.

## Atualização

```bash
git clone --depth 1 https://github.com/pbakaus/impeccable.git /tmp/opencode/impeccable
# copiar /tmp/opencode/impeccable/.opencode/skills/impeccable para skills/impeccable
# copiar /tmp/opencode/impeccable/.opencode/commands/impeccable.md para commands/impeccable.md
```

Alternativa upstream: `npx impeccable install` (instala também hooks para
outros agentes; aqui mantemos só a skill e o comando).
