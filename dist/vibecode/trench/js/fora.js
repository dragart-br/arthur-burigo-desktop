/* Fora da lore: a mesma esteira atravessa dois mundos.
   2009  desenhado à mão, derretendo. Cada desenho é um SVG assado em três quadros com
         traço ligeiramente diferente; alterná-los dá o tremido de animação feita à mão.
   2013  estúdio branco, só linhas e texto.
   No meio da rolagem a gosma despenca do teto, cobre a tela inteira, o mundo troca
   escondido atrás dela e ela escoa. É uma animação com tempo próprio, nunca para no meio. */
const Fora = (() => {
  const $ = s => document.querySelector(s), sec = $('#fora'), palco = $('#fora-palco'), tela = $('#fora-desenho'), g = tela.getContext('2d');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trava = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = trava((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const discos = ERAS.map((e, i) => ({ e, i })).filter(d => d.e.fora);

  /* ---------- texto e discos ---------- */
  $('#fora-fichas').innerHTML = discos.map(({ e, i }, m) => `<article class="ficha-fora" data-disco="${e.slug}" data-m="${m}"><h3>${e.nome.toLowerCase()}</h3><p class="meta">${e.data}, ${e.pico}, ${e.dur}</p><p class="resumo">${e.resumo}</p>
    <ol>${e.faixas.map((f, k) => `<li><a href="${linkFaixa(f)}" target="_blank" rel="noopener"><i>${k + 1}</i>${f[0]}</a></li>`).join('')}</ol><button class="botao abre" type="button" data-i="${i}">Tirar da linha</button></article>`).join('');
  $('#fora-discos').innerHTML = discos.map(({ e, i }, m) => `<div class="pendura" data-disco="${e.slug}"><i class="fio"></i><button class="giro-fora abre" type="button" data-i="${i}" aria-label="Abrir ${e.nome} na bancada"><span class="vinil"><img src="${e.rotulo}" alt=""></span><img class="frente" data-mini="${i}" alt=""></button></div>`).join('');
  $('#fora-nav').innerHTML = discos.map(({ e }, m) => `<button type="button" data-m="${m}" aria-label="${e.nome}, ${e.ano}"><b>20</b>${String(e.ano).slice(2).padStart(2, '0')}</button>`).join('');
  { const r = []; for (let i = 0; i <= 46; i++) r.push(`${(i / 46 * 100).toFixed(2)}% ${(Math.abs(Math.sin(i * 23.1 + 2) * 43758 % 1) * 13).toFixed(1)}px`); sec.style.setProperty('--rasgo', `polygon(${r.join(',')},100% 100%,0 100%)`); }
  const penduras = [...$('#fora-discos').children], fichas = [...$('#fora-fichas').children], nav = [...$('#fora-nav').children];

  /* ---------- ferramentas de desenho ---------- */
  const K = { lima: '#a9cb38', roxo: '#ad2b98', azul: '#096fad', petroleo: '#0d4f72', coral: '#ec5447', sol: '#f0ec43', rosa: '#ea7682', lilas: '#8d9ed2', vinho: '#753f51', noite: '#473e53', verde: '#27b579', nanquim: '#17131c', papel: '#fbfaf3' };
  const GOSMA = [K.vinho, K.lima, K.petroleo, K.coral, K.sol, K.rosa, K.lilas, K.noite, K.verde, K.azul, K.roxo];
  const dado = s => () => (s = (s * 16807) % 2147483647) / 2147483647, entre = (r, a, b) => a + r() * (b - a), n1 = x => x.toFixed(1);
  const curva = (p, fecha) => { const n = p.length, at = i => fecha ? p[(i + n) % n] : p[trava(i, 0, n - 1)]; let d = `M${n1(p[0][0])},${n1(p[0][1])}`; for (let i = 0; i < (fecha ? n : n - 1); i++) { const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2); d += `C${n1(b[0] + (c[0] - a[0]) / 6)},${n1(b[1] + (c[1] - a[1]) / 6)} ${n1(c[0] - (e[0] - b[0]) / 6)},${n1(c[1] - (e[1] - b[1]) / 6)} ${n1(c[0])},${n1(c[1])}`; } return d + (fecha ? 'Z' : ''); };
  const bolha = (r, x, y, rx, ry, n = 9, v = .16) => curva(Array.from({ length: n }, (_, i) => { const a = i / n * 6.283, k = 1 + entre(r, -v, v); return [x + Math.cos(a) * rx * k, y + Math.sin(a) * ry * k]; }), true);
  const forma = (d, cor, l = 4) => `<path d="${d}" fill="${cor}" stroke="${K.nanquim}" stroke-width="${l}"/>`, traco = (d, l = 2.4, cor = K.nanquim, o = 1) => `<path d="${d}" fill="none" stroke="${cor}" stroke-width="${l}" opacity="${o}"/>`;
  const hachura = (r, x, y, w, h, ang, passo, l = 1.5, o = .8) => { let d = ''; const c = Math.cos(ang), s = Math.sin(ang), D = Math.hypot(w, h); for (let k = -D / 2; k < D / 2; k += passo * entre(r, .7, 1.3)) { const a = entre(r, -.5, -.12) * D, b = entre(r, .12, .5) * D, f = t => { const px = x + w / 2 + c * t - s * k, py = y + h / 2 + s * t + c * k; return [trava(px, x, x + w), trava(py, y, y + h)]; }; const p = f(a), q = f(b); d += `M${n1(p[0])},${n1(p[1])}L${n1(q[0])},${n1(q[1])}`; } return traco(d, l, K.nanquim, o); };
  /* borda de baixo de uma gosma, da esquerda para a direita */
  const pingos = (r, x0, x1, base, min, max) => { let d = '', x = x0; while (x < x1 - 6) { const w = Math.min(entre(r, 22, 46), x1 - x), v = Math.min(entre(r, 6, 18), Math.max(0, x1 - x - w)), l = entre(r, min, max) * (r() < .3 ? .4 : 1), y = base + l, b = w * .72; d += `C${n1(x + 2)},${n1(base + l * .3)} ${n1(x - 2)},${n1(base + l * .6)} ${n1(x)},${n1(y)}C${n1(x - 2)},${n1(y + b)} ${n1(x + w + 2)},${n1(y + b)} ${n1(x + w)},${n1(y)}C${n1(x + w - 1)},${n1(base + l * .5)} ${n1(x + w - 1)},${n1(base + 6)} ${n1(x + w + v)},${n1(base + entre(r, -8, 6))}`; x += w + v; } return d; };
  function cortina(r, w, base, min, max) {
    const tiras = []; let x = -30, c = Math.floor(r() * 11); while (x < w + 20) { const l = entre(r, 60, 150); tiras.push([x, l, GOSMA[c % 11]]); x += l * .86; c += 1 + Math.floor(r() * 3); }
    tiras.sort(() => r() - .5); return tiras.map(([a, l, cor]) => { const b = base * entre(r, .55, 1.25); let s = forma(`M${n1(a)},-30L${n1(a)},${n1(b)}${pingos(r, a, a + l, b, min, max)}L${n1(a + l + 4)},-30Z`, cor, 4.5);
      for (let i = 0; i < 3; i++) { const u = a + l * entre(r, .18, .82), y0 = entre(r, -5, b * .5), h = entre(r, .25, .6) * b + 14; s += traco(curva([[u, y0], [u + entre(r, -7, 7), y0 + h * .4], [u + entre(r, -7, 7), y0 + h * .75], [u + entre(r, 2, 9), y0 + h]]), 2.8); } return s; }).join('');
  }

  const DES = {
    fundo: [1600, 900, r => { let s = ''; for (let j = -2; j < 30; j++) s += traco(curva(Array.from({ length: 15 }, (_, i) => [i * 120 - 40, j * 34 + Math.sin(i * .9 + j * .55) * 19 + Math.sin(i * .35 - j * .3) * 24])), 2.4, j % 3 ? '#ddd7c6' : '#c9c1ab');
      for (let i = 0; i < 9; i++) { const x = entre(r, 40, 1560), y = entre(r, 190, 690), e = entre(r, 16, 36), p = []; for (let a = 0; a < 16; a += .5) p.push([x + Math.cos(a) * a * e / 16, y + Math.sin(a) * a * e / 16]); s += traco(curva(p), 2.6, K.nanquim, .55); }
      for (let i = 0; i < 16; i++) { const x = entre(r, 20, 1580), y = entre(r, 170, 720), e = entre(r, 6, 13); s += traco(`M${x - e},${y}L${x + e},${y}M${x},${y - e}L${x},${y + e}M${x - e * .6},${y - e * .6}L${x + e * .6},${y + e * .6}`, 2.2, K.nanquim, .5); }
      return s + hachura(r, 0, 560, 1600, 200, .5, 15, 1.4, .22); }, 7],
    chao: [1700, 300, r => { let s = forma(`M-40,120C300,62 1300,58 1740,126L1740,340L-40,340Z`, '#f1ecdc', 5); for (let i = -1; i < 30; i++) { const x = i * 60, k = (x - 850) * .32; s += traco(curva([[x, 92 + Math.abs(x - 850) * .035], [x + k * .4, 190], [x + k, 340]]), 3.2); s += hachura(r, x + k * .3 + 6, 116, 46, 150, 1.35, 7, 1.4, .75); }
      s += forma(bolha(r, 1080, 214, 560, 78, 17, .13), K.lima, 5) + forma(bolha(r, 1010, 206, 250, 34, 12, .16), K.roxo, 4) + forma(bolha(r, 1320, 226, 130, 22, 10, .15), K.azul, 3.6);
      for (let i = 0; i < 15; i++) { const x = entre(r, 600, 1540), y = entre(r, 160, 270); s += traco(curva([[x, y], [x + 22, y - 7], [x + 48, y + 5], [x + 74, y - 3]]), 2.6); } return s; }, 5],
    cortina: [1700, 260, r => cortina(r, 1700, 62, 26, 128), 5],
    portal: [820, 820, r => { let s = ''; for (let i = 0; i < 20; i++) { const a = i / 20 * 6.283 + r() * .2, d = entre(r, 318, 372); s += forma(bolha(r, 410 + Math.cos(a) * d, 410 + Math.sin(a) * d, entre(r, 9, 26), entre(r, 9, 22), 7), [K.lima, K.verde, K.roxo][i % 3], 3.4); }
      const c = [K.verde, K.lima, '#dcee7c', K.lima, '#17855a', K.verde, K.lima, '#e9f5a4', K.verde, K.roxo, K.rosa, K.sol, K.papel, K.nanquim]; for (let j = 0; j < 14; j++) { const R = 322 * Math.pow(1 - j / 14.5, 1.12); s += forma(curva(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283 + j * .36, k = 1 + .115 * Math.sin(5 * i / 26 * 6.283 + j * .5) + entre(r, -.022, .022); return [410 + Math.cos(a) * R * k, 410 + Math.sin(a) * R * k]; }), true), c[j], j ? 3 : 7); } return s; }, 7],
    olho: [300, 400, r => { let s = forma('M112,400C118,330 96,296 104,232L196,232C206,300 182,330 192,400Z', K.lima, 5) + traco('M128,392C130,340 122,300 128,262M170,392C168,350 178,310 172,270', 2.8); s += forma(bolha(r, 150, 142, 112, 108, 12, .045), K.papel, 6);
      for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283 + .2, x = 150 + Math.cos(a) * 104, y = 142 + Math.sin(a) * 100; s += traco(curva([[x, y], [150 + Math.cos(a + .1) * 86, 142 + Math.sin(a + .1) * 84], [150 + Math.cos(a - .08) * 66, 142 + Math.sin(a - .08) * 64]]), 2.6, K.coral); }
      s += forma(`M36,116C52,18 246,10 264,120C222,84 88,80 36,116Z`, K.lima, 5) + `<g>${forma(`M40,186C70,268 232,270 260,180C216,220 90,222 40,186Z`, K.verde, 5)}</g>`; [[-1, 90], [1, 210]].forEach(([k, x]) => s += traco(curva([[x, 300], [x + k * 44, 292], [x + k * 58, 250], [x + k * 82, 262]]), 15) + traco(curva([[x, 300], [x + k * 44, 292], [x + k * 58, 250], [x + k * 82, 262]]), 8, K.lima)); return s; }, 5],
    cogumelo: [340, 380, r => { let s = forma('M118,376C132,300 116,250 122,190L222,190C232,260 210,310 230,376Z', '#f4efdf', 5) + hachura(r, 186, 220, 34, 140, 1.4, 8, 1.6, .8); s += forma(`M18,190C16,74 118,14 174,16C246,18 330,84 324,190${''}C322,214 306,214 302,196C296,232 272,232 268,202C258,250 232,250 226,206C214,226 200,224 194,204C184,268 150,268 142,204C134,222 116,222 110,204C102,238 74,238 68,200C58,220 24,220 18,190Z`, K.roxo, 6);
      [[94, 96, 24], [176, 62, 20], [250, 112, 28], [156, 138, 17], [60, 156, 13], [296, 166, 12]].forEach(([x, y, q]) => s += forma(bolha(r, x, y, q, q * .82, 8, .12), K.sol, 3.6)); s += forma(bolha(r, 150, 268, 21, 23, 9, .06), '#fff', 4) + forma(bolha(r, 198, 262, 16, 18, 9, .06), '#fff', 4) + forma(bolha(r, 156, 272, 5, 6, 7, .1), K.nanquim, 2) + forma(bolha(r, 192, 258, 4, 5, 7, .1), K.nanquim, 2) + traco('M138,316C150,330 160,308 172,322C184,334 194,312 208,322', 3.6); return s; }, 5],
    ilha: [420, 440, r => { let s = forma('M46,232C70,300 118,322 150,372C166,398 196,430 214,430C232,412 246,376 268,352C312,322 356,296 372,232Z', '#b9b2a3', 5) + hachura(r, 100, 262, 220, 96, 1.2, 9, 1.7, .85) + hachura(r, 170, 330, 84, 80, .4, 9, 1.6, .7);
      s += forma(`M26,226C40,184 380,180 396,226C398,250 380,262 372,246${''}C362,290 336,284 330,250C318,276 298,276 292,250C282,318 252,316 244,252C232,270 216,270 208,252C198,296 170,294 162,252C150,274 130,272 124,250C112,304 82,300 74,248C62,262 28,258 26,226Z`, K.lima, 5);
      s += forma('M188,206C196,160 180,132 160,104L178,100C190,118 200,126 206,140C212,118 232,100 246,88L258,98C236,118 226,150 230,206Z', '#8a4a2a', 5) + hachura(r, 194, 130, 30, 70, 1.45, 7, 1.6, .8); [[120, 82, 62, 34], [196, 48, 74, 38], [282, 78, 66, 34]].forEach(([x, y, a, b]) => s += forma(bolha(r, x, y, a, b, 13, .17), '#2f7d4d', 4.6)); s += forma('M290,206L290,170L336,166L338,206Z', '#e08a34', 4) + forma('M280,174L312,138L350,168Z', K.vinho, 4) + forma('M306,206L306,184L320,183L320,206Z', K.nanquim, 2); return s; }, 5],
    ventilador: [560, 300, (r, q) => { const p = [0, 1, 2, 3].map(b => (b * 90 + q * 30 + 14) * Math.PI / 180).sort((a, b) => Math.sin(a) - Math.sin(b)); const pa = a => { const c = Math.cos(a), s = Math.sin(a), f = (d, l) => [280 + c * d - s * l, 150 + (s * d + c * l) * .34]; const P = [f(54, -9), f(92, -30), f(236, -34), f(246, 26), f(96, 30), f(54, 9)]; return forma('M' + P.map(v => v.map(n1)).join('L') + 'Z', '#efeadb', 4.4) + [.2, .4, .6, .8].map(k => { const u = f(100, -28 + k * 56), v = f(238, -30 + k * 54); return traco(`M${n1(u[0])},${n1(u[1])}L${n1(v[0])},${n1(v[1])}`, 1.8); }).join(''); };
      const tr = p.filter(a => Math.sin(a) < 0).map(pa).join(''), fr = p.filter(a => Math.sin(a) >= 0).map(pa).join(''); return forma('M271,-10L289,-10L287,108L273,108Z', '#cfc8b7', 4) + tr + forma('M222,130C226,96 334,96 338,130L330,170C320,188 240,188 230,170Z', '#ddd6c5', 5) + hachura(r, 236, 122, 88, 48, 1.5, 8, 1.6, .7) + fr + forma('M244,178C230,226 262,256 280,256C300,256 330,226 316,178C296,190 262,190 244,178Z', '#fff', 5) + traco('M270,196L262,214L280,222L270,242M296,200L304,214', 2.4); }, 4],
    lampada: [280, 300, r => { let s = forma(curva(Array.from({ length: 26 }, (_, i) => { const a = i / 26 * 6.283, d = (i % 2 ? 88 : 132) * entre(r, .88, 1.1); return [140 + Math.cos(a) * d, 146 + Math.sin(a) * d * 1.02]; }), true), K.roxo, 5.5); s += forma('M140,62C98,62 78,100 96,134C108,156 118,162 120,184L160,184C162,162 172,156 184,134C202,100 182,62 140,62Z', '#fff', 5) + traco('M126,182C124,150 112,136 124,122C136,136 144,136 156,122C168,136 156,150 154,182', 3) + forma('M118,186L162,186L158,226C150,238 130,238 122,226Z', '#4a4452', 4.4) + traco('M120,198L160,195M121,210L159,207M123,221L157,218', 2.6, '#cfc8d6'); return s; }, 5],
    planeta: [300, 240, r => { const an = (cor, l) => `<ellipse cx="150" cy="122" rx="134" ry="30" transform="rotate(-14 150 122)" fill="none" stroke="${cor}" stroke-width="${l}"/>`; return an(K.nanquim, 25) + an(K.sol, 16) + forma(bolha(r, 150, 120, 78, 76, 12, .03), K.coral, 5.5) + forma(bolha(r, 122, 94, 17, 13), K.vinho, 3) + forma(bolha(r, 180, 142, 21, 15), K.vinho, 3) + forma(bolha(r, 136, 152, 10, 8), K.vinho, 3) + hachura(r, 178, 78, 40, 90, 1.1, 8, 1.7, .8) + `<path d="M20,152C70,176 206,150 276,86" fill="none" stroke="${K.nanquim}" stroke-width="25"/><path d="M20,152C70,176 206,150 276,86" fill="none" stroke="${K.sol}" stroke-width="16"/>`; }, 5],
    trilho: [1700, 70, r => { let s = forma('M-20,20L1720,16L1720,40L-20,44Z', '#e6dfcd', 5); for (let x = 10; x < 1700; x += 44) s += traco(`M${x},${20 + entre(r, -2, 2)}L${x + 14},${42 + entre(r, -2, 2)}`, 2.6); for (let x = 30; x < 1700; x += 118) s += forma(bolha(r, x, 46, 12, 12, 8, .08), K.papel, 4) + traco(`M${x - 3},46L${x + 4},46`, 4); return s; }, 4],
    moldura: [480, 480, r => { let d = ''; for (let i = 0; i < 3; i++) { const j = () => entre(r, -4, 4); d += `M${8 + j()},${2 + j()}L${472 + j()},${8 + j()}M${472 + j()},${2 + j()}L${470 + j()},${476 + j()}M${476 + j()},${472 + j()}L${4 + j()},${470 + j()}M${8 + j()},${478 + j()}L${10 + j()},${4 + j()}`; } return `<path d="M10,8L472,10L470,472L8,470Z" fill="${K.papel}"/>` + traco(d, 4); }, 5]
  };

  /* assa cada desenho em três quadros, um de cada vez, para não travar a rolagem */
  const quadros = {}; let assado = false, assando = false;
  async function assar() {
    if (assando) return; assando = true; const esc = Math.min(1.35, Math.max(.6, innerHeight / 900 * Math.min(devicePixelRatio || 1, 1.5)));
    for (const [nome, [w, h, f, forca]] of Object.entries(DES)) {
      quadros[nome] = []; for (let q = 0; q < (calmo ? 1 : 3); q++) {
        const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><defs><filter id="t" x="-4%" y="-6%" width="108%" height="112%"><feTurbulence type="turbulence" baseFrequency=".019" numOctaves="2" seed="${q * 7 + 3}"/><feDisplacementMap in="SourceGraphic" scale="${forca}" xChannelSelector="R" yChannelSelector="G"/></filter></defs><g filter="url(#t)" stroke-linecap="round" stroke-linejoin="round">${f(dado(nome.length * 977 + nome.charCodeAt(0) * 31), q)}</g></svg>`;
        const im = new Image(); await new Promise(ok => { im.onload = im.onerror = ok; im.src = 'data:image/svg+xml,' + encodeURIComponent(svg); });
        const c = document.createElement('canvas'); c.width = Math.round(w * esc); c.height = Math.round(h * esc); try { c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); } catch (_) {} quadros[nome].push(c); await new Promise(ok => setTimeout(ok, 12));
      }
    }
    assado = true; mexer();
  }

  /* ---------- cena desenhada ---------- */
  let W = 1, H = 1, S = 1, dpr = 1, cel = false, m = {}, rel = 0, ponta = { x: .5, y: .5 }, gotas = [];
  function medir() {
    W = palco.clientWidth; H = palco.clientHeight; cel = W < 900; S = H / 900; dpr = Math.min(devicePixelRatio || 1, 1.5); tela.width = Math.round(W * dpr); tela.height = Math.round(H * dpr);
    const lado = cel ? Math.min(H * .235, W * .5, Math.max(96, H - 566)) : Math.min(H * .47, W * .27); m = { lado, x: cel ? W * .43 : W * .705, topo: cel ? 116 : H * .5 - lado / 2 + 8, trilho: cel ? 62 : 70 };
    palco.style.setProperty('--lado', lado + 'px'); palco.style.setProperty('--fundo-disco', m.topo + lado + 'px'); palco.style.setProperty('--trilho', m.trilho + 'px');
    // a ficha encolhe só o necessário para nunca encostar nos botões de ano
    const nv = $('#fora-nav'), base = nv.offsetHeight ? nv.offsetTop - 16 : H - 18; fichas.forEach(el => { el.style.scale = Math.max(.7, Math.min(1, (base - el.offsetTop) / (el.offsetHeight + 12))).toFixed(3); });
  }
  const poe = (nome, x, y, w, { gira = 0, q = 0, ex = 1, ey = 1, ax = .5, ay = .5 } = {}) => { const f = quadros[nome]; if (!f?.length) return; const [lw, lh] = DES[nome], h = w * lh / lw, im = f[(quadroAtual + q) % f.length]; g.save(); g.translate(x, y); if (gira) g.rotate(gira); g.scale(ex, ey); g.drawImage(im, -w * ax, -h * ay, w, h); g.restore(); };
  let quadroAtual = 0;
  function gota(d, g0 = g) { const g = g0, { x, y, r, cor, est } = d; g.save(); g.translate(x, y); g.scale(1 / Math.sqrt(est), est); g.beginPath(); g.moveTo(0, -r * 2.1); g.bezierCurveTo(r * .5, -r * .9, r, -r * .4, r, r * .1); g.arc(0, r * .1, r, 0, Math.PI); g.bezierCurveTo(-r, -r * .4, -r * .5, -r * .9, 0, -r * 2.1); g.fillStyle = cor; g.fill(); g.lineWidth = 3.4 * S; g.strokeStyle = K.nanquim; g.stroke(); g.restore(); }
  function desenhar(p, dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); if (p > .998 || !assado) return;
    rel += calmo ? 0 : dt; quadroAtual = Math.floor(rel * 7); const mar = 200 * S, borda = (1 - p) * (W + mar), ox = -p * W, X = (f, k = 1) => f * W + ox * k, vai = (v, f, a) => Math.sin(rel * v + f) * a;
    g.save(); g.beginPath(); g.rect(0, 0, borda + 6, H); g.clip(); g.fillStyle = K.papel; g.fillRect(0, 0, W, H);
    const lf = Math.max(W * 1.12, 1600 * S); poe('fundo', X(.5, .45), H / 2, lf, { ex: 1 + vai(.5, 0, .012), ey: 1 + vai(.6, 2, .015) });
    const dx = X(m.x / W), dy = m.topo + m.lado / 2;
    poe('planeta', X(cel ? .9 : .5, .55), H * (cel ? .43 : .24) + vai(.8, 1, 9 * S), 205 * S * (cel ? .6 : 1), { gira: vai(.5, 0, .09), q: 1 });
    poe('ilha', X(cel ? 1.02 : .935, .7), H * (cel ? .17 : .33) + vai(.7, 3, 13 * S), 330 * S * (cel ? .55 : 1), { gira: vai(.45, 1, .05), q: 2 });
    const tp = m.lado * (cel ? 1.9 : 2.08), pul = 1 + vai(1.7, 0, .022); poe('portal', dx + m.lado * .2, dy, tp, { gira: rel * -.24, ex: pul, ey: 2 - pul });
    poe('ventilador', X(cel ? .12 : .535, .8), m.trilho + (cel ? 66 : 116) * S, 330 * S * (cel ? .62 : 1), { ay: .3 });
    poe('lampada', X(cel ? .93 : .94, .95), H * (cel ? .555 : .66) + vai(1.1, 5, 10 * S), 170 * S * (cel ? .62 : 1), { gira: vai(.9, 2, .1), q: 1 });
    const lc = Math.max(W * 1.16, 1700 * S * .94), yc = H + 34 * S; poe('chao', X(.5, 1), yc, lc, { ay: 1 });
    if (!cel || H > 760) poe('cogumelo', X(cel ? .9 : .545, 1.08), H - (cel ? 46 : 58) * S, 200 * S * (cel ? .62 : 1), { ay: 1, ex: 1 + vai(2.2, 0, .035), ey: 1 - vai(2.2, 0, .035), q: 2 });
    const ex = X(cel ? .1 : .865, 1.16), el = 175 * S * (cel ? .62 : 1), ey = H - (cel ? 40 : 46) * S, esq = 1 + vai(1.8, 1, .03); poe('olho', ex, ey, el, { ay: 1, ey: esq, ex: 2 - esq, q: 1 });
    { const f = el / 300, cx = ex, cy = ey - (400 - 142) * f * esq, a = Math.atan2(ponta.y * H - cy, ponta.x * W - cx), r = 34 * f; g.fillStyle = K.roxo; g.strokeStyle = K.nanquim; g.lineWidth = 4 * f; g.beginPath(); g.arc(cx + Math.cos(a) * r * .8, cy + Math.sin(a) * r * .45 + 6 * f, 40 * f, 0, 7); g.fill(); g.stroke(); g.fillStyle = K.nanquim; g.beginPath(); g.arc(cx + Math.cos(a) * r, cy + Math.sin(a) * r * .6 + 6 * f, 19 * f, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.arc(cx + Math.cos(a) * r - 9 * f, cy + Math.sin(a) * r * .6 - 3 * f, 7 * f, 0, 7); g.fill(); }
    // gotas soltas que caem da cortina
    if (!calmo) { if (gotas.length < (cel ? 5 : 9) && Math.random() < dt * 3.2) gotas.push({ fx: Math.random() * 1.05, y: m.trilho + 70 * S, v: 0, r: (6 + Math.random() * 9) * S, cor: GOSMA[Math.floor(Math.random() * 11)], est: 1 }); gotas = gotas.filter(d => { d.v += 620 * S * dt; d.y += d.v * dt; d.est = 1 + Math.min(.55, d.v / (900 * S)); d.x = X(d.fx, 1.05); gota(d); return d.y < H - 60 * S; }); }
    // fio e moldura do disco, por trás da capa
    { const q = penduras[0], ang = (q._ang || 0), ax = penduras[0]._x ?? dx, ay = m.trilho + 22 * S, L = m.topo + m.lado / 2 - ay; g.save(); g.translate(ax, ay); g.rotate(ang); g.strokeStyle = K.nanquim; g.lineWidth = 5 * S; g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(vai(6, 0, 2) * S, (L - m.lado / 2) / 2, 0, L - m.lado / 2); g.stroke(); poe('moldura', 0, L, m.lado * 1.065); g.restore(); }
    poe('trilho', X(.5), m.trilho + 6 * S, Math.max(W * 1.16, 1700 * S)); poe('cortina', X(.5, 1.04), -6, Math.max(W * 1.2, 1700 * S), { ay: 0, q: 1 });
    g.restore();
  }

  /* ---------- passagem ---------- */
  const veu = $('#fora-gosma'), v = veu.getContext('2d'), DUR = 1.5, TROCA = .5, P_IN = 1.7, P_OUT = 1.9;
  let faixas = [], soltas = [];
  /* duas camadas de faixas cobrem a tela; uma terceira, de línguas curtas, para no meio do caminho.
     Cada faixa tem seu atraso, suas pontas e suas dobras */
  function tecer() {
    veu.width = Math.round(W * dpr); veu.height = Math.round(H * dpr); const r = dado(4127), L = S * (cel ? .66 : 1.06); faixas = [];
    for (const cam of [0, 1, 2]) { let x = -80 * L - cam * 64 * L, c = cam * 4 + 1, lista = []; while (x < W + 70 * L) { if (cam === 2) x += entre(r, 60, 230) * L; const w = entre(r, 104, 196) * L * (cam === 2 ? .8 : 1), n = 2 + Math.floor(r() * 2);
      lista.push({ cam, ate: entre(r, .16, .74), x, w: w * 1.2, cor: GOSMA[c % 11], at: r(), at2: r(), a: entre(r, 6, 13) * L, f1: entre(r, .006, .012) / L, f2: entre(r, .006, .012) / L, q1: r() * 6, q2: r() * 6,
        pontas: Array.from({ length: n }, () => [entre(r, .7, 1.4), entre(r, 40, 210) * L * (r() < .3 ? .4 : 1), entre(r, 60, 260) * L]), dobras: Array.from({ length: 9 }, () => [entre(r, .18, .72), r(), entre(r, 60, 190) * L, r() < .4, (r() < .5 ? -1 : 1) * entre(r, 7, 17) * L]) }); x += w; c += 1 + Math.floor(r() * 3); }
      lista.sort(() => r() - .5); faixas.push(...lista); }
    soltas = Array.from({ length: cel ? 12 : 22 }, () => ({ fx: r(), d: r(), r: entre(r, 7, 19) * L, cor: GOSMA[Math.floor(r() * 11)], fim: r() < .5 }));
  }
  const avanco = (u, a, d, e) => Math.pow(trava((u - a) / d), e);
  function gosma(u) {
    v.setTransform(dpr, 0, 0, dpr, 0, 0); v.clearRect(0, 0, W, H); if (u <= 0 || u >= 1) return;
    const q = Math.floor(rel * 9), M = u * u * H * 2.1 + rel * 24 * S, T = 280 * S; v.lineJoin = v.lineCap = 'round'; v.strokeStyle = K.nanquim;
    const jit = k => Math.sin(k * 12.9898 + q * 78.233) * 1.5 * S;
    faixas.forEach((b, n) => {
      const curta = b.cam === 2, saida = curta ? .5 + b.at2 * .08 : .535 + b.at2 * .15 + (1 - b.cam) * .06;
      const yb = curta ? -T + (H * b.ate + T) * avanco(u, .1 + b.at * .12, .3, 1.2) + (u - .3) * H * .22 * (u > .3) + (H + T * 2) * avanco(u, saida, .27, P_OUT) : -T + (H + T * 2) * avanco(u, b.cam * .05 + b.at * .14, .27, P_IN);
      const yt = -T + (H + T * 2.2) * avanco(u, saida, .25, P_OUT); if (yb < -T + 2 || yt > H + T) return;
      const topo = Math.max(yt, -90 * S), base = Math.min(yb, H + 90 * S); if (base <= topo) return;
      const E = y => b.x + Math.sin((y - M) * b.f1 + b.q1) * b.a + jit(n + y * .01), D = y => b.x + b.w + Math.sin((y - M) * b.f2 + b.q2) * b.a + jit(n * 3 + y * .01), passo = 84 * S, ys = []; for (let y = topo; y < base; y += passo) ys.push(y); ys.push(base);
      const peso = b.pontas.reduce((s, p) => s + p[0], 0); v.beginPath(); v.moveTo(E(topo), topo);
      const lado = (f, l) => { for (let i = 1; i < l.length; i++) { const y = l[i], ym = (l[i - 1] + y) / 2; v.quadraticCurveTo(f(l[i - 1]), l[i - 1], (f(l[i - 1]) + f(y)) / 2, ym); if (i === l.length - 1) v.lineTo(f(y), y); } };
      lado(E, ys);
      { let x = E(base); const total = D(base) - x, est = .55 + .75 * Math.sin(trava(u / TROCA) * 3.14); b.pontas.forEach(([p, c]) => { const w = total * p / peso, g0 = w * .16, l = c * est, y = base + l, k = (w - g0) * .7; v.bezierCurveTo(x + 2, base + l * .3, x - 2, base + l * .6, x, y); v.bezierCurveTo(x - 2, y + k, x + w - g0 + 2, y + k, x + w - g0, y); v.bezierCurveTo(x + w - g0, base + l * .5, x + w - g0, base + 8 * S, x + w, base); x += w; }); }
      lado(D, ys.slice().reverse());
      /* cauda: fios que esticam para cima enquanto a faixa cai */
      { let x = D(topo); const total = x - E(topo), est = suave(TROCA, .8, u); b.pontas.forEach(([p, , c]) => { const w = total * p / peso, l = c * (.2 + est * .8), m0 = x - w * .5, gr = w * .085, bo = w * .15, ty = topo - l; // vale redondo, fio fino, gota na ponta
        v.bezierCurveTo(x - w * .3, topo + 10 * S, m0 + gr * 1.5, topo - l * .12, m0 + gr, topo - l * .55); v.bezierCurveTo(m0 + gr * .8, ty + bo * 1.6, m0 + bo, ty + bo * .9, m0 + bo, ty); v.bezierCurveTo(m0 + bo, ty - bo * 1.25, m0 - bo, ty - bo * 1.25, m0 - bo, ty); v.bezierCurveTo(m0 - bo, ty + bo * .9, m0 - gr * .8, ty + bo * 1.6, m0 - gr, topo - l * .55); v.bezierCurveTo(m0 - gr * 1.5, topo - l * .12, x - w * .7, topo + 10 * S, x - w, topo); x -= w; }); }
      v.closePath(); v.fillStyle = b.cor; v.fill(); v.lineWidth = 5.4 * S * (cel ? 1.15 : 1); v.stroke();
      /* dobras: riscos em S e em U que descem junto */
      const per = H + 340 * S; v.lineWidth = 3.3 * S * (cel ? 1.2 : 1); v.beginPath(); b.dobras.forEach(([fx, fy, l, u2, dx]) => { const y = ((fy * per + M) % per) - 170 * S; if (y < topo + 26 * S || y + l > base - 8 * S) return; const x = b.x + b.w * fx + Math.sin((y - M) * b.f1 + b.q1) * b.a; v.moveTo(x, y); if (u2) { const w = b.w * .16; v.bezierCurveTo(x - 3, y + l * .4, x + 3, y + l * .7, x, y + l); v.bezierCurveTo(x, y + l + w, x + w * 1.6, y + l + w, x + w * 1.6, y + l); v.lineTo(x + w * 1.5, y + l * .55); } else v.bezierCurveTo(x + dx, y + l * .3, x - dx, y + l * .65, x + dx * .7, y + l); }); v.stroke();
    });
    soltas.forEach(d => { const k = trava((u - (d.fim ? .6 + d.d * .22 : d.d * .22)) / .2); if (k <= 0 || k >= 1) return; gota({ x: d.fx * W, y: -40 * S + (H + 120 * S) * Math.pow(k, 1.8), r: d.r, cor: d.cor, est: 1 + k * .7 }, v); });
  }

  /* ---------- rolagem ---------- */
  const curso = () => sec.offsetHeight - innerHeight, onde = () => trava((scrollY - sec.offsetTop) / curso());
  let mundo = -1, tr = null, rodando = false, antes = 0, preso = false; const ouvintes = [];
  const deseja = () => { const q = onde(); return q > .53 ? 1 : q < .47 ? 0 : Math.max(0, tr ? tr.para : mundo); };
  function mudar(n) { if (n === mundo) return; mundo = n; const s = discos[n].e.slug; palco.dataset.mundo = s; palco.dataset.topo = n ? 'vessel' : 'desenho'; nav.forEach((b, i) => b.setAttribute('aria-current', i === n)); fichas.forEach((el, i) => el.inert = i !== n); ouvintes.forEach(f => f()); }
  function por(dt) {
    const u = tr ? tr.u : 1, sai = tr && u < TROCA ? suave(.04, TROCA, u) : 0, k = tr && u >= TROCA ? trava((u - TROCA - .06) / (1 - TROCA - .06)) : 1, ent = 1 - Math.pow(1 - k, 3), puxa = sai * sai * H * .09;
    penduras.forEach((el, i) => { const vis = i === mundo; el.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) { el._x = null; return; }
      const x = m.x + (1 - ent) * W * .62 * (i ? 1 : -1), vx = el._x == null ? 0 : (x - el._x) / Math.max(dt, .004) / W; el._x = x;
      el._v = (el._v || 0) + (-46 * (el._ang || 0) - 4.2 * (el._v || 0) - (calmo ? 0 : vx * 8)) * dt; el._ang = calmo ? 0 : trava((el._ang || 0) + el._v * dt, -.42, .42);
      const g0 = i ? 0 : 22 * S; el.style.transform = `translate(${x.toFixed(1)}px,${(m.trilho + g0 + puxa).toFixed(1)}px) rotate(${el._ang.toFixed(4)}rad)`; el.style.setProperty('--queda', m.topo - m.trilho - g0 + 'px'); el.style.setProperty('--sai', suave(.55, 1, ent).toFixed(3)); el.querySelector('.vinil img').style.transform = `rotate(${(rel * 34).toFixed(1)}deg)`; });
    fichas.forEach((el, i) => { el.style.visibility = i === mundo ? 'visible' : 'hidden'; el.style.transform = `translateY(${(puxa + (1 - ent) * 46).toFixed(1)}px)`; });
    tela.style.visibility = mundo ? 'hidden' : 'visible'; tela.style.transform = puxa ? `translateY(${puxa.toFixed(1)}px)` : ''; $('#fora-estudio').style.setProperty('--dx', (mundo ? (1 - ent) * W * .3 : 0).toFixed(1) + 'px');
    if (!mundo) desenhar(0, dt); if (tr || veu._sujo) { gosma(tr ? u : 0); veu._sujo = !!tr; }
  }
  function andar(dt) {
    if (mundo) rel += calmo ? 0 : dt; const d = deseja();
    if (!tr && d !== mundo) { if (calmo) mudar(d); else tr = { u: 0, para: d, foi: false }; }
    if (tr) { tr.u += dt / DUR * (d !== tr.para ? 1.4 : 1); if (tr.u >= TROCA && !tr.foi) { tr.foi = true; mudar(tr.para); } if (tr.u >= 1) tr = null; }
    por(dt);
  }
  const perto = () => scrollY > sec.offsetTop - innerHeight * 1.05 && scrollY < sec.offsetTop + sec.offsetHeight;
  function quadro(t) { if (!perto() || document.hidden) { rodando = false; return; } const dt = trava((t - antes) / 1000, .001, .05); antes = t; if (!preso) andar(dt); if (calmo && deseja() === mundo) { rodando = false; return; } requestAnimationFrame(quadro); }
  function mexer() {
    if (scrollY > sec.offsetTop - innerHeight * 6) assar(); if (rodando || !perto() || document.hidden) return;
    if (!tr) { mudar(onde() > .5 ? 1 : 0); por(.016); } rodando = true; antes = performance.now(); requestAnimationFrame(quadro); // quem chega de fora já encontra o mundo certo
  }
  const ir = i => scrollTo({ top: sec.offsetTop + (i ? .8 : .12) * curso(), behavior: calmo ? 'auto' : 'smooth' });
  addEventListener('scroll', mexer, { passive: true }); addEventListener('resize', () => { medir(); tecer(); por(.016); mexer(); }); document.addEventListener('visibilitychange', mexer);
  palco.addEventListener('pointermove', e => { const r = palco.getBoundingClientRect(); ponta = { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height }; }, { passive: true });
  $('#fora-nav').onclick = e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.m); };
  medir(); tecer(); mudar(onde() > .5 ? 1 : 0); por(.016); document.fonts?.ready.then(() => { medir(); por(.016); });
  return { ir, aoMudar: f => ouvintes.push(f), get mundo() { return discos[Math.max(0, mundo)].e.slug; }, get passando() { return tr ? +tr.u.toFixed(2) : null; },
    /* para testes: congela a passagem num instante u (0 a 1); sem argumento, solta */
    async congelar(u, para = 1) { await assar(); while (!assado) await new Promise(r => setTimeout(r, 50)); if (u === undefined) { preso = false; return 'solto'; } preso = true; tr = u >= 1 ? null : { u, para, foi: u >= TROCA }; mudar(u >= TROCA ? para : 1 - para); for (let i = 0; i < 20; i++) por(1 / 60); return mundo; },
    /* para testes: roda a passagem com relógio próprio */
    async rodar(seg) { await assar(); while (!assado) await new Promise(r => setTimeout(r, 50)); preso = true; const l = []; for (let i = 0; i < seg * 60; i++) { andar(1 / 60); if (i % 30 === 0) l.push((tr ? tr.u.toFixed(2) : '-') + ':' + mundo); } preso = false; return l.join(' '); } };
})();
