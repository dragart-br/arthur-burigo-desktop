'use strict';
// Contato fixo no canto: não fecha. Encolhe para a aba quando um programa abre, para não cobrir os trabalhos.
const contato = (() => {
  const el = $('#contato');
  const ICONES = {
    instagram: '<path d="M3 1h10v1h1v1h1v10h-1v1h-1v1H3v-1H2v-1H1V3h1V2h1zM3 3v10h10V3z"/><path d="M6 5h4v1h1v4h-1v1H6v-1H5V6h1zM7 7v2h2V7zM11 4h1v1h-1z"/>',
    linkedin: '<path d="M1 1h14v14H1zM3 6v7h2V6zM3 3v2h2V3zM7 6v7h2V8h2v5h2V7h-1V6z" fill-rule="evenodd"/>',
    email: '<path d="M1 3h14v10H1zM3 5v1h1v1h1v1h1v1h4V8h1V7h1V6h1V5h-1v1h-1v1h-1v1H6V7H5V6H4V5zM3 8v3h10V8h-1v1h-1v1H5V9H4V8z" fill-rule="evenodd"/>',
  };
  const icone = (k) => `<svg viewBox="0 0 16 16" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${ICONES[k]}</svg>`;
  function abrir(sim) { el.classList.toggle('encolhido', !sim); document.documentElement.classList.toggle('contato-aberto', sim); $('.contato-aba', el).setAttribute('aria-expanded', sim); }

  function montar() {
    const c = conteudo.contato; if (!c) return;
    const linhas = [
      c.instagram && `<a href="https://www.instagram.com/${esc(encodeURIComponent(c.instagram))}/" target="_blank" rel="noopener noreferrer" aria-label="Instagram: @${esc(c.instagram)}">${icone('instagram')}<span>@${esc(c.instagram)}</span><i class="i-fora"></i></a>`,
      c.linkedin && `<a href="${esc(c.linkedin)}" target="_blank" rel="noopener noreferrer">${icone('linkedin')}<span>LinkedIn</span><i class="i-fora"></i></a>`,
      c.email && `<div><a href="mailto:${esc(c.email)}" aria-label="E-mail: ${esc(c.email)}">${icone('email')}<span>${esc(c.email)}</span></a><button type="button" data-copiar aria-label="Copiar e-mail">Copiar</button></div>`,
    ].filter(Boolean);
    el.innerHTML = `<button type="button" class="contato-aba" aria-expanded="true" aria-controls="contato-lista"><span>Entre em contato</span><i aria-hidden="true"></i></button><div class="contato-lista" id="contato-lista">${linhas.join('')}</div>`;
    el.hidden = false; abrir(!celular.matches);
    $('.contato-aba', el).addEventListener('click', () => (celular.matches ? paginas.contato() : abrir(el.classList.contains('encolhido'))));
    const b = $('[data-copiar]', el);
    b?.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(c.email); b.textContent = 'Copiado'; } catch { getSelection().selectAllChildren($('div a span', el)); b.textContent = 'Use Ctrl+C'; }
      clearTimeout(b.t); b.t = setTimeout(() => { b.textContent = 'Copiar'; }, 1800);
    });
  }
  let tinha = false;
  return { montar, abrir, get aberto() { return !el.hidden && !el.classList.contains('encolhido'); }, programa(tem) { if (tem !== tinha && !el.hidden) abrir(!tem && !celular.matches); tinha = tem; } };
})();
