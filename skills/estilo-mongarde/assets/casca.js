/* Comportamento da casca (menu recolhível, gaveta no celular, tema, entrada animada).
   Estilo de Matheus Mongarde (ZapFlow OS, MIT). Animação e medidas vêm do CSS original. */
(() => {
  const raiz = document.documentElement;
  const casca = document.querySelector('.app-shell');
  const menu = casca?.querySelector('.sidebar');
  const ler = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
  const gravar = (k, v) => { try { localStorage.setItem(k, v); } catch {} };

  const tema = (t) => {
    raiz.dataset.theme = t;
    gravar('tema', t);
    document.querySelectorAll('[data-tema]').forEach((b) => b.classList.toggle('on', b.dataset.tema === t));
  };
  const recolher = (mini) => {
    casca.classList.toggle('sidebar-mini', mini);
    menu.classList.toggle('mini', mini);
    gravar('menu-mini', mini ? '1' : '');
    const b = casca.querySelector('.sb-mid-toggle');
    b?.classList.toggle('virado', mini);
    b?.setAttribute('aria-label', mini ? 'Expandir barra lateral' : 'Recolher barra lateral');
  };

  tema(ler('tema') || 'light');
  if (!casca || !menu) return;
  recolher(ler('menu-mini') === '1');
  document.addEventListener('click', (e) => {
    const alvo = e.target.closest('button, a');
    if (!alvo) return;
    if (alvo.dataset.tema) tema(alvo.dataset.tema);
    else if (alvo.matches('.sb-mid-toggle')) recolher(!casca.classList.contains('sidebar-mini'));
    else if (alvo.matches('.topbar-menu-btn')) casca.classList.add('menu-aberto');
    else if (alvo.matches('.menu-fundo, .sidebar .nav-item')) casca.classList.remove('menu-aberto');
  });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    casca.classList.add('entra');
    setTimeout(() => casca.classList.remove('entra'), 1500);
  }
})();
