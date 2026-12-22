'use strict';
// Utilidades e estado compartilhado por todos os arquivos.
const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const reduzido = matchMedia('(prefers-reduced-motion: reduce)');
const celular = matchMedia('(max-width: 820px), (pointer: coarse) and (max-height: 540px)');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const espera = (ms) => new Promise((r) => setTimeout(r, reduzido.matches ? 0 : ms));
const limite = (v, a, b) => Math.max(a, Math.min(b, v));

// Cada projeto tem um tema: muda as cores das janelas (style.css) e do papel de parede (papel.js).
const PROJETOS = {
  'aaa-jesse-owens': { tema: 'vermelho', linha: 'Campanhas, design e audiovisual' },
  vibecode: { tema: 'terminal', linha: 'Experiências digitais' },
  naapi: { tema: 'naapi', linha: 'Design e experiência de marca' },
  'dolly-rebranding': { tema: 'dolly', linha: 'Identidade visual' },
  'ai-creative': { tema: 'grafite', linha: 'Experimentação criativa' },
  europe: { tema: 'areia', linha: 'Design e audiovisual' },
};
const temaDe = (slug) => PROJETOS[slug]?.tema || 'azul';

let conteudo = { tabs: [] };
let previas = {};
const pecas = new Map(); // id -> { ...media, slug, pasta, rota }

const nomePasta = (nome) => (/^\d+$/.test(nome) ? `Série ${nome}` : nome);
const contar = (no) => (no.media || []).length + (no.children || []).reduce((n, c) => n + contar(c), 0);
const tempo = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;

function indexar() {
  const andar = (no, slug, rota, trilha) => {
    for (const m of no.media || []) pecas.set(m.id, { ...m, slug, rota, pasta: trilha.join(' / ') });
    for (const c of no.children || []) andar(c, slug, `${rota}/${c.slug}`, [...trilha, nomePasta(c.name)]);
  };
  for (const aba of conteudo.tabs) if (aba.slug !== 'sobre-mim') andar(aba, aba.slug, aba.slug, [aba.name]);
}
const projetos = () => conteudo.tabs.filter((t) => !['sobre-mim', 'destaques'].includes(t.slug));
const pecasDe = (no) => [...(no.media || []).map((m) => pecas.get(m.id)), ...(no.children || []).flatMap(pecasDe)];

// Imagens usam a miniatura; se ela não existir (arquivo novo), caem no original.
const original = (m) => m.poster || m.src;
const miniatura = (m) => previas[m.id]?.thumb || original(m);
const img = (m, extra = '') => `<img src="${esc(miniatura(m))}" data-original="${esc(original(m))}" alt="${esc(m.name)}" width="${m.width}" height="${m.height}" decoding="async" draggable="false" ${extra} style="background-image:url(${previas[m.id]?.tiny || ''})">`;
document.addEventListener('error', (e) => {
  const el = e.target;
  if (el.tagName === 'IMG' && el.dataset.original && el.getAttribute('src') !== el.dataset.original) el.src = el.dataset.original;
}, true);

// Vídeo mudo em loop sobre a capa. Só toca enquanto está visível.
const vigia = new IntersectionObserver((itens) => itens.forEach(({ target, isIntersecting }) => {
  if (isIntersecting && !reduzido.matches) target.play().catch(() => {}); else target.pause();
}), { threshold: 0.2 });
const loop = (m) => (previas[m.id]?.loop ? `<video class="loop" src="${esc(previas[m.id].loop)}" muted loop playsinline preload="none" aria-hidden="true" tabindex="-1"></video>` : '');
function ligarLoops(el) {
  $$('video.loop', el).forEach((v) => { v.muted = true; v.addEventListener('playing', () => v.classList.add('tocando')); vigia.observe(v); });
}

// Dissolve um elemento colorido em blocos de pixel.
function dissolver(el) {
  return new Promise((fim) => {
    if (reduzido.matches) { el.remove(); fim(); return; }
    const cor = getComputedStyle(el).backgroundColor;
    const { width, height } = el.getBoundingClientRect();
    const tela = document.createElement('canvas');
    tela.width = Math.ceil(width); tela.height = Math.ceil(height);
    el.replaceChildren(tela); el.style.background = 'transparent'; el.style.pointerEvents = 'none';
    const c = tela.getContext('2d'); const lado = 32; const blocos = [];
    for (let y = 0; y < height; y += lado) for (let x = 0; x < width; x += lado) blocos.push([x, y, Math.random() * 430, (Math.random() - 0.5) * 65]);
    const t0 = performance.now();
    (function quadro(agora) {
      const t = agora - t0;
      c.clearRect(0, 0, width, height); c.fillStyle = cor;
      for (const [x, y, atraso, desvio] of blocos) {
        const p = limite((t - atraso) / 500, 0, 1);
        if (p < 1) { c.globalAlpha = 1 - p; const s = lado * (1 - p * 0.6) + 1; c.fillRect(x + desvio * p, y + p * p * 85, s, s); }
      }
      if (t < 950) requestAnimationFrame(quadro); else { el.remove(); fim(); }
    })(t0);
  });
}
