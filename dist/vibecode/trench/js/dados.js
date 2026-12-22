/* Dados do dossiê discografia-twenty-one-pilots.md
   Marcações dentro dos textos:
     <f>...</f>  = interpretação ou levantamento de fãs   ([fã] no dossiê)
     <c>...</c>  = ainda sem fonte aberta                 ([conferir] no dossiê)

   `capa` (frente e verso) e `rotulo` (centro do vinil) apontam para as imagens
   embutidas em js/fotos.js.                                                  */

const YT = id => 'https://www.youtube.com/watch?v=' + id;

const ERAS = [
  {
    slug: 'blurryface', nome: 'Blurryface', ano: 2015, data: '17 de maio de 2015',
    pico: 'nº 1 nos EUA', dur: '52:23', capa: FOTOS['blurryface'], rotulo: ROTULOS['blurryface'],
    tinta: { papel: '#f7f3ee', ink: '#0d0b0b', ink2: '#dd1f26', acento: '#dd1f26', inv: 0 },
    paleta: [['Vermelho', '#dd1f26'], ['Preto', '#0d0b0b'], ['Branco', '#ffffff']],
    notaCor: 'Brandon Rike descreveu o vermelho como cor de paixão, violência e raiva. Códigos aproximados.',
    resumo: 'Primeiro nº 1 da banda nos EUA. Em 2018, virou o primeiro álbum (fora coletâneas) com todas as faixas certificadas ouro.',
    ficha: [
      ['Conceito', 'Blurryface reúne as inseguranças de Tyler e de quem ouve.'],
      ['Na música', '<f>A voz grave e distorcida costuma ser o próprio Blurryface.</f>'],
      ['Simbologia', 'Tinta preta em Tyler, sombra vermelha nos olhos de Josh, gorro vermelho e círculos. Os nove bispos foram depois associados a músicas deste álbum.'],
      ['Personagem', 'Blurryface.'],
      ['Capa', 'Design de Brandon Rike. Nove círculos com estampas diferentes sobre fundo preto, dois deles em vermelho.'],
      ['Tipografia', 'Provavelmente Futura Book, com o nome do álbum riscado.']
    ],
    faixas: [['Heavydirtysoul', 'r_9Kf0D5BTs'], ['Stressed Out', 'pXRviuL6vMY'], ['Ride', 'Pw-0pbY9JeU'], ['Fairly Local', 'HDI9inno86U'], ['Tear in My Heart', 'nky4me4NP70'], ['Lane Boy', 'ywvRgGAd2XI'], ['The Judge', 'PbP-aIe51Ek'], ['Doubt', 'F-C81j75Rmk'], ['Polarize', 'MiPBQJq49xk'], ["We Don't Believe What's on TV", 'zZEumf7RowI'], ['Message Man', 'iE_54CU7Fxk'], ['Hometown', 'pJtlLzsDICo'], ['Not Today', 'yqem6k_3pZ8'], ['Goner', '3J5mE-J1WLk']]
  },
  {
    slug: 'trench', nome: 'Trench', ano: 2018, data: '5 de outubro de 2018',
    pico: 'nº 2 nos EUA', dur: '56:04', selo: 'Fueled by Ramen', capa: FOTOS['trench'], rotulo: ROTULOS['trench'],
    tinta: { papel: '#fce300', ink: '#14160f', ink2: '#5c6b2f', acento: '#2f3b2a', inv: 0 },
    paleta: [['Amarelo', '#fce300'], ['Preto', '#14160f'], ['Verde-escuro', '#2f3b2a']],
    notaCor: '<f>O amarelo #FCE300 vem de um levantamento de fãs.</f>',
    resumo: 'Trench é o espaço entre a prisão (Dema) e a liberdade. O mundo foi criado antes das músicas.',
    ficha: [
      ['Coautoria', '<c>Escrito com Paul Meany, do Mutemath.</c>'],
      ['Temas', 'Saúde mental, suicídio e a crítica à sua glorificação, lealdade, luto e crise de fé.'],
      ['Simbologia', 'Fita amarela, macacão, flores amarelas, abutre, tochas, bússola, mantos vermelhos e o site dmaorg.info, com as cartas de Clancy.'],
      ['Mascotes oficiais', 'Ned, do clipe de “Chlorine”, ligado à criatividade, e o abutre.'],
      ['Tipografia', 'Compacta Black no nome do álbum, base em Eurostile Bold Extended #2 no nome da banda e VCR OSD Mono na lista de faixas.']
    ],
    faixas: [['Jumpsuit', 'UOUBW8bkjQ4'], ['Levitate', 'uv_1AKKKJnk'], ['Morph', 'OmL9TqTFIAc'], ['My Blood', '8mn-FFjIbo8'], ['Chlorine', 'eJnQBXmZ7Ek'], ['Smithereens', 'v8GwUos_Mtw'], ['Neon Gravestones', '5MeQ9rA2Ifg'], ['The Hype', 'Io2hbcrAYBw'], ['Nico and the Niners', 'hMAPyGoqQVw'], ['Cut My Lip', 'iRwXUzHpHIc'], ['Bandito', 'VQHTROo0S8E'], ['Pet Cheetah', 'VGMmSOsNAdc'], ['Legend', 'f3bzqzspXPI'], ['Leave the City', 'zDktApy8Sn0']]
  },
  {
    slug: 'scaled-and-icy', nome: 'Scaled and Icy', ano: 2021, data: '21 de maio de 2021',
    pico: 'nº 3 nos EUA', dur: '37:42', capa: FOTOS['scaled-and-icy'], rotulo: ROTULOS['scaled-and-icy'],
    tinta: { papel: '#f7a8cb', ink: '#0b4650', ink2: '#38b3b1', acento: '#ffe04a', inv: 0 },
    paleta: [['Rosa', '#f7a8cb'], ['Azul-petróleo claro', '#38b3b1'], ['Amarelo', '#ffe04a']],
    notaCor: 'Cores descritas no dossiê. Os códigos são aproximações deste zine.',
    resumo: 'Pop colorido que, dentro da história, é propaganda de Dema. Feito em grande parte no estúdio caseiro de Tyler durante a pandemia.',
    ficha: [
      ['Título com dois sentidos', 'Contração de “scaled back and isolated” (reduzido e isolado) e anagrama de “Clancy is dead”.'],
      ['Pista', 'O single “Christmas Saves the Year” (2020) já trazia a pista na capa.'],
      ['Simbologia', 'Dragão, ψ, submarino, programa de TV falso e escamas.'],
      ['Mascote oficial', 'Trash, o dragão. Para Tyler, representa inspiração, medo e magia. O desenho parte de uma ilustração em domínio público de Walter Crane.'],
      ['Capa', 'Dragão azul-petróleo cuspindo fogo amarelo sobre fundo rosa, com ψ no canto superior direito. Design de Brandon Rike.'],
      ['Tipografia', 'Mistura de Tenebras e Monarch, com letras modificadas, segundo resposta de Rike relatada no DaFont. O vídeo com letra de “Formidable” usa Roxborough.']
    ],
    faixas: [['Good Day', 'uSnpObUx71Q'], ['Choker', '2sBRnnnZyFw'], ['Shy Away', '3sO-Y1Zbft4'], ['The Outside', 'eNcvblM8-_o'], ['Saturday', 'FiXVRdotCEk'], ['Never Take It', 'h3qm1wwkZ48'], ['Mulberry Street', 'uBcWM0sXdgk'], ['Formidable', 'jek7Wy2VA2s'], ['Bounce Man', 'MAZo87a-Wqo'], ['No Chances', '8_tMRvpzDVc'], ['Redecorate', '6_GCsQRS3kM']]
  },
  {
    slug: 'clancy', nome: 'Clancy', ano: 2024, data: '24 de maio de 2024',
    pico: 'nº 3 nos EUA', dur: '47:18', capa: FOTOS['clancy'], rotulo: ROTULOS['clancy'],
    tinta: { papel: '#f3261c', ink: '#120404', ink2: '#8f0d0a', acento: '#19e3e6', inv: 0 },
    paleta: [['Vermelho', '#ff0000'], ['Ciano', '#00ffff'], ['Amarelo das flores', '#ffd60a']],
    notaCor: '<f>Fãs registram #FF0000 e #00FFFF.</f> O amarelo é aproximação deste zine.',
    resumo: 'Clancy volta ao continente para libertar Dema. É o primeiro dos dois discos que encerram a história, e todas as faixas têm clipe.',
    ficha: [
      ['Estreia', '143 mil unidades nos EUA, a maior semana de um álbum de rock em 2024 até então.'],
      ['Temas', 'Recaída, ansiedade, vício, amor e persistência.'],
      ['Simbologia', 'Fita vermelha, inclusive sobre os olhos, máscara, tocha, chifres de Ned, flores amarelas e mantos.'],
      ['Personagens', 'Clancy e o Torchbearer. Não há mascote animal novo.'],
      ['Tipografia', 'Não identificada nas fontes consultadas.']
    ],
    faixas: [['Overcompensate', '53tgVlXBZVg'], ['Next Semester', 'a5i-KdUQ47o'], ['Backslide', 'YAmLMohrus4'], ['Midwest Indigo', 'mREOvIgImmo'], ['Routines in the Night', 'AupwoN8QvbU'], ['Vignette', 'eoEKwwbPfvc'], ["The Craving (Jenna's Version)", 'yN6OQncqqI0'], ['Lavish', 'flYgpeWsC2E'], ['Navigating', '07YtBj3BEBQ'], ['Snap Back', 'eZptwvjKjk4'], ['Oldies Station', 'fBE_2sHDt4E'], ['At the Risk of Feeling Dumb', 'TnoWOgAD054'], ['Paladin Strait', 'mix9YfaaNa0']]
  },
  {
    slug: 'breach', nome: 'Breach', ano: 2025, data: '12 de setembro de 2025',
    pico: 'nº 1 nos EUA', dur: '47:23', capa: FOTOS['breach'], rotulo: ROTULOS['breach'],
    tinta: { papel: '#100607', ink: '#e34a3c', ink2: '#6c2b25', acento: '#e34a3c', inv: 1 },
    paleta: [['Vermelho', '#e34a3c'], ['Preto', '#100607']],
    notaCor: 'O vermelho foi medido na própria capa. O preto é aproximação deste zine.',
    resumo: 'Segundo nº 1 da banda nos EUA. O título fala da invasão de Dema e da quebra de confiança com os fãs, já que Clancy tinha sido anunciado como o fim.',
    ficha: [
      ['Estreia', '200 mil unidades. Teve a maior semana de vendas em vinil de um álbum de rock desde 1991.'],
      ['Temas', 'Ciclos, medo como combustível, luto e aceitação.'],
      ['Simbologia', 'Manto vermelho, muralhas da cidade e loop com Blurryface. “Intentions” usa instrumental invertido.'],
      ['Destaque', '“Drum Show” traz Josh cantando.'],
      ['Personagens', 'Clancy, Nico e o Torchbearer. Não há mascote animal novo.'],
      ['Capa', 'A dupla de preto, em estilo que lembra MS Paint. Um jornal universitário notou que ela forma uma caveira quando vista desfocada.'],
      ['Tipografia', 'Não identificada nas fontes consultadas.']
    ],
    bonus: [['Drag Path', 'm0BFZkPsoWY', 'Digital Remains. Chegou ao streaming em 17/02/2026, em versão reduzida, depois de viralizar no TikTok.']],
    faixas: [['City Walls', '5Ozjel72yjQ'], ['RAWFEAR', 'xHimP0uwink'], ['Drum Show', '5dA094oAy-g'], ['Garbage', 'tdFNA7YBM4c'], ['The Contract', 'QZfH7cFp3Ys'], ['Downstairs', 'U4gmnQS1als'], ['Robot Voices', 'o-LPIqIGuH0'], ['Center Mass', 'PAbv0MXFYgE'], ['Cottonwood', 'T0wdtnkPQyo'], ['One Way', 'lbcpWOiwk5E'], ['Days Lie Dormant', 'hfbRtM_CDdc'], ['Tally', 'mbXvhmGwumw'], ['Intentions', 'oY3BRnxn6Yk']]
  },
  /* fora da lore: não entram na esteira do começo nem na volta da história */
  {
    slug: 'twenty-one-pilots', fora: true, nome: 'Twenty One Pilots', ano: 2009, data: '29 de dezembro de 2009',
    pico: 'nº 139 nos EUA', dur: '62:08', selo: 'Independente', capa: FOTOS['twenty-one-pilots'], rotulo: ROTULOS['twenty-one-pilots'],
    tinta: { papel: '#fbfaf3', ink: '#17131c', ink2: '#a9cb38', acento: '#ad2b98', inv: 0 },
    paleta: [['Limão', '#a9cb38'], ['Roxo', '#ad2b98'], ['Azul', '#096fad'], ['Coral', '#ec5447'], ['Verde', '#27b579']],
    notaCor: 'Cores medidas na gosma que escorre pela capa.',
    resumo: 'Gravado no estúdio caseiro de Tyler. É o único álbum com a formação original de trio.',
    ficha: [
      ['Temas', '<c>Fé, dúvida, solidão, amizade e saúde mental.</c>'],
      ['Simbologia', 'Ainda não há história conectada. <f>A tocha do título da faixa 11 é lida como antecipação do Torchbearer.</f>'],
      ['Capa', 'Ilustração de John Rettstatt, amigo de Tyler.'],
      ['Rótulo do vinil', 'Aqui, uma arte de fã de AbbyAArts.'],
      ['Tipografia', 'Não identificada.']
    ],
    faixas: [["Implicit Demand for Proof", 'hIlR7d7TzVg'], ["Fall Away", 'gxC5Dvqbcoc'], ["The Pantaloon", 'ycKEsJtlcEE'], ["Addict with a Pen", 'GILJrPA4r6M'], ["Friend, Please", 'QzL5Pp7z6BY'], ["March to the Sea", 'Bu9eqN8mrWw'], ["Johnny Boy", 'Z9ssOeR_c98'], ["Oh, Ms. Believer", 'NLauNXBr1Ls'], ["Air Catcher", 'IgTCkpPR4XA'], ["Trapdoor", 'Kqw1N5Buzl0'], ["A Car, a Torch, a Death", 'NWqQDINWg6A'], ["Taxi Cab", 'hq0fQLJ-658'], ["Before You Start Your Day", 'w8f7A_AtdVE'], ["Isle of Flightless Birds", 'RYvsTXbmxj4']]
  },
  {
    slug: 'vessel', fora: true, nome: 'Vessel', ano: 2013, data: '8 de janeiro de 2013',
    pico: 'nº 21 nos EUA', dur: '47:44', selo: 'Fueled by Ramen', capa: FOTOS['vessel'], rotulo: ROTULOS['vessel'],
    tinta: { papel: '#ffffff', ink: '#101418', ink2: '#c3ccd2', acento: '#535c69', inv: 0 },
    paleta: [['Branco', '#ffffff'], ['Gelo', '#c0cddc'], ['Cinza-azulado', '#9ea8b1'], ['Chumbo', '#535c69']],
    notaCor: 'Cores medidas na capa e no rótulo do CD.',
    resumo: 'Estreia na gravadora Fueled by Ramen. Todas as faixas têm certificação de ouro ou superior nos EUA.',
    ficha: [
      ['Título', '<c>“Vessel” é recipiente, e costuma ser lido como o corpo que carrega algo maior.</c>'],
      ['Produção', 'Greg Wells.'],
      ['Temas', 'Batalha mental, silêncio, fé e sobrevivência.'],
      ['Simbologia', '<c>Máscaras de esqueleto, que ajudaram a dar nome à Skeleton Clique.</c>'],
      ['Figuras da capa', '<f>Os avôs de Tyler e de Josh.</f>'],
      ['Tipografia', 'Courier New, identificada no fórum do DaFont. O “L” parece vir de outra fonte.']
    ],
    faixas: [["Ode to Sleep", 'Vp3WQ_iWh3c'], ["Holding On to You", 'ktBMxkLUIwY'], ["Migraine", 'Bs92ejAGLdw'], ["House of Gold", 'mDyxykpYeu8'], ["Car Radio", '92XVwY54h5k'], ["Semi-Automatic", 'pGb6KYJ3qpA'], ["Screen", 'NK7WWbXlkj4'], ["The Run and Go", 'wGbraQdkct8'], ["Fake You Out", 'KnthhE071-I'], ["Guns for Hands", 'Pmv8aQKO6k0'], ["Trees", 'szp9x1ZlZn4'], ["Truce", 'eCeBNwBUkcI']]
  }
];

const HISTORIA = [
  { era: 0, nome: 'Blurryface', ano: 2015, txt: 'Surge o vilão, que personifica as inseguranças.' },
  { era: 1, nome: 'Trench', ano: 2018, txt: 'Conhecemos Dema, cidade controlada por nove bispos, e Clancy, que tenta fugir com a ajuda dos Banditos. Ele é recapturado.' },
  { era: 2, nome: 'Scaled and Icy', ano: 2021, txt: 'O álbum funciona como propaganda de Dema. O dragão Trash, possuído pelo bispo Keons, ataca o submarino e Clancy escapa.' },
  { era: 3, nome: 'Clancy', ano: 2024, txt: 'Com o poder de controlar corpos, ele volta ao continente de Trench para libertar Dema. “Paladin Strait” termina em suspense.' },
  { era: 4, nome: 'Breach', ano: 2025, txt: 'No clipe de “City Walls”, Clancy confronta Nico, veste o manto vermelho e se torna aquilo que combatia. O Torchbearer recusa o manto e promete tentar de novo.' }
];

const PERSONAGENS = [
  ['Clancy', 'Protagonista, interpretado por Tyler.'],
  ['Torchbearer', 'Portador da tocha, associado a Josh.'],
  ['Blurryface / Nico', 'Líder dos bispos. São a mesma figura.'],
  ['Os nove bispos', 'Nico, Andre, Keons, Lisden, Listo, Nills, Reisdro, Sacarver e Vetomo.'],
  ['Keons', 'Bispo que ajuda Clancy e é morto pelos outros.'],
  ['Banditos', 'Rebeldes que vivem em Trench.'],
  ['Ned', 'Criatura branca de chifres. Os chifres dão o poder de psicocinese.'],
  ['Trash', 'Dragão marinho.'],
  ['Dema', 'Cidade murada dos bispos.'],
  ['Trench', 'Continente onde fica Dema.'],
  ['Voldsøy', 'Ilha dos Neds.'],
  ['Paladin Strait', 'Estreito que separa Voldsøy de Trench.'],
  ['Vialismo', '<f>Religião imposta em Dema, ligada à glorificação da morte.</f>']
];

/* eras: índices de ERAS em que o símbolo aparece */
const SIMBOLOS = [
  ['Tinta preta', 'Nas mãos e no pescoço: o personagem Blurryface, ou seja, as inseguranças de Tyler.', [0]],
  ['Fita amarela', 'Marca dos Banditos, de resistência e esperança. <f>Os bispos não enxergariam a cor.</f>', [1]],
  ['Flores amarelas', 'Esperança. Os Banditos jogam pétalas em “Jumpsuit”.', [1, 3]],
  ['Fita vermelha', 'Marca da era Clancy. Cobriu parte das capas antigas no streaming em 15/02/2024.', [3]],
  ['Manto vermelho', 'Uniforme dos bispos.', [1, 3, 4]],
  ['Tocha', 'O Torchbearer, guia e apoio de Clancy.', [1, 3]],
  ['Abutre', 'Símbolo da era Trench. <f>Ligado a sobreviver a partir do que está morto.</f>', [1]],
  ['ψ', 'Psi, da era Scaled and Icy. <f>Associado à psicocinese usada na história.</f>', [2]],
  ['Ø', 'Aparece na grafia do nome da banda e na sigla TØP. <f>Na era Trench, ligam o símbolo ao conjunto vazio da matemática e ao grupo Nicolas Bourbaki, de onde viria o nome completo de Nico.</f>', [1]],
  ['East is up', '<f>Bússola de Trench, com o leste apontado para cima.</f>', [1]],
  ['FPE', '<c>“Few, Proud, Emotional”, apelido dos fãs que também virou código na história.</c>', []],
  ['Carro em chamas', 'Liga “Heavydirtysoul” (fim de Blurryface) a “Jumpsuit” (início de Trench).', [0, 1]],
  ['Loop', '“City Walls”, de 2025, termina com a introdução de “Heavydirtysoul”, de 2015.', [0, 4]]
];

const LOGO = [
  ['Blurryface', 'Linhas mais finas dentro de um círculo.'],
  ['Trench', 'Barras duplicadas nas laterais. Tyler explicou que são camadas extras de proteção.'],
  ['Fim da era Trench', 'Versão amarelo-neon sobre preto.'],
  ['Scaled and Icy', 'Efeito 3D, acompanhado do símbolo psi (ψ).'],
  ['Clancy', 'Novo logo, revelado em outdoors e cartazes em vários países em fevereiro de 2024.']
];

const GUIA = {
  0: ['Futura', 'Círculos, texto riscado, tinta preta'],
  1: ['Compacta Black, Eurostile Bold Extended, VCR OSD Mono', 'Abutre, fita, flores, mapa'],
  2: ['Tenebras e Monarch', 'Dragão, ψ, escamas'],
  3: ['Não identificada', 'Fita vermelha, máscara, tocha'],
  4: ['Não identificada', 'Manto, muralhas, caveira oculta']
};

const AVULSAS = [
  ['Heathens', 'UprcpdwuwCg', '2016, trilha de Esquadrão Suicida'],
  ['Cancer', '6P-43ukn_l0', '2016, cover de My Chemical Romance'],
  ['Level of Concern', 'loOWKm8GW6A', '2020'],
  ['Christmas Saves the Year', 'ozXb10fOi2A', '2020'],
  ['Drag Path', 'm0BFZkPsoWY', '2026, bônus de Breach']
];
const OUTROS = [
  ['EPs', ['Three Songs', 'Migraine', 'Holding On to You', 'Quiet Is Violent', 'The LC LP', 'Double Sided', 'TOPxMM (The Mutemath Sessions)', 'Triplet EP', 'Location Sessions']],
  ['Ao vivo', ['Live at UG Studios', 'Spotify Sessions', 'Blurryface Live', 'Scaled and Icy (Livestream Version)', 'MTV Unplugged']],
  ['Coletânea', ['Level of Concern: USB 2.0']]
];

const FONTES = [
  ['Discografia e álbuns', [
    ['Discografia (cópia da Wikipédia, mar/2026)', 'https://wiki.krisyotam.com/content/wikipedia_en_all_nopic_2026-03/Twenty_One_Pilots_discography'],
    ['Twenty One Pilots (álbum)', 'https://en.wikipedia.org/wiki/Twenty_One_Pilots_(album)'],
    ['Vessel', 'https://en.wikipedia.org/wiki/Vessel_(Twenty_One_Pilots_album)'],
    ['Blurryface', 'https://en.wikipedia.org/wiki/Blurryface'],
    ['Scaled and Icy', 'https://en.wikipedia.org/wiki/Scaled_and_Icy'],
    ['Clancy', 'https://en.wikipedia.org/wiki/Clancy_(album)'],
    ['Breach', 'https://en.wikipedia.org/wiki/Breach_(Twenty_One_Pilots_album)'],
    ['Links e faixas: canal oficial no YouTube', 'https://www.youtube.com/@twentyonepilots/releases']]],
  ['História e simbologia', [
    ['Kerrang!: o significado de Breach', 'https://www.kerrang.com/twenty-one-pilots-new-eighth-album-breach-meaning-lore-tyler-joseph-josh-dun-clancy-blurryface-narrative-dema-bishops'],
    ['Grammy: a narrativa até Clancy', 'https://grammy.com/news/twenty-one-pilots-clancy-new-album-narrative-videos'],
    ['Brock Press: era Trench', 'https://brockpress.com/everything-you-need-to-know-about-the-twenty-one-pilots-lore-trench-era/'],
    ['Brock Press: era Scaled and Icy', 'https://brockpress.com/everything-you-need-to-know-about-the-twenty-one-pilots-lore-scaled-and-icy-era'],
    ['Alternative Press: o logo de Trench', 'https://www.altpress.com/?p=156968'],
    ['Alternative Press: a origem do dragão', 'https://www.altpress.com/?p=186748'],
    ['The Post Athens: a capa de Breach', 'https://www.thepostathens.com/r/a3d4b76f98'],
    ['The Hoya: resenha de Breach', 'https://thehoya.com/guide/breach-is-twenty-one-pilots-grand-finale-even-grander-reinvention'],
    ['Apresentação de fãs sobre as eras', 'https://docs.google.com/presentation/d/1vGVZ4DcqnlhU3Ec2Mw3PZsstvYyeihs1lAZJX6si_mg/htmlpresent'],
    ['Guia de lore feito por fãs', 'https://sites.google.com/view/dmaorg/lore']]],
  ['Logo e tipografia', [
    ['Logos World: evolução do logo', 'https://logos-world.net/twenty-one-pilots-logo/'],
    ['DaFont: Vessel', 'https://www.dafont.com/forum/read/233620/font-from-twenty-one-pilots-vessel'],
    ['Font Meme: Blurryface', 'https://fontmeme.com/twenty-one-pilots-font/'],
    ['Font Meme: Trench', 'https://fontmeme.com/trench-twenty-one-pilots-font/'],
    ['DaFont: Scaled and Icy', 'https://www.dafont.com/forum/read/469757/twenty-one-pilots-scaled-and-icy-font'],
    ['DaFont: Formidable', 'https://www.dafont.com/forum/read/482824/twenty-one-pilots-formidable-font']]]
];

const linkFaixa = f => YT(f[1]);
