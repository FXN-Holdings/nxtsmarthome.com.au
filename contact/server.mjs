/**
 * Contact form handler for nxtsmarthome.com.au.
 *
 * The site is a static export — nginx serves files and nothing else — so a form
 * has nowhere to post. This is that somewhere: one endpoint, one job, sending
 * the message on over SMTP through the Google Workspace SMTP relay
 * (smtp-relay.gmail.com:587), which accepts mail from this host's IPs without a
 * login. Brevo was removed on 24 Sep 2026, Stalwart on 4 Oct 2026.
 *
 * Bound to loopback only. nginx proxies /api/contact here and is the only thing
 * that can reach it, so the public surface is exactly one path on one domain.
 *
 * The Cloudflare Pages build of the site does the same job in
 * functions/_lib/mail-form.js in the site repo — keep the two in step.
 */
import http from 'node:http';
import fs from 'node:fs';
import nodemailer from 'nodemailer';

const PORT = Number(process.env.PORT || 4320);
// CONTACT_TO_EMAIL / CONTACT_FROM_EMAIL match the site's .env.local (same names as bestlooking.skin).
const TO = process.env.CONTACT_TO_EMAIL || process.env.CONTACT_TO || 'contact@nxtsmarthome.com.au';
const ORIGIN = process.env.CONTACT_ORIGIN || 'https://nxtsmarthome.com.au';
/* Shown to the reader when delivery fails. Vague enough not to leak internals,
   specific enough that a support email says something useful. */
const DELIVERY_HINT = 'our mail server rejected it';

function env(name) {
  if (process.env[name]) return process.env[name].trim();
  for (const file of ['/opt/sites/nxtsmarthome/contact/.env']) {
    if (!fs.existsSync(file)) continue;
    for (const line of fs.readFileSync(file, 'utf8').split('\n')) {
      const m = line.match(new RegExp(`^\\s*${name}\\s*=\\s*(.*)\\s*$`));
      if (m) return m[1].replace(/^["']|["']$/g, '').trim();
    }
  }
  return '';
}

const SMTP_HOST = env('SMTP_HOST') || 'smtp-relay.gmail.com';
const SMTP_PORT = Number(env('SMTP_PORT') || 587);
const SMTP_USER = env('SMTP_USER');
const SMTP_PASS = env('SMTP_PASS');
/* The relay only sends From an address on a domain in the Workspace account. */
const FROM = env('CONTACT_FROM_EMAIL') || env('CONTACT_FROM') || SMTP_USER || 'contact@nxtsmarthome.com.au';

const transport = nodemailer.createTransport({
  host: SMTP_HOST,
  port: SMTP_PORT,
  secure: SMTP_PORT === 465,
  requireTLS: SMTP_PORT !== 465, // never send form contents in clear text on 587
  // EHLO name. The default is the host's own name (nxt.deals), which Google's relay rejects with 421.
  name: 'nxtsmarthome.com.au',
  auth: SMTP_USER ? { user: SMTP_USER, pass: SMTP_PASS } : undefined,
  connectionTimeout: 15000,
  greetingTimeout: 15000,
  socketTimeout: 20000,
});

/* Per-IP throttle. In memory on purpose: a restart forgetting who has posted
   recently is not a problem worth a database. */
const recent = new Map();
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;

function throttled(ip) {
  const now = Date.now();
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  recent.set(ip, hits);
  if (recent.size > 5000) recent.clear(); // crude bound; this is not a busy endpoint
  return hits.length > MAX_PER_WINDOW;
}

function send(res, status, body) {
  const payload = JSON.stringify(body);
  res.writeHead(status, {
    'content-type': 'application/json',
    'access-control-allow-origin': ORIGIN,
    'access-control-allow-headers': 'content-type',
    'cache-control': 'no-store',
  });
  res.end(payload);
}

const escape = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

async function deliver({ name, email, topic, message, subject, extra = '' }) {
  await transport.sendMail({
    from: { name: 'nxtsmarthome.com.au', address: FROM },
    to: TO,
    // Replying goes to the reader, not to the sending account.
    replyTo: { name: name || email, address: email },
    subject: subject || `[Contact] ${topic || 'Message'} — ${name || email}`,
    text: `From: ${name} <${email}>\n` + (topic ? `Topic: ${topic}\n` : '') + extra.replace(/<[^>]+>/g, '') + `\n${message}\n`,
    html:
      `<p><strong>From:</strong> ${escape(name)} &lt;${escape(email)}&gt;</p>` +
      (topic ? `<p><strong>Topic:</strong> ${escape(topic)}</p>` : '') +
      extra +
      `<hr><p>${escape(message).replace(/\n/g, '<br>')}</p>`,
  });
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only.' });

  // nginx proxies both paths here; the only difference is what the email says.
  const isComment = (req.url || '').startsWith('/api/comment');

  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket.remoteAddress || '';
  if (throttled(ip)) return send(res, 429, { error: 'Too many messages. Try again shortly.' });

  let body = '';
  for await (const chunk of req) {
    body += chunk;
    if (body.length > 100_000) { req.destroy(); return; }
  }

  let data;
  try { data = JSON.parse(body || '{}'); } catch { return send(res, 400, { error: 'Malformed request.' }); }

  const name = String(data.name ?? '').trim().slice(0, 200);
  const email = String(data.email ?? '').trim().slice(0, 320);
  const topic = String(data.topic ?? '').trim().slice(0, 120);
  const message = String(data.message ?? '').trim().slice(0, 10_000);

  /* Both bot checks are enforced here, not in the browser, because a check that
     only runs in the browser stops nobody who is not using one. Both answer 200
     so a bot learns nothing from the response. */
  if (String(data.company ?? '').trim()) return send(res, 200, { ok: true });
  if (Number(data.elapsedMs ?? 0) < 2000) return send(res, 200, { ok: true });

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return send(res, 400, { error: 'That email address does not look right.' });
  }
  if (!message) return send(res, 400, { error: 'The message is empty.' });

  try {
    if (isComment) {
      /* Comments are emailed for moderation rather than published straight
         away. The site is a static export, so a comment only becomes visible
         when it is added to the article and the site is rebuilt - which makes
         a human step unavoidable, and moderation the honest name for it. */
      const article = String(data.slug ?? '').trim().slice(0, 200);
      await deliver({
        name, email, message,
        subject: `[Comment] ${article || 'unknown article'} — ${name || email}`,
        extra: `<p><strong>Article:</strong> ${escape(article)}</p>` +
               (data.website ? `<p><strong>Website:</strong> ${escape(String(data.website).slice(0, 300))}</p>` : ''),
      });
      console.log(`[comment] received — ${article} from ${email}`);
    } else {
      await deliver({ name, email, topic, message });
      console.log(`[contact] sent — ${topic || 'no topic'} from ${email}`);
    }
    return send(res, 200, { ok: true });
  } catch (error) {
    console.error(`[contact] FAILED — ${error.message}`);
    return send(res, 502, { error: `The message could not be delivered — ${DELIVERY_HINT}. Please email us at ${TO} instead.` });
  }
});

server.listen(PORT, '127.0.0.1', () =>
  console.log(`contact handler on 127.0.0.1:${PORT} — smtp ${SMTP_HOST}:${SMTP_PORT} ${SMTP_USER && SMTP_PASS ? 'with login' : 'IP-authenticated relay (no login)'}`),
);
