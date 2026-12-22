'use strict';
// Celular: em vez de janelas, páginas. Abas fixas embaixo, "Voltar" em cima e os projetos em uma lista grande.
const paginas = (() => {
  const CAPAS = { 'aaa-jesse-owens': ['aaa-jesse-owens-pos-juca-poster-1', '50% 46%'], naapi: ['naapi-kv'], 'dolly-rebranding': ['dolly-rebranding-1'], 'ai-creative': ['ai-creative-dragao-sakura'], europe: ['europe-forceusa-better-than-yesterday', '50% 6%'] };
  const icone = (d) => `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true"><path fill-rule="evenodd" d="${d}"/></svg>`;
  const ABAS = [
    ['area', 'Início', 'M7 1h2v1h1v1h1v1h1v1h1v1h1v1h1v2h-2v6H9v-4H7v4H3V9H1V7h1V6h1V5h1V4h1V3h1V2h1z'],
    ['todos', 'Galeria', 'M1 1h6v6H1zM9 1h6v6H9zM1 9h6v6H1zM9 9h6v6H9zM3 3v2h2V3zM11 3v2h2V3zM3 11v2h2v-2zM11 11v2h2v-2z'],
    ['sobre-mim', 'Sobre', 'M5 1h6v1h1v5h-1v1H5V7H4V2h1zM3 10h10v1h1v1h1v3H1v-3h1v-1h1z'],
  ];
  const barra = $('#abas');
  let pos = history.state?.pos ?? 0;

  function montar() {
    barra.innerHTML = `${ABAS.map(([r, n, d]) => `<a href="#${r}" data-aba="${r}">${icone(d)}<span>${n}</span></a>`).join('')}<button type="button" data-aba="contato" aria-controls="contato">${icone('M1 3h14v10H1zM3 5v1h1v1h1v1h1v1h4V8h1V7h1V6h1V5h-1v1h-1v1h-1v1H6V7H5V6H4V5z')}<span>Contato</span></button>`;
    $('[data-aba=contato]', barra).addEventListener('click', () => abrirContato());
    $('[data-aba=area]', barra).addEventListener('click', () => scrollTo({ top: 0 }));

    const cartoes = projetos().map((p) => {
      const [id, foco] = CAPAS[p.slug] || [], m = pecas.get(id) || pecasDe(p)[0], vibe = p.slug === 'vibecode';
      return `<a class="feed-item" href="#${p.slug}" data-tema="${temaDe(p.slug)}"><span class="feed-nome"><b>${esc(p.name)}</b><span>${vibe ? plural(p.projects.length, 'projeto', 'projetos') : plural(contar(p), 'peça', 'peças')}</span></span>
        <span class="feed-capa"${foco ? ` style="--foco:${foco}"` : ''}>${m ? img(m, 'loading="lazy"') : '<canvas></canvas>'}</span>
        <span class="feed-pe"><span>${esc(PROJETOS[p.slug]?.linha || '')}</span><span class="botao principal">Abrir</span></span></a>`;
    }).join('');
    $('#feed').innerHTML = `<h2>Projetos</h2>${cartoes}
      <h2>Quem fez</h2><a class="feed-item feed-sobre" href="#sobre-mim"><span class="feed-capa"><img src="media/portrait.webp" width="1280" height="1920" alt="Retrato de Arthur Búrigo" loading="lazy"></span><span class="feed-pe"><span>Esse aí sou eu</span><span class="botao principal">Sobre mim</span></span></a>
      <h2>Para brincar</h2><div class="feed-extras"><a class="botao" href="#campo-minado">Campo minado</a><a class="botao" href="#nao-clique">nao-clique.exe</a></div>`;
    const tela = $('.feed-capa canvas'); if (tela && celular.matches) carro(tela);
    if (history.state?.pos == null) history.replaceState({ pos: 0 }, '');
  }

  // Conta quantas páginas a pessoa já abriu, para o "Voltar" do site fazer o mesmo que o do aparelho.
  addEventListener('hashchange', () => {
    if (history.state?.pos == null) history.replaceState({ pos: ++pos }, ''); else pos = history.state.pos;
  });
  // O contato abre por cima da página e conta como um passo: o voltar do aparelho fecha só ele.
  let depois = null;
  function abrirContato() {
    if (contato.aberto) { history.back(); return; }
    history.pushState({ pos: ++pos, contato: true }, ''); contato.abrir(true);
  }
  addEventListener('popstate', () => {
    if (!celular.matches) return;
    pos = history.state?.pos ?? pos; contato.abrir(!!history.state?.contato);
    if (depois) { const ir = depois; depois = null; setTimeout(ir, 0); }
  });
  document.addEventListener('click', (e) => { // com o contato aberto, tocar fora fecha; tocar em outra aba fecha e segue para ela
    if (!celular.matches || !contato.aberto || e.target.closest('#contato, [data-aba=contato]')) return;
    e.preventDefault(); e.stopPropagation();
    const aba = e.target.closest('#abas a'); if (aba) depois = () => { if (aba.hash === location.hash) navegar(); else location.hash = aba.hash; if (aba.hash === '#area') scrollTo({ top: 0 }); };
    history.back();
  }, true);
  function voltar() {
    if (pos > 0) { history.back(); return; }
    const visorAberto = wm.abertas.get('visor'); // entrou direto por um link: volta para o projeto ou para o início
    location.replace(`#${visorAberto ? pecas.get(visorAberto.rota.slice(4))?.rota || 'area' : 'area'}`);
  }

  // Uma página por vez: o que não faz parte do caminho atual é fechado.
  const PAGINA = { 'sobre-mim': 'sobre-mim', vibecode: 'vibecode', 'campo-minado': 'campo-minado', ver: 'visor' };
  function trocar(rota) {
    const [base] = rota.split('/');
    if (celular.matches) {
      for (const j of [...wm.abertas.values()]) if (!j.daArea && j.id !== 'pasta' && j.id !== PAGINA[base]) wm.fechar(j.id);
      const pasta = wm.abertas.get('pasta'); // fica guardada, mas só aparece no caminho dela
      if (pasta && base !== 'ver' && PAGINA[base]) pasta.el.hidden = true;
      if (location.hash.slice(1) !== rota && rota) history.replaceState(history.state, '', `#${rota}`);
    }
  }
  function marcar() {
    const [base] = decodeURIComponent(location.hash.slice(1)).split('/'), naGaleria = base === 'todos' || (base === 'ver' && wm.abertas.get('pasta')?.rota === 'todos' && !wm.abertas.get('pasta').el.hidden);
    const atual = naGaleria ? 'todos' : base === 'sobre-mim' ? base : 'area';
    $$('a[data-aba]', barra).forEach((a) => (a.dataset.aba === atual ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
    document.documentElement.classList.toggle('no-visor', base === 'ver');
    document.documentElement.classList.toggle('na-aba', base === 'todos' || base === 'sobre-mim');
  }
  return { montar, voltar, trocar, marcar, contato: abrirContato };
})();
