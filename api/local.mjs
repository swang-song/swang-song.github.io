/** Runs the notes service on this computer, on an SQLite file: for the local preview and the tests. */
import { readFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import worker from './public/_worker.js'

/** The few calls of Cloudflare's D1 that _worker.js uses. */
function d1(db) {
  const wrap = (sql, args = []) => ({
    bind: (...next) => wrap(sql, next),
    all: async () => ({ results: db.prepare(sql).all(...args) }),
    first: async () => db.prepare(sql).get(...args) ?? null,
    run: async () => db.prepare(sql).run(...args),
  })
  return { prepare: (sql) => wrap(sql) }
}

/** The only file the service hands out. */
const ASSETS = {
  fetch: async () => new Response(readFileSync(new URL('public/check.html', import.meta.url)), { headers: { 'content-type': 'text/html; charset=utf-8' } }),
}

export function localNotes(file, settings = {}) {
  const db = new DatabaseSync(file)
  db.exec(readFileSync(new URL('schema.sql', import.meta.url), 'utf8'))
  const env = { DB: d1(db), ASSETS, ...settings }
  return { env, db, fetch: (request) => worker.fetch(request, env) }
}
