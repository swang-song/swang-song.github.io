/**
 * The notes of those who paid, on the Support page: stored here, shown at once
 * as "unverified", and marked "verified" by the owner after the payment is found.
 *
 *   GET  /notes   the list for everyone: name, day and state, never the amount
 *   POST /notes   { id, name, amount, currency } from the form
 *   GET  /check   the owner's page: compare with the bills and tap (check.html)
 *   GET  /admin   everything, for the owner (check.html and scripts/notes.mjs)
 *   POST /admin   { id, status }
 *
 * Runs on Cloudflare Pages with a D1 database. Settings:
 *   DB       the database (../schema.sql)
 *   KEY      the owner's key; without it /admin is closed
 *   ORIGIN   the address of the homepage, the only site that may send notes
 *
 * The local preview runs this same file on an SQLite file.
 */
const DAY = 86_400_000
const LIST_SIZE = 100
const PER_VISITOR = 5 // a day
const PER_DAY = 50 // from everybody together
const NAME_MAX = 30
const CURRENCIES = ['CNY', 'AUD'] // the Chinese page and the English one
const STATES = ['unverified', 'verified', 'hidden']

/** Names are public before anyone has seen them, so nothing that could be an advert. */
const ADVERT = /https?:|www\.|\.(com|cn|net|org|top|xyz|cc|vip|io|me|info|shop|club|site|online)\b|\d{6,}/i

export default {
  async fetch(request, env) {
    const { pathname, origin } = new URL(request.url)
    const route = `${request.method} ${pathname}`
    try {
      if (route === 'GET /notes') return json(200, { notes: await list(env) }, env)
      if (route === 'POST /notes') {
        if (![env.ORIGIN, origin].includes(request.headers.get('origin'))) return json(403, { error: 'origin' }, env)
        return await add(request, env)
      }
      if (pathname === '/admin') {
        if (!(await isOwner(request, env))) return json(403, { error: 'key' }, env)
        if (request.method === 'GET') return json(200, { notes: await all(env) }, env)
        if (request.method === 'POST') return await mark(request, env)
      }
      if (route === 'GET /check') return env.ASSETS.fetch(request)
      return json(404, { error: 'not found' }, env)
    } catch (err) {
      console.error(err)
      return json(500, { error: 'server' }, env)
    }
  },
}

function json(status, body, env) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'access-control-allow-origin': env.ORIGIN ?? 'null' },
  })
}

const day = (ms) => new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Shanghai', dateStyle: 'short' }).format(ms)
const open = (row) => ({ id: row.id, date: day(row.created_at), name: row.name, verified: row.status === 'verified' })

async function list(env) {
  const { results } = await env.DB.prepare(`SELECT * FROM notes WHERE status <> 'hidden' ORDER BY created_at DESC LIMIT ?`).bind(LIST_SIZE).all()
  return results.map(open)
}

async function all(env) {
  const { results } = await env.DB.prepare('SELECT id, created_at, name, cents, currency, status FROM notes ORDER BY created_at DESC LIMIT 1000').all()
  return results
}

/** The JSON of a request, or null. */
async function read(request) {
  const text = await request.text()
  if (text.length > 1000) return null
  try {
    const body = JSON.parse(text)
    return typeof body === 'object' ? body : null
  } catch {
    return null
  }
}

async function add(request, env) {
  const body = await read(request)
  if (!body || body.botcheck || !/^[0-9a-f]{32}$/.test(body.id)) return json(400, { error: 'form' }, env)

  // One short visible line: no control or invisible characters.
  const name = String(body.name ?? '').normalize('NFC').replace(/[\p{C}\p{Z}\s]+/gu, ' ').trim() || null
  if (name && ([...name].length > NAME_MAX || ADVERT.test(name))) return json(400, { error: 'name' }, env)
  const cents = Math.round(Number(body.amount) * 100)
  if (!(cents >= 1 && cents <= 99_999_900) || !CURRENCIES.includes(body.currency)) return json(400, { error: 'amount' }, env)

  const now = Date.now()
  const visitor = (await sha256(`${env.KEY}|${day(now)}|${request.headers.get('cf-connecting-ip')}`)).slice(0, 16)
  await env.DB.prepare('UPDATE notes SET visitor = NULL WHERE visitor IS NOT NULL AND created_at < ?').bind(now - DAY).run()
  // The page keeps the id when it tries again, so a lost answer does not make two notes.
  await env.DB.prepare(
    `INSERT OR IGNORE INTO notes (id, created_at, name, cents, currency, visitor) SELECT ?, ?, ?, ?, ?, ?
     WHERE (SELECT count(*) FROM notes WHERE created_at > ?) < ?
       AND (SELECT count(*) FROM notes WHERE created_at > ? AND visitor = ?) < ?`,
  ).bind(body.id, now, name, cents, body.currency, visitor, now - DAY, PER_DAY, now - DAY, visitor, PER_VISITOR).run()
  const row = await env.DB.prepare('SELECT * FROM notes WHERE id = ?').bind(body.id).first()
  return row ? json(200, { note: open(row) }, env) : json(429, { error: 'busy' }, env)
}

async function mark(request, env) {
  const body = await read(request)
  if (!body || typeof body.id !== 'string' || !STATES.includes(body.status)) return json(400, { error: 'form' }, env)
  await env.DB.prepare('UPDATE notes SET status = ? WHERE id = ?').bind(body.status, body.id).run()
  const row = await env.DB.prepare('SELECT * FROM notes WHERE id = ?').bind(body.id).first()
  return row ? json(200, { id: row.id, status: row.status }, env) : json(404, { error: 'not found' }, env)
}

async function sha256(text) {
  const bytes = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text))
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, '0')).join('')
}

/** Compares scrambled values, so the time it takes says nothing about the key. */
async function isOwner(request, env) {
  if (!env.KEY) return false
  return (await sha256(request.headers.get('authorization') ?? '')) === (await sha256(`Bearer ${env.KEY}`))
}
