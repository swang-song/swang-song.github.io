/**
 * The Support page. What still has to be registered is null, and the page says
 * so in its place. The address of the notes service is in src/config/site.ts.
 *
 *   card.url              the Stripe payment link, https://buy.stripe.com/...
 *                         After changing it run: npm run make:codes
 *   china.codes[].image   a picture in public/images/, made by scripts/make-codes.mjs.
 *                         To take a code down, delete its line.
 */
import type { L10n } from '../lib/i18n'

export const supportIntro = {
  heading: { zh: '支持一下', en: 'Support my work' } satisfies L10n,
  body: {
    zh: '我做的应用或视频，要是对您有用，或者您觉得有意思，可以支持一下。多少都行，谢谢您！',
    en: 'If one of my apps or videos was useful to you, or you found it interesting, you can support my work. Any amount is fine. Thank you!',
  } satisfies L10n,
}

/**
 * Each language shows only its own way to pay and never mentions the other:
 * WeChat and Alipay in Chinese, a card payment page (Stripe) in English. So these
 * texts have no translation. Everything else on the page is the same in both.
 */
export const card = {
  url: 'https://buy.stripe.com/6oUeVe1suec510reqlafS00' as string | null,
  image: './images/pay-card.svg',
  imageAlt: 'QR code of the payment page',
  scan: 'Scan with your phone',
  here: 'Or pay on this device',
  /** Australian dollars, filled in on the payment page. The visitor can still change them there. */
  amounts: [1, 5, 10],
  other: 'Other',
  soon: 'Coming soon',
}

export const china = {
  codes: [
    { name: '微信赞赏码', image: './images/pay-wechat.png' },
    { name: '支付宝收款码', image: './images/pay-alipay.png' },
  ] as { name: string; image: string | null }[],
  soon: '准备中',
}

/** The short note after paying. What was paid through a code or a link does not say who it was. */
export const note = {
  heading: { zh: '付完登记一下', en: 'Paid? Add your name' },
  help: { zh: '名字会显示在下面，金额不公开。', en: 'Your name will appear below. The amount stays private.' },
  name: { zh: '名字', en: 'Name' },
  nameEmpty: { zh: '不填就是匿名', en: 'Leave blank to stay anonymous' },
  /** The Chinese page is paid in yuan, the English one in Australian dollars. */
  amount: { zh: '金额（元）', en: 'Amount (A$)' },
  send: { zh: '登记', en: 'Add' },
  sending: { zh: '正在发送', en: 'Sending' },
  status: {
    sent: { zh: '登记好了，已经在下面的名单里。谢谢您！', en: 'Done, you are on the list below. Thank you!' },
    name_refused: { zh: '名字最多 30 个字，不能有网址或号码。', en: 'Names can have up to 30 characters, and no web addresses or phone numbers.' },
    busy: { zh: '今天登记得太多了，请明天再来。', en: 'Too many entries today. Please try again tomorrow.' },
    failed: {
      zh: '没发出去，请再点一次。一直不行的话，发邮件告诉我就好，邮箱在页面最下面。',
      en: 'That did not go through, please try again. If it keeps failing, just email me. The address is at the end of the page.',
    },
    closed: { zh: '登记还没开通，这次没有发出去。', en: 'This form is not open yet, so nothing was sent.' },
  },
} satisfies Record<string, L10n | Record<string, L10n>>
