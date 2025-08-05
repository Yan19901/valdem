import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface SearchFilters {
  categories: string[]
  priceRange: [number, number]
  sizes: string[]
  colors: string[]
  materials: string[]
}

export interface SearchSuggestion {
  id: string
  text: string
  type: 'product' | 'category' | 'material' | 'query'
  count?: number
}

export interface SearchResult {
  id: string
  name: string
  slug: string
  price: number
  category: {
    name: string
    slug: string
  }
  images: Array<{
    url: string
    alt?: string | null
    isPrimary: boolean
  }>
  variants: Array<{
    size: string
    color: string
    stock: number
  }>
}

interface SearchState {
  query: string
  results: SearchResult[]
  suggestions: SearchSuggestion[]
  recentSearches: string[]
  filters: SearchFilters
  isLoading: boolean
  hasSearched: boolean
  totalResults: number
  currentPage: number
}

interface SearchActions {
  setQuery: (query: string) => void
  setResults: (results: SearchResult[]) => void
  setSuggestions: (suggestions: SearchSuggestion[]) => void
  addRecentSearch: (query: string) => void
  clearRecentSearches: () => void
  updateFilters: (filters: Partial<SearchFilters>) => void
  resetFilters: () => void
  setLoading: (loading: boolean) => void
  setHasSearched: (hasSearched: boolean) => void
  setTotalResults: (total: number) => void
  setCurrentPage: (page: number) => void
  clearSearch: () => void
}

const defaultFilters: SearchFilters = {
  categories: [],
  priceRange: [0, 50000],
  sizes: [],
  colors: [],
  materials: [],
}

export const useSearchStore = create<SearchState & SearchActions>()(
  persist(
    (set, get) => ({
      query: '',
      results: [],
      suggestions: [],
      recentSearches: [],
      filters: defaultFilters,
      isLoading: false,
      hasSearched: false,
      totalResults: 0,
      currentPage: 1,

      setQuery: (query) => set({ query }),

      setResults: (results) => set({ results }),

      setSuggestions: (suggestions) => set({ suggestions }),

      addRecentSearch: (query) => {
        const trimmedQuery = query.trim()
        if (!trimmedQuery || trimmedQuery.length < 2) return

        set((state) => {
          const filtered = state.recentSearches.filter(s => s !== trimmedQuery)
          return {
            recentSearches: [trimmedQuery, ...filtered].slice(0, 10)
          }
        })
      },

      clearRecentSearches: () => set({ recentSearches: [] }),

      updateFilters: (newFilters) =>
        set((state) => ({
          filters: { ...state.filters, ...newFilters },
          currentPage: 1
        })),

      resetFilters: () => set({ 
        filters: defaultFilters,
        currentPage: 1
      }),

      setLoading: (isLoading) => set({ isLoading }),

      setHasSearched: (hasSearched) => set({ hasSearched }),

      setTotalResults: (totalResults) => set({ totalResults }),

      setCurrentPage: (currentPage) => set({ currentPage }),

      clearSearch: () => set({
        query: '',
        results: [],
        suggestions: [],
        hasSearched: false,
        totalResults: 0,
        currentPage: 1,
        filters: defaultFilters
      }),
    }),
    {
      name: 'valdem-search',
      partialize: (state) => ({
        recentSearches: state.recentSearches,
        filters: state.filters,
      }),
    }
  )
)