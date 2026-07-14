import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs';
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

writeFileSync(
  join(distDir, 'server', 'index.js'),
  `const INDEX_PATH = "/index.html";

const hasFileExtension = (pathname) => /\\.[a-z0-9]+$/i.test(pathname);

const fetchAsset = async (request, env, pathname) => {
  if (!env?.ASSETS?.fetch) {
    return new Response("Static asset binding is not available.", { status: 500 });
  }

  const url = new URL(request.url);
  url.pathname = pathname;
  return env.ASSETS.fetch(new Request(url, request));
};

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const pathname = url.pathname === "/" ? INDEX_PATH : url.pathname;
    const response = await fetchAsset(request, env, pathname);

    if (response.status !== 404 || hasFileExtension(pathname)) {
      return response;
    }

    return fetchAsset(request, env, INDEX_PATH);
  }
};
`
);
