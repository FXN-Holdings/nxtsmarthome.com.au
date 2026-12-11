import fs from 'node:fs'
import path from 'node:path'
import matter from 'gray-matter'
import { memo } from './memo'

/*
 * Content store. The Payload/PostgreSQL CMS was retired when the site moved to static hosting;
 * everything it held is now in Git:
 *   posts      content/articles/<slug>.md   (front matter + Markdown body)
 *   the rest   data/snapshot/<collection>.json
 * The function names and returned shapes are unchanged, so lib/strapi.ts, lib/catalogue.ts and the
 * prebuild scripts did not have to change. Files are read at build time only.
 */
import { LIVE_FILES, readDataJson } from './live-data'
const ROOT = process.cwd()
const ARTICLES = path.join(ROOT, 'content', 'articles')
const SNAPSHOT = path.join(ROOT, 'data', 'snapshot')

export async function cmsDocuments(collection: string, { includeScheduled = false } = {}) {
 // Callers get their own array (they may sort or splice it); the documents are shared and must be treated as read-only.
 const rows = await memo(`cms:${collection}:${includeScheduled}`, async () => load(collection, includeScheduled))
 return rows.slice()
}

function load(collection: string, includeScheduled: boolean): any[] {
 if (collection === 'posts') return loadPosts(includeScheduled)
 // products, offers and merchants come from the published copy in data/live when there is one (lib/live-data.ts).
 if (LIVE_FILES.includes(`${collection}.json`)) return readDataJson<any[]>(`${collection}.json`, [])
 const file = path.join(SNAPSHOT, `${collection}.json`)
 return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : []
}

function loadPosts(includeScheduled: boolean): any[] {
 if (!fs.existsSync(ARTICLES)) return []
 const now = Date.now()
 const posts = fs.readdirSync(ARTICLES).filter((f) => f.endsWith('.md')).map((f) => {
  const { data, content } = matter(fs.readFileSync(path.join(ARTICLES, f), 'utf8'))
  return { ...data, content: content.replace(/^\n+/, '') } as any
 })
 return posts
  .filter((p) => includeScheduled || !p.showFrom || new Date(p.showFrom).getTime() <= now)
  .sort((a, b) => String(b.showFrom ?? b.publishDate ?? b.publishedAt ?? "").localeCompare(String(a.showFrom ?? a.publishDate ?? a.publishedAt ?? "")))
}

export async function closeCMS() { /* nothing to close: files only */ }

export function readSnapshot<T = any>(name: string): T | undefined {
 const file = path.join(SNAPSHOT, `${name}.json`)
 return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : undefined
}
