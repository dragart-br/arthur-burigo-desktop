'use strict';
// Sem palavras soltas: prende palavras curtas à seguinte e junta as duas últimas de cada texto.
// Funciona sozinho no que é criado depois (janelas, abas, avisos). Fica de fora o que está em aria-hidden,
// relógios, códigos e textos de uma linha só.
const textos = (() => {
  const LIGA = new Set('que com por dos das nos nas uma uns aos sem seu sua não são foi era mas nem the and for'.split(' '));
  const NBSP = '\u00a0', FORA = 'script,style,template,pre,code,textarea,time,output,iframe,[contenteditable],[aria-hidden=true]';
  const curta = (x) => { const s = x.replace(/^[(“"‘]+/, ''); return /^[\p{L}\d]{1,2}º?$/u.test(s) || LIGA.has(s.toLowerCase()); };
  const feitos = new WeakSet();
  let blocos = []; // [bloco, [[nó, texto original, texto unido]…]]

  // Desfaz as junções que passam de "max" letras.
  const encurtar = (x, max) => x.replace(/[^ \n\t]+/g, (g) => {
    let s = '';
    while (g.length > max && g.includes(NBSP)) { const k = g.indexOf(NBSP); s += `${g.slice(0, k)} `; g = g.slice(k + 1); }
    return s + g;
  });
  // Onde a junção não cabe, solta aos poucos.
  function caber(lista) {
    if (!lista) lista = blocos = blocos.filter(([b, nos]) => b.isConnected && nos.some((t) => t[0].isConnected));
    const por = (l, f) => l.forEach((b) => b[1].forEach((t) => { const x = f(t); if (t[0].data !== x) t[0].data = x; }));
    const sobra = (b) => b[0].scrollWidth - b[0].clientWidth;
    por(lista, (t) => t[2]);
    const antes = new Map(lista.map((b) => [b, sobra(b)]).filter((x) => x[1] > 1));
    let cheios = [...antes.keys()];
    for (const max of [18, 14, 11, 8, 0]) {
      if (!cheios.length) return;
      por(cheios, (t) => (max ? encurtar(t[2], max) : t[1]));
      cheios = cheios.filter((b) => sobra(b) > 1);
    }
    por(cheios.filter((b) => sobra(b) >= antes.get(b)), (t) => t[2]); // soltar não adiantou: o problema não era a junção
  }
  function semSoltas(area) {
    if (area.closest(FORA)) return;
    const w = document.createTreeWalker(area, NodeFilter.SHOW_TEXT), grupos = new Map(), originais = new Map(), novos = [];
    for (let n; (n = w.nextNode());) {
      const pai = n.parentElement;
      if (feitos.has(n) || !/\S\s+\S/.test(n.data) || pai.closest(FORA) || getComputedStyle(pai).whiteSpace === 'nowrap') continue;
      feitos.add(n); originais.set(n, n.data);
      const q = n.data.split(/([ \n\t]+)/); // palavra, espaço, palavra…
      for (let k = 0; k < q.length - 2; k += 2) if (curta(q[k]) && (q[k + 2] || n.nextSibling)) q[k + 1] = NBSP;
      n.data = q.join('');
      let b = pai; while (b !== document.body && /^inline/.test(getComputedStyle(b).display)) b = b.parentElement;
      if (!grupos.has(b)) grupos.set(b, []); grupos.get(b).push(n);
    }
    grupos.forEach((nos, b) => {
      const teto = b.closest('h1,h2,h3') ? 11 : 24, n = nos.at(-1);
      n.data = n.data.replace(/([^ \n\t]+)[ \n\t]+([^ \n\t]+)(\s*)$/, (m, a, c, fim) => (a.length + c.length <= teto ? a + NBSP + c + fim : m));
      const mudou = nos.map((x) => [x, originais.get(x), x.data]).filter((t) => t[1] !== t[2]);
      if (mudou.length) novos.push([b, mudou]);
    });
    blocos.push(...novos); caber(novos);
  }

  semSoltas(document.body);
  new MutationObserver((mudancas) => {
    const areas = new Set();
    for (const m of mudancas) for (const n of m.addedNodes) { const e = n.nodeType === 1 ? n : n.nodeType === 3 ? n.parentElement : null; if (e?.isConnected) areas.add(e); }
    areas.forEach((a) => semSoltas(a));
  }).observe(document.body, { childList: true, subtree: true });
  document.fonts?.ready.then(() => caber());
  let espera = 0; const refazer = () => { clearTimeout(espera); espera = setTimeout(caber, 120); };
  addEventListener('resize', refazer);
  return { refazer };
})();
