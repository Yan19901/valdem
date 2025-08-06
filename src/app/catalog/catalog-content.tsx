"use client"

import { useState, useCallback, useMemo } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { SlidersHorizontal, Grid, List } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { CategoryNavigation } from "@/components/catalog/category-navigation"
import { FilterSidebar } from "@/components/catalog/filter-sidebar"
import { ProductGrid } from "@/components/catalog/product-grid"
import { CatalogResult, CatalogFilters } from "@/lib/catalog"
import { cn } from "@/lib/utils"

interface CatalogContentProps {
  initialData: CatalogResult
  categories: Array<{
    id: string
    name: string
    slug: string
    _count: {
      products: number
    }
  }>
  initialFilters: CatalogFilters
}

export function CatalogContent({ 
  initialData, 
  categories, 
  initialFilters 
}: CatalogContentProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  
  const [isFilterOpen, setIsFilterOpen] = useState(false)
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid')
  const [currentData, setCurrentData] = useState(initialData)
  const [isLoading, setIsLoading] = useState(false)

  // Текущие фильтры из URL
  const currentFilters = useMemo(() => {
    return {
      priceRange: [
        initialFilters.priceMin || currentData.filters.priceRange.min,
        initialFilters.priceMax || currentData.filters.priceRange.max
      ] as [number, number],
      sizes: initialFilters.sizes || [],
      colors: initialFilters.colors || [],
      materials: initialFilters.materials || [],
      occasions: initialFilters.occasions || []
    }
  }, [initialFilters, currentData.filters.priceRange])

  // Обновление URL с новыми фильтрами
  const updateFilters = useCallback(async (newFilters: Partial<CatalogFilters>) => {
    setIsLoading(true)
    
    const params = new URLSearchParams(searchParams)
    
    // Обновляем параметры
    Object.entries(newFilters).forEach(([key, value]) => {
      if (value === undefined || value === null) {
        params.delete(key)
      } else if (Array.isArray(value)) {
        if (value.length > 0) {
          params.set(key, value.join(','))
        } else {
          params.delete(key)
        }
      } else if (key === 'priceRange' && Array.isArray(value)) {
        const [min, max] = value as unknown as [number, number]
        if (min !== currentData.filters.priceRange.min) {
          params.set('priceMin', min.toString())
        } else {
          params.delete('priceMin')
        }
        if (max !== currentData.filters.priceRange.max) {
          params.set('priceMax', max.toString())
        } else {
          params.delete('priceMax')
        }
      } else {
        params.set(key, value.toString())
      }
    })

    // Сбрасываем страницу при изменении фильтров
    if (Object.keys(newFilters).some(key => key !== 'page')) {
      params.delete('page')
    }

    const newUrl = `${window.location.pathname}${params.toString() ? `?${params.toString()}` : ''}`
    router.push(newUrl)
    
    setIsLoading(false)
  }, [searchParams, router, currentData.filters.priceRange])

  const handleFiltersChange = useCallback((filters: {
    priceRange?: [number, number]
    sizes?: string[]
    colors?: string[]
    materials?: string[]
    occasions?: string[]
  }) => {
    updateFilters(filters)
  }, [updateFilters])

  const sortOptions = [
    { value: 'newest', label: 'Новинки' },
    { value: 'price_asc', label: 'Цена: по возрастанию' },
    { value: 'price_desc', label: 'Цена: по убыванию' },
    { value: 'name', label: 'По алфавиту' },
  ]

  const handleSortChange = (sortBy: string) => {
    updateFilters({ sortBy: sortBy as CatalogFilters['sortBy'] })
  }

  // Подсчет активных фильтров
  const activeFiltersCount = useMemo(() => {
    let count = 0
    if (currentFilters.priceRange[0] !== currentData.filters.priceRange.min ||
        currentFilters.priceRange[1] !== currentData.filters.priceRange.max) count++
    if (currentFilters.sizes.length > 0) count++
    if (currentFilters.colors.length > 0) count++
    if (currentFilters.materials.length > 0) count++
    if (currentFilters.occasions.length > 0) count++
    return count
  }, [currentFilters, currentData.filters.priceRange])

  return (
    <div className="space-y-6">
      {/* Category Navigation */}
      <CategoryNavigation categories={categories} />

      {/* Mobile Filter Toggle & Sort */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-white dark:bg-slate-800 p-4 rounded-lg shadow-sm dark:shadow-slate-900/20 border border-gray-200 dark:border-slate-700">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsFilterOpen(!isFilterOpen)}
            className="lg:hidden"
          >
            <SlidersHorizontal className="w-4 h-4 mr-2" />
            Фильтры
            {activeFiltersCount > 0 && (
              <Badge variant="destructive" className="ml-2 px-1.5 py-0.5 text-xs">
                {activeFiltersCount}
              </Badge>
            )}
          </Button>

          <div className="text-sm text-gray-600 dark:text-gray-400">
            Найдено {currentData.totalCount} товар{currentData.totalCount === 1 ? '' : currentData.totalCount < 5 ? 'а' : 'ов'}
          </div>
        </div>

        <div className="flex items-center gap-4">
          {/* View Mode Toggle */}
          <div className="hidden sm:flex border border-gray-300 dark:border-gray-600 rounded-lg p-1 bg-gray-50 dark:bg-slate-700">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('grid')}
              className="h-8 w-8 p-0"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              className="h-8 w-8 p-0"
            >
              <List className="w-4 h-4" />
            </Button>
          </div>

          {/* Sort Select */}
          <select
            value={initialFilters.sortBy || 'newest'}
            onChange={(e) => handleSortChange(e.target.value)}
            className="px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-slate-800 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500 dark:focus:ring-blue-400"
          >
            {sortOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar - Desktop */}
        <div className="hidden lg:block">
          <FilterSidebar
            filters={currentData.filters}
            selectedFilters={currentFilters}
            onFiltersChange={handleFiltersChange}
          />
        </div>

        {/* Sidebar - Mobile */}
        {isFilterOpen && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white dark:bg-slate-900 overflow-y-auto">
            <div className="p-4">
              <FilterSidebar
                filters={currentData.filters}
                selectedFilters={currentFilters}
                onFiltersChange={handleFiltersChange}
                isOpen={isFilterOpen}
                onClose={() => setIsFilterOpen(false)}
              />
            </div>
          </div>
        )}

        {/* Products */}
        <div className="lg:col-span-3">
          <div className={cn(
            "relative",
            isLoading && "opacity-50 pointer-events-none"
          )}>
            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-slate-900/80 z-10">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 dark:border-blue-400"></div>
              </div>
            )}
            
            <ProductGrid 
              products={currentData.products} 
              className={cn(
                viewMode === 'list' && "grid-cols-1 sm:grid-cols-1 lg:grid-cols-2"
              )}
            />

            {/* Pagination */}
            {currentData.totalCount > 20 && (
              <div className="mt-8 flex justify-center">
                <div className="flex items-center space-x-2">
                  {Array.from({ length: Math.ceil(currentData.totalCount / 20) }, (_, i) => i + 1)
                    .slice(0, 10) // Показываем максимум 10 страниц
                    .map((pageNum) => (
                    <Button
                      key={pageNum}
                      variant={pageNum === (initialFilters.page || 1) ? 'default' : 'outline'}
                      size="sm"
                      onClick={() => updateFilters({ page: pageNum })}
                    >
                      {pageNum}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}