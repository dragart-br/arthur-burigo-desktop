/* Um efeito por era, só na esteira do começo.
     Blurryface      tinta preta: gotas escorrem do topo e o ponteiro suja a tela
     Trench          produto químico cai e mancha a fábrica (dentro da retícula, em cena.js)
     Scaled and Icy  olho de peixe com RGB separado
     Clancy          chama lenta em filtro, consumindo a imagem
     Breach          clarão vermelho da capa com vinheta preta
   O peso de cada um acompanha a posição da esteira e some quando um disco é aberto. */
const Efeitos = (() => {
  if (!window.THREE) return null;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trava = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (a, b, x) => { x = trava((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const sorte = (a, b) => a + Math.random() * (b - a);
  const era = slug => ERAS.findIndex(e => e.slug === slug);
  const BL = era('blurryface'), TR = era('trench'), SI = era('scaled-and-icy'), CL = era('clancy'), BR = era('breach');
  const peso = ERAS.map(() => 0), tempo = ERAS.map(() => 0);
  const NG = 28, NQ = 9;
  let R, W = 1, H = 1, asp = 1, rel = 0, tela = null, a, b, simC, fimC, cam;

  /* uniformes lidos pela retícula da fábrica */
  const risco = { uQ: { value: Array.from({ length: NQ }, () => new THREE.Vector4()) }, uQm: { value: 0 }, uQt: { value: 0 }, uLiso: { value: 0 }, uCg: { value: new THREE.Vector2(.5, .5) } };

  const VERT = 'varying vec2 vUv; void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}';
  const RUIDO = `
    float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    float fbm(vec2 p){float v=0.,k=.5;mat2 m=mat2(.8,.6,-.6,.8);for(int i=0;i<4;i++){v+=k*n(p);p=m*p*2.03+7.1;k*=.5;}return v/.9375;}`;

  /* espessura da tinta: seca devagar e recebe as pinceladas do quadro */
  const SIM = `
    precision highp float; varying vec2 vUv; uniform sampler2D tP; uniform vec2 uA; uniform vec4 uG[${NG}]; uniform float uGr[${NG}]; uniform int uNg; uniform float uDt;
    void main(){ vec2 p=vUv*uA; float F=max(0.,texture2D(tP,vUv).r-uDt*.052);
      for(int i=0;i<${NG};i++){ if(i>=uNg) break; vec2 o=uG[i].xy,d=uG[i].zw-o,q=p-o; float k=clamp(dot(q,d)/max(dot(d,d),1e-7),0.,1.); float e=length(q-d*k)/uGr[i]; F=max(F,1.3*exp(-.9*e*e)); }
      gl_FragColor=vec4(F,0.,0.,1.); }`;

  const FIM = `
    precision highp float; varying vec2 vUv; uniform sampler2D tT,tI; uniform vec2 uR,uC,uPx; uniform float uT,uK,uGiro,w0,w2,w3,w4,e0,e3;
    ${RUIDO}
    vec3 tela(vec2 u){u=abs(u);u=1.-abs(1.-u);return texture2D(tT,u).rgb;}
    float esc(float r,float k){return (1.-k)+k*2.3*r*r;}
    void main(){
      vec2 uv=vUv, as=vec2(uR.x/uR.y,1.), P=uv*as; vec3 c; float gr=h(gl_FragCoord.xy+fract(uT)*61.);

      // Scaled and Icy: a lente aperta o centro, dobra as bordas e separa os canais
      if(w2>.002){
        vec2 p0=(uv-uC)*as; float m=length(max(uC,1.-uC)*as), r=length(p0)/m; vec2 dir=p0/max(length(p0),1e-4);
        float g=w2*uGiro*r*r, cg=cos(g), sg=sin(g); vec2 p=mat2(cg,sg,-sg,cg)*p0+dir*m*sin(r*30.-uT*1.3)*.0046*smoothstep(.22,.8,r)*w2;
        float k=uK*w2, q=(.10+.05*sin(uT*.8))*w2*(.35+1.5*r); vec2 lat=vec2(.0030+.0022*sin(uT*.63),.0014*cos(uT*.9))*w2*(.45+1.8*r);
        c=vec3(tela(uC+p*esc(r,k*(1.+q))/as+lat).r, tela(uC+p*esc(r,k)/as).g, tela(uC+p*esc(r,k*(1.-q))/as-lat).b);
        float an=smoothstep(.36,.95,r)*w2; c=mix(c,c.gbr,an*.6*(.5+.5*sin(r*24.-uT*1.1))); c*=1.-.45*smoothstep(.62,1.08,r)*w2;
      } else c=texture2D(tT,uv).rgb;

      // Clancy: a imagem continua lá, só troca de cor onde a chama passa
      if(w3>.002){
        vec2 q=P*1.18+vec2(uT*.012,-uT*.034); vec2 v=vec2(fbm(q*1.2+uT*.02),fbm(q*1.2+5.2-uT*.016));
        float f=fbm(q*1.35+v*1.7+vec2(-uT*.01,-uT*.028)), miolo=n(P*30.+v*6.)*.075+n(P*84.)*.04+gr*.022;
        float m=f+miolo-.068+dot(uv-.5,vec2(.42,.5))*.20, li=mix(.80,.495,e3);
        float L=max(c.r,max(c.g,c.b)), borda=smoothstep(li-.10,li,m), ma=smoothstep(li,li+.022,m);
        float fumo=smoothstep(.5,.78,fbm(q*.9+11.+v))*step(gr,.62); c*=1.-.44*fumo*w3;
        c=mix(c,c*vec3(.42,.1,.08),borda*(1.-ma)*step(gr,.72)*w3);
        vec3 fogo=mix(vec3(.075,.02,.015),vec3(.98,.89,.12),smoothstep(.14,.74,L)); fogo=mix(fogo,vec3(.93,.36,.10),(1.-smoothstep(li+.022,li+.075,m))*.75*smoothstep(.2,.7,L));
        c=mix(c,fogo,ma*w3);
      }

      // Breach: tudo escurece longe do clarão, com o grão da capa
      if(w4>.002){
        vec2 p=(uv-uC)*as*vec2(.86*max(1.,1.3/as.x),as.x<1.?1.4:1.02); float d=length(p)+(fbm(p*1.6+uT*.03)-.5)*.24;
        float luz=1.-smoothstep(.27,.94,d); luz*=luz*(3.-2.*luz)*.35+.65; c*=mix(1.,luz,w4); c+=(gr-.5)*.075*w4*(.35+luz);
      }

      // Blurryface: tinta líquida por cima de tudo
      if(w0>.002){
        float bo=min(min(P.x,as.x-P.x)*1.25,min((1.-P.y)*.82,P.y*1.5)), mancha=(.46*pow(smoothstep(.32,.86,fbm(P*2.5+3.)),1.5)*e0*(.12+.88*smoothstep(.26,.62,distance(P,uC*as)))-bo+.004)/.05;
        vec2 to=(vec2(n(P*8.),n(P*8.+31.))-.5)*.030+(vec2(n(P*27.),n(P*27.+17.))-.5)*.011; vec2 ui=uv+to/as;
        float F=max(texture2D(tI,ui).r,clamp(mancha+(n(P*21.)-.5)*.5*smoothstep(-.6,.3,mancha),0.,1.3)); F+=(n(P*60.)-.5)*.06*smoothstep(.1,.4,F);
        float gx=texture2D(tI,ui+vec2(uPx.x,0.)).r-texture2D(tI,ui-vec2(uPx.x,0.)).r, gy=texture2D(tI,ui+vec2(0.,uPx.y)).r-texture2D(tI,ui-vec2(0.,uPx.y)).r;
        float al=smoothstep(.40,.47,F), fundo=smoothstep(.42,.62,F); vec3 N=normalize(vec3(-gx,-gy,.42)); float br=pow(max(0.,dot(N,normalize(vec3(-.45,.72,.55)))),26.);
        vec3 ti=vec3(.032,.027,.030)+vec3(.62,.58,.58)*br*.42*step(.02,abs(gx)+abs(gy)); c=mix(c,mix(c*.3,ti,fundo),al*w0);
      }
      gl_FragColor=vec4(c,1.);
    }`;

  let simU, fimU;
  const quadro = (uniforms, fragmentShader) => { const c = new THREE.Scene(); c.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms, fragmentShader, vertexShader: VERT, depthTest: false, depthWrite: false }))); return c; };

  function iniciar(r) {
    R = r; cam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const alvo = () => new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, depthBuffer: false });
    a = alvo(); b = alvo();
    simU = { tP: { value: null }, uA: { value: new THREE.Vector2(1, 1) }, uG: { value: Array.from({ length: NG }, () => new THREE.Vector4()) }, uGr: { value: new Array(NG).fill(1) }, uNg: { value: 0 }, uDt: { value: 0 } };
    fimU = { tT: { value: null }, tI: { value: null }, uR: { value: new THREE.Vector2() }, uC: { value: risco.uCg.value }, uPx: { value: new THREE.Vector2() }, uT: { value: 0 }, uK: { value: .3 }, uGiro: { value: 0 }, w0: { value: 0 }, w2: { value: 0 }, w3: { value: 0 }, w4: { value: 0 }, e0: { value: 0 }, e3: { value: 0 } };
    simC = quadro(simU, SIM); fimC = quadro(fimU, FIM);
  }

  function medir(w, h) {
    W = w; H = h; asp = W / H; const d = R.getDrawingBufferSize(new THREE.Vector2());
    tela?.dispose(); tela = new THREE.FramebufferTexture(d.x, d.y); tela.minFilter = tela.magFilter = THREE.LinearFilter; tela.generateMipmaps = false;
    const e = Math.min(.6, 900 / W), x = Math.max(8, Math.round(W * e)), y = Math.max(8, Math.round(H * e)); a.setSize(x, y); b.setSize(x, y); limpar();
    fimU.tT.value = tela; fimU.uR.value.set(d.x, d.y); fimU.uPx.value.set(1.5 / x, 1.5 / y); simU.uA.value.set(asp, 1);
  }
  function limpar() { [a, b].forEach(q => { R.setRenderTarget(q); R.clear(); }); R.setRenderTarget(null); }

  /* ---------- Blurryface: gotas e pinceladas (medidas em alturas de tela, y para cima) ---------- */
  let gotas = [], pinceladas = [], proxGota = .3, mao = null, sujo = 0;
  const pinga = (x, y, r) => gotas.length < 16 && gotas.push({ x, y, r, v: sorte(.10, .34), f: Math.random() * 7, w: sorte(1.4, 3.2), d: sorte(-1, 1) });
  function mover(px, py) {
    const x = px / H, y = 1 - py / H, antes = mao; mao = { x, y }; if (calmo || !antes || peso[BL] < .25) return;
    const dx = x - antes.x, dy = y - antes.y, d = Math.hypot(dx, dy); if (d < .002 || d > .6) return;
    // um fio irregular liga as poças; a tinta engrossa e respinga conforme a mão corre
    if (Math.random() < .86) pinceladas.push([antes.x, antes.y, x, y, sorte(.0045, .0105)]);
    const p = Math.max(1, Math.min(5, Math.round(d / .022))); for (let i = 1; i <= p; i++) { if (Math.random() < .3) continue; const k = i / p, u = antes.x + dx * k + sorte(-.012, .012), v = antes.y + dy * k + sorte(-.012, .012); pinceladas.push([u, v, u + dx * .12, v + dy * .12, Math.pow(Math.random(), 1.7) * .034 + .006]); }
    const n = Math.random() < .55 ? 1 + (Math.random() * 2 | 0) : 0; for (let i = 0; i < n; i++) { const g = Math.random() * 6.3, l = sorte(.03, .08) + d * sorte(.2, 1.1); const u = x + Math.cos(g) * l, v = y + Math.sin(g) * l; pinceladas.push([u, v, u, v, sorte(.0025, .009)]); }
    if (Math.random() < .10) pinga(x + sorte(-.01, .01), y, sorte(.0035, .0075));
  }
  function escorrer(dt) {
    if (peso[BL] > .3 && !calmo) { proxGota -= dt; if (proxGota < 0) { pinga(sorte(.01, asp - .01), 1.02, Math.random() < .22 ? sorte(.0075, .011) : sorte(.0032, .0062)); proxGota = sorte(.28, .8); } }
    gotas = gotas.filter(g => {
      g.f += dt * g.w; const v = g.v * (.18 + 1.25 * Math.pow(Math.max(0, Math.sin(g.f)), 2)) * (1 + g.r * 45), x0 = g.x, y0 = g.y;
      g.y -= v * dt; g.x += Math.sin(g.f * .7) * g.d * .004 * dt * 10 * v; g.r -= v * dt * .0052;
      if (g.r < .0016 || g.y < -.04) return false; pinceladas.push([x0, y0, g.x, g.y, g.r]); return true;
    });
  }
  function carimbar(dt) {
    if (peso[BL] <= 0 && !pinceladas.length) { if (sujo) { limpar(); sujo = 0; gotas = []; } return; }
    sujo = 1; const n = Math.min(NG, pinceladas.length); for (let i = 0; i < n; i++) { const p = pinceladas[i]; simU.uG.value[i].set(p[0], p[1], p[2], p[3]); simU.uGr.value[i] = p[4]; } pinceladas.splice(0, n);
    simU.uNg.value = n; simU.uDt.value = dt; simU.tP.value = a.texture; R.setRenderTarget(b); R.render(simC, cam); R.setRenderTarget(null); [a, b] = [b, a];
  }

  /* ---------- Trench: respingos que caem, abrem e escorrem ---------- */
  const resp = Array.from({ length: NQ }, () => ({ idade: 99, x: 0, y: 0, r: 0 })); let proxResp = 0, cai = 0; const QUEDA = .28;
  const novoResp = (r, idade) => { cai++; r.x = ((cai * .618034 + .13) % 1) * asp; r.y = sorte(.36, .93); r.r = Math.pow(Math.random(), 1.4) * .105 + .055; if (asp < 1) r.r *= .74; r.idade = idade; };
  function quimica(dt) {
    const p = peso[TR]; if (p <= 0) proxResp = 0; if (p > .1) { proxResp -= dt; if (proxResp <= 0) { const r = resp.reduce((m, q) => q.idade > m.idade ? q : m); const livre = r.idade > 8.4; if (livre) novoResp(r, calmo ? 4.5 : -QUEDA); proxResp = calmo ? 0 : !livre ? .1 : tempo[TR] < .7 ? .16 : sorte(.6, 1.2); } }
    resp.forEach((r, i) => {
      if (!calmo || r.idade > 50) r.idade += dt; const u = risco.uQ.value[i], t = r.idade; if (t > 60 || p <= 0) { u.set(0, 0, 0, 0); if (p <= 0) r.idade = 99; return; }
      if (t < 0) { const q = (t + QUEDA) / QUEDA; u.set(r.x, 1.06 + (r.y - 1.06) * q * q, .020 * p, 0); return; }
      u.set(r.x, r.y - Math.min(.05, t * .003), Math.max(.02, r.r * (1 - Math.exp(-t * 6)) * (1 + Math.min(.3, t * .05))) * p * (1 - suave(6, 8.4, t)), 1 - Math.exp(-t * .75));
    });
  }

  /* ---------- quadro ---------- */
  function passo(dt, e) {
    rel += dt; const vis = (1 - suave(.08, .6, e.fila)) * (1 - suave(0, .55, e.ab));
    peso.forEach((_, i) => { const alvo = suave(0, 1, trava(1.3 - Math.abs(e.s - i) * 2.3)) * vis; peso[i] = alvo < .003 ? 0 : alvo; tempo[i] = peso[i] > .25 ? tempo[i] + dt : peso[i] === 0 ? 0 : tempo[i]; });
    if (e.centro) risco.uCg.value.copy(e.centro);
    escorrer(dt); carimbar(dt); quimica(dt);
    risco.uQm.value = peso[TR]; risco.uQt.value = calmo ? 0 : rel; risco.uLiso.value = peso[BR];
    const u = fimU; u.uT.value = calmo ? 3 : rel; u.w0.value = peso[BL]; u.w2.value = peso[SI]; u.w3.value = peso[CL]; u.w4.value = peso[BR];
    u.e0.value = calmo ? 1 : 1 - Math.exp(-tempo[BL] / 3.2); u.e3.value = calmo ? .72 : 1 - Math.exp(-tempo[CL] / 11);
    u.uK.value = .36 + (calmo ? 0 : Math.sin(rel * .55) * .04); u.uGiro.value = calmo ? .12 : Math.sin(rel * .31) * .34;
  }
  function pintar() {
    if (Math.max(peso[BL], peso[SI], peso[CL], peso[BR]) < .003) return;
    fimU.tI.value = a.texture; R.copyFramebufferToTexture(new THREE.Vector2(0, 0), tela); R.render(fimC, cam);
  }
  /* onde, na imagem original, está o ponto que a pessoa vê (para clicar através da lente) */
  function lente(x, y) {
    const w = peso[SI]; if (w < .01) return [x, y];
    const cx = risco.uCg.value.x, cy = risco.uCg.value.y, px = (x / W - cx) * asp, py = 1 - y / H - cy, m = Math.hypot(Math.max(cx, 1 - cx) * asp, Math.max(cy, 1 - cy)), r = Math.hypot(px, py) / m;
    const g = w * fimU.uGiro.value * r * r, c = Math.cos(g), s = Math.sin(g), k = fimU.uK.value * w, e = (1 - k) + k * 2.3 * r * r, qx = (c * px - s * py) * e, qy = (s * px + c * py) * e;
    return [(cx + qx / asp) * W, (1 - (cy + qy)) * H];
  }
  return { risco, iniciar, medir, passo, pintar, mover, lente, get pesos() { return peso.map(p => +p.toFixed(2)); } };
})();
