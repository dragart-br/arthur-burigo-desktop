/* A história presa à rolagem: um disco gigante de cinco fatias, uma por era.
   Rolar gira o disco. Depois de Breach o ano rebobina e a volta fecha em Blurryface.
   Cada camada gira numa velocidade (k): fundo longe, papéis perto. Em p inteiro, todas se alinham. */
const Volta = (() => {
  const $ = s => document.querySelector(s), sec = $('#historia'), palco = $('#volta');
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trava = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), suave = (a, b, x) => { x = trava((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const N = HISTORIA.length, FATIA = 360 / N, h0 = HISTORIA[0];
  const passos = [...HISTORIA, { era: h0.era, nome: h0.nome + ', de novo', ano: h0.ano, txt: 'O fim de “City Walls” traz de volta a introdução de “Heavydirtysoul”. A história recomeça.' }];
  const tinta = i => ERAS[passos[i].era].tinta;

  /* ---------- montagem ---------- */
  const cores = HISTORIA.map((h, i) => { const c = ERAS[h.era].tinta.papel, a = i * FATIA; return `${c} ${a + .12}deg ${a + FATIA - .5}deg,#0d0b0b ${a + FATIA - .42}deg ${a + FATIA}deg`; }).join(',');
  $('#volta-fundo').style.setProperty('--fatias', cores);
  $('#volta-anos').innerHTML = HISTORIA.map((h, i) => `<b style="color:${ERAS[h.era].tinta.ink2}">${h.ano}</b>`).join('');
  $('#volta-capas').innerHTML = passos.map((h, i) => `<button class="giro abre" type="button" data-i="${h.era}" ${i === N ? 'tabindex="-1" aria-hidden="true"' : `aria-label="Abrir ${h.nome} na bancada"`}><span class="vinil"><img src="${ERAS[h.era].rotulo || ''}" alt=""></span><img class="frente" data-mini="${h.era}" alt=""></button>`).join('');
  $('#capitulos').innerHTML = passos.map(h => `<li><strong><span>${h.ano}</span> ${h.nome}</strong><p>${h.txt}</p></li>`).join('');
  $('#volta-cacos').innerHTML = passos.map((h, i) => { const t = tinta(i); return `<i data-i="${i}" data-k="1.75" style="--cor:${t.ink}"></i><i data-i="${i}" data-k="2.3" style="--cor:${t.ink2}"></i>`; }).join('');
  $('#volta-nav').innerHTML = passos.map((h, i) => `<button type="button" data-p="${i}" aria-label="${i === N ? 'Recomeçar em ' + h0.nome : h.nome + ', ' + h.ano}">${i === N ? '&#8635;' : `<b>20</b>${String(h.ano).slice(2)}`}</button>`).join('');
  { const r = []; for (let i = 0; i <= 46; i++) r.push(`${(i / 46 * 100).toFixed(2)}% ${(Math.abs(Math.sin(i * 17.3 + 4) * 43758 % 1) * 13).toFixed(1)}px`); sec.style.setProperty('--rasgo', `polygon(${r.join(',')},100% 100%,0 100%)`); }

  const fundo = $('#volta-fundo'), faixa = $('#volta-faixa'), anos = [...$('#volta-anos').children], capas = [...$('#volta-capas').children], textos = [...$('#capitulos').children], cacos = [...$('#volta-cacos').children], nav = [...$('#volta-nav').children];
  const LUGAR = [[-.47, .80, 15], [.45, .30, -11]]; // onde cada papel para, em frações do palco, e a inclinação

  /* ---------- pintura ---------- */
  let atual = -1; const ouvintes = [];
  function pintar(p) {
    const W = palco.clientWidth, H = palco.clientHeight, cel = W < 900, lado = Math.min(H * (cel ? .36 : .44), W * .56), cy = H * 1.38;
    const yCapa = H * (cel ? .53 : .485), yAno = H * (cel ? .372 : .485);
    fundo.style.setProperty('--g', (-FATIA / 2 - p * FATIA).toFixed(3) + 'deg');

    anos.forEach((el, i) => {
      const ultimo = i === N - 1, d = ultimo ? Math.max(0, i - p) : i - p, a = Math.abs(d), v = 1 - a * 1.25;
      el.style.visibility = v > 0 ? 'visible' : 'hidden'; if (v <= 0) return;
      el.style.opacity = v; el.style.transform = `translate(-50%,-50%) rotate(${d * FATIA * .55}deg) translateY(${yAno - cy}px)`;
      if (ultimo) { const u = suave(.12, .82, p - i); el.textContent = Math.round(passos[i].ano - (passos[i].ano - h0.ano) * u); el.style.color = u > .5 ? tinta(0).ink2 : tinta(i).ink2; } // rebobina
    });
    capas.forEach((el, i) => {
      const d = i - p, a = Math.abs(d), v = a < 1.2; el.style.visibility = v ? 'visible' : 'hidden'; if (!v) return;
      const sai = suave(0, 1, 1 - a * 2.1); el.style.width = el.style.height = lado + 'px';
      el.style.transform = `translate(-50%,-50%) rotate(${d * FATIA}deg) translate(${-sai * lado * .28}px,${yCapa - cy}px)`; el.style.pointerEvents = a < .3 ? 'auto' : 'none';
      el.firstElementChild.style.transform = `translateX(${sai * 61}%)`; el.firstElementChild.firstElementChild.style.transform = `rotate(${(d * -210).toFixed(1)}deg)`;
    });
    cacos.forEach((el, j) => {
      const i = +el.dataset.i, d = i - p, k = +el.dataset.k, [x, y, g] = LUGAR[j % 2], v = Math.abs(d) < .8; el.style.visibility = v ? 'visible' : 'hidden'; if (!v) return;
      const s = i % 2 ? -1 : 1, ang = d * FATIA * k * Math.PI / 180, raio = cy - y * H; // gira em torno do centro do disco, mais rápido que ele
      el.style.transform = `translate(-50%,-50%) translate(${x * s * W * Math.cos(ang) + Math.sin(ang) * raio}px,${cy - Math.cos(ang) * raio + x * s * W * Math.sin(ang)}px) rotate(${g * s + d * FATIA * k}deg)`;
    });
    textos.forEach((el, i) => { const d = i - p; el.style.transform = `translate(calc(-50% + ${(d * W * 1.12).toFixed(1)}px),${(d * d * H * .10).toFixed(1)}px) rotate(${(d * 11).toFixed(2)}deg)`; el.toggleAttribute('data-on', Math.abs(d) < .5); });

    const u = p - (N - 1), passa = u > .03 && u < .97; faixa.style.visibility = passa ? 'visible' : 'hidden';
    if (passa) { const x = suave(.02, .98, u) * .5 + (u - .02) / .96 * .5; faixa.style.transform = `translate(${W - x * (W + faixa.offsetWidth)}px,-50%) rotate(-5deg)`; }

    const n = Math.round(p); if (n !== atual) {
      atual = n; const t = tinta(n); Object.entries({ '--papel': t.papel, '--tinta': t.ink, '--tinta2': t.ink2, '--vez': t.inv ? t.ink : t.papel, '--vezt': t.inv ? t.papel : t.ink }).forEach(([k, v]) => palco.style.setProperty(k, v));
      nav.forEach((b, i) => b.setAttribute('aria-current', i === n)); ouvintes.forEach(f => f());
    }
  }

  /* ---------- rolagem ---------- */
  const curso = () => sec.offsetHeight - innerHeight;
  const alvo = () => { const P = trava((scrollY - sec.offsetTop) / curso()) * N, k = Math.min(N - 1, Math.floor(P)), p = k + suave(.2, .8, P - k); return calmo ? Math.round(p) : p; };
  let p = 0, rodando = false;
  function quadro() { const a = alvo(); p = calmo || Math.abs(a - p) < .0008 ? a : p + (a - p) * .17; pintar(p); if (p !== a) requestAnimationFrame(quadro); else rodando = false; }
  const mexer = () => { const perto = scrollY > sec.offsetTop - innerHeight * 1.2 && scrollY < sec.offsetTop + sec.offsetHeight; if (!perto) return; if (!rodando) { rodando = true; requestAnimationFrame(quadro); } };
  const ir = i => scrollTo({ top: sec.offsetTop + i / N * curso(), behavior: calmo ? 'auto' : 'smooth' });
  addEventListener('scroll', mexer, { passive: true }); addEventListener('resize', () => pintar(p = alvo()));
  $('#volta-nav').onclick = e => { const b = e.target.closest('button'); if (b) ir(+b.dataset.p); };
  capas.forEach((b, i) => b.addEventListener('focus', () => { if (b.matches(':focus-visible') && Math.round(p) !== i) ir(i); }));
  pintar(p = alvo());
  return { pintar, ir, aoMudar: f => ouvintes.push(f), get era() { return passos[Math.max(0, atual)].era; } };
})();
