/* eslint-disable perfectionist/sort-imports */
import 'dotenv/config'
import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { existsSync } from 'node:fs'
import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { SERVER_PORT } from './configs/app.config.js'
import { apiRoute } from './routes/api.route.js'
import { join, relative } from 'node:path'
import { readFile } from 'node:fs/promises'

const app = new Hono()

app.use('*', cors())
app.use('*', async (c, next) => {
  c.header('Cross-Origin-Opener-Policy', 'same-origin')
  c.header('Cross-Origin-Embedder-Policy', 'credentialless')
  await next()
  if (c.req.path.endsWith('.wasm')) {
    c.header('Content-Type', 'application/wasm')
  }
})

app.route('/', apiRoute)

const staticCandidates = [
  join(process.cwd(), 'build', 'public'),
  join(process.cwd(), 'dist', 'public'),
  join(process.cwd(), 'public'),
]
const absolutePublicPath = staticCandidates.find(path => existsSync(path)) ?? staticCandidates[0]

// eslint-disable-next-line node/prefer-global/process
const staticRoot = relative(process.cwd(), absolutePublicPath)

app.use('/*', serveStatic({
  root: staticRoot,
}))

app.get('*', async (c) => {
  try {
    const indexHtml = await readFile(join(absolutePublicPath, 'index.html'), 'utf-8')
    return c.html(indexHtml)
  }
  catch (e) {
    console.error(e)
    return c.text('Error: index.html not found', 500)
  }
})

serve({
  fetch: app.fetch,
  port: SERVER_PORT,
}, (info) => {
  // eslint-disable-next-line no-console
  console.log(`Server is running on http://localhost:${info.port}`)
})
