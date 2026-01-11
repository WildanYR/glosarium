import { drizzle } from 'drizzle-orm/mysql2'
import { DATABASE_URL } from '../configs/database.config.js'

export const db = drizzle(DATABASE_URL)
