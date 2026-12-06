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
        { text: '怎么搭建本地运行环境', link: '/cs50x/setup' },
        { text: '怎么写 Makefile', link: '/cs50x/makefile' },
      ],
    },
    {
      text: 'C',
      items: [
        { text: 'C 语言是怎么运行的', link: '/cs50x/c' },
        { text: '怎么用 GDB 和 LLDB 调试', link: '/cs50x/gdb' },
        { text: '怎么理解递归', link: '/cs50x/recursion' },
        { text: '怎么理解指针', link: '/cs50x/pointers' },
        { text: '写 C 时的几个细节', link: '/cs50x/tips' },
      ],
    },
    {
      text: 'SQL 与 Web',
      items: [
        { text: '写 SQL 时的索引与几个坑', link: '/cs50x/sql' },
        { text: '一次表单提交背后发生了什么', link: '/cs50x/web' },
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
  ],
  '/cs50-2d/': [
    {
      text: 'CS50 2D',
      items: [{ text: '索引', link: '/cs50-2d/' }],
    },
  ],
}
