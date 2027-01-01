/**
 * Two languages, one switch. Every piece of text on the site is written as a
 * pair { zh, en } and picked with t(). The visitor's choice is remembered in
 * this browser; a link can force a language with ?lang=en or ?lang=zh.
 */
export type Lang = 'zh' | 'en'

/** A piece of text in both languages. */
export interface L10n {
  zh: string
  en: string
}

const STORAGE_KEY = 'site.lang'

const isLang = (v: unknown): v is Lang => v === 'zh' || v === 'en'

/**
 * English, unless the address says otherwise (?lang=zh) or this visitor
 * switched before. The browser's own language is deliberately not consulted.
 */
export function pickInitialLang(search: string, stored: string | null): Lang {
  const fromUrl = new URLSearchParams(search).get('lang')
  if (isLang(fromUrl)) return fromUrl
  if (isLang(stored)) return stored
  return 'en'
}

function readStored(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY)
  } catch {
    return null // storage blocked: the choice lasts for this page only
  }
}

function store(lang: Lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang)
  } catch {
    /* see readStored */
  }
}

let current: Lang = 'en'
const listeners = new Set<(lang: Lang) => void>()

export function initLang(): Lang {
  const stored = readStored()
  // Going back to a page that was opened with ?lang= must not undo a newer choice.
  const nav = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
  const search = nav?.type === 'back_forward' && isLang(stored) ? '' : location.search
  current = pickInitialLang(search, stored)
  // A language forced by the link has to survive the click to the next page.
  if (isLang(new URLSearchParams(search).get('lang'))) store(current)
  applyToDocument()
  return current
}

export function getLang(): Lang {
  return current
}

export function setLang(lang: Lang) {
  if (lang === current) return
  current = lang
  store(lang)
  // A ?lang= left in the address would override the new choice on reload.
  const url = new URL(location.href)
  if (url.searchParams.has('lang')) {
    url.searchParams.delete('lang')
    history.replaceState(null, '', url)
  }
  applyToDocument()
  listeners.forEach((fn) => fn(lang))
}

/** For a page the browser kept in memory: catches up with a choice made on another page since. */
export function syncLang() {
  const stored = readStored()
  if (!isLang(stored) || stored === current) return
  current = stored
  applyToDocument()
  listeners.forEach((fn) => fn(stored))
}

export function onLangChange(fn: (lang: Lang) => void) {
  listeners.add(fn)
}

/** The text for the current language. */
export function t(text: L10n): string {
  return text[current]
}

/** The same for something that may be one for both languages, such as a picture without words. */
export function pick(value: string | L10n): string {
  return typeof value === 'string' ? value : t(value)
}

function applyToDocument() {
  document.documentElement.lang = current === 'zh' ? 'zh-CN' : 'en'
}
