/**
 * Site-wide settings: the switches and addresses that are not page wording.
 * Everything a non-programmer is likely to change later lives in this file or
 * in src/content/.
 */
import type { SocialLink } from '../content/types'
import type { L10n } from '../lib/i18n'

export const site = {
  /** Shown in the header, on the first page and in the browser tab. */
  name: {
    zh: '汪商炯',
    en: 'Shangjiong Wang',
  } satisfies L10n,

  /** The same words as on the platforms: I am still that young boy on YouTube, Instagram, Facebook and X. */
  signature: {
    zh: '我还是那个少年',
    en: 'I am still that young boy',
  } satisfies L10n,

  contact: {
    // Stored in two pieces and joined in the browser, to keep it away from
    // the simplest address-harvesting bots.
    emailParts: ['shangjiongwang', 'gmail.com'] as [string, string],
    github: 'https://github.com/swang-song',
  },

  /**
   * Accounts on video and social platforms, shown at the end of every page in
   * this order: the English ones first, then the Chinese ones. While this list is
   * empty the whole "find me on" block is hidden. Threads and TikTok are left out
   * for now, because the videos there do not play properly.
   */
  socials: [
    { platform: 'youtube', url: 'https://www.youtube.com/@ShangjiongWang' },
    { platform: 'instagram', url: 'https://www.instagram.com/shangjiongwang/' },
    { platform: 'facebook', url: 'https://www.facebook.com/profile.php?id=100088858689870' },
    // { platform: 'threads', url: 'https://www.threads.com/@shangjiongwang' },
    // { platform: 'tiktok', url: 'https://www.tiktok.com/@shangjiong' },
    { platform: 'x', url: 'https://x.com/ShangjiongWang' },
    { platform: 'douyin', url: 'https://www.douyin.com/user/MS4wLjABAAAA-VinQeCwnJ7ywu9AaxO97gIcVmV4S-LiDWTeqye8DrQuvOCXc5Q0h3GXUOj0RenP' },
    { platform: 'xiaohongshu', url: 'https://www.xiaohongshu.com/user/profile/636f028e000000001f015556' },
    { platform: 'bilibili', url: 'https://space.bilibili.com/3546685158459586' },
    { platform: 'wechat-channels', url: null }, // only inside the WeChat app
  ] as SocialLink[],

  supporters: {
    /**
     * The address of the notes service (api/), ending in /notes. While it is null
     * the form says that it is not open yet. The local preview always uses its own.
     */
    api: 'https://home-notes-7l4.pages.dev/notes' as string | null,
  },
}
