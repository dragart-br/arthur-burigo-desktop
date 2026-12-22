// Gera miniaturas, borrões pixelados e trechos em loop a partir de dist/data.json.
// Uso: npm run previews  (precisa do ffmpeg instalado). Só cria o que ainda não existe.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const site = resolve(import.meta.dirname, '..', 'dist');
const data = JSON.parse(readFileSync(join(site, 'data.json'), 'utf8'));
mkdirSync(join(site, 'media/thumbs'), { recursive: true });
mkdirSync(join(site, 'media/loops'), { recursive: true });

const ffmpeg = (...args) => execFileSync('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...args], { maxBuffer: 1 << 24 });
const collect = (node) => [...(node.media || []), ...(node.children || []).flatMap(collect)];
const previews = {};

for (const media of data.tabs.flatMap(collect)) {
  const still = media.poster || media.src;
  const name = basename(still).replace(/(--poster)?\.\w+$/, '');
  const thumb = `media/thumbs/${name}.webp`;
  if (!existsSync(join(site, thumb))) {
    const width = media.width > media.height ? 960 : 640;
    ffmpeg('-i', join(site, still), '-vf', `scale='min(${width},iw)':-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '80', join(site, thumb));
  }
  const tiny = ffmpeg('-i', join(site, thumb), '-vf', 'scale=14:-2:flags=area', '-c:v', 'libwebp', '-quality', '60', '-f', 'webp', 'pipe:1');
  previews[media.id] = { thumb, tiny: `data:image/webp;base64,${tiny.toString('base64')}` };

  if (media.kind === 'video') {
    const loop = `media/loops/${name}.mp4`;
    if (!existsSync(join(site, loop))) {
      const source = join(site, media.hls || media.src);
      const total = media.duration || 6;
      // Vídeos longos viram cinco cortes de 1,4 s; os curtos entram inteiros.
      const cuts = total > 24 ? [0.12, 0.3, 0.47, 0.64, 0.8].map((p) => [p * total, 1.4]) : [[0, Math.min(total, 8)]];
      const inputs = cuts.flatMap(([start, length]) => ['-ss', start.toFixed(2), '-t', String(length), '-i', source]);
      const size = media.width > media.height ? 'scale=1280:-2' : 'scale=720:-2';
      const chain = cuts.map((_, i) => `[${i}:v]${size},fps=24,setsar=1,setpts=PTS-STARTPTS[v${i}]`).join(';');
      ffmpeg(...inputs, '-filter_complex', `${chain};${cuts.map((_, i) => `[v${i}]`).join('')}concat=n=${cuts.length}:v=1[out]`,
        '-map', '[out]', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', join(site, loop));
    }
    previews[media.id].loop = loop;
  }
  console.log(`${dirname(thumb)} ok: ${name}`);
}

writeFileSync(join(site, 'previews.json'), `${JSON.stringify(previews, null, 1)}\n`);
console.log(`${Object.keys(previews).length} prévias prontas.`);
