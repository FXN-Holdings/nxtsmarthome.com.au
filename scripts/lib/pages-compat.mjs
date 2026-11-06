// Turns the Cloudflare Pages files public/_redirects and public/_headers into Next.js redirects() / headers() rules,
// so the same rule files keep working now that the site runs as a Node server (Pages itself is no longer used).
// Pages syntax: "<from> <to> [status]"; "*" is a splat, ":splat" its value in <to>; ":name" are placeholders.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const esc = (s) => s.replace(/[()+?{}]/g, (c) => `\\${c}`);

function source(from) {
  let n = 0;
  return esc(from).replace(/\*/g, (_, i, all) => (i === all.length - 1 ? ':splat*' : `:seg${++n}`));
}

/** Rules from public/_redirects. dropIfDestinationContains: skip rules that send traffic to the old R2 media host. */
export function redirectRules(root, { dropIfDestinationContains = [] } = {}) {
  const file = join(root, 'public', '_redirects');
  if (!existsSync(file)) return [];
  const rules = [];
  const seen = new Set();
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const [from, to, status] = line.split(/\s+/);
    if (!from || !to || !from.startsWith('/')) continue;
    if (dropIfDestinationContains.some((h) => to.includes(h))) continue;
    const code = Number(status || 302);
    if (![301, 302, 303, 307, 308].includes(code)) continue; // 200 rewrites / 404s are not redirects
    const src = source(from);
    if (seen.has(src)) continue;
    seen.add(src);
    rules.push({ source: src, destination: to.replace(/:splat\b/g, ':splat*'), statusCode: code });
  }
  return rules;
}

/** Rules from public/_headers. */
export function headerRules(root) {
  const file = join(root, 'public', '_headers');
  if (!existsSync(file)) return [];
  const rules = [];
  let current = null;
  for (const raw of readFileSync(file, 'utf8').split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    if (!/^\s/.test(raw)) {
      let n = 0;
      const path = esc(raw.trim()).replace(/\*/g, (_, i, all) => (i === all.length - 1 ? (all === '/*' ? ':path*' : ':path*') : `:seg${++n}`));
      current = { source: path, headers: [] };
      rules.push(current);
    } else if (current) {
      const i = raw.indexOf(':');
      if (i > 0) current.headers.push({ key: raw.slice(0, i).trim(), value: raw.slice(i + 1).trim() });
    }
  }
  return rules.filter((r) => r.headers.length);
}
