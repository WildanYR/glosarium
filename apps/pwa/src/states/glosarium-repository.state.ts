import type { GlosariumData } from '../types/glosarium.type'
import type { PaginationData } from '../types/pagination.type'
import { create } from 'zustand'
import { APP_INITIALIZED } from '../constants/local-storage-name-const'
import { dbWorker, initializeDBWorker } from '../db/db-instance'
import { DbWorkerError, FetchError } from '../services/errors'
import { glosariumService } from '../services/glosarium.service'

interface GlosariumRepositoryState {
  isInitialized: boolean
  offlineSupport: boolean
  saveGlosariumProgress: number

  initRepository: () => Promise<void>
  fallbackToOnlineMode: () => void

  saveAllGlosariumData: () => Promise<void>
  getGlosariumWithPagination: (page?: number, wordFilter?: string) => Promise<PaginationData<GlosariumData>>
  getGlosariumMeaning: (ids: number[]) => Promise<{ items: GlosariumData[] }>
  searchGlosariumMeaning: (page: number, wordFilter?: string) => Promise<PaginationData<GlosariumData>>
  syncGlosariumDate: () => Promise<void>
}

export const useGlosariumRepository = create<GlosariumRepositoryState>((set, get) => ({
  isInitialized: localStorage.getItem(APP_INITIALIZED) === 'true',
  offlineSupport: false,
  saveGlosariumProgress: 0,

  initRepository: async () => {
    const isOfflineSupport = await initializeDBWorker()

    set({
      offlineSupport: isOfflineSupport,
    })
  },

  fallbackToOnlineMode: () => {
    set({
      offlineSupport: false,
    })
  },

  saveAllGlosariumData: async () => {
    const { offlineSupport } = get()
    if (!offlineSupport)
      return

    let page = 1
    let hasMore = true

    while (hasMore) {
      const glosarium = await glosariumService.getGlosariumWithPagination(page)
      if (glosarium.items.length === 0) {
        hasMore = false
        break
      }

      await dbWorker!.bulkInsertGlosarium(glosarium.items)
      const progress = Math.round(glosarium.pagination.page / glosarium.pagination.maxPage * 100)
      set({ saveGlosariumProgress: progress })
      page++
      if (page > glosarium.pagination.maxPage) {
        hasMore = false
        break
      }
    }

    localStorage.setItem(APP_INITIALIZED, 'true')
    set({
      isInitialized: true,
    })
  },

  getGlosariumWithPagination: async (page?: number, wordFilter?: string) => {
    const { offlineSupport } = get()

    if (offlineSupport) {
      try {
        return await dbWorker!.getGlosariumWithPagination(page || 1, wordFilter)
      }
      catch {
        throw new DbWorkerError()
      }
    }
    else {
      try {
        return await glosariumService.getGlosariumWithPagination(page || 1, wordFilter)
      }
      catch {
        throw new FetchError()
      }
    }
  },

  getGlosariumMeaning: async (ids: number[]) => {
    const { offlineSupport } = get()
    if (offlineSupport) {
      try {
        return await dbWorker!.getGlosariumMeaning(ids)
      }
      catch {
        throw new DbWorkerError()
      }
    }
    else {
      try {
        return await glosariumService.getGlosariumMeaning(ids)
      }
      catch {
        throw new FetchError()
      }
    }
  },

  searchGlosariumMeaning: async (page: number, wordFilter?: string) => {
    const { offlineSupport } = get()
    if (offlineSupport) {
      try {
        return await dbWorker!.searchGlosariumMeaning(page, wordFilter)
      }
      catch {
        throw new DbWorkerError()
      }
    }
    else {
      try {
        return await glosariumService.searchGlosariumMeaning(page, wordFilter)
      }
      catch {
        throw new FetchError()
      }
    }
  },

  syncGlosariumDate: async () => {
    const { offlineSupport } = get()

    if (!offlineSupport) {
      return
    }

    const latestUpdatedAt = await dbWorker!.getLatestUpdatedAt()

    if (!latestUpdatedAt)
      return

    let page = 1
    let hasMore = true

    while (hasMore) {
      try {
        const glosarium = await glosariumService.getGlosariumWithPagination(page, undefined, new Date(latestUpdatedAt))
        if (glosarium.items.length === 0) {
          hasMore = false
          break
        }

        await dbWorker!.bulkInsertGlosarium(glosarium.items)
        page++
        if (page > glosarium.pagination.maxPage) {
          hasMore = false
          break
        }
      }
      catch (e) {
        console.error('sync data error', e)
        hasMore = false
        break
      }
    }
  },
}))
