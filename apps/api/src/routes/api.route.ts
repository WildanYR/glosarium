import { Hono } from 'hono'
import { glosariumRoute } from './glosarium.route'

const apiRoute = new Hono().basePath('/api')

apiRoute.route('/glosarium', glosariumRoute)

export { apiRoute }
