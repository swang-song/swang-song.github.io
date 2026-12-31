/**
 * The resume page: a short About, then the timeline.
 *
 * Written in the first person. Each entry says in a few sentences how I
 * thought and what I did; papers and awards hang underneath as one-liners.
 * Add new entries at the TOP: the list is kept, and shown, newest first.
 */
import type { L10n } from '../lib/i18n'
import type { TimelineEntry } from './types'

export const about: L10n = {
  zh: '电子、控制、机器人、DL/AI，我都能干。本科和硕士在杭州电子科技大学，博士在墨尔本的斯威本科技大学。进入领域，钻研领域，发现问题，理解问题，提出解决方案，做出实用的东西，把复杂的东西简单化。就这一套，我贯穿始终。',
  en: 'I work across electronics, control, robotics, deep learning and AI. I did my bachelor’s and master’s at Hangzhou Dianzi University, and my PhD at Swinburne University of Technology in Melbourne. At every stage, I have worked the same way: get into the field, find the problem, understand the cause, build something to solve it, and make complex things simple.',
}

const paper: L10n = { zh: '论文', en: 'Paper' }
const code: L10n = { zh: '代码', en: 'Code' }

export const timeline: TimelineEntry[] = [
  {
    id: 'worktime',
    start: '2026-07',
    title: { zh: 'WorkTime 打卡记工时', en: 'WorkTime' },
    story: {
      zh: '上班点一下，下班点一下，工时和工资它自己算。我很多朋友现在还在用。',
      en: 'Tap when you start, tap when you stop. It works out the hours and the pay. A lot of my friends still use it.',
    },
    work: 'work-time',
  },
  {
    id: 'agh',
    start: '2026-01',
    end: '2026-04',
    title: { zh: '电子斗蛐蛐助手', en: 'Auto Gladiators Helper' },
    story: {
      zh: '电子斗蛐蛐是 Dota 2 的自定义游戏，八个人每轮两两对战，下一轮打谁，游戏不告诉你。我自己找出了配对的规律，做了这个助手，提前告诉你对手是谁。',
      en: 'Auto Gladiators is a Dota 2 custom game. Eight players are paired off every round, and the game does not tell you who you fight next. I worked out the matchmaking rule and built a helper that tells you in advance.',
    },
    work: 'auto-gladiators-helper',
  },
  {
    id: 'phd',
    start: '2022',
    end: '2026',
    title: { zh: '博士', en: 'PhD' },
    place: { zh: '斯威本科技大学，墨尔本', en: 'Swinburne University of Technology, Melbourne' },
    story: {
      zh: '博士我尝试了一个全新的领域，用深度学习做时间序列预测。我自己去了解，在新的领域也做出了东西。',
      en: 'For my PhD I tried a field that was completely new to me: time series forecasting with deep learning. I learned it on my own, and I built something there as well.',
    },
    subs: [
      {
        id: 'dspf',
        start: '2025',
        label: { zh: 'DSPF', en: 'DSPF' },
        fact: {
          zh: '时间序列预测框架，独立预测均值与方差',
          en: 'A framework for time series forecasting that predicts the mean and variance separately',
        },
        links: [
          { label: paper, href: 'https://doi.org/10.1109/ICAMechS68051.2025.11181014' },
          { label: code, href: 'https://github.com/swang-song/DSPF' },
        ],
      },
      {
        id: 've',
        start: '2024',
        label: { zh: 'VE', en: 'VE' },
        fact: { zh: '帮已有的预测模型学到变量之间的关系', en: 'Helps existing forecasting models learn how variables are related' },
        links: [
          { label: paper, href: 'https://doi.org/10.1109/ICAMechS63130.2024.10818803' },
          { label: code, href: 'https://github.com/swang-song/VE' },
        ],
      },
      {
        id: 'tutor',
        start: '2023',
        end: '2026',
        label: { zh: '助教', en: 'Sessional Tutor' },
        fact: {
          zh: '电路与电子、机电系统设计、控制工程',
          en: 'Circuits and Electronics, Mechatronics Systems Design, Control Engineering',
        },
      },
    ],
  },
  {
    id: 'master',
    start: '2018',
    end: '2021',
    title: { zh: '硕士', en: 'Master’s' },
    place: { zh: '杭州电子科技大学', en: 'Hangzhou Dianzi University' },
    story: {
      zh: '硕士的毕业要求里有一条，要发一篇论文。我想挑战一下自己，我觉得我能行，就去做了，一做就做出来了。',
      en: 'One of the requirements for the master’s degree was a published paper. I wanted to challenge myself, and I believed I could do it. I went for it, and I did it.',
    },
    subs: [
      {
        id: 'npc',
        start: '2021',
        label: { zh: '三电平逆变器', en: 'Three-level inverter' },
        fact: { zh: '一个控制框架，同时解决三个已知的问题', en: 'One control framework for three known issues' },
        links: [{ label: paper, href: 'https://doi.org/10.1109/ACPEE51499.2021.9437038' }],
      },
    ],
  },
  {
    id: 'bachelor',
    start: '2014',
    end: '2018',
    title: { zh: '本科', en: 'Bachelor’s' },
    place: { zh: '杭州电子科技大学', en: 'Hangzhou Dianzi University' },
    story: {
      zh: '那时候深度学习的浪潮起来了，我很好奇，做毕设的时候就自己看了机器学习的西瓜书。看到 BP 算法，我发现它和控制有个共通的地方，都是要让误差归零。我就自己用 BP 给线控转向的控制器做了自适应调参。',
      en: 'The deep learning wave was rising and I was curious, so for my thesis I taught myself machine learning from a textbook. When I got to backpropagation, I saw that it has something in common with control: both bring an error down to zero. So I used backpropagation to build a steer-by-wire controller that tunes itself.',
    },
    subs: [
      {
        id: 'smartcar',
        start: '2016',
        label: { zh: '全国大学生智能汽车竞赛', en: 'NXP Cup Smart Car Race' },
        fact: { zh: '全国总决赛一等奖', en: 'First Prize, National Finals (China)' },
      },
    ],
  },
  {
    id: 'highschool',
    start: '2011',
    end: '2014',
    title: { zh: '高中', en: 'High school' },
    place: { zh: '温州私立第一实验学校', en: 'Wenzhou No.1 Private Experimental School' },
    story: {
      zh: '全额奖学金。',
      en: 'Full scholarship.',
    },
  },
  {
    id: 'school',
    start: '2008', // middle school; only used to keep the list in order
    end: '2011',
    dateLabel: { zh: '到 2011', en: 'Until 2011' },
    title: { zh: '小学到初中', en: 'Primary and middle school' },
    story: {
      zh: '成绩一直名列前茅。',
      en: 'Always near the top of the class.',
    },
  },
  {
    id: 'born',
    start: '1995',
    title: { zh: '出生', en: 'Born' },
  },
]
