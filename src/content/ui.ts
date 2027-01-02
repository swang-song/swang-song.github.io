/** Short interface texts shared by all pages: navigation, buttons, labels. */
import type { L10n } from '../lib/i18n'
import type { SocialPlatform, WorkKind } from './types'

export const ui = {
  nav: {
    resume: { zh: '简历', en: 'Resume' },
    portfolio: { zh: '作品集', en: 'Portfolio' },
    support: { zh: '支持', en: 'Support' },
    main: { zh: '主导航', en: 'Main' },
  },
  /** Names the language it switches TO, in that language. */
  lang: {
    toZh: { zh: '中文', en: '中文' },
    toEn: { zh: 'English', en: 'English' },
  },
  skip: { zh: '跳到正文', en: 'Skip to content' },

  contact: {
    email: { zh: '邮箱', en: 'Email' },
    github: { zh: 'GitHub', en: 'GitHub' },
  },

  resume: {
    timelineHeading: { zh: '时间线', en: 'Timeline' },
    refereesHeading: { zh: '推荐人', en: 'Referees' },
    profile: { zh: '学校主页', en: 'Profile page' },
    contact: { zh: '联系方式', en: 'Contact' },
    seeWork: { zh: '看作品', en: 'See it' },
  },

  portfolio: {
    heading: { zh: '作品集', en: 'Portfolio' },
    filterGroup: { zh: '分类', en: 'Category' },
    all: { zh: '全部', en: 'All' },
    kinds: {
      app: { zh: '应用', en: 'Apps' },
      dayali: { zh: '大鸭梨', en: 'Da Ya Li' },
      travel: { zh: '旅行', en: 'Travel' },
    } satisfies Record<WorkKind, L10n>,
    comingSoon: { zh: '即将发布', en: 'Coming soon' },
    open: { zh: '点开看看', en: 'Take a look' },
    play: { zh: '播放', en: 'Play' },
    filmGroup: { zh: '完整版或短的', en: 'Full film or the short one' },
    fullFilm: { zh: '完整版', en: 'Full film' },
    trailer: { zh: '预告片', en: 'Trailer' },
    /** Under the video: the way out when its site does not open. Chinese plays Bilibili, English YouTube. */
    playElsewhere: { zh: '打不开？去 YouTube 看', en: 'Not playing? Watch on Bilibili' },
    howTo: { zh: '怎么用', en: 'How to use it' },
    support: {
      zh: '如果你觉得有意思，欢迎支持一下作者。',
      en: 'If you found it interesting, please consider supporting the author.',
    },
    supportLink: { zh: '去支持', en: 'Support' },
  },

  support: {
    listHeading: { zh: '谢谢你们', en: 'Thank you' },
    anonymous: { zh: '匿名', en: 'Anonymous' },
    verified: { zh: '已核对', en: 'Verified' },
    unverified: { zh: '未核对', en: 'Unverified' },
  },

  social: {
    heading: { zh: '在这些平台找到我', en: 'Find me on' },
    platforms: {
      douyin: { zh: '抖音', en: 'Douyin' },
      'wechat-channels': { zh: '微信视频号', en: 'WeChat Channels' },
      xiaohongshu: { zh: '小红书', en: 'rednote' },
      bilibili: { zh: '哔哩哔哩', en: 'Bilibili' },
      tiktok: { zh: 'TikTok', en: 'TikTok' },
      instagram: { zh: 'Instagram', en: 'Instagram' },
      facebook: { zh: 'Facebook', en: 'Facebook' },
      threads: { zh: 'Threads', en: 'Threads' },
      x: { zh: 'X', en: 'X' },
      youtube: { zh: 'YouTube', en: 'YouTube' },
    } satisfies Record<SocialPlatform, L10n>,
  },
} as const
