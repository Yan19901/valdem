'use client'

import { useState, useEffect, memo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { ProductCard } from '@/components/product-card'
import { ArrowRight, TrendingUp, Clock, Star } from 'lucide-react'
import { cn } from '@/lib/utils'

interface Product {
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

interface FeaturedProductsResponse {
  products: Product[]
  total: number
  type: string
}

const productTabs = [
  {
    id: 'popular',
    label: 'Популярные',
    icon: TrendingUp,
    description: 'Самые востребованные модели'
  },
  {
    id: 'new', 
    label: 'Новинки',
    icon: Clock,
    description: 'Последние поступления'
  },
  {
    id: 'trending',
    label: 'Тренды',
    icon: Star,
    description: 'Актуальные тенденции'
  }
]

export const FeaturedProducts = memo(function FeaturedProducts() {
  const [activeTab, setActiveTab] = useState('popular')
  const [products, setProducts] = useState<Product[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchProducts = async (type: string) => {
    setIsLoading(true)
    setError(null)
    
    try {
      const response = await fetch(`/api/products/featured?type=${type}&limit=8`)
      
      if (!response.ok) {
        throw new Error('Failed to fetch products')
      }
      
      const data: FeaturedProductsResponse = await response.json()
      setProducts(data.products)
    } catch (err) {
      console.error('Error fetching products:', err)
      setError('Ошибка загрузки товаров')
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchProducts(activeTab)
  }, [activeTab])

  const handleTabChange = (tabId: string) => {
    if (tabId !== activeTab) {
      setActiveTab(tabId)
    }
  }

  return (
    <section className="py-16 lg:py-24 bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Наша коллекция
          </h2>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
            Откройте для себя тщательно отобранные модели, которые подчеркнут вашу индивидуальность
          </p>
        </div>

        {/* Product Tabs */}
        <div className="flex justify-center mb-12">
          <div className="inline-flex bg-white dark:bg-gray-800 rounded-xl p-1 shadow-lg">
            {productTabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  className={cn(
                    "flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all duration-200",
                    activeTab === tab.id
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-700"
                  )}
                  disabled={isLoading}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Tab Description */}
        <div className="text-center mb-8">
          <p className="text-gray-600 dark:text-gray-400">
            {productTabs.find(tab => tab.id === activeTab)?.description}
          </p>
        </div>

        {/* Products Grid */}
        {error ? (
          <div className="text-center py-12">
            <div className="text-red-500 mb-4">{error}</div>
            <Button onClick={() => fetchProducts(activeTab)} variant="outline">
              Попробовать снова
            </Button>
          </div>
        ) : (
          <div className="relative">
            {/* Loading Overlay */}
            {isLoading && (
              <div className="absolute inset-0 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm z-10 flex items-center justify-center">
                <div className="flex items-center gap-3">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span className="text-gray-600 dark:text-gray-400">Загрузка товаров...</span>
                </div>
              </div>
            )}

            {/* Products Grid */}
            <div 
              className={cn(
                "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 transition-opacity duration-300",
                isLoading ? "opacity-50" : "opacity-100"
              )}
            >
              {products.map((product, index) => (
                <div
                  key={product.id}
                  className="animate-in fade-in-0 slide-in-from-bottom-4"
                  style={{
                    animationDelay: `${index * 100}ms`,
                    animationFillMode: 'both'
                  }}
                >
                  <ProductCard 
                    product={product}
                    showCategory={true}
                  />
                </div>
              ))}
            </div>

            {/* Empty State */}
            {!isLoading && products.length === 0 && (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-4">
                  <TrendingUp className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  Товары не найдены
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  В данной категории пока нет товаров
                </p>
              </div>
            )}
          </div>
        )}

        {/* View All Button */}
        {products.length > 0 && (
          <div className="text-center mt-12">
            <Link href="/catalog">
              <Button size="lg" variant="outline" className="group">
                Смотреть все товары
                <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </Link>
          </div>
        )}
      </div>
    </section>
  )
})