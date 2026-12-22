'use strict';
// Pastas de projeto, "Todos os trabalhos" e VibeCode.

// Uma peça na galeria: mini janela com a arte inteira, sem corte.
function cartao(m, comProjeto) {
  const r = m.width / m.height;
  return `<a class="peca ${m.kind === 'video' ? 'filme' : ''}" href="#ver/${esc(m.id)}" style="--r:${r.toFixed(4)}" data-tema="${temaDe(m.slug)}" aria-label="${m.kind === 'video' ? 'Assistir' : 'Ampliar'}: ${esc(m.name)}">
    <span class="peca-arte">${img(m, 'loading="lazy"')}${loop(m)}${m.kind === 'video' ? '<i class="tocar" aria-hidden="true"></i>' : ''}</span>
    <span class="peca-nome"><b>${esc(comProjeto ? m.pasta.split(' / ').slice(0, 2).join(' / ') : m.name)}</b><span>${m.kind === 'video' && m.duration ? tempo(m.duration) : ''}</span></span></a>`;
}
const galeria = (itens, comProjeto) => `<div class="galeria n${itens.length > 6 ? 'muitas' : itens.length > 3 ? 'medias' : 'poucas'}">${itens.map((m) => cartao(m, comProjeto)).join('')}</div>`;

const pastas = (() => {
  function achar(rota) {
    const partes = rota.split('/'); let no = projetos().find((t) => t.slug === partes[0]); const trilha = no ? [no] : [];
    for (const p of partes.slice(1)) { const f = no?.children?.find((c) => c.slug === p); if (!f) break; no = f; trilha.push(f); }
    return { no, trilha };
  }
  // Achata subpastas em seções, para o projeto inteiro aparecer sem cliques extras.
  function secoes(no, rota, nomes = []) {
    const s = no.media?.length ? [{ nome: nomes.join(' / '), rota, itens: no.media.map((m) => pecas.get(m.id)) }] : [];
    return [...s, ...(no.children || []).flatMap((c) => secoes(c, `${rota}/${c.slug}`, [...nomes, nomePasta(c.name)]))];
  }
  function arvore(rota) {
    const ramo = (no, base, nivel) => {
      const aberto = rota === base || rota.startsWith(`${base}/`);
      return `<li><a href="#${base}" ${rota === base ? 'aria-current="page"' : ''} style="--n:${nivel}"><i class="i-pasta ${aberto ? 'aberta' : ''}"></i><span>${esc(nomePasta(no.name))}</span><small>${no.slug === 'vibecode' ? no.projects.length : contar(no)}</small></a>${aberto && no.children?.length ? `<ul>${no.children.map((c) => ramo(c, `${base}/${c.slug}`, nivel + 1)).join('')}</ul>` : ''}</li>`;
    };
    return `<ul><li><a href="#todos" ${rota === 'todos' ? 'aria-current="page"' : ''} style="--n:0"><i class="i-pasta ${rota === 'todos' ? 'aberta' : ''}"></i><span>Todos os trabalhos</span><small>${pecas.size}</small></a></li>${projetos().map((p) => ramo(p, p.slug, 0)).join('')}</ul>`;
  }

  // Alterna os projetos para a parede geral misturar cores e formatos.
  function misturar() {
    const filas = projetos().flatMap((p) => (p.children?.length ? p.children : [p])).map((p) => [...pecasDe(p)]).filter((f) => f.length);
    const saida = []; while (filas.some((f) => f.length)) for (const f of filas) if (f.length) saida.push(f.shift());
    return saida;
  }
  function telaTodos(alvo, filtro = 'tudo') {
    const tudo = misturar();
    const filtros = [['tudo', 'Tudo', () => true], ['image', 'Design', (m) => m.kind === 'image'], ['video', 'Vídeo', (m) => m.kind === 'video']];
    alvo.innerHTML = `<header class="pasta-topo"><div><h2>Todos os trabalhos</h2><p>Direção de arte, design e audiovisual, tudo em uma parede só.</p></div>
      <div class="filtros" role="group" aria-label="Filtrar">${filtros.map(([k, n, f]) => `<button class="botao" data-filtro="${k}" aria-pressed="${k === filtro}">${n} <small>${tudo.filter(f).length}</small></button>`).join('')}</div></header><div class="parede"></div>`;
    const pintar = (k) => {
      $$('[data-filtro]', alvo).forEach((b) => b.setAttribute('aria-pressed', b.dataset.filtro === k));
      const serve = filtros.find((f) => f[0] === k)[2];
      if (celular.matches) { // no celular, um grupo por projeto: a próxima peça é sempre do mesmo trabalho
        const grupos = projetos().map((p) => [p, pecasDe(p).filter(serve)]).filter(([, l]) => l.length);
        visor.lista = grupos.flatMap(([, l]) => l);
        $('.parede', alvo).innerHTML = grupos.map(([p, l]) => `<section class="grupo" data-tema="${temaDe(p.slug)}"><h3><a href="#${p.slug}"><span>${esc(p.name)}</span><small>${plural(l.length, 'peça', 'peças')}</small></a></h3><div class="mosaico">${l.map((m) => `<a href="#ver/${esc(m.id)}" class="${m.kind === 'video' ? 'filme' : ''}" aria-label="${m.kind === 'video' ? 'Assistir' : 'Ampliar'}: ${esc(m.name)}, ${esc(m.pasta)}">${img(m, 'loading="lazy"')}${m.kind === 'video' ? '<i class="tocar" aria-hidden="true"></i>' : ''}</a>`).join('')}</div></section>`).join('');
      } else { const itens = tudo.filter(serve); visor.lista = itens; $('.parede', alvo).innerHTML = galeria(itens, true); ligarLoops(alvo); }
    };
    $$('[data-filtro]', alvo).forEach((b) => b.addEventListener('click', () => { pintar(b.dataset.filtro); wm.abertas.get('pasta').lista = visor.lista; }));
    pintar(filtro);
  }
  function telaProjeto(alvo, rota, no, trilha) {
    const raiz = trilha[0], partes = secoes(no, rota), itens = partes.flatMap((s) => s.itens);
    const destaque = conteudo.tabs.find((t) => t.slug === 'destaques')?.highlights?.find((h) => h.target === rota);
    const ordem = projetos(), prox = ordem[(ordem.indexOf(raiz) + 1) % ordem.length];
    visor.lista = itens;
    const fichas = raiz.children?.length ? `<nav class="fichas" aria-label="Pastas de ${esc(raiz.name)}"><a href="#${raiz.slug}" ${no === raiz ? 'aria-current="page"' : ''}>Tudo</a>${raiz.children.map((c) => `<a href="#${raiz.slug}/${c.slug}" ${trilha[1] === c ? 'aria-current="page"' : ''}>${esc(nomePasta(c.name))}</a>`).join('')}</nav>` : '';
    alvo.innerHTML = `<header class="pasta-topo"><div><h2>${esc(nomePasta(no.name))}</h2><p>${esc(destaque?.description || no.description || PROJETOS[raiz.slug]?.linha || '')}</p></div>
      <button class="botao principal" data-apresentar><i class="i-tocar"></i>Apresentar ${plural(itens.length, 'peça', 'peças')}</button></header>${fichas}
      ${partes.map((s) => `<section class="secao">${s.nome && partes.length > 1 ? `<h3><a href="#${s.rota}">${esc(s.nome)}</a></h3>` : ''}${galeria(s.itens)}</section>`).join('')}
      <a class="proximo" href="#${prox.slug}" data-tema="${temaDe(prox.slug)}"><span>Próximo projeto</span><b>${esc(prox.name)}</b></a>`;
    $('[data-apresentar]', alvo).addEventListener('click', () => visor.apresentar(itens));
    ligarLoops(alvo);
  }

  function pintar(j, rota) {
    const corpo = $('.corpo', j.el), { no, trilha } = achar(rota), alvo = $('.pasta-conteudo', corpo), slug = trilha[0]?.slug;
    j.rota = rota; j.lista = null;
    $('.endereco span', corpo).textContent = `C:\\Trabalhos\\${trilha.map((t) => nomePasta(t.name)).join('\\')}`;
    $('.arvore', corpo).innerHTML = arvore(rota);
    if (no) telaProjeto(alvo, rota, no, trilha); else telaTodos(alvo);
    j.lista = visor.lista; alvo.scrollTop = 0;
    wm.titulo(j.id, no ? nomePasta(no.name) : 'Todos os trabalhos', temaDe(slug));
    document.title = `${no ? nomePasta(no.name) : 'Todos os trabalhos'} — Arthur Búrigo`;
  }
  function abrir(rota, origem) {
    const j = wm.abertas.get('pasta');
    if (!j) {
      return wm.abrir({ id: 'pasta', titulo: 'Trabalhos', classe: 'pasta', tema: temaDe(rota.split('/')[0]), rota, origem, largura: innerWidth * 0.88, altura: innerHeight * 0.88,
        montar(corpo, jan) {
          corpo.innerHTML = '<div class="endereco"><button class="botao" data-voltar aria-label="Subir um nível"><i class="i-cima"></i></button><span></span></div><div class="pasta-meio"><nav class="arvore" aria-label="Projetos"></nav><div class="pasta-conteudo" tabindex="-1"></div></div>';
          $('[data-voltar]', corpo).addEventListener('click', () => { const p = jan.rota.split('/'); location.hash = p.length > 1 ? p.slice(0, -1).join('/') : 'todos'; });
          pintar(jan, rota);
        } });
    }
    if (j.rota === rota) { visor.lista = j.lista; wm.focar('pasta'); return j; }
    const mudaTema = temaDe(j.rota.split('/')[0]) !== temaDe(rota.split('/')[0]);
    if (mudaTema && !j.el.hidden && !reduzido.matches) { // troca de projeto: a janela se dissolve em pixels
      const v = document.createElement('div'); v.className = 'veu'; v.style.background = getComputedStyle(j.el).getPropertyValue('--accent');
      $('.corpo', j.el).append(v); pintar(j, rota); wm.focar('pasta'); dissolver(v);
    } else { pintar(j, rota); wm.focar('pasta'); }
    return j;
  }
  return { abrir, misturar };
})();

// VibeCode mantém o terminal verde e a abertura binária, agora dentro da janela.
function abrirVibeCode(origem) {
  const aba = conteudo.tabs.find((t) => t.slug === 'vibecode');
  return wm.abrir({ id: 'vibecode', titulo: 'VibeCode', classe: 'vibe', tema: 'terminal', rota: 'vibecode', origem, largura: innerWidth * 0.84, altura: innerHeight * 0.88,
    montar(corpo) {
      corpo.innerHTML = `<div class="vibe-rolagem" tabindex="-1"><header class="vibe-topo"><div><p class="comando">arthur@portfolio:~$ ./open-vibecode</p><h2>VibeCode</h2><p>Experimentos digitais construídos entre direção de arte, código e exploração 3D.</p></div></header>
        ${aba.projects.map((p) => `<article class="vibe-projeto"><div class="vibe-tela"><canvas aria-hidden="true"></canvas><p class="vibe-aviso" hidden>A prévia ao vivo não abre aqui dentro. Visite o site em uma nova aba.</p></div><button type="button" class="vibe-toque" aria-pressed="false">Mexer no projeto</button>
          <div class="vibe-texto"><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p><p class="vibe-etiquetas">${(p.tags || []).map((t) => `<span>&lt;${esc(t.toLowerCase())} /&gt;</span>`).join(' ')}</p><a class="botao principal" href="${esc(p.url)}" target="_blank" rel="noopener noreferrer">Visitar o site<i class="i-fora"></i></a></div></article>`).join('')}</div>`;
      $$('.vibe-tela canvas', corpo).forEach((t, i) => carro(t, aba.projects[i].arte || 'esportivo'));
      // As prévias rodam sozinhas ao abrir; o desenho em arame aparece só enquanto carregam.
      aba.projects.forEach((p, i) => {
        const caixa = $$('.vibe-tela', corpo)[i], f = document.createElement('iframe'), src = new URL(p.embed || p.url, location.href);
        f.title = `Prévia ao vivo: ${p.name}`; f.dataset.origem = src.origin;
        f.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; fullscreen; gamepad; gyroscope';
        f.addEventListener('load', () => setTimeout(() => {
          if (f.classList.contains('bloqueada')) return;
          f.classList.add('viva'); $('canvas', caixa)?.remove();
        }, 80));
        f.src = src.href; caixa.append(f);
      });
      // No celular a prévia roda, mas só recebe toques quando a pessoa pede; assim a página continua rolando.
      $$('.vibe-projeto', corpo).forEach((a) => {
        const b = $('.vibe-toque', a), mexer = (sim) => { a.classList.toggle('mexendo', sim); b.setAttribute('aria-pressed', sim); b.textContent = sim ? 'Parar de mexer' : 'Mexer no projeto'; };
        b.addEventListener('click', () => mexer(!a.classList.contains('mexendo')));
        $('.vibe-tela', a).addEventListener('click', () => { if (celular.matches) mexer(true); });
        new IntersectionObserver(([e]) => { if (!e.isIntersecting) mexer(false); }).observe($('.vibe-tela', a));
      });
      portaoBinario(corpo);
    } });
}
// Se a página que hospeda o portfólio proibir um site externo, o aviso aparece no lugar da prévia.
document.addEventListener('securitypolicyviolation', (e) => {
  if (!/^(frame|child|default)-src/.test(e.effectiveDirective)) return;
  $$('.vibe-tela iframe, .vitrine-viva').filter((f) => e.blockedURI.startsWith(f.dataset.origem)).forEach((f) => {
    f.classList.add('bloqueada'); f.hidden = true; const aviso = $('.vibe-aviso', f.parentElement); if (aviso) aviso.hidden = false; const toque = $('.vibe-toque', f.closest('.vibe-projeto') || document.createElement('i')); if (toque) toque.hidden = true;
  });
});
function portaoBinario(corpo) {
  if (reduzido.matches) return;
  const g = document.createElement('div'); g.className = 'binario'; g.setAttribute('aria-hidden', 'true');
  const bits = () => Array.from({ length: 34 }, () => (Math.random() < 0.5 ? 0 : 1)).join('<br>');
  g.innerHTML = `<div class="chuva">${Array.from({ length: 26 }, (_, i) => `<span style="left:${(i + 0.3) / 26 * 100}%;animation-delay:${-Math.random() * 2}s;animation-duration:${1.4 + Math.random()}s">${bits()}</span>`).join('')}</div><div class="console"><p>arthur@portfolio:~$ ./vibecode.exe</p><p>&gt; decoding_interface [01]</p><p>&gt; compiling_experiences [10]</p><p>&gt; render_target: webgl</p><strong>ACCESS GRANTED</strong></div>`;
  corpo.append(g); setTimeout(() => dissolver(g), 1150);
}
