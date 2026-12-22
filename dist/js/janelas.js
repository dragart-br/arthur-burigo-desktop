'use strict';
// Gerenciador de janelas: abrir, focar, arrastar (com rastro), redimensionar, minimizar.
const wm = (() => {
  const abertas = new Map();
  let topo = 100, ativa = null, cascata = 0;
  const caixa = $('#janelas'), lista = $('#abertas');
  const alturaBarra = () => $('#barra').offsetHeight;

  function moldura({ titulo, tema = 'azul', classe = '', controles = true }) {
    const el = document.createElement('section');
    el.className = `janela ${classe}`; el.dataset.tema = tema; el.tabIndex = -1;
    el.setAttribute('role', 'group'); el.setAttribute('aria-label', titulo);
    el.innerHTML = `<header class="titulo"><span class="nome">${esc(titulo)}</span><span class="controles">${controles ? '<button data-acao="min" aria-label="Minimizar"><i class="i-min"></i></button><button data-acao="max" aria-label="Maximizar"><i class="i-max"></i></button>' : ''}<button data-acao="fechar" aria-label="Fechar"><i class="i-x"></i></button></span></header><div class="corpo"></div>${controles ? '<i class="puxador" aria-hidden="true"></i>' : ''}`;
    return el;
  }
  function posicionar(j, x, y, w, h) {
    for (const [k, v] of [['x', x], ['y', y], ['w', w], ['h', h]]) if (v != null) { j[k] = Math.round(v); j.el.style.setProperty(`--${k}`, `${j[k]}px`); }
  }

  // Registra um elemento como janela (serve para as da área de trabalho e para os programas).
  function registrar(el, opcoes) {
    const j = { el, ...opcoes };
    abertas.set(j.id, j);
    el.addEventListener('pointerdown', () => focar(j.id, false), true);
    el.addEventListener('focusin', () => { if (ativa !== j.id) focar(j.id, false); });
    el.addEventListener('click', (e) => {
      const acao = e.target.closest('[data-acao]')?.dataset.acao;
      if (acao === 'fechar') fechar(j.id); else if (acao === 'min') minimizar(j.id); else if (acao === 'max') maximizar(j);
    });
    $('.titulo', el).addEventListener('dblclick', (e) => { if (!e.target.closest('button') && $('[data-acao="max"]', el)) maximizar(j); });
    arrastavel(j, opcoes.pega ? $(opcoes.pega, el) : $('.titulo', el));
    if (opcoes.pega) arrastavel(j, $('.titulo', el));
    const puxador = $('.puxador', el); if (puxador) redimensionavel(j, puxador);
    if (j.naBarra) barra();
    return j;
  }

  function abrir(op) {
    const existente = abertas.get(op.id);
    if (existente) { op.atualizar?.(existente); focar(op.id); return existente; }
    const el = moldura(op); caixa.append(el);
    const W = innerWidth, H = innerHeight - alturaBarra();
    const w = Math.min(op.largura || 900, W - 32), h = Math.min(op.altura || 640, H - 24), passo = (cascata++ % 5) * 26;
    const j = registrar(el, { ...op, naBarra: true, origem: document.activeElement });
    posicionar(j, limite((W - w) / 2 + passo - 40, 8, W - w - 8), limite((H - h) / 2 + passo - 30, 8, Math.max(8, H - h - 8)), w, h);
    if (op.cheia) el.classList.add('max');
    op.montar($('.corpo', el), j);
    zoom(op.origemRect || op.origem?.getBoundingClientRect?.() || document.activeElement?.getBoundingClientRect(), el);
    focar(op.id);
    return j;
  }

  // Contorno que cresce do ícone até a janela, como no Windows 95.
  function zoom(r, el) {
    if (reduzido.matches || !r || !r.width || celular.matches) return;
    const f = el.getBoundingClientRect(), g = document.createElement('i'); g.className = 'zoom'; document.body.append(g);
    const q = (b) => ({ left: `${b.left}px`, top: `${b.top}px`, width: `${b.width}px`, height: `${b.height}px` });
    el.style.visibility = 'hidden';
    g.animate([q(r), q(f)], { duration: 190, easing: 'steps(7)' }).onfinish = () => { g.remove(); el.style.visibility = ''; el.focus({ preventScroll: true }); };
  }

  function focar(id, comFoco = true) {
    const j = abertas.get(id); if (!j) return;
    j.el.hidden = false; j.min = false;
    if (ativa !== id) {
      j.el.style.zIndex = ++topo; ativa = id;
      for (const o of abertas.values()) o.el.classList.toggle('ativa', o === j);
      ambiente(); barra();
    }
    if (comFoco && !j.el.contains(document.activeElement)) j.el.focus({ preventScroll: true });
    if (comFoco && j.rota) trocarRota(j.rota);
  }
  // O papel de parede e a barra seguem o programa em foco.
  function ambiente() {
    const j = abertas.get(ativa), tema = j && !j.daArea && !j.el.hidden ? j.el.dataset.tema : 'azul';
    document.body.dataset.tema = tema; papel.tema(wm.fundo || tema);
    document.documentElement.classList.toggle('com-programa', [...abertas.values()].some((o) => o.naBarra && !o.daArea && !o.el.hidden));
    $('meta[name="theme-color"]').content = getComputedStyle(document.body).getPropertyValue('--accent').trim();
  }
  function proxima() {
    const v = [...abertas.values()].filter((o) => !o.el.hidden).sort((a, b) => b.el.style.zIndex - a.el.style.zIndex)[0];
    ativa = null;
    if (v) focar(v.id, false); ambiente(); barra();
    trocarRota(v && !v.daArea && v.rota ? v.rota : 'area');
  }
  function fechar(id) {
    const j = abertas.get(id); if (!j) return;
    j.aoFechar?.(); $$('video', j.el).forEach((v) => { vigia.unobserve(v); v.pause(); });
    j.el.remove(); abertas.delete(id);
    if (ativa === id || !ativa) proxima(); else { ambiente(); barra(); }
    if (j.origem?.isConnected) j.origem.focus({ preventScroll: true });
  }
  function minimizar(id) { const j = abertas.get(id); if (!j) return; j.el.hidden = true; j.min = true; j.aoMinimizar?.(); proxima(); }
  function maximizar(j) { j.el.classList.toggle('max'); $('[data-acao="max"]', j.el).setAttribute('aria-label', j.el.classList.contains('max') ? 'Restaurar' : 'Maximizar'); }
  function trocarRota(rota) { if (decodeURIComponent(location.hash.slice(1)) !== rota) history.replaceState(null, '', `#${rota}`); }

  function barra() {
    lista.innerHTML = [...abertas.values()].filter((j) => j.naBarra).map((j) => `<button data-id="${esc(j.id)}" class="${ativa === j.id && !j.el.hidden ? 'apertado' : ''}" ${ativa === j.id && !j.el.hidden ? 'aria-current="true"' : ''}><i data-tema="${j.el.dataset.tema}"></i><span>${esc(j.titulo)}</span></button>`).join('');
  }
  lista.addEventListener('click', (e) => {
    const id = e.target.closest('button')?.dataset.id; if (!id) return;
    const j = abertas.get(id);
    if (j.daArea && celular.matches) { esconderProgramas(); j.el.scrollIntoView({ block: 'center' }); return; }
    if (ativa === id && !j.el.hidden) minimizar(id); else focar(id);
  });
  function esconderProgramas() {
    for (const j of abertas.values()) if (!j.daArea) { j.el.hidden = true; j.aoMinimizar?.(); }
    ativa = null; ambiente(); barra();
  }
  function titulo(id, texto, tema) {
    const j = abertas.get(id); if (!j) return;
    j.titulo = texto; $('.nome', j.el).textContent = texto; j.el.setAttribute('aria-label', texto);
    if (tema) j.el.dataset.tema = tema;
    ambiente(); barra();
  }

  function dadosCarimbo(j) {
    const s = getComputedStyle(j.el), v = (n) => s.getPropertyValue(n).trim();
    return { cor: v('--accent'), borda: v('--borda'), papel: v('--paper'), titulo: j.titulo, barra: $('.titulo', j.el).offsetHeight, arte: j.arte?.() };
  }
  function arrastavel(j, alvo) {
    let p = null;
    alvo.addEventListener('pointerdown', (e) => {
      if (e.button || e.target.closest('button, a:not(.arte), input') || celular.matches || j.el.classList.contains('max')) return;
      const r = j.el.getBoundingClientRect();
      p = { dx: e.clientX - r.left, dy: e.clientY - r.top, x0: e.clientX, y0: e.clientY, r, ux: r.left, uy: r.top, andou: false, c: null };
      alvo.setPointerCapture(e.pointerId);
    });
    alvo.addEventListener('pointermove', (e) => {
      if (!p) return;
      if (!p.andou) {
        if (Math.hypot(e.clientX - p.x0, e.clientY - p.y0) < 5) return;
        p.andou = true; p.c = dadosCarimbo(j); j.el.classList.add('arrastando'); wm.aoArrastar?.();
      }
      const x = limite(e.clientX - p.dx, 60 - p.r.width, innerWidth - 60), y = limite(e.clientY - p.dy, 0, innerHeight - alturaBarra() - 34);
      // Preenche o caminho entre dois eventos para o rastro não falhar em movimentos rápidos.
      const dist = Math.hypot(x - p.ux, y - p.uy), n = Math.min(14, Math.floor(dist / 13));
      for (let i = 0; i < n; i++) rastro.carimbar({ ...p.c, x: p.ux + (x - p.ux) * i / n, y: p.uy + (y - p.uy) * i / n, w: p.r.width, h: p.r.height });
      if (n) { p.ux = x; p.uy = y; }
      posicionar(j, x, y);
    });
    const soltar = () => { if (p?.andou) { j.el.classList.remove('arrastando'); j.arrastou = performance.now(); } p = null; };
    alvo.addEventListener('pointerup', soltar); alvo.addEventListener('pointercancel', soltar);
    // Clique logo depois de arrastar não conta como abrir.
    alvo.addEventListener('click', (e) => { if (performance.now() - (j.arrastou || -999) < 80) { e.preventDefault(); e.stopPropagation(); } }, true);
  }
  function redimensionavel(j, alvo) {
    let p = null;
    alvo.addEventListener('pointerdown', (e) => { const r = j.el.getBoundingClientRect(); p = { x: e.clientX, y: e.clientY, w: r.width, h: r.height }; alvo.setPointerCapture(e.pointerId); e.preventDefault(); });
    alvo.addEventListener('pointermove', (e) => { if (p) posicionar(j, null, null, Math.max(340, p.w + e.clientX - p.x), Math.max(260, p.h + e.clientY - p.y)); });
    alvo.addEventListener('pointerup', () => { p = null; }); alvo.addEventListener('pointercancel', () => { p = null; });
  }

  addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    const j = abertas.get(ativa); if (j && !j.daArea) fechar(j.id);
  });
  addEventListener('resize', () => {
    for (const j of abertas.values()) if (!j.daArea && j.x != null) {
      posicionar(j, limite(j.x, 8, Math.max(8, innerWidth - 200)), limite(j.y, 8, Math.max(8, innerHeight - 160)), Math.min(j.w, innerWidth - 16), Math.min(j.h, innerHeight - alturaBarra() - 16));
    }
  });
  return { abertas, moldura, registrar, abrir, focar, fechar, posicionar, titulo, esconderProgramas, dadosCarimbo, ambiente, get ativa() { return ativa; } };
})();
