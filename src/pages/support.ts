/**
 * Support: a few words, the way to pay, a two-field note for those who paid, and
 * the list. Only the way to pay differs: English has a card payment page, Chinese
 * has the WeChat and Alipay codes, and neither mentions the other. A note joins the
 * list at once, as "unverified" until the owner has found the payment.
 */
import '../styles/base.css'
import '../styles/support.css'
import { mountPage, repaint } from '../app/shell'
import { site } from '../config/site'
import { card, china, note, supportIntro } from '../content/support'
import { ui } from '../content/ui'
import { formatDay } from '../lib/dates'
import { html, type SafeHtml } from '../lib/html'
import { getLang, t } from '../lib/i18n'
import { loadSupporters, newId, sendNote, type Supporter } from '../lib/supporters'

/** On this computer and the home Wi-Fi the preview answers itself, so trying it out never touches the real list. */
const api = /^(localhost$|127\.|192\.168\.|10\.|172\.(1[6-9]|2\d|3[01])\.)/.test(location.hostname) ? '/notes' : site.supporters.api

let supporters: Supporter[] = []

/** What is typed so far. The page is painted anew on a language switch, so the fields cannot keep it themselves. */
const draft = { id: newId(), name: '', amount: '' }
let status: 'idle' | 'sending' | 'sent' | 'name_refused' | 'busy' | 'failed' | 'closed' = 'idle'

function english(): SafeHtml {
  if (!card.url) return html`<p class="soon">${card.soon}</p>`
  return html`
    <div class="pay">
      <div class="code">
        <img src="${card.image}" alt="${card.imageAlt}" />
        <p>${card.scan}</p>
      </div>
      <div class="pay__here">
        <h2 id="pay-h">${card.here}</h2>
        <ul class="pay__amounts" aria-labelledby="pay-h">
          ${card.amounts.map((n) => html`<li><a class="btn" href="${card.url}?prefilled_amount=${n * 100}" target="_blank" rel="noopener noreferrer">A$${n}</a></li>`)}
          <li><a class="btn btn--quiet" href="${card.url}" target="_blank" rel="noopener noreferrer">${card.other}</a></li>
        </ul>
      </div>
    </div>
  `
}

function chinese(): SafeHtml {
  return html`
    <ul class="codes">
      ${china.codes.map(
        (c) => html`
          <li class="code">
            ${c.image ? html`<img src="${c.image}" alt="${c.name}" />` : html`<div class="code__empty">${china.soon}</div>`}
            <p>${c.name}</p>
          </li>
        `,
      )}
    </ul>
  `
}

function noteForm(): SafeHtml {
  const sending = status === 'sending'
  const message = status === 'idle' || status === 'sending' ? null : t(note.status[status])
  return html`
    <form class="note" id="note" aria-labelledby="note-h">
      <h2 id="note-h">${t(note.heading)}</h2>
      <p class="note__help">${t(note.help)}</p>
      <div class="note__fields">
        <label class="field">
          <span>${t(note.name)}</span>
          <input name="name" type="text" maxlength="30" autocomplete="off" placeholder="${t(note.nameEmpty)}" value="${draft.name}" data-focus-key="note-name" />
        </label>
        <label class="field">
          <span>${t(note.amount)}</span>
          <input name="amount" type="number" inputmode="decimal" min="0.01" max="999999" step="0.01" required autocomplete="off" value="${draft.amount}" data-focus-key="note-amount" />
        </label>
        <input class="note__trap" name="botcheck" type="checkbox" tabindex="-1" aria-hidden="true" />
        <button class="btn" type="submit" data-focus-key="note-send" ${sending ? html`disabled` : null}>${t(sending ? note.sending : note.send)}</button>
      </div>
      <p class="note__status" role="status">${message}</p>
    </form>
  `
}

function list(): SafeHtml | null {
  if (!supporters.length) return null
  return html`
    <section class="thanks" aria-labelledby="list-h">
      <h2 id="list-h">${t(ui.support.listHeading)}</h2>
      <ul class="supporters">
        ${supporters.map(
          (s) => html`
            <li>
              <span class="supporters__name">${s.name ?? t(ui.support.anonymous)}</span>
              <span class="supporters__when">${formatDay(s.date, getLang())}</span>
              <span class="supporters__state ${s.verified ? 'is-verified' : ''}">${t(s.verified ? ui.support.verified : ui.support.unverified)}</span>
            </li>
          `,
        )}
      </ul>
    </section>
  `
}

function setStatus(next: typeof status) {
  status = next
  repaint()
}

async function send(form: HTMLFormElement) {
  if (status === 'sending') return
  // Nothing is connected yet: say so instead of pretending.
  if (!api) return setStatus('closed')
  const botcheck = (form.elements.namedItem('botcheck') as HTMLInputElement).checked
  setStatus('sending')
  const currency = getLang() === 'zh' ? 'CNY' : 'AUD'
  const result = await sendNote(api, { ...draft, currency, botcheck })
  // What was typed stays after a refusal, so trying again is one click.
  if (typeof result === 'string') return setStatus(result === 'name' ? 'name_refused' : result)
  Object.assign(draft, { id: newId(), name: '', amount: '' })
  supporters = [result, ...supporters.filter((s) => s.id !== result.id)]
  setStatus('sent')
}

document.addEventListener('input', (event) => {
  const el = event.target as HTMLInputElement
  if (el.form?.id !== 'note') return
  if (el.name !== 'name' && el.name !== 'amount') return
  draft[el.name] = el.value
  draft.id = newId() // a changed note is a new one
})
document.addEventListener('submit', (event) => {
  const form = event.target as HTMLFormElement
  if (form.id !== 'note') return
  event.preventDefault()
  void send(form)
})

mountPage({
  id: 'support',
  title: ui.nav.support,
  render: () => html`
    <header class="page-head">
      <h1>${t(supportIntro.heading)}</h1>
      <p class="page-head__intro">${t(supportIntro.body)}</p>
    </header>
    ${getLang() === 'zh' ? chinese() : english()} ${noteForm()}
    <div id="list">${list()}</div>
  `,
})

// The list is extra: if it cannot be loaded, the page is complete without it.
if (api) {
  loadSupporters(api)
    .then((loaded) => {
      const known = new Set(loaded.map((s) => s.id))
      supporters = [...supporters.filter((s) => !known.has(s.id)), ...loaded]
      // Only the list: somebody may be typing in the form above it.
      const box = document.getElementById('list')
      if (box) box.innerHTML = list()?.value ?? ''
    })
    .catch(() => {})
}
