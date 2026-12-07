import { readdirSync, readFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'
import type { DefaultTheme } from 'vitepress'
import { sidebar } from '../docs/.vitepress/sidebar.ts'

const DOCS_DIR = join(import.meta.dir, '..', 'docs')
const CONFIG_PATH = join(DOCS_DIR, '.vitepress', 'config.ts')
const IGNORED_DIRS = new Set(['.vitepress', 'public'])

const errors: string[] = []

function collectLinks(items: DefaultTheme.SidebarItem[] = []): string[] {
  const links: string[] = []
  for (const item of items) {
    if (item.link) links.push(item.link)
    if (item.items) links.push(...collectLinks(item.items))
  }
  return links
}

function getSidebarLinks(key: string): string[] {
  const entry = sidebar[key]
  if (!entry) return []
  const groups = Array.isArray(entry) ? entry : entry.items
  return collectLinks(groups)
}

const courses = readdirSync(DOCS_DIR, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !IGNORED_DIRS.has(d.name))
  .map((d) => d.name)
  .sort()

const courseSet = new Set(courses)
const rootSidebarLinks = new Set(getSidebarLinks('/'))
const configText = readFileSync(CONFIG_PATH, 'utf8')

for (const key of Object.keys(sidebar)) {
  if (key === '/') continue
  const course = key.replace(/^\/|\/$/g, '')
  if (!courseSet.has(course)) {
    errors.push(`sidebar.ts 包含不存在的课程目录: ${key}`)
  }
}

for (const course of courses) {
  const courseDir = join(DOCS_DIR, course)
  const indexPath = join(courseDir, 'index.md')
  const courseKey = `/${course}/`

  if (!existsSync(indexPath)) {
    errors.push(`缺少课程索引页: docs/${course}/index.md`)
    continue
  }

  if (!sidebar[courseKey]) {
    errors.push(`sidebar.ts 缺少课程配置: ${courseKey}`)
  }
  if (!rootSidebarLinks.has(courseKey)) {
    errors.push(`sidebar.ts 根导航 '/' 缺少课程链接: ${courseKey}`)
  }
  if (
    !configText.includes(`link: '${courseKey}'`) &&
    !configText.includes(`link: "${courseKey}"`)
  ) {
    errors.push(`config.ts nav 缺少课程链接: ${courseKey}`)
  }

  const diskArticles = new Set(
    readdirSync(courseDir)
      .filter((f) => f.endsWith('.md') && f !== 'index.md')
      .map((f) => `/${course}/${f.slice(0, -3)}`),
  )

  const sidebarArticles = new Set(
    getSidebarLinks(courseKey).filter((link) => link !== courseKey && link.startsWith(courseKey)),
  )

  const indexContent = readFileSync(indexPath, 'utf8')
  const indexArticles = new Set<string>()
  const linkRe = new RegExp(`\\]\\((/${course}/[^\\s)#"']+)`, 'g')
  for (const match of indexContent.matchAll(linkRe)) {
    const link = match[1].replace(/\.md$/, '')
    if (link !== `/${course}/` && link !== `/${course}/index`) {
      indexArticles.add(link)
    }
  }

  for (const link of diskArticles) {
    if (!sidebarArticles.has(link)) {
      errors.push(`sidebar.ts 缺少文章: ${link}`)
    }
    if (!indexArticles.has(link)) {
      errors.push(`docs/${course}/index.md 缺少文章卡片链接: ${link}`)
    }
  }

  for (const link of sidebarArticles) {
    if (!diskArticles.has(link)) {
      errors.push(`sidebar.ts 指向不存在的文章: ${link}`)
    }
  }

  for (const link of indexArticles) {
    if (!diskArticles.has(link)) {
      errors.push(`docs/${course}/index.md 指向不存在的文章: ${link}`)
    }
  }
}

if (errors.length > 0) {
  console.error('文档结构同步校验失败:')
  for (const err of errors) console.error(`  - ${err}`)
  process.exit(1)
}

console.log(`docs sync ok (${courses.length} courses)`)
