'use strict';
// Visualizador: imagens com zoom, vídeos com player próprio, tira de miniaturas e apresentação automática.
const visor = (() => {
  let lista = [], atual = null, hls = null, vez = 0, auto = 0, z = { e: 1, x: 0, y: 0 }, bibliotecaHls, apiYoutube, yt = null;
  const carregarHls = () => (bibliotecaHls ??= new Promise((ok, erro) => { const s = document.createElement('script'); s.src = 'vendor/hls.min.js'; s.onload = () => ok(window.Hls); s.onerror = erro; document.head.append(s); }));
  // A API do YouTube só é baixada quando o primeiro vídeo de lá é aberto.
  const carregarYoutube = () => (apiYoutube ??= new Promise((ok, erro) => {
    if (window.YT?.Player) { ok(window.YT); return; }
    window.onYouTubeIframeAPIReady = () => ok(window.YT);
    const s = document.createElement('script'); s.src = 'https://www.youtube.com/iframe_api'; s.onerror = () => { apiYoutube = null; s.remove(); erro(new Error('YouTube indisponível')); }; document.head.append(s);
  }));
  const soltarYoutube = () => { yt?.soltar(); yt = null; };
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
    if (!j()) wm.abrir({ id: 'visor', titulo: 'Visualizador', classe: 'visor', rota: `ver/${id}`, origem, largura: innerWidth * 0.94, altura: innerHeight * 0.95, montar, aoFechar: parar, aoMinimizar: () => { ligarAuto(false); yt?.pausar(); $('.palco video', j()?.el)?.pause(); } });
    mostrar(id); wm.focar('visor'); return true;
  }
  function parar() { vez++; ligarAuto(false); soltarYoutube(); hls?.destroy(); hls = null; atual = null; if (document.fullscreenElement) document.exitFullscreen().catch(() => {}); }

  function mostrar(id) {
    const m = pecas.get(id); if (!m || atual === m) return;
    const mudou = !atual || !$$('.tira a', j().el).some((a) => a.hash === `#ver/${id}`);
    vez++; soltarYoutube(); hls?.destroy(); hls = null; atual = m; j().rota = `ver/${id}`;
    if (wm.ativa === 'visor') history.replaceState(history.state, '', `#ver/${id}`);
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

  const painel = (m) => `<div class="painel"><button class="botao" data-play aria-label="Reproduzir"><i class="i-tocar"></i></button><input type="range" min="0" max="1000" value="0" step="1" aria-label="Posição do vídeo" id="posicao"><time>0:00 / ${tempo(m.duration || 0)}</time><button class="botao" data-som aria-pressed="false">Som</button><input type="range" min="0" max="100" value="100" aria-label="Volume" id="volume"><button class="botao" data-cheia>Tela cheia</button></div><p class="falha" hidden>Não foi possível carregar este vídeo. Tente abrir de novo.</p>`;
  const botaoPlay = (play, tocando) => { $('i', play).className = tocando ? 'i-pausa' : 'i-tocar'; play.setAttribute('aria-label', tocando ? 'Pausar' : 'Reproduzir'); };

  // Tela cheia do celular. O iPhone só permite no próprio <video>; no YouTube, basta deitar o aparelho.
  function ligarCheia(caixa, m, video) {
    const b = $('[data-cheia]', caixa), corpo = $('.corpo', j().el);
    if (!corpo.requestFullscreen && !video?.webkitEnterFullscreen) { b.remove(); return; }
    b.onclick = async () => {
      if (document.fullscreenElement) { document.exitFullscreen().catch(() => {}); return; }
      if (!corpo.requestFullscreen) { video.webkitEnterFullscreen(); return; }
      try { await corpo.requestFullscreen(); if (m.width > m.height) await screen.orientation?.lock?.('landscape'); } catch { /* o aparelho não deixa girar sozinho */ }
    };
  }

  // Vídeo hospedado no YouTube, comandado pelos botões do site. Nada fica por cima dele enquanto toca.
  async function filmeYoutube(m) {
    const minha = vez, palco = q('.palco'), caixa = document.createElement('div'); caixa.className = 'player com-capa';
    const opcoes = new URLSearchParams({ enablejsapi: 1, controls: 0, playsinline: 1, rel: 0, disablekb: 1, fs: 0, iv_load_policy: 3, origin: location.origin });
    caixa.innerHTML = `<div class="quadro" style="--r:${m.width / m.height}"><iframe title="${esc(m.name)}" referrerpolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; fullscreen"></iframe><img class="capa" src="${esc(m.poster)}" alt=""></div>${painel(m)}`;
    const quadro = $('iframe', caixa), pos = $('#posicao', caixa), vol = $('#volume', caixa), rel = $('time', caixa), play = $('[data-play]', caixa), som = $('[data-som]', caixa);
    let player = null, pronto = false, querTocar = true, mudo = false, estado = -1, relogio = 0, espera = 0, prazo = 0, solto = false;
    const vale = () => !solto && minha === vez;
    const duracao = () => player.getDuration?.() || m.duration || 1;
    const mostrarTempo = (t, d) => { pos.style.setProperty('--p', `${t / d * 100}%`); rel.textContent = `${tempo(t)} / ${tempo(d)}`; pos.setAttribute('aria-valuetext', rel.textContent); };
    const andar = () => { const t = player.getCurrentTime?.() || 0, d = duracao(); if (!pos.matches(':active')) { pos.value = t / d * 1000; mostrarTempo(t, d); } };
    const pintarSom = () => { som.setAttribute('aria-pressed', mudo); som.textContent = mudo ? 'Mudo' : 'Som'; };
    const tocar = () => {
      querTocar = true; if (!pronto) return; player.playVideo(); clearTimeout(espera);
      // Alguns celulares só aceitam o toque dentro do próprio vídeo: nesse caso a capa sai da frente.
      espera = setTimeout(() => { if (vale() && querTocar && estado !== 1) caixa.classList.remove('com-capa'); }, 2500);
    };
    const pausar = () => { querTocar = false; clearTimeout(espera); if (pronto) player.pauseVideo(); };
    const alternar = () => (estado === 1 || estado === 3 ? pausar() : tocar());
    const soltar = () => { solto = true; clearInterval(relogio); clearTimeout(espera); clearTimeout(prazo); try { player?.destroy(); } catch { /* ainda não estava pronto */ } quadro.remove(); };
    const reserva = () => { if (!vale()) return; const parado = !querTocar; soltar(); yt = null; caixa.remove(); filme(m, true, parado); };
    yt = { alternar, pausar, soltar };

    play.onclick = alternar; $('.capa', caixa).onclick = alternar;
    ligarCheia(caixa, m);
    pos.oninput = () => { const t = pos.value / 1000 * (pronto ? duracao() : m.duration || 1); if (pronto) { player.seekTo(t, false); mostrarTempo(t, duracao()); } };
    pos.onchange = () => { if (pronto) player.seekTo(pos.value / 1000 * duracao(), true); };
    vol.style.setProperty('--p', '100%'); vol.oninput = () => { vol.style.setProperty('--p', `${vol.value}%`); mudo = false; pintarSom(); if (pronto) { player.unMute(); player.setVolume(+vol.value); } };
    som.onclick = () => { mudo = !mudo; pintarSom(); if (pronto) player[mudo ? 'mute' : 'unMute'](); };

    prazo = setTimeout(reserva, 12000);
    quadro.src = `https://www.youtube.com/embed/${encodeURIComponent(m.youtube)}?${opcoes}`; palco.append(caixa);
    try {
      const YT = await carregarYoutube(); if (!vale()) return;
      player = new YT.Player(quadro, { events: {
        onReady() { if (!vale()) return; clearTimeout(prazo); pronto = true; player.setVolume(+vol.value); player[mudo ? 'mute' : 'unMute'](); if (querTocar) player.playVideo(); },
        onError: reserva,
        onStateChange({ data }) {
          if (!vale()) return; estado = data; clearInterval(relogio);
          if (data === 1) { clearTimeout(espera); caixa.classList.remove('com-capa'); relogio = setInterval(andar, 250); }
          if (data !== 3) { botaoPlay(play, data === 1); caixa.classList.toggle('rodando', data === 1); }
          if (data === 0 || data === 1 || data === 2) andar();
          if (document.activeElement === quadro) j().el.focus({ preventScroll: true }); // devolve o teclado ao site
          if (data === 0) { querTocar = false; caixa.classList.add('com-capa'); if (auto) ir(1); }
        },
      } });
    } catch { reserva(); }
  }

  async function filme(m, semYoutube, parado) {
    if (m.youtube && !semYoutube) { filmeYoutube(m); return; }
    const minha = vez, palco = q('.palco'), caixa = document.createElement('div'); caixa.className = 'player';
    caixa.innerHTML = `<video playsinline preload="metadata" poster="${esc(m.poster)}" aria-label="${esc(m.name)}" style="aspect-ratio:${m.width}/${m.height};--r:${m.width / m.height}"></video>${painel(m)}`;
    palco.append(caixa);
    const v = $('video', caixa), pos = $('#posicao', caixa), vol = $('#volume', caixa), rel = $('time', caixa), play = $('[data-play]', caixa), som = $('[data-som]', caixa);
    const tocar = () => { if (!parado) v.play().catch(() => {}); }, alternar = () => { parado = false; if (v.paused) tocar(); else v.pause(); };
    play.onclick = alternar; v.onclick = alternar;
    ligarCheia(caixa, m, v);
    v.onplay = v.onpause = () => { botaoPlay(play, !v.paused); caixa.classList.toggle('rodando', !v.paused); };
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
    else if (e.key === ' ' && atual?.kind === 'video' && !e.target.closest('button')) { if (yt) yt.alternar(); else $('.palco video', j().el)?.click(); } else return;
    e.preventDefault();
  });
  return { abrir, apresentar, get lista() { return lista; }, set lista(v) { lista = v; } };
})();
