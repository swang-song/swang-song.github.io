import { beforeEach, describe, expect, it, vi } from 'vitest'
// @ts-expect-error plain JavaScript, it runs as it is on Cloudflare
import { localNotes } from './local.mjs'

const ORIGIN = 'https://home.example'
const API = 'https://notes.example'
let api: { fetch(r: Request): Promise<Response>; db: { exec(sql: string): void; prepare(sql: string): { all(): Record<string, unknown>[] } }; env: Record<string, unknown> }
let n = 0

const id = () => (++n).toString(16).padStart(32, '0')
const send = (body: unknown, { origin = ORIGIN, ip = '1.1.1.1' } = {}) =>
  api.fetch(new Request(`${API}/notes`, { method: 'POST', headers: { origin, 'cf-connecting-ip': ip }, body: typeof body === 'string' ? body : JSON.stringify(body && !Array.isArray(body) ? { currency: 'CNY', ...body } : body) }))
const list = async () => (await (await api.fetch(new Request(`${API}/notes`))).json()).notes
const admin = (body?: unknown, key = 'secret') =>
  api.fetch(new Request(`${API}/admin`, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${key}` }, body: body ? JSON.stringify(body) : undefined }))

beforeEach(() => {
  vi.useRealTimers()
  api = localNotes(':memory:', { KEY: 'secret', ORIGIN })
})

describe('a note', () => {
  it('is on the list at once, unverified and without the amount', async () => {
    const res = await send({ id: id(), name: ' 小  王 ', amount: '66.6' })
    expect(res.status).toBe(200)
    expect(res.headers.get('access-control-allow-origin')).toBe(ORIGIN)
    const { note } = await res.json()
    expect(note).toEqual({ id: note.id, date: expect.stringMatching(/^\d{4}-\d\d-\d\d$/), name: '小 王', verified: false })
    expect(await list()).toEqual([note])
  })

  it('is anonymous when the name is empty or invisible', async () => {
    for (const name of ['', '   ', undefined, null, '\u200b\u202e']) expect((await (await send({ id: id(), name, amount: '1' }, { ip: `${n}` })).json()).note.name).toBeNull()
  })

  it('is stored once when the page tries again', async () => {
    const note = { id: id(), name: 'a', amount: '1' }
    await send(note)
    expect((await send(note)).status).toBe(200)
    expect(await list()).toHaveLength(1)
  })

  it('carries the day in Beijing', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-28T16:30:00Z') })
    await send({ id: id(), name: 'a', amount: '1' })
    expect((await list())[0].date).toBe('2026-12-29')
  })

  it('is refused when something is wrong with it', async () => {
    const ok = { id: id(), name: 'a', amount: '1' }
    for (const amount of ['', '0', '-5', 'x', '1000000', null, 'Infinity']) expect((await send({ ...ok, amount })).status, String(amount)).toBe(400)
    for (const currency of ['USD', '', null]) expect((await send({ ...ok, currency })).status, String(currency)).toBe(400)
    for (const name of ['看 http://a.b', 'www.x', '加我 taobao.com', 'QQ 12345678', 'x'.repeat(31)]) expect(await (await send({ ...ok, name })).json(), name).toEqual({ error: 'name' })
    for (const body of ['', 'text', 'null', '[]', { ...ok, id: 'x' }, { ...ok, botcheck: true }, 'x'.repeat(2000)]) expect((await send(body)).status).toBe(400)
    expect((await send(ok, { origin: 'https://other.example' })).status).toBe(403)
    expect(await list()).toEqual([])
  })

  it('accepts ordinary names', async () => {
    for (const name of ['Dr.Wang', 'J.R. O’Neil', '阿伟🎉', "'; DROP TABLE x;--", '<b>hi</b>']) expect((await (await send({ id: id(), name, amount: '1' }, { ip: name.length + 'x' + n })).json()).note?.name).toBe(name)
  })
})

describe('spam', () => {
  it('stops after five notes a day from one visitor, and starts again the next day', async () => {
    vi.useFakeTimers({ now: new Date('2026-12-28T10:00:00Z') })
    for (let i = 0; i < 5; i++) expect((await send({ id: id(), name: '', amount: '1' })).status).toBe(200)
    expect((await send({ id: id(), name: '', amount: '1' })).status).toBe(429)
    expect((await send({ id: id(), name: '', amount: '1' }, { ip: '2.2.2.2' })).status).toBe(200)
    vi.setSystemTime(new Date('2026-12-29T10:00:01Z'))
    expect((await send({ id: id(), name: '', amount: '1' })).status).toBe(200)
    expect(api.db.prepare('SELECT visitor FROM notes WHERE visitor IS NOT NULL').all()).toHaveLength(1)
  })

  it('stops after fifty notes a day from everybody', async () => {
    for (let i = 0; i < 50; i++) await send({ id: id(), name: '', amount: '1' }, { ip: `10.0.0.${i}` })
    expect((await send({ id: id(), name: '', amount: '1' }, { ip: '9.9.9.9' })).status).toBe(429)
    expect(await list()).toHaveLength(50)
  })

  it('never stores an address', async () => {
    await send({ id: id(), name: 'a', amount: '1' }, { ip: '203.0.113.7' })
    expect(JSON.stringify(api.db.prepare('SELECT * FROM notes').all())).not.toContain('203.0')
  })
})

describe('the owner', () => {
  it('sees the amount and changes the state', async () => {
    const note = { id: id(), name: 'a', amount: '66.6' }
    await send(note)
    expect((await (await admin()).json()).notes).toEqual([{ id: note.id, created_at: expect.any(Number), name: 'a', cents: 6660, currency: 'CNY', status: 'unverified' }])
    expect((await admin({ id: note.id, status: 'verified' })).status).toBe(200)
    expect((await list())[0].verified).toBe(true)
    await admin({ id: note.id, status: 'hidden' })
    expect(await list()).toEqual([])
    expect((await admin({ id: note.id, status: 'paid' })).status).toBe(400)
    expect((await admin({ id: 'nobody', status: 'verified' })).status).toBe(404)
  })

  it('sees which money it was', async () => {
    await send({ id: id(), name: 'a', amount: '5', currency: 'AUD' })
    expect((await (await admin()).json()).notes[0]).toMatchObject({ cents: 500, currency: 'AUD' })
  })

  it('needs the key, and the door stays shut when no key is set', async () => {
    expect((await admin(undefined, 'wrong')).status).toBe(403)
    expect((await admin({ id: 'x', status: 'verified' }, '')).status).toBe(403)
    api.env.KEY = undefined
    for (const key of ['undefined', '']) expect((await admin(undefined, key)).status).toBe(403)
  })

  it('has a page of its own, with nothing private in it', async () => {
    await send({ id: id(), name: '小王', amount: '66.6' })
    const res = await api.fetch(new Request(`${API}/check`))
    expect(res.headers.get('content-type')).toContain('text/html')
    const page = await res.text()
    expect(page).toContain('核对登记')
    for (const secret of ['小王', '66.6', 'secret']) expect(page).not.toContain(secret)
  })
})
