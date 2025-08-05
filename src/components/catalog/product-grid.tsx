import { ProductCard } from "./product-card"
import { cn } from "@/lib/utils"

interface ProductGridProps {
  products: Array<{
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
  }>
  className?: string
}

export function ProductGrid({ products, className }: ProductGridProps) {
  if (products.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <div className="text-gray-400 mb-4">
          <svg
            className="w-16 h-16 mx-auto"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Товары не найдены
        </h3>
        <p className="text-gray-500 max-w-sm">
          Попробуйте изменить фильтры или критерии поиска, чтобы найти подходящие товары.
        </p>
      </div>
    )
  }

  return (
    <div
      className={cn(
        "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        className
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
}