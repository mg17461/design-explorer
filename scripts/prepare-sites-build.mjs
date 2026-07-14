import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const rootDir = dirname(dirname(fileURLToPath(import.meta.url)));
const distDir = join(rootDir, 'dist');

mkdirSync(join(distDir, 'server'), { recursive: true });
mkdirSync(join(distDir, '.openai'), { recursive: true });

copyFileSync(
  join(rootDir, '.openai', 'hosting.json'),
  join(distDir, '.openai', 'hosting.json')
);

const inlineBuiltAssets = () => {
  let html = readFileSync(join(distDir, 'index.html'), 'utf8');

  html = html.replace(
    /<link rel="stylesheet" crossorigin href="\.\/(assets\/[^"]+\.css)">/g,
    (_, assetPath) => {
      const css = readFileSync(join(distDir, assetPath), 'utf8');
      return `<style>${css}</style>`;
    }
  );

  html = html.replace(
    /<script type="module" crossorigin src="\.\/(assets\/[^"]+\.js)"><\/script>/g,
    (_, assetPath) => {
      const js = readFileSync(join(distDir, assetPath), 'utf8');
      return `<script type="module">${js}</script>`;
    }
  );

  return html;
};

const html = inlineBuiltAssets();

writeFileSync(
  join(distDir, 'server', 'index.js'),
  `const HTML = ${JSON.stringify(html)};

export default {
  async fetch() {
    return new Response(HTML, {
      headers: {
        "content-type": "text/html; charset=utf-8",
        "cache-control": "public, max-age=60"
      }
    });
  }
};
`
);
