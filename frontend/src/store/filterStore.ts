import { create } from 'zustand'

export interface FilterState {
  dateStart: string | null
  dateEnd: string | null
  regions: string[]
  categories: string[]
  subCategories: string[]
  segments: string[]

  setDateStart: (date: string | null) => void
  setDateEnd: (date: string | null) => void
  setRegions: (regions: string[]) => void
  setCategories: (categories: string[]) => void
  setSubCategories: (subCategories: string[]) => void
  setSegments: (segments: string[]) => void
  resetFilters: () => void
}

const initialState = {
  dateStart: null,
  dateEnd: null,
  regions: [],
  categories: [],
  subCategories: [],
  segments: [],
}

export const useFilterStore = create<FilterState>((set) => ({
  ...initialState,
  setDateStart: (dateStart) => set({ dateStart }),
  setDateEnd: (dateEnd) => set({ dateEnd }),
  setRegions: (regions) => set({ regions }),
  setCategories: (categories) => set({ categories, subCategories: [] }), // Cascades reset to subcategories
  setSubCategories: (subCategories) => set({ subCategories }),
  setSegments: (segments) => set({ segments }),
  resetFilters: () => set(initialState),
}))

/**
 * Converts the current filter state to URLSearchParams query object
 */
export function getFilterQueryParams(filters: Partial<FilterState>): Record<string, string> {
  const params: Record<string, string> = {}

  if (filters.dateStart) params.start = filters.dateStart
  if (filters.dateEnd) params.end = filters.dateEnd
  if (filters.regions && filters.regions.length > 0) {
    params.region = filters.regions.join(',')
  }
  if (filters.categories && filters.categories.length > 0) {
    params.category = filters.categories.join(',')
  }
  if (filters.subCategories && filters.subCategories.length > 0) {
    params.sub_category = filters.subCategories.join(',')
  }
  if (filters.segments && filters.segments.length > 0) {
    params.segment = filters.segments.join(',')
  }

  return params
}

export function countActiveFilters(filters: FilterState): number {
  let count = 0
  if (filters.dateStart || filters.dateEnd) count += 1
  if (filters.regions.length > 0) count += 1
  if (filters.categories.length > 0) count += 1
  if (filters.subCategories.length > 0) count += 1
  if (filters.segments.length > 0) count += 1
  return count
}
