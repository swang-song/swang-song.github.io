/** The first page: who I am, the timeline (newest first), and referees. */
import '../styles/base.css'
import '../styles/resume.css'
import { mountPage, onAction } from '../app/shell'
import { site } from '../config/site'
import { referees } from '../content/referees'
import { about, timeline } from '../content/resume'
import type { Referee, SubItem, TimelineEntry } from '../content/types'
import { ui } from '../content/ui'
import { formatRange } from '../lib/dates'
import { html, type SafeHtml } from '../lib/html'
import { getLang, t } from '../lib/i18n'

function hero(): SafeHtml {
  const zh = getLang() === 'zh'
  const email = site.contact.emailParts.join('@')
  return html`
    <section class="hero">
      <div class="hero__text">
        <h1 class="hero__name">${t(site.name)}</h1>
        <p class="hero__sign">${t(site.signature)}</p>
        <p class="hero__about">${t(about)}</p>
        <p class="hero__links">
          <a class="more" href="mailto:${email}">${email}</a>
          <a class="more" href="${site.contact.github}" target="_blank" rel="noopener noreferrer me">${t(ui.contact.github)}</a>
        </p>
      </div>
      <img
        class="hero__photo"
        src="./images/portrait.jpg"
        width="700"
        height="840"
        alt="${zh ? `${t(site.name)}的照片` : `Photo of ${t(site.name)}`}"
      />
    </section>
  `
}

function subItem(sub: SubItem): SafeHtml {
  return html`
    <li class="sub">
      <span class="sub__label">${t(sub.label)}</span>
      <span class="sub__fact">${sub.fact ? t(sub.fact) : null}</span>
      <span class="sub__when">${formatRange(sub, getLang())}</span>
      ${sub.links?.length
        ? html`
            <span class="sub__links">
              ${sub.links.map(
                (l) => html`<a class="more" href="${l.href}" target="_blank" rel="noopener noreferrer" aria-label="${t(sub.label)}: ${t(l.label)}">${t(l.label)}</a>`,
              )}
            </span>
          `
        : null}
    </li>
  `
}

function entry(e: TimelineEntry): SafeHtml {
  return html`
    <li class="entry" id="${e.id}">
      <p class="entry__when">${formatRange(e, getLang())}</p>
      <div class="entry__body">
        <h3 class="entry__title">${t(e.title)}</h3>
        ${e.place ? html`<p class="entry__place">${t(e.place)}</p>` : null}
        ${e.story ? html`<p class="entry__story">${t(e.story)}</p>` : null}
        ${e.subs?.length ? html`<ul class="subs">${e.subs.map(subItem)}</ul>` : null}
        ${e.work
          ? html`<p class="entry__link"><a class="more" href="./${e.work}.html" aria-label="${t(ui.resume.seeWork)}: ${t(e.title)}">${t(ui.resume.seeWork)}</a></p>`
          : null}
      </div>
    </li>
  `
}

function referee(r: Referee): SafeHtml {
  return html`
    <li class="referee">
      <h3 class="referee__name">${t(r.name)}</h3>
      <p class="referee__role">${t(r.role)}</p>
      <p>${t(r.about)}</p>
      <p class="referee__contact">
        ${r.profileUrl ? html`<a class="more" href="${r.profileUrl}" target="_blank" rel="noopener noreferrer">${t(ui.resume.profile)}</a>` : null}
        ${r.contact
          ? html`<button type="button" class="reveal" data-action="contact" data-contact="${r.contact}" data-focus-key="contact-${r.id}" aria-expanded="false" aria-label="${t(ui.resume.contact)}: ${t(r.name)}">${t(ui.resume.contact)}</button>`
          : null}
      </p>
    </li>
  `
}

/** Closes the bubble with contact details, if one is open. */
function closeContact() {
  document.querySelector('.bubble')?.remove()
  document.querySelector('.reveal[aria-expanded="true"]')?.setAttribute('aria-expanded', 'false')
}

onAction('contact', (button) => {
  const wasOpen = button.getAttribute('aria-expanded') === 'true'
  closeContact()
  if (wasOpen) return
  const [email, phone] = atob(button.dataset.contact ?? '').split('|')
  button.setAttribute('aria-expanded', 'true')
  button.insertAdjacentHTML(
    'afterend',
    html`<span class="bubble"><a href="mailto:${email}">${email}</a>${phone ? html`<a href="tel:${phone.replaceAll(' ', '')}">${phone}</a>` : null}</span>`.value,
  )
  document.querySelector('.bubble')?.scrollIntoView({ block: 'nearest' })
})
document.addEventListener('click', (event) => {
  if (!(event.target as Element).closest('.reveal, .bubble')) closeContact()
})
document.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !document.querySelector('.bubble')) return
  const button = document.querySelector<HTMLElement>('.reveal[aria-expanded="true"]')
  closeContact()
  button?.focus()
})

mountPage({
  id: 'resume',
  title: null,
  render: () => html`
    ${hero()}
    <section class="block" aria-labelledby="timeline-h">
      <h2 id="timeline-h">${t(ui.resume.timelineHeading)}</h2>
      <ol class="entries">
        ${timeline.map(entry)}
      </ol>
    </section>
    <section class="block" aria-labelledby="referees-h">
      <h2 id="referees-h">${t(ui.resume.refereesHeading)}</h2>
      <ul class="referees">
        ${referees.map(referee)}
      </ul>
    </section>
  `,
})
