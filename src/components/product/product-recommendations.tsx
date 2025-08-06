import { ProductCard } from '@/components/product-card'
import { cn } from '@/lib/utils'

interface RecommendedProduct {
  id: string
  name: string
  description: string
  images: string[]
  category: {
    id: string
    name: string
  }
  price: {
    min: number
    max: number
    formatted: string
  }
  inStock: boolean
  variants: Array<{
    id: string
    size: string
    color: string
    price: number
    stock: number
  }>
}

interface ProductRecommendationsProps {
  products: RecommendedProduct[]
  title?: string
  subtitle?: string
  className?: string
}

export function ProductRecommendations({ 
  products, 
  title = "Рекомендуемые товары",
  subtitle = "Товары, которые могут вам понравиться",
  className 
}: ProductRecommendationsProps) {
  if (!products || products.length === 0) {
    return null
  }

  return (
    <section className={cn("space-y-8", className)}>
      {/* Заголовок секции */}
      <div className="text-center space-y-2">
        <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
          {title}
        </h2>
        {subtitle && (
          <p className="text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            {subtitle}
          </p>
        )}
      </div>

      {/* Сетка товаров */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {products.map((product) => (
          <ProductCard
            key={product.id}
            product={product}
            showCategory={false}
            className="h-full"
          />
        ))}
      </div>
    </section>
  )
}