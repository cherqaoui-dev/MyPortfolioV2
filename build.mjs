// Builds the static site: content/ + src/ + static/ -> dist/
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, readdirSync, existsSync, rmSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join, dirname, extname, basename, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import config from './site.config.mjs'
import { loadContent, escapeHtml as e } from './src/content.mjs'
import { page } from './src/templates/layout.mjs'
import { home, homeHead, notFound } from './src/templates/home.mjs'

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(config.contact.email)) {
  console.error('Build stopped: set contact.email in site.config.mjs (or the CONTACT_EMAIL environment variable).')
  process.exit(1)
}

const root = dirname(fileURLToPath(import.meta.url))
const from = (...p) => join(root, ...p)
const dist = from('dist')

try {
  rmSync(dist, { recursive: true, force: true })
} catch (error) {
  console.warn(`Could not clean dist/ (${error.code}); overwriting files in place.`)
}
mkdirSync(join(dist, 'assets'), { recursive: true })

const write = (name, data) => writeFileSync(join(dist, name), data)

// Writes data to assets/<name>.<hash><ext> so it can be cached forever.
function asset(name, ext, data) {
  const hash = createHash('sha256').update(data).digest('hex').slice(0, 8)
  const file = `assets/${name}.${hash}${ext}`
  write(file, data)
  return `/${file}`
}
const fileAsset = (path) => asset(basename(path, extname(path)), extname(path), readFileSync(path))

// Fonts
const fonts = {}
for (const file of readdirSync(from('static/fonts'))) fonts[file] = fileAsset(from('static/fonts', file))

// CSS (inlined) and JS
const css = readFileSync(from('src/styles/main.css'), 'utf8')
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/\s+/g, ' ')
  .replace(/ ?([{};,]) ?/g, '$1')
  .replace(/;}/g, '}')
  .replace(/font:([\w-]+\.woff2?)/g, (_, file) => {
    if (!fonts[file]) throw new Error(`Missing font: static/fonts/${file}`)
    return fonts[file]
  })
  .trim()
const script = readFileSync(from('src/scripts/main.js'), 'utf8')
  .split('\n')
  .map((line) => line.trim())
  .filter((line) => line && !line.startsWith('//'))
  .join('\n')

const assets = {
  css,
  js: asset('main', '.js', script),
  preload: ['Calibre-Regular.woff2', 'Calibre-Semibold.woff2', 'SFMono-Regular.woff'].map((f) => [
    fonts[f],
    `font/${extname(f).slice(1)}`,
  ]),
}

// Content and responsive images
const content = loadContent(from('content'))
for (const project of content.featured) project.slug = basename(dirname(project.file))

const imageDir = from('static/img')
const generated = existsSync(imageDir) ? readdirSync(imageDir) : []

function picture(name, entry, source, { alt, sizes }) {
  const sets = {}
  for (const ext of ['avif', 'webp', 'jpg']) {
    sets[ext] = generated
      .map((file) => [file, file.match(/^(.*)-(\d+)\.(\w+)$/)])
      .filter(([, m]) => m && m[1] === name && m[3] === ext)
      .map(([file, m]) => ({ file, width: Number(m[2]), url: fileAsset(join(imageDir, file)) }))
      .sort((a, b) => a.width - b.width)
  }
  if (!sets.jpg.length) {
    console.warn(`No optimised images for "${name}": run "npm run images". Using the original.`)
    return `<img src="${fileAsset(resolve(dirname(entry.file), source))}" alt="${e(alt)}" loading="lazy" decoding="async">`
  }
  const largest = sets.jpg.at(-1)
  const { width, height } = jpegSize(join(imageDir, largest.file))
  const srcset = (ext) => sets[ext].map((i) => `${i.url} ${i.width}w`).join(', ')
  const sources = ['avif', 'webp']
    .filter((ext) => sets[ext].length)
    .map((ext) => `<source type="image/${ext}" srcset="${srcset(ext)}" sizes="${sizes}">`)
    .join('')
  return `<picture>${sources}<img src="${largest.url}" srcset="${srcset('jpg')}" sizes="${sizes}" width="${width}" height="${height}" alt="${e(alt)}" loading="lazy" decoding="async"></picture>`
}

// Reads width and height from a JPEG's start-of-frame marker.
function jpegSize(path) {
  const b = readFileSync(path)
  for (let i = 2; i < b.length; ) {
    const marker = b[i + 1]
    if (marker >= 0xc0 && marker <= 0xc3) return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) }
    i += 2 + b.readUInt16BE(i + 2)
  }
  throw new Error(`Cannot read image size: ${path}`)
}

// Files that keep a stable URL
const stable = ['favicon.ico', 'apple-touch-icon.png', 'icon-192.png', 'icon-512.png', 'og.jpg', '_headers', ...config.resumes.map((r) => r.file)]
for (const file of stable) copyFileSync(from('static', file), join(dist, file))

const avatar = generated.filter((f) => /^avatar-\d+\.jpg$/.test(f)).sort().at(-1)
const images = { share: '/og.jpg', avatar: avatar ? fileAsset(join(imageDir, avatar)) : '/og.jpg' }

write('index.html', page({
  config,
  assets,
  home: true,
  footer: true,
  head: homeHead({ content, config, images }),
  main: home(content, config, picture),
}))
write('404.html', page({
  config,
  assets,
  head: `<title>Page Not Found | ${e(config.site.name)}</title>\n<meta name="robots" content="noindex">`,
  main: notFound(),
}))
write('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${config.site.url}/sitemap.xml\n`)
write('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${config.site.url}/</loc></url>\n</urlset>\n`)
write('site.webmanifest', JSON.stringify({
  name: config.site.title,
  short_name: config.site.name,
  start_url: '/',
  display: 'browser',
  background_color: '#0a192f',
  theme_color: '#0a192f',
  icons: [192, 512].map((s) => ({ src: `/icon-${s}.png`, sizes: `${s}x${s}`, type: 'image/png' })),
}, null, 2))

console.log(`Built dist/: ${content.jobs.length} jobs, ${content.featured.length} featured and ${content.others.length} other projects.`)
