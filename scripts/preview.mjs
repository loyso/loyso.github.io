// Folds a build into one page with every view in it, for a private preview.
// Reads the comparison build by default: `node scripts/preview.mjs dist` folds the real one.
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const from = process.argv[2] ?? 'dist-palettes', to = 'preview';
rmSync(to, { recursive: true, force: true });
mkdirSync(`${to}/assets`, { recursive: true });

// The preview host keeps names that start with an underscore for itself.
const plain = (f) => f.replace(/^_+/, '');

const pages = { home: '', writing: 'writing/', topics: 'topics/' };
for (const t of readdirSync(`${from}/topics`)) if (!t.includes('.')) pages[t] = `topics/${t}/`;
for (const w of readdirSync(`${from}/writing`)) if (!w.includes('.')) pages[w] = `writing/${w}/`;
const byUrl = Object.fromEntries(Object.entries(pages).map(([k, v]) => [`/${v}`, k]));
const html = Object.fromEntries(Object.entries(pages).map(([k, v]) => [k, readFileSync(`${from}/${v}index.html`, 'utf8')]));

const relink = (s) => s
  .replace(/<a href="\/rss\.xml">RSS<\/a>/g, '<span>RSS</span>')
  .replace(/href="(\/(?!_astro)[^"]*)"/g, (m, u) => (byUrl[u] ? `href="#${byUrl[u]}" data-view="${byUrl[u]}"` : m));

const scripts = new Set(), styles = new Set();
const views = Object.entries(html).map(([k, s]) => {
  for (const [, h] of s.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)) styles.add(h);
  const head = s.slice(0, s.indexOf('</head>'));
  let main = s.slice(s.indexOf('<main id="main">') + 16, s.lastIndexOf('</main>'));
  for (const src of [head, main]) for (const [tag] of src.matchAll(/<script type="module"[^>]*>[\s\S]*?<\/script>/g)) scripts.add(tag);
  main = main.replace(/<script type="module"[^>]*>[\s\S]*?<\/script>/g, '');
  const lang = s.match(/<html lang="(\w+)"/)[1];
  return `<section class="view" id="view-${k}" lang="${lang}"${k === 'home' ? '' : ' hidden'}>${relink(main)}</section>`;
});

let shell = html.home;
const early = shell.match(/<script>\s*\/\/ Runs before[\s\S]*?<\/script>/)[0];
const body = relink(shell.slice(shell.indexOf('<body>'), shell.indexOf('<main id="main">')) + '<main id="main">' + views.join('\n') + shell.slice(shell.lastIndexOf('</main>')));
const router = `<script>
(() => {
  const views = [...document.querySelectorAll('.view')], names = views.map((v) => v.id.slice(5));
  const show = (name) => {
    const n = names.includes(name) ? name : 'home';
    views.forEach((v, i) => { v.hidden = names[i] !== n; });
    document.querySelectorAll('.top nav a').forEach((a) => a.dataset.view === n ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'));
  };
  const now = () => decodeURIComponent(location.hash.slice(1));
  addEventListener('hashchange', () => { if (!now() || names.includes(now())) { show(now()); scrollTo({ top: 0, behavior: 'instant' }); } });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    e.preventDefault();
    const id = decodeURIComponent(a.getAttribute('href').slice(1));
    if (a.dataset.view) { show(id); scrollTo({ top: 0, behavior: 'instant' }); location.hash = id; return; }
    document.getElementById(id)?.scrollIntoView();
  });
  show(now());
})();
</script>`;
const page = `<!DOCTYPE html>
<html lang="en" class="no-js" ${shell.match(/data-palette="[\w-]+"(?: data-cover="\w+")?/)[0]}>
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>loyso site preview</title>
<meta name="claude:search" content="Preview of a personal publication site for engineering, systems, research and ideas. Shows the home page, topic pages and articles in a brutalist layout with covers of isometric gears. The header switches light and dark. Also: blog preview, website mock-up.">
${[...styles].map((h) => `<link rel="stylesheet" href="assets/${plain(h.split('/').pop())}">`).join('\n')}
<style>:root[data-theme='light']:not([data-scheme]){color-scheme:light}:root[data-theme='dark']:not([data-scheme]){color-scheme:dark}.view[hidden]{display:none}</style>
${early}
</head>
${body.replace('</body>', `${[...scripts].join('\n')}${router}</body>`)}`;
writeFileSync(`${to}/index.html`, page);
for (const f of readdirSync(`${from}/_astro`)) {
  if (/\.(ttf|woff)$|vietnamese|greek|KaTeX_(?!Main-Regular|Math-Italic|Size[12])/.test(f)) continue;
  if (f.endsWith('.css')) writeFileSync(`${to}/assets/${plain(f)}`, readFileSync(`${from}/_astro/${f}`, 'utf8').replaceAll('url(/_astro/', 'url('));
  else cpSync(`${from}/_astro/${f}`, `${to}/assets/${f}`);
}
console.log(`${Object.keys(pages).length} views, ${readdirSync(`${to}/assets`).length + 1} files, page ${(page.length / 1024).toFixed(0)} KB`);
