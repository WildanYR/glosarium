import { mysqlTable, serial, text, varchar } from 'drizzle-orm/mysql-core'
import { timestampColumn } from './helpers/timestamp-column.helper'

export const glosariumTable = mysqlTable('glosarium', {
  id: serial().primaryKey(),
  word: varchar('word', { length: 255 }).notNull().unique(),
  meaning: text('meaning').notNull(),
  ...timestampColumn,
})
