'use strict';
// Artes em arame da VibeCode (delorean, esportivo, disco, quadro): arraste para girar.
function carro(tela, modelo = 'delorean') {
  const c = tela.getContext('2d'), D = modelo === 'delorean';
  // Perfil lateral (x = comprimento, y = altura) e meia largura da base e do teto.
  const casco = D
    ? [[-2.12, .34], [-2.12, .84], [-1.9, .93], [-.62, .9], [.86, .82], [2.05, .62], [2.14, .5], [2.1, .32]]
    : [[-2.05, .3], [-2.15, .72], [-1.75, .86], [-.7, .78], [.75, .72], [1.9, .5], [2.2, .32], [2.1, .22]];
  const teto = D ? [[-1.82, .94], [-.6, 1.21], [.12, 1.2], [.92, .84]] : [[-1.6, .86], [-.75, 1.1], [-.05, 1.12], [.85, .74]];
  const lb = D ? .92 : .98, lt = D ? .6 : .58;
  const faces = [];
  const add = (p, brilho = 1, tipo) => faces.push({ p, brilho, tipo });
  for (let i = 0; i < casco.length; i++) { const [a, b] = [casco[i], casco[(i + 1) % casco.length]]; add([[...a, -lb], [...b, -lb], [...b, lb], [...a, lb]], .55); }
  for (const s of [-1, 1]) add(casco.map(([x, y]) => [x, y, s * lb]), 1);
  const largura = (i) => (i === 0 || i === 3 ? lb * .84 : lt);
  for (let i = 0; i < 3; i++) { const a = teto[i], b = teto[i + 1]; add([[...a, -largura(i)], [...b, -largura(i + 1)], [...b, largura(i + 1)], [...a, largura(i)]], .8); }
  for (const s of [-1, 1]) add(teto.map(([x, y], i) => [x, y, s * largura(i)]), .8);
  if (D) for (let i = 1; i < 5; i++) { const t = i / 5, x = -1.82 + 1.22 * t, y = .95 + .27 * t, z = lb * .84 + (lt - lb * .84) * t; add([[x, y, -z], [x + .1, y + .02, -z], [x + .1, y + .02, z], [x, y, z]], .9); }
  else { add([[-2.1, 1.12, -.95], [-1.75, 1.08, -.95], [-1.75, 1.08, .95], [-2.1, 1.12, .95]], 1); for (const s of [-1, 1]) add([[-1.95, .78, s * .6], [-1.8, .82, s * .6], [-1.85, 1.09, s * .6], [-2, 1.11, s * .6]], .7); }
  for (const s of [-1, 1]) for (const x of [-1.34, 1.32]) for (const r of [.33, .19, .06]) add(Array.from({ length: 16 }, (_, k) => [x + Math.cos(k / 8 * Math.PI) * r, .33 + Math.sin(k / 8 * Math.PI) * r, s * (lb + .03)]), 1);
  for (const s of [-1, 1]) { // friso lateral
    add([[-2.12, .58, s * (lb + .01)], [2.1, D ? .52 : .42, s * (lb + .01)], [2.1, D ? .5 : .4, s * (lb + .01)], [-2.12, .56, s * (lb + .01)]], .9);
    for (const k of [.3, .62]) { const f = D ? 2.13 : 2.17, a = D ? [.42, .54] : [.3, .4]; add([[f, a[0], s * k], [f, a[0], s * (k + .24)], [f, a[1], s * (k + .24)], [f, a[1], s * k]], 1); }
    add([[-2.14, .56, s * .35], [-2.14, .56, s * .86], [-2.14, .76, s * .86], [-2.14, .76, s * .35]], 1);
  }
  if (modelo === 'disco') { // capa com o vinil saindo
    faces.length = 0;
    const anel = (r, vazio) => { add(Array.from({ length: 40 }, (_, k) => [.75 + Math.cos(k / 20 * Math.PI) * r, .75 + Math.sin(k / 20 * Math.PI) * r, 0]), vazio ? .5 : 1); faces.at(-1).vazio = vazio; };
    anel(1.02); for (const r of [.9, .78, .66, .54]) anel(r, true); anel(.34, true); anel(.05, true);
    for (const z of [-.06, .06]) { add([[-1.75, -.35, z], [.45, -.35, z], [.45, 1.85, z], [-1.75, 1.85, z]], 1); add([[-1.45, -.05, z * 1.1], [.15, -.05, z * 1.1], [.15, 1.55, z * 1.1], [-1.45, 1.55, z * 1.1]], .5); }
  } else if (modelo === 'quadro') { // tela no cavalete
    faces.length = 0;
    const ret = (l, y0, y1, z, b) => add([[-l, y0, z], [l, y0, z], [l, y1, z], [-l, y1, z]], b);
    ret(1.4, .1, 1.85, .06, 1); ret(1.4, .1, 1.85, -.06, 1); ret(1.22, .28, 1.67, -.08, .6);
    add([[-1.22, .28, -.09], [-.5, 1.15, -.09], [0, .62, -.09], [.45, 1.35, -.09], [1.22, .28, -.09]], 1);
    for (const s of [-1, 1]) add([[s * .95, -.5, -.1], [s * 1.05, -.5, -.1], [s * .28, 2.1, .1], [s * .2, 2.1, .1]], .8);
    add([[-.05, -.5, 1], [.05, -.5, 1], [.04, 2.05, .12], [-.04, 2.05, .12]], .7); add([[-1.5, .02, -.18], [1.5, .02, -.18], [1.5, .1, -.18], [-1.5, .1, -.18]], 1);
  }
  const porta = (s, ang) => { // asa de gaivota: gira presa ao teto
    const eixo = [1.2, lt * .8], giro = ([x, y, z]) => { const dy = y - eixo[0], dz = z - eixo[1], k = Math.cos(ang), q = Math.sin(ang); return [x, eixo[0] + dy * k + dz * q, s * (eixo[1] - dy * q + dz * k)]; };
    const vidro = [[.1, 1.2, lt], [-.55, 1.21, lt], [-.55, .9, lb], [.72, .85, lb]], lata = [[.72, .85, lb], [-.55, .9, lb], [-.5, .4, lb], [.74, .4, lb]];
    return [{ p: vidro.map(giro), brilho: 1 }, { p: lata.map(giro), brilho: 1 }];
  };
  let ang = -.62, inc = .3, vel = .006, abre = 0, alvo = 0, arr = null, vivo = true, visivel = true;
  function quadro() {
    if (!vivo) return;
    if (!tela.isConnected && tela.dataset.montado) { vivo = false; return; }
    tela.dataset.montado = 1;
    if (visivel && !document.hidden) desenhar();
    if (!reduzido.matches) requestAnimationFrame(quadro);
  }
  function desenhar() {
    const w = tela.width = Math.max(2, Math.round(tela.clientWidth / 1.5)), h = tela.height = Math.max(2, Math.round(tela.clientHeight / 1.5));
    if (!arr) ang += vel; abre += (alvo - abre) * .09;
    const k = Math.min(w / 5.5, h / 3.1), ca = Math.cos(ang), sa = Math.sin(ang), ci = Math.cos(inc), si = Math.sin(inc);
    const pr = ([x, y, z]) => { y -= .62; const X = x * ca - z * sa, Z = x * sa + z * ca, Y = y * ci + Z * si, P = Z * ci - y * si, e = 7 / (7 + P); return [w / 2 + X * k * e, h * .56 - Y * k * e, P]; };
    c.clearRect(0, 0, w, h); c.lineJoin = 'round';
    c.strokeStyle = '#1d5a1a'; c.lineWidth = 1; c.beginPath();
    for (let i = -5; i <= 5; i++) { let a = pr([i, -.02, -4]), b = pr([i, -.02, 4]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); a = pr([-5, -.02, i * .8]); b = pr([5, -.02, i * .8]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
    c.stroke();
    const todas = D ? [...faces, ...porta(1, abre * 1.75), ...porta(-1, abre * 1.75)] : faces;
    const pj = todas.map((f) => { const q = f.p.map(pr); return { q, z: q.reduce((s, p) => s + p[2], 0) / q.length, b: f.brilho, vazio: f.vazio }; }).sort((a, b) => b.z - a.z);
    for (const f of pj) {
      c.beginPath(); f.q.forEach((p, i) => (i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]))); c.closePath();
      c.fillStyle = 'rgba(3,14,6,.82)'; if (!f.vazio) c.fill(); c.strokeStyle = `rgba(184,255,61,${.35 + .65 * f.b})`; c.lineWidth = 1.2; c.stroke();
    }
  }
  tela.addEventListener('pointerdown', (e) => { arr = { x: e.clientX, y: e.clientY, a: ang, i: inc }; tela.setPointerCapture(e.pointerId); e.stopPropagation(); });
  tela.addEventListener('pointermove', (e) => { if (!arr) return; ang = arr.a - (e.clientX - arr.x) * .01; inc = limite(arr.i + (e.clientY - arr.y) * .006, .02, 1); if (reduzido.matches) desenhar(); });
  const solta = () => { arr = null; }; tela.addEventListener('pointerup', solta); tela.addEventListener('pointercancel', solta);
  tela.addEventListener('pointerenter', () => { alvo = 1; }); tela.addEventListener('pointerleave', () => { alvo = 0; });
  if (!matchMedia('(hover: hover)').matches) alvo = 1;
  new IntersectionObserver(([e]) => { visivel = e.isIntersecting; }).observe(tela);
  requestAnimationFrame(quadro);
}
