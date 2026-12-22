'use strict';
// Papel de parede: nuvens em dither desenhadas em baixa resolução. A paleta muda com o projeto aberto.
const papel = (() => {
  const PALETAS = { // do fundo do céu até o branco da nuvem
    azul: ['#0a279a', '#1642c5', '#2c60e4', '#6e9bf5', '#bfd6fd', '#ffffff'],
    vermelho: ['#5c0a12', '#93141d', '#bc252f', '#df5a5c', '#f7bab2', '#fff5ec'],
    terminal: ['#000000', '#020a04', '#05200b', '#0b3a14', '#1f6a1c', '#b8ff3d'],
    naapi: ['#0b2fb0', '#1550e6', '#3f82ff', '#ff3f9f', '#ff93c8', '#ffe1f0'],
    dolly: ['#03350e', '#07591b', '#0d8a2c', '#46b84c', '#b9e27c', '#f0fabf'],
    grafite: ['#0b0b0c', '#1d1d20', '#46464b', '#97979d', '#d6d6da', '#ffffff'],
    areia: ['#1b0f0b', '#4a2417', '#8c4a30', '#cd8c66', '#efd0ae', '#fff6e6'],
  };
  const cru = (hex) => { const n = parseInt(hex.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); };
  const cores = Object.fromEntries(Object.entries(PALETAS).map(([k, v]) => [k, Uint32Array.from(v, cru)]));
  const BAYER = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21].map((v) => (v + 0.5) / 64);
  const TAM = 256; const PIXEL = 4;
  const tela = $('#papel'); const c = tela.getContext('2d');
  let L = 0, A = 0, quadro, buf, sorte, de = cores.azul, para = cores.azul, inicio = 0, fundo = [];

  // Ruído que se repete nas bordas, para a nuvem poder andar para sempre.
  function ruido(semente) {
    const alea = (x, y, f) => { const s = Math.sin((x % f) * 127.1 + (y % f) * 311.7 + semente * 17.3 + f) * 43758.5453; return s - Math.floor(s); };
    const suave = (t) => t * t * (3 - 2 * t);
    const mapa = new Float32Array(TAM * TAM);
    for (let y = 0; y < TAM; y++) for (let x = 0; x < TAM; x++) {
      let v = 0, peso = 0.5;
      for (let f = 4; f <= 64; f *= 2) {
        const px = x / TAM * f, py = y / TAM * f, ix = px | 0, iy = py | 0, fx = suave(px - ix), fy = suave(py - iy);
        const topo = alea(ix, iy, f) * (1 - fx) + alea((ix + 1) % f, iy, f) * fx;
        const base = alea(ix, (iy + 1) % f, f) * (1 - fx) + alea((ix + 1) % f, (iy + 1) % f, f) * fx;
        v += (topo * (1 - fy) + base * fy) * peso; peso *= 0.52;
      }
      mapa[y * TAM + x] = v;
    }
    return mapa;
  }
  const n1 = ruido(3), n2 = ruido(11);

  function medir() {
    L = Math.ceil(innerWidth / PIXEL); A = Math.ceil(innerHeight / PIXEL);
    tela.width = L; tela.height = A;
    quadro = c.createImageData(L, A); buf = new Uint32Array(quadro.data.buffer);
    sorte = Float32Array.from({ length: L * A }, Math.random);
    fundo = Float32Array.from({ length: A }, (_, y) => 0.1 + 0.32 * (y / A));
  }

  function pintar(agora) {
    const troca = inicio ? limite((agora - inicio) / 700, 0, 1) : 1;
    if (troca === 1) { de = para; inicio = 0; }
    const t = reduzido.matches ? 40 : agora / 1000;
    const a = (t * 1.6) | 0, b = (t * 3.1) | 0;
    for (let y = 0, i = 0; y < A; y++) {
      const l1 = ((y * 1.5) & 255) * TAM, l2 = ((y * 2 + 90) & 255) * TAM, lb = (y & 7) * 8, ceu = fundo[y];
      for (let x = 0; x < L; x++, i++) {
        const d = n1[l1 + ((x + a) & 255)] * 0.68 + n2[l2 + ((x + b) & 255)] * 0.32;
        const nuvem = limite((d - 0.5) * 5.2, 0, 1);
        const v = (ceu + nuvem * (0.92 - ceu)) * 5 + BAYER[lb + (x & 7)] - 0.5;
        buf[i] = (troca < 1 && sorte[i] > troca ? de : para)[v < 0 ? 0 : v > 5 ? 5 : Math.round(v)];
      }
    }
    c.putImageData(quadro, 0, 0);
  }

  let ultimo = 0;
  function ciclo(agora) {
    if (!document.hidden && agora - ultimo > (inicio ? 32 : 90)) { ultimo = agora; pintar(agora); }
    if (!reduzido.matches || inicio) requestAnimationFrame(ciclo);
  }
  medir(); requestAnimationFrame(ciclo);
  addEventListener('resize', () => {
    if (Math.ceil(innerWidth / PIXEL) === L && Math.abs(innerHeight / PIXEL - A) < 30) return; // barra do navegador no celular
    medir(); pintar(performance.now());
  });

  return {
    nomes: Object.keys(PALETAS),
    tema(nome) {
      const nova = cores[nome] || cores.azul;
      if (nova === para) return;
      de = para; para = nova; inicio = performance.now();
      if (reduzido.matches) requestAnimationFrame((t) => { inicio = 0; de = para; pintar(t); });
    },
  };
})();

// Rastro: a janela arrastada carimba o papel de parede, como no Windows travado.
const rastro = (() => {
  const tela = $('#rastro'); const c = tela.getContext('2d');
  let sujo = false; let limpando = 0;
  const medir = () => { tela.width = innerWidth; tela.height = innerHeight; marcar(false); };
  const marcar = (v) => { sujo = v; $('#limpar').hidden = !v; };
  addEventListener('resize', () => { if (tela.width !== innerWidth || !celular.matches) medir(); });

  // Desenha uma janela falsa: moldura, barra de título e a arte.
  function janela(ctx, { x, y, w, h, barra = 32, cor, borda, papel: folha, titulo, arte }) {
    x = Math.round(x); y = Math.round(y);
    ctx.fillStyle = borda; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = folha; ctx.fillRect(x + 2, y + 2, w - 4, h - 4);
    ctx.fillStyle = cor; ctx.fillRect(x + 2, y + 2, w - 4, barra - 2);
    if (titulo && w > 90) {
      ctx.fillStyle = '#fff'; ctx.font = '13px Mono, monospace'; ctx.textBaseline = 'middle';
      ctx.fillText(titulo.slice(0, Math.floor((w - 40) / 8)), x + 12, y + barra / 2 + 1);
    }
    if (arte && (arte.naturalWidth || arte.videoWidth)) {
      const aw = arte.naturalWidth || arte.videoWidth, ah = arte.naturalHeight || arte.videoHeight;
      const dw = w - 4, dh = h - barra - 2, e = Math.max(dw / aw, dh / ah), sw = dw / e, sh = dh / e;
      ctx.drawImage(arte, (aw - sw) / 2, (ah - sh) / 2, sw, sh, x + 2, y + barra, dw, dh);
    }
  }
  function limpar() {
    if (!sujo) return; marcar(false);
    const id = ++limpando;
    if (reduzido.matches) { c.clearRect(0, 0, tela.width, tela.height); return; }
    const lado = 24, blocos = [];
    for (let y = 0; y < tela.height; y += lado) for (let x = 0; x < tela.width; x += lado) blocos.push([x, y, Math.random() * 600 + y * 0.25]);
    blocos.sort((a, b) => b[2] - a[2]); const t0 = performance.now();
    (function quadro(t) {
      if (id !== limpando) { c.clearRect(0, 0, tela.width, tela.height); return; }
      while (blocos.length && blocos.at(-1)[2] < t - t0) { const [x, y] = blocos.pop(); c.clearRect(x, y, lado, lado); }
      if (blocos.length) requestAnimationFrame(quadro);
    })(t0);
  }
  medir();
  $('#limpar').addEventListener('click', limpar);
  return { carimbar(dados) { janela(c, dados); if (!sujo) marcar(true); }, janela, limpar };
})();
