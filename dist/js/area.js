'use strict';
// Área de trabalho: ícones, vitrine de destaques, janelas soltas, menu Iniciar e menu do botão direito.
const area = (() => {
  const raiz = $('#area');
  const capas = { 'aaa-jesse-owens': 'aaa-jesse-owens-pos-juca-poster-1', naapi: 'naapi-kv', 'dolly-rebranding': 'dolly-rebranding-1', 'ai-creative': 'ai-creative-sebastian-1', europe: 'europe-forceusa-better-than-yesterday' };
  const capa = (p) => pecas.get(capas[p.slug]) || pecasDe(p)[0];
  const ICONES = {
    monte: '<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#0a1f66" d="M8 2h22v18H8z"/><path fill="#ff5a4d" d="M10 4h18v14H10z"/><path fill="#0a1f66" d="M5 7h22v18H5z"/><path fill="#ffd83d" d="M7 9h18v14H7z"/><path fill="#0a1f66" d="M2 12h22v18H2z"/><path fill="#fff" d="M4 14h18v14H4z"/><path fill="#1642c5" d="M4 14h18v3H4z"/><path fill="#6e9bf5" d="M6 26v-3h2v-2h3v2h3v-3h3v2h3v4z"/></svg>',
    terminal: '<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#b8ff3d" d="M2 4h28v24H2z"/><path fill="#050b06" d="M4 9h24v17H4z"/><path fill="#b8ff3d" d="M7 12h2v2H7zM9 14h2v2H9zM11 16h2v2h-2zM9 18h2v2H9zM7 20h2v2H7zM15 20h8v2h-8z"/><path fill="#050b06" d="M22 6h2v1h-2zM25 6h2v1h-2z"/></svg>',
    mina: '<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#0a1f66" d="M15 2h2v4h4v2h2V6h2v2h-2v2h2v4h5v2h-5v4h-2v2h2v2h-2v-2h-2v2h-4v5h-2v-5h-4v-2H9v2H7v-2h2v-2H7v-4H2v-2h5v-4h2V8H7V6h2v2h2V6h4z"/><path fill="#fff" d="M11 11h4v4h-4z"/></svg>',
    aviso: '<svg viewBox="0 0 32 32" shape-rendering="crispEdges"><path fill="#5c0a12" d="M13 2h6v4h2v4h2v4h2v4h2v4h2v4h2v4H1v-4h2v-4h2v-4h2v-4h2v-4h2V6h2z"/><path fill="#ff4b3e" d="M15 5h2v3h2v4h2v4h2v4h2v4h2v4H5v-4h2v-4h2v-4h2v-4h2V8h2z"/><path fill="#fff" d="M14 12h4v9h-4zM14 23h4v3h-4z"/></svg>',
  };
  const pasta = (p) => `<span class="pasta-icone" data-tema="${temaDe(p.slug)}">${img(capa(p))}<i></i></span>`;

  function icones() {
    const itens = [['#todos', ICONES.monte, 'Todos os trabalhos'], ...projetos().map((p) => [`#${p.slug}`, p.slug === 'vibecode' ? ICONES.terminal : pasta(p), p.name]), ['#sobre-mim', '<span class="foto-icone"><img src="media/portrait.webp" alt="" draggable="false"></span>', 'Sobre mim'], ['#campo-minado', ICONES.mina, 'Campo minado'], ['#nao-clique', ICONES.aviso, 'nao-clique.exe']];
    const n0 = itens.length - 3, link = ([h, i, n]) => `<a href="${h}" draggable="false"><span class="icone" aria-hidden="true">${i}</span><span>${esc(n)}</span></a>`;
    $('#icones').innerHTML = `<div>${itens.slice(0, n0).map(link).join('')}</div><div>${itens.slice(n0).map(link).join('')}</div>`;
  }

  // Vitrine: os destaques escolhidos em data.json, em sequência.
  let passo = 0, tempoVitrine = 0, pausada = false;
  function vitrine() {
    const itens = conteudo.tabs.find((t) => t.slug === 'destaques')?.highlights || []; if (!itens.length) return;
    const el = wm.moldura({ titulo: 'Destaques', classe: 'vitrine', controles: false }); raiz.append(el);
    $('[data-acao="fechar"]', el).outerHTML = '<button data-acao="min" aria-label="Minimizar"><i class="i-min"></i></button>';
    $('.corpo', el).innerHTML = `<div class="vitrine-palco"><a class="vitrine-arte" draggable="false"></a></div><div class="vitrine-pe"><div class="vitrine-texto"><h2></h2><p></p></div><a class="botao principal">Abrir projeto</a></div><div class="passos">${itens.map((h, i) => `<button data-p="${i}" aria-label="Ver ${esc(h.name)}"><i></i><span>${esc(h.name)}</span></button>`).join('')}</div>`;
    const arte = $('.vitrine-arte', el);
    // Destaque com site ao vivo: carrega um passo antes, para já estar pronto, e fica guardado entre as voltas.
    const vivos = new Map();
    const aoVivo = (h) => {
      if (!h.embed || vivos.has(h)) return;
      const f = document.createElement('iframe'); f.className = 'vitrine-viva'; f.title = `Prévia ao vivo: ${h.name}`; f.dataset.origem = new URL(h.embed, location.href).origin;
      f.allow = 'accelerometer; autoplay; fullscreen; gyroscope'; f.addEventListener('load', () => setTimeout(() => f.classList.add('viva'), 80));
      f.src = h.embed; vivos.set(h, f); $('.vitrine-palco', el).append(f);
    };
    const mostrar = (n) => {
      passo = (n + itens.length) % itens.length; const h = itens[passo], tema = temaDe(h.target.split('/')[0]);
      const m = [...pecas.values()].find((x) => h.image && (x.src === h.image || x.poster === h.image));
      const antes = $('.camada', arte), nova = document.createElement('span'); nova.className = 'camada';
      nova.innerHTML = m ? img(m) + loop(m) : h.image ? `<img src="${esc(h.image)}" alt="" draggable="false">` : '<canvas class="carro"></canvas>';
      if (m) $('img', nova).src = original(m);
      arte.append(nova); if ($('.carro', nova)) carro($('.carro', nova)); ligarLoops(nova);
      if (antes) { if (reduzido.matches) antes.remove(); else { nova.classList.add('entra'); setTimeout(() => antes.remove(), 520); } }
      aoVivo(h); aoVivo(itens[(passo + 1) % itens.length]); vivos.forEach((f, k) => f.classList.toggle('atual', k === h));
      arte.href = `#${h.target}`; arte.setAttribute('aria-label', `Abrir ${h.name}`); el.dataset.tema = tema;
      $('h2', el).textContent = h.name; $('.vitrine-texto p', el).textContent = h.description; $('.vitrine-pe .botao', el).href = `#${h.target}`;
      $$('.passos button', el).forEach((b, i) => { b.toggleAttribute('aria-current', i === passo); b.classList.toggle('feito', i < passo); }); tempoVitrine = 0;
    };
    $('.passos', el).addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { mostrar(+b.dataset.p); pausada = true; el.classList.add('pausada'); } });
    // No celular os destaques não trocam sozinhos: a pessoa desliza ou toca no nome.
    let toque = null, deslizou = 0; const palco = $('.vitrine-palco', el);
    palco.addEventListener('touchstart', (e) => { toque = e.touches[0]; }, { passive: true });
    palco.addEventListener('touchend', (e) => { const f = e.changedTouches[0], dx = f.clientX - (toque?.clientX ?? f.clientX), dy = f.clientY - (toque?.clientY ?? f.clientY); if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) { deslizou = performance.now(); mostrar(passo + (dx < 0 ? 1 : -1)); } }, { passive: true });
    palco.addEventListener('click', (e) => { if (performance.now() - deslizou < 400) { e.preventDefault(); e.stopPropagation(); } }, true);
    el.addEventListener('pointerenter', () => { el.dataset.sobre = 1; }); el.addEventListener('pointerleave', () => { delete el.dataset.sobre; });
    setInterval(() => { // avança em blocos, como a barra de progresso antiga
      if (reduzido.matches || celular.matches || pausada || document.hidden || el.hidden || el.dataset.sobre || el.contains(document.activeElement) || document.documentElement.classList.contains('com-programa')) return;
      const dura = itens[passo].embed ? 30 : 14; // em meios segundos
      tempoVitrine += 1; el.style.setProperty('--passo', `${tempoVitrine / dura * 100}%`); if (tempoVitrine >= dura) { mostrar(passo + 1); el.style.setProperty('--passo', '0%'); }
    }, 500);
    mostrar(0);
    wm.registrar(el, { id: 'destaques', titulo: 'Destaques', naBarra: true, daArea: true });
  }

  function soltas() {
    const foto = wm.moldura({ titulo: 'Arthur Búrigo', classe: 'solta foto', controles: false }); foto.dataset.r = 0.8;
    $('.corpo', foto).innerHTML = '<a class="arte" href="#sobre-mim" draggable="false" aria-label="Sobre mim" style="--r:.8"><img src="media/portrait.webp" width="1280" height="1920" alt="Retrato de Arthur Búrigo" draggable="false"></a>'; raiz.append(foto);
    wm.registrar(foto, { id: 'solta-foto', titulo: 'Arthur Búrigo', daArea: true, pega: '.arte' });
    for (const id of conteudo.desktop?.popups || []) {
      const m = pecas.get(id); if (!m) continue;
      const nome = m.pasta.split(' / ').slice(0, 2).at(-1), el = wm.moldura({ titulo: nome, tema: temaDe(m.slug), classe: 'solta', controles: false }); el.dataset.r = m.width / m.height;
      $('.corpo', el).innerHTML = `<a class="arte" href="#ver/${esc(id)}" draggable="false" style="--r:${m.width / m.height}" aria-label="Ver ${esc(m.name)}, ${esc(m.pasta)}">${img(m)}${loop(m)}</a>`; raiz.append(el); ligarLoops(el);
      $('.arte', el).addEventListener('click', () => { visor.lista = pecasDe(projetos().find((p) => p.slug === m.slug)); });
      wm.registrar(el, { id: `solta-${id}`, titulo: nome, daArea: true, pega: '.arte' });
    }
    $$('.janela', raiz).forEach((el, i) => el.style.setProperty('--i', i));
  }

  // Composição da primeira tela no desktop.
  function arrumar() {
    if (celular.matches) { $('.assinatura').style.cssText = ''; return; }
    const W = innerWidth, H = innerHeight - $('#barra').offsetHeight, xi = $('#icones').getBoundingClientRect().right + 26, util = W - xi - 26;
    let cw = util * 0.57; const pe = 32 + 126, nome = (w) => Math.min(w / 7.15, H * 0.16);
    while (cw > 360 && nome(cw) * 1.25 + 44 + cw * 9 / 16 + pe > H - 18) cw -= 8;
    const assinatura = $('.assinatura'); assinatura.style.cssText = `left:${xi}px;top:${Math.max(10, H * 0.022)}px;width:${cw}px;--f:${nome(cw)}px`;
    const topo = assinatura.offsetTop + assinatura.offsetHeight + 14, v = wm.abertas.get('destaques');
    if (v) wm.posicionar(v, xi, topo + Math.max(0, (H - 18 - topo - cw * 9 / 16 - pe) * 0.45), cw);
    const x0 = xi + cw + 22, rw = W - 22 - x0, esc_ = Math.min(rw, H * 0.68), sobra = rw - esc_;
    const LUGARES = [[0, 0.03, 0.47], [-0.02, 0.44, 0.66], [0.6, 0.42, 0.4], [-0.01, 0.745, 0.44], [0.49, 0.07, 0.51], [0.2, 0.3, 0.5], [0.3, 0.2, 0.5]];
    let k = 0;
    for (const j of wm.abertas.values()) if (j.id.startsWith('solta')) {
      const [fx, fy, fw] = LUGARES[k++ % LUGARES.length], w = fw * esc_, h = w / j.el.dataset.r + 34; j.el.hidden = false;
      wm.posicionar(j, x0 + sobra * (fx > 0.4 ? 0.9 : 0.25) + fx * esc_, Math.min(fy * H, H - h - 10), w);
    }
  }
  // Menu Iniciar
  const menu = $('#menu-iniciar'), botao = $('#iniciar');
  function montarMenu() {
    menu.innerHTML = `<div class="menu-lado" aria-hidden="true"><span>arthur búrigo</span></div><nav aria-label="Menu Iniciar"><a href="#sobre-mim">Sobre mim</a><a href="#todos">Todos os trabalhos<small>${pecas.size}</small></a><hr>${projetos().map((p) => `<a href="#${p.slug}"><i data-tema="${temaDe(p.slug)}"></i>${esc(p.name)}<small>${p.slug === 'vibecode' ? p.projects.length : contar(p)}</small></a>`).join('')}<hr><a href="#campo-minado">Campo minado</a><a href="#nao-clique">nao-clique.exe</a><hr><button data-faz="organizar">Organizar janelas</button><button data-faz="fundo">Trocar papel de parede</button><button data-faz="desligar">Desligar</button></nav>`;
  }
  const abrirMenu = (sim) => { menu.hidden = !sim; botao.setAttribute('aria-expanded', sim); botao.classList.toggle('apertado', sim); if (sim) $('a', menu).focus({ preventScroll: true }); };
  botao.addEventListener('click', () => abrirMenu(menu.hidden));
  menu.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') { e.preventDefault(); abrirMenu(false); botao.focus(); }
    const l = $$('a,button', menu), i = l.indexOf(document.activeElement), d = { ArrowDown: 1, ArrowUp: -1 }[e.key]; if (d) { e.preventDefault(); l[(i + d + l.length) % l.length].focus(); }
  });
  const faz = {
    organizar() { wm.esconderProgramas(); arrumar(); for (const j of wm.abertas.values()) if (j.daArea) j.el.hidden = false; scrollTo({ top: 0 }); history.replaceState(null, '', '#area'); wm.ambiente(); },
    fundo() { const n = papel.nomes, a = wm.fundo || document.body.dataset.tema; wm.fundo = n[(n.indexOf(a) + 1) % n.length]; wm.ambiente(); },
    minado() { location.hash = 'campo-minado'; },
    async desligar() {
      const d = document.createElement('button'); d.className = 'desligado'; d.innerHTML = '<span>Agora é seguro desligar o computador.<small>Clique para ligar de novo</small></span>'; document.body.append(d); d.focus();
      d.addEventListener('click', () => { d.replaceChildren(); dissolver(d); faz.organizar(); }, { once: true });
    },
  };
  const ctx = document.createElement('div'); ctx.className = 'menu-direito'; ctx.hidden = true; ctx.innerHTML = '<button data-faz="organizar">Organizar janelas</button><button data-faz="fundo">Trocar papel de parede</button><button data-faz="minado">Campo minado</button>'; document.body.append(ctx);
  raiz.addEventListener('contextmenu', (e) => { if (e.target.closest('.janela, a') || celular.matches) return; e.preventDefault(); ctx.hidden = false; ctx.style.left = `${Math.min(e.clientX, innerWidth - 240)}px`; ctx.style.top = `${Math.min(e.clientY, innerHeight - 220)}px`; $('button', ctx).focus(); });
  ctx.addEventListener('keydown', (e) => { if (e.key === 'Escape') { ctx.hidden = true; e.preventDefault(); } });
  document.addEventListener('click', (e) => { const f = e.target.closest('[data-faz]')?.dataset.faz; if (f) faz[f](); });
  document.addEventListener('pointerdown', (e) => { if (!e.target.closest('.menu-direito')) ctx.hidden = true; if (!e.target.closest('#menu-iniciar, #iniciar')) abrirMenu(false); }, true);
  document.addEventListener('click', (e) => { if (e.target.closest('#menu-iniciar a, #menu-iniciar button')) abrirMenu(false); if (e.target.closest('.menu-direito button')) ctx.hidden = true; });

  const hora = () => { $('#relogio').textContent = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }); }; hora(); setInterval(hora, 10000);

  let largura = innerWidth, altura = innerHeight;
  addEventListener('resize', () => { if (Math.abs(innerWidth - largura) < 2 && Math.abs(innerHeight - altura) < 2) return; largura = innerWidth; altura = innerHeight; clearTimeout(arrumar.t); arrumar.t = setTimeout(arrumar, 120); });
  return { montar() { contato.montar(); icones(); vitrine(); soltas(); montarMenu(); arrumar(); } };
})();
