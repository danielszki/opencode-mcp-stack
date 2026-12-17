Tarefa agendada diária (X bookmarks -> OpenCode).

Objetivo: todo dia revisar tweets salvos no X (bookmarks) e instalar/atualizar SOMENTE o que for relevante para o OpenCode.

Regras obrigatórias:
- Use o MCP `browse` (Brave real do usuário). Não peça permissão para usar browse.
- Abra https://x.com/i/bookmarks. Se cair em /i/history, clique na aba "Itens Salvos"/"Bookmarks" e confirme que os itens são bookmarks. Extraia os tweets salvos visíveis (id/url do status, autor, data/hora se disponível, texto completo, links externos/GitHub).
- Leia o estado em /home/mint/opencode/opencode-mcp-stack/scripts/state/twitter-saved-opencode.json.
- Ignore tweets salvos em data <= ignore_saved_tweets_on_or_before (2026-12-16). Processe apenas a partir de process_saved_tweets_from (2026-12-17). Se a data do tweet não estiver clara, use o tweet id/ordem com cautela e NÃO reprocesse ids já em processed_tweet_ids.
- Para cada tweet novo: decida se é relevante para OpenCode (skill, MCP server, plugin OpenCode, agente, config/workflow OpenCode, CLI/ferramenta que integre com OpenCode) ou diretamente útil para construir/melhorar sites com OpenCode (ex.: SEO, acessibilidade, performance, deploy, analytics), desde que haja algo instalável/acionável (skill, MCP, script, config, workflow, checklist/recurso incorporável). Ignore o resto.
- Se relevante:
  - Skill ou MCP para OpenCode: instalar/atualizar em /home/mint/opencode/opencode-mcp-stack (skills/ ou mcp-configs/plugins/scripts conforme o caso). Para MCPs, atualizar config exemplo quando apropriado e documentar.
  - Projeto/ferramenta nova standalone: instalar em repo separado privado /home/mint/opencode/opencode-x-imports (ou criar repo privado novo se fizer mais sentido), nunca dentro do opencode-mcp-stack como projeto aleatório.
- Antes de instalar, verifique se já existe (no opencode-mcp-stack, ~/.config/opencode/skills, ~/.config/opencode/agents, ou repos em /home/mint/opencode). Se já existe, atualize somente quando houver mudança real; caso contrário registre como skipped/already_up_to_date.
- Após cada item processado (ou decidido como skip), atualize /home/mint/opencode/opencode-mcp-stack/scripts/state/twitter-saved-opencode.json com last_run_at, processed_tweet_ids, e entradas em installed/updated/skipped (incluindo tweet url/id, repo/url, ação, motivo, timestamp ISO).
- Ao final de uma execução bem-sucedida (mesmo que não haja tweets novos relevantes), defina last_success_at com timestamp ISO e last_run_at.
- Não repita operações. Não instale coisas fora do escopo OpenCode.
- Ao final, faça commit apenas das mudanças reais no opencode-mcp-stack (não commite segredos). Se houver mudança no opencode-x-imports, commite lá também. Não faça push a menos que o remote exista e esteja configurado; registre no estado se push ficou pendente.
- Responda com resumo curto: novos tweets encontrados, instalados, atualizados, ignorados.
