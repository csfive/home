# AGENTS.md

[CS Five](https://csfive.netlify.app/)（`csfive/home`）是基于 VitePress 的个人 CS 自学笔记站，内容在 `docs/`，部署在 Netlify。

## 常用命令

```bash
bun run dev      # 本地预览
bun run format   # prettier 格式化
bun run check    # format:check + build（改完必须通过）
```

## 协作分工

- **代码仓（如 `/Users/mancuoj/CS/CS50x`）**：课前将讲义与 Shorts 浓缩成带完整可运行代码的底稿放进 `notes/`（不提交）；刷题排错只用当前已学知识，写法直白不炫技。
- **笔记站（本仓库）**：按主题沉淀有回看价值的常青短文，不按周数硬拆，不照搬基础语法。

## 写作与站点规范

- **结构同步**：增删改文章时同步更新 `docs/<course>/index.md`、`docs/.vitepress/sidebar.ts` 与 `docs/.vitepress/config.ts`。
- **插图与公式**：按需使用 `svg-diagram`（用站点 CSS 变量适配浅深色，按主题设计结构，避免套用框+箭头模板）或 `mermaid`，不用实机截图；支持 `$...$` / `$$...$$` 数学公式。
- **内容与文风**：短小清晰，**不写自测题与复习清单**；直述结论，交代贴出命令/配置的关键参数用途；避免 AI 套话、口诀式对称词、`——` 与多余括号；尽量只用 `##` 标题，H1 与侧边栏用口语化表达；`index.md` 卡片描述简短独立，不与首句重复。
- **代码与排版**：完整程序才贴 `#include`、`main` 与 `[filename]`，长配置给 GitHub 链接；无序列表尽量一句话且末尾不加标点；行内 Markdown 链接左右留空格（紧邻全角标点或表格边界除外）。

## 当前进度锚点

- **CS50x**：跳过 Week 0，Week 1–10 已完结，Final Project 暂搁（`origin/main` `7c684a4`）。
- **CS50P**：Week 0–8 已完结，Final Project 暂搁（`origin/main` `5bb2973`）。
- **csfive-home**：`CS50x`（本地工作流、C、SQL 与 Web）与 `CS50P`（Python 脚本、测试、正则与类）核心笔记已沉淀完成。
