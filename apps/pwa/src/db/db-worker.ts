import type { OpfsDatabase } from '@sqlite.org/sqlite-wasm'
import type { GlosariumData } from '../types/glosarium.type'
import type { PaginationData } from '../types/pagination.type'
import sqlite3InitModule from '@sqlite.org/sqlite-wasm'
import { expose } from 'comlink'

const pageLimit = 100
let db: OpfsDatabase | null = null

const dbWorker = {
  async initDB() {
    if (db)
      return

    const sqlite3 = await sqlite3InitModule({
      // eslint-disable-next-line no-console
      print: console.log,
      printErr: console.error,
    })

    try {
      if ('opfs' in sqlite3) {
        db = new sqlite3.oo1.OpfsDb('/glosarium.sqlite3')
      }
      else {
        throw new Error('OPFS not available')
      }

      db.exec(`
        CREATE TABLE IF NOT EXISTS "glosarium" (
          "id" INTEGER PRIMARY KEY AUTOINCREMENT,
          "word" TEXT NOT NULL,
          "meaning" TEXT NOT NULL,
          "created_at" DATETIME DEFAULT CURRENT_TIMESTAMP,
          "updated_at" DATETIME DEFAULT CURRENT_TIMESTAMP,
          CONSTRAINT "glosarium_word_unique" UNIQUE("word")
        );  
      `)

      db.exec(`
        CREATE TRIGGER IF NOT EXISTS update_glosarium_timestamp 
        AFTER UPDATE ON glosarium
        BEGIN
          UPDATE glosarium SET updated_at = CURRENT_TIMESTAMP WHERE id = OLD.id;
        END;  
      `)
    }
    catch (e) {
      console.error('Failed to init DB in worker:', e)
      throw e
    }
  },

  getGlosariumWithPagination(page: number, wordFilter?: string): PaginationData<GlosariumData> {
    if (!db)
      throw new Error('DB not initialized')

    const offset = (page - 1) * pageLimit

    const conditions: string[] = []
    const params: string[] = []

    if (wordFilter) {
      conditions.push('word LIKE ?')
      params.push(`${wordFilter}%`)
    }

    const whereClause = conditions.length > 0
      ? `WHERE ${conditions.join(' AND ')}`
      : ''

    const countSql = `SELECT COUNT(*) FROM glosarium ${whereClause}`
    const totalCount = db.selectValue(countSql, ...params) as number

    const queryParams = [...params, pageLimit, offset]
    const dataSql = `
      SELECT * FROM glosarium
      ${whereClause}
      LIMIT ? OFFSET ?
    `
    const rows = db.exec({
      sql: dataSql,
      bind: queryParams,
      returnValue: 'resultRows',
      rowMode: 'object',
    }) as unknown as GlosariumData[]

    const maxPage = Math.ceil(totalCount / pageLimit)

    return {
      items: rows.map(g => ({ ...g, created_at: g.created_at ? new Date(g.created_at) : undefined, updated_at: g.updated_at ? new Date(g.updated_at) : undefined })),
      pagination: {
        page,
        maxPage,
        totalItem: totalCount,
      },
    }
  },

  getGlosariumMeaning(ids: number[]) {
    if (!db)
      throw new Error('DB not initialized')

    if (ids.length === 0) {
      return { items: [] }
    }

    const placeholders = ids.map(() => '?').join(',')
    const sql = `SELECT * FROM glosarium WHERE id IN (${placeholders})`
    const rows = db.exec({
      sql,
      bind: ids,
      rowMode: 'object',
      returnValue: 'resultRows',
    }) as unknown as GlosariumData[]

    const sortOrder: Record<number, number> = {}
    // eslint-disable-next-line style/max-statements-per-line
    ids.forEach((id, index) => { sortOrder[id] = index })
    rows.sort((a, b) => sortOrder[a.id] - sortOrder[b.id])

    return { items: rows.map(g => ({ ...g, created_at: g.created_at ? new Date(g.created_at) : undefined, updated_at: g.updated_at ? new Date(g.updated_at) : undefined })) }
  },

  searchGlosariumMeaning(page: number, wordFilter?: string): PaginationData<GlosariumData> {
    if (!db)
      throw new Error('DB not initialized')

    if (!wordFilter) {
      return this.getGlosariumWithPagination(page)
    }

    const offset = (page - 1) * pageLimit

    const countSql = `SELECT COUNT(*) FROM glosarium WHERE meaning LIKE ?`
    const totalCount = db.selectValue(countSql, [`%${wordFilter}%`]) as number

    const dataSql = `
      SELECT * FROM glosarium
      WHERE meaning LIKE ?
      LIMIT ? OFFSET ?
    `
    const rows = db.exec({
      sql: dataSql,
      bind: [`%${wordFilter}%`, pageLimit, offset],
      rowMode: 'object',
      returnValue: 'resultRows',
    }) as unknown as GlosariumData[]

    const maxPage = Math.ceil(totalCount / pageLimit)

    return {
      items: rows,
      pagination: {
        page,
        maxPage,
        totalItem: totalCount,
      },
    }
  },

  bulkInsertGlosarium(items: GlosariumData[]) {
    if (!db)
      throw new Error('DB not initialized')

    db.transaction(() => {
      const stmt = db!.prepare('INSERT OR REPLACE INTO glosarium (id, word, meaning, created_at, updated_at) VALUES (?, ?, ?, ?, ?)')
      for (const item of items) {
        stmt.bind([item.id, item.word, item.meaning, item.created_at ? item.created_at.toISOString() : null, item.updated_at ? item.updated_at.toISOString() : null])
        stmt.step()
        stmt.reset()
      }
      stmt.finalize()
    })
  },

  getLatestUpdatedAt() {
    if (!db)
      throw new Error('DB not initialized')

    const sql = 'SELECT updated_at FROM glosarium ORDER BY updated_at DESC LIMIT 1'
    const rows = db.exec({ sql, rowMode: 'object', returnValue: 'resultRows' }) as unknown as GlosariumData[]

    if (rows.length > 0) {
      return rows[0].updated_at as unknown as string
    }

    return ''
  },
}

expose(dbWorker)
export type SQLiteDbWorker = typeof dbWorker
