import { create } from 'zustand'

interface CommonFiltersState {
  status: string[]
  category: string | null
  sortBy: string
  sortOrder: 'asc' | 'desc'
  setStatus: (status: string[]) => void
  setCategory: (category: string | null) => void
  setSort: (by: string, order: 'asc' | 'desc') => void
  reset: () => void
}

export const useFiltersStore = create<CommonFiltersState>((set) => ({
  status: [],
  category: null,
  sortBy: 'createdAt',
  sortOrder: 'desc',
  setStatus: (status) => set({ status }),
  setCategory: (category) => set({ category }),
  setSort: (sortBy, sortOrder) => set({ sortBy, sortOrder }),
  reset: () => set({ status: [], category: null, sortBy: 'createdAt', sortOrder: 'desc' }),
}))
