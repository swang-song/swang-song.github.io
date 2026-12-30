/** People who know my work. */
import type { Referee } from './types'

export const referees: Referee[] = [
  {
    id: 'zheng',
    name: { zh: '郑老师（Jinchuan Zheng）', en: 'Prof. Jinchuan Zheng' },
    role: { zh: '教授，斯威本科技大学', en: 'Professor, Swinburne University of Technology' },
    about: {
      zh: '我的博士副导师，了解我在电子和控制方向的工作。',
      en: 'My PhD co-supervisor. Knows my work in electronics and control.',
    },
    profileUrl: 'https://experts.swinburne.edu.au/1600-jinchuan-zheng',
  },
  {
    id: 'wang-qianqian',
    name: { zh: '王芊芊', en: 'Qianqian Wang' },
    role: { zh: '前厅经理，墨尔本大鸭梨', en: 'Front of House Manager, Da Ya Li, Melbourne' },
    about: { zh: '了解我在大鸭梨的工作。', en: 'Knows my work at Da Ya Li.' },
    contact: 'cWlhbjM5ODg5MTQwNEBnbWFpbC5jb218MDQ2NiAwMDAgMTYw',
  },
]
