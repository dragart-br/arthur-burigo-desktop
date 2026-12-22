/* A linha de prensagem.
   Passada A: a fábrica em cinza, convertida em retícula de duas tintas.
   Passada B: discos e capas com luz e material de verdade, por cima.
   Depois disso, js/efeitos.js aplica o efeito de cada era.                  */
const Cena = (() => {
  if (!window.THREE) return null; // site.js mostra a versão plana
  const N = ERAS.filter(e => !e.fora).length, PASSO = 4.5, L = 3.2, TAN = Math.tan(17.5 * Math.PI / 180), TRILHO = 2.75;
  const calmo = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const trava = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
  const suave = (a, b, x) => { x = trava((x - a) / (b - a)); return x * x * (3 - 2 * x); };
  const mis = (a, b, k) => a + (b - a) * k;
  const ev = { impacto() {}, faixa() {}, apontar() {} };

  let R, cv, camA, camB, sA, sB, alvo, quad, uni, pecas = [], W = 1, H = 1, dpr = 1, ativo = false, rodando = false;
  let tAlvo = -1, t = -1, s = 0, sAnt = 0, fila = 1, velS = 0;
  let aberto = -1, abre = 0, abreAlvo = 0, ultimo = 0, discoAlvo = 0, disco = 0;
  const giro = { yaw: 0, pitch: 0, vy: 0, vp: 0, alvo: null, preso: false, parado: 0 };
  let area = { x: 0, y: 0, w: 1, h: 1 }, ponta = { x: 0, y: 0, sx: 0, sy: 0 }, sobre = -1, tremor = 0, desdeImpacto = 9, faixaSel = -1;
  let prensa, contador = [], engrenagens = [], fardos = [], correntes, vapores = [], roletes = [], luzPonta, sombraChao, sol;

  /* ---------- utilidades ---------- */
  const cinza = (v, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: new THREE.Color(v, v, v), roughness: .75, metalness: .1 }, extra));
  const telaTex = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = 4; return x; };
  const caixa = (w, h, d, m, x, y, z, pai) => { const o = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (pai || sA).add(o); return o; };
  const cano = (r, h, m, x, y, z, pai, r2 = r) => { const o = new THREE.Mesh(new THREE.CylinderGeometry(r2, r, h, 28), m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; (pai || sA).add(o); return o; };

  function engrenagem(r, dentes, x, y, z, sentido) {
    const f = new THREE.Shape(), n = dentes * 4;
    for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, k = (i % 4 === 1 || i % 4 === 2) ? r * 1.13 : r; f[i ? 'lineTo' : 'moveTo'](Math.cos(a) * k, Math.sin(a) * k); }
    for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3, h = new THREE.Path(); h.absarc(Math.cos(a) * r * .6, Math.sin(a) * r * .6, r * .2, 0, 7, true); f.holes.push(h); }
    const g = new THREE.Mesh(new THREE.ExtrudeGeometry(f, { depth: r * .22, bevelEnabled: true, bevelSize: .05, bevelThickness: .05, bevelSegments: 1 }), cinza(.34));
    g.position.set(x, y, z); g.castShadow = true; g.receiveShadow = true;
    const eixo = cano(r * .26, r * .5, cinza(.12), 0, 0, r * .15, g); eixo.rotation.x = Math.PI / 2;
    sA.add(g); engrenagens.push({ g, k: sentido / r });
  }

  /* ---------- fábrica ---------- */
  function fabrica() {
    sA = new THREE.Scene(); sA.background = new THREE.Color(.62, .62, .62); sA.fog = new THREE.Fog(new THREE.Color(.62, .62, .62), 15, 44);
    sA.add(new THREE.HemisphereLight(0xffffff, 0x777777, 1.15));
    sol = new THREE.DirectionalLight(0xffffff, 3.1); sol.position.set(-7, 11, 9); sol.castShadow = true;
    sol.shadow.mapSize.set(1024, 1024); Object.assign(sol.shadow.camera, { left: -13, right: 13, top: 11, bottom: -9, near: 1, far: 40 }); sol.shadow.bias = -.002; sA.add(sol);

    // parede de janelas
    const jan = telaTex(1024, 512, (g, w, h) => {
      const r = (() => { let q = 5; return () => (q = q * 16807 % 2147483647) / 2147483647; })();
      g.fillStyle = '#4b4b4b'; g.fillRect(0, 0, w, h);
      for (let b = 0; b < 5; b++) for (let i = 0; i < 6; i++) for (let j = 0; j < 7; j++) {
        const v = r() < .09 ? 70 : 190 + r() * 60 - j * 7; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(18 + b * 204 + i * 28.5, 26 + j * 42, 25, 38);
      }
      g.fillStyle = '#5c5c5c'; g.fillRect(0, 338, w, 174); g.fillStyle = '#484848'; for (let x = 0; x < w; x += 16) g.fillRect(x, 338, 6, 174);
    });
    const par = new THREE.Mesh(new THREE.PlaneGeometry(64, 32), new THREE.MeshBasicMaterial({ map: jan, fog: true })); par.position.set(0, 5.5, -15); sA.add(par);
    const chao = new THREE.Mesh(new THREE.PlaneGeometry(80, 40), cinza(.42)); chao.rotation.x = -Math.PI / 2; chao.position.set(0, -4.9, -4); chao.receiveShadow = true; sA.add(chao);
    for (let i = -7; i < 8; i++) { const f = caixa(1.1, .02, .5, cinza(i % 2 ? .02 : .95), i * 1.15, -4.88, 1.6); f.castShadow = false; }

    // prensa
    prensa = new THREE.Group(); prensa.position.z = -4.6; sA.add(prensa);
    const esc = cinza(.1), med = cinza(.3), cla = cinza(.62, { metalness: .3, roughness: .4 });
    caixa(10.4, 1.7, 3.2, esc, 0, -4.2, 0, prensa); caixa(7.6, .5, 2.6, med, 0, -3.1, .1, prensa);
    [-4.1, 4.1].forEach(x => { cano(.42, 9, cla, x, .8, .6, prensa); cano(.42, 9, cla, x, .8, -.8, prensa); [-2.4, 0, 2.4].forEach(y => cano(.56, .22, esc, x, y, .6, prensa)); });
    caixa(10.8, 2.1, 3, esc, 0, 5.3, 0, prensa);
    for (let i = -4; i <= 4; i++) { const p = cano(.15, .16, cla, i * 1.2, 4.62, 1.52, prensa); p.rotation.x = Math.PI / 2; }
    const embolo = new THREE.Group(); prensa.add(embolo); prensa.embolo = embolo;
    cano(.95, 7, cla, 0, 4.2, 0, embolo); cano(1.35, .5, esc, 0, 1.05, 0, embolo); cano(1.6, .3, med, 0, .7, 0, embolo);
    const zebra = telaTex(1024, 128, (g, w, h) => { g.fillStyle = '#f2f2f2'; g.fillRect(0, 0, w, h); g.fillStyle = '#0a0a0a'; for (let x = -128; x < w; x += 128) { g.beginPath(); g.moveTo(x, h); g.lineTo(x + 64, h); g.lineTo(x + 128, 0); g.lineTo(x + 64, 0); g.fill(); } });
    const placa = new THREE.Mesh(new THREE.BoxGeometry(7.4, .95, 2.7), [med, med, med, med, new THREE.MeshStandardMaterial({ map: zebra, roughness: .7 }), med]); placa.castShadow = placa.receiveShadow = true; embolo.add(placa);
    for (let i = 0; i < 5; i++) caixa(5.6 - i * .1, .09, 2, cinza(i % 2 ? .95 : .7), (i % 2) * .08, -2.8 + i * .09, .1, prensa);

    // contador de ano, tambores mecânicos
    const casa = new THREE.Group(); casa.position.set(-8.6, 2.25, -4.4); sA.add(casa); prensa.casa = casa;
    caixa(6.5, 3, 1.4, esc, 0, 0, -.9, casa); caixa(6.9, .42, 1.6, med, 0, 1.42, 0, casa); caixa(6.9, .42, 1.6, med, 0, -1.42, 0, casa);
    [-3.2, 3.2].forEach(x => caixa(.45, 3.2, 1.6, med, x, 0, 0, casa));
    [[-2.6, 5], [2.6, 5]].forEach(p => cano(.12, p[1], esc, p[0], 4, -.6, casa));
    const num = telaTex(2560, 336, (g, w, h) => {
      g.fillStyle = '#efefef'; g.fillRect(0, 0, w, h); g.fillStyle = '#0a0a0a'; g.font = '800 condensed 268px "Martian Mono", "Courier New", monospace'; g.textAlign = 'center'; g.textBaseline = 'middle';
      for (let d = 0; d < 10; d++) { g.save(); g.translate((d + .5) * w / 10, h / 2); g.rotate(Math.PI / 2); g.fillText(d, 0, 14); g.restore(); g.fillRect(d * w / 10 - 3, 0, 6, h); }
    });
    for (let i = 0; i < 4; i++) {
      const eixo = new THREE.Group(), cil = new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.4, 1.42, 60, 1, true), new THREE.MeshStandardMaterial({ map: num, roughness: .8 }));
      cil.rotation.z = Math.PI / 2; eixo.add(cil); eixo.position.set(-2.22 + i * 1.48, 0, -2.75); casa.add(eixo); contador.push(eixo);
    }

    engrenagem(2.7, 16, -5.6, -3.1, -7.4, 5.4); engrenagem(1.7, 11, -9.6, -3.4, -6, -5.4); engrenagem(2.9, 18, 8.2, -2, -7.6, -5.4); engrenagem(1.5, 10, 7, 3.6, -7.2, 5.4);

    // tubulação, alto-falantes, luminárias
    const tubo = cinza(.24, { metalness: .4, roughness: .45 });
    [[6.6, -7.8], [7.2, -8.4]].forEach(p => { const c = cano(.24, 60, tubo, 0, p[0] - 1.2, p[1]); c.rotation.z = Math.PI / 2; for (let x = -18; x < 20; x += 4) { const f = cano(.36, .2, esc, x, p[0] - 1.2, p[1]); f.rotation.z = Math.PI / 2; } });
    cano(.5, 16, tubo, 11.4, 1, -6.4); cano(.34, 16, tubo, 12.5, 1, -6); cano(.4, 16, tubo, -13.4, 1, -5.6);
    const poste = new THREE.Group(); poste.position.set(6.3, 0, -3.2); sA.add(poste); cano(.1, 12, esc, 0, 0, 0, poste);
    [[-.5, 2.6, -.5], [.5, 1.9, .5]].forEach(([x, y, r]) => { const h = cano(.62, .85, cinza(.5, { side: THREE.DoubleSide }), x, y, .45, poste, .12); h.rotation.set(-Math.PI / 2 + .35, 0, r); });
    [-9, 0, 9].forEach(x => { cano(.03, 4, esc, x, 7, -8.6); cano(.9, .5, esc, x, 4.9, -8.6, null, .2); const f = new THREE.Mesh(new THREE.ConeGeometry(3, 9, 32, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); f.position.set(x, .3, -8.6); sA.add(f); });

    // trilho aéreo e corrente
    caixa(70, .1, .62, esc, 0, TRILHO + .34, 0); caixa(70, .3, .12, med, 0, TRILHO + .16, 0); caixa(70, .08, .5, esc, 0, TRILHO, 0);
    for (let x = -18; x < 22; x += 6) caixa(.16, 6, .16, esc, x, TRILHO + 3.3, -.5);
    correntes = new THREE.InstancedMesh(new THREE.TorusGeometry(.11, .035, 6, 12), esc, 150); correntes.frustumCulled = false; sA.add(correntes);

    // esteira de fardos
    caixa(70, .22, 1.6, esc, 0, -4.05, -1.5); caixa(70, .4, .1, med, 0, -4.15, -.68);
    for (let x = -16; x < 18; x += 1.1) { const r = cano(.16, .1, cla, x, -4.15, -.6); r.rotation.x = Math.PI / 2; roletes.push(r); }
    for (let i = 0; i < 12; i++) {
      const g = new THREE.Group(), n = 2 + i % 3; for (let k = 0; k < n; k++) { const b = caixa(1.25 - (k % 2) * .06, .34, .95, cinza(.72 - (k % 2) * .16), (k % 2) * .05, -3.76 + k * .35, 0, g); b.rotation.y = (i * 7 % 5 - 2) * .03; }
      caixa(.12, n * .35 + .02, 1.02, esc, -.3, -3.93 + n * .175, 0, g); caixa(.12, n * .35 + .02, 1.02, esc, .32, -3.93 + n * .175, 0, g);
      g.position.z = -1.5; sA.add(g); fardos.push(g);
    }
    // guarda-corpo em primeiro plano
    caixa(60, .13, .13, esc, 0, -3.05, 3.6); caixa(60, .08, .08, esc, 0, -3.6, 3.6); for (let x = -15; x < 16; x += 2.4) caixa(.1, 2.4, .1, esc, x, -4.1, 3.6);

    const fum = telaTex(128, 128, (g, w) => { const q = g.createRadialGradient(w / 2, w / 2, 2, w / 2, w / 2, w / 2); q.addColorStop(0, 'rgba(255,255,255,.9)'); q.addColorStop(.5, 'rgba(255,255,255,.35)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, w, w); });
    for (let i = 0; i < 16; i++) { const v = new THREE.Sprite(new THREE.SpriteMaterial({ map: fum, transparent: true, depthWrite: false, opacity: 0 })); v.userData = { lado: i % 2 ? 1 : -1, a: (i * 0.618) % 1, b: (i * 0.37) % 1 }; sA.add(v); vapores.push(v); }
  }

  /* ---------- retícula ---------- */
  const FRAG = `
    precision highp float; uniform sampler2D tC; uniform vec2 uR; uniform float uCel,uD,uFlood,uSome,uIA,uIB; uniform vec2 uC;
    uniform vec3 pA,iA,jA,pB,iB,jB; float gInv; uniform vec4 uQ[9]; uniform float uQm,uQt,uLiso,uBl,uNoite; uniform vec2 uCv; uniform vec2 uCg; vec2 gDes=vec2(0.);
    float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    float rn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}
    vec2 ro(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
    float lu(vec2 f){vec3 c=texture2D(tC,clamp((f+gDes)/uR,.001,.999)).rgb;float l=pow(clamp(dot(c,vec3(.3,.59,.11)),0.,1.),.4545);
      l=clamp((l-.5)*1.18+.5,0.,1.); l=mix(l,1.-l,gInv); vec2 q=f/uR; float v=distance(q,uC); return mix(l,1.,uSome*(.96-.28*smoothstep(.45,1.,v)));}
    float po(vec2 f,float a,float c,vec2 o,float lo,float hi){vec2 p=ro(f+o,a)/c;vec2 id=floor(p)+.5;float l=mix(lu(ro(id*c,-a)-o),lu(f),.5);
      float k=1.-smoothstep(lo,hi,l);float r=sqrt(k)*.74;float w=.75/c;return smoothstep(r+w,r-w,length(p-id))*step(.015,k);}
    void main(){
      vec2 f=gl_FragCoord.xy; vec2 gp=ro(f,.785)/uCel; float pt=length(fract(gp)-.5);
      float d=length((f/uR-uC)*vec2(uR.x/uR.y,1.)); float e=uFlood*2.6;
      float q=step(d+pt*.22+h(floor(gp))*.05,e);
      vec3 P=mix(pA,pB,q),I=mix(iA,iB,q),J=mix(jA,jB,q); gInv=mix(uIA,uIB,q);
      float fld=0.,ms=0.;
      if(uQm>.003){ vec2 p=f/uR.y, pw=p+(vec2(rn(p*5.),rn(p*5.+9.))-.5)*.10+(vec2(rn(p*21.),rn(p*21.+4.))-.5)*.026;
        for(int i=0;i<9;i++){ vec4 k=uQ[i]; if(k.z<.0005) continue; vec2 w=pw-k.xy; if(w.y<0.) w.y/=1.+k.w*3.6*smoothstep(.45,.82,rn(vec2(p.x*19.,float(i)*7.+.5))); fld+=exp(-dot(w,w)/(k.z*k.z)); }
        ms=smoothstep(.34,.365,fld); gDes=vec2((rn(p*6.+uQt*.12)-.5)*.5,rn(vec2(p.x*26.,2.))*.9)*ms*.06*uR.y; }
      float k2=po(f,.26,uCel*1.12,vec2(3.,-2.)*uD,.2,.86);
      float k1=po(f,.785,uCel,vec2(0.),.1,.56);
      float s=1.-smoothstep(.09,.13,lu(f)); k1=max(k1,s);
      float g=h(floor(f/(1.4*uD))); k1*=1.-step(.985,g)*.8; k2*=1.-step(.94,h(floor(f/(1.8*uD))+7.))*.5;
      vec3 c=mix(P,J,k2*.88); c=mix(c,I,k1*.97); c+=(h(f)-.5)*.045;
      float bd=smoothstep(.10,.0,abs(d+pt*.22-e))*step(.001,uFlood)*step(uFlood,.999); c=mix(c,I,bd*.6*step(pt,.42));
      if(uQm>.003&&fld>.05){ // a tinta reage: a mancha vira negativo ácido, com borda queimada e bolhas
        float tn=smoothstep(.12,.9,c.g); vec3 osso=vec3(.95,.96,.74); vec3 dn=mix(vec3(.82,.90,.05),vec3(.07,.09,.04),tn);
        vec2 bq=f/(uCel*6.),bi=floor(bq); float br=h(bi+3.),bl=length(fract(bq)-.5-(vec2(h(bi),h(bi+1.7))-.5)*.5),rr=.08+.2*fract(br*7.+uQt*.09);
        dn=mix(dn,osso,smoothstep(.07,.02,abs(bl-rr))*step(.5,br)*smoothstep(.42,.9,fld)*.85);
        c=mix(c,osso,smoothstep(.08,.26,fld)*.42*(1.-ms)*step(h(floor(f/(1.6*uD))),.75)); c=mix(c,vec3(.07,.08,.03),smoothstep(.255,.33,fld)*(1.-ms)*.92);
        c=mix(c,dn,ms); c=mix(c,osso,ms*(1.-smoothstep(.375,.43,fld))); }
      if(uLiso>.003){ // Breach: luz contínua, sem pontos, como o desfoque da capa
        float tn=1.-smoothstep(.04,.92,lu(f)); vec3 cs=mix(P,I,tn*tn*.72); vec2 gd=(f/uR-uCg)*vec2(uR.x/uR.y,1.); float bz=rn(gd*2.3+uQt*.05)-.5;
        cs=mix(cs,I,exp(-dot(gd*vec2(1.2,.92),gd*vec2(1.2,.92))*(3.+bz*2.2))*.74); c=mix(c,cs,uLiso*.9); }
      if(uBl>.5&&q<.5){
        vec2 p=f/uR.y, as=vec2(uR.x/uR.y,1.); float L=lu(f)+(rn(p*52.)-.5)*.10+(rn(p*170.)-.5)*.09+(h(f)-.5)*.05;
        vec3 v=vec3(.045,.036,.038); v=mix(v,vec3(.275,.030,.040),smoothstep(.17,.25,L)); v=mix(v,vec3(.735,.085,.100),smoothstep(.45,.53,L)); v=mix(v,vec3(.870,.135,.140),smoothstep(.80,.88,L)*.85);
        float dv=length((f/uR-uCg)*as*vec2(.72,.95)); v*=.30+.70*(1.-smoothstep(.34,1.12,dv));
        vec2 gv=(f/uR-uCv)*as; float lz=exp(-pow(abs(gv.x)/(as.x*.40),3.)-pow(abs(gv.y)/(gv.y<0.?.165:.25),2.));
        vec3 no=v*(.10+.95*lz)+vec3(.50,.045,.055)*lz*.30; no=mix(vec3(.040,.032,.034),no,smoothstep(.0,.16,lz)*.9+.1);
        v=mix(v,no,uNoite); v+=(h(f+3.)-.5)*.035; c=mix(c,v,max(0.,1.-uSome)); }
      gl_FragColor=vec4(c,1.);
    }`;
  const rgb = hex => { const c = parseInt(hex.slice(1), 16); return new THREE.Vector3((c >> 16) / 255, (c >> 8 & 255) / 255, (c & 255) / 255); };
  const TINTAS = ERAS.map(e => ({ p: rgb(e.tinta.papel), i: rgb(e.tinta.ink), j: rgb(e.tinta.ink2), v: e.tinta.inv }));

  function impressora() {
    alvo = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType });
    uni = { tC: { value: alvo.texture }, uR: { value: new THREE.Vector2() }, uCel: { value: 6 }, uD: { value: 1 }, uFlood: { value: 0 }, uSome: { value: 0 }, uC: { value: new THREE.Vector2(.5, .4) }, uIA: { value: 0 }, uIB: { value: 0 }, uBl: { value: 0 }, uNoite: { value: 0 }, uCv: { value: new THREE.Vector2(.5, .57) } };
    Object.assign(uni, Efeitos.risco);
    ['pA', 'iA', 'jA', 'pB', 'iB', 'jB'].forEach(k => uni[k] = { value: new THREE.Vector3() });
    quad = { cena: new THREE.Scene(), cam: new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1) };
    quad.cena.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ uniforms: uni, fragmentShader: FRAG, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', depthTest: false, depthWrite: false })));
  }

  /* ---------- capas e discos ---------- */
  const VINIL_V = `varying vec2 vP; varying vec3 vV; varying mat3 vN; void main(){ vP=position.xy; vec4 m=modelViewMatrix*vec4(position,1.); vV=-m.xyz; vN=normalMatrix; gl_Position=projectionMatrix*m; }`;
  const VINIL_F = `
    precision highp float; varying vec2 vP; varying vec3 vV; varying mat3 vN; uniform vec3 c1,c2,cR; uniform sampler2D tR; uniform float uN,uSel,uPulso,uLado; uniform vec3 uLuz;
    float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
    float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){
      float r=length(vP)/1.5; vec2 d=normalize(vP+vec2(1e-5));
      vec3 V=normalize(vV); vec3 Nn=normalize(vN*vec3(0.,0.,1.)); if(dot(Nn,V)<0.) Nn=-Nn; vec3 rad=normalize(vN*vec3(d,0.)); vec3 T=cross(Nn,rad);
      float esp=0.; vec3 L1=normalize(uLuz), L2=normalize(vec3(-.6,.8,.7));
      vec3 H1=normalize(L1+V),H2=normalize(L2+V); float a=dot(T,H1),b=dot(T,H2);
      float A=pow(max(0.,1.-a*a),90.), B=pow(max(0.,1.-b*b),160.);
      vec3 c;
      if(r<.335){ vec2 uv=vP/(1.5*.335)*.5+.5; uv.x=mix(1.-uv.x,uv.x,uLado); c=texture2D(tR,uv).rgb; c+=pow(max(0.,dot(Nn,H1)),60.)*.14; if(r>.325) c*=.55; }
      else {
        float m=n(d*2.3+vec2(r*5.,9.-r*4.))*.65+n(vP*5.)*.35; c=mix(c1,c2,smoothstep(.56,.66,m));
        float u=(r-.40)/(.955-.40), g=.5+.5*sin(r*1500.); float faixa=0.;
        if(u>0.&&u<1.){ float k=u*uN, fr=fract(k); faixa=smoothstep(0.,.05,fr)*smoothstep(1.,.95,fr);
          float sel=step(abs(floor(k)-uSel),.1)*step(-.5,uSel); c=mix(c,cR,sel*(.62+.25*uPulso)*faixa); }
        c*=mix(.78,.9+.1*g,faixa); float mod_=mix(.35,.72+.28*n(vec2(r*260.,3.)),faixa);
        c+=(A*.62+B*.3)*mod_*(.75+c*.5); if(r>.985) c+=.12;
      }
      gl_FragColor=vec4(c,1.);
    }`;
  const VINIS = [['#141212', '#3a1214', '#ff3a42'], ['#f2d600', '#14160f', '#ffffff'], ['#38b3b1', '#f7a8cb', '#ffe04a'], ['#d9140d', '#ff5a3c', '#19e3e6'], ['#120506', '#8e2a21', '#ff6a58'], ['#a9cb38', '#ad2b98', '#f0ec43'], ['#eef2f5', '#c3ccd6', '#535c69']];

  function rotulo(i) {
    const t = ERAS[i].tinta, x = telaTex(640, 640, (g, w) => {
      if (Capas.rotulo[i]) { g.drawImage(Capas.rotulo[i], 0, 0, w, w); return; }
      g.scale(w / 512, w / 512); w = 512;
      g.fillStyle = t.inv ? '#e8212a' : t.papel; g.fillRect(0, 0, w, w); g.fillStyle = t.inv ? '#100607' : t.ink; g.textAlign = 'center'; g.textBaseline = 'middle';
      g.fillRect(0, 300, w, 10);
      const n = ERAS[i].nome.toUpperCase(); let q = 150; g.font = `800 condensed ${q}px "Martian Mono", "Courier New", monospace`; q = Math.min(120, q * 400 / g.measureText(n).width); g.font = `800 condensed ${q}px "Martian Mono", "Courier New", monospace`; g.fillText(n, w / 2, 160);
      g.font = '800 condensed 84px "Martian Mono", "Courier New", monospace'; g.fillText(ERAS[i].ano, w / 2, 368);
      g.font = '600 condensed 24px "Martian Mono", "Courier New", monospace'; g.fillText(ERAS[i].faixas.length + ' faixas', w / 2, 432);
    });
    x.colorSpace = THREE.NoColorSpace; x.anisotropy = 8; return x; // o vinil pinta direto em sRGB: as cores do logo saem fiéis
  }

  function capas() {
    sB = new THREE.Scene();
    // estúdio de reflexos: faixas de luz num quarto escuro
    const est = new THREE.Scene(); est.background = new THREE.Color(.16, .16, .17);
    [[-6, 4, 4, 2.2, 9, 7], [6, 2, 5, 1, 9, 5], [0, 8, 1, 10, 2, 5], [0, -7, 3, 9, 1, 1.4], [2.5, 0, 9, .8, 8, 3]].forEach(([x, y, z, w, h, f]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(f, f, f), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); est.add(m); });
    const pm = new THREE.PMREMGenerator(R); sB.environment = pm.fromScene(est, .02).texture; pm.dispose();
    sB.add(new THREE.AmbientLight(0xffffff, 1.7));
    const d = new THREE.DirectionalLight(0xffffff, 1.25); d.position.set(-4, 6, 9); sB.add(d);
    luzPonta = new THREE.PointLight(0xffffff, 0, 14, 1.6); sB.add(luzPonta);
    sombraChao = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, opacity: 0, map: telaTex(256, 256, (g, w) => { g.filter = 'blur(26px)'; g.fillStyle = '#000'; g.fillRect(58, 58, w - 116, w - 116); }) })); sombraChao.renderOrder = -1; sB.add(sombraChao);

    const rel = new THREE.CanvasTexture(Capas.relevo()), ferro = new THREE.MeshStandardMaterial({ color: 0x1a1a1c, metalness: .7, roughness: .4 });
    const face = c => { const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = R.capabilities.getMaxAnisotropy(); return x; };
    ERAS.forEach((e, i) => {
      const brilho = { value: -1 }, forca = { value: .8 };
      const papel = tex => { const m = new THREE.MeshPhysicalMaterial({ map: tex, bumpMap: rel, bumpScale: 1.4, roughness: .56, specularIntensity: .45, clearcoat: .2, clearcoatRoughness: .3, envMapIntensity: .13 });
        m.onBeforeCompile = sh => { sh.uniforms.uBr = brilho; sh.uniforms.uFo = forca; sh.uniforms.tRe = { value: rel };
          sh.fragmentShader = 'uniform float uBr,uFo; uniform sampler2D tRe;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
            { float q=vMapUv.x*.82+vMapUv.y*.42; float gr=texture2D(tRe,vMapUv*1.0).r; float b=smoothstep(.17,0.,abs(q-uBr)); float fi=smoothstep(.022,0.,abs(q-uBr-.215));
              totalEmissiveRadiance += (vec3(.95,.97,1.)*(b*b*.75+fi*.4))*uFo*(.55+gr*.9)*(.35+diffuseColor.rgb*.8); }`); }; return m; };
      const mf = papel(face(Capas.frente[i])), lat = new THREE.MeshStandardMaterial({ color: new THREE.Color(e.tinta.inv ? '#3a1012' : e.tinta.ink), roughness: .8 });
      const eixo = new THREE.Group(), corpo = new THREE.Group(), capa = new THREE.Mesh(new THREE.BoxGeometry(L, L, .075), [lat, lat, lat, lat, mf, mf]);
      capa.userData.i = i; corpo.add(capa); eixo.add(corpo); sB.add(eixo);
      // disco
      const v = VINIS[i].map(rgb), u = { c1: { value: v[0] }, c2: { value: v[1] }, cR: { value: v[2] }, tR: { value: rotulo(i) }, uN: { value: e.faixas.length }, uSel: { value: -1 }, uPulso: { value: 0 }, uLuz: { value: new THREE.Vector3(.5, .7, 1) } };
      const dg = new THREE.Group(), geo = new THREE.CircleGeometry(1.5, 96);
      [1, -1].forEach(l => { const m = new THREE.Mesh(geo, new THREE.ShaderMaterial({ uniforms: Object.assign({ uLado: { value: l > 0 ? 1 : 0 } }, u), vertexShader: VINIL_V, fragmentShader: VINIL_F, side: l > 0 ? THREE.FrontSide : THREE.BackSide })); m.position.z = l * .012; m.userData.disco = i; dg.add(m); });
      const aro = new THREE.Mesh(new THREE.CylinderGeometry(1.5, 1.5, .024, 96, 1, true), new THREE.MeshStandardMaterial({ color: new THREE.Color(VINIS[i][0]), roughness: .4 })); aro.rotation.x = Math.PI / 2; dg.add(aro); dg.visible = false; corpo.add(dg);
      // gancho e prendedor
      const gan = new THREE.Group(); const cb = new THREE.Mesh(new THREE.CylinderGeometry(.022, .022, 1, 8), ferro); gan.add(cb);
      const cl = new THREE.Mesh(new THREE.BoxGeometry(.72, .24, .16), ferro), cl2 = new THREE.Mesh(new THREE.CylinderGeometry(.06, .06, .8, 12), ferro); cl2.rotation.z = Math.PI / 2; gan.add(cl, cl2);
      const ro = new THREE.Mesh(new THREE.CylinderGeometry(.15, .15, .7, 20), ferro); ro.rotation.x = Math.PI / 2; const tr = new THREE.Group(); tr.add(ro); sB.add(tr); sB.add(gan);
      // procuração para a sombra na fábrica
      const pr = new THREE.Mesh(new THREE.BoxGeometry(L, L, .08), new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false })); pr.castShadow = true; sA.add(pr);
      pecas.push({ eixo, corpo, capa, dg, u, mf, gan, cb, cl, cl2, tr, pr, brilho, forca, lat, ang: 0, vel: 0, torce: 0, vTor: 0, x: 0, sobre: 0 });
    });
  }

  /* ---------- tamanho ---------- */
  const vit = { pe: false, sobe: 0, k: 1, passo: 1, comp: 1, y: 0 };
  let zc = 12, desl = [0, 0], folga = 1, somaQ = 0, contaQ = 0, voltou = false, cansou = false; const centro = new THREE.Vector3(), centroUV = new THREE.Vector2(.5, .5);
  function medir() {
    W = innerWidth; H = innerHeight; dpr = Math.max(.9, Math.min(devicePixelRatio || 1, W < 700 ? 1.6 : 1.75) * folga);
    R.setPixelRatio(dpr); R.setSize(W, H, false);
    alvo.setSize(Math.round(W * dpr * .75), Math.round(H * dpr * .75));
    uni.uR.value.set(W * dpr, H * dpr); uni.uD.value = dpr; uni.uCel.value = (W < 700 ? 3.5 : 4) * dpr;
    const largo = W >= 900 && W / H > 1.15;
    const f = Math.min(largo ? .44 : .4, (largo ? .3 : .6) * W / H);
    zc = L / (2 * TAN * f); desl = largo ? [.19, .0] : [0, W < 700 ? .13 : .1];
    [camA, camB].forEach(c => { c.aspect = W / H; c.far = 90; });
    prensa.casa.visible = largo; const aspL = TAN * 2 * (zc + 4.4) * W / H; prensa.casa.position.x = -(.5 + desl[0]) * aspL + 4.1 + (aspL - 20) * .06;
    prensa.casaY = TAN * (zc + 4.4) - 2.55;
    // abertura: discos em fila no centro; o texto começa abaixo deles, com a folga medida aqui
    const pe = W / H < .95, vH = 2 * TAN * zc, meio = pe ? .39 : .425;
    vit.pe = pe; vit.sobe = pe ? .31 : .17; vit.k = pe ? 1.04 : Math.min(.84, vH * W / H * .87 / (N * L * 1.1)); vit.passo = L * vit.k * 1.1;
    vit.comp = TRILHO - (.5 - vit.sobe - meio) * vH - L * vit.k / 2 + .06;
    const fim = H * meio + (L * vit.k / 2 * 1.07 + (pe ? 0 : .15)) / vH * H + Math.max(22, H * .038), sobra = H - 88 - fim, est = document.documentElement.style;
    est.setProperty('--vitrine', Math.round(fim) + 'px'); est.setProperty('--nome', Math.round(Math.max(40, Math.min(pe ? W * .8 / 3.83 : 112, sobra - (pe ? 104 : 72)))) + 'px'); uni.uCv.value.set(.5, 1 - meio);
    Efeitos.medir(W, H); pintar();
  }

  /* ---------- quadro ---------- */
  const eul = new THREE.Euler(), qA = new THREE.Quaternion(), qB = new THREE.Quaternion(), pA = new THREE.Vector3(), pB = new THREE.Vector3(), mat = new THREE.Matrix4(), raio = new THREE.Raycaster(), v2 = new THREE.Vector2();

  function tintas(k, fl) {
    const a = TINTAS[k], b = TINTAS[Math.min(N - 1, k + 1)];
    uni.pA.value.copy(a.p); uni.iA.value.copy(a.i); uni.jA.value.copy(a.j); uni.uIA.value = a.v;
    uni.pB.value.copy(b.p); uni.iB.value.copy(b.i); uni.jB.value.copy(b.j); uni.uIB.value = b.v; uni.uFlood.value = fl; uni.uBl.value = ERAS[k].slug === 'blurryface' ? 1 : 0; uni.uNoite.value = fila;
  }

  let relogio = 0, antes = 0, impAnt = null;
  function passo(dt) {
    relogio += dt;
    const kT = calmo ? 1 : 1 - Math.exp(-dt * 7);
    t += (tAlvo - t) * kT; if (Math.abs(tAlvo - t) < .0004) t = tAlvo;
    abre += (abreAlvo - abre) * (calmo ? 1 : 1 - Math.exp(-dt * 6)); if (Math.abs(abreAlvo - abre) < .001) abre = abreAlvo;
    if (abre === 0 && abreAlvo === 0) aberto = -1;
    disco += (discoAlvo - disco) * (calmo ? 1 : 1 - Math.exp(-dt * 5));
    ponta.sx += (ponta.x - ponta.sx) * .08; ponta.sy += (ponta.y - ponta.sy) * .08;

    const T = trava(t, 0, N - 1), k = Math.min(N - 2, Math.floor(T)), u = T - k;
    s = k + suave(.1, .86, u); fila = suave(0, 1, trava(-t, 0, 1));
    velS = (s - sAnt) / Math.max(dt, .001); sAnt = s;
    const ab = suave(0, 1, abre);

    // prensa: sobe durante o transporte e bate em u = .56
    const alt = suave(.02, .3, u) * (1 - Math.pow(trava((u - .47) / .09), 3)); prensa.embolo.position.y = mis(-1.95, 2.15, alt);
    const lado = k + (u > .56 ? 1 : 0); if (impAnt !== null && lado !== impAnt && Math.abs(t - tAlvo) < 2.5) { desdeImpacto = 0; if (!calmo) tremor = 1; ev.impacto(); } impAnt = lado;
    desdeImpacto += dt; tremor *= Math.exp(-dt * 7);
    if (aberto >= 0 && ab > .02) { const m = aberto; tintas(ab > .5 || Math.abs(m - s) < .5 ? m : lado, 0); if (m === N - 1) tintas(m, 0); }
    else tintas(k, u > .56 ? suave(.56, .97, u) * .999 + .001 : 0), u >= .97 && tintas(Math.min(N - 1, k + 1), 0);
    uni.uSome.value = ab * (aberto >= N ? 1.5 : 1); uni.uC.value.set(.5 + desl[0], .36);

    // tambores do ano
    const a0 = ERAS[k].ano, a1 = ERAS[Math.min(N - 1, k + 1)].ano, ea = suave(.3, .8, u);
    contador.forEach((g, i) => { const p = 10 ** (3 - i), d0 = Math.floor(a0 / p) % 10; let d1 = Math.floor(a1 / p) % 10; if (d1 < d0) d1 += 10; g.rotation.x = Math.PI * 2 * (mis(d0, d1, ea) + .5) / 10; });
    engrenagens.forEach(e => e.g.rotation.z = s * e.k * 1.3 + (calmo ? 0 : relogio * .05 * Math.sign(e.k)));
    for (let i = 0; i < 150; i++) { const x = ((i * .26 - s * PASSO) % 39 + 39) % 39 - 19.5; mat.makeRotationY(i % 2 ? Math.PI / 2 : 0); mat.setPosition(x, TRILHO - .1, .18); correntes.setMatrixAt(i, mat); } correntes.instanceMatrix.needsUpdate = true;
    fardos.forEach((g, i) => g.position.x = ((i * 3 + s * 5) % 36 + 36) % 36 - 18); roletes.forEach(r => r.rotation.y = s * 6);
    vapores.forEach(v => { const q = v.userData, z = desdeImpacto, l = trava(z / 1.5), amb = calmo ? .12 : .16; v.position.set(q.lado * (3 + l * (2.6 + q.a * 2) + q.b), -2.7 + l * (1.2 + q.a * 2.4) + q.b, -2.9 + q.a * .8); v.scale.setScalar(1.2 + l * 3.4 + q.b); v.material.opacity = z < 1.5 ? (1 - l) * .95 : amb * (calmo ? .5 : .5 + .5 * Math.sin(relogio * .8 + q.a * 9)); });

    // câmeras
    const tr = tremor * .09, px = calmo ? 0 : ponta.sx * .45 * (1 - ab), py = calmo ? 0 : ponta.sy * -.22 * (1 - ab);
    [camA, camB].forEach(c => { c.position.set(px + (Math.random() - .5) * tr, py + (Math.random() - .5) * tr, zc); c.setViewOffset(W, H, -desl[0] * W * (1 - fila) * (1 - ab), mis(desl[1], vit.sobe, fila) * H * (1 - ab), W, H); });

    prensa.casa.position.y = prensa.casaY + fila * 7;

    // capas penduradas
    const largo = desl[0] > 0;
    pecas.forEach((p, i) => {
      if (i >= N && i !== aberto) { p.eixo.visible = p.tr.visible = p.gan.visible = p.pr.visible = false; return; }
      const dl = i - s, xl = dl * PASSO * (dl < 0 && largo ? 1 + .8 * suave(0, 1, -dl) : 1), m = i - (N - 1) / 2, xq = vit.pe ? -1.55 + i * .78 : m * vit.passo;
      let x = mis(xl, xq, fila), yaw = mis(0, vit.pe ? .95 : -m * .17, fila);
      const perto = Math.abs(xl) < .6 && fila < .3;
      if (!p.pronta) { p.x = x; p.pronta = true; }
      if (!calmo) {
        const ac = trava((x - p.x) / Math.max(dt, .001), -14, 14); p.vel += (-38 * p.ang - 3.2 * p.vel - (ac - (p.ac || 0)) * 1.15) * dt; p.ac = ac; p.ang = trava(p.ang + p.vel * dt, -.5, .5);
        p.torce += (((sobre === i ? .32 : 0) + (perto ? ponta.sx * .2 : 0) + Math.sin(relogio * .7 + i) * .035 - p.torce)) * (1 - Math.exp(-dt * 5));
      }
      p.x = x;
      const some = aberto >= 0 ? ab : 0, foge = i === aberto ? 0 : Math.sign(i - aberto || 1) * some * 10;
      const cx = x + foge, comp = mis(1.02, vit.comp + (vit.pe ? 0 : (i % 2 ? .13 : -.05)), fila), subir = some * 5, esc = mis(mis(1, vit.k, fila), 1, i === aberto ? ab : 0);
      p.tr.position.set(cx, TRILHO + .02 + subir, 0); p.tr.rotation.z = -cx * 3;
      p.gan.position.set(cx, TRILHO + subir, 0); eul.set(0, 0, p.ang); p.gan.quaternion.setFromEuler(eul); p.cb.scale.y = comp; p.cb.position.y = -comp / 2; p.cl.position.y = p.cl2.position.y = -comp; p.cl2.position.y += .13; p.cl.rotation.y = p.cl2.rotation.x = yaw + p.torce;
      const r = comp + L * esc / 2 - .06; p.eixo.scale.setScalar(esc); p.pr.scale.setScalar(esc); p.cl.scale.setScalar(esc); p.cl2.scale.setScalar(esc);
      pA.set((i === aberto ? trava(cx, -11, 11) : cx) + Math.sin(p.ang) * r, TRILHO - Math.cos(p.ang) * r + (i === aberto ? 0 : subir), vit.pe ? 0 : m * m * .1 * fila); eul.set(sobre === i ? -.05 : 0, yaw + p.torce, p.ang, 'ZYX'); qA.setFromEuler(eul);
      p.tr.visible = p.gan.visible = Math.abs(cx) < 16; p.eixo.visible = p.tr.visible || i === aberto; p.pr.visible = Math.abs(cx) < 7 && some < .3;
      if (i === aberto && ab > 0) {
        const out = disco * ab, fh = Math.min(area.h * .74 / H, area.w * .84 / (H * (1 + .66 * disco))), d = L / (2 * TAN * fh), vh = 2 * TAN * d;
        pB.set((((area.x + area.w / 2) / W) - .5) * vh * W / H, -(((area.y + area.h / 2) / H) - .5) * vh, zc - d);
        eul.set(giro.pitch, giro.yaw, 0, 'XYZ'); qB.setFromEuler(eul);
        pA.lerp(pB, ab); qA.slerp(qB, ab);
        const deslx = -1.03 * out; p.corpo.position.x = deslx; p.dg.visible = out > .004; p.dg.position.x = out * 2.16; p.dg.rotation.z = calmo ? 0 : -relogio * 1.1 * out;
        sombraChao.position.set(pB.x + .16 + 0 * deslx, pB.y - .34, pB.z - 1.1); sombraChao.scale.set(L * (1.32 + disco * .76) * mis(.45, 1, Math.abs(Math.cos(giro.yaw))), L * 1.32, 1); sombraChao.material.opacity = .42 * ab;
        luzPonta.position.set(pB.x + ponta.x * 2.6, pB.y - ponta.y * 2.2, pB.z + 2.3); luzPonta.intensity = 1.7 * ab; p.u.uLuz.value.set(ponta.x * 1.4 + .2, -ponta.y * 1.2 + .5, .9);
        p.u.uSel.value = faixaSel; p.u.uPulso.value = .5 + .5 * Math.sin(relogio * 6);
      } else { p.corpo.position.x = 0; p.dg.visible = false; }
      p.eixo.position.copy(pA); p.eixo.quaternion.copy(qA); p.pr.position.copy(pA); p.pr.quaternion.copy(qA);
      if (p.brilho.value > -.9) { p.brilho.value += dt * 1.15; if (p.brilho.value > 1.7) p.brilho.value = -1; }
    });
    if (aberto < 0) { sombraChao.material.opacity = 0; luzPonta.intensity = 0; }
    camB.updateMatrixWorld(); centro.set(0, TRILHO - 1.02 - L / 2 + .06, 0).project(camB); centroUV.set(centro.x * .5 + .5, centro.y * .5 + .5);
    Efeitos.passo(dt, { s, fila, ab, centro: centroUV });

    // giro com inércia
    if (aberto >= 0) {
      if (giro.alvo !== null) { const d = giro.alvo - giro.yaw; giro.vy += (d * 46 - giro.vy * 11) * dt; giro.pitch += (0 - giro.pitch) * .1; giro.yaw += giro.vy * dt; if (Math.abs(d) < .003 && Math.abs(giro.vy) < .02 || calmo) { giro.yaw = giro.alvo; giro.alvo = null; giro.vy = 0; } }
      else if (!giro.preso) { giro.yaw += giro.vy * dt; giro.pitch = trava(giro.pitch + giro.vp * dt, -1.2, 1.2); const a = Math.exp(-dt * 2.1); giro.vy *= a; giro.vp *= a; giro.parado += dt; if (giro.parado > 1.6 && !calmo) { const base = Math.round(giro.yaw / Math.PI) * Math.PI + Math.sin(relogio * .7) * .13; giro.yaw += (base - giro.yaw) * dt * 1.2; giro.pitch += (Math.sin(relogio * .5) * .05 - giro.pitch) * dt * 1.2; } }
    }
  }

  function pintar() {
    if (!R) return;
    R.setRenderTarget(alvo); R.clear(); R.render(sA, camA); R.setRenderTarget(null); R.clear(); R.render(quad.cena, quad.cam); R.clearDepth(); R.render(sB, camB); Efeitos.pintar();
  }
  let pedido = 0;
  function quadro(ts) {
    if (!rodando) return; pedido = requestAnimationFrame(quadro);
    const real = ts - antes, dt = Math.min(.05, Math.max(.001, real / 1000 || .016)); antes = ts;
    // aparelho lento: baixa a resolução; se sobrar fôlego, devolve. Ignora aba em segundo plano (quadros muito espaçados)
    if (real > 3 && real < 70 && document.hasFocus()) { somaQ += real; if (++contaQ >= 90) { const m = somaQ / contaQ; somaQ = contaQ = 0; const nova = m > 30 ? Math.max(.55, folga * .84) : m < 17.5 && folga < 1 && !cansou ? Math.min(1, folga / .84) : folga; if (nova !== folga) { if (nova < folga && voltou) cansou = true; voltou = nova > folga; folga = nova; medir(); } } } else if (real >= 70) somaQ = contaQ = 0; passo(dt); pintar();
  }
  function ligar(v) { ativo = v; const deve = (ativo || abreAlvo > 0 || abre > .001) && !document.hidden; if (deve && !rodando) { rodando = true; antes = performance.now(); cancelAnimationFrame(pedido); pedido = requestAnimationFrame(quadro); } else if (!deve) { rodando = false; cancelAnimationFrame(pedido); } }

  const mira = (x, y) => { v2.set(x / W * 2 - 1, -(y / H) * 2 + 1); raio.setFromCamera(v2, camB); };
  function qualCapa(x, y) { if (!R || abreAlvo) return -1; [x, y] = Efeitos.lente(x, y); mira(x, y); const a = raio.intersectObjects(pecas.filter(p => p.eixo.visible).map(p => p.capa))[0]; return a ? a.object.userData.i : -1; }
  function qualFaixa(x, y) {
    if (aberto < 0 || disco < .5) return -1; mira(x, y); const p = pecas[aberto], a = raio.intersectObjects([p.capa, ...p.dg.children.slice(0, 2)])[0];
    if (!a || a.object.userData.disco === undefined) return -1; const l = a.object.worldToLocal(a.point.clone()), u = (Math.hypot(l.x, l.y) / 1.5 - .4) / .555; return u > 0 && u < 1 ? Math.floor(u * ERAS[aberto].faixas.length) : -1;
  }
  const varrer = i => { if (pecas[i] && !calmo) pecas[i].brilho.value = -.35; };

  return {
    ev, qualCapa, qualFaixa, varrer,
    iniciar(canvas) {
      cv = canvas;
      R = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
      R.autoClear = false; R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.NoToneMapping;
      camA = new THREE.PerspectiveCamera(35, 1, .1, 90); camB = new THREE.PerspectiveCamera(35, 1, .1, 90);
      impressora(); fabrica(); capas(); Efeitos.iniciar(R); medir(); passo(.016); pintar();
      addEventListener('resize', medir); document.addEventListener('visibilitychange', () => ligar(ativo));
      Capas.aoMudar(i => { pecas[i].mf.map.image = Capas.frente[i]; pecas[i].mf.map.needsUpdate = true; varrer(i); });
    },
    ligar, area: a => area = a,
    progresso(v, ja) { tAlvo = v; if (ja) { t = v; } },
    ponteiro(x, y) { Efeitos.mover(x, y); ponta.x = x / W * 2 - 1; ponta.y = y / H * 2 - 1; },
    apontar(i) { if (i !== sobre) { sobre = i; if (i >= 0) varrer(i); } },
    abrir(i) { aberto = i; abreAlvo = 1; discoAlvo = 0; disco = 0; faixaSel = -1; Object.assign(giro, { yaw: -.75, pitch: .12, vy: 0, vp: 0, alvo: 0, preso: false, parado: 0 }); sobre = -1; ligar(ativo); setTimeout(() => varrer(i), 480); },
    trocarAberto(i) { aberto = i; disco = 0; faixaSel = -1; Object.assign(giro, { yaw: -.9, pitch: 0, vy: 0, alvo: 0, parado: 0 }); setTimeout(() => varrer(i), 260); },
    fechar() { abreAlvo = 0; discoAlvo = 0; giro.alvo = Math.round(giro.yaw / (2 * Math.PI)) * 2 * Math.PI; setTimeout(() => ligar(ativo), 1600); },
    disco(v) { discoAlvo = v ? 1 : 0; }, faixa(i) { faixaSel = i; },
    virar() { giro.alvo = (Math.round((giro.alvo ?? giro.yaw) / Math.PI) + 1) * Math.PI; giro.parado = 0; varrer(aberto); },
    segurar(v) { giro.preso = v; giro.alvo = null; giro.parado = 0; if (v) giro.vy = giro.vp = 0; },
    girar(dx, dy, dt) { const a = dx * .0085, b = dy * .0065; giro.yaw += a; giro.pitch = trava(giro.pitch + b, -1.2, 1.2); giro.vy = mis(giro.vy, a / dt, .5); giro.vp = mis(giro.vp, b / dt, .5); giro.parado = 0; },
    empurrar(y, p) { giro.alvo = null; giro.vy += y; giro.vp += p; giro.parado = 0; },
    get estado() { return { t, s, aberto, abre }; },
    /* para testes: avança a simulação sem depender do relógio do navegador */
    simular(seg) { for (let i = 0; i < seg * 60; i++) passo(1 / 60); pintar(); }
  };
})();
