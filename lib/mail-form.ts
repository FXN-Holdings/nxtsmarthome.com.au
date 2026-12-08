/**
 * Contact and comment forms (/api/contact/, /api/comment/): emails the message through the Google Workspace SMTP relay,
 * which accepts mail from this host's IPs without a login.
 * Settings in .env.local: SMTP_HOST, SMTP_PORT, SMTP_USER + SMTP_PASS (optional), CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL.
 */
import nodemailer from 'nodemailer'

const env = (name: string) => process.env[name]?.trim() || ''
const port = Number(env('SMTP_PORT') || 587)
const user = env('SMTP_USER')
const TO = env('CONTACT_TO_EMAIL') || 'contact@nxtsmarthome.com.au'
// The relay only sends From an address on a domain in the Workspace account.
const FROM = env('CONTACT_FROM_EMAIL') || user || 'contact@nxtsmarthome.com.au'

const transport = nodemailer.createTransport({
  host: env('SMTP_HOST') || 'smtp-relay.gmail.com',
  port,
  secure: port === 465,
  requireTLS: port !== 465,
  // EHLO name. The default is the host's own name, which Google's relay rejects with 421.
  name: 'nxtsmarthome.com.au',
  auth: user ? { user, pass: env('SMTP_PASS') } : undefined,
  connectionTimeout: 15_000,
  greetingTimeout: 15_000,
  socketTimeout: 20_000,
})

const recent = new Map<string, number[]>()
const WINDOW_MS = 10 * 60 * 1000
const MAX_PER_WINDOW = 5

function throttled(ip: string) {
  const now = Date.now()
  const hits = (recent.get(ip) ?? []).filter((t) => now - t < WINDOW_MS)
  hits.push(now)
  if (recent.size > 5000) recent.clear()
  recent.set(ip, hits)
  return hits.length > MAX_PER_WINDOW
}

const escape = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]!)

const reply = (status: number, body: object) =>
  Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

export async function handleForm(request: Request, { isComment }: { isComment: boolean }) {
  // nginx sets this header to the client address, replacing anything the client sent.
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0].trim() || ''
  if (throttled(ip)) return reply(429, { error: 'Too many messages. Try again shortly.' })

  const raw = await request.text()
  if (raw.length > 100_000) return reply(413, { error: 'Message too long.' })
  let data: Record<string, unknown>
  try {
    data = JSON.parse(raw)
  } catch {
    return reply(400, { error: 'Malformed request.' })
  }
  if (!data || typeof data !== 'object') return reply(400, { error: 'Malformed request.' })

  const field = (key: string, max: number) => String(data[key] ?? '').trim().slice(0, max)
  const name = field('name', 200)
  const email = field('email', 320)
  const topic = field('topic', 120)
  const message = field('message', 10_000)

  // Both bot checks answer 200 so a bot learns nothing from the response.
  if (field('company', 1)) return reply(200, { ok: true })
  if (Number(data.elapsedMs ?? 0) < 2000) return reply(200, { ok: true })

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return reply(400, { error: 'That email address does not look right.' })
  if (!message) return reply(400, { error: 'The message is empty.' })

  // Comments are emailed for moderation; one appears only once it is added to the article and the site is rebuilt.
  const article = field('slug', 200)
  const details = isComment
    ? [['Article', article], ['Website', field('website', 300)]]
    : [['Topic', topic]]
  const rows = [['From', `${name} <${email}>`], ...details.filter(([, value]) => value)]

  try {
    await transport.sendMail({
      from: { name: 'nxtsmarthome.com.au', address: FROM },
      to: TO,
      replyTo: { name: name || email, address: email },
      subject: isComment
        ? `[Comment] ${article || 'unknown article'} — ${name || email}`
        : `[Contact] ${topic || 'Message'} — ${name || email}`,
      text: `${rows.map(([label, value]) => `${label}: ${value}`).join('\n')}\n\n${message}\n`,
      html:
        rows.map(([label, value]) => `<p><strong>${label}:</strong> ${escape(value)}</p>`).join('') +
        `<hr><p>${escape(message).replace(/\n/g, '<br>')}</p>`,
    })
    return reply(200, { ok: true })
  } catch (error) {
    console.error(`[${isComment ? 'comment' : 'contact'}] FAILED — ${(error as Error).message}`)
    return reply(502, { error: `The message could not be delivered — our mail server rejected it. Please email us at ${TO} instead.` })
  }
}
