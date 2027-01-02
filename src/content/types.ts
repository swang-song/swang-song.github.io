/**
 * Shapes of the content files. All wording lives in src/content/*.ts as
 * { zh, en } pairs; pages only lay it out.
 */
import type { L10n } from '../lib/i18n'

export interface TextLink {
  label: L10n
  href: string
}

/** One line under a timeline entry: a paper, an award, a job on the side. */
export interface SubItem {
  id: string
  /** 'YYYY' or 'YYYY-MM'. A date with a month is shown with it. */
  start: string
  end?: string
  label: L10n
  fact?: L10n
  links?: TextLink[]
}

export interface TimelineEntry {
  id: string
  /** 'YYYY' or 'YYYY-MM'. A date with a month is shown with it. */
  start: string
  end?: string
  /** Shown instead of the computed date (for "until 2011" and the like). */
  dateLabel?: L10n
  title: L10n
  /** School, company or city. */
  place?: L10n
  /** First person, a few sentences: how I thought and what I did. */
  story?: L10n
  subs?: SubItem[]
  /** id of the matching work in content/portfolio.ts. */
  work?: string
}

export interface Referee {
  id: string
  name: L10n
  role: L10n
  /** How this person knows me, and which part of my work. */
  about: L10n
  profileUrl?: string
  /**
   * 'email|phone' in base64, unpacked and shown only on a click. It keeps the
   * details out of sight and away from simple harvesting bots; it is no secret.
   * To make one: node -p "btoa('name@example.com|0400 000 000')"
   */
  contact?: string
}

/** The categories of the Portfolio: what a work is about, not that there is a video, since every work has one. */
export type WorkKind = 'app' | 'dayali' | 'travel'

export interface Film {
  /** 16:9 picture under public/. One per language if it has words in it. */
  cover: string | L10n
  /** The normal Bilibili link for Chinese, the YouTube link for English. null shows the cover alone. */
  video: {
    zh: string | null
    en: string | null
    /**
     * Bilibili's own numbers for the film and its file: its player on phones shows an error without them.
     * They are in the embed code under 分享 on the film's page. A replaced file gets a new cid.
     */
    bilibili?: { aid: number; cid: number }
    /** 9:16 instead of 16:9 */
    tall?: boolean
  }
  /** '36:50'. Shown where there is a trailer to choose between. */
  length?: string
  /** What the second film is called when it is not a trailer. */
  name?: L10n
}

export interface Work extends Film {
  id: string
  kind: WorkKind
  title: L10n
  blurb: L10n
  /** A line that must travel with the work. */
  note?: L10n
  /** A second, shorter film on the same page. Two buttons above the picture switch between them. */
  trailer?: Film
  /** Apps and the Da Ya Li pages: where to get it, and what to know before the click. null shows "coming soon" instead of a link. */
  action?: { label: L10n; href: string | null; hint?: L10n }
  /** Short steps and things to watch out for. */
  howTo?: L10n[]
  /** A picture under the steps. One per language, since it may have words in it. */
  picture?: { src: L10n; width: number; height: number; alt: L10n }
}

export type SocialPlatform =
  | 'douyin'
  | 'wechat-channels'
  | 'xiaohongshu'
  | 'bilibili'
  | 'tiktok'
  | 'instagram'
  | 'facebook'
  | 'threads'
  | 'x'
  | 'youtube'

export interface SocialLink {
  platform: SocialPlatform
  /** null where the platform has no page on the web: the account is named, but there is nothing to open. */
  url: string | null
}
