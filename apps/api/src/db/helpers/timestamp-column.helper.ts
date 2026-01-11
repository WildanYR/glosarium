import { timestamp } from "drizzle-orm/mysql-core";

export const timestampColumn = {
  created_at: timestamp().defaultNow().notNull(),
  updated_at: timestamp().defaultNow().onUpdateNow().notNull()
}