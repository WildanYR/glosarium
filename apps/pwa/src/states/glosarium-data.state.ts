import { create } from 'zustand'

interface GlosariumDataState {
  selectedGlosariumIds: number[]
  mutateSelectedId: (id: number) => void
  clearSelectedId: () => void
}

export const useGlosariumData = create<GlosariumDataState>((set, get) => ({
  selectedGlosariumIds: [],

  mutateSelectedId: (id: number) => {
    const { selectedGlosariumIds } = get()

    if (selectedGlosariumIds.includes(id)) {
      const filtered = selectedGlosariumIds.filter(g => g !== id)
      set({
        selectedGlosariumIds: filtered,
      })
    }
    else {
      set({
        selectedGlosariumIds: [...selectedGlosariumIds, id],
      })
    }
  },
  clearSelectedId: () => {
    set({
      selectedGlosariumIds: [],
    })
  },
}))
