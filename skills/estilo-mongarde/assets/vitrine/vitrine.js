/* Comportamento do modo "vitrine". Código próprio desta skill (MIT). Sem dependências.
   Liga sozinho: .vt-entra (entrada ao rolar), .vt-vira (palavra riscada), .vt-abas (abas).
   MongardeVitrine.demo(caixa, opções)  demo jogável      MongardeVitrine.rua(seção, opções)  desfile 3D + guia */
(function () {
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches, espera = (ms) => new Promise((r) => setTimeout(r, ms));
  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
  const botao = (classe, texto, f) => { const b = el('button', classe, texto); b.type = 'button'; b.addEventListener('click', f); return b; };
  const repete = (e, classe) => { e.classList.remove(classe); void e.offsetWidth; e.classList.add(classe); };
  const num = (v) => v.toLocaleString('pt-BR');

  function entradas() {
    document.documentElement.classList.add('vt-js');
    const olho = new IntersectionObserver((l) => l.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('is-ja'); olho.unobserve(x.target); } }), { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.vt-entra').forEach((e) => olho.observe(e));
  }
  async function vira(e) {
    if (parado) { e.textContent = e.dataset.novo; return; }
    await espera(900); e.classList.add('is-riscada'); await espera(850);
    const op = { duration: 220, easing: 'ease-in', fill: 'forwards' };
    await e.animate([{ transform: 'perspective(700px) rotateX(0)' }, { transform: 'perspective(700px) rotateX(-90deg)' }], op).finished;
    e.classList.remove('is-riscada'); e.textContent = e.dataset.novo;
    await e.animate([{ transform: 'perspective(700px) rotateX(90deg)' }, { transform: 'perspective(700px) rotateX(0)' }], { ...op, duration: 320, easing: 'cubic-bezier(.22,1,.36,1)' }).finished;
  }
  function abas(lista) {
    const bs = [...lista.querySelectorAll('[role=tab]')];
    const troca = (b) => bs.forEach((x) => { const s = x === b; x.setAttribute('aria-selected', s); x.tabIndex = s ? 0 : -1; document.getElementById(x.getAttribute('aria-controls')).hidden = !s; });
    bs.forEach((b, i) => { b.addEventListener('click', () => troca(b)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; troca(n); n.focus(); } }); });
  }

  /* opções: { titulo, sub, acao, unidade, mascote (elemento), pausa: { titulo, segundos, pular },
       passos: [{ nome, texto, vezes, ajustes: [{ rotulo, valor, passo, min, max }], soma: (valores) => número }], fim: (total) => ({ nome, texto }) } */
  function demo(caixa, o) {
    let p = 0, vez = 0, total = 0, valores = [], relogio = 0;
    const topo = el('div', 'vt-caixa-topo'), tarefa = el('div', 'vt-tarefa'), pe = el('div', 'vt-caixa-pe'), placar = el('div'), soma = el('strong', '', '0'), acao = botao('vt-bt', o.acao, fez);
    topo.append(el('b', '', o.titulo), el('span', '', o.sub)); placar.append(soma, o.unidade); pe.append(placar, acao); tarefa.setAttribute('aria-live', 'polite');
    caixa.classList.add('vt-caixa'); caixa.replaceChildren(topo, tarefa, pe);

    const cabeca = (nome, texto) => { const d = el('div'); d.append(el('h2', '', nome), el('p', '', texto)); return d; };
    function abre(i) { p = i; vez = 0; valores = o.passos[i].ajustes.map((a) => a.valor); }
    function pinta() {
      const passo = o.passos[p], vezes = el('div', 'vt-vezes'), ajustes = el('div', 'vt-ajustes');
      for (let i = 0; i < passo.vezes; i++) vezes.append(el('i', i < vez ? 'is-feita' : i === vez ? 'is-vez' : '', i < vez ? 'Feita' : `${i + 1}ª`));
      passo.ajustes.forEach((a, i) => {
        const d = el('div', '', a.rotulo), n = el('strong', '', num(valores[i]));
        const muda = (s) => () => { valores[i] = Math.min(a.max, Math.max(a.min, valores[i] + s * a.passo)); n.textContent = num(valores[i]); };
        const menos = botao('', '−', muda(-1)), mais = botao('', '+', muda(1)); menos.setAttribute('aria-label', `${a.rotulo}: diminuir`); mais.setAttribute('aria-label', `${a.rotulo}: aumentar`); d.append(n, menos, mais); ajustes.append(d);
      });
      tarefa.replaceChildren(cabeca(passo.nome, passo.texto), vezes, ajustes);
    }
    function pausa() {
      let s = o.pausa.segundos; const tela = el('div', 'vt-pausa'), n = el('strong', '', s);
      const sai = () => { clearInterval(relogio); tela.remove(); [topo, tarefa, pe].forEach((x) => (x.inert = false)); acao.focus({ preventScroll: true }); };
      const pula = botao('vt-bt', o.pausa.pular, sai);
      tela.append(el('span', '', o.pausa.titulo), n, pula); [topo, tarefa, pe].forEach((x) => (x.inert = true)); caixa.append(tela); pula.focus({ preventScroll: true });
      relogio = setInterval(() => { n.textContent = --s; if (s <= 0) sai(); }, 1000);
    }
    function fez() {
      if (p === o.passos.length) { total = 0; soma.textContent = '0'; acao.textContent = o.acao; abre(0); return pinta(); }
      total += o.passos[p].soma(valores); soma.textContent = num(total);
      if (++vez === o.passos[p].vezes) {
        if (p + 1 === o.passos.length) { p++; const f = o.fim(total); tarefa.replaceChildren(cabeca(f.nome, f.texto)); acao.textContent = 'De novo'; if (o.mascote) repete(o.mascote, 'is-oba'); return; }
        abre(p + 1);
      }
      pinta(); if (o.pausa) pausa();
    }
    abre(0); pinta();
  }

  /* A seção precisa de .vt-palco > canvas + .vt-rotulos e de .vt-guia com [data-guia=nome|texto|link|antes|depois].
     O 3D só é baixado quando a seção se aproxima da tela e pausa quando ela sai. Itens: ver desfile.js, mais { texto, link }. */
  function rua(secao, { itens, convite = 'Escolha um deles', dica = 'Clique ou arraste', ...resto }) {
    const q = (s) => secao.querySelector(s), palco = q('.vt-palco'), nome = q('[data-guia=nome]'), texto = q('[data-guia=texto]'), link = q('[data-guia=link]');
    let d = null, pediu = false, vendo = false, atual = -1;
    const mostra = (n, t, l) => { nome.textContent = n; texto.textContent = t; link.hidden = !l; if (l) link.href = l; repete(nome.parentElement, 'is-troca'); };
    const aoEscolher = (x) => { atual = itens.findIndex((i) => i.id === x.id); mostra(x.nome, x.texto || x.tag || '', x.link); }, aoSoltar = () => { atual = -1; mostra(convite, dica); };
    const anda = (s) => () => { if (d) return d.vizinho(s); atual = atual < 0 ? (s > 0 ? 0 : itens.length - 1) : (atual + s + itens.length) % itens.length; aoEscolher(itens[atual]); };
    q('[data-guia=antes]').addEventListener('click', anda(-1)); q('[data-guia=depois]').addEventListener('click', anda(1)); aoSoltar();
    const liga = () => d && d.ligar(vendo && !document.hidden);
    async function carrega() {
      if (pediu) return; pediu = true;
      try { d = await window.MongardeDesfile.criar({ canvas: q('canvas'), rotulos: q('.vt-rotulos'), itens, aoEscolher, aoSoltar, ...resto }); palco.classList.add('is-pronto'); liga(); }
      catch (e) { console.warn('Desfile sem 3D:', e); palco.classList.add('is-sem3d'); q('.vt-rotulos').replaceChildren(...itens.map((x) => botao('vt-rotulo', x.nome, () => aoEscolher(x)))); }
    }
    new IntersectionObserver(([e]) => e.isIntersecting && carrega(), { rootMargin: '700px 0px' }).observe(palco);
    new IntersectionObserver(([e]) => { vendo = e.isIntersecting; liga(); }).observe(palco); document.addEventListener('visibilitychange', liga);
    return { festa: (id) => d && d.festa(id) };
  }

  const liga = () => { entradas(); document.querySelectorAll('.vt-vira').forEach(vira); document.querySelectorAll('.vt-abas').forEach(abas); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', liga) : liga();
  window.MongardeVitrine = { demo, rua, util: { el, botao, repete, num, parado } };
})();
