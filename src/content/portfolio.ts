/**
 * The Portfolio: one card per piece of work. Every work has a page of its own,
 * <id>.html next to index.html, for the video, a short introduction and notes.
 *
 * To add a work: an entry here (newest first), a cover in public/images/covers/
 * and a copy of an existing page such as auto-gladiators-helper.html with the
 * new id, title and description. The tests say what is missing.
 */
import type { Work } from './types'

export const works: Work[] = [
  {
    id: 'auto-gladiators-helper',
    kind: 'app',
    title: { zh: '电子斗蛐蛐助手', en: 'Auto Gladiators Helper' },
    blurb: {
      zh: 'Dota 2 自定义游戏“电子斗蛐蛐”不告诉你下一轮打谁，这个助手告诉你。',
      en: 'Auto Gladiators, a Dota 2 custom game, does not tell you who you fight next. This helper does.',
    },
    cover: './images/covers/auto-gladiators-helper.jpg',
    video: { zh: 'https://www.bilibili.com/video/BV1un2CzrEoW/', en: 'https://youtu.be/Na1EcZK8vvU' },
    action: {
      label: { zh: '点此下载', en: 'Download' },
      href: 'https://github.com/swang-song/AutoGladiatorsHelper/releases/latest/download/AutoGladiatorsHelper.zip',
      hint: { zh: '90 MB，Windows 10 或 11，不用安装。', en: '90 MB, Windows 10 or 11, nothing to install.' },
    },
    howTo: [
      {
        zh: '整个文件夹解压出来，打开 AutoGladiatorsHelper.exe。',
        en: 'Unzip the whole folder and open AutoGladiatorsHelper.exe.',
      },
      {
        zh: 'Dota 2 设成无边框窗口或者窗口模式。游戏用中文、英文都可以。',
        en: 'Set Dota 2 to Borderless Window or Window. The game can be in English or Chinese.',
      },
      {
        zh: '左边的计分板和顶上的回合条不要挡住，助手要读这两块画面。',
        en: 'Keep the scoreboard on the left and the round banner at the top uncovered. The helper reads these two areas of the screen.',
      },
    ],
    picture: {
      src: { zh: './images/auto-gladiators-helper-areas-zh.jpg', en: './images/auto-gladiators-helper-areas-en.jpg' },
      width: 1440,
      height: 900,
      alt: {
        zh: '不要挡住的两块地方：左边的计分板和顶上的回合条',
        en: 'The two areas to keep uncovered: the scoreboard on the left and the round banner at the top',
      },
    },
  },
]
