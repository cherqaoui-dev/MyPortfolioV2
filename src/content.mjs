// Minimal frontmatter + Markdown reader for this site's content folder.
// Supported: "key: value", string lists, paragraphs and [text](url) links.
// Anything else stops the build, so nothing is silently rendered wrong.
import { readFileSync, readdirSync, existsSync } from 'node:fs'
import { join } from 'node:path'

export const escapeHtml = (value) =>
  String(value).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])

const fail = (file, message) => {
  throw new Error(`${file}: ${message}`)
}

function scalar(raw, file) {
  const value = raw.trim()
  const quote = value[0]
  if (quote === "'" || quote === '"') {
    if (value.length < 2 || !value.endsWith(quote)) fail(file, `unterminated string: ${value}`)
    const body = value.slice(1, -1)
    if (quote === "'") return body.replaceAll("''", "'")
    if (body.includes('\\')) fail(file, 'escapes in double-quoted strings are not supported')
    return body
  }
  if (/^[[{|>&*]/.test(value)) fail(file, `unsupported YAML value: ${value}`)
  return /^-?\d+(\.\d+)?$/.test(value) ? Number(value) : value
}

function frontmatter(block, file) {
  const data = {}
  let list = null
  for (const line of block.split('\n')) {
    if (!line.trim()) continue
    const item = line.match(/^\s+-\s+(.*)$/)
    if (item) {
      if (!list) fail(file, `list item without a key: ${line}`)
      list.push(scalar(item[1], file))
      continue
    }
    const pair = line.match(/^([A-Za-z]\w*):(.*)$/)
    if (!pair) fail(file, `unsupported frontmatter line: ${line}`)
    const [, key, rest] = pair
    list = rest.trim() ? null : []
    data[key] = list ?? scalar(rest, file)
  }
  return data
}

function markdown(body, file) {
  const text = body.trim()
  if (!text) return ''
  if (/^\s*(#{1,6}\s|[-*+]\s|\d+\.\s|>|```|\|)|\*\*|__\S|`|!\[|<[a-z/]/m.test(text))
    fail(file, 'only paragraphs and [text](url) links are supported; extend src/content.mjs')
  return text
    .split(/\n\s*\n/)
    .map((paragraph) => {
      const html = escapeHtml(paragraph.trim()).replace(
        /\[([^\]]+)\]\(((?:https?:\/\/|mailto:|\/|#)[^\s)]*)\)/g,
        '<a href="$2">$1</a>'
      )
      return `<p>${html}</p>`
    })
    .join('\n')
}

export function readEntry(file) {
  const source = readFileSync(file, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
  const match = source.match(/^---\n([\s\S]*?)\n---[ \t]*(?:\n|$)/)
  return {
    ...(match ? frontmatter(match[1], file) : {}),
    html: markdown(match ? source.slice(match[0].length) : source, file),
    file,
  }
}

function required(entry, keys) {
  for (const key of keys)
    if (entry[key] === undefined || entry[key] === '') fail(entry.file, `missing "${key}"`)
  return entry
}

// Reads <dir>/<name>.md and <dir>/<name>/index.md
function collection(dir) {
  return readdirSync(dir, { withFileTypes: true })
    .map((d) => (d.isDirectory() ? join(dir, d.name, 'index.md') : join(dir, d.name)))
    .filter((file) => file.endsWith('.md') && existsSync(file))
    .sort()
    .map((file) => readEntry(file))
}

const byNumber = (a, b) => a.number - b.number

export function loadContent(root) {
  const one = (name) => readEntry(join(root, name, 'index.md'))
  return {
    hero: required(one('hero'), ['name', 'slogan']),
    about: required(one('about'), ['title', 'avatar', 'skills']),
    contact: one('contact'),
    jobs: collection(join(root, 'jobs'))
      .map((j) => required(j, ['date', 'company', 'title', 'startDate', 'endDate', 'tasks']))
      .sort((a, b) => String(b.date).localeCompare(String(a.date))),
    featured: collection(join(root, 'projects', 'featured'))
      .map((p) => required(p, ['number', 'title', 'cover']))
      .sort(byNumber),
    others: collection(join(root, 'projects', 'other'))
      .map((p) => required(p, ['number', 'title']))
      .sort(byNumber),
  }
}
