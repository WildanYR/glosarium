import type { UpdateGlosarium } from '../types/update-glosarium.type'
import { Hono } from 'hono'
import { getGlosariumMeaning, getGlosariumWithPagination, searchGlosariumMeaning, updateGlosarium } from '../services/glosarium.service'

const glosariumRoute = new Hono()

glosariumRoute.get('/', async (c) => {
  const page = c.req.query('page')
  const wordFilter = c.req.query('word')
  const sync = c.req.query('sync')

  const result = await getGlosariumWithPagination(page ? Number.parseInt(page) : 1, wordFilter, sync ? new Date(sync) : undefined)
  return c.json(result)
})

glosariumRoute.get('/meaning', async (c) => {
  const idQuery = c.req.query('ids')

  const ids: number[] = []

  if (idQuery) {
    idQuery.split(',').forEach((id) => {
      ids.push(Number.parseInt(id))
    })
  }

  const result = await getGlosariumMeaning(ids)

  return c.json(result)
})

glosariumRoute.get('/meaning-search', async (c) => {
  const page = c.req.query('page')
  const wordFilter = c.req.query('word')

  const result = await searchGlosariumMeaning(page ? Number.parseInt(page) : 1, wordFilter)

  return c.json(result)
})

glosariumRoute.patch('/', async (c) => {
  const { payload } = await c.req.json() as { payload: UpdateGlosarium[] }

  const result = await updateGlosarium(payload)

  return c.json(result)
})

export { glosariumRoute }
