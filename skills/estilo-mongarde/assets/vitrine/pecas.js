/* Peças extras do modo "vitrine": cartas, conversa, trocas, cofre e rolagem.
   Código próprio desta skill (MIT), inspirado nas demos de deidegraca.com.br, de Matheus Mongarde.
   Carregue depois de vitrine.js. Guia com exemplos: references/vitrine.md */
(function () {
  const { el, botao, repete, parado } = window.MongardeVitrine.util;
  const oba = (m) => m && repete(m, 'is-oba');
  const topoDe = (nome, sub) => { const t = el('div', 'vt-caixa-topo'), s = el('span', '', sub); t.append(el('b', '', nome), s); return { t, s }; };

  /* { titulo, cartas: [{ de, sobre, destaque, texto, sim, nao }], aprovar, passar, fim: (aprovadas, total) => ({ nome, texto }), mascote } */
  function cartas(caixa, o) {
    let n = 0, sims = 0, g = null;
    const { t, s } = topoDe(o.titulo, ''), pilha = el('div', 'vt-pilha'), pe = el('div', 'vt-decide'), fala = el('p', 'vt-fala');
    const nao = botao('vt-bt is-fosco', o.passar || 'Passar', () => decide(false)), sim = botao('vt-bt', o.aprovar || 'Aprovar', () => (n === o.cartas.length ? comeca() : decide(true)));
    fala.setAttribute('role', 'status'); pe.append(nao, sim, fala); caixa.classList.add('vt-caixa'); caixa.replaceChildren(t, pilha, pe);
    const topo = () => pilha.querySelector('.vt-carta:not(.is-foi)');
    const arruma = () => { pilha.querySelectorAll('.vt-carta:not(.is-foi)').forEach((c, i) => { c.style.setProperty('--n', Math.min(i, 3)); c.setAttribute('aria-hidden', i > 0); }); const r = o.cartas.length - n; s.textContent = r ? `${r} para decidir` : 'Tudo decidido'; };
    function comeca() {
      n = sims = 0; nao.hidden = false; sim.textContent = o.aprovar || 'Aprovar'; fala.textContent = 'Arraste o cartão ou use os botões.';
      pilha.replaceChildren(...o.cartas.map((c, i) => { const a = el('article', 'vt-carta'); a.style.zIndex = o.cartas.length - i; a.append(el('b', '', c.de), el('small', '', c.sobre)); if (c.destaque) a.append(el('strong', '', c.destaque)); if (c.texto) a.append(el('p', '', c.texto)); a.append(el('i', 'is-sim', 'Sim'), el('i', 'is-nao', 'Não')); return a; })); arruma();
    }
    function decide(ok) {
      const a = topo(), c = o.cartas[n]; if (!a) return; a.classList.add('is-foi'); a.style.transform = `translateX(${ok ? 130 : -130}%) rotate(${ok ? 14 : -14}deg)`; setTimeout(() => a.remove(), 400);
      n++; if (ok) sims++; fala.textContent = ok ? c.sim : c.nao; arruma();
      if (n === o.cartas.length) { const f = o.fim(sims, n), d = el('div', 'vt-fim'); d.append(el('h2', '', f.nome), el('p', '', f.texto)); pilha.append(d); nao.hidden = true; sim.textContent = 'De novo'; oba(o.mascote); }
    }
    const marca = (a, dx) => { a.querySelector('.is-sim').style.opacity = Math.min(1, Math.max(0, dx / 90)); a.querySelector('.is-nao').style.opacity = Math.min(1, Math.max(0, -dx / 90)); };
    pilha.addEventListener('pointerdown', (e) => { const a = topo(); if (a && !e.button && a.contains(e.target)) { g = { a, x: e.clientX, dx: 0 }; pilha.setPointerCapture(e.pointerId); } });
    pilha.addEventListener('pointermove', (e) => { if (!g) return; g.dx = e.clientX - g.x; g.a.classList.add('is-solta'); g.a.style.transform = `translateX(${g.dx}px) rotate(${g.dx / 22}deg)`; marca(g.a, g.dx); });
    const larga = (e) => { if (!g) return; const { a, dx } = g; g = null; a.classList.remove('is-solta'); if (e.type === 'pointerup' && Math.abs(dx) > 90) return decide(dx > 0); a.style.transform = ''; marca(a, 0); };
    pilha.addEventListener('pointerup', larga); pilha.addEventListener('pointercancel', larga); comeca();
  }

  /* { nome, status, inicio: ['texto'], respostas: [{ pergunta, chaves: ['preço'], resposta }], semResposta, aoResponder: (resposta, quantas) => {} } */
  function conversa(caixa, o) {
    const { t, s } = topoDe(o.nome, o.status || 'online'), fio = el('div', 'vt-fio'), chips = el('div', 'vt-chips'), form = el('form', 'vt-escreve'), campo = el('input'), envia = el('button', 'vt-bt', 'Enviar');
    let quantas = 0, ocupado = false; fio.setAttribute('role', 'log'); fio.tabIndex = 0; campo.placeholder = 'Escreva uma mensagem'; campo.setAttribute('aria-label', 'Mensagem'); campo.maxLength = 200;
    const simples = (x) => x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    const balao = (x, meu) => { const b = el('p', meu ? 'is-meu' : '', x); fio.append(b); fio.scrollTop = fio.scrollHeight; return b; };
    function manda(texto, r) {
      if (ocupado || !texto) return; ocupado = true; balao(texto, true); s.textContent = 'digitando…';
      r = r || o.respostas.find((x) => (x.chaves || []).some((c) => simples(texto).includes(simples(c))));
      setTimeout(() => { balao(r ? r.resposta : o.semResposta); s.textContent = o.status || 'online'; ocupado = false; o.aoResponder?.(r || null, ++quantas); }, parado ? 0 : 900);
    }
    o.respostas.filter((r) => r.pergunta).forEach((r) => { const b = botao('vt-chip', r.pergunta, () => { if (ocupado) return; b.remove(); manda(r.pergunta, r); fio.focus({ preventScroll: true }); }); chips.append(b); });
    form.append(campo, envia); form.addEventListener('submit', (e) => { e.preventDefault(); if (ocupado) return; manda(campo.value.trim()); campo.value = ''; });
    const corpo = el('div', 'vt-conversa'); corpo.append(fio, chips); caixa.classList.add('vt-caixa'); caixa.replaceChildren(t, corpo, form); (o.inicio || []).forEach((x) => balao(x));
  }

  /* Cada decisão liga a classe tem-<id> em `pagina`; o visual de cada uma é CSS seu.
     { pagina, decisoes: [{ id, nome }], placar: (faltam) => 'texto', tudo, volta, mascote } */
  function trocas(caixa, o) {
    const on = new Set(), placar = el('div', 'vt-placar'), n = el('strong'), txt = el('span'), lista = el('div', 'vt-chaves'); placar.setAttribute('role', 'status'); placar.append(n, txt); let anda = false;
    const bs = o.decisoes.map((d) => { const b = botao('vt-chave', d.nome, () => { if (anda) return; on.has(d.id) ? on.delete(d.id) : on.add(d.id); pinta(); }); b.append(el('i')); lista.append(b); return b; });
    const todas = botao('vt-bt', '', () => {
      const liga = on.size < o.decisoes.length, fila = o.decisoes.filter((d) => on.has(d.id) !== liga); if (!liga) fila.reverse(); anda = true;
      fila.forEach((d, i) => setTimeout(() => { liga ? on.add(d.id) : on.delete(d.id); if (i === fila.length - 1) anda = false; pinta(); }, parado ? 0 : i * 260));
    });
    function pinta() { const r = o.decisoes.length - on.size; o.decisoes.forEach((d, i) => { o.pagina.classList.toggle('tem-' + d.id, on.has(d.id)); bs[i].setAttribute('aria-pressed', on.has(d.id)); }); n.textContent = r; txt.textContent = o.placar(r); todas.textContent = r ? o.tudo || 'Arrumar tudo' : o.volta || 'Voltar ao começo'; if (!r) oba(o.mascote); }
    caixa.classList.add('vt-trocas'); caixa.replaceChildren(placar, lista, todas); pinta();
  }

  /* { titulo, casas, confere: (codigo) => boolean ou Promise, dicas: [], erros: [], premio: { nome, texto, link, acao }, mascote }
     É brincadeira, não segurança: quem abrir o código acha a senha. Prêmio de verdade se confere no servidor. */
  function cofre(caixa, o) {
    const v = Array(o.casas || 3).fill(0), rodas = el('div', 'vt-rodas'), fala = el('p', 'vt-fala', o.convite || 'Gire os números e tente abrir.'), porta = el('div', 'vt-porta'), dentro = el('div', 'vt-dentro'); let dica = 0, erro = 0; fala.setAttribute('role', 'status');
    v.forEach((_, i) => {
      const r = el('div', 'vt-roda'), b = el('b', '', '0'), nome = `${i + 1}º número`, poe = (x) => { v[i] = (x + 10) % 10; b.textContent = v[i]; b.setAttribute('aria-valuenow', v[i]); };
      Object.entries({ role: 'spinbutton', tabindex: 0, 'aria-label': nome, 'aria-valuemin': 0, 'aria-valuemax': 9, 'aria-valuenow': 0 }).forEach(([k, x]) => b.setAttribute(k, x));
      b.addEventListener('keydown', (e) => { if (e.key === 'ArrowUp') poe(v[i] + 1); else if (e.key === 'ArrowDown') poe(v[i] - 1); else if (/^\d$/.test(e.key)) poe(+e.key); else if (e.key === 'Enter') tenta(); else return; e.preventDefault(); });
      const mais = botao('', '+', () => poe(v[i] + 1)), menos = botao('', '−', () => poe(v[i] - 1)); mais.setAttribute('aria-label', `${nome}: aumentar`); menos.setAttribute('aria-label', `${nome}: diminuir`); r.append(mais, b, menos); rodas.append(r);
    });
    async function tenta() {
      if (await o.confere(v.join(''))) { caixa.classList.add('is-aberto'); porta.inert = true; dentro.inert = false; oba(o.mascote); setTimeout(() => dentro.querySelector('a')?.focus({ preventScroll: true }), parado ? 0 : 800); return; }
      const e = o.erros || ['Senha errada. Tente outra.', 'Ainda não. Que tal uma dica?']; fala.textContent = e[Math.min(erro++, e.length - 1)]; repete(rodas, 'is-treme');
    }
    porta.append(el('h2', '', o.titulo), rodas, botao('vt-bt', 'Abrir', tenta), fala); if (o.dicas?.length) porta.append(botao('vt-chip', 'Quero uma dica', () => (fala.textContent = o.dicas[dica++ % o.dicas.length])));
    dentro.append(el('h2', '', o.premio.nome), el('p', '', o.premio.texto)); if (o.premio.link) { const a = el('a', 'vt-bt', o.premio.acao || 'Pegar'); a.href = o.premio.link; dentro.append(a); } dentro.inert = true;
    caixa.classList.add('vt-caixa', 'vt-cofre'); caixa.replaceChildren(dentro, porta);
  }

  /* <section class="vt-rolagem" style="--altura: 350vh"><div class="vt-fixo">…<p class="vt-passo" data-de="0" data-ate=".4">…</p></div></section>
     Põe --p (0 a 1) na seção. Se houver <video muted playsinline preload="auto"> em .vt-fixo, ele anda com a rolagem. */
  function rolagem(secao, aoAndar) {
    const passos = [...secao.querySelectorAll('.vt-passo')], video = secao.querySelector('.vt-fixo video'); let pediu = false;
    const mede = () => {
      pediu = false; const r = secao.getBoundingClientRect(), p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height - innerHeight))); secao.style.setProperty('--p', p.toFixed(4));
      passos.forEach((x) => x.classList.toggle('is-vez', p >= +x.dataset.de && p <= +x.dataset.ate)); if (video?.duration && !video.seeking) video.currentTime = p * (video.duration - 0.05); aoAndar?.(p);
    };
    const pede = () => { if (!pediu) { pediu = true; requestAnimationFrame(mede); } };
    addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); video?.addEventListener('loadedmetadata', pede); video?.addEventListener('seeked', pede); mede();
  }
  Object.assign(window.MongardeVitrine, { cartas, conversa, trocas, cofre, rolagem });
})();
