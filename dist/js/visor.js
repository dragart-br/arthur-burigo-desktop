'use strict';
// Visualizador: imagens com zoom, vídeos com player próprio, tira de miniaturas e apresentação automática.
const visor = (() => {
  let lista = [], atual = null, hls = null, vez = 0, auto = 0, z = { e: 1, x: 0, y: 0 }, bibliotecaHls;
  const carregarHls = () => (bibliotecaHls ??= new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'vendor/hls.min.js'; s.onload = () => ok(window.Hls); s.onerror = erro; document.head.append(s); }));
  const j = () => wm.abertas.get('visor');
  const q = (s) => $(s, j().el);

  function montar(corpo) {
    corpo.innerHTML = `<div class="palco"></div><button class="seta anterior" aria-label="Peça anterior"><i></i></button><button class="seta seguinte" aria-label="Próxima peça"><i></i></button>
      <div class="controles-visor"><div class="legenda"><b></b><a></a></div><div class="ferramentas"><button class="botao" data-zoom="-1" aria-label="Diminuir">−</button><button class="botao" data-zoom="0">Ajustar</button><button class="botao" data-zoom="1" aria-label="Aumentar">+</button><button class="botao" data-auto aria-pressed="false">Apresentar</button><button class="botao" data-tela>Tela cheia</button></div></div>
      <div class="tira" aria-label="Peças"></div>`;
    $('.anterior', corpo).addEventListener('click', () => ir(-1)); $('.seguinte', corpo).addEventListener('click', () => ir(1));
    $$('[data-zoom]', corpo).forEach((b) => b.addEventListener('click', () => (+b.dataset.zoom ? ampliar(+b.dataset.zoom > 0 ? 1.5 : 1 / 1.5) : ajustar())));
    $('[data-auto]', corpo).addEventListener('click', () => ligarAuto(!auto));
    $('[data-tela]', corpo).addEventListener('click', () => (document.fullscreenElement ? document.exitFullscreen() : corpo.requestFullscreen?.())?.catch?.(() => {}));
    if (!corpo.requestFullscreen) $('[data-tela]', corpo).hidden = true;
    $('.tira', corpo).addEventListener('click', (e) => { const a = e.target.closest('a'); if (a) { e.preventDefault(); mostrar(a.hash.slice(5)); } });
    gestos($('.palco', corpo));
  }
  function abrir(id, origem) {
    if (!pecas.has(id)) return false;
    if (!lista.some((m) => m.id === id)) lista = pecasDe(projetos().find((p) => p.slug === pecas.get(id).slug) || { media: [pecas.get(id)] });
    if (!j()) wm.abrir({ id: 'visor', titulo: 'Visualizador', classe: 'visor', rota: `ver/${id}`, origem, largura: innerWidth * 0.94, altura: innerHeight * 0.95, arte: () => $('.palco img, .palco video', j().el), montar, aoFechar: parar, aoMinimizar: () => { ligarAuto(false); $('.palco video', j()?.el)?.pause(); } });
    mostrar(id); wm.focar('visor'); return true;
  }
  function parar() { vez++; ligarAuto(false); hls?.destroy(); hls = null; atual = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }

  function mostrar(id) {
    const m = pecas.get(id); if (!m || atual === m) return;
    const mudou = !atual || !$$('.tira a', j().el).some((a) => a.hash === `#ver/${id}`);
    vez++; hls?.destroy(); hls = null; atual = m; j().rota = `ver/${id}`;
    if (wm.ativa === 'visor') history.replaceState(null, '', `#ver/${id}`);
    const i = lista.indexOf(lista.find((x) => x.id === id));
    wm.titulo('visor', m.name, temaDe(m.slug)); document.title = `${m.name} — Arthur Búrigo`;
    q('.legenda b').textContent = `${m.name}  (${i + 1} de ${lista.length})`;
    q('.legenda a').textContent = m.pasta; q('.legenda a').href = `#${m.rota}`;
    if (mudou) q('.tira').innerHTML = lista.map((x) => `<a href="#ver/${esc(x.id)}" aria-label="${esc(x.name)}" class="${x.kind === 'video' ? 'filme' : ''}">${img(x, 'loading="lazy"')}</a>`).join('');
    $$('.tira a', j().el).forEach((a) => { const sim = a.hash === `#ver/${id}`; a.toggleAttribute('aria-current', sim); if (sim) { const t = q('.tira'); t.scrollTo({ left: a.offsetLeft - t.clientWidth / 2 + a.offsetWidth / 2, behavior: reduzido.matches ? 'instant' : 'smooth' }); } });
    j().el.classList.toggle('video', m.kind === 'video');
    q('.palco').replaceChildren(); z = { e: 1, x: 0, y: 0 };
    if (m.kind === 'video') filme(m); else imagem(m);
    const viz = lista[(i + 1) % lista.length]; if (viz?.kind === 'image') new Image().src = viz.src;
    reagendar();
  }
  function ir(d) { const i = lista.findIndex((m) => m.id === atual?.id); mostrar(lista[(i + d + lista.length) % lista.length].id); }
  function ligarAuto(sim) { auto = sim ? 1 : 0; clearTimeout(ligarAuto.t); if (j()) { const b = q('[data-auto]'); b.setAttribute('aria-pressed', !!sim); b.textContent = sim ? 'Pausar' : 'Apresentar'; } if (sim) reagendar(); }
  function reagendar() { clearTimeout(ligarAuto.t); if (auto && atual?.kind === 'image') ligarAuto.t = setTimeout(() => ir(1), 4200); }
  function apresentar(itens) { lista = itens; location.hash = `ver/${itens[0].id}`; setTimeout(() => ligarAuto(true), 60); }

  // A arte chega em blocos grandes que vão ficando nítidos.
  function imagem(m) {
    const el = new Image(), minha = vez; el.alt = m.name; el.draggable = false; el.width = m.width; el.height = m.height; el.className = 'arte-grande'; el.style.aspectRatio = `${m.width}/${m.height}`; el.style.setProperty('--r', m.width / m.height);
    el.style.backgroundImage = `url(${previas[m.id]?.tiny || ''})`; el.src = miniatura(m); q('.palco').append(el);
    const grande = new Image(); grande.onload = () => { if (minha === vez) el.src = m.src; }; grande.src = m.src;
    el.onerror = () => { if (minha === vez) q('.palco').innerHTML = '<p class="falha">Não foi possível carregar este arquivo. Tente abrir de novo.</p>'; };
    if (!reduzido.matches) {
      const t = document.createElement('canvas'), fonte = new Image(); t.className = 'arte-grande pixel'; t.width = m.width; t.height = m.height; t.style.cssText = el.style.cssText;
      fonte.onload = async () => {
        if (minha !== vez) return;
        const c = t.getContext('2d'), p = document.createElement('canvas'), pc = p.getContext('2d'); c.imageSmoothingEnabled = false; t.width = fonte.width; t.height = fonte.height; c.imageSmoothingEnabled = false;
        const passo = (n) => { p.width = Math.max(1, Math.round(fonte.width / n)); p.height = Math.max(1, Math.round(fonte.height / n)); pc.drawImage(fonte, 0, 0, p.width, p.height); c.drawImage(p, 0, 0, t.width, t.height); };
        passo(64); el.after(t);
        for (const n of [40, 24, 14, 7]) { await espera(48); if (minha !== vez) return; passo(n); }
        await espera(48); t.remove();
      };
      fonte.src = miniatura(m);
    }
  }
  const aplicar = () => { const el = q('.palco img'); if (el) { el.style.transform = `translate(${z.x}px,${z.y}px) scale(${z.e})`; q('.palco').classList.toggle('ampliado', z.e > 1); } };
  function ajustar() { z = { e: 1, x: 0, y: 0 }; aplicar(); }
  function ampliar(f, cx, cy) {
    if (atual?.kind !== 'image') return;
    const r = q('.palco').getBoundingClientRect(), px = (cx ?? r.left + r.width / 2) - r.left - r.width / 2, py = (cy ?? r.top + r.height / 2) - r.top - r.height / 2, e = limite(z.e * f, 1, 8), k = e / z.e;
    z = e === 1 ? { e: 1, x: 0, y: 0 } : { e, x: px - (px - z.x) * k, y: py - (py - z.y) * k }; aplicar(); if (z.e > 1) ligarAuto(false);
  }
  function gestos(palco) {
    const dedos = new Map(); let p = null, pinca = 0;
    palco.addEventListener('wheel', (e) => { if (atual?.kind === 'image') { e.preventDefault(); ampliar(Math.exp(-e.deltaY * 0.0018), e.clientX, e.clientY); } }, { passive: false });
    palco.addEventListener('dblclick', (e) => (z.e > 1 ? ajustar() : ampliar(2.6, e.clientX, e.clientY)));
    palco.addEventListener('pointerdown', (e) => { if (atual?.kind !== 'image' || e.button) return; dedos.set(e.pointerId, e); palco.setPointerCapture(e.pointerId); p = { x: e.clientX, y: e.clientY, zx: z.x, zy: z.y }; pinca = 0; });
    palco.addEventListener('pointermove', (e) => {
      if (!dedos.has(e.pointerId)) return; dedos.set(e.pointerId, e);
      if (dedos.size === 2) { const [a, b] = [...dedos.values()], d = Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY); if (pinca) ampliar(d / pinca, (a.clientX + b.clientX) / 2, (a.clientY + b.clientY) / 2); pinca = d; p = null; return; }
      if (!p) return; if (z.e > 1) { z.x = p.zx + e.clientX - p.x; z.y = p.zy + e.clientY - p.y; } else z.x = (e.clientX - p.x) * 0.6; aplicar();
    });
    const soltar = (e) => { if (!dedos.delete(e.pointerId)) return; if (p && z.e === 1) { const d = e.clientX - p.x; z.x = 0; aplicar(); if (Math.abs(d) > 70 && e.type === 'pointerup') ir(d < 0 ? 1 : -1); } p = null; };
    palco.addEventListener('pointerup', soltar); palco.addEventListener('pointercancel', soltar);
  }

  async function filme(m) {
    const minha = vez, palco = q('.palco'), caixa = document.createElement('div'); caixa.className = 'player';
    caixa.innerHTML = `<video playsinline preload="metadata" poster="${esc(m.poster)}" aria-label="${esc(m.name)}" style="aspect-ratio:${m.width}/${m.height};--r:${m.width / m.height}"></video><div class="painel"><button class="botao" data-play aria-label="Reproduzir"><i class="i-tocar"></i></button><input type="range" min="0" max="1000" value="0" step="1" aria-label="Posição do vídeo" id="posicao"><time>0:00 / ${tempo(m.duration || 0)}</time><button class="botao" data-som aria-pressed="false">Som</button><input type="range" min="0" max="100" value="100" aria-label="Volume" id="volume"></div><p class="falha" hidden>Não foi possível carregar este vídeo. Tente abrir de novo.</p>`;
    palco.append(caixa);
    const v = $('video', caixa), pos = $('#posicao', caixa), vol = $('#volume', caixa), rel = $('time', caixa), play = $('[data-play]', caixa), som = $('[data-som]', caixa);
    const tocar = () => v.play().catch(() => {}), alternar = () => (v.paused ? tocar() : v.pause());
    play.onclick = alternar; v.onclick = alternar;
    v.onplay = v.onpause = () => { $('i', play).className = v.paused ? 'i-tocar' : 'i-pausa'; play.setAttribute('aria-label', v.paused ? 'Reproduzir' : 'Pausar'); caixa.classList.toggle('rodando', !v.paused); };
    v.ontimeupdate = () => { const d = v.duration || m.duration || 1; if (!pos.matches(':active')) pos.value = v.currentTime / d * 1000; pos.style.setProperty('--p', `${v.currentTime / d * 100}%`); rel.textContent = `${tempo(v.currentTime)} / ${tempo(d)}`; pos.setAttribute('aria-valuetext', rel.textContent); };
    pos.oninput = () => { v.currentTime = pos.value / 1000 * (v.duration || m.duration || 1); };
    vol.style.setProperty('--p', '100%'); vol.oninput = () => { v.volume = vol.value / 100; v.muted = false; vol.style.setProperty('--p', `${vol.value}%`); };
    som.onclick = () => { v.muted = !v.muted; }; v.onvolumechange = () => { som.setAttribute('aria-pressed', v.muted); som.textContent = v.muted ? 'Mudo' : 'Som'; };
    v.onended = () => { if (auto) ir(1); };
    const falhou = () => { if (minha === vez) $('.falha', caixa).hidden = false; };
    let reserva = false; const mp4 = () => { if (minha !== vez) return; hls?.destroy(); hls = null; reserva = true; if (m.src) { v.src = m.src; tocar(); } else falhou(); };
    v.onerror = () => (!reserva && m.hls ? mp4() : falhou());
    if (!m.hls) { mp4(); return; }
    if (v.canPlayType('application/vnd.apple.mpegurl') && !window.MediaSource) { v.src = m.hls; tocar(); return; }
    try {
      const Hls = await carregarHls(); if (minha !== vez) return; if (!Hls.isSupported()) { v.src = m.hls; tocar(); return; }
      hls = new Hls({ maxBufferLength: 20 }); hls.loadSource(m.hls); hls.attachMedia(v); hls.on(Hls.Events.MANIFEST_PARSED, tocar); hls.on(Hls.Events.ERROR, (_, d) => { if (d.fatal) mp4(); });
    } catch { mp4(); }
  }
  addEventListener('keydown', (e) => {
    if (wm.ativa !== 'visor' || e.target.matches('input') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'ArrowRight') ir(1); else if (e.key === 'ArrowLeft') ir(-1); else if (e.key === '+' || e.key === '=') ampliar(1.5); else if (e.key === '-') ampliar(1 / 1.5);
    else if (e.key === ' ' && atual?.kind === 'video' && !e.target.closest('button')) $('.palco video', j().el).click(); else return;
    e.preventDefault();
  });
  return { abrir, apresentar, get lista() { return lista; }, set lista(v) { lista = v; } };
})();
