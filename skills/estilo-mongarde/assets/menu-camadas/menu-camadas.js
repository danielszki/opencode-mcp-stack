/*
 * Menu em camadas do modo painel. Inspirado no menu do Garimpo de Matheus Mongarde (MIT), código próprio.
 * Agrupa cada .sb-secao e seus itens numa camada, sem mudar o HTML. Um rodapé opcional é o .mc-pe.
 * Em app com rotas, chame MongardeCamadas.marcar() depois de trocar o .nav-item.active.
 */
(function () {
  'use strict';
  const ONDAS = ['M0 12V7c40-9 78-6 118-1s92 5 134-4v10Z', 'M0 12V4c52 7 86 7 128 1s88-7 124 2v5Z', 'M0 12V8c34-2 62-9 104-7s74 10 148 1v10Z'];
  const BATEIA = '<svg viewBox="0 0 28 28"><path fill="#596079" d="M2 12h24c-2 8-7 11-12 11S4 20 2 12Z"/><ellipse fill="#f3bd45" cx="14" cy="12" rx="12" ry="3.6"/><path fill="#ffe7a8" d="m9 11 3-2 3 2-3 1.4Zm8 1 2-1.6 2.4 1.4-2 1.2Z"/></svg>';
  const onda = (i) => `<svg class="mc-onda" viewBox="0 0 252 12" preserveAspectRatio="none" aria-hidden="true"><path d="${ONDAS[i % ONDAS.length]}"/></svg>`;

  const menu = document.querySelector('.sidebar.camadas');
  const lista = menu?.querySelector('.nav-list');
  if (!lista) return;

  const camadas = [];
  const nova = () => {
    const c = document.createElement('div');
    c.className = 'mc-camada';
    camadas.push(c);
    return c;
  };
  let atual = nova();
  let corpo = atual;
  [...lista.children].forEach((el) => {
    if (!el.matches('.sb-secao')) return corpo.append(el);
    if (atual.childElementCount) atual = nova();
    const botao = document.createElement('button');
    botao.type = 'button';
    botao.className = 'sb-secao menu-txt';
    botao.setAttribute('aria-expanded', 'false');
    botao.innerHTML = el.innerHTML;
    const ramo = document.createElement('div');
    ramo.className = 'mc-ramo';
    corpo = document.createElement('div');
    ramo.append(corpo);
    atual.append(botao, ramo);
    el.remove();
  });
  lista.append(...camadas);
  camadas.slice(1).forEach((c, i) => c.insertAdjacentHTML('afterbegin', onda(i)));
  menu.querySelector('.mc-pe')?.insertAdjacentHTML('afterbegin', onda(2));

  const botoes = [...lista.querySelectorAll('button.sb-secao')];
  botoes.forEach((b) => {
    const total = [...b.nextElementSibling.querySelectorAll('.nav-badge-red')].reduce((n, x) => n + (parseInt(x.textContent, 10) || 0), 0);
    if (total) b.insertAdjacentHTML('beforeend', `<span class="nav-badge-red mc-soma">${total}</span>`);
  });
  const abrir = (botao) => botoes.forEach((b) => b.setAttribute('aria-expanded', String(b === botao)));

  const marcador = document.createElement('span');
  marcador.className = 'mc-marcador';
  marcador.setAttribute('aria-hidden', 'true');
  marcador.innerHTML = BATEIA;
  lista.append(marcador);

  function mover() {
    const item = lista.querySelector('.nav-item.active');
    marcador.hidden = !item || !item.getClientRects().length || getComputedStyle(item).visibility === 'hidden';
    if (marcador.hidden) return;
    const y = item.getBoundingClientRect().top - lista.getBoundingClientRect().top + (item.offsetHeight - 26) / 2;
    const para = `0px ${Math.round(y)}px`;
    if (marcador.style.translate && marcador.style.translate !== para) {
      marcador.classList.remove('is-andando');
      void marcador.offsetWidth;
      marcador.classList.add('is-andando');
    }
    marcador.style.translate = para;
  }
  function marcar() {
    const ramo = lista.querySelector('.nav-item.active')?.closest('.mc-ramo');
    abrir(ramo ? ramo.previousElementSibling : botoes[0]);
    setTimeout(mover, 340);
  }

  menu.addEventListener('click', (e) => {
    const b = e.target.closest('button.sb-secao');
    if (!b) return;
    abrir(b.getAttribute('aria-expanded') === 'true' ? null : b);
    setTimeout(mover, 340);
  });
  new ResizeObserver(mover).observe(menu);
  marcar();
  window.MongardeCamadas = { marcar };
})();
