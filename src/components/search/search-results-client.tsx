'use client'

import { useEffect, useState } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useSearchStore, type SearchResult } from '@/store/search'
import { buildSearchParams, highlightSearchTerm } from '@/lib/search-utils'
import { SearchFilters } from './search-filters'
import { ProductCard } from '@/components/product/product-card'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Skeleton } from '@/components/ui/skeleton'
import { 
  Search, 
  Filter, 
  SlidersHorizontal, 
  ChevronLeft, 
  ChevronRight,
  X
} from 'lucide-react'
import Link from 'next/link'

interface SearchResultsClientProps {
  searchParams: {
    q?: string
    category?: string
    minPrice?: string
    maxPrice?: string
    sizes?: string
    colors?: string
    materials?: string
    page?: string
  }
}

export function SearchResultsClient({ searchParams }: SearchResultsClientProps) {
  const router = useRouter()
  const urlSearchParams = useSearchParams()
  const [showFilters, setShowFilters] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const {
    query,
    results,
    filters,
    totalResults,
    currentPage,
    setResults,
    setQuery,
    updateFilters,
    setTotalResults,
    setCurrentPage,
    addRecentSearch,
    setHasSearched
  } = useSearchStore()

  // Инициализация из URL параметров
  useEffect(() => {
    const urlQuery = searchParams.q || ''
    const page = parseInt(searchParams.page || '1')

    setQuery(urlQuery)
    setCurrentPage(page)

    // Обновляем фильтры из URL
    const urlFilters = {
      categories: searchParams.category ? [searchParams.category] : [],
      priceRange: [
        parseInt(searchParams.minPrice || '0'),
        parseInt(searchParams.maxPrice || '50000')
      ] as [number, number],
      sizes: searchParams.sizes ? searchParams.sizes.split(',') : [],
      colors: searchParams.colors ? searchParams.colors.split(',') : [],
      materials: searchParams.materials ? searchParams.materials.split(',') : [],
    }

    updateFilters(urlFilters)
  }, [searchParams, setQuery, setCurrentPage, updateFilters])

  // Выполняем поиск при изменении параметров
  useEffect(() => {
    if (searchParams.q) {
      performSearch()
    }
  }, [searchParams])

  const performSearch = async () => {
    const searchQuery = searchParams.q || ''
    if (!searchQuery.trim()) return

    setIsLoading(true)
    addRecentSearch(searchQuery)

    try {
      const searchFilters = {
        categories: searchParams.category ? [searchParams.category] : [],
        priceRange: [
          parseInt(searchParams.minPrice || '0'),
          parseInt(searchParams.maxPrice || '50000')
        ] as [number, number],
        sizes: searchParams.sizes ? searchParams.sizes.split(',') : [],
        colors: searchParams.colors ? searchParams.colors.split(',') : [],
        materials: searchParams.materials ? searchParams.materials.split(',') : [],
      }

      const params = buildSearchParams(
        searchQuery, 
        searchFilters, 
        parseInt(searchParams.page || '1')
      )

      const queryString = new URLSearchParams()
      if (params.q) queryString.set('q', params.q)
      if (params.category) queryString.set('category', params.category)
      if (params.minPrice) queryString.set('minPrice', params.minPrice.toString())
      if (params.maxPrice) queryString.set('maxPrice', params.maxPrice.toString())
      if (params.sizes?.length) queryString.set('sizes', params.sizes.join(','))
      if (params.colors?.length) queryString.set('colors', params.colors.join(','))
      if (params.materials?.length) queryString.set('materials', params.materials.join(','))
      if (params.page && params.page > 1) queryString.set('page', params.page.toString())

      const response = await fetch(`/api/search?${queryString.toString()}`)
      
      if (!response.ok) {
        throw new Error('Search failed')
      }

      const data = await response.json()
      
      setResults(data.products || [])
      setTotalResults(data.pagination?.total || 0)
      setHasSearched(true)

    } catch (error) {
      console.error('Search error:', error)
      setResults([])
      setTotalResults(0)
    } finally {
      setIsLoading(false)
    }
  }

  const handleApplyFilters = () => {
    const queryString = new URLSearchParams()
    
    if (query) queryString.set('q', query)
    
    if (filters.categories.length > 0) {
      queryString.set('category', filters.categories[0])
    }
    
    if (filters.priceRange[0] > 0) {
      queryString.set('minPrice', filters.priceRange[0].toString())
    }
    
    if (filters.priceRange[1] < 50000) {
      queryString.set('maxPrice', filters.priceRange[1].toString())
    }
    
    if (filters.sizes.length > 0) {
      queryString.set('sizes', filters.sizes.join(','))
    }
    
    if (filters.colors.length > 0) {
      queryString.set('colors', filters.colors.join(','))
    }
    
    if (filters.materials.length > 0) {
      queryString.set('materials', filters.materials.join(','))
    }

    router.push(`/search?${queryString.toString()}`)
    setShowFilters(false)
  }

  const handlePageChange = (page: number) => {
    const newSearchParams = new URLSearchParams(urlSearchParams.toString())
    newSearchParams.set('page', page.toString())
    router.push(`/search?${newSearchParams.toString()}`)
  }

  const clearAllFilters = () => {
    router.push(`/search?q=${encodeURIComponent(query)}`)
  }

  const totalPages = Math.ceil(totalResults / 20)
  const hasActiveFilters = filters.categories.length > 0 ||
    filters.sizes.length > 0 ||
    filters.colors.length > 0 ||
    filters.materials.length > 0 ||
    filters.priceRange[0] > 0 ||
    filters.priceRange[1] < 50000

  if (!searchParams.q) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h1 className="text-2xl font-bold mb-2">Поиск товаров</h1>
          <p className="text-muted-foreground">
            Введите запрос в строке поиска для поиска товаров
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Breadcrumbs */}
      <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
        <Link href="/" className="hover:text-foreground">
          Главная
        </Link>
        <span>/</span>
        <span className="text-foreground">
          Поиск: "{query}"
        </span>
      </nav>

      {/* Search Header */}
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold mb-2">
            Результаты поиска
          </h1>
          <p className="text-muted-foreground">
            {isLoading ? (
              'Поиск...'
            ) : totalResults > 0 ? (
              <>
                Найдено {totalResults} товаров по запросу "
                <span 
                  dangerouslySetInnerHTML={{ 
                    __html: highlightSearchTerm(query, query) 
                  }} 
                />
                "
              </>
            ) : (
              `Не найдено товаров по запросу "${query}"`
            )}
          </p>
        </div>

        {/* Filters Toggle - Mobile */}
        <Button
          variant="outline"
          onClick={() => setShowFilters(!showFilters)}
          className="md:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 mr-2" />
          Фильтры
        </Button>
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <span className="text-sm font-medium">Активные фильтры:</span>
          {filters.categories.map(categoryId => (
            <Badge key={categoryId} variant="secondary" className="flex items-center gap-1">
              {categoryId}
              <X className="h-3 w-3" />
            </Badge>
          ))}
          {filters.sizes.map(size => (
            <Badge key={size} variant="secondary">
              {size}
            </Badge>
          ))}
          {filters.colors.map(color => (
            <Badge key={color} variant="secondary">
              {color}
            </Badge>
          ))}
          {filters.materials.map(material => (
            <Badge key={material} variant="secondary">
              {material}
            </Badge>
          ))}
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            Очистить все
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Filters Sidebar - Desktop */}
        <div className="hidden lg:block">
          <SearchFilters onApplyFilters={handleApplyFilters} />
        </div>

        {/* Mobile Filters */}
        {showFilters && (
          <div className="lg:hidden fixed inset-0 z-50 bg-white overflow-y-auto">
            <div className="p-4">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-semibold">Фильтры</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setShowFilters(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <SearchFilters onApplyFilters={handleApplyFilters} />
            </div>
          </div>
        )}

        {/* Results */}
        <div className="lg:col-span-3">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <Card key={i}>
                  <CardContent className="p-4">
                    <Skeleton className="aspect-[3/4] w-full mb-4" />
                    <Skeleton className="h-4 w-3/4 mb-2" />
                    <Skeleton className="h-4 w-1/2" />
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : results.length > 0 ? (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                {results.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage <= 1}
                  >
                    <ChevronLeft className="h-4 w-4 mr-2" />
                    Назад
                  </Button>

                  <div className="flex items-center space-x-1">
                    {Array.from({ length: Math.min(5, totalPages) }).map((_, i) => {
                      const page = i + 1
                      return (
                        <Button
                          key={page}
                          variant={page === currentPage ? "default" : "outline"}
                          size="sm"
                          onClick={() => handlePageChange(page)}
                        >
                          {page}
                        </Button>
                      )
                    })}
                  </div>

                  <Button
                    variant="outline"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  >
                    Вперед
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <Search className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h2 className="text-xl font-semibold mb-2">Ничего не найдено</h2>
              <p className="text-muted-foreground mb-6">
                Попробуйте изменить поисковый запрос или настройки фильтров
              </p>
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">Попробуйте:</p>
                <ul className="text-sm text-muted-foreground">
                  <li>• Использовать более общие термины</li>
                  <li>• Проверить правильность написания</li>
                  <li>• Убрать некоторые фильтры</li>
                </ul>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}