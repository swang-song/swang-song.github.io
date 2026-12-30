# Personal homepage

A small static site: Resume, Portfolio and Support, in English (default) and Chinese.
Built with Vite and plain TypeScript. No framework, no backend, no external CDN.

## Run it

```
npm install
npm run dev        # local preview with live reload
npm test           # content and logic checks
npm run build      # typecheck, then build into dist/
npm run preview    # serve the built dist/ locally
```

## Where to change things

| I want to change… | Edit this file |
|---|---|
| Name, signature, email, social links | `src/config/site.ts` |
| Resume: About and timeline (add new entries at the top) | `src/content/resume.ts` |
| Referees | `src/content/referees.ts` |
| Portfolio: one entry per work, with its video, link and short notes | `src/content/portfolio.ts` |
| The page of a work: its address, tab title and description | `<id>.html`, one per work |
| Portfolio covers, 1280x720 JPG | `public/images/covers/` |
| Support page: text, payment link, payment codes | `src/content/support.ts` |
| Address of the notes service (the list of supporters) | `src/config/site.ts` |
| Button and heading labels | `src/content/ui.ts` |
| Photo crop | `scripts/make-photo.mjs`, then `npm run make:photo` |

Every piece of text is a pair: `{ zh: '…', en: '…' }`. The tests fail if one side is missing.

Links to one category, once there are both apps and videos: `portfolio.html#apps` and `portfolio.html#videos`.
Links to one language: add `?lang=zh` or `?lang=en`.

## Layout

```
index.html, portfolio.html, support.html  one HTML entry per page
<id>.html      one per work in the Portfolio
src/
  config/      site-wide settings
  content/     all words on the site, in both languages
  lib/         small helpers (i18n, dates, supporters, html)
  pages/       one script per page
  app/         header, footer, language switch
  styles/      one stylesheet per page plus base.css
public/
  images/      photo, covers and favicon
api/           the notes service: stores the notes, runs on Cloudflare Pages
scripts/       cuts the photo and the pay codes; notes.mjs checks the notes
```

## Notes from supporters

A note sent from the Support page is on the list at once, marked "unverified". The amount
is stored (yuan from the Chinese page, Australian dollars from the English one) but never
shown. After finding the payment in WeChat, Alipay or Stripe, tap
"收到了" on the owner's page, `<the service>/check#<the key>`, or on this computer:

```
node scripts/notes.mjs                  what waits for a check, with amounts
node scripts/notes.mjs verify 1a2b      mark it verified
node scripts/notes.mjs hide 1a2b        take it off the page
```

Add `--preview` for the trial notes of the local preview, whose owner's page is
`http://localhost:4180/check#preview`. How the service was put online is at
the top of `api/wrangler.toml`.

## Publishing

`.github/workflows/deploy.yml` builds and publishes `dist/` to GitHub Pages on every
push to `main`. In the repository settings, set Pages → Source to "GitHub Actions".
Asset paths are relative, so the site works at `user.github.io` and at
`user.github.io/any-repo-name/` without changes.
