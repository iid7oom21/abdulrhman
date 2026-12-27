// Load only checkout assets by default. ARCADE_URL can point to a running Pages mount.
const { resolve } = require('node:path')
const root = resolve(__dirname, '..') + '/'
const base = process.env.ARCADE_URL || 'http://127.0.0.1/raven/arcade/'
async function serveArcade(client) {
  if (process.env.ARCADE_URL) return
  await client.route('**/*', route => {
    const {origin, pathname} = new URL(route.request().url())
    const path = resolve(root, '.' + pathname, pathname.endsWith('/') ? 'index.html' : '')
    if (origin !== new URL(base).origin || !path.startsWith(root)) return route.abort()
    return route.fulfill({path})
  })
}
module.exports = {base, serveArcade}
