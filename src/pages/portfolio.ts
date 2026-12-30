/**
 * Portfolio: one card per piece of work, leading to its own page. As soon as
 * there are both apps and videos a filter appears. The chosen category is kept
 * in the address (#apps, #videos), so a filtered view can be linked to.
 */
import '../styles/base.css'
import '../styles/portfolio.css'
import { icons } from '../app/icons'
import { mountPage, onAction } from '../app/shell'
import { works } from '../content/portfolio'
import type { Work, WorkKind } from '../content/types'
import { ui } from '../content/ui'
import { html, type SafeHtml } from '../lib/html'
import { t } from '../lib/i18n'

type Filter = 'all' | WorkKind

const HASHES: Record<string, Filter> = { '#apps': 'app', '#videos': 'video' }
const hashOf = (f: Filter) => Object.keys(HASHES).find((h) => HASHES[h] === f) ?? ''

/** With one kind of work there is nothing to choose. */
const hasFilter = new Set(works.map((w) => w.kind)).size > 1
const fromAddress = (): Filter => (hasFilter && HASHES[location.hash]) || 'all'

let filter = fromAddress()

const shown = (w: Work) => filter === 'all' || w.kind === filter

function card(w: Work): SafeHtml {
  // The title is the link and covers the whole card; "Take a look" only shows that there is one.
  return html`
    <li class="work" id="${w.id}" data-kind="${w.kind}" style="view-transition-name: work-${w.id}" ${shown(w) ? null : html`hidden`}>
      <div class="work__cover">
        <img src="${w.cover}" width="1280" height="720" alt="" decoding="async" />
        ${w.kind === 'video' ? html`<span class="play">${icons.play}</span>` : null}
      </div>
      <h2 class="work__title"><a href="./${w.id}.html">${t(w.title)}</a></h2>
      <p class="work__blurb">${t(w.blurb)}</p>
      ${w.note ? html`<p class="work__note">${t(w.note)}</p>` : null}
      <p class="work__open" aria-hidden="true"><span class="more">${t(ui.portfolio.open)}</span></p>
    </li>
  `
}

function applyFilter(next: Filter) {
  filter = next
  const update = () => {
    document.querySelectorAll<HTMLElement>('.work').forEach((el) => (el.hidden = filter !== 'all' && el.dataset.kind !== filter))
    document.querySelectorAll<HTMLElement>('[data-filter]').forEach((el) => el.setAttribute('aria-pressed', String(el.dataset.filter === filter)))
  }
  // Cards slide to their new places where the browser can do that.
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches
  if (document.startViewTransition && !still) document.startViewTransition(update)
  else update()
}

onAction('filter', (el) => {
  const next = el.dataset.filter as Filter
  if (next === filter) return
  history.replaceState(null, '', location.pathname + location.search + hashOf(next))
  applyFilter(next)
})
window.addEventListener('hashchange', () => applyFilter(fromAddress()))

const filterButton = (f: Filter, label: string) =>
  html`<button type="button" class="filter__btn" data-action="filter" data-filter="${f}" data-focus-key="filter-${f}" aria-pressed="${f === filter ? 'true' : 'false'}">${label}</button>`

mountPage({
  id: 'portfolio',
  title: ui.nav.portfolio,
  render: () => html`
    <header class="page-head">
      <h1>${t(ui.portfolio.heading)}</h1>
      ${hasFilter
        ? html`
            <div class="filter" role="group" aria-label="${t(ui.portfolio.filterGroup)}">
              ${filterButton('all', t(ui.portfolio.all))} ${filterButton('app', t(ui.portfolio.kinds.app))} ${filterButton('video', t(ui.portfolio.kinds.video))}
            </div>
          `
        : null}
    </header>
    <ul class="works">
      ${works.map(card)}
    </ul>
    <p class="support">
      ${t(ui.portfolio.support)}
      <a class="more" href="./support.html">${t(ui.portfolio.supportLink)}</a>
    </p>
  `,
})
