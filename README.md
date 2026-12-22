# Arthur Búrigo — Portfólio

Pacote completo da versão publicada do portfólio, preparado para GitHub Pages. O conteúdo do site fica em `dist/`, e a publicação automática já está configurada em `.github/workflows/deploy-pages.yml`.

## Como o site funciona

O portfólio é um computador antigo. Cada trabalho é uma janela que dá para arrastar; clicar abre o projeto.

- **Área de trabalho:** vitrine de destaques, pastas dos projetos e janelas soltas com trabalhos.
- **Pastas:** cada projeto muda as cores das janelas e do papel de parede. "Todos os trabalhos" reúne tudo, com filtro de design e vídeo.
- **Visualizador:** zoom, tela cheia, apresentação automática e player de vídeo (HLS, com MP4 de reserva).
- **VibeCode:** terminal verde com abertura binária. As prévias rodam sozinhas ao abrir.
- **Contato:** janela fixa no canto inferior direito, que não fecha; encolhe para uma aba quando um projeto está aberto.
- **Extras:** campo minado que revela um trabalho, `nao-clique.exe`, menu Iniciar e menu do botão direito.
- **Celular:** páginas em vez de janelas (`dist/js/celular.js`): abas fixas embaixo (Início, Galeria, Sobre, Contato), botão Voltar e projetos em lista.
- **Acessibilidade:** navegação por teclado e versão sem animações para quem prefere movimento reduzido.

## Publicação rápida no Windows

### 1. Crie um repositório vazio

1. Entre em [github.com/new](https://github.com/new).
2. Use um nome como `arthur-burigo-portfolio`.
3. Para um portfólio público, marque **Public**.
4. Não adicione README, `.gitignore` ou licença nessa tela.
5. Clique em **Create repository** e copie a URL HTTPS terminada em `.git`.

### 2. Envie este pacote

1. Extraia todo o ZIP para uma pasta.
2. Instale o [Git para Windows](https://git-scm.com/download/win), se ainda não tiver.
3. Dê dois cliques em `PUBLICAR-NO-GITHUB.bat`.
4. Cole a URL HTTPS do repositório quando o arquivo pedir.
5. Se o GitHub solicitar autenticação, conclua pelo navegador.

O primeiro envio pode demorar porque o portfólio contém aproximadamente 139 MiB de mídia.

### 3. Ative o GitHub Pages

1. Abra o repositório no GitHub.
2. Entre em **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **GitHub Actions**.
4. Abra a aba **Actions** do repositório.
5. Se a primeira execução tiver ocorrido antes da ativação, abra **Publicar portfólio no GitHub Pages** e clique em **Run workflow**.
6. Quando a execução ficar verde, o endereço público aparecerá na própria execução e em **Settings → Pages**.

Para um repositório chamado `arthur-burigo-portfolio`, o endereço normalmente será:

```text
https://SEU-USUARIO.github.io/arthur-burigo-portfolio/
```

Todos os caminhos internos são relativos, então o site funciona tanto nesse endereço com subpasta quanto em um domínio próprio.

## Publicação manual pelo terminal

Se preferir não usar o arquivo `.bat`, abra o terminal dentro da pasta extraída e execute:

```bash
git init
git add .
git commit -m "Publica portfólio de Arthur Búrigo"
git branch -M main
git remote add origin https://github.com/SEU-USUARIO/arthur-burigo-portfolio.git
git push -u origin main
```

Depois, ative **GitHub Actions** em **Settings → Pages**.

## Conferir antes de publicar

O projeto não exige instalação de dependências. Com o [Node.js](https://nodejs.org/) instalado, use:

```bash
npm run verify
npm run preview
```

O primeiro comando confirma se mídias, fontes, manifestos HLS e caminhos estão íntegros. O segundo abre uma prévia em `http://localhost:4173`.

Não abra `dist/index.html` diretamente com dois cliques: o navegador pode bloquear o carregamento de `data.json` em páginas locais. Use a prévia acima ou o endereço publicado.

## Como atualizar o site depois

Edite os arquivos dentro de `dist/`, principalmente:

- `dist/data.json`: projetos, galerias, destaques e URLs da VibeCode. Em `desktop.popups` ficam os `id` das janelas soltas da primeira tela e, em `contato`, seu Instagram, LinkedIn e e-mail.
- `dist/index.html`: nome, frase de abertura e o texto da janela Sobre mim.
- `dist/style.css`: visual e temas de cor de cada projeto.
- `dist/js/base.js`: qual tema e qual frase cada projeto usa.
- `dist/js/textos.js`: evita palavras soltas no fim das linhas, inclusive nos textos criados depois.
- `dist/js/papel.js`: paletas do papel de parede.

Ao mudar `style.css` ou qualquer `.js`, troque o número depois de `?v=` em `dist/index.html`, para os navegadores não usarem a cópia antiga. O `data.json` se atualiza sozinho.

Ao adicionar imagens ou vídeos, rode `npm run previews` (precisa do [ffmpeg](https://ffmpeg.org/)) para gerar miniaturas e trechos em loop. Sem isso o site continua funcionando, só que carrega os arquivos originais.

Depois, execute novamente `PUBLICAR-NO-GITHUB.bat`. Cada envio para a branch `main` publica a nova versão automaticamente.

## Observação sobre as prévias VibeCode

As prévias carregam projetos externos (`embed` aponta para uma cópia local, como `dist/vibecode/trench/`; `arte` escolhe o desenho que aparece enquanto carrega):

- `https://dmc-delorean-1985.melanciaraivosa.chatgpt.site/`
- `https://whext2026-craft-obrasdecoragem.melanciaraivosa.chatgpt.site/`
- `https://omo-dozi-astra-la-vista.arthurburigo120.chatgpt.site/`

Por isso, essas prévias dependem de os projetos permanecerem online e permitirem abertura em `iframe`. Os botões **Visitar o site** também continuam apontando para esses endereços.

## Estrutura

```text
.
├── .github/workflows/deploy-pages.yml  # publicação automática
├── dist/                               # site completo
├── scripts/verify-site.mjs             # verificação de integridade
├── scripts/generate-previews.mjs       # miniaturas e loops
├── scripts/serve.mjs                   # prévia local
├── PUBLICAR-NO-GITHUB.bat              # envio guiado no Windows
├── package.json
└── README.md
```

O pacote atual está abaixo do limite de 1 GiB do GitHub Pages e não possui nenhum arquivo acima do limite de 100 MiB por arquivo do GitHub.
