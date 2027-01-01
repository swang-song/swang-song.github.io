/**
 * Checks on the content files themselves. These catch the mistakes that are
 * easy to make when editing text by hand: a missing translation, a link to an
 * entry that was renamed, dates out of order. They run before every deploy.
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { describe, expect, it } from 'vitest'
import { site } from '../config/site'
import { parseYm } from '../lib/dates'
import { works } from './portfolio'
import { playerUrl } from '../lib/video'
import { referees } from './referees'
import { about, timeline } from './resume'
import { card, china, note, supportIntro } from './support'
import { ui } from './ui'

/** A file under public/, named the way the content names it. */
const inPublic = (path: string) => fileURLToPath(new URL(`../../public/${path}`, import.meta.url))
/** A file next to index.html. */
const inRoot = (path: string) => fileURLToPath(new URL(`../../${path}`, import.meta.url))

type Pair = { path: string; zh: unknown; en: unknown }

/** Finds every { zh, en } text pair anywhere inside a value. */
function collectPairs(value: unknown, path: string, out: Pair[]) {
  if (Array.isArray(value)) {
    value.forEach((v, i) => collectPairs(v, `${path}[${i}]`, out))
  } else if (typeof value === 'object' && value !== null) {
    const obj = value as Record<string, unknown>
    if ('zh' in obj && 'en' in obj && Object.keys(obj).length === 2) out.push({ path, zh: obj.zh, en: obj.en })
    else for (const [k, v] of Object.entries(obj)) collectPairs(v, `${path}.${k}`, out)
  }
}

const pairs: Pair[] = []
collectPairs({ about, timeline }, 'resume', pairs)
// Video addresses have the same shape as texts, but may be empty.
collectPairs(works.map((w) => ({ ...w, video: null, trailer: { ...w.trailer, video: null } })), 'portfolio', pairs)
collectPairs({ supportIntro, note }, 'support', pairs)
collectPairs(referees, 'referees', pairs)
collectPairs(ui, 'ui', pairs)
collectPairs({ name: site.name, signature: site.signature }, 'site', pairs)

describe('every text exists in both languages', () => {
  it.each(pairs.map((p) => [p.path, p] as const))('%s', (_path, p) => {
    expect(typeof p.zh).toBe('string')
    expect(typeof p.en).toBe('string')
    expect((p.zh as string).trim()).not.toBe('')
    expect((p.en as string).trim()).not.toBe('')
  })

  it('found the content', () => {
    expect(pairs.length).toBeGreaterThan(60)
  })

  it('keeps Chinese out of the English text, apart from the switch to 中文', () => {
    const offenders = pairs.filter((p) => p.path !== 'ui.lang.toZh' && /[一-鿿]/.test(p.en as string))
    expect(offenders.map((p) => p.path)).toEqual([])
  })

  it('shows the name in Chinese on the Chinese pages', () => {
    expect(site.name).toEqual({ zh: '汪商炯', en: 'Shangjiong Wang' })
  })
})

describe('timeline', () => {
  /** Months since year 0; a plain year counts from January. */
  const at = (text: string) => {
    const { year, month } = parseYm(text)
    return year * 12 + (month ?? 1)
  }

  it('has unique ids', () => {
    const ids = timeline.flatMap((e) => [e.id, ...(e.subs ?? []).map((s) => s.id)])
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('is listed newest first', () => {
    const ends = timeline.map((e) => at(e.end ?? e.start))
    for (let i = 1; i < ends.length; i++) expect(ends[i], timeline[i].id).toBeLessThanOrEqual(ends[i - 1])
  })

  it('has valid dates, and no period ends before it starts', () => {
    for (const item of [...timeline, ...timeline.flatMap((e) => e.subs ?? [])]) {
      expect(at(item.end ?? item.start), item.id).toBeGreaterThanOrEqual(at(item.start))
    }
  })

  it('gives the year of birth only', () => {
    expect(timeline.find((e) => e.id === 'born')?.start).toMatch(/^\d{4}$/)
  })
})

describe('portfolio', () => {
  const ids = works.map((w) => w.id)
  const films = works.flatMap((w) => (w.trailer ? [w, w.trailer] : [w]))

  it('has unique ids that do not clash with the filter addresses', () => {
    expect(new Set(ids).size).toBe(ids.length)
    expect(ids).not.toContain('apps')
    expect(ids).not.toContain('dayali')
    expect(ids).not.toContain('travel')
  })

  it('has every item the timeline points at', () => {
    for (const e of timeline) if (e.work) expect(ids, e.id).toContain(e.work)
  })

  it('has a page for every work, and no page or cover without one', () => {
    const pages = readdirSync(inRoot('.')).filter((f) => f.endsWith('.html') && !['index.html', 'portfolio.html', 'support.html'].includes(f))
    expect(pages.sort()).toEqual(ids.map((id) => `${id}.html`).sort())
    for (const w of works) {
      const page = readFileSync(inRoot(`${w.id}.html`), 'utf8')
      expect(page).toContain(`data-work="${w.id}"`)
      expect(page).toContain(`<title>${w.title.en} · `)
      expect(page).toContain(`<meta name="description" content="${w.blurb.en}" />`)
    }
    expect(readdirSync(inPublic('images/covers')).map((f) => `./images/covers/${f}`).sort()).toEqual(films.flatMap(({ cover }) => (typeof cover === 'string' ? cover : Object.values(cover))).sort())
  })

  it('has the pictures under the steps', () => {
    for (const src of works.flatMap((w) => (w.picture ? Object.values(w.picture.src) : []))) expect(existsSync(inPublic(src)), src).toBe(true)
  })

  it('plays Bilibili in Chinese and YouTube in English', () => {
    for (const { video } of films) {
      if (video.zh) expect(playerUrl(video.zh, video.bilibili), video.zh).toMatch(/player\.bilibili\.com.*&aid=\d+&cid=\d+&/)
      if (video.en) expect(playerUrl(video.en), video.en).toContain('youtube-nocookie.com')
    }
  })

  it('says how long both films are where there is a trailer', () => {
    for (const w of works) if (w.trailer) for (const f of [w, w.trailer]) expect(f.length, w.id).toMatch(/^\d+:\d\d$/)
  })

  it('offers an action on every app and on no trip', () => {
    for (const w of works) if (w.kind !== 'dayali') expect(Boolean(w.action), w.id).toBe(w.kind === 'app')
  })
})

describe('settings and links', () => {
  it('uses https for every outside link', () => {
    const urls = [
      site.contact.github,
      card.url,
      ...works.flatMap((w) => [w.action?.href, w.video.zh, w.video.en]),
      ...referees.map((r) => r.profileUrl),
      ...timeline.flatMap((e) => (e.subs ?? []).flatMap((s) => (s.links ?? []).map((l) => l.href))),
      ...site.socials.map((s) => s.url),
    ].filter((u): u is string => typeof u === 'string')
    for (const u of urls) expect(u).toMatch(/^https:\/\//)
  })

  it('names every account once, and only WeChat Channels has no page to open', () => {
    const names = site.socials.map((s) => s.platform)
    const leftOut = ['threads', 'tiktok']
    expect([...names, ...leftOut].sort()).toEqual(Object.keys(ui.social.platforms).sort())
    expect(site.socials.filter((s) => !s.url).map((s) => s.platform)).toEqual(['wechat-channels'])
  })

  it('packs the contact details of a referee as e-mail and phone', () => {
    for (const r of referees) if (r.contact) expect(atob(r.contact), r.id).toMatch(/^[^|\s]+@[^|\s]+\|[\d ]+$/)
  })

  it('keeps the two ways to pay apart', () => {
    const texts = (lang: 'zh' | 'en') => pairs.filter((p) => p.path.startsWith('support.')).map((p) => p[lang]).join()
    expect(`${texts('en')}${JSON.stringify(card)}`).not.toMatch(/wechat|alipay|china|[\u4e00-\u9fff]/i)
    expect(`${texts('zh')}${JSON.stringify(china)}`).not.toMatch(/ko-?fi|stripe|海外|国外/i)
  })

  it('has an image behind every payment code', () => {
    for (const c of china.codes) if (c.image) expect(existsSync(inPublic(c.image)), c.image).toBe(true)
  })
})
