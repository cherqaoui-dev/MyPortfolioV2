// Local preview of dist/ at http://localhost:8080
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { join, extname, normalize, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const dist = fileURLToPath(new URL('./dist', import.meta.url))
const port = Number(process.env.PORT) || 8080
const types = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json',
  '.avif': 'image/avif', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.ico': 'image/x-icon',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.pdf': 'application/pdf',
}

createServer(async (request, response) => {
  let status = 200
  let file
  let body
  try {
    const path = normalize(decodeURIComponent(new URL(request.url, 'http://x').pathname))
    file = join(dist, path.endsWith(sep) ? `${path}index.html` : path)
    if (!file.startsWith(dist + sep)) throw new Error('outside dist')
    body = await readFile(file)
  } catch {
    status = 404
    file = join(dist, '404.html')
    body = await readFile(file).catch(() => 'Run "npm run build" first.')
  }
  response.writeHead(status, { 'Content-Type': types[extname(file)] ?? 'application/octet-stream' })
  response.end(body)
}).listen(port, '127.0.0.1', () => console.log(`http://localhost:${port}`))
