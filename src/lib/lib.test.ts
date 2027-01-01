import { describe, expect, it } from 'vitest'
import { formatDay, formatRange, formatYm, parseYm } from './dates'
import { esc, html, raw } from './html'
import { pickInitialLang } from './i18n'
import { newId, parseSupporters } from './supporters'
import { playerUrl } from './video'

describe('dates', () => {
  it('parses a year and a year-month', () => {
    expect(parseYm('1995')).toEqual({ year: 1995, month: null })
    expect(parseYm('2014-09')).toEqual({ year: 2014, month: 9 })
  })

  it('rejects anything else, so a typo in a content file fails loudly', () => {
    for (const bad of ['', '14-09', '2014-9', '2014-13', '2014-00', '2014-09-01', 'now']) {
      expect(() => parseYm(bad)).toThrow()
    }
  })

  it('formats in both languages', () => {
    expect(formatYm(parseYm('2026-07'), 'en')).toBe('Jul 2026')
    expect(formatYm(parseYm('2026-07'), 'zh')).toBe('2026 年 7 月')
    expect(formatYm(parseYm('1995'), 'zh')).toBe('1995')
    expect(formatDay('2026-12-20', 'en')).toBe('20 Dec 2026')
    expect(formatDay('2026-12-20', 'zh')).toBe('2026 年 12 月 20 日')
    expect(formatDay('not a date', 'en')).toBe('not a date')
  })

  it('writes a period once per year', () => {
    expect(formatRange({ start: '2014', end: '2018' }, 'en')).toBe('2014 – 2018')
    expect(formatRange({ start: '2026-01', end: '2026-04' }, 'en')).toBe('Jan – Apr 2026')
    expect(formatRange({ start: '2026-01', end: '2026-04' }, 'zh')).toBe('2026 年 1 – 4 月')
    expect(formatRange({ start: '2017-09', end: '2019-12' }, 'en')).toBe('Sep 2017 – Dec 2019')
    expect(formatRange({ start: '2026-07' }, 'zh')).toBe('2026 年 7 月')
    expect(formatRange({ start: '2008', end: '2011', dateLabel: { zh: '到 2011', en: 'Until 2011' } }, 'zh')).toBe('到 2011')
  })
})

describe('supporters', () => {
  const good = { id: 'a1', date: '2026-12-01', name: 'Alice', verified: true }

  it('reads well-formed records and skips the rest', () => {
    expect(parseSupporters({ notes: [null, 'text', { name: 'no date' }, { ...good, date: '2026/12/01' }, good] })).toEqual([good])
  })

  it('treats a missing name as anonymous and anything but true as unverified', () => {
    const [s] = parseSupporters({ notes: [{ id: 'a1', date: '2026-12-01', verified: 'yes' }] })
    expect(s).toEqual({ id: 'a1', date: '2026-12-01', name: null, verified: false })
  })

  it('returns nothing for an answer that is not a list', () => {
    for (const bad of [null, undefined, 3, 'x', [], {}, { notes: 'x' }]) expect(parseSupporters(bad)).toEqual([])
  })

  it('makes a new id every time', () => {
    expect(newId()).toMatch(/^[0-9a-f]{32}$/)
    expect(newId()).not.toBe(newId())
  })
})

describe('video links', () => {
  it('finds the player behind YouTube and Bilibili links', () => {
    const youtube = 'https://www.youtube-nocookie.com/embed/rQ1m80KghEE?autoplay=1&rel=0'
    for (const link of ['https://youtube.com/shorts/rQ1m80KghEE', 'https://www.youtube.com/watch?v=rQ1m80KghEE&t=3', 'https://youtu.be/rQ1m80KghEE?si=x']) expect(playerUrl(link), link).toBe(youtube)
    expect(playerUrl('https://www.bilibili.com/video/BV1dw2NzuEUX/')).toBe('https://player.bilibili.com/player.html?bvid=BV1dw2NzuEUX&autoplay=1&danmaku=0')
    expect(playerUrl('https://www.bilibili.com/video/BV1dw2NzuEUX/', { aid: 12, cid: 345 })).toBe('https://player.bilibili.com/player.html?bvid=BV1dw2NzuEUX&aid=12&cid=345&autoplay=1&danmaku=0')
  })

  it('leaves other links alone', () => {
    for (const link of ['https://www.youtube.com/@ShangjiongWang', 'https://space.bilibili.com/3546685158459586', 'https://example.com/video/1', 'https://youtu.be/']) expect(playerUrl(link), link).toBeNull()
  })
})

describe('html', () => {
  it('escapes interpolated text', () => {
    expect(html`<p>${'<b>&"\''}</p>`.value).toBe('<p>&lt;b&gt;&amp;&quot;&#39;</p>')
    expect(esc('a<b')).toBe('a&lt;b')
  })

  it('keeps nested templates and raw markup as markup', () => {
    expect(html`<ul>${[1, 2].map((n) => html`<li>${n}</li>`)}</ul>`.value).toBe('<ul><li>1</li><li>2</li></ul>')
    expect(html`<i>${raw('<svg/>')}</i>`.value).toBe('<i><svg/></i>')
  })

  it('renders nothing for null, undefined and false', () => {
    expect(html`a${null}${undefined}${false}b`.value).toBe('ab')
  })
})

describe('language choice', () => {
  it('is English unless the address or an earlier choice says otherwise', () => {
    expect(pickInitialLang('', null)).toBe('en')
    expect(pickInitialLang('', 'zh')).toBe('zh')
    expect(pickInitialLang('?lang=en', 'zh')).toBe('en')
    expect(pickInitialLang('?lang=zh', null)).toBe('zh')
    expect(pickInitialLang('?lang=fr', 'de')).toBe('en')
  })
})
