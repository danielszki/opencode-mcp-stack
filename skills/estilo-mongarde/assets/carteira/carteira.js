/* Comportamento do modo "carteira". Código próprio desta skill (MIT). Sem dependências.
   Liga sozinho: [data-ct-valor] (número que conta), [data-ct-mini] (mini-gráfico), .ct-meta[data-v],
   .ct-segmento (abas), [data-ct-tema] (troca claro e escuro).
   [data-ct-passos] (etapas da abertura).
   MongardeCarteira.fita, .regua, .calendario, .neve, .quedas, .linhaTempo, .velas, .mural, .passos, .widget, .flutuante,
   .celula, .pendencias, .precoNaData: veja references/carteira.md. */
(function () {
  const parado = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (tag, classe, texto) => { const e = document.createElement(tag); if (classe) e.className = classe; if (texto != null) e.textContent = texto; return e; };
  const svg = (tag, attrs) => { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };
  const botao = (classe, texto, f) => { const b = el('button', classe, texto); b.type = 'button'; if (f) b.addEventListener('click', f); return b; };
  const fmt = (v, casas = 2) => v.toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
  const pct = (v, casas = 1) => `${v > 0 ? '+' : ''}${fmt(v, casas)}%`;
  const quandoVisivel = (alvo, f) => {
    if (parado || !('IntersectionObserver' in window)) return f();
    const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) { o.disconnect(); f(); } }, { rootMargin: '0px 0px -10% 0px' });
    o.observe(alvo);
  };

  /* Valor com centavos menores: "R$ 569" + ",34" pequeno. */
  function valor(alvo, v, o = {}) {
    const casas = o.casas ?? 2, [int, dec] = fmt(v, casas).split(',');
    alvo.replaceChildren(`${o.prefixo ?? ''}${int}`);
    if (dec != null) alvo.append(o.inteiro ? `,${dec}` : el('small', '', `,${dec}`));
    if (o.sufixo) alvo.append(o.sufixo);
  }
  /* Conta de 0 até o valor, quando aparece. Atributos: data-ct-valor, data-prefixo, data-sufixo, data-casas, data-inteiro. */
  function conta(alvo) {
    const d = alvo.dataset, fim = parseFloat(d.ctValor), o = { prefixo: d.prefixo, sufixo: d.sufixo, casas: d.casas != null ? +d.casas : 2, inteiro: d.inteiro != null };
    valor(alvo, parado ? fim : 0, o);
    alvo.setAttribute('aria-label', `${o.prefixo ?? ''}${fmt(fim, o.casas)}${o.sufixo ?? ''}`);
    quandoVisivel(alvo, () => {
      const t0 = performance.now(), dur = 1100;
      const passo = (t) => { const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3); valor(alvo, fim * e, o); if (k < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    });
  }

  /* Mini-gráfico. data-ct-mini="linha|barras", data-valores="1,2,3", data-forte="ultima|maior|ultimas:2" e data-cor="sobe" (barras). */
  function mini(alvo, tipo, valores, o = {}) {
    const L = 180, A = 46, max = Math.max(...valores, 1), min = tipo === 'linha' ? Math.min(...valores) : 0;
    const s = svg('svg', { viewBox: `0 0 ${L} ${A}`, preserveAspectRatio: 'none', 'aria-hidden': 'true' });
    if (tipo === 'linha') {
      const y = (v) => A - 4 - ((v - min) / (max - min || 1)) * (A - 8);
      const pts = valores.map((v, i) => `${(i / (valores.length - 1)) * L},${y(v)}`).join(' ');
      const p = svg('polyline', { points: pts, class: 'ct-mini-linha', 'vector-effect': 'non-scaling-stroke' });
      s.append(p);
      requestAnimationFrame(() => { p.style.setProperty('--ct-comp', Math.ceil(p.getTotalLength?.() || 600)); if (!parado) quandoVisivel(alvo, () => p.classList.add('is-anda')); });
    } else {
      const n = valores.length, vao = 4, w = (L - vao * (n - 1)) / n, forte = o.forte || '';
      const maior = valores.indexOf(max), ultimas = forte.startsWith('ultimas:') ? +forte.split(':')[1] : forte === 'ultima' ? 1 : 0;
      valores.forEach((v, i) => {
        const h = Math.max(2, (v / max) * (A - 2));
        const r = svg('rect', { x: i * (w + vao), y: A - h, width: w, height: h, rx: 1.5, class: 'ct-mini-barra', style: `--i:${i}` });
        const destaque = (forte === 'maior' && i === maior) || (ultimas && i >= n - ultimas);
        if (o.cor === 'sobe') r.classList.add(destaque ? 'is-sobe' : 'is-sobe-suave'); else if (destaque) r.classList.add('is-forte');
        s.append(r);
      });
      if (!parado) quandoVisivel(alvo, () => s.classList.add('is-anda'));
    }
    alvo.replaceChildren(s);
    return s;
  }

  function segmento(lista) {
    const bs = [...lista.querySelectorAll('[role=tab]')];
    const troca = (b) => bs.forEach((x) => { const sim = x === b; x.setAttribute('aria-selected', sim); x.tabIndex = sim ? 0 : -1; const p = x.getAttribute('aria-controls'); if (p && document.getElementById(p)) document.getElementById(p).hidden = !sim; });
    bs.forEach((b, i) => { b.addEventListener('click', () => troca(b)); b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) { e.preventDefault(); const n = bs[(i + d + bs.length) % bs.length]; troca(n); n.focus(); } }); });
    troca(bs.find((b) => b.getAttribute('aria-selected') === 'true') || bs[0]);
  }

  function tema() {
    const raiz = document.documentElement, salvo = localStorage.getItem('ct-tema');
    if (salvo) raiz.dataset.tema = salvo;
    document.querySelectorAll('[data-ct-tema]').forEach((b) => {
      const marca = () => b.setAttribute('aria-pressed', raiz.dataset.tema === 'escuro');
      marca();
      b.addEventListener('click', () => { raiz.dataset.tema = raiz.dataset.tema === 'escuro' ? 'claro' : 'escuro'; localStorage.setItem('ct-tema', raiz.dataset.tema); marca(); });
    });
  }

  /* Fita de cotações. o: { fixos: [{ nome, valor }], ativos: [{ cod, preco, var }], tempo: segundos } */
  function fita(caixa, o) {
    caixa.classList.add('ct-fita');
    caixa.setAttribute('role', 'region'); caixa.setAttribute('aria-label', 'Cotações');
    const fixos = el('div', 'ct-fita-fixos');
    (o.fixos || []).forEach((f) => { const d = el('div'); d.append(el('span', '', f.nome), f.valor); fixos.append(d); });
    const rio = el('div', 'ct-fita-rio'), trilha = el('div', 'ct-fita-trilha');
    const item = (a, copia) => {
      const d = el('span', 'ct-fita-item'), sobe = a.var >= 0;
      d.append(el('b', '', a.cod), fmt(a.preco), el('span', sobe ? 'ct-sobe' : 'ct-desce', `${sobe ? '▲' : '▼'} ${pct(a.var, 2)}`));
      if (copia) d.setAttribute('aria-hidden', 'true');
      return d;
    };
    o.ativos.forEach((a) => trilha.append(item(a)));
    o.ativos.forEach((a) => trilha.append(item(a, true)));
    trilha.style.setProperty('--ct-fita-tempo', `${o.tempo || o.ativos.length * 5}s`);
    rio.append(trilha); rio.tabIndex = 0;
    caixa.replaceChildren(...(o.fixos?.length ? [fixos] : []), rio);
  }

  /* Régua de distribuição. o: { titulo, fatias: [{ nome, pct, valor }], nota, aoEscolher(fatia) } */
  function regua(caixa, o) {
    caixa.classList.add('ct-regua');
    const fatias = el('div', 'ct-regua-fatias'), total = o.fatias.reduce((s, f) => s + f.pct, 0);
    fatias.setAttribute('role', 'list');
    o.fatias.forEach((f, i) => {
      const b = botao('ct-fatia'); b.style.setProperty('--p', f.pct / total * 100); b.style.setProperty('--i', i); b.setAttribute('role', 'listitem');
      if (f.pct / total < .05) b.classList.add('is-pequena');
      const r = el('div', 'ct-fatia-rotulo'); r.append(el('b', '', `${fmt(f.pct, f.pct < 10 ? 1 : 0)}%`), el('span', '', f.nome), el('em', '', f.valor ?? ''));
      b.append(r, el('div', 'ct-fatia-tracos'));
      b.addEventListener('click', () => { const ja = b.classList.contains('is-foco'); fatias.querySelectorAll('.is-foco').forEach((x) => x.classList.remove('is-foco')); if (!ja) b.classList.add('is-foco'); o.aoEscolher?.(ja ? null : f); });
      fatias.append(b);
    });
    caixa.replaceChildren(...(o.titulo ? [el('div', 'ct-regua-nome', o.titulo)] : []), fatias, ...(o.nota ? [el('p', 'ct-nota', o.nota)] : []));
    if (!parado) quandoVisivel(caixa, () => caixa.classList.add('is-anda'));
  }

  /* Calendário. o: { mes: 'AAAA-MM', hoje: 'AAAA-MM-DD', tipos: { com: 'Data-com', paga: 'Pagamento' },
       fontes: { 'Minha carteira': [eventos], 'Toda a bolsa': [eventos] }  ou  eventos: [{ data, cod, tipo, texto }] } */
  function calendario(caixa, o) {
    const MESES = ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'];
    const SEM = ['seg', 'ter', 'qua', 'qui', 'sex', 'sáb', 'dom'];
    const fontes = o.fontes || { Todos: o.eventos || [] }, nomes = Object.keys(fontes), tipos = o.tipos || { com: 'Data-com', paga: 'Pagamento' };
    let [ano, mes] = (o.mes || o.hoje.slice(0, 7)).split('-').map(Number), fonte = nomes[0];
    const barra = el('div', 'ct-cal-barra'), titulo = el('div', 'ct-cal-mes'), grade = el('div', 'ct-cal'), detalhe = el('div', 'ct-cal-detalhe');
    titulo.setAttribute('aria-live', 'polite'); detalhe.hidden = true; detalhe.setAttribute('aria-live', 'polite'); grade.setAttribute('role', 'grid');
    const anda = (d) => { mes += d; if (mes < 1) { mes = 12; ano--; } if (mes > 12) { mes = 1; ano++; } pinta(); };
    const volta = botao('ct-redondo', '‹', () => anda(-1)), vai = botao('ct-redondo', '›', () => anda(1));
    volta.setAttribute('aria-label', 'Mês anterior'); vai.setAttribute('aria-label', 'Próximo mês');
    const hoje = botao('ct-bt', 'Hoje', () => { [ano, mes] = o.hoje.split('-').map(Number); pinta(); });
    barra.append(volta, titulo, vai, hoje);
    if (nomes.length > 1) {
      const f = el('div', 'ct-filtro');
      nomes.forEach((n) => { const b = botao('', n, () => { fonte = n; f.querySelectorAll('button').forEach((x) => x.setAttribute('aria-pressed', x === b)); pinta(); }); b.setAttribute('aria-pressed', n === fonte); f.append(b); });
      barra.append(f);
    }
    const legenda = el('div', 'ct-legenda');
    legenda.append(...Object.entries(tipos).map(([k, nome]) => { const s = el('span'); const i = el('i'); i.style.setProperty('--c', k === 'paga' ? 'var(--ct-sobe)' : 'var(--ct-acento)'); s.append(i, nome); return s; }), el('span', 'ct-apagado', o.dica ?? 'Clique num dia para ver os detalhes'));
    function pinta() {
      titulo.textContent = `${MESES[mes - 1]} ${ano}`;
      detalhe.hidden = true;
      const chave = `${ano}-${String(mes).padStart(2, '0')}`, eventos = fontes[fonte].filter((e) => e.data.startsWith(chave));
      const vazio = (new Date(ano, mes - 1, 1).getDay() + 6) % 7, dias = new Date(ano, mes, 0).getDate();
      grade.replaceChildren(...SEM.map((s) => el('div', 'ct-cal-sem', s)));
      for (let i = 0; i < vazio; i++) { const v = el('div', 'ct-dia is-vazio'); v.setAttribute('aria-hidden', 'true'); grade.append(v); }
      for (let d = 1; d <= dias; d++) {
        const data = `${chave}-${String(d).padStart(2, '0')}`, doDia = eventos.filter((e) => e.data === data);
        const b = botao('ct-dia'); b.append(el('span', '', d));
        if (data === o.hoje) { b.classList.add('is-hoje'); b.setAttribute('aria-current', 'date'); }
        doDia.forEach((e) => b.append(el('span', `ct-chip${e.tipo === 'paga' ? ' is-paga' : ''}`, e.cod)));
        b.setAttribute('aria-label', `${d} de ${MESES[mes - 1]}${doDia.length ? `: ${doDia.map((e) => `${e.cod}, ${tipos[e.tipo] || e.tipo}`).join('; ')}` : ''}`);
        b.addEventListener('click', () => {
          const aberto = b.getAttribute('aria-expanded') === 'true';
          grade.querySelectorAll('[aria-expanded]').forEach((x) => x.removeAttribute('aria-expanded'));
          if (aberto) { detalhe.hidden = true; return; }
          b.setAttribute('aria-expanded', 'true');
          detalhe.replaceChildren(el('b', '', `${d} de ${MESES[mes - 1]}`));
          if (!doDia.length) detalhe.append(el('p', 'ct-apagado', 'Nada marcado neste dia.'));
          doDia.forEach((e) => { const p = el('p'); p.append(el('span', `ct-chip${e.tipo === 'paga' ? ' is-paga' : ''}`, e.cod), ' ', `${tipos[e.tipo] || e.tipo}${e.texto ? `: ${e.texto}` : ''}`); p.firstChild.style.display = 'inline-block'; detalhe.append(p); });
          detalhe.hidden = false;
        });
        grade.append(b);
      }
    }
    caixa.replaceChildren(barra, legenda, grade, detalhe);
    pinta();
  }

  /* Simulador "bola de neve": quanto um valor viraria, reinvestindo a renda. Os números são de exemplo.
     o: { nome, preco, sobeAno (%), rendeAno (% do preço, pago em renda), anos: [5, 10, 15], inicial, aporte, hoje: 'AAAA-MM-DD' } */
  function neve(caixa, o) {
    const campos = el('div', 'ct-neve-campos'), res = el('div', 'ct-neve-resultado'), graf = el('div', 'ct-neve-graf'), eixo = el('div', 'ct-neve-eixo'), dica = el('div', 'ct-neve-dica');
    const campo = (rotulo, input) => { const l = el('label', 'ct-campo'); l.append(rotulo, input); return l; };
    const anos = el('select'); (o.anos || [5, 10, 15, 20]).forEach((a) => anos.append(new Option(`${a} anos`, a))); anos.value = o.anos?.[1] ?? 10;
    const inicial = el('input'); inicial.type = 'number'; inicial.min = 0; inicial.step = 100; inicial.value = o.inicial ?? 10000; inicial.inputMode = 'numeric';
    const aporte = el('input'); aporte.type = 'number'; aporte.min = 0; aporte.step = 50; aporte.value = o.aporte ?? 0; aporte.inputMode = 'numeric';
    const reinv = el('label', 'ct-marca-caixa'), caixaR = el('input'); caixaR.type = 'checkbox'; caixaR.checked = true; reinv.append(caixaR, 'Reinvestir a renda');
    campos.append(campo('Por quanto tempo', anos), campo('Começar com R$', inicial), campo('Somar por mês R$', aporte), reinv);
    const grande = el('div', 'ct-neve-grande'), frase = el('p', 'ct-neve-frase');
    res.append(grande, frase); dica.setAttribute('aria-live', 'polite');
    let anim = 0;
    function calcula(reinveste = caixaR.checked) {
      const n = +anos.value, ini = Math.max(0, +inicial.value || 0), mensal = Math.max(0, +aporte.value || 0);
      let preco = o.preco, cotas = Math.floor(ini / preco), sobra = ini - cotas * preco, investido = ini;
      const linhas = [];
      for (let a = 1; a <= n; a++) {
        for (let m = 0; m < 12; m++) {
          const renda = cotas * preco * (o.rendeAno / 100) / 12;
          sobra += mensal; investido += mensal;
          if (reinveste) sobra += renda;
          const novas = Math.floor(sobra / preco); cotas += novas; sobra -= novas * preco;
          preco *= Math.pow(1 + o.sobeAno / 100, 1 / 12);
        }
        linhas.push({ ano: a, cotas, patrimonio: cotas * preco + sobra, investido, renda: cotas * preco * (o.rendeAno / 100) / 12 });
      }
      return { n, ini, linhas, fim: linhas[linhas.length - 1], investido };
    }
    function pinta() {
      const r = calcula(), f = r.fim, max = Math.max(...r.linhas.map((l) => l.patrimonio), 1);
      const daRenda = caixaR.checked ? Math.max(0, f.cotas - calcula(false).fim.cotas) : 0;
      const a = el('span', 'ct-acento'), b = el('span', 'ct-acento'), rotA = el('small', '', o.unidade ?? 'cotas'), rotB = el('small', '', 'de renda por mês');
      grande.replaceChildren(a, rotA, b, rotB);
      cancelAnimationFrame(anim);
      const t0 = performance.now(), dur = parado ? 0 : 900;
      const passo = (t) => { const k = dur ? Math.min(1, (t - t0) / dur) : 1, e = 1 - Math.pow(1 - k, 3); a.textContent = fmt(Math.round(f.cotas * e), 0); valor(b, f.renda * e, { prefixo: 'R$ ' }); if (k < 1) anim = requestAnimationFrame(passo); };
      anim = requestAnimationFrame(passo);
      frase.replaceChildren(`Começando com R$ ${fmt(r.ini, 0)} há ${r.n} anos, hoje você teria ${fmt(f.cotas, 0)} ${o.unidade ?? 'cotas'} de ${o.nome}. `);
      if (caixaR.checked && daRenda > 0) frase.append('Reinvestindo a renda, foram ', el('b', '', fmt(daRenda, 0)), ' a mais.');
      else frase.append('Sem reinvestir, a renda foi gasta todo mês.');
      graf.replaceChildren(...r.linhas.map((l, i) => {
        const bt = botao(''); bt.style.setProperty('--a', `${(l.patrimonio / max) * 100}%`);
        bt.style.setProperty('--r', `${Math.max(0, Math.min(100, (1 - l.investido / l.patrimonio) * 100))}%`);
        const texto = `Ano ${l.ano}: R$ ${fmt(l.patrimonio, 0)}, sendo R$ ${fmt(l.investido, 0)} do seu bolso. Renda de R$ ${fmt(l.renda)} por mês.`;
        bt.setAttribute('aria-label', texto);
        const mostra = () => { dica.textContent = texto; };
        bt.addEventListener('mouseenter', mostra); bt.addEventListener('focus', mostra); bt.addEventListener('click', mostra);
        if (!parado) { bt.style.height = '0'; requestAnimationFrame(() => setTimeout(() => { bt.style.height = ''; }, i * 30)); }
        return bt;
      }));
      eixo.replaceChildren(el('span', '', 'ano 1'), el('span', '', `ano ${r.n}`));
      dica.textContent = 'Passe o mouse ou toque numa barra. A parte de baixo é o que saiu do seu bolso.';
    }
    [anos, inicial, aporte, caixaR].forEach((x) => x.addEventListener('input', pinta));
    caixa.replaceChildren(campos, res, graf, eixo, dica);
    quandoVisivel(caixa, pinta);
    if (parado) pinta();
  }

  /* Quedas em crises. linhas: [{ quando, nome, texto, ativo, indice }] (quedas em %, negativas). o: { ativo: 'WEGE3', indice: 'Índice' } */
  function quedas(caixa, linhas, o = {}) {
    caixa.classList.add('ct-quedas');
    const pior = Math.max(...linhas.flatMap((l) => [Math.abs(l.ativo), Math.abs(l.indice)]), 1);
    caixa.replaceChildren(...linhas.map((l) => {
      const d = el('div', 'ct-queda'), t = el('div'), h = el('h3'), barras = el('div', 'ct-queda-barras');
      h.append(el('span', '', l.quando), l.nome); t.append(h);
      if (l.texto) t.append(el('p', '', l.texto));
      [[o.ativo ?? 'Ativo', l.ativo, ''], [o.indice ?? 'Índice', l.indice, ' is-indice']].forEach(([nome, v, c]) => {
        const b = el('div', `ct-queda-barra${c}`), i = el('i');
        i.style.setProperty('--v', `${(Math.abs(v) / pior) * 100}%`);
        b.append(el('span', c ? 'ct-apagado' : 'ct-desce', pct(v)), i); b.setAttribute('aria-label', `${nome}: ${pct(v)}`); b.setAttribute('role', 'img');
        barras.append(b);
      });
      d.append(t, barras);
      return d;
    }));
    quandoVisivel(caixa, () => caixa.classList.add('is-anda'));
  }


  /* Linha do tempo com detalhe. o: { rotulo: 'Sua carteira hoje teria', eventos: [{ ano, nome, pct, quando, tipo, titulo, resumo,
       secoes: [{ titulo, texto }], licao, perda: 'R$ 721,13', chips: [{ nome, pct }], chipsTitulo, ativos: [{ cod, pct }], ativosTitulo, nota }] } */
  function linhaTempo(caixa, o) {
    caixa.classList.add('ct-tempo');
    const trilha = el('div', 'ct-tempo-trilha'), detalhe = el('div', 'ct-tempo-detalhe'), bs = [];
    trilha.setAttribute('role', 'tablist'); trilha.setAttribute('aria-label', o.titulo ?? 'Linha do tempo');
    detalhe.setAttribute('role', 'tabpanel'); detalhe.id = `ct-tempo-${Math.random().toString(36).slice(2, 8)}`;
    const cor = (v) => (v > 0 ? 'ct-sobe' : v < 0 ? 'ct-desce' : 'ct-apagado');
    o.eventos.forEach((e, i) => {
      const b = botao('ct-marco'); b.setAttribute('role', 'tab'); b.setAttribute('aria-controls', detalhe.id); b.style.setProperty('--i', i);
      b.append(el('span', 'ct-marco-ano', e.ano), el('i', 'ct-marco-ponto'), el('span', `ct-marco-pct ${cor(e.pct)}`, pct(e.pct)), el('span', 'ct-marco-nome', e.nome));
      b.addEventListener('click', () => abre(i));
      b.addEventListener('keydown', (k) => { const d = { ArrowRight: 1, ArrowLeft: -1, Home: -i, End: bs.length - 1 - i }[k.key]; if (d != null) { k.preventDefault(); const n = (i + d + bs.length) % bs.length; abre(n); bs[n].focus(); } });
      bs.push(b); trilha.append(b);
    });
    function abre(i) {
      const e = o.eventos[i];
      bs.forEach((b, j) => { b.setAttribute('aria-selected', j === i); b.tabIndex = j === i ? 0 : -1; });
      const b = bs[i], esq = b.offsetLeft - trilha.offsetLeft, dir = esq + b.offsetWidth;  /* rola só a trilha, nunca a página */
      if (esq < trilha.scrollLeft || dir > trilha.scrollLeft + trilha.clientWidth) trilha.scrollTo({ left: esq - (trilha.clientWidth - b.offsetWidth) / 2, behavior: parado ? 'auto' : 'smooth' });
      const topo = el('div', 'ct-tempo-topo'), cab = el('div'), placar = el('div', 'ct-tempo-placar');
      cab.append(el('p', 'ct-tempo-quando', [e.quando ?? e.ano, e.tipo].filter(Boolean).join(' · ')), el('h3', 'ct-tempo-titulo', e.titulo ?? e.nome));
      placar.append(el('span', '', o.rotulo ?? 'Impacto'), el('strong', cor(e.pct), pct(e.pct)));
      if (e.perda) placar.append(el('em', cor(e.pct), e.perda));
      topo.append(cab, placar);
      const texto = el('div', 'ct-tempo-texto');
      if (e.resumo) texto.append(el('p', 'ct-tempo-resumo', e.resumo));
      (e.secoes || []).forEach((s) => texto.append(el('h4', '', s.titulo), el('p', '', s.texto)));
      if (e.licao) { const l = el('p', 'ct-tempo-licao'); l.append(el('b', '', `${o.licao ?? 'Lição'}: `), e.licao); texto.append(l); }
      const lado = el('div', 'ct-tempo-lado');
      if (e.chips?.length) { const c = el('div', 'ct-tempo-chips'); e.chips.forEach((x) => c.append(el('span', 'ct-pilula', `${x.nome} ${pct(x.pct, 0)}`))); lado.append(el('h4', '', e.chipsTitulo ?? o.chipsTitulo ?? 'O que mexeu'), c); }
      if (e.ativos?.length) {
        const max = Math.max(...e.ativos.map((a) => Math.abs(a.pct)), .1), lista = el('div', 'ct-tempo-ativos');
        e.ativos.forEach((a, k) => {
          const linha = el('div', 'ct-tempo-ativo'), barra = el('i');
          barra.style.setProperty('--v', `${(Math.abs(a.pct) / max) * 100}%`); barra.style.setProperty('--i', k);
          barra.className = a.pct >= 0 ? 'is-sobe' : 'is-desce';
          linha.append(el('span', '', a.cod), barra, el('b', cor(a.pct), pct(a.pct)));
          linha.setAttribute('role', 'img'); linha.setAttribute('aria-label', `${a.cod}: ${pct(a.pct)}`);
          lista.append(linha);
        });
        lado.append(el('h4', '', e.ativosTitulo ?? o.ativosTitulo ?? 'Seus ativos naquela época'), lista);
      }
      if (e.nota) lado.append(el('p', 'ct-tempo-nota', e.nota));
      const corpo = el('div', 'ct-tempo-corpo'); corpo.append(texto, lado);
      detalhe.replaceChildren(topo, corpo);
      detalhe.setAttribute('aria-label', e.titulo ?? e.nome);
      if (!parado) { detalhe.classList.remove('is-anda'); void detalhe.offsetWidth; detalhe.classList.add('is-anda'); }
      o.aoEscolher?.(e, i);
    }
    caixa.replaceChildren(trilha, detalhe);
    abre(o.inicio ?? 0);
    if (!parado) quandoVisivel(caixa, () => caixa.classList.add('is-anda'));
    return { abre };
  }

  /* Velas (candles) inventadas, com média móvel. o: { qtd: 80, inicio: 40, semente: 7, media: 12, rotulo: 'PETR4' } */
  function velas(caixa, o = {}) {
    let s = o.semente ?? 7; const sorte = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const qtd = o.qtd ?? 80, dados = []; let p = o.inicio ?? 40;
    for (let i = 0; i < qtd; i++) { const ab = p, fe = Math.max(1, ab + (sorte() - .47) * ab * .025); dados.push({ ab, fe, max: Math.max(ab, fe) + sorte() * ab * .01, min: Math.min(ab, fe) - sorte() * ab * .01 }); p = fe; }
    const L = Math.max(320, Math.round(caixa.clientWidth || 800)), A = o.altura ?? 280, mx = Math.max(...dados.map((d) => d.max)), mn = Math.min(...dados.map((d) => d.min)), y = (v) => 12 + (1 - (v - mn) / (mx - mn)) * (A - 36);
    const w = (L - 60) / qtd, g = svg('svg', { viewBox: `0 0 ${L} ${A}`, class: 'ct-velas', role: 'img', 'aria-label': `${o.rotulo ?? 'Ativo'}: de ${fmt(dados[0].ab)} a ${fmt(p)} em ${qtd} períodos (dados de exemplo)` });
    for (let k = 0; k <= 4; k++) { const v = mn + (mx - mn) * k / 4; g.append(svg('line', { x1: 0, x2: L - 60, y1: y(v), y2: y(v), class: 'ct-grade' })); const t = svg('text', { x: L - 54, y: y(v) + 4 }); t.textContent = fmt(v); g.append(t); }
    dados.forEach((d, i) => {
      const c = svg('g', { class: `ct-vela ${d.fe >= d.ab ? 'is-sobe' : 'is-desce'}`, style: `--i:${i}` }), x = i * w + w / 2;
      c.append(svg('line', { x1: x, x2: x, y1: y(d.max), y2: y(d.min), 'stroke-width': 1 }), svg('rect', { x: x - w * .32, y: y(Math.max(d.ab, d.fe)), width: w * .64, height: Math.max(1, Math.abs(y(d.ab) - y(d.fe))), rx: 1 }));
      g.append(c);
    });
    const m = o.media ?? 12, pts = dados.map((_, i) => i < m - 1 ? null : `${i * w + w / 2},${y(dados.slice(i - m + 1, i + 1).reduce((a, d) => a + d.fe, 0) / m)}`).filter(Boolean);
    g.append(svg('polyline', { points: pts.join(' '), class: 'ct-media' }));
    g.append(svg('rect', { x: L - 58, y: y(p) - 9, width: 58, height: 18, rx: 4, class: 'ct-preco-agora' }));
    const t = svg('text', { x: L - 52, y: y(p) + 4 }); t.textContent = fmt(p); g.append(t);
    caixa.replaceChildren(g);
    if (!parado && !caixa.ctLargura) quandoVisivel(caixa, () => g.classList.add('is-anda'));
    if (!caixa.ctLargura && 'ResizeObserver' in window) {
      let t = 0; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(() => { if (Math.abs(caixa.clientWidth - caixa.ctLargura) > 40) velas(caixa, o); }, 150); }).observe(caixa);
    }
    caixa.ctLargura = L;
  }

  /* Mural de cotações para o fundo da abertura. Enfeite: fica escondido do leitor de tela.
     o: { ativos: [{ cod, preco, var }], linhas: 9, tempo: 90 (segundos por volta), semente: 7 } */
  function mural(caixa, o) {
    let r = o.semente ?? 7;
    const sorte = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
    const lista = o.ativos, n = o.linhas || 9;
    caixa.classList.add('ct-mural'); caixa.setAttribute('aria-hidden', 'true');
    const linhas = [];
    for (let l = 0; l < n; l++) {
      const linha = el('div', 'ct-mural-linha' + (l % 2 ? ' is-volta' : ''));
      linha.style.setProperty('--ct-tempo', `${Math.round((o.tempo || 90) * (0.75 + sorte() * 0.5))}s`);
      const meia = [];
      for (let k = 0; meia.length < Math.max(24, lista.length); k++) meia.push(lista[(k + l * 5) % lista.length]);
      const itens = meia.map((a) => {
        const d = el('span', 'ct-mural-item');
        d.append(el('b', '', a.cod));
        if (a.preco != null && sorte() < .6) {
          const sobe = (a.var ?? 0) >= 0;
          d.append(fmt(a.preco), el('span', sobe ? 'ct-sobe' : 'ct-desce', `${sobe ? '▲' : '▼'} ${pct(a.var ?? 0, 2)}`));
        }
        if (sorte() < .3) { d.style.setProperty('--d', `${(-sorte() * 9).toFixed(1)}s`); d.style.setProperty('--p', `${(5 + sorte() * 6).toFixed(1)}s`); } else d.style.animation = 'none';
        return d;
      });
      linha.append(...itens, ...itens.map((d) => d.cloneNode(true)));
      linhas.push(linha);
    }
    caixa.replaceChildren(...linhas);
  }

  /* Etapas de uma abertura: [data-ct-passos] com filhos .ct-tela. Botões [data-ct-proximo] e [data-ct-voltar] andam;
     .ct-opcoes com botões .ct-opcao escolhem uma resposta e liberam o [data-ct-proximo] da tela.
     o: { aoTrocar(i), aoEscolher(valor, tela) }. A escolha também dispara o evento 'ct-escolha' (detail.valor). Devolve { vai(i), atual() }. */
  function passos(caixa, o = {}) {
    const telas = [...caixa.querySelectorAll('.ct-tela')];
    if (!telas.length) return;
    const nav = caixa.querySelector('.ct-passos') || caixa.insertBefore(el('nav', 'ct-passos'), caixa.firstChild);
    nav.setAttribute('aria-label', 'Etapas');
    let atual = 0, longe = 0;
    const pontos = telas.map((t, i) => { const b = botao('', null, () => vai(i)); b.setAttribute('aria-label', `Etapa ${i + 1} de ${telas.length}${t.dataset.nome ? `: ${t.dataset.nome}` : ''}`); return b; });
    nav.replaceChildren(...pontos);
    function vai(i, foca = true) {
      if (i < 0 || i >= telas.length) return;
      atual = i; longe = Math.max(longe, i);
      telas.forEach((t, j) => { t.hidden = j !== i; });
      pontos.forEach((b, j) => { b.disabled = j > longe; b.classList.toggle('is-feito', j < i); j === i ? b.setAttribute('aria-current', 'step') : b.removeAttribute('aria-current'); });
      if (foca) { const h = telas[i].querySelector('h1, h2'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
      o.aoTrocar?.(i);
    }
    caixa.querySelectorAll('[data-ct-proximo]').forEach((b) => b.addEventListener('click', () => vai(atual + 1)));
    caixa.querySelectorAll('[data-ct-voltar]').forEach((b) => b.addEventListener('click', () => vai(atual - 1)));
    telas.forEach((t) => t.querySelectorAll('.ct-opcoes').forEach((g) => {
      const ops = [...g.querySelectorAll('.ct-opcao')], segue = t.querySelector('[data-ct-proximo]');
      g.setAttribute('role', 'radiogroup');
      if (segue) segue.disabled = !ops.some((x) => x.getAttribute('aria-checked') === 'true');
      const marca = (b) => { ops.forEach((x) => { x.setAttribute('aria-checked', x === b); x.tabIndex = x === b ? 0 : -1; }); if (segue) segue.disabled = false; const v = b.dataset.valor ?? b.textContent.trim(); o.aoEscolher?.(v, t); g.dispatchEvent(new CustomEvent('ct-escolha', { bubbles: true, detail: { valor: v, tela: t } })); };
      ops.forEach((b, i) => {
        b.type = 'button'; b.setAttribute('role', 'radio');
        if (!b.hasAttribute('aria-checked')) b.setAttribute('aria-checked', 'false');
        b.tabIndex = (b.getAttribute('aria-checked') === 'true' || (i === 0 && !ops.some((x) => x.getAttribute('aria-checked') === 'true'))) ? 0 : -1;
        b.addEventListener('click', () => marca(b));
        b.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); const x = ops[(i + d + ops.length) % ops.length]; marca(x); x.focus(); } });
      });
    }));
    vai(Math.max(0, telas.findIndex((t) => !t.hidden)), false);
    return { vai, atual: () => atual };
  }

  const dinheiro = (v, casas = 2) => `${v < 0 ? '−' : ''}R$ ${fmt(Math.abs(v), casas)}`;
  const ICONES = {
    olho: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z M12 9a3 3 0 100 6 3 3 0 000-6z',
    moeda: 'M4 7c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z M4 7v10c0 1.7 3.6 3 8 3s8-1.3 8-3V7 M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3',
    agenda: 'M4 6h16v15H4z M4 11h16 M8 3v5 M16 3v5',
    alvo: 'M12 3a9 9 0 109 9 M12 8a4 4 0 104 4 M12 12l8-8',
    bolsa: 'M3 7h16a2 2 0 012 2v9a2 2 0 01-2 2H3z M3 7l12-3v3 M16 14h2',
    relogio: 'M12 3a9 9 0 100 18 9 9 0 000-18z M12 7v5l3 2',
    certo: 'M5 13l4 4L19 7'
  };
  const icone = (nome) => { const s = svg('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true', class: 'ct-ico' }); s.append(svg('path', { d: ICONES[nome] || ICONES.certo })); return s; };

  /* Widget: resumo compacto, para abrir de um botão, da bandeja de um app ou deixar num canto da tela. Só desenha o que vier em o.
     o: { indicadores: [{ nome, texto, var }], ligado, desde: 'hoje às 12:00', saudacao, total, variacao: { pct, valor }, serie: [..],
          atalhos: [{ nome, icone, href, aoClicar }], destaque: { valor, rotulo, cod }, lista: { titulo, total, itens: [{ cod, texto, valor }] },
          medidor: { titulo, valor, min, max, pisoNome, tetoNome, frase }, cartoes: [{ icone, titulo, valor, sobe, texto, barras, itens: [{ cod, pct }] }],
          rodape, aoLigar(ligado) }. Devolve { esconder(bool), ligar(bool) }. */
  function widget(caixa, o) {
    let oculto = localStorage.getItem('ct-oculto') === '1';
    const segredos = [];
    /* registra um trecho com dinheiro, para o olho esconder */
    const segredo = (e, texto) => { segredos.push([e, texto]); e.textContent = texto; return e; };
    const junta = (classe, ...filhos) => { const d = el('div', classe); d.append(...filhos.filter((f) => f != null)); return d; };
    caixa.classList.add('ct-widget');

    let ligado = o.ligado !== false;
    const chave = botao('ct-chave', null, () => ligar(!ligado));
    chave.setAttribute('role', 'switch'); chave.setAttribute('aria-label', 'Atualização automática'); chave.append(el('i'));
    const chaveNome = el('span');
    const indicadores = (o.indicadores || []).map((i) => { const s = el('span', 'ct-mono', `${i.nome} `); s.append(el('b', i.var == null ? '' : i.var >= 0 ? 'ct-sobe' : 'ct-desce', i.texto ?? pct(i.var, 2))); return s; });
    const cabeca = junta('ct-w-cabeca', ...indicadores, junta('ct-w-liga', chaveNome, chave));
    const aviso = el('p', 'ct-w-aviso', `Desligado. Números de ${o.desde || 'antes'}.`); aviso.setAttribute('role', 'status');

    const olho = botao('ct-w-olho', null, () => esconder(!oculto)); olho.append(icone('olho'));
    const total = el('strong', 'ct-w-total');
    const heroi = junta('ct-w-heroi', junta('ct-w-ola', o.saudacao ? el('span', '', o.saudacao) : null, olho), total);
    if (o.variacao) {
      const sobe = o.variacao.pct >= 0, p = el('span', `ct-w-pilula ${sobe ? 'ct-sobe' : 'ct-desce'}`, `${sobe ? '↗' : '↘'} ${pct(o.variacao.pct, 2)} hoje`);
      if (o.variacao.valor != null) p.append(' · ', segredo(el('span'), `${sobe ? '+' : ''}${dinheiro(o.variacao.valor)}`));
      heroi.append(p);
    }
    if (o.serie) { const g = el('div', 'ct-w-serie'); mini(g, 'linha', o.serie); heroi.append(g); }

    const blocos = [cabeca, aviso, heroi];
    if (o.atalhos) blocos.push(junta('ct-w-atalhos', ...o.atalhos.map((a) => {
      const b = a.href ? el('a', 'ct-bt') : botao('ct-bt');
      if (a.href) b.href = a.href;
      if (a.aoClicar) b.addEventListener('click', a.aoClicar);
      b.append(icone(a.icone), a.nome); return b;
    })));
    if (o.destaque) blocos.push(junta('ct-w-destaque', icone('moeda'), el('span', 'ct-w-cod', o.destaque.cod), segredo(el('strong'), dinheiro(o.destaque.valor)), el('span', 'ct-w-rotulo', o.destaque.rotulo)));
    if (o.lista) {
      const ul = el('ul');
      o.lista.itens.forEach((i) => { const li = el('li'); li.append(el('span', 'ct-w-selo', i.cod.slice(0, 2)), el('b', 'ct-mono', i.cod), el('span', 'ct-apagado', i.texto), segredo(el('span', 'ct-mono'), dinheiro(i.valor))); ul.append(li); });
      blocos.push(junta('ct-w-bloco ct-w-lista', junta('ct-w-topo', icone('agenda'), o.lista.total != null ? segredo(el('span', 'ct-w-pilula'), `${dinheiro(o.lista.total)} a receber`) : null), el('h3', '', o.lista.titulo), ul));
    }
    if (o.medidor) {
      const m = o.medidor, pos = Math.max(0, Math.min(100, (m.valor - m.min) / (m.max - m.min || 1) * 100));
      const escala = junta('ct-w-escala', el('i')); escala.style.setProperty('--p', `${pos}%`);
      blocos.push(junta('ct-w-bloco', junta('ct-w-topo', el('span', '', m.titulo), el('strong', '', `${fmt(m.valor)}%`)), escala,
        junta('ct-w-marcas ct-mono', el('span', '', `${m.pisoNome} ${fmt(m.min)}%`), el('b', '', m.frase ?? ''), el('span', '', `${m.tetoNome} ${fmt(m.max)}%`))));
    }
    if (o.cartoes) blocos.push(junta('ct-w-grade', ...o.cartoes.map((c) => {
      const d = junta('ct-w-bloco', icone(c.icone));
      if (c.titulo) d.append(el('h3', '', c.titulo));
      if (c.valor != null) d.append(typeof c.valor === 'number' ? segredo(el('strong'), dinheiro(c.valor, 0)) : el('strong', c.sobe == null ? '' : c.sobe ? 'ct-sobe' : 'ct-desce', c.valor));
      if (c.texto) d.append(el('span', 'ct-apagado', c.texto));
      if (c.barras) { const g = el('div', 'ct-w-barras'); mini(g, 'barras', c.barras, { forte: 'ultima' }); d.append(g); }
      (c.itens || []).forEach((i) => d.append(junta('ct-w-par ct-mono', el('b', '', i.cod), el('span', i.pct >= 0 ? 'ct-sobe' : 'ct-desce', pct(i.pct, 2)))));
      return d;
    })));
    if (o.rodape) blocos.push(el('div', 'ct-w-rodape ct-mono', o.rodape));
    caixa.replaceChildren(...blocos);

    function esconder(sim) {
      oculto = sim; localStorage.setItem('ct-oculto', sim ? '1' : '0');
      olho.setAttribute('aria-pressed', sim); olho.setAttribute('aria-label', sim ? 'Mostrar valores' : 'Esconder valores');
      segredos.forEach(([e, t]) => { e.textContent = sim ? t.replace(/R\$ [\d.,]+/, 'R$ ••••') : t; });
      if (sim) total.textContent = 'R$ ••••••'; else valor(total, o.total, { prefixo: 'R$ ', inteiro: true });
    }
    function ligar(sim, avisa = true) {
      ligado = sim; chave.setAttribute('aria-checked', sim); chaveNome.textContent = sim ? 'Ligado' : 'Desligado';
      aviso.hidden = sim; caixa.classList.toggle('is-desligado', !sim);
      if (avisa) o.aoLigar?.(sim);
    }
    /* dois widgets na mesma página escondem juntos */
    document.addEventListener('ct-oculto', (e) => { if (e.detail !== oculto) esconder(e.detail); });
    olho.addEventListener('click', () => document.dispatchEvent(new CustomEvent('ct-oculto', { detail: oculto })));
    esconder(oculto); ligar(ligado, false);
    return { esconder, ligar };
  }

  /* Botão que abre um painel flutuante (o widget). Fecha com Esc ou clique fora. */
  function flutuante(abridor, painel) {
    painel.hidden = true; abridor.setAttribute('aria-expanded', 'false'); abridor.setAttribute('aria-haspopup', 'dialog');
    painel.setAttribute('role', 'dialog'); if (!painel.hasAttribute('aria-label')) painel.setAttribute('aria-label', 'Resumo');
    const muda = (abre) => { painel.hidden = !abre; abridor.setAttribute('aria-expanded', abre); };
    abridor.addEventListener('click', () => muda(painel.hidden));
    document.addEventListener('pointerdown', (e) => { if (!painel.hidden && !painel.contains(e.target) && !abridor.contains(e.target)) muda(false); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !painel.hidden) { muda(false); abridor.focus(); } });
    return { abre: () => muda(true), fecha: () => muda(false) };
  }

  /* Célula que se edita no lugar (ex.: corretora numa tabela). Vazia mostra "informar".
     o: { valor, rotulo, sugestoes: [..], salvar(novo) }. salvar pode devolver Promise; se rejeitar, volta o valor antigo. */
  let ids = 0;
  function celula(td, o) {
    let atual = o.valor ?? '';
    const mostra = (foca) => {
      const b = botao('ct-celula-bt' + (atual ? '' : ' is-vazia'), atual || 'informar', edita);
      b.setAttribute('aria-label', `${o.rotulo}: ${atual || 'informar'}`); td.replaceChildren(b); if (foca) b.focus();
    };
    function edita() {
      const i = el('input', 'ct-celula-campo'); i.value = atual; i.setAttribute('aria-label', o.rotulo);
      td.replaceChildren(i);
      if (o.sugestoes) { const l = el('datalist'); l.id = `ct-lista-${++ids}`; o.sugestoes.forEach((s) => { const x = el('option'); x.value = s; l.append(x); }); i.setAttribute('list', l.id); td.append(l); }
      i.focus(); i.select();
      let feito = false;
      const fim = async (guarda, foca) => {
        if (feito) return; feito = true;
        const novo = i.value.trim(), antigo = atual;
        if (!guarda || novo === antigo) return mostra(foca);
        atual = novo; mostra(foca);
        try { await o.salvar?.(novo); } catch { atual = antigo; mostra(); }
      };
      i.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); fim(true, true); } if (e.key === 'Escape') { e.stopPropagation(); fim(false, true); } });
      i.addEventListener('blur', () => fim(true));
    }
    mostra();
  }

  /* Cartão que cobra um dado que falta e abre uma gaveta lateral com um campo por item.
     o: { titulo, texto, botao, itens: [{ cod, texto }], campo: 'date'|'text'|'number', salvar({ cod: valor }) }. */
  function pendencias(caixa, o) {
    let itens = [...o.itens];
    const d = el('dialog', 'ct-gaveta'), form = el('form'), t = el('h2', 'ct-h2', o.titulo);
    t.id = `ct-gaveta-${++ids}`; d.setAttribute('aria-labelledby', t.id);
    d.append(form); (caixa.closest('.ct') || document.body).append(d);
    const pinta = () => {
      caixa.hidden = !itens.length; if (!itens.length) return;
      const txt = el('div'); txt.append(el('h3', '', `${o.titulo} (${itens.length})`), el('p', 'ct-apagado', o.texto));
      caixa.classList.add('ct-pendencia'); caixa.replaceChildren(txt, botao('ct-bt is-cheio', o.botao || 'Informar', abre));
    };
    function abre() {
      form.replaceChildren(t, el('p', 'ct-sub', o.texto), ...itens.map((i) => {
        const l = el('label', 'ct-gaveta-item'), c = el('input'); c.type = o.campo || 'date'; c.name = i.cod;
        const n = el('span'); n.append(el('b', 'ct-mono', i.cod), el('small', 'ct-apagado', i.texto ?? ''));
        l.append(n, c); return l;
      }));
      const pe = el('div', 'ct-abertura-acoes'), ok = el('button', 'ct-bt is-cheio', 'Salvar'); ok.type = 'submit';
      pe.append(botao('ct-bt', 'Depois', () => d.close()), ok); form.append(pe); d.showModal();
    }
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const dados = Object.fromEntries([...new FormData(form)].filter(([, v]) => v));
      try { await o.salvar?.(dados); } catch { return; }
      itens = itens.filter((i) => !(i.cod in dados)); d.close(); pinta();
    });
    pinta();
    return { abre };
  }

  /* Ao escolher o ativo e a data, sugere o preço daquele dia sem apagar o que a pessoa digitou.
     o: { ativo: input, data: input, preco: input, dica: elemento, buscar(ativo, 'AAAA-MM-DD') => número, ou null se não houver }. */
  function precoNaData(o) {
    const padrao = o.dica.textContent; let auto = '', vez = 0;
    o.dica.setAttribute('aria-live', 'polite');
    async function sugere() {
      const n = ++vez, cod = o.ativo.value.trim().toUpperCase(), dia = o.data.value;
      let p = null;
      if (cod && dia) try { p = await o.buscar(cod, dia); } catch { p = null; }
      if (n !== vez) return;
      if (auto && o.preco.value === auto) o.preco.value = '';
      auto = '';
      if (p == null) { o.dica.textContent = padrao; return; }
      if (!o.preco.value) { auto = p.toFixed(2); o.preco.value = auto; }
      o.dica.textContent = `${cod} fechou a ${dinheiro(p)} em ${dia.split('-').reverse().join('/')}. Pagou outro valor? Troque o preço.`;
    }
    o.ativo.addEventListener('change', sugere); o.data.addEventListener('change', sugere);
  }

  /* Menu: links "#id" marcam o item da seção que está na tela. */
  function trilho(nav) {
    const links = [...nav.querySelectorAll('a[href^="#"]')].filter((a) => a.getAttribute('href').length > 1 && document.querySelector(a.getAttribute('href')));
    if (!links.length) return;
    const marca = (a) => links.forEach((x) => (x === a ? x.setAttribute('aria-current', 'page') : x.removeAttribute('aria-current')));
    let trava = 0;  /* depois do clique, o item clicado fica marcado até a rolagem parar */
    links.forEach((a) => a.addEventListener('click', () => { marca(a); clearTimeout(trava); trava = setTimeout(() => { trava = 0; }, 1500); addEventListener('scrollend', () => { clearTimeout(trava); trava = 0; }, { once: true }); }));
    const alvos = links.map((a) => document.querySelector(a.getAttribute('href')));
    const olha = () => {
      if (trava) return;
      const fim = innerHeight + scrollY >= document.documentElement.scrollHeight - 4;
      let atual = 0;
      alvos.forEach((s, i) => { if (s.getBoundingClientRect().top <= Math.min(140, innerHeight * .3)) atual = i; });
      marca(links[fim ? links.length - 1 : atual]);
    };
    let pedido = 0;
    const pede = () => { cancelAnimationFrame(pedido); pedido = requestAnimationFrame(olha); };
    addEventListener('scroll', pede, { passive: true }); addEventListener('resize', pede); addEventListener('load', pede);
    setTimeout(pede, 300);
  }

  function liga() {
    tema();
    document.querySelectorAll('.ct-trilho').forEach(trilho);
    document.querySelectorAll('[data-ct-valor]').forEach(conta);
    document.querySelectorAll('[data-ct-mini]').forEach((e) => mini(e, e.dataset.ctMini, e.dataset.valores.split(',').map(Number), { forte: e.dataset.forte, cor: e.dataset.cor }));
    document.querySelectorAll('.ct-meta[data-v]').forEach((m) => { const i = m.querySelector('i') || m.appendChild(el('i')); m.setAttribute('role', 'img'); m.setAttribute('aria-label', m.dataset.rotulo || `${m.dataset.v}%`); quandoVisivel(m, () => requestAnimationFrame(() => i.style.setProperty('--v', `${Math.min(100, +m.dataset.v)}%`))); });
    document.querySelectorAll('.ct-segmento').forEach(segmento);
    document.querySelectorAll('[data-ct-passos]').forEach((c) => { c.ctPassos = passos(c); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', liga); else liga();

  window.MongardeCarteira = { fita, regua, calendario, neve, quedas, linhaTempo, velas, mural, passos, widget, flutuante, celula, pendencias, precoNaData, mini, valor, conta, util: { el, botao, fmt, pct, parado } };
})();
