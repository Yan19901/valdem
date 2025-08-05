import { ProductCard } from "@/components/catalog/product-card"
import { cn } from "@/lib/utils"

interface Product {
  id: string
  name: string
  slug: string
  price: number
  material?: string | null
  images: Array<{
    id: string
    url: string
    alt?: string | null
    isPrimary: boolean
  }>
  category: {
    name: string
    slug: string
  }
  variants: Array<{
    id: string
    size: string
    color: string
    stock: number
  }>
}

interface ProductRecommendationsProps {
  products: Product[]
  title?: string
  className?: string
}

export function ProductRecommendations({ 
  products, 
  title = "Вам может понравиться", 
  className 
}: ProductRecommendationsProps) {
  if (!products || products.length === 0) {
    return null
  }

  return (
    <section className={cn("space-y-6", className)}>
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
        <p className="text-gray-600">Другие изделия из нашей премиум коллекции</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {products.length >= 4 && (
        <div className="text-center">
          <a
            href="/catalog"
            className="inline-flex items-center justify-center px-6 py-3 border border-gray-300 text-base font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 transition-colors"
          >
            Посмотреть весь каталог
          </a>
        </div>
      )}
    </section>
  )
}