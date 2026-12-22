{
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const N = ERAS.filter(e => !e.fora).length, TODOS = ERAS.length, LORE = ERAS.slice(0, N), raiz = document.documentElement, corpo = document.body;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const marca = x => x.replace(/<f>(.*?)<\/f>/g, '<span class="teo">$1</span><small class="selo">fã</small>').replace(/<c>(.*?)<\/c>/g, '<span class="teo">$1</span><small class="selo">a conferir</small>');
  /* une as duas últimas palavras de um título, se juntas ainda couberem no celular */
  const semViuva = x => x.replace(/ (\S+) (\S+)$/, (m, a, b) => a.length + b.length < 12 ? ` ${a}&nbsp;${b}` : m);
  const corpoDe = e => e.tinta.inv ? '#f8e9e4' : e.tinta.ink;
  const estilo = e => `--papel:${e.tinta.papel};--tinta:${e.tinta.ink};--tinta2:${e.tinta.ink2};--acento:${e.tinta.acento};--corpo:${corpoDe(e)};--vez:${e.tinta.inv ? e.tinta.ink : e.tinta.papel};--vezt:${e.tinta.inv ? e.tinta.papel : e.tinta.ink}`;
  const linhas = n => { const p = n.split(' '); return p.length < 3 ? p : p.length === 3 ? [p.slice(0, -1).join(' '), p[2]] : p; };
  let gl = false, aberta = -1, eraAtual = -1, focoAntes = null, discoFora = false;

  /* ---------- conteúdo ---------- */
  $('#eras').innerHTML = LORE.map((e, i) => `<article class="era some" id="era-${e.slug}" data-i="${i}" ${e.nome.length > 11 ? 'data-longa' : ''}>
    <p class="dados">${marca(e.data)}, ${e.pico}</p><h2>${linhas(e.nome).map(l => `<span>${l}</span>`).join(' ')}</h2>
    <p class="tira">${e.resumo}</p><p class="acoes"><button class="botao abre" data-i="${i}" type="button">Tirar da linha</button></p></article>`).join('');
  $('#anos').innerHTML = LORE.map((e, i) => `<button type="button" data-i="${i}" aria-label="${e.nome}, ${e.ano}"><b>20</b>${String(e.ano).slice(2)}</button>`).join('');
  $('#personagens').innerHTML = PERSONAGENS.map(p => `<div><dt>${p[0]}</dt><dd>${marca(p[1])}</dd></div>`).join('');
  $('#recortes').innerHTML = SIMBOLOS.map(s => `<article class="recorte"><h4>${s[0]}</h4><p>${marca(s[1])}</p>${s[2].length ? `<div class="vai">${s[2].map(i => `<button class="abre" type="button" data-i="${i}">${ERAS[i].nome}</button>`).join('')}</div>` : ''}</article>`).join('');
  $('#logo').innerHTML = LOGO.map(l => `<li><strong>${l[0]}</strong>${l[1]}</li>`).join('');
  $('#escala').innerHTML = LORE.map((e, i) => `<button type="button" class="abre" data-i="${i}" style="${estilo(e)}" ${e.slug === 'trench' ? 'data-on' : ''}><span class="amostras">${e.paleta.map(p => `<i style="background:${p[1]}"></i>`).join('')}</span><span class="nome">${e.nome}</span><span class="det"><b>Cores</b><span>${e.paleta.map(p => p[0]).join(', ')}</span><b>Letra</b><span>${GUIA[i][0]}</span><b>Elementos</b><span>${GUIA[i][1]}</span></span></button>`).join('');
  const li = (f, k, extra = '') => `<li><a href="${linkFaixa(f)}" target="_blank" rel="noopener" data-k="${k}"><i>${k + 1}</i>${f[0]}${extra}</a></li>`;
  $('#indice').innerHTML = ERAS.map((e, i) => `<section class="album" data-i="${i}"><header><button class="abre" type="button" data-i="${i}" aria-label="Abrir ${e.nome} na bancada"><img data-mini="${i}" alt="" width="72" height="72"></button><div><h3>${semViuva(e.nome)}</h3><p>${e.ano}, ${e.faixas.length} faixas${e.dur ? ', ' + e.dur : ''}${e.fora ? '<br>fora da lore' : ''}</p></div></header><ol class="lista" style="--n:${e.tinta.inv ? '#c9382b' : e.slug === 'trench' ? '#5c6b2f' : e.slug === 'scaled-and-icy' ? '#187f80' : e.slug === 'vessel' ? '#535c69' : e.tinta.acento === '#19e3e6' ? '#d9140d' : e.tinta.acento}">${e.faixas.map((f, k) => li(f, k)).join('')}</ol></section>`).join('');
  $('#sobras').innerHTML = `<div><strong>Avulsas</strong><ul class="lista">${AVULSAS.map(a => `<li><a href="${YT(a[1])}" target="_blank" rel="noopener"><span>${a[0]}<small>${a[2]}</small></span></a></li>`).join('')}</ul></div>` + OUTROS.map(o => `<div><strong>${o[0]}</strong><ul>${o[1].map(x => `<li>${x}</li>`).join('')}</ul></div>`).join('');
  $('#refs').innerHTML = FONTES.map(f => `<div><strong>${f[0]}</strong>${f[1].map(l => `<a href="${l[1]}" target="_blank" rel="noopener">${l[0]}</a>`).join('')}</div>`).join('');

  /* ---------- papel: grão e bordas rasgadas ---------- */
  {
    const c = document.createElement('canvas'); c.width = c.height = 220; const g = c.getContext('2d'), d = g.createImageData(220, 220);
    for (let i = 0; i < d.data.length; i += 4) { const v = Math.random(); d.data[i] = d.data[i + 1] = d.data[i + 2] = v > .5 ? 255 : 0; d.data[i + 3] = v > .994 ? 80 : v < .005 ? 70 : Math.random() * 13; }
    g.putImageData(d, 0, 0); raiz.style.setProperty('--grao', `url(${c.toDataURL()})`);
    $$('.papel').forEach((s, n) => { if (s.id === 'faixas') return; const p = []; for (let i = 0; i <= 46; i++) p.push(`${(i / 46 * 100).toFixed(2)}% ${(Math.abs(Math.sin(i * 12.9 + n * 5) * 43758 % 1) * 15).toFixed(1)}px`); s.style.clipPath = `polygon(${p.join(',')},100% 100%,0 100%)`; });
  }

  ['pointermove', 'pointerdown'].forEach(q => addEventListener(q, e => gl && Cena.ponteiro(e.clientX, e.clientY), { passive: true }));

  /* ---------- som (só depois do clique) ---------- */
  let ac = null, mestre = null;
  function som(tipo) {
    if (!ac || $('#btn-som').getAttribute('aria-pressed') !== 'true') return; const t = ac.currentTime;
    const ruido = (dur, f, v, q = .8) => { const b = ac.createBuffer(1, ac.sampleRate * dur, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 3; const s = ac.createBufferSource(), fl = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = b; fl.type = 'bandpass'; fl.frequency.value = f; fl.Q.value = q; g.gain.value = v; s.connect(fl).connect(g).connect(mestre); s.start(t); };
    const tom = (f0, f1, dur, v, tp = 'sine') => { const o = ac.createOscillator(), g = ac.createGain(); o.type = tp; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(mestre); o.start(t); o.stop(t + dur); };
    if (tipo === 'prensa') { tom(110, 32, .5, .9); ruido(.35, 900, .5); ruido(.9, 3800, .12, .4); tom(640, 590, .5, .05, 'square'); }
    if (tipo === 'clique') { ruido(.05, 2400, .5, 2); tom(320, 180, .06, .12, 'square'); }
    if (tipo === 'papel') ruido(.28, 2600, .4, .5);
  }
  $('#btn-som').onclick = e => { const b = e.currentTarget, v = b.getAttribute('aria-pressed') !== 'true'; if (v && !ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); mestre = ac.createGain(); mestre.gain.value = .5; mestre.connect(ac.destination); } if (v) ac.resume(); b.setAttribute('aria-pressed', v); som('clique'); };
  $('#btn-tarja').onclick = e => { const v = raiz.classList.toggle('tarja'); e.currentTarget.setAttribute('aria-pressed', v); som('clique'); };

  /* ---------- linha ---------- */
  const linha = $('#linha'), palco = $('#palco'), arts = $$('.era');
  const curso = () => linha.offsetHeight - innerHeight;
  const irPara = i => scrollTo({ top: linha.offsetTop + (i + 1) / N * curso(), behavior: calmo ? 'auto' : 'smooth' });
  function pintarEra(i) { raiz.style.cssText = raiz.style.cssText.replace(/--(papel|tinta2?|acento|corpo|vezt?):[^;]+;?/g, '') + ';' + estilo(ERAS[i]); }
  function rolar(ja) {
    const p = Math.min(1, Math.max(0, (scrollY - linha.offsetTop) / curso())), t = p * N - 1, visivel = scrollY < linha.offsetTop + linha.offsetHeight;
    if (gl) { Cena.progresso(t, ja === true); Cena.ligar(visivel); }
    const i = Math.max(0, Math.round(t - .06)), perto = Math.abs(t - i) < .34 && t > -.36;
    $('#abertura').classList.toggle('some', t > -.6); corpo.classList.toggle('inicio', t < -.5 && scrollY < linha.offsetTop + 9);
    arts.forEach((a, k) => { a.classList.toggle('some', !(k === i && perto)); });
    if (i !== eraAtual) { eraAtual = i; if (aberta < 0) pintarEra(i); $$('#anos button').forEach((b, k) => b.setAttribute('aria-current', k === i)); if (!gl) $('#plana').src = mini(i, 700); }
  }
  addEventListener('scroll', rolar, { passive: true }); addEventListener('resize', () => { rolar(); medirMesa(); });
  $('#anos').onclick = e => { const b = e.target.closest('button'); if (b) irPara(+b.dataset.i); };
  $('#btn-ligar').onclick = () => { irPara(0); som('clique'); };
  let baixou = null;
  palco.addEventListener('pointerdown', e => baixou = [e.clientX, e.clientY]);
  palco.addEventListener('pointermove', e => { if (!gl || e.pointerType === 'touch') return; const c = e.target.closest('button,a,.tira') ? -1 : Cena.qualCapa(e.clientX, e.clientY); Cena.apontar(c); palco.classList.toggle('mira', c >= 0); });
  palco.addEventListener('pointerleave', () => gl && Cena.apontar(-1));
  palco.addEventListener('click', e => { if (e.target.closest('button,a') || !baixou || Math.hypot(e.clientX - baixou[0], e.clientY - baixou[1]) > 9) return; if (!gl) { if (e.target.id === 'plana') abrir(eraAtual); return; } const c = Cena.qualCapa(e.clientX, e.clientY); if (c >= 0) abrir(c); });
  document.addEventListener('click', e => { const b = e.target.closest('.abre'); if (b) abrir(+b.dataset.i, b); });

  /* ---------- bancada ---------- */
  const banc = $('#bancada'), enc = $('#encarte'), cena = $('#cena');
  function medirMesa() { if (!gl) return; const larga = innerWidth >= 900, w = larga ? innerWidth - Math.min(innerWidth * .47, 680) : innerWidth; Cena.area(larga ? { x: 0, y: 64, w, h: innerHeight - 150 } : { x: 0, y: 56, w, h: innerHeight * .46 - 118 }); }
  function preencher(i) {
    const e = ERAS[i]; banc.dataset.era = e.slug;
    enc.innerHTML = `<h2 id="b-nome">${semViuva(e.nome)}</h2><p class="meta">${[marca(e.data), e.pico, e.faixas.length + ' faixas', e.dur, e.selo].filter(Boolean).join(', ')}</p><p class="resumo">${e.resumo}</p>
      <ol class="lista">${e.faixas.map((f, k) => li(f, k, '<em>YouTube &nearr;</em>')).join('')}</ol>
      ${e.bonus ? `<h3>Bônus</h3><ul class="lista">${e.bonus.map(b => `<li><a href="${YT(b[1])}" target="_blank" rel="noopener">${b[0]}<em>YouTube &nearr;</em></a></li>`).join('')}</ul><p class="obs">${e.bonus[0][2]}</p>` : ''}
      <h3>Ficha</h3><dl>${e.ficha.map(f => `<dt>${f[0]}</dt><dd>${marca(f[1])}</dd>`).join('')}</dl>
      <h3>Tintas</h3><div class="chips">${e.paleta.map(p => `<button type="button" data-hex="${p[1]}" style="background:${p[1]};color:${claro(p[1]) ? '#111' : '#fff'}"><span>${p[0]}<br>${p[1]}</span></button>`).join('')}</div><p class="obs" id="nota-cor">${marca(e.notaCor)}</p>`;
    enc.scrollTop = 0;
    enc.querySelectorAll('ol.lista a').forEach(a => { const k = +a.dataset.k, on = () => { if (gl) { Cena.faixa(k); if (!discoFora && innerWidth >= 900) puxar(true); } }; a.onpointerenter = on; a.onfocus = on; a.onpointerleave = a.onblur = () => gl && Cena.faixa(-1); });
    enc.querySelectorAll('.chips button').forEach(b => b.onclick = () => { navigator.clipboard?.writeText(b.dataset.hex).then(() => { $('#nota-cor').textContent = b.dataset.hex + ' copiado.'; }, () => {}); });
    $('#btn-semfoto').hidden = !Capas.trocada(i); $('#rot-capa').textContent = Capas.temFoto(i) ? 'Trocar capa' : 'Colar capa';
    if (!gl) { $('#plana-b').hidden = false; $('#plana-b').src = Capas.frente[i]?.toDataURL('image/jpeg', .85); $('#plana-b').style.cssText = 'left:50%;top:50%;transform:translate(-50%,-50%);width:min(62%,56vh)'; }
  }
  const claro = h => { const c = parseInt(h.slice(1), 16); return ((c >> 16) * .3 + (c >> 8 & 255) * .59 + (c & 255) * .11) > 140; };
  let tDisco = 0;
  function puxar(v) { discoFora = v; clearTimeout(tDisco); if (gl) Cena.disco(v); $('#btn-disco').textContent = v ? (innerWidth < 900 ? 'Guardar disco' : 'Guardar o disco') : innerWidth < 900 ? 'Puxar disco' : 'Puxar o disco'; $('#btn-disco').setAttribute('aria-pressed', v); }
  function abrir(i, origem) {
    if (aberta >= 0) return; focoAntes = origem || document.activeElement; aberta = i;
    pintarEra(i); corpo.classList.add('aberta'); simb.inert = true; pintarSimbolo(); $('#miolo').inert = true; $('#fontes').inert = true; $('.topo').inert = true; banc.hidden = false; $('#dica').style.opacity = 1;
    preencher(i); puxar(false); medirMesa(); if (gl) Cena.abrir(i); som('papel'); tDisco = setTimeout(() => aberta === i && puxar(true), 1500); enc.focus({ preventScroll: true });
  }
  function fechar() {
    if (aberta < 0) return; aberta = -1; clearTimeout(tDisco); if (gl) Cena.fechar(); banc.hidden = true; corpo.classList.remove('aberta'); simb.inert = false; $('#miolo').inert = false; $('#fontes').inert = false; $('.topo').inert = false; cena.classList.remove('pega');
    pintarEra(eraAtual); som('papel'); focoAntes?.focus?.({ preventScroll: true }); rolar(); pintarSimbolo();
  }
  function trocar(d) { aberta = (aberta + d + TODOS) % TODOS; pintarEra(aberta); pintarSimbolo(); preencher(aberta); puxar(false); if (gl) Cena.trocarAberto(aberta); som('papel'); const i = aberta; tDisco = setTimeout(() => aberta === i && puxar(true), 1100); }
  $('#btn-fechar').onclick = fechar; $('#btn-ant').onclick = () => trocar(-1); $('#btn-prox').onclick = () => trocar(1);
  $('#btn-virar').onclick = () => { if (gl) Cena.virar(); som('papel'); };
  $('#btn-disco').onclick = () => { puxar(!discoFora); som('papel'); }; $('#btn-luz').onclick = () => gl && Cena.varrer(aberta);

  let pega = null;
  cena.addEventListener('pointerdown', e => { if (aberta < 0) return; cena.setPointerCapture(e.pointerId); pega = { x: e.clientX, y: e.clientY, t: performance.now(), tot: 0 }; Cena.segurar(true); cena.classList.add('pega'); });
  cena.addEventListener('pointermove', e => {
    if (aberta < 0) return;
    if (pega) { const a = performance.now(), dx = e.clientX - pega.x, dy = e.clientY - pega.y; pega.tot += Math.abs(dx) + Math.abs(dy); Cena.girar(dx, dy, Math.max(.008, (a - pega.t) / 1000)); Object.assign(pega, { x: e.clientX, y: e.clientY, t: a }); if (pega.tot > 40) $('#dica').style.opacity = 0; }
    else { const k = Cena.qualFaixa(e.clientX, e.clientY); Cena.faixa(k); enc.querySelectorAll('ol.lista a').forEach((a, n) => a.classList.toggle('viva', n === k)); }
  });
  const solta = e => { if (!pega) return; const leve = pega.tot < 6; if (performance.now() - pega.t > 90) Cena.girar(0, 0, .016), Cena.segurar(true); Cena.segurar(false); pega = null; cena.classList.remove('pega'); if (leve && e.type === 'pointerup') { const k = Cena.qualFaixa(e.clientX, e.clientY), a = k >= 0 && enc.querySelectorAll('ol.lista a')[k]; if (a) { a.focus({ preventScroll: true }); a.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); } } };
  cena.addEventListener('pointerup', solta); cena.addEventListener('pointercancel', solta); cena.addEventListener('dblclick', () => aberta >= 0 && Cena.virar());

  addEventListener('keydown', e => {
    if (aberta >= 0) {
      if (e.key === 'Escape') return fechar();
      if (e.key === 'Tab') { const f = [...banc.querySelectorAll('button:not([hidden]),a[href],input')].filter(x => x.offsetParent), a = document.activeElement; if (e.shiftKey && (a === f[0] || a === enc)) { e.preventDefault(); f[f.length - 1].focus(); } else if (!e.shiftKey && a === f[f.length - 1]) { e.preventDefault(); f[0].focus(); } }
      if (gl && !/INPUT/.test(e.target.tagName) && e.shiftKey) { const q = { ArrowLeft: [-2.4, 0], ArrowRight: [2.4, 0] }[e.key]; if (q) { e.preventDefault(); Cena.empurrar(...q); } }
      else if (e.key === 'ArrowLeft') trocar(-1); else if (e.key === 'ArrowRight') trocar(1);
      return;
    }
    if (/INPUT|TEXTAREA/.test(e.target.tagName) || scrollY > linha.offsetTop + linha.offsetHeight - innerHeight * .5) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); irPara(Math.min(N - 1, scrollY < 20 ? 0 : eraAtual + 1)); } if (e.key === 'ArrowLeft') { e.preventDefault(); irPara(eraAtual - 1); }
  });

  /* ---------- fotos coladas pela pessoa (só neste navegador) ---------- */
  const banco = () => new Promise((ok, no) => { const r = indexedDB.open('prensa', 1); r.onupgradeneeded = () => r.result.createObjectStore('capas'); r.onsuccess = () => ok(r.result); r.onerror = no; });
  const guardar = async (k, v) => { try { const d = await banco(), s = d.transaction('capas', 'readwrite').objectStore('capas'); v ? s.put(v, k) : s.delete(k); } catch (_) {} };
  const reduzir = async arq => { const im = await Capas.carregar(URL.createObjectURL(arq)), k = Math.min(im.width, im.height), c = document.createElement('canvas'); c.width = c.height = 1024; c.getContext('2d').drawImage(im, (im.width - k) / 2, (im.height - k) / 2, k, k, 0, 0, 1024, 1024); return c; };
  $('#arquivo-capa').onchange = async e => { const a = e.target.files[0], i = aberta; e.target.value = ''; if (!a || i < 0) return; try { const c = await reduzir(a); await Capas.trocar(i, c); c.toBlob(b => guardar(ERAS[i].slug, b), 'image/jpeg', .9); $('#btn-semfoto').hidden = false; $('#rot-capa').textContent = 'Trocar capa'; } catch (_) { $('#dica').textContent = 'essa imagem não abriu, tente JPG ou PNG'; $('#dica').style.opacity = 1; } };
  $('#btn-semfoto').onclick = async () => { const i = aberta; await Capas.trocar(i, null); guardar(ERAS[i].slug, null); $('#btn-semfoto').hidden = true; $('#rot-capa').textContent = Capas.temFoto(i) ? 'Trocar capa' : 'Colar capa'; $('#arquivo-capa').focus({ preventScroll: true }); };
  async function restaurar() { try { const d = await banco(), s = d.transaction('capas').objectStore('capas'); await Promise.all(ERAS.map((e, i) => new Promise(ok => { const r = s.get(e.slug); r.onsuccess = async () => { if (r.result) { const u = URL.createObjectURL(r.result); try { await Capas.trocar(i, await Capas.carregar(u)); } catch (_) {} } ok(); }; r.onerror = ok; }))); } catch (_) {} }

  /* ---------- símbolo do canto: disco de fundo e traço sempre em cores opostas ---------- */
  $('#nome-banda').src = MARCAS.nome; raiz.style.setProperty('--simbolo', `url("${MARCAS.simbolo}")`);
  const CORES = { inicio: ['#0d0b0b', '#f7f3ee'], blurryface: ['#0d0b0b', '#f02a30'], trench: ['#14160f', '#fce300'], 'scaled-and-icy': ['#f7a8cb', '#0b4650'], clancy: ['#fae31f', '#120404'], breach: ['#100607', '#e34a3c'], gente: ['#e8212a', '#140809'], simbolos: ['#14160f', '#fce300'], tintas: ['#ffffff', '#111111'], faixas: ['#dd1f26', '#ffffff'], fontes: ['#f3efe4', '#111111'], 'twenty-one-pilots': ['#ad2b98', '#fbfaf3'], vessel: ['#101418', '#ffffff'] };
  const LUGARES = ['historia', 'gente', 'fora', 'simbolos', 'tintas', 'faixas', 'fontes'].map(id => document.getElementById(id)), simb = $('#simbolo');
  function pintarSimbolo() {
    const r = simb.getBoundingClientRect(), y = r.top + r.height / 2, l = LUGARES.find(s => { const q = s.getBoundingClientRect(); return q.top <= y && q.bottom > y; });
    const nome = aberta >= 0 ? ERAS[aberta].slug : !l ? (corpo.classList.contains('inicio') ? 'inicio' : ERAS[Math.max(0, eraAtual)].slug) : l.id === 'historia' ? ERAS[Volta.era].slug : l.id === 'fora' ? Fora.mundo : l.id;
    if (simb.dataset.cor === nome) return; simb.dataset.cor = nome; const [f, t] = CORES[nome]; simb.style.setProperty('--f', f); simb.style.setProperty('--t', t);
  }
  Volta.aoMudar(pintarSimbolo); Fora.aoMudar(pintarSimbolo); addEventListener('scroll', pintarSimbolo, { passive: true }); addEventListener('resize', pintarSimbolo);

  /* ---------- miniaturas ---------- */
  function mini(i, s = 220) { const f = Capas.frente[i]; if (!f) return ''; const c = document.createElement('canvas'); c.width = c.height = s; c.getContext('2d').drawImage(f, 0, 0, s, s); return c.toDataURL('image/jpeg', .84); }
  const minis = i => $$(`img[data-mini="${i}"]`).forEach(m => m.src = mini(i, m.closest('.volta,.fora') ? 760 : 160));

  /* ---------- busca ---------- */
  const limpo = x => x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]|[^a-z0-9 ]/g, '');
  function buscar() {
    const q = limpo($('#campo-busca').value.trim()); let n = 0; $$('.sorteada').forEach(a => a.classList.remove('sorteada'));
    $$('.album').forEach(s => { let k = 0; const nome = limpo(ERAS[s.dataset.i].nome).includes(q); s.querySelectorAll('li').forEach(l => { const ok = !q || nome || limpo(l.textContent).includes(q); l.hidden = !ok; if (ok) k++; }); s.hidden = !k; n += k; });
    $('#achados').textContent = !q ? '' : n ? `${n} ${n === 1 ? 'faixa encontrada' : 'faixas encontradas'}` : 'Nenhuma faixa com esse nome nos sete álbuns.';
  }
  $('#campo-busca').oninput = buscar;
  $('#btn-sorte').onclick = () => { $('#campo-busca').value = ''; buscar(); const l = $$('#indice .lista a'), a = l[Math.floor(Math.random() * l.length)]; a.classList.add('sorteada'); a.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' }); a.focus({ preventScroll: true }); const e = ERAS[a.closest('.album').dataset.i]; $('#achados').textContent = `Saiu: ${a.lastChild.textContent}, de ${e.nome}.`; som('clique'); };

  /* ---------- partida ---------- */
  pintarEra(0); rolar(); pintarSimbolo();
  (async () => {
    await Capas.preparar(); ERAS.forEach((_, i) => minis(i)); Capas.aoMudar(minis);
    try { if (!window.THREE) throw 0; Cena.iniciar(cena); gl = true; corpo.classList.add('com-gl'); Cena.ev.impacto = () => som('prensa'); rolar(true); medirMesa(); cena.classList.add('pronta'); }
    catch (err) { console.warn('Sem WebGL: versão plana.', err); corpo.classList.add('sem-gl'); $('#plana').hidden = false; $('#plana').src = mini(Math.max(0, eraAtual), 700); }
    restaurar();
  })();
}
