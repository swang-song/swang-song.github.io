/**
 * Portfolio: one card per piece of work, leading to its own page, with a filter
 * above them. A category has a button as soon as there is a work in it. The chosen
 * category is kept in the address (#apps, #dayali, #travel), so it can be linked to.
 */
import '../styles/base.css'
import '../styles/filter.css'
import '../styles/portfolio.css'
import { icons } from '../app/icons'
import { mountPage, onAction } from '../app/shell'
import { works } from '../content/portfolio'
import type { Work, WorkKind } from '../content/types'
import { ui } from '../content/ui'
import { html, type SafeHtml } from '../lib/html'
import { pick, t } from '../lib/i18n'

type Filter = 'all' | WorkKind

const HASHES: Record<string, Filter> = { '#apps': 'app', '#dayali': 'dayali', '#travel': 'travel' }
const hashOf = (f: Filter) => Object.keys(HASHES).find((h) => HASHES[h] === f) ?? ''

const kinds = (['app', 'dayali', 'travel'] satisfies WorkKind[]).filter((k) => works.some((w) => w.kind === k))
const fromAddress = (): Filter => kinds.find((k) => k === HASHES[location.hash]) ?? 'all'

let filter = fromAddress()

const shown = (w: Work) => filter === 'all' || w.kind === filter

function card(w: Work): SafeHtml {
  // The title is the link and covers the whole card; "Take a look" only shows that there is one.
  return html`
    <li class="work" id="${w.id}" data-kind="${w.kind}" style="view-transition-name: work-${w.id}" ${shown(w) ? null : html`hidden`}>
      <div class="work__cover">
        <img src="${pick(w.cover)}" width="1280" height="720" alt="" decoding="async" />
        ${w.action ? null : html`<span class="play">${icons.play}</span>`}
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
      <div class="filter" role="group" aria-label="${t(ui.portfolio.filterGroup)}">
        ${filterButton('all', t(ui.portfolio.all))} ${kinds.map((k) => filterButton(k, t(ui.portfolio.kinds[k])))}
      </div>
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
