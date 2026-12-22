'use strict';
// Campo minado: cada casa aberta revela um pedaço de um trabalho.
function abrirCampoMinado(origem) {
  const N = 9, MINAS = 10;
  wm.abrir({ id: 'campo-minado', titulo: 'Campo minado', classe: 'minado', tema: 'azul', rota: 'campo-minado', origem, largura: 460, altura: 640, arte: () => $('.minado-arte img', wm.abertas.get('campo-minado').el),
    montar(corpo) {
      let campo, abertas, fim, bandeira = false, t0, relogio, peca, ultima;
      const rosto = { ok: '<path d="M9 11h3v3H9zM18 11h3v3h-3zM9 19h2v2h8v-2h2v-2h-2v2h-8v-2H9z"/>', perdeu: '<path d="M8 10h2v2H8zM12 10h2v2h-2zM10 12h2v2h-2zM8 14h2v2H8zM12 14h2v2h-2zM17 10h2v2h-2zM21 10h2v2h-2zM19 12h2v2h-2zM17 14h2v2h-2zM21 14h2v2h-2zM11 19h8v2h-8zM9 21h2v2H9zM19 21h2v2h-2z"/>', ganhou: '<path d="M6 10h18v2h-2v3h-5v-3h-4v3H8v-3H6zM9 18h2v2h8v-2h2v3h-2v2h-8v-2H9z"/>' };
      const face = (k) => `<svg viewBox="0 0 30 30" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ffd83d" d="M10 2h10v2h4v2h2v4h2v10h-2v4h-2v2h-4v2H10v-2H6v-2H4v-4H2V10h2V6h2V4h4z"/><g fill="#0a1f66">${rosto[k]}</g></svg>`;
      corpo.innerHTML = `<div class="placar"><output id="minas" aria-label="Minas restantes">010</output><button class="botao rosto" aria-label="Novo jogo"></button><output id="segundos" aria-label="Tempo">000</output></div>
        <div class="minado-campo"><div class="minado-arte"></div><div class="grade" role="grid" aria-label="Campo minado, 9 por 9"></div></div>
        <div class="minado-pe"><button class="botao" data-bandeira aria-pressed="false">Marcar bandeira</button><p aria-live="polite"></p></div>`;
      const grade = $('.grade', corpo), msg = $('.minado-pe p', corpo), b = $('[data-bandeira]', corpo);
      const viz = (i) => { const x = i % N, y = (i / N) | 0, r = []; for (let dy = -1; dy < 2; dy++) for (let dx = -1; dx < 2; dx++) if ((dx || dy) && x + dx >= 0 && x + dx < N && y + dy >= 0 && y + dy < N) r.push((y + dy) * N + x + dx); return r; };
      const rel = (n) => String(Math.max(0, n)).padStart(3, '0');
      function novo() {
        clearInterval(relogio); campo = null; abertas = 0; fim = false; t0 = 0;
        const boas = [...pecas.values()].filter((m) => m.kind === 'image' && m.width / m.height < 0.9 && !/franca-[2-6]|alemanha-2-[234]|flyer/.test(m.id) && m !== ultima);
        peca = ultima = boas[(Math.random() * boas.length) | 0];
        $('.minado-arte', corpo).innerHTML = img(peca); $('#minas', corpo).textContent = rel(MINAS); $('#segundos', corpo).textContent = '000';
        $('.rosto', corpo).innerHTML = face('ok'); msg.textContent = 'Tem um trabalho escondido aqui embaixo.';
        grade.classList.remove('fim'); grade.innerHTML = Array.from({ length: N * N }, (_, i) => `<button data-i="${i}" tabindex="${i ? -1 : 0}" aria-label="Linha ${((i / N) | 0) + 1}, coluna ${i % N + 1}, fechada"></button>`).join('');
      }
      function plantar(livre) {
        const fora = new Set([livre, ...viz(livre)]), l = [...Array(N * N).keys()].filter((i) => !fora.has(i)); campo = Array(N * N).fill(0);
        for (let k = 0; k < MINAS; k++) campo[l.splice((Math.random() * l.length) | 0, 1)[0]] = -1;
        campo = campo.map((v, i) => (v < 0 ? v : viz(i).filter((j) => campo[j] < 0).length));
        t0 = Date.now(); relogio = setInterval(() => { if (!corpo.isConnected) clearInterval(relogio); else $('#segundos', corpo).textContent = rel(Math.min(999, ((Date.now() - t0) / 1000) | 0)); }, 500);
      }
      const casa = (i) => grade.children[i];
      function abrir(i) {
        if (fim || casa(i).dataset.v || casa(i).dataset.b) return; if (!campo) plantar(i);
        if (campo[i] < 0) { fim = true; clearInterval(relogio); campo.forEach((v, k) => { if (v < 0) { casa(k).dataset.v = 'mina'; delete casa(k).dataset.b; } }); casa(i).classList.add('estourou'); $('.rosto', corpo).innerHTML = face('perdeu'); msg.textContent = 'Essa tinha mina. Clique no rosto para tentar de novo.'; return; }
        const fila = [i]; while (fila.length) { const k = fila.pop(), c = casa(k); if (c.dataset.v || c.dataset.b) continue; c.dataset.v = campo[k]; c.innerHTML = campo[k] ? `<b>${campo[k]}</b>` : ''; c.setAttribute('aria-label', `${campo[k]} minas em volta`); abertas++; if (!campo[k]) fila.push(...viz(k)); }
        if (abertas === N * N - MINAS) { fim = true; clearInterval(relogio); grade.classList.add('fim'); $('.rosto', corpo).innerHTML = face('ganhou'); msg.innerHTML = `Você revelou <a href="#ver/${esc(peca.id)}">${esc(peca.name)}</a>.`; }
      }
      function marcar(i) { const c = casa(i); if (fim || c.dataset.v) return; if (c.dataset.b) delete c.dataset.b; else c.dataset.b = 1; $('#minas', corpo).textContent = rel(MINAS - $$('[data-b]', grade).length); }
      let dedo = 0, segurou = false;
      grade.addEventListener('click', (e) => { const c = e.target.closest('button'); if (!c || segurou) { segurou = false; return; } (bandeira ? marcar : abrir)(+c.dataset.i); });
      grade.addEventListener('contextmenu', (e) => { e.preventDefault(); e.stopPropagation(); const c = e.target.closest('button'); if (c && !segurou) marcar(+c.dataset.i); });
      grade.addEventListener('pointerdown', (e) => { segurou = false; if (e.pointerType === 'mouse') return; const c = e.target.closest('button'); dedo = setTimeout(() => { segurou = true; if (c) marcar(+c.dataset.i); }, 420); });
      for (const t of ['pointerup', 'pointercancel', 'pointerleave']) grade.addEventListener(t, () => clearTimeout(dedo));
      grade.addEventListener('keydown', (e) => { const i = +e.target.dataset.i, d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: N, ArrowUp: -N }[e.key]; if (d && casa(i + d)) { e.preventDefault(); e.target.tabIndex = -1; casa(i + d).tabIndex = 0; casa(i + d).focus(); } else if (e.key.toLowerCase() === 'f') marcar(i); });
      b.addEventListener('click', () => { bandeira = !bandeira; b.setAttribute('aria-pressed', bandeira); });
      $('.rosto', corpo).addEventListener('click', novo); novo();
    } });
}

// nao-clique.exe: os trabalhos quicam pela tela como as cartas da Paciência.
async function naoClique(origem) {
  if (reduzido.matches) { location.hash = 'todos'; return; }
  if ($('.cascata')) return;
  const tela = document.createElement('canvas'); tela.className = 'cascata'; tela.width = innerWidth; tela.height = innerHeight; document.body.append(tela);
  const c = tela.getContext('2d'), lista = pastas.misturar().filter((m) => m.kind === 'image').slice(0, 34), W = innerWidth, H = innerHeight;
  const cartas = await Promise.all(lista.map((m) => new Promise((ok) => { const i = new Image(); i.onload = () => ok({ m, i }); i.onerror = () => ok(null); i.src = miniatura(m); })));
  const estilo = document.createElement('i'); document.body.append(estilo);
  const fila = cartas.filter(Boolean).map(({ m, i }, k) => {
    estilo.dataset.tema = temaDe(m.slug); const s = getComputedStyle(estilo), r = m.width / m.height, w = (celular.matches ? 110 : 170) * (r > 1 ? 1.35 : 1);
    return { t: k * 210, arte: i, titulo: m.name, cor: s.getPropertyValue('--accent').trim(), borda: s.getPropertyValue('--borda').trim(), papel: '#fff', barra: 24, w, h: w / r + 26, x: W * (0.1 + 0.8 * Math.random()) - w / 2, y: -w / r - 30, vx: (Math.random() < 0.5 ? -1 : 1) * (2 + Math.random() * 5), vy: 0 };
  });
  estilo.remove();
  let parar = false; tela.addEventListener('pointerdown', () => { parar = true; }); const tecla = () => { parar = true; }; addEventListener('keydown', tecla, { once: true });
  const t0 = performance.now(); let antes = t0;
  await new Promise((fim) => { (function quadro(t) {
    const n = Math.min(3, Math.round((t - antes) / 16.7)); if (n) antes = t;
    for (let k = 0; k < n; k++) for (const a of fila) { if (t - t0 < a.t || a.fora) continue; a.vy += 0.55; a.x += a.vx; a.y += a.vy; if (a.y + a.h > H) { a.y = H - a.h; a.vy *= -0.8; } a.fora = a.x > W + 20 || a.x + a.w < -20; rastro.janela(c, a); }
    if (parar || fila.every((a) => a.fora) || t - t0 > 14000) fim(); else requestAnimationFrame(quadro);
  })(t0); });
  removeEventListener('keydown', tecla);
  tela.style.pointerEvents = 'none'; tela.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 420, easing: 'steps(6)' }).onfinish = () => tela.remove();
  wm.abrir({ id: 'aviso', titulo: 'nao-clique.exe', classe: 'aviso', tema: 'vermelho', origem, largura: 420, altura: 236, montar(corpo) {
    corpo.innerHTML = `<div class="aviso-texto"><svg viewBox="0 0 32 32" shape-rendering="crispEdges" aria-hidden="true"><path fill="#ffd83d" stroke="#5c0a12" stroke-width="2" d="M14 3h4v4h2v4h2v4h2v4h2v4h2v5H4v-5h2v-4h2v-4h2v-4h2V7h2z"/><path fill="#5c0a12" d="M14 12h4v8h-4zM14 22h4v3h-4z"/></svg><p><b>Eu avisei.</b><br>São ${pecas.size} peças aqui dentro.</p></div><div class="aviso-botoes"><a class="botao principal" href="#todos">Ver com calma</a><button class="botao">De novo</button></div>`;
    $('a', corpo).addEventListener('click', () => wm.fechar('aviso')); $('button', corpo).addEventListener('click', () => { wm.fechar('aviso'); naoClique(); });
  } });
}

// Retrato em dither: o ponteiro abre uma lente de pixels que mostra a foto real.
function retrato(tela, src) {
  const foto = new Image(); foto.src = src;
  foto.onload = () => {
    const L = 360, A = 450, P = 3, c = tela.getContext('2d'); tela.width = L; tela.height = A;
    const esc_ = L / foto.width, topo = foto.height * esc_ * 0.17, real = document.createElement('canvas'), dit = document.createElement('canvas'); real.width = dit.width = L; real.height = dit.height = A;
    real.getContext('2d').drawImage(foto, 0, -topo, L, foto.height * esc_);
    try {
      const w = L / P, h = A / P, p = document.createElement('canvas'), pc = p.getContext('2d'); p.width = w; p.height = h; pc.drawImage(real, 0, 0, w, h);
      const d = pc.getImageData(0, 0, w, h), B = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5], tons = [[8, 24, 92], [22, 66, 197], [122, 164, 247], [255, 255, 255]];
      for (let i = 0; i < w * h; i++) { const k = i * 4, l = Math.pow((d.data[k] * 0.45 + d.data[k + 1] * 0.4 + d.data[k + 2] * 0.15) / 255, 0.62) * 1.25, t = tons[limite(Math.floor(l * 3 + (B[((i / w | 0) & 3) * 4 + (i % w & 3)] + 0.5) / 16), 0, 3)]; d.data.set(t, k); }
      pc.putImageData(d, 0, 0); const dc = dit.getContext('2d'); dc.imageSmoothingEnabled = false; dc.drawImage(p, 0, 0, L, A);
    } catch { c.drawImage(real, 0, 0); return; }
    let alvo = null, x = L * 0.5, y = A * 0.3, raio = 0; const lado = 15;
    const desenhar = (t) => {
      const px = alvo ? alvo.x : L * (0.5 + 0.2 * Math.sin(t / 2100)), py = alvo ? alvo.y : A * (0.36 + 0.16 * Math.cos(t / 1700));
      x += (px - x) * 0.18; y += (py - y) * 0.18; raio += ((alvo ? 135 : 84) - raio) * 0.12;
      c.drawImage(dit, 0, 0);
      for (let by = 0; by < A; by += lado) for (let bx = 0; bx < L; bx += lado) { const d = Math.hypot(bx + lado / 2 - x, by + lado / 2 - y) + ((bx * 7 + by * 13) % 5) * 5; if (d < raio) c.drawImage(real, bx, by, lado, lado, bx, by, lado, lado); }
    };
    const pai = tela.parentElement;
    pai.addEventListener('pointermove', (e) => { const r = tela.getBoundingClientRect(); alvo = { x: (e.clientX - r.left) / r.width * L, y: (e.clientY - r.top) / r.height * A }; });
    pai.addEventListener('pointerleave', () => { alvo = null; });
    (function ciclo(t) { if (!tela.isConnected) return; if (!document.hidden) desenhar(t); if (!reduzido.matches) requestAnimationFrame(ciclo); })(performance.now());
    tela.real = real;
  };
}
