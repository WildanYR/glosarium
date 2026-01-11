import type { Remote } from 'comlink'
import type { SQLiteDbWorker } from './db-worker'
import { wrap } from 'comlink'

// eslint-disable-next-line import/no-mutable-exports
export let dbWorker: Remote<SQLiteDbWorker> | null = null

function setWorker(worker: Remote<SQLiteDbWorker>) {
  dbWorker = worker
}

export async function initializeDBWorker() {
  const hasOPFS = !!(navigator.storage && navigator.storage.getDirectory)

  if (hasOPFS) {
    try {
      const worker = new Worker(new URL('../db/db-worker.ts', import.meta.url), {
        type: 'module',
      })

      const wrappedWorker = wrap<SQLiteDbWorker>(worker)
      await wrappedWorker.initDB()

      setWorker(wrappedWorker)

      return true
    }
    catch (e) {
      console.warn('Gagal init SQLite, fallback ke Online Mode', e)
      return false
    }
  }
  else {
    return false
  }
}
