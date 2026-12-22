/* Prepara a imagem de cada capa (a mesma na frente e atrás) e o rótulo do vinil.
   Se uma foto não carregar, a capa vira um cartaz simples com o nome do disco. */
const Capas = (() => {
  const T = innerWidth < 700 ? 768 : 1024;
  const FONTE = '"Martian Mono", "Courier New", monospace';
  const frente = [], foto = [], oficial = [], rotulo = [], ouvintes = [];
  const novo = (w = T, h = T) => Object.assign(document.createElement('canvas'), { width: w, height: h });
  const acaso = s => () => (s = (s * 16807) % 2147483647) / 2147483647;

  /* pontos de retícula cujo raio vem de uma função 0..1 */
  function reticula(g, cor, passo, f) {
    g.fillStyle = cor; g.beginPath();
    const c = Math.SQRT1_2;
    for (let a = -T; a < T * 1.5; a += passo) for (let b = -T; b < T * 1.5; b += passo) {
      const x = (a - b) * c + T / 2, y = (a + b) * c;
      if (x < -passo || y < -passo || x > T + passo || y > T + passo) continue;
      const r = Math.max(0, Math.min(1, f(x / T, y / T))) * passo * .74;
      if (r > .6) { g.moveTo(x + r, y); g.arc(x, y, r, 0, 7); }
    }
    g.fill();
  }

  function desgaste(g, forca = 1) {
    const r = acaso(77);
    g.save();
    g.strokeStyle = `rgba(255,255,255,${.16 * forca})`; g.lineWidth = T * .004;
    g.beginPath(); g.arc(T / 2, T / 2, T * .465, .3, 2.2); g.stroke();
    g.beginPath(); g.arc(T / 2, T / 2, T * .468, 3.6, 5.1); g.stroke();
    for (let i = 0; i < 420 * forca; i++) { g.fillStyle = r() > .5 ? 'rgba(255,255,255,.35)' : 'rgba(0,0,0,.28)'; const e = r() < .5; g.fillRect(e ? r() * T : (r() > .5 ? r() * 14 : T - r() * 14), e ? (r() > .5 ? r() * 14 : T - r() * 14) : r() * T, 1 + r() * 3, 1 + r() * 3); }
    for (let i = 0; i < 260 * forca; i++) { g.fillStyle = `rgba(${r() > .5 ? '255,255,255' : '0,0,0'},${r() * .22})`; g.fillRect(r() * T, r() * T, 1 + r() * 2, 1 + r() * 2); }
    g.restore();
  }

  function desenhar(i) {
    const e = ERAS[i], t = e.tinta, c = frente[i] || (frente[i] = novo()), g = c.getContext('2d');
    g.setTransform(1, 0, 0, 1, 0, 0);
    if (foto[i]) {
      const im = foto[i], w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(w, h);
      g.drawImage(im, (w - k) / 2, (h - k) / 2, k, k, 0, 0, T, T); desgaste(g, .35); return;
    }
    g.fillStyle = t.papel; g.fillRect(0, 0, T, T); reticula(g, t.ink2, T / 62, (x, y) => .9 - y * .8);
    const p = e.nome.toUpperCase(); let q = 300; g.font = `800 condensed ${q}px ${FONTE}`; q = Math.min(T * .2, q * T * .84 / g.measureText(p).width);
    g.fillStyle = t.ink; g.fillRect(0, T * .76, T, T * .24); g.fillStyle = t.papel;
    g.font = `800 condensed ${q}px ${FONTE}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(p, T / 2, T * .885); desgaste(g);
  }

  /* relevo do papelão: fibras, vincos e a marca circular do disco */
  function relevo() {
    const S = 512, c = novo(S, S), g = c.getContext('2d'), d = g.createImageData(S, S), r = acaso(9);
    for (let i = 0; i < d.data.length; i += 4) { const v = 128 + (r() - .5) * 46; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 255; }
    g.putImageData(d, 0, 0);
    g.globalAlpha = .5; g.drawImage(c, 0, 0, S, S, -1, 1, S + 2, S - 2); g.globalAlpha = 1;
    g.lineWidth = 5; g.strokeStyle = 'rgba(210,210,210,.5)'; g.beginPath(); g.arc(S / 2, S / 2, S * .465, 0, 7); g.stroke();
    g.lineWidth = 2; g.strokeStyle = 'rgba(40,40,40,.55)'; g.beginPath(); g.arc(S / 2, S / 2, S * .473, 0, 7); g.stroke();
    g.strokeStyle = 'rgba(30,30,30,.6)'; g.lineWidth = 1.6;
    [[0, 60, 74, 0], [S, S - 92, S - 70, S], [S - 40, 0, S, 52]].forEach(l => { g.beginPath(); g.moveTo(l[0], l[1]); g.quadraticCurveTo((l[0] + l[2]) / 2 + 8, (l[1] + l[3]) / 2, l[2], l[3]); g.stroke(); });
    return c;
  }

  const carregar = src => new Promise((ok, no) => { const im = new Image(); im.onload = () => ok(im); im.onerror = no; im.src = src; });
  const tentar = async src => { try { return src ? await carregar(src) : null; } catch (_) { return null; } };

  return {
    frente, rotulo, relevo, carregar,
    aoMudar: f => ouvintes.push(f),
    temFoto: i => !!foto[i],
    trocada: i => !!foto[i] && foto[i] !== oficial[i],
    async preparar() {
      try { await Promise.race([Promise.all([document.fonts.load(`800 condensed 80px ${FONTE}`), document.fonts.load(`600 condensed 20px ${FONTE}`)]), new Promise(r => setTimeout(r, 3500))]); } catch (_) {}
      await Promise.all(ERAS.map(async (e, i) => { [foto[i], rotulo[i]] = await Promise.all([tentar(e.capa), tentar(e.rotulo)]); oficial[i] = foto[i]; desenhar(i); }));
    },
    async trocar(i, im) { foto[i] = im || oficial[i] || null; desenhar(i); ouvintes.forEach(f => f(i)); }
  };
})();
