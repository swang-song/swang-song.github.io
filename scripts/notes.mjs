// For the owner: lists the notes and marks them.
//
//   node scripts/notes.mjs                 the notes that wait for a check, with amounts
//   node scripts/notes.mjs all             every note
//   node scripts/notes.mjs verify 1a2b     found the payment (the first letters of the id are enough)
//   node scripts/notes.mjs hide 1a2b       take it off the page
//   node scripts/notes.mjs unverify 1a2b   back to waiting
//
// Add --preview to work on the trial notes of the local preview (it has to be running).
// The address and the key are in notes.local, next to package.json: { "url": "https://…/admin", "key": "…" }.
// That file stays on this computer and is never committed.
import { existsSync, readFileSync } from 'node:fs'

const STATUS = { verify: 'verified', hide: 'hidden', unverify: 'unverified' }
const args = process.argv.slice(2).filter((a) => a !== '--preview')
const settings = new URL('../notes.local', import.meta.url)

function stop(message) {
  console.error(message)
  process.exit(1)
}

const preview = args.length !== process.argv.length - 2
if (!preview && !existsSync(settings)) stop('The notes service is not set up yet (no notes.local). Use --preview for the trial notes.')
const { url, key } = preview ? { url: `http://127.0.0.1:${process.env.PORT ?? 4180}/admin`, key: 'preview' } : JSON.parse(readFileSync(settings, 'utf8'))

async function call(body) {
  const res = await fetch(url, { method: body ? 'POST' : 'GET', headers: { authorization: `Bearer ${key}` }, body: body && JSON.stringify(body) })
  if (!res.ok) stop(`The service answered ${res.status}: ${await res.text()}`)
  return res.json()
}

const clock = (ms, timeZone) => new Intl.DateTimeFormat('sv-SE', { timeZone, dateStyle: 'short', timeStyle: 'short' }).format(ms)
const show = (n) => `${n.id.slice(0, 6)}  ${n.status.padEnd(10)}  ${(n.cents / 100).toFixed(2).padStart(9)} ${n.currency}  北京 ${clock(n.created_at, 'Asia/Shanghai')}，墨尔本 ${clock(n.created_at, 'Australia/Melbourne')}  ${n.name ?? '匿名'}`

const [command = 'new', ...ids] = args
const { notes } = await call()
if (command === 'new' || command === 'all') {
  const list = command === 'all' ? notes : notes.filter((n) => n.status === 'unverified')
  console.log(list.map(show).join('\n') || 'Nothing to check.')
} else if (STATUS[command] && ids.length) {
  const picked = ids.map((id) => {
    const found = notes.filter((n) => n.id.startsWith(id))
    return found.length === 1 ? found[0] : stop(`${id} fits ${found.length} notes, nothing was changed.`)
  })
  for (const note of picked) console.log(show({ ...note, ...(await call({ id: note.id, status: STATUS[command] })) }))
} else stop('Unknown command, see the top of this file.')
