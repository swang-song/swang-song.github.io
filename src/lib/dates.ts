/**
 * Dates in the content files are 'YYYY' or 'YYYY-MM' strings; day precision
 * is only used for supporter records.
 */
import type { L10n, Lang } from './i18n'

export interface YearMonth {
  year: number
  /** 1 to 12, or null when only the year is known or wanted. */
  month: number | null
}

export function parseYm(text: string): YearMonth {
  const m = /^(\d{4})(?:-(\d{2}))?$/.exec(text)
  if (!m) throw new Error(`Bad date "${text}": expected YYYY or YYYY-MM`)
  const month = m[2] ? Number(m[2]) : null
  if (month !== null && (month < 1 || month > 12)) throw new Error(`Bad month in "${text}"`)
  return { year: Number(m[1]), month }
}

const MONTHS_EN = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Sep 2014" / "2014 年 9 月", or just the year when there is no month. */
export function formatYm(ym: YearMonth, lang: Lang): string {
  if (ym.month === null) return String(ym.year)
  return lang === 'zh' ? `${ym.year} 年 ${ym.month} 月` : `${MONTHS_EN[ym.month - 1]} ${ym.year}`
}

/** "2014 – 2018", "Jan – Apr 2026" / "2026 年 1 – 4 月", or a single date. */
export function formatRange(item: { start: string; end?: string; dateLabel?: L10n }, lang: Lang): string {
  if (item.dateLabel) return item.dateLabel[lang]
  const start = parseYm(item.start)
  const end = item.end ? parseYm(item.end) : null
  if (!end) return formatYm(start, lang)
  if (end.year === start.year && start.month !== null && end.month !== null) {
    // Same year: say the year once.
    return lang === 'zh'
      ? `${start.year} 年 ${start.month} – ${end.month} 月`
      : `${MONTHS_EN[start.month - 1]} – ${formatYm(end, lang)}`
  }
  return `${formatYm(start, lang)} – ${formatYm(end, lang)}`
}

/** "2026-12-20" to "20 Dec 2026" / "2026 年 12 月 20 日". Returns the input unchanged if it is not a date. */
export function formatDay(iso: string, lang: Lang): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!m) return iso
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])]
  if (month < 1 || month > 12) return iso
  return lang === 'zh' ? `${year} 年 ${month} 月 ${day} 日` : `${day} ${MONTHS_EN[month - 1]} ${year}`
}
