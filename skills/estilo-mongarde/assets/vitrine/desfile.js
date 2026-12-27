/* Desfile de bonecos de pelúcia em 3D, para páginas de divulgação.
   Código próprio desta skill (MIT), inspirado no desfile de deidegraca.com.br, de Matheus Mongarde.
   Usa Three.js (MIT), carregado só quando o desfile é criado.

   const d = await MongardeDesfile.criar({ canvas, rotulos, itens, aoEscolher, aoSoltar });
   d.ligar(true);
   item: { id, nome, tag, selo, cor, forma, acessorio, rosto }
     forma: 'cubo' | 'bola' | 'gota' | 'torre'      acessorio: 'antena' | 'folha' | 'fone' | 'bone'
     rosto: 'olhos' | 'feliz' | 'pisca' | 'tela' (robô)                                                */
(function () {
  const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.180.0/build/three.module.min.js';
  const PASSO = 2.3, FOV = 26, PERNA = 0.26;
  // largura, altura, profundidade e expoente (2 = esfera, maior = mais quadrado)
  const FORMAS = { cubo: [0.62, 0.62, 0.46, 5], bola: [0.66, 0.6, 0.56, 2.2], gota: [0.66, 0.72, 0.54, 2.2], torre: [0.5, 0.8, 0.44, 3.6] };
  const limita = (v, a, b) => Math.min(b, Math.max(a, v));
  const segue = (de, para, vel, dt) => de + (para - de) * (1 - Math.exp(-vel * dt));

  const VERT = `
    attribute float camada; uniform float uPelo, uTempo; varying vec3 vBase, vNormal2, vOlho; varying float vCamada;
    void main() {
      vBase = position; vCamada = camada;
      vec3 p = position + normal * camada * uPelo;
      float peso = camada * camada * uPelo;
      p.y -= peso * .45; p.x += peso * .3 * sin(uTempo * 1.6 + position.y * 5.);
      vec4 mundo = modelMatrix * vec4(p, 1.);
      vNormal2 = normalize(mat3(modelMatrix) * normal); vOlho = normalize(cameraPosition - mundo.xyz);
      gl_Position = projectionMatrix * viewMatrix * mundo;
    }`;
  const FRAG = `
    uniform vec3 uCor; uniform float uFios, uRealce; varying vec3 vBase, vNormal2, vOlho; varying float vCamada;
    vec3 sorteio(vec3 p) { p = fract(p * vec3(.1031, .1030, .0973)); p += dot(p, p.yxz + 33.33); return fract((p.xxy + p.yxx) * p.zyx); }
    void main() {
      vec3 g = vBase * uFios, s = sorteio(floor(g) + 91.);
      if (vCamada > 0.) {
        float fio = .58 * (1. - vCamada / (.45 + .55 * s.x));
        if (fio <= 0. || length(fract(g) - .5 - (s - .5) * .35) > fio) discard;
      }
      vec3 n = normalize(vNormal2);
      float luz = clamp(dot(n, normalize(vec3(-.4, .75, .7))) * .65 + .35, 0., 1.);
      float borda = pow(1. - clamp(dot(n, vOlho), 0., 1.), 2.4);
      vec3 cor = uCor * (.2 + luz) * mix(.45, 1.08, pow(vCamada, .7)) * (.84 + .3 * s.y);
      cor += vec3(1., .66, .28) * borda * max(0., dot(n, normalize(vec3(.6, .5, -.5))) * .6 + .5) * .4 * (.3 + vCamada);
      gl_FragColor = vec4(cor * (1. + uRealce * .18), 1.);
      #include <colorspace_fragment>
    }`;
  const CHAO_V = `varying vec3 vM; void main() { vec4 m = modelMatrix * vec4(position, 1.); vM = m.xyz; gl_Position = projectionMatrix * viewMatrix * m; }`;
  const CHAO_F = `
    uniform vec3 uA, uB; varying vec3 vM;
    void main() {
      float s = sin(vM.x * 3.6) * sin(vM.z * 3.6), w = fwidth(s) * 1.2, faixa = smoothstep(-w, w, s);
      float foco = exp(-vM.x * vM.x / 30. - vM.z * vM.z / 10.);
      float some = smoothstep(-5., -1., vM.z) * smoothstep(3., 1.2, vM.z);
      gl_FragColor = vec4(mix(uA, uB, faixa) * (.15 + foco), some);
      #include <colorspace_fragment>
    }`;

  let pronto = null;
  const carregar = (three) => three || (pronto = pronto || import(THREE_URL).catch((e) => { pronto = null; throw e; }));

  function oficina(T, camadas) {
    const passos = new T.InstancedBufferAttribute(new Float32Array(camadas).map((_, i) => 1 - i / (camadas - 1)), 1);
    const tempo = { value: 0 }, peludas = new Set(), lixo = new Set();
    const guarda = (x) => (lixo.add(x), x);

    function corpoGeo([lx, ly, lz, n], gota) {
      const g = new T.SphereGeometry(1, 48, 32), p = g.attributes.position;
      for (let i = 0; i < p.count; i++) {
        let x = p.getX(i), y = p.getY(i), z = p.getZ(i);
        const r = (Math.abs(x) ** n + Math.abs(y) ** n + Math.abs(z) ** n) ** (-1 / n);
        x *= r; y *= r; z *= r;
        const afina = gota ? 1 - 0.42 * Math.max(0, y) ** 1.4 : 1;
        p.setXYZ(i, x * lx * afina, y * ly, z * lz * afina);
      }
      g.computeVertexNormals();
      // a emenda da esfera tem vértices repetidos: iguala as normais para o pelo não abrir
      const nn = g.attributes.normal, voltas = 49;
      for (let l = 0; l < 33; l++) {
        const a = l * voltas, b = a + 48, v = new T.Vector3(nn.getX(a) + nn.getX(b), nn.getY(a) + nn.getY(b), nn.getZ(a) + nn.getZ(b)).normalize();
        nn.setXYZ(a, v.x, v.y, v.z); nn.setXYZ(b, v.x, v.y, v.z);
      }
      return g;
    }
    function peludo(geo, cor, pelo, fios, realce) {
      const g = new T.InstancedBufferGeometry();
      g.index = geo.index; g.setAttribute('position', geo.attributes.position); g.setAttribute('normal', geo.attributes.normal);
      g.setAttribute('camada', passos); g.instanceCount = camadas;
      guarda(geo); guarda(g); peludas.add(g);
      const m = guarda(new T.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms: { uCor: { value: new T.Color(cor) }, uPelo: { value: pelo }, uFios: { value: fios }, uTempo: tempo, uRealce: realce } }));
      const malha = new T.Mesh(g, m); malha.frustumCulled = false; return malha;
    }
    const liso = (geo, cor, extra) => new T.Mesh(guarda(geo), guarda(new T.MeshStandardMaterial({ color: cor, roughness: 0.35, ...extra })));
    const grupo = (pai, x = 0, y = 0, z = 0) => { const g = new T.Group(); g.position.set(x, y, z); pai.add(g); return g; };

    function boneco(item) {
      const forma = FORMAS[item.forma] || FORMAS.bola, [lx, ly, lz] = forma, gota = item.forma === 'gota', cor = item.cor || '#e9b43c';
      const realce = { value: 0 }, raiz = new T.Group(), corpo = grupo(raiz, 0, PERNA + ly);
      corpo.add(peludo(corpoGeo(forma, gota), cor, 0.11, 30, realce));

      const tela = item.rosto === 'tela', n = forma[3];
      // os olhos assentam na curva do corpo, um pouco acima do pelo
      const fundo = lz * (1 - (0.17 / lx) ** n) ** (1 / n), rosto = grupo(corpo, 0, gota ? -0.06 : 0.04, tela ? lz + 0.035 : fundo + 0.055);
      if (tela) {
        const vidro = liso(corpoGeo([lx * 0.8, ly * 0.5, 0.07, 6]), '#0c0e14', { roughness: 0.12 });
        rosto.add(vidro);
      }
      const tinta = tela ? { emissive: '#7fe9ff', emissiveIntensity: 1.1 } : { roughness: 0.15 }, corOlho = tela ? '#7fe9ff' : '#0d0d11';
      const olhos = [-1, 1].map((l) => {
        const o = grupo(rosto, l * 0.17, 0.02, tela ? 0.075 : 0.015), aberto = grupo(o), arco = grupo(o);
        const bola = liso(new T.SphereGeometry(0.062, 20, 14), corOlho, tinta); bola.scale.set(1, 1.65, 0.45); aberto.add(bola);
        if (!tela) { const brilho = liso(new T.SphereGeometry(0.02, 10, 8), '#ffffff', { emissive: '#ffffff', emissiveIntensity: 0.6 }); brilho.position.set(-0.016, 0.052, 0.026); aberto.add(brilho); }
        const riso = liso(new T.TorusGeometry(0.075, 0.02, 8, 20, Math.PI), corOlho, tinta); riso.position.y = -0.03; arco.add(riso);
        return { aberto, arco };
      });

      const pernas = [-1, 1].map((l) => {
        const g = grupo(raiz, l * lx * 0.45, PERNA + 0.1), pe = peludo(new T.SphereGeometry(1, 20, 14).scale(0.15, 0.1, 0.19), cor, 0.04, 46, realce);
        g.add(peludo(new T.CapsuleGeometry(0.085, 0.14, 6, 14), cor, 0.05, 46, realce)); g.children[0].position.y = -0.1; pe.position.set(0, -0.24, 0.05); g.add(pe); return g;
      });
      const bracos = [-1, 1].map((l) => {
        const g = grupo(corpo, l * (lx * (gota ? 0.86 : 0.98)), 0.06), b = peludo(new T.CapsuleGeometry(0.085, 0.2, 6, 14), cor, 0.06, 42, realce);
        b.position.y = -0.17; g.add(b); return g;
      });

      const topo = grupo(corpo, 0, ly + 0.02), metal = { roughness: 0.4 };
      if (item.acessorio === 'antena') {
        const haste = liso(new T.CylinderGeometry(0.018, 0.018, 0.3, 10), '#c9ced8', metal), bola = liso(new T.SphereGeometry(0.065, 18, 12), '#ffcf5a', { emissive: '#ffb420', emissiveIntensity: 0.5 });
        haste.position.y = 0.16; bola.position.y = 0.34; topo.add(haste, bola);
      } else if (item.acessorio === 'folha') {
        for (const l of [-1, 1]) { const f = liso(new T.SphereGeometry(1, 18, 12).scale(0.17, 0.035, 0.085), '#58b368', metal); f.position.set(l * 0.13, 0.17, 0); f.rotation.z = l * 0.5; topo.add(f); }
        const talo = liso(new T.CylinderGeometry(0.016, 0.02, 0.2, 8), '#3d8a4c', metal); talo.position.y = 0.06; topo.add(talo);
      } else if (item.acessorio === 'fone') {
        const arco = liso(new T.TorusGeometry(lx + 0.1, 0.035, 10, 36, Math.PI), '#23252d', metal); arco.scale.y = (ly + 0.06) / (lx + 0.1); arco.position.y = -ly + 0.08; topo.add(arco);
        for (const l of [-1, 1]) { const c = liso(new T.CylinderGeometry(0.15, 0.15, 0.1, 24), '#f4f2ec', metal); c.rotation.z = Math.PI / 2; c.position.set(l * (lx + 0.12), -ly + 0.08, 0); topo.add(c); }
      } else if (item.acessorio === 'bone') {
        const copa = liso(new T.SphereGeometry(0.4, 28, 14, 0, Math.PI * 2, 0, Math.PI / 2), '#f4f2ec', metal), aba = liso(new T.CylinderGeometry(0.3, 0.3, 0.035, 28), '#f4f2ec', metal);
        copa.scale.y = 0.75; copa.position.y = -0.06; aba.position.set(0, -0.04, 0.34); topo.add(copa, aba);
      }
      return { item, raiz, corpo, rosto, olhos, pernas, bracos, topo, realce, altura: PERNA + ly * 2 + (item.acessorio ? 0.4 : 0.14) };
    }
    const luzes = (cena) => { cena.add(new T.HemisphereLight('#dfe6ff', '#3a2a14', 1.4)); const s = new T.DirectionalLight('#fff1dc', 2.2); s.position.set(-3, 6, 5); cena.add(s); };
    return { boneco, luzes, tempo, camadas: (n) => peludas.forEach((g) => (g.instanceCount = n)), limpar: () => { lixo.forEach((x) => x.dispose()); lixo.clear(); peludas.clear(); } };
  }

  function expressao(b, feliz) {
    b.olhos.forEach((o, i) => { const arco = feliz || b.item.rosto === 'feliz' || (b.item.rosto === 'pisca' && i === 0); o.arco.visible = arco; o.aberto.visible = !arco; });
  }

  async function criar({ canvas, rotulos, itens, three, parado = matchMedia('(prefers-reduced-motion: reduce)').matches, chao = ['#1a1714', '#6f675b'], aoEscolher = () => {}, aoSoltar = () => {} }) {
    const T = await carregar(three);
    const tela = new T.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
    const maxCamadas = matchMedia('(max-width: 760px)').matches ? 12 : 18;
    const of = oficina(T, maxCamadas), cena = new T.Scene(), cam = new T.PerspectiveCamera(FOV, 1, 0.1, 60); of.luzes(cena);
    let nitidez = 1.5; tela.setPixelRatio(Math.min(devicePixelRatio || 1, nitidez));

    const piso = new T.Mesh(new T.PlaneGeometry(40, 16), new T.ShaderMaterial({ vertexShader: CHAO_V, fragmentShader: CHAO_F, transparent: true, depthWrite: false, uniforms: { uA: { value: new T.Color(chao[0]) }, uB: { value: new T.Color(chao[1]) } } }));
    piso.rotation.x = -Math.PI / 2; piso.renderOrder = -2; cena.add(piso);
    const pinta = document.createElement('canvas'); pinta.width = pinta.height = 64;
    const cx = pinta.getContext('2d'), gr = cx.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); cx.fillStyle = gr; cx.fillRect(0, 0, 64, 64);
    const sombraGeo = new T.PlaneGeometry(1.9, 1.1), sombraMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(pinta), transparent: true, depthWrite: false });

    // com poucos itens, repete a turma para o laço não deixar buraco no palco
    const n = itens.length, voltas = Math.max(1, Math.ceil(8 / n)), total = n * voltas, laco = total * PASSO;
    const turma = Array.from({ length: total }, (_, i) => {
      const item = itens[i % n], b = of.boneco(item), botao = document.createElement('button'), nome = document.createElement('b');
      const sombra = new T.Mesh(sombraGeo, sombraMat); sombra.rotation.x = -Math.PI / 2; sombra.renderOrder = -1; cena.add(b.raiz, sombra);
      botao.type = 'button'; botao.className = 'vt-rotulo'; nome.textContent = item.nome; botao.append(nome);
      if (item.selo) { const s = document.createElement('i'); s.textContent = item.selo; botao.append(s); }
      if (i >= n) { botao.tabIndex = -1; botao.setAttribute('aria-hidden', 'true'); }
      Object.assign(b, { i, sombra, botao, x: 0, z: ((i * 37) % 7) / 10 - 0.35, giro: 0, fase: i * 1.9, anda: 0, olha: 0, sobe: 0, aceno: 9, pulo: 9, festa: 0, sobre: false, pisca: 1 + (i * 0.77) % 3 });
      botao.addEventListener('click', () => escolher(i)); botao.addEventListener('pointerenter', () => (b.sobre = true)); botao.addEventListener('pointerleave', () => (b.sobre = false));
      botao.addEventListener('focus', () => botao.matches(':focus-visible') && escolher(i));
      rotulos.append(botao); return b;
    });

    let rolo = 0, vel = 0, alvo = null, chegou = false, ligado = false, quadro = 0, antes = 0, larg = 0, alt = 0, arrasto = null, fim = false;
    const rato = { x: 0, y: 0, perto: false }, ponto = new T.Vector3();
    const volta = (x) => ((x + laco / 2) % laco + laco) % laco - laco / 2;
    const festeja = (b) => { b.aceno = 0; b.pulo = 0; };

    function escolher(i) {
      i = ((i % total) + total) % total;
      if (alvo === i) return festeja(turma[i]);
      alvo = i; chegou = false; aoEscolher(turma[i].item);
      if (parado) { rolo = -i * PASSO; chegou = true; desenhaParado(); }
    }
    function soltar() { if (alvo == null) return; alvo = null; chegou = false; aoSoltar(); }
    const doMeio = () => turma.reduce((m, b) => (Math.abs(b.x) < Math.abs(m.x) ? b : m)).i;
    const vizinho = (d) => escolher((alvo ?? doMeio()) + d);
    function escolherId(id) { const c = turma.filter((b) => b.item.id === id).sort((a, b) => Math.abs(a.x) - Math.abs(b.x))[0]; if (c) escolher(c.i); }

    function medir() {
      const l = canvas.clientWidth, a = canvas.clientHeight; if (!l || !a || (l === larg && a === alt)) return;
      larg = l; alt = a; tela.setSize(l, a, false); cam.aspect = l / a;
      cam.position.set(0, 1.7, limita(8 / Math.min(1, cam.aspect * 1.2), 8, 9.6)); cam.lookAt(0, 0.95, 0); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
    }

    function passo(dt, t) {
      of.tempo.value = t;
      if (arrasto?.moveu) { rolo += arrasto.dx; arrasto.dx = 0; vel = segue(vel, arrasto.v, 10, dt); arrasto.v *= Math.exp(-9 * dt); }
      else {
        let quer = 0.45;
        if (alvo != null) {
          const falta = -volta(rolo + alvo * PASSO); quer = limita(falta * 2.8, -5.5, 5.5);
          if (Math.abs(falta) < 0.015 && Math.abs(vel) < 0.15) { if (!chegou) { chegou = true; festeja(turma[alvo]); } rolo += falta; vel = quer = 0; }
        }
        vel = segue(vel, quer, alvo == null ? 2.2 : 7, dt); rolo += vel * dt;
      }
      const ritmo = Math.abs(vel), borda = cam.aspect * Math.tan((FOV * Math.PI) / 360) * cam.position.z + 1.2;
      for (const b of turma) {
        b.x = volta(rolo + b.i * PASSO);
        const ve = Math.abs(b.x) < borda, eu = alvo === b.i; b.raiz.visible = b.sombra.visible = ve; b.botao.dataset.v = !ve ? '0' : eu ? '2' : alvo != null && chegou ? '3' : '1';
        if (!ve) continue;
        b.aceno += dt; b.pulo += dt; b.festa = Math.max(0, b.festa - dt); b.pisca -= dt; if (b.pisca < -0.13) b.pisca = 2 + Math.random() * 3;
        const pressa = limita((ritmo - 1.2) / 4, 0, 1), anda = (b.anda = segue(b.anda, limita(ritmo / 0.45, 0, 1), 9, dt));
        b.fase += Math.min(ritmo * 7, 22) * dt; b.zz = segue(b.zz ?? b.z, eu && chegou ? 0.55 : b.z, 5, dt);
        b.giro = segue(b.giro, ritmo > 0.14 ? Math.sign(vel) * (0.75 + pressa * 0.35) : eu ? 0 : limita(-b.x * 0.15, -0.6, 0.6), 6, dt);
        const s = Math.sin(b.fase), c = Math.cos(b.fase), resp = Math.sin(t * 2.1 + b.i * 1.3);
        const pulo = b.festa ? Math.abs(Math.sin(t * 7)) * 0.3 : b.pulo < 0.55 ? Math.sin((b.pulo / 0.55) * Math.PI) * 0.18 : 0;
        const mola = b.pulo < 1.2 ? Math.sin(b.pulo * 10) * 0.05 * (1.2 - b.pulo) : 0;
        b.raiz.position.set(b.x, pulo, b.zz); b.raiz.rotation.y = b.giro;
        b.corpo.position.y = b.altura0 + Math.abs(c) * 0.04 * anda;
        b.corpo.rotation.set(0.05 * anda + pressa * 0.18, s * 0.07 * anda, c * 0.05 * anda + (1 - anda) * Math.sin(t * 1.1 + b.i) * 0.02);
        b.corpo.scale.set(1 - mola * 0.6 - resp * 0.006, 1 + mola + resp * 0.01, 1 - mola * 0.6);
        b.pernas.forEach((p, k) => { const l = k ? -1 : 1; p.rotation.x = -s * l * (0.6 + pressa * 0.4) * anda; p.position.y = PERNA + 0.1 + Math.max(0, c * l) * 0.07 * anda; });
        const oi = b.aceno < 2 ? Math.min(1, b.aceno * 5) * Math.min(1, (2 - b.aceno) * 4) : 0;
        b.bracos.forEach((p, k) => { const l = k ? 1 : -1, sobe = Math.max(k ? oi : 0, b.festa ? 1 : 0); p.rotation.x = s * l * 0.7 * anda * (1 - sobe); p.rotation.z = l * ((0.32 + pressa * 0.3 + resp * 0.03) * (1 - sobe) + sobe * (2.4 + Math.sin(t * 13) * 0.3)); });
        b.olha = segue(b.olha, rato.perto ? limita((rato.x - b.x) * 0.5, -1, 1) : 0, 7, dt); b.sobe = segue(b.sobe, rato.perto ? limita((rato.y - 0.9) * 0.7, -1, 1) : 0, 7, dt);
        b.rosto.position.x = b.olha * 0.05; b.rosto.position.y = b.rostoY + b.sobe * 0.035; if (anda < 0.5) { b.corpo.rotation.y += b.olha * 0.2; b.corpo.rotation.x -= b.sobe * 0.07; }
        expressao(b, oi > 0.1 || b.sobre || b.festa > 0); b.olhos.forEach((o) => (o.aberto.scale.y = b.pisca < 0 ? 0.1 : 1));
        b.realce.value = segue(b.realce.value, eu || b.sobre ? 1 : 0, 8, dt);
        b.sombra.position.set(b.x, 0.01, b.zz); b.sombra.scale.setScalar(1 - pulo);
        ponto.set(b.x, b.altura + 0.12 + pulo, b.zz).project(cam);
        b.botao.style.transform = `translate3d(${((ponto.x * 0.5 + 0.5) * larg).toFixed(1)}px,${((-ponto.y * 0.5 + 0.5) * alt).toFixed(1)}px,0) translate(-50%,-100%)`;
      }
    }
    turma.forEach((b) => { b.altura0 = b.corpo.position.y; b.rostoY = b.rosto.position.y; });
    function desenhaParado() { if (fim) return; medir(); if (!larg) return; vel = 0; passo(0, 1.2); tela.render(cena, cam); }

    // se o aparelho não acompanha, baixa a nitidez e a quantidade de pelo
    let soma = 0, conta = 0, nivel = 0; const niveis = [[1.25, 0.85], [1, 0.7], [0.8, 0.55]];
    function alivia(ms) {
      if (ms > 250 || nivel >= niveis.length) return; soma += ms; if (++conta < 60) return;
      const media = soma / conta; soma = conta = 0; if (media < 22) return;
      const [px, pelo] = niveis[nivel++]; tela.setPixelRatio(Math.min(devicePixelRatio || 1, px)); of.camadas(Math.round(maxCamadas * pelo)); larg = 0;
    }
    function gira(agora) { if (!ligado) return; quadro = requestAnimationFrame(gira); const ms = agora - antes; antes = agora; alivia(ms); medir(); passo(Math.min(0.05, ms / 1000), agora / 1000); tela.render(cena, cam); }
    function ligar(sim) {
      if (fim) return; if (parado) { if (sim) desenhaParado(); return; }
      if (sim === ligado) return; ligado = sim; cancelAnimationFrame(quadro); if (sim) { antes = performance.now(); quadro = requestAnimationFrame(gira); }
    }

    const noMundo = (e) => { const r = canvas.getBoundingClientRect(), a = 2 * Math.tan((FOV * Math.PI) / 360) * cam.position.z; return { x: ((e.clientX - r.left) / r.width - 0.5) * a * cam.aspect, y: 0.95 - ((e.clientY - r.top) / r.height - 0.5) * a, px: a / r.height }; };
    const embaixo = (m) => turma.find((b) => b.raiz.visible && Math.abs(m.x - b.x) < 0.8 && m.y > -0.2 && m.y < b.altura);
    const corta = new AbortController(), ouve = (tipo, f) => canvas.addEventListener(tipo, f, { signal: corta.signal });
    ouve('pointermove', (e) => {
      const m = noMundo(e); Object.assign(rato, { x: m.x, y: m.y, perto: e.pointerType === 'mouse' });
      if (arrasto?.id === e.pointerId && !parado) {
        const d = (e.clientX - arrasto.x) * m.px, ms = Math.max(8, e.timeStamp - arrasto.t); arrasto.soma += d;
        if (!arrasto.moveu && Math.abs(arrasto.soma) > 0.14) { arrasto.moveu = true; canvas.setPointerCapture(e.pointerId); alvo = null; chegou = false; }
        arrasto.dx += d; arrasto.v = limita((d / ms) * 1000, -7, 7); arrasto.x = e.clientX; arrasto.t = e.timeStamp; return;
      }
      const b = embaixo(m); turma.forEach((x) => (x.sobre = x === b)); canvas.style.cursor = b ? 'pointer' : '';
    });
    ouve('pointerleave', () => { rato.perto = false; turma.forEach((b) => (b.sobre = false)); });
    ouve('pointerdown', (e) => { if (!e.button) arrasto = { id: e.pointerId, x: e.clientX, t: e.timeStamp, soma: 0, dx: 0, v: 0, moveu: false }; });
    const larga = (e) => {
      if (arrasto?.id !== e.pointerId) return; const a = arrasto; arrasto = null;
      if (a.moveu) { rolo += a.dx; turma.forEach((b) => (b.x = volta(rolo + a.v * 0.25 + b.i * PASSO))); return escolher(doMeio()); }
      if (e.type === 'pointercancel') return; const b = embaixo(noMundo(e)); b ? escolher(b.i) : soltar();
    };
    ouve('pointerup', larga); ouve('pointercancel', larga);
    const olho = new ResizeObserver(() => !ligado && desenhaParado()); olho.observe(canvas);
    desenhaParado();

    return {
      ligar, escolher: escolherId, vizinho, soltar, festa: (id) => turma.forEach((b) => { if (b.item.id === id) { b.festa = 2.4; festeja(b); } }),
      destruir() { ligar(false); fim = true; corta.abort(); olho.disconnect(); turma.forEach((b) => b.botao.remove()); of.limpar(); piso.geometry.dispose(); piso.material.dispose(); sombraGeo.dispose(); sombraMat.map.dispose(); sombraMat.dispose(); tela.dispose(); },
    };
  }

  // foto do boneco com fundo transparente (PNG em data URL), para usar como mascote
  async function retrato(item, { tamanho = 512, giro = -0.25, feliz = false, three } = {}) {
    const T = await carregar(three), tela = new T.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
    const of = oficina(T, 26), cena = new T.Scene(), b = of.boneco(item), alto = b.altura + 0.1, cam = new T.PerspectiveCamera(FOV, 1, 0.1, 30);
    tela.setSize(tamanho, tamanho, false); of.luzes(cena); cena.add(b.raiz); b.raiz.rotation.y = giro; b.bracos.forEach((p, k) => (p.rotation.z = (k ? 1 : -1) * 0.35)); expressao(b, feliz);
    cam.position.set(0, alto / 2 + 0.3, (Math.max(alto, 2) * 0.56) / Math.tan((FOV * Math.PI) / 360)); cam.lookAt(0, alto / 2, 0); tela.render(cena, cam);
    const foto = tela.domElement.toDataURL('image/png'); of.limpar(); tela.dispose(); tela.forceContextLoss(); return foto;
  }

  window.MongardeDesfile = { criar, retrato };
})();
