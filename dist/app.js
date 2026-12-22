'use strict';
// Início e rotas. Cada janela tem um endereço: #todos, #aaa-jesse-owens/dezembeer-2026, #ver/<id>…
function sobreMim(origem) {
  wm.abrir({ id: 'sobre-mim', titulo: 'Sobre mim', classe: 'sobre-janela', rota: 'sobre-mim', origem, largura: 980, altura: 720, montar(corpo) { corpo.append($('#sobre-mim').content.cloneNode(true)); } });
}
let rotaAnterior = '';
function navegar() { abrirRota(); paginas.marcar(); }
function abrirRota() {
  const rota = decodeURIComponent(location.hash.slice(1)), [base] = rota.split('/'), origem = document.activeElement;
  paginas.trocar(rota);
  if (rotaAnterior.startsWith('ver/') && base !== 'ver' && wm.abertas.has('visor')) wm.fechar('visor');
  rotaAnterior = rota; document.title = 'Arthur Búrigo — Art Director';
  if (base === 'sobre-mim') sobreMim(origem);
  else if (base === 'todos') pastas.abrir('todos', origem);
  else if (base === 'vibecode') abrirVibeCode(origem);
  else if (base === 'campo-minado') abrirCampoMinado(origem);
  else if (base === 'nao-clique') { history.replaceState(history.state, '', '#area'); naoClique(origem); }
  else if (base === 'ver' && visor.abrir(rota.slice(4), origem)) return;
  else if (projetos().some((p) => p.slug === base)) pastas.abrir(rota, origem);
  else if (base === 'destaques') { wm.esconderProgramas(); wm.focar('destaques', false); wm.abertas.get('destaques')?.el.scrollIntoView({ block: 'center' }); }
  else if (celular.matches) wm.esconderProgramas();
}
addEventListener('hashchange', navegar);
document.addEventListener('click', (e) => { // clicar de novo no endereço atual traz a janela para frente
  const a = e.target.closest('a[href^="#"]'); if (!a || e.defaultPrevented) return;
  if (a.hash === location.hash) { e.preventDefault(); navegar(); } else rotaAnterior = decodeURIComponent(location.hash.slice(1));
});

(async function iniciar() {
  const tela = $('#carregando'), blocos = $('#blocos'); let feito = 0; const total = 5;
  const andou = () => { feito++; blocos.style.width = `${feito / total * 100}%`; blocos.parentElement.setAttribute('aria-valuenow', Math.round(feito / total * 100)); };
  const conta = (p) => p.then((v) => { andou(); return v; });
  const json = (u) => fetch(u, { cache: 'no-cache' }).then((r) => { if (!r.ok) throw Error(u); return r.json(); });
  try {
    [conteudo, previas] = await Promise.all([conta(json('data.json')), conta(json('previews.json').catch(() => ({}))), conta(document.fonts.load('40px Pixel').catch(() => {}))]);
    indexar(); area.montar(); paginas.montar(); paginas.marcar();
    const prontas = Promise.all($$('#area img:not([loading=lazy])').map((i) => i.decode().catch(() => {})));
    await Promise.race([prontas, new Promise((r) => setTimeout(r, 4000))]); andou();
    await espera(450); andou(); await espera(260);
    const direto = decodeURIComponent(location.hash.slice(1)).split('/')[0]; if (direto && !['area', 'nao-clique'].includes(direto)) navegar();
    await dissolver(Object.assign(tela, { textContent: '' }));
  } catch (erro) {
    console.error(erro); tela.innerHTML = '<p>Não foi possível abrir o portfólio.</p><button class="botao" onclick="location.reload()">Tentar de novo</button>';
  }
})();
