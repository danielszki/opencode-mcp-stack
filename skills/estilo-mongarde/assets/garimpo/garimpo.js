/*
 * Modo garimpo, inspirado no Garimpo v0.4 de Matheus Mongarde (MIT). Código próprio, sem dependências.
 * MongardeGarimpo.iniciar() desenha o fundo e liga menu, tema, telas e marcador.
 */
(function () {
  'use strict';
  const raiz = document.documentElement;
  const guarda = {
    ler: (k) => { try { return localStorage.getItem(k); } catch { return null; } },
    por: (k, v) => { try { localStorage.setItem(k, v); } catch { /* sem armazenamento */ } },
  };

  // Curvas de nível: anéis deformados por senos, sempre iguais a cada carga.
  function curvas() {
    const picos = [[240, 210, 9, 34, 1], [1220, 150, 11, 38, 4], [760, 640, 8, 44, 2]];
    let linhas = '';
    for (const [cx, cy, voltas, passo, fase] of picos) {
      for (let v = 1; v <= voltas; v++) {
        const pontos = [];
        for (let i = 0; i < 72; i++) {
          const a = (i / 72) * Math.PI * 2;
          const r = v * passo * (1 + 0.16 * Math.sin(3 * a + fase + v * 0.25) + 0.09 * Math.sin(5 * a - fase * 2));
          pontos.push((cx + Math.cos(a) * r * 1.35).toFixed(0) + ' ' + (cy + Math.sin(a) * r).toFixed(0));
        }
        linhas += `<path class="curva${v % 4 === 0 ? ' is-mestra' : ''}" d="M${pontos.join('L')}Z"/>`;
      }
    }
    return linhas;
  }

  function fundo(painel) {
    const h = new Date().getHours();
    if (!painel.dataset.hora) painel.dataset.hora = h >= 18 || h < 5 ? 'noite' : h >= 12 ? 'tarde' : 'dia';
    const pinheiro = (x, y, s) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0-80 18-46H9L27-20H15L34 8H-34L-15-20h-12L-9-46h-9Z"/>`;
    const pepita = (x, y, s) => `<path class="pepita" transform="translate(${x} ${y}) scale(${s})" d="m-12 3 5-11 12-3 9 8v10l-10 7-12-2Z"/>`;
    const d = document.createElement('div');
    d.className = 'gp-fundo';
    d.setAttribute('aria-hidden', 'true');
    d.innerHTML =
      `<svg class="gp-mapa" viewBox="0 0 1600 900" preserveAspectRatio="xMidYMin slice">${curvas()}` +
      '<path class="rota" d="M300 74C470 8 620 56 820 34s300-22 450 14 190 30 210 96"/><path class="xis" d="m1470 154 20 20m0-20-20 20"/></svg>' +
      '<svg class="gp-chao" viewBox="0 0 1600 300" preserveAspectRatio="xMaxYMax slice">' +
      '<path class="monte" d="M0 124 180 58l120 52 170-82 150 84 190-60 180 70 210-90 170 76 130-46 100 40v198H0Z"/>' +
      `<g class="mata">${[[60, 122, 1], [118, 118, .7], [520, 120, .8], [930, 112, .65], [990, 116, .9]].map((p) => pinheiro(...p)).join('')}</g>` +
      '<path class="t1" d="M0 128c210-22 380 16 610-6s420 22 620-14 270-4 370 6v186H0Z"/>' +
      '<path class="t2" d="M0 188c260 24 430-30 700-6s560-34 900 8v110H0Z"/>' +
      '<path class="t3" d="M0 250c300-30 520 22 820 2s520 14 780-12v60H0Z"/>' +
      '<path class="veio" d="M0 228c110-30 190 24 310-2s180-36 300 6 210 14 320-18 220 40 350 14 210-24 320-4"/>' +
      [[170, 214, 1], [455, 222, .8], [742, 238, 1.2], [1052, 222, .9], [1420, 232, 1.3]].map((p) => pepita(...p)).join('') +
      '<circle class="luz" cx="1400" cy="66" r="80"/><path class="boca" d="M1354 116V62c0-24 20-38 46-38s46 14 46 38v54Z"/>' +
      '<path class="madeira" d="M1344 116V40h11v76Zm101 0V40h11v76ZM1334 28h132v13h-132Z"/><path class="lampada" d="M1399 41h2v12h-2Zm-6 12h14l3 17h-20Z"/></svg>';
    painel.prepend(d);
  }

  // Borda de cada camada de terra, em onda.
  const ONDAS = ['M0 12V7c40-9 78-6 118-1s92 5 134-4v10Z', 'M0 12V4c52 7 86 7 128 1s88-7 124 2v5Z', 'M0 12V8c34-2 62-9 104-7s74 10 148 1v10Z'];
  function ondas(menu) {
    menu.querySelectorAll('.gp-camada:not(:first-of-type), .gp-pe').forEach((c, i) => {
      if (c.querySelector(':scope > .gp-onda')) return;
      c.insertAdjacentHTML('afterbegin', `<svg class="gp-onda" viewBox="0 0 252 12" preserveAspectRatio="none" aria-hidden="true"><path d="${ONDAS[i % ONDAS.length]}"/></svg>`);
    });
  }

  // Módulo fechado mostra a soma dos avisos de dentro.
  function avisos(menu) {
    menu.querySelectorAll('.gp-item[aria-expanded]').forEach((botao) => {
      const total = [...botao.nextElementSibling.querySelectorAll('b')].reduce((n, b) => n + (parseInt(b.textContent, 10) || 0), 0);
      if (total && !botao.querySelector('b')) botao.insertAdjacentHTML('beforeend', `<b>${total}</b>`);
    });
  }

  const BATEIA = '<svg viewBox="0 0 28 28"><path fill="#596079" d="M2 12h24c-2 8-7 11-12 11S4 20 2 12Z"/><ellipse fill="#f3bd45" cx="14" cy="12" rx="12" ry="3.6"/><path fill="#ffe7a8" d="m9 11 3-2 3 2-3 1.4Zm8 1 2-1.6 2.4 1.4-2 1.2Z"/></svg>';

  // O marcador desce pela escada até o item da tela aberta.
  function marcador(menu) {
    const m = menu.querySelector('.gp-marcador');
    const item = menu.querySelector('.gp-item[aria-current="page"]');
    const camadas = menu.querySelector('.gp-camadas');
    if (!m || !item || !camadas) return;
    const y = item.getBoundingClientRect().top - camadas.getBoundingClientRect().top + (item.offsetHeight - 26) / 2;
    const para = `0px ${Math.round(y)}px`;
    if (m.style.translate && m.style.translate !== para) {
      m.classList.remove('is-andando');
      void m.offsetWidth;
      m.classList.add('is-andando');
    }
    m.style.translate = para;
  }

  function iniciar(opcoes = {}) {
    const painel = document.querySelector('.gp-painel');
    const menu = document.querySelector('.gp-menu');
    const salvo = guarda.ler('gp-tema');
    if (salvo) raiz.dataset.tema = salvo;
    if (guarda.ler('gp-menu') === 'recolhido') raiz.dataset.menu = 'recolhido';
    if (painel && opcoes.fundo !== false) fundo(painel);
    if (menu) {
      ondas(menu);
      avisos(menu);
      const m = menu.querySelector('.gp-marcador');
      if (m && !m.childElementCount) m.innerHTML = BATEIA;
      setTimeout(() => marcador(menu), 320);
    }

    const telas = [...document.querySelectorAll('.gp-tela')];
    const abrir = () => {
      if (!telas.length) return;
      const alvo = telas.find((t) => '#' + t.id === location.hash) || telas[0];
      telas.forEach((t) => (t.hidden = t !== alvo));
      menu?.querySelectorAll('a.gp-item:not(.gp-conex)').forEach((a) => {
        const aqui = a.getAttribute('href') === '#' + alvo.id;
        if (aqui) a.setAttribute('aria-current', 'page');
        else a.removeAttribute('aria-current');
        const ramo = aqui && a.closest('.gp-ramo');
        if (ramo) menu.querySelectorAll('.gp-item[aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', String(b === ramo.previousElementSibling)));
      });
      const titulo = document.querySelector('[data-gp-titulo]');
      if (titulo) titulo.textContent = alvo.dataset.nome || '';
      scrollTo(0, 0);
      if (menu) setTimeout(() => marcador(menu), 320);
    };
    addEventListener('hashchange', abrir);

    document.addEventListener('click', (e) => {
      const modulo = e.target.closest('.gp-item[aria-expanded]');
      if (modulo) {
        const abrindo = modulo.getAttribute('aria-expanded') !== 'true';
        menu.querySelectorAll('.gp-item[aria-expanded]').forEach((b) => b.setAttribute('aria-expanded', String(b === modulo && abrindo)));
        setTimeout(() => marcador(menu), 320);
      }
      if (e.target.closest('[data-gp-tema]')) {
        const escuro = raiz.dataset.tema ? raiz.dataset.tema === 'escuro' : matchMedia('(prefers-color-scheme: dark)').matches;
        raiz.dataset.tema = escuro ? 'claro' : 'escuro';
        guarda.por('gp-tema', raiz.dataset.tema);
      }
      const fixar = e.target.closest('.gp-fixar');
      if (fixar) {
        const solto = raiz.dataset.menu !== 'recolhido';
        raiz.dataset.menu = solto ? 'recolhido' : 'aberto';
        fixar.setAttribute('aria-pressed', String(!solto));
        fixar.blur();
        guarda.por('gp-menu', raiz.dataset.menu);
      }
      const aba = e.target.closest('.gp-abas button');
      if (aba) aba.parentElement.querySelectorAll('button').forEach((b) => b.setAttribute('aria-pressed', String(b === aba)));
    });
    abrir();
  }

  window.MongardeGarimpo = { iniciar, fundo };
})();
