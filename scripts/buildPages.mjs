/*
 * Static export for GitHub Pages: `npm run build:pages` writes ./out.
 *
 *   BASE_PATH    folder the site is served from (default /react-ar)
 *   SITE_ORIGIN  origin for canonical addresses (default https://moamen-ui.github.io)
 */
import {spawnSync} from 'child_process';
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import basePathModule from '../basePath.js';

const {basePath} = basePathModule;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out');
process.chdir(root);

function run(...args) {
  const {status} = spawnSync(process.execPath, args, {stdio: 'inherit'});
  if (status !== 0) {
    process.exit(status ?? 1);
  }
}

// The worker bundle is a tracked file: build it, then put it back.
const worker =
  'src/components/MDX/Sandpack/sandpack-rsc/sandbox-code/src/worker-bundle.dist.js';
const trackedWorker = fs.readFileSync(worker);
process.on('exit', () => fs.writeFileSync(worker, trackedWorker));

run('scripts/buildRscWorker.mjs');
run('node_modules/next/dist/bin/next', 'build');

// GitHub Pages would otherwise leave out _next/.
fs.writeFileSync(path.join(out, '.nojekyll'), '');

// The markdown source of each page, for the "copy page" button.
const content = path.join(root, 'src/content');
for (const file of fs.readdirSync(content, {recursive: true})) {
  if (file.endsWith('.md') && !file.startsWith('errors')) {
    const target = path.join(
      out,
      file === 'index.md' ? file : file.replace(/\/index\.md$/, '.md')
    );
    fs.mkdirSync(path.dirname(target), {recursive: true});
    fs.copyFileSync(path.join(content, file), target);
  }
}

// Redirects of react.dev (vercel.json) as small HTML pages.
const {redirects} = JSON.parse(fs.readFileSync('vercel.json', 'utf8'));
let redirectCount = 0;
for (const {source, destination} of redirects) {
  if (source === '/feed.xml') {
    continue; // No RSS feed in this build.
  }
  const file = path.join(out, source, 'index.html');
  if (fs.existsSync(file)) {
    continue;
  }
  const url = destination.startsWith('/')
    ? basePath + destination.replace(/(#.*)?$/, '/$1')
    : destination;
  fs.mkdirSync(path.dirname(file), {recursive: true});
  fs.writeFileSync(
    file,
    `<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8"><title>إعادة توجيه</title><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0; url=${url}"><script>location.replace(${JSON.stringify(
      url
    )} + (${url.includes(
      '#'
    )} ? '' : location.hash))</script></head><body><a href="${url}">انتقل إلى الصفحة</a></body></html>\n`
  );
  redirectCount++;
}
console.log(`Redirect pages: ${redirectCount}`);

// The search index (src/components/Search.tsx).
run(
  'node_modules/pagefind/lib/runner/bin.cjs',
  '--site',
  'out',
  '--exclude-selectors',
  'pre, .sandpack, .sr-only'
);

run('scripts/checkExport.mjs');
