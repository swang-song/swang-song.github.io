/**
 * The page of one work: what it is and how to get it first, for those in a hurry,
 * then the video and how to use it.
 * Which work it is stands in the page's own HTML file: <body data-work="…">.
 */
import '../styles/base.css'
import '../styles/work.css'
import { icons } from '../app/icons'
import { mountPage, onAction, repaint } from '../app/shell'
import { works } from '../content/portfolio'
import type { Work } from '../content/types'
import { ui } from '../content/ui'
import { html, type SafeHtml } from '../lib/html'
import { getLang, t, type Lang } from '../lib/i18n'
import { playerUrl, youtubeAnswers } from '../lib/video'

const work = works.find((w) => w.id === document.body.dataset.work)
if (!work) throw new Error(`No work "${document.body.dataset.work}" in content/portfolio.ts`)

/** The link that is playing. After a language switch the video waits for its own click again. */
let playing: { url: string; lang: Lang } | null = null

function play(url: string) {
  playing = { url, lang: getLang() }
  repaint()
  document.querySelector<HTMLElement>('.film iframe')?.focus()
}

onAction('play', async (_el, event) => {
  const { ctrlKey, metaKey, shiftKey } = event as MouseEvent
  if (ctrlKey || metaKey || shiftKey) return // opens the link itself, as anywhere
  event.preventDefault()
  const [url, other] = videosOf(work)
  play(url)
  const started = playing
  if (other && playerUrl(url)?.includes('youtube') && !(await youtubeAnswers()) && playing === started) play(other)
})

/** The video in the reader's language first, then the same one on the other site. */
function videosOf({ video: { zh, en } }: Work): string[] {
  return (getLang() === 'zh' ? [zh, en] : [en, zh]).filter((url) => url !== null)
}

/** The cover, or the video behind it. Nothing is loaded from the video site before the click. */
function film(w: Work): SafeHtml {
  const cover = html`<img src="${w.cover}" width="1280" height="720" alt="" />`
  const [url, other] = videosOf(w)
  if (!url) return html`<div class="film">${cover}</div>`
  const player = playing?.lang === getLang() ? playerUrl(playing.url) : null
  return html`
    ${player
      ? html`
          <div class="film ${w.video.tall ? 'film--tall' : 'film--wide'}">
            <iframe src="${player}" title="${t(w.title)}" allow="autoplay; fullscreen; picture-in-picture; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>
          </div>
        `
      : html`
          <a class="film" href="${url}" target="_blank" rel="noopener" ${playerUrl(url) ? html`data-action="play"` : null} aria-label="${t(ui.portfolio.play)}: ${t(w.title)}">
            ${cover}<span class="play">${icons.play}</span>
          </a>
        `}
    ${other ? html`<p class="film-elsewhere"><a href="${other}" target="_blank" rel="noopener">${t(ui.portfolio.playElsewhere)}</a></p>` : null}
  `
}

function get(w: Work): SafeHtml | null {
  if (!w.action) return null
  const { label, href, hint } = w.action
  return html`
    <p class="get">
      ${href
        ? html`<a class="btn" href="${href}" target="_blank" rel="noopener noreferrer">${t(label)}</a>`
        : html`<span class="soon">${t(ui.portfolio.comingSoon)}</span>`}
      ${href && hint ? html`<span class="get__hint">${t(hint)}</span>` : null}
    </p>
  `
}

function howTo(w: Work): SafeHtml | null {
  if (!w.howTo?.length) return null
  return html`
    <section class="how" aria-labelledby="how-h">
      <h2 id="how-h">${t(ui.portfolio.howTo)}</h2>
      <ol>
        ${w.howTo.map((step) => html`<li>${t(step)}</li>`)}
      </ol>
      ${w.picture ? html`<img src="${t(w.picture.src)}" width="${w.picture.width}" height="${w.picture.height}" alt="${t(w.picture.alt)}" loading="lazy" decoding="async" />` : null}
    </section>
  `
}

mountPage({
  id: 'portfolio',
  inner: true,
  title: work.title,
  render: () => html`
    <article class="work-page">
      <p><a class="back" href="./portfolio.html">${t(ui.portfolio.heading)}</a></p>
      <h1>${t(work.title)}</h1>
      <p class="work-page__intro">${t(work.blurb)}</p>
      ${work.note ? html`<p class="work-page__note">${t(work.note)}</p>` : null} ${get(work)} ${film(work)} ${howTo(work)}
    </article>
  `,
})
