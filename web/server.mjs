import { createServer } from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, extname, join } from 'node:path'
import { spawn } from 'node:child_process'

const root = dirname(fileURLToPath(import.meta.url))
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff2': 'font/woff2',
  '.mp4': 'video/mp4',
  '.json': 'application/json',
  '.map': 'application/json',
  '.wasm': 'application/wasm',
}
const port = Number(process.env.ASCEND_PORT || 4173)

async function handler(req, res) {
  const end = (code, text = '') =>
    res.writeHead(code, { 'Content-Type': 'text/plain; charset=utf-8' }).end(text)
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || '')) return end(403)
  if (!['GET', 'HEAD'].includes(req.method)) return end(405)
  let path
  try {
    path = decodeURIComponent(new URL(req.url, 'http://localhost').pathname)
  } catch {
    return end(400)
  }
  if (path.includes('\0') || path.includes('\\') || path.split('/').some((p) => p.startsWith('.')))
    return end(400)
  if (path === '/app') return res.writeHead(308, { Location: '/app/' }).end()
  if (path === '/') path = '/index.html'
  if (path === '/favicon.ico') path = '/media/icon.webp'
  if (!/^\/(?:(app|fonts|media|shared)\/|index\.html$|style\.css$|main\.js$)/.test(path))
    return end(404)
  let file = join(root, path.startsWith('/shared/') ? '' : 'ascend', path)
  let info = await stat(file).catch(() => null)
  // Expo Router resolves browser navigation paths in the embedded app.
  if (
    !info?.isFile() &&
    path.startsWith('/app/') &&
    (path === '/app/' || req.headers.accept?.includes('text/html'))
  ) {
    file = join(root, 'ascend', 'app/index.html')
    info = await stat(file).catch(() => null)
  }
  if (!info?.isFile()) return end(404, 'Page not found')
  const { size } = info
  res.setHeader('Content-Type', types[extname(file)] || 'application/octet-stream')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('X-Frame-Options', 'SAMEORIGIN')
  res.setHeader('Referrer-Policy', 'no-referrer')
  res.setHeader('Cache-Control', 'no-cache')
  res.setHeader('Accept-Ranges', 'bytes')
  let start = 0,
    last = size - 1
  if (req.headers.range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.range)
    if (!match || !(match[1] || match[2])) return end(416)
    start = match[1] ? Number(match[1]) : Math.max(size - Number(match[2]), 0)
    if (match[1] && match[2]) last = Math.min(last, Number(match[2]))
    if (start > last || start >= size) {
      res.setHeader('Content-Range', 'bytes */' + size)
      return end(416)
    }
    res.statusCode = 206
    res.setHeader('Content-Range', 'bytes ' + start + '-' + last + '/' + size)
  }
  res.setHeader('Content-Length', last - start + 1)
  if (req.method === 'HEAD' || size === 0) return res.end()
  const reader = createReadStream(file, { start, end: last })
  res.on('close', () => reader.destroy())
  reader.on('error', () => res.destroy())
  reader.pipe(res)
}

const args = process.argv.slice(2)
if (args.some((arg) => !arg.startsWith('-') && arg !== 'ascend')) {
  throw Error('Select ascend or run npm start.')
}
function announce(port, running = false) {
  const url = 'http://localhost:' + port + '/'
  console.log('Ascend   ' + url + (running ? '   (already running)' : ''))
  if (process.platform === 'darwin' && args.includes('--open')) {
    spawn('open', [url], { stdio: 'ignore' }).on('error', () =>
      console.log('Open ' + url + ' in your browser.'),
    )
  }
}

async function isRunning() {
  // Reuse a local server if this site is already running.
  try {
    const result = await fetch('http://127.0.0.1:' + port + '/', {
      signal: AbortSignal.timeout(1200),
      redirect: 'error',
    })
    return result.ok && (await result.text()).includes('data-name="Ascend"')
  } catch {
    return false
  }
}

const server = createServer(handler)
server.on('error', async (error) => {
  if (error.code === 'EADDRINUSE' && (await isRunning())) {
    announce(port, true)
    return
  }
  console.error(
    'Ascend could not start on port ' + port + ' (' + error.code +
      '). Set ASCEND_PORT to an available port and restart.',
  )
  process.exitCode = 1
})
server.listen(port, '127.0.0.1', () => {
  announce(server.address().port)
})
console.log('Keep this window open. Press Control-C to stop.')
