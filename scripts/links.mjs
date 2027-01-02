// Fails when a page in dist/ links to a page, a file or a heading of this site that isn't there, has a footnote with no text, or uses one id twice. Run after a build.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';

const site = 'https://loyso.github.io';
const files = readdirSync('dist', { recursive: true }).filter((f) => f.endsWith('.html')).map((f) => f.replaceAll('\\', '/'));
const pages = Object.fromEntries(files.map((f) => [`/${f.replace(/index\.html$/, '')}`, readFileSync(`dist/${f}`, 'utf8')]));

let failed = 0;
const fault = (page, text) => { failed++; console.error(`  ${page}: ${text}`); };
for (const [page, html] of Object.entries(pages)) {
  for (const [, link] of html.matchAll(/ (?:href|src)="([^"]+)"/g)) {
    const url = new URL(link.replaceAll('&amp;', '&'), site + page);
    if (url.origin !== site) continue;
    const path = decodeURIComponent(url.pathname), id = decodeURIComponent(url.hash.slice(1));
    const isFile = existsSync(`dist${path}`) && statSync(`dist${path}`).isFile();
    // A full address that isn't here can be another project of the same account.
    if (!pages[path] && !isFile && link.startsWith(site)) continue;
    if (!pages[path] && !isFile) fault(page, `${link} leads nowhere`);
    else if (id && !pages[path]?.includes(` id="${id}"`)) fault(page, `${link}: there is no such heading`);
  }
  const ids = [...html.matchAll(/<[^>]* id="([^"]+)"/g)].map((m) => m[1]);
  for (const id of new Set(ids.filter((id, i) => ids.indexOf(id) !== i))) fault(page, `the id ${id} is used twice`);
  for (const [note] of html.replace(/<(pre|code|script|style)\b.*?<\/\1>/gs, '').matchAll(/\[\^[^\]\s]+\]/g)) fault(page, `the footnote ${note} has no text`);
}
if (failed) process.exit(1);
console.log(`Links and footnotes are whole on ${files.length} pages`);
