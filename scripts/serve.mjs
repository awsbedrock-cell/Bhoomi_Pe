/** Serves a built app from a folder on a free port; unknown addresses get the start page. */
import { createServer } from 'node:http'
import { existsSync, readFileSync } from 'node:fs'
import { extname, join } from 'node:path'

const TYPES = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.png': 'image/png', '.jpg': 'image/jpeg', '.svg': 'image/svg+xml', '.ico': 'image/x-icon', '.json': 'application/json', '.ttf': 'font/ttf', '.woff2': 'font/woff2' }
export async function serve(dist) {
  const server = createServer((req, res) => {
    const url = decodeURIComponent((req.url ?? '/').split('?')[0])
    let file = join(dist, url)
    if (url.endsWith('/') || !existsSync(file) || !extname(file)) file = join(dist, 'index.html')
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'max-age=600' })
    res.end(readFileSync(file))
  })
  await new Promise((r) => server.listen(0, r))
  return { base: `http://localhost:${server.address().port}`, close: () => server.close() }
}
