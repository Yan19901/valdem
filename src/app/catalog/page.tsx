import { Suspense } from "react"
import { getCatalogData, getCategories } from "@/lib/catalog"
import { CatalogContent } from "./catalog-content"

interface CatalogPageProps {
  searchParams: Promise<{
    category?: string
    priceMin?: string
    priceMax?: string
    sizes?: string
    colors?: string
    materials?: string
    occasions?: string
    search?: string
    page?: string
    sort?: string
  }>
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const searchParamsResolved = await searchParams
  const filters = {
    category: searchParamsResolved.category,
    priceMin: searchParamsResolved.priceMin ? parseInt(searchParamsResolved.priceMin) : undefined,
    priceMax: searchParamsResolved.priceMax ? parseInt(searchParamsResolved.priceMax) : undefined,
    sizes: searchParamsResolved.sizes ? searchParamsResolved.sizes.split(',') : [],
    colors: searchParamsResolved.colors ? searchParamsResolved.colors.split(',') : [],
    materials: searchParamsResolved.materials ? searchParamsResolved.materials.split(',') : [],
    occasions: searchParamsResolved.occasions ? searchParamsResolved.occasions.split(',') : [],
    search: searchParamsResolved.search,
    page: searchParamsResolved.page ? parseInt(searchParamsResolved.page) : 1,
    sortBy: (searchParamsResolved.sort as 'price_asc' | 'price_desc' | 'name' | 'newest') || 'newest'
  }

  const [catalogData, categories] = await Promise.all([
    getCatalogData(filters),
    getCategories()
  ])

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Каталог женской одежды</h1>
          <p className="text-gray-600">
            Премиальная коллекция {new Date().getFullYear()} года
          </p>
        </div>

        <Suspense fallback={<CatalogSkeleton />}>
          <CatalogContent
            initialData={catalogData}
            categories={categories}
            initialFilters={filters}
          />
        </Suspense>
      </div>
    </div>
  )
}

function CatalogSkeleton() {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
      {/* Sidebar skeleton */}
      <div className="space-y-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="bg-white rounded-lg p-4 space-y-4">
            <div className="h-4 bg-gray-200 animate-pulse rounded w-1/2" />
            <div className="space-y-2">
              {[1, 2, 3].map((j) => (
                <div key={j} className="h-3 bg-gray-200 animate-pulse rounded" />
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* Products skeleton */}
      <div className="lg:col-span-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="bg-white rounded-lg overflow-hidden">
              <div className="aspect-[3/4] bg-gray-200 animate-pulse" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-gray-200 animate-pulse rounded w-3/4" />
                <div className="h-3 bg-gray-200 animate-pulse rounded w-1/2" />
                <div className="h-4 bg-gray-200 animate-pulse rounded w-1/3" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export const metadata = {
  title: 'Каталог женской одежды | ValDem',
  description: 'Премиальная женская одежда: платья, костюмы, блузы, жакеты и другая одежда высокого качества',
}