/**
 * What every page shares: the header (navigation and language switch), the
 * footer, and the paint loop.
 *
 * A page is a function that returns its HTML for the current language.
 * Changing the language, or any page state, simply paints again; clicks are
 * handled by one listener that looks for data-action attributes, so nothing
 * has to be re-attached after a repaint.
 */
import { site } from '../config/site'
import { ui } from '../content/ui'
import { html, type SafeHtml } from '../lib/html'
import { socialIcon } from './social-icons'
import { getLang, initLang, onLangChange, setLang, syncLang, t, type L10n, type Lang } from '../lib/i18n'

export type PageId = 'resume' | 'portfolio' | 'support'

interface PageSpec {
  /** Its place in the navigation. */
  id: PageId
  /** A page underneath the one in the navigation, such as one work of the Portfolio. */
  inner?: boolean
  /** Browser tab title; null means just the person's name. */
  title: L10n | null
  render: () => SafeHtml
}

const NAV: { id: PageId; href: string }[] = [
  { id: 'resume', href: './' },
  { id: 'portfolio', href: './portfolio.html' },
  { id: 'support', href: './support.html' },
]

type ActionHandler = (el: HTMLElement, event: Event) => void
const actions = new Map<string, ActionHandler>()

/** Registers what happens when an element with data-action="name" is clicked. */
export function onAction(name: string, handler: ActionHandler) {
  actions.set(name, handler)
}

let spec: PageSpec | null = null

function header({ id, inner }: PageSpec): SafeHtml {
  const other: Lang = getLang() === 'zh' ? 'en' : 'zh'
  return html`
    <a class="skip" href="#main" data-action="skip">${t(ui.skip)}</a>
    <header class="site-header">
      <div class="site-header__inner">
        <a class="brand" href="./">${t(site.name)}</a>
        <nav class="site-nav" aria-label="${t(ui.nav.main)}">
          ${NAV.map(
            (item) => html`
              <a class="site-nav__link" href="${item.href}" ${item.id === id ? html`aria-current="${inner ? 'true' : 'page'}"` : null}>${t(ui.nav[item.id])}</a>
            `,
          )}
        </nav>
        <button type="button" class="pill" data-action="lang" data-lang="${other}" data-focus-key="lang" lang="${other === 'zh' ? 'zh-CN' : 'en'}">
          ${t(other === 'zh' ? ui.lang.toZh : ui.lang.toEn)}
        </button>
      </div>
    </header>
  `
}

function footer(): SafeHtml {
  const email = site.contact.emailParts.join('@')
  // Under a platform that has no page to open: the name to look for in its app.
  const name = html`<span lang="zh-CN">${site.name.zh}</span>`
  const lookFor = html`<span class="social__note">${getLang() === 'zh' ? html`搜“${name}”` : html`Search “${name}”`}</span>`
  // The whole "find me on" block is absent until at least one account is listed.
  const socials = site.socials.length
    ? html`
        <div class="social">
          <p id="social-heading">${t(ui.social.heading)}</p>
          <ul class="social__list" aria-labelledby="social-heading">
            ${site.socials.map((s) => {
              const face = html`${socialIcon(s.platform)}<span>${t(ui.social.platforms[s.platform])}</span>`
              return s.url
                ? html`<li><a class="social__item" href="${s.url}" target="_blank" rel="noopener noreferrer me">${face}</a></li>`
                : html`<li><span class="social__item">${face}${lookFor}</span></li>`
            })}
          </ul>
        </div>
      `
    : null

  return html`
    <footer class="site-footer">
      <div class="site-footer__inner">
        ${socials}
        <p>© ${new Date().getFullYear()} ${t(site.name)}</p>
        <p class="site-footer__links">
          <a href="mailto:${email}">${t(ui.contact.email)}</a>
          <a href="${site.contact.github}" target="_blank" rel="noopener noreferrer me">${t(ui.contact.github)}</a>
        </p>
      </div>
    </footer>
  `
}

/** Paints the current page again, keeping the scroll position, the keyboard focus and the caret. */
export function repaint() {
  if (!spec) return
  const app = document.getElementById('app')
  if (!app) return
  const focused = document.activeElement as HTMLElement | null
  const focusKey = focused?.dataset?.focusKey
  const caret = focused instanceof HTMLInputElement ? focused.selectionStart : null
  const scrollY = window.scrollY

  app.innerHTML = html`
    ${header(spec)}
    <main id="main" class="page page--${spec.id}" tabindex="-1">${spec.render()}</main>
    ${footer()}
  `.value
  document.title = spec.title ? `${t(spec.title)} · ${t(site.name)}` : t(site.name)

  if (focusKey) {
    const el = app.querySelector<HTMLElement>(`[data-focus-key="${CSS.escape(focusKey)}"]`)
    el?.focus({ preventScroll: true })
    // A new field starts with the caret in front of its text. A number field does not say where it was: the end will do.
    if (el instanceof HTMLInputElement) {
      if (caret !== null) el.setSelectionRange(caret, caret)
      else [el.value, el.value] = ['', el.value]
    }
  }
  // Back to the same place at once, without any animation.
  window.scrollTo({ top: scrollY, behavior: 'instant' })
}

/**
 * Repaints in the other language without losing the reader's place. The two
 * languages differ in length, so the same pixel position would be a different
 * paragraph: remember which item is at the top of the screen and put it back.
 */
function repaintKeepingPlace() {
  const headerBottom = document.querySelector('.site-header')?.getBoundingClientRect().bottom ?? 0
  const top = (el: Element) => el.getBoundingClientRect().top
  const anchors = [...document.querySelectorAll('main [id]')].filter((el) => el.getClientRects().length > 0)
  const anchor =
    window.scrollY > 0
      ? (anchors.find((el) => top(el) >= headerBottom && top(el) < window.innerHeight) ??
        anchors.filter((el) => top(el) < headerBottom).pop())
      : undefined
  const before = anchor ? top(anchor) : 0
  repaint()
  const after = anchor && document.getElementById(anchor.id)
  if (after) window.scrollBy({ top: top(after) - before, behavior: 'instant' })
}

/** The element named by the address's #anchor, or null when there is none or it is malformed. */
function anchorTarget(): HTMLElement | null {
  try {
    return document.getElementById(decodeURIComponent(location.hash.slice(1)))
  } catch {
    return null
  }
}

/** Starts a page. Call once from each page's entry file. */
export function mountPage(page: PageSpec) {
  spec = page
  initLang()

  onAction('lang', (el) => {
    const lang = el.dataset.lang
    if (lang === 'zh' || lang === 'en') setLang(lang)
  })
  // Moves the focus only: the address may be holding a portfolio filter.
  onAction('skip', (_el, event) => {
    event.preventDefault()
    document.getElementById('main')?.focus()
  })
  onLangChange(repaintKeepingPlace)
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) syncLang()
  })

  document.addEventListener('click', (event) => {
    const el = (event.target as HTMLElement | null)?.closest<HTMLElement>('[data-action]')
    if (!el) return
    actions.get(el.dataset.action ?? '')?.(el, event)
  })

  repaint()

  // The content did not exist when the browser first looked for #anchor, so
  // go there now.
  anchorTarget()?.scrollIntoView()
}
