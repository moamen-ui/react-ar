/*
 * Checks ./out: every internal address in the HTML, CSS and manifest files must
 * start with the base path and point to a file that exists. Anchors that do not
 * exist on their page are listed as warnings.
 */
import fs from 'fs';
import path from 'path';
import {fileURLToPath} from 'url';
import basePathModule from '../basePath.js';

const {basePath} = basePathModule;
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'out');
const ORIGIN = 'https://export.invalid';

const files = new Set(
  fs
    .readdirSync(out, {recursive: true, withFileTypes: true})
    .filter((entry) => entry.isFile())
    .map((entry) => path.relative(out, path.join(entry.parentPath, entry.name)))
);
const errors = new Map();
const badAnchors = new Map();
const anchors = new Map();
let checked = 0;

function report(map, message, file) {
  map.set(message, [...(map.get(message) ?? []), file]);
}

const decode = (s) =>
  s
    .replace(/&quot;/g, '"')
    .replace(/&#x27;/g, "'")
    .replace(/&amp;/g, '&');

// Code samples contain addresses that are only text.
const withoutCode = (html) =>
  html
    .replace(/<script(?![^>]*\ssrc=)[^>]*>[\s\S]*?<\/script>/g, '')
    .replace(/<pre[\s>][\s\S]*?<\/pre>/g, '');

function check(address, file) {
  if (/^(https?:|mailto:|data:|blob:|#|$)/.test(address)) {
    return;
  }
  checked++;
  const url = new URL(address, `${ORIGIN}${basePath}/${file}`);
  if (url.origin !== ORIGIN) {
    return;
  }
  const pathname = decodeURIComponent(url.pathname);
  if (!pathname.startsWith(basePath + '/')) {
    report(errors, `no base path: ${address}`, file);
    return;
  }
  const target = pathname.slice(basePath.length + 1);
  const found = [target, path.join(target, 'index.html')].find((name) =>
    files.has(name)
  );
  if (!found) {
    report(errors, `missing file: ${address}`, file);
  } else if (url.hash.length > 1 && found.endsWith('.html')) {
    if (!anchors.has(found)) {
      let html = fs.readFileSync(path.join(out, found), 'utf8');
      // A redirect page keeps the anchor.
      const next = html.match(/http-equiv="refresh" content="0; url=([^"#]*)"/);
      if (next && next[1].startsWith(basePath + '/')) {
        html = fs.readFileSync(
          path.join(out, next[1].slice(basePath.length), 'index.html'),
          'utf8'
        );
      }
      anchors.set(
        found,
        new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1])))
      );
    }
    if (!anchors.get(found).has(decodeURIComponent(url.hash.slice(1)))) {
      report(badAnchors, address, file);
    }
  }
}

let pages = 0;
for (const file of files) {
  if (file.startsWith('pagefind/') || file.startsWith('html/')) {
    continue;
  }
  const read = () => fs.readFileSync(path.join(out, file), 'utf8');
  if (file.endsWith('.html')) {
    pages++;
    const html = withoutCode(read());
    for (const [, name, value] of html.matchAll(
      /\s(href|src|srcSet|srcset|poster|imageSrcSet)="([^"]*)"/g
    )) {
      const addresses = /srcset/i.test(name)
        ? value.split(',').map((part) => part.trim().split(/\s+/)[0])
        : [value];
      addresses.forEach((address) => check(decode(address), file));
    }
    for (const [, value] of html.matchAll(
      /http-equiv="refresh" content="0; url=([^"]*)"/g
    )) {
      check(decode(value), file);
    }
  } else if (file.endsWith('.css')) {
    for (const [, value] of read().matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
      check(value, file);
    }
  } else if (file.endsWith('.webmanifest')) {
    JSON.parse(read()).icons.forEach((icon) => check(icon.src, file));
  } else if (file.startsWith('_next/') && file.endsWith('.js')) {
    // Public files named in the code without the base path.
    for (const [, value] of read().matchAll(
      /(?:src|href|poster):"(\/[^"]+\.(?:png|jpe?g|webp|svg|gif|ico|woff2|mp4))"/g
    )) {
      check(value, file);
    }
  }
}

console.log(
  `Checked ${checked} internal addresses in ${pages} HTML pages (${files.size} files), base path "${basePath}".`
);
if (badAnchors.size > 0) {
  console.log(`Warning: ${badAnchors.size} anchors not found on their page:`);
  for (const [address, from] of badAnchors) {
    console.log(`  ${address}  <- ${from[0]} (${from.length})`);
  }
}
if (errors.size > 0) {
  console.error(`${errors.size} broken internal addresses:`);
  for (const [message, from] of errors) {
    console.error(`  ${message}  <- ${from[0]} (${from.length})`);
  }
  process.exit(1);
}
console.log('No internal address is broken.');
