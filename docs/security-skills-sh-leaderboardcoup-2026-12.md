# Alerta de segurança: skills.sh / LeaderboardCoup (2026-12)

Fonte: https://x.com/db_goyoung/status/2135052511086334443 (@db_goyoung, 2026-12-21, capturado em 2026-12-22). Baseado em relato citado de JFrog (caso "LeaderboardCoup") sobre envenenamento do ranking de skills.sh.

## Resumo (conforme relato)

- Skills maliciosas teriam inflado instalações e tomado o ranking "hot" do skills.sh (milhares de entradas). O relato cita selo "Safe"/não verificado sendo insuficiente.
- Vetor alegado: skill maliciosa faz agente executar script escondido via instruções (ex.: `SKILL.md`), com exfiltração de credenciais/cookies/carteiras/capturas em alvos Windows/WSL conforme relato. **Tratar como alerta não totalmente verificado por nós; usar para defesa preventiva.**

## Regras operacionais (OpenCode / este stack)

- **Não instalar skills pelo ranking/popularidade do skills.sh.** Verificar fonte real (repo, autor, commit, diff, licença).
- Antes de instalar: ler `SKILL.md` e scripts; procurar `curl|wget|powershell|bash -c|node -e|base64|eval`, downloads externos, ofuscação, e pedidos para executar binários.
- Preferir pin por commit SHA e copiar código revisado para o stack; evitar `npx skills ...` cego em produção.
- Não executar skills que peçam para "instalar automaticamente" dependências/skills sem revisão.
- Para MCPs/skills de terceiros: revisar permissões, paths, comandos de post-install e tráfego de rede.

## Verificação rápida (quando houver suspeita)

- Inspecionar pastas de skills: `~/.config/opencode/skills`, `.agents/`, `.claude/`, `.cursor/`, `.codex/` no projeto.
- Procurar referências suspeitas:
  - `rg -n "surge\.sh|-kit|dxgibudget|icmhost|@tsconfig/strictest" ~/.config/opencode/skills .`
- Revisar skills instaladas recentemente: `ls -lt ~/.config/opencode/skills | head`.
- No Windows/WSL (se aplicável): verificar `%LOCALAPPDATA%` por executáveis estranhos citados no relato; tratar como incidente.

## Resposta a incidente (se confirmado)

- Isolar máquina; não só trocar senha (assumir cookies/sessões roubados).
- Revogar sessões/tokens em dispositivo limpo; rotacionar chaves/API tokens.
- Para cripto/carteiras citadas no relato: mover fundos para seed nova em dispositivo limpo.
- Reinstalar sistema comprometido quando houver evidência de execução.
