import type { DefaultTheme } from 'vitepress'

export const sidebar: DefaultTheme.SidebarMulti = {
  '/': [
    {
      text: 'Overview',
      items: [{ text: '指北', link: '/' }],
    },
    {
      text: 'Foundations',
      items: [
        { text: 'CS50x · 计算机科学导论', link: '/cs50x/' },
        { text: 'Missing Semester · 缺失的一课', link: '/missing-semester/' },
        { text: 'CS50P · Python 编程导论', link: '/cs50p/' },
        { text: 'CS50 2D · 2D 游戏开发导论', link: '/cs50-2d/' },
      ],
    },
  ],
  '/cs50x/': [
    {
      text: 'CS50x',
      items: [{ text: '索引', link: '/cs50x/' }],
    },
    {
      text: '本地工作流',
      items: [
        { text: '搭建本地运行环境', link: '/cs50x/setup' },
        { text: '怎么写 Makefile', link: '/cs50x/makefile' },
      ],
    },
    {
      text: 'C',
      items: [
        { text: '怎么调试 C 代码', link: '/cs50x/gdb' },
        { text: '怎么理解递归', link: '/cs50x/recursion' },
        { text: '怎么理解指针', link: '/cs50x/pointers' },
      ],
    },
  ],
  '/missing-semester/': [
    {
      text: 'Missing Semester',
      items: [{ text: '索引', link: '/missing-semester/' }],
    },
  ],
  '/cs50p/': [
    {
      text: 'CS50P',
      items: [{ text: '索引', link: '/cs50p/' }],
    },
    {
      text: 'Python',
      items: [{ text: '正则表达式', link: '/cs50p/regex' }],
    },
  ],
  '/cs50-2d/': [
    {
      text: 'CS50 2D',
      items: [{ text: '索引', link: '/cs50-2d/' }],
    },
  ],
}
