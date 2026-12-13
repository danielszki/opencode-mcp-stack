# OpenCode Infinite — instalação local

> Wrapper desktop do OpenCode (jekooo/opencode-infinite, MIT/GPLv3) que mantém o chat
> funcionando quando a cota free-tier acaba: gira o IP de saída (proxy/túnel/WARP),
> testa a rota numa sessão descartável e retoma a mesma conversa.

## Versão atual

- **2.65.0** — Rune (nativo Rust, ~500 MB unpacked) / Electron (~1 GB)
- Fonte: https://gitlab.com/jekooo/opencode-infinite

## Instalação neste sistema (Mint/Linux x64)

O binário Rune (233 MB) **não é commitado** neste repo (limite do GitHub ~100 MB/arquivo).
Baixe sob demanda:

```bash
mkdir -p ~/opencode/opencode-mcp-stack/bin
cd ~/opencode/opencode-mcp-stack/bin
curl -fL -o opencode-infinite-rune \
  "https://gitlab.com/api/v4/projects/88367491/packages/generic/opencode-infinite/2.65.0/OpenCode-Infinite-Rune"
chmod +x opencode-infinite-rune
./opencode-infinite-rune
```

Na primeira execução ele desempacota em `~/.local/share/rune-opencode-portable`.
Verifique o SHA-256 contra o `SHA256SUMS` da release antes de rodar.

Alternativas:
- **Electron AppImage:** `OpenCode-Infinite.AppImage` (Linux x64)
- **Terminal launcher:** `opencode-infinite.sh` (single-file, sem instalador)

## Uso com nosso OpenCode Desktop

1. Mantenha seu `opencode` CLI atual (`~/.npm-global/bin/opencode`, v2.4.1) — o Infinite
   usa o mesmo CLI sidecar e o mesmo perfil (`~/.config/opencode/`).
2. Abra o Infinite, ative **Auto** e ele cuidará da rotação quando o limite free-tier bater.
3. Credenciais ficam no perfil local (`auth.json`, `service.json`) — nada é coletado.

## Atualizar

Baixe a nova versão da release no GitLab e substitua o arquivo em `bin/`.
Nunca commite o binário — atualize apenas este README com a nova versão/URL.

## Licença

MIT (README upstream) / GPLv3 (GitLab) — ver LICENSE no repo upstream.
Este repo (opencode-mcp-stack) apenas documenta e referencia o instalador;
não redistribui o binário.
