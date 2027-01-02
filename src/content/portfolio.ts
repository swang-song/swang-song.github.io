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
    id: 'dayali-ideas',
    kind: 'dayali',
    title: { zh: '大鸭梨建议汇总', en: 'Da Ya Li: my suggestions for improvement' },
    blurb: {
      zh: '我当服务员时看到的问题，背后的原因，和我想到的改法。',
      en: 'The problems I saw as a waiter, what caused them, and what I would change.',
    },
    cover: './images/covers/dayali-ideas.jpg',
    note: { zh: '已离职。', en: 'I have since left Da Ya Li.' },
    video: { zh: 'https://www.bilibili.com/video/BV1vY2YzXEv4/', bilibili: { aid: 117886081499157, cid: 44977423774 }, en: 'https://youtu.be/delvFvYMIk4' },
    length: '13:40',
    trailer: {
      name: { zh: '2分钟版', en: 'In 2 minutes' },
      cover: { zh: './images/covers/dayali-ideas-short-zh.jpg', en: './images/covers/dayali-ideas-short-en.jpg' },
      video: { zh: 'https://www.bilibili.com/video/BV1WZ2vzVE9z/', bilibili: { aid: 117886584623081, cid: 44980701649 }, en: 'https://youtu.be/SA8etz_0tTM' },
      length: '2:01',
    },
    action: {
      label: { zh: '点此打开完整的建议文件和 Demo', en: 'Open the full proposal and demos' },
      href: 'https://swang-song.github.io/dayali-proposal.html',
      hint: {
        zh: '顾客原话、新点菜系统、大鸭梨 App、出单模拟器都在里面，点开就能看。',
        en: 'With the guests’ own words, the new ordering demo, the app demo and the order simulator, all there to look at.',
      },
    },
  },
  {
    id: 'tasmania',
    kind: 'travel',
    title: { zh: '塔斯马尼亚 GO GO GO！', en: 'Tasmania GO GO GO!' },
    blurb: { zh: '五天，四个人，一座岛。', en: 'Five days, four friends, one island.' },
    cover: { zh: './images/covers/tasmania-zh.jpg', en: './images/covers/tasmania-en.jpg' },
    video: { zh: 'https://www.bilibili.com/video/BV1c324zCEkB/', bilibili: { aid: 117881400529288, cid: 44953767012 }, en: 'https://youtu.be/EaoPRqUQnwc' },
    length: '36:50',
    trailer: {
      cover: { zh: './images/covers/tasmania-trailer-zh.jpg', en: './images/covers/tasmania-trailer-en.jpg' },
      video: { zh: 'https://www.bilibili.com/video/BV1ui24z4ExR/', bilibili: { aid: 117881132160312, cid: 44953176130 }, en: 'https://www.youtube.com/shorts/EGmyaCj2AYM', tall: true },
      length: '1:53',
    },
  },
  {
    id: 'work-time',
    kind: 'app',
    title: { zh: 'WorkTime 打卡记工时', en: 'WorkTime' },
    blurb: {
      zh: '上班点一下，下班点一下，工时和工资它自己算。',
      en: 'Tap when you start, tap when you stop. It works out the hours and the pay.',
    },
    cover: './images/covers/work-time.jpg',
    video: { zh: 'https://www.bilibili.com/video/BV1jP2DziEps/', bilibili: { aid: 117879202779191, cid: 44938365059 }, en: 'https://youtu.be/vEMLgZrEX94' },
    action: {
      label: { zh: '点此进入记工时页面', en: 'Open WorkTime' },
      href: 'https://swang-song.github.io/worktime/',
      hint: { zh: '安卓和 iPhone 都能用，浏览器打开就行。', en: 'Opens in the browser, on Android and iPhone.' },
    },
    howTo: [
      {
        zh: '用 iPhone 的话，先把它添加到主屏幕，再开始记。图标里的记录和 Safari 里的是分开的。',
        en: 'On an iPhone, add it to your home screen first, then start logging. The icon and Safari keep separate records.',
      },
      {
        zh: '记录只存在你自己的手机上。换手机之前，先在 Settings 里导出一份备份。',
        en: 'Your records stay on your own phone. Export a backup in Settings before you change phones.',
      },
    ],
  },
  {
    id: 'auto-gladiators-helper',
    kind: 'app',
    title: { zh: '电子斗蛐蛐助手', en: 'Auto Gladiators Helper' },
    blurb: {
      zh: 'Dota 2 自定义游戏“电子斗蛐蛐”不告诉你下一轮打谁，这个助手告诉你。',
      en: 'Auto Gladiators, a Dota 2 custom game, does not tell you who you fight next. This helper does.',
    },
    cover: './images/covers/auto-gladiators-helper.jpg',
    video: { zh: 'https://www.bilibili.com/video/BV1un2CzrEoW/', bilibili: { aid: 117875360729098, cid: 44921389505 }, en: 'https://youtu.be/Na1EcZK8vvU' },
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
