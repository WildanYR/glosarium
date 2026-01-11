import type { UpdateGlosarium } from '../types/update-glosarium.type'
import { and, count, gt, inArray, like, sql } from 'drizzle-orm'
import { db } from '../db'
import { glosariumTable } from '../db/schema'

const pageLimit = 100

export async function getGlosariumWithPagination(page: number, wordFilter?: string, syncDate?: Date) {
  const offset = (page - 1) * pageLimit
  const condition = []

  if (wordFilter) {
    condition.push(like(glosariumTable.word, `%${wordFilter}%`))
  }

  if (syncDate) {
    condition.push(gt(glosariumTable.updated_at, syncDate))
  }

  const whereClause = condition.length > 0 ? and(...condition) : undefined

  const [totalCount] = await db.select({ count: count() }).from(glosariumTable).where(whereClause)
  const rows = await db.select().from(glosariumTable).where(whereClause).limit(pageLimit).offset(offset).orderBy(glosariumTable.word)

  const maxPage = Math.ceil(totalCount.count / pageLimit)
  return {
    items: rows,
    pagination: {
      page,
      maxPage,
      totalItem: totalCount.count,
    },
  }
}

export async function getGlosariumMeaning(ids: number[]) {
  if (ids.length === 0)
    return { items: [] }

  const rows = await db.select().from(glosariumTable).where(inArray(glosariumTable.id, ids))

  const sortOrder: Record<number, number> = {}
  ids.forEach((id, index) => {
    sortOrder[id] = index
  })

  rows.sort((a, b) => sortOrder[a.id] - sortOrder[b.id])

  return { items: rows }
}

export async function searchGlosariumMeaning(page: number, wordFilter?: string) {
  if (!wordFilter) {
    return await getGlosariumWithPagination(page)
  }

  const offset = (page - 1) * pageLimit

  const [totalCount] = await db.select({ count: count() }).from(glosariumTable)
  const rows = await db.select().from(glosariumTable).where(sql`MATCH (${glosariumTable.meaning}) AGAINST (${wordFilter})`).limit(pageLimit).offset(offset)

  const maxPage = Math.ceil(totalCount.count / pageLimit)
  return {
    items: rows,
    pagination: {
      page,
      maxPage,
      totalItem: totalCount.count,
    },
  }
}

export async function updateGlosarium(payload: UpdateGlosarium[]) {
  if (payload.length === 0)
    return { message: 'success with 0 changes' }

  await db.insert(glosariumTable).values(payload).onDuplicateKeyUpdate({ set: { meaning: sql`VALUES(${glosariumTable.meaning})` } })

  return {
    message: `success with ${payload.length} changes`,
  }
}
