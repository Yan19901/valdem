import { notFound } from "next/navigation"
import { getCatalogData, getCategories } from "@/lib/catalog"
import { CatalogContent } from "../catalog-content"
import { prisma } from "@/lib/prisma"

interface CategoryPageProps {
  params: Promise<{
    category: string
  }>
  searchParams: Promise<{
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

export default async function CategoryPage({ params, searchParams }: CategoryPageProps) {
  const { category: categorySlug } = await params
  const searchParamsResolved = await searchParams
  
  // Проверяем существование категории
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug }
  })

  if (!category) {
    notFound()
  }

  const filters = {
    category: categorySlug,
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
          <nav className="text-sm text-gray-500 mb-4">
            <a href="/catalog" className="hover:text-gray-700">Каталог</a>
            <span className="mx-2">/</span>
            <span className="text-gray-900">{category.name}</span>
          </nav>
          
          <h1 className="text-3xl font-bold mb-2">{category.name}</h1>
          {category.description && (
            <p className="text-gray-600">{category.description}</p>
          )}
        </div>

        <CatalogContent
          initialData={catalogData}
          categories={categories}
          initialFilters={filters}
        />
      </div>
    </div>
  )
}

export async function generateStaticParams() {
  const categories = await prisma.category.findMany({
    select: { slug: true }
  })

  return categories.map((category) => ({
    category: category.slug,
  }))
}

export async function generateMetadata({ params }: { params: Promise<{ category: string }> }) {
  const { category: categorySlug } = await params
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
    select: { name: true, description: true }
  })

  if (!category) {
    return {
      title: 'Категория не найдена | ValDem'
    }
  }

  return {
    title: `${category.name} | ValDem`,
    description: category.description || `Премиальная женская одежда категории ${category.name}`,
  }
}