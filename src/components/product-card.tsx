'use client'

import { memo, useState } from 'react'
import Link from 'next/link'
import { LazyImage } from '@/components/ui/lazy-image'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Heart, ShoppingBag, Eye } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductCardProps {
  product: {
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
  showCategory?: boolean
  className?: string
}

export const ProductCard = memo(function ProductCard({
  product,
  showCategory = true,
  className
}: ProductCardProps) {
  const [isHovered, setIsHovered] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [imageLoaded, setImageLoaded] = useState(false)

  const handleLike = (e: React.MouseEvent) => {
    e.preventDefault()
    setIsLiked(!isLiked)
  }

  const primaryImage = product.images[0]
  const secondaryImage = product.images[1]
  const availableSizes = [...new Set(product.variants.map(v => v.size))].sort()
  const availableColors = [...new Set(product.variants.map(v => v.color))]

  return (
    <Link href={`/products/${product.id}`}>
      <div
        className={cn(
          'group relative bg-white dark:bg-gray-900 rounded-xl overflow-hidden transition-all duration-300 hover:shadow-xl hover:-translate-y-1 border border-gray-200 dark:border-gray-700',
          className
        )}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        {/* Image Container */}
        <div className="relative aspect-[3/4] overflow-hidden bg-gray-100 dark:bg-gray-800">
          {/* Primary Image */}
          <LazyImage
            src={primaryImage}
            alt={product.name}
            className={cn(
              'absolute inset-0 w-full h-full object-cover transition-all duration-500',
              secondaryImage && isHovered ? 'opacity-0 scale-105' : 'opacity-100 scale-100'
            )}
            onLoad={() => setImageLoaded(true)}
          />
          
          {/* Secondary Image (Hover Effect) */}
          {secondaryImage && (
            <LazyImage
              src={secondaryImage}
              alt={`${product.name} - вид 2`}
              className={cn(
                'absolute inset-0 w-full h-full object-cover transition-all duration-500',
                isHovered ? 'opacity-100 scale-100' : 'opacity-0 scale-105'
              )}
            />
          )}

          {/* Stock Badge */}
          {!product.inStock && (
            <Badge 
              variant="secondary" 
              className="absolute top-2 left-2 bg-red-500 text-white"
            >
              Нет в наличии
            </Badge>
          )}

          {/* Category Badge */}
          {showCategory && (
            <Badge 
              variant="outline" 
              className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm"
            >
              {product.category.name}
            </Badge>
          )}

          {/* Action Buttons - показываются при наведении */}
          <div
            className={cn(
              'absolute inset-0 bg-black/20 flex items-center justify-center gap-2 transition-all duration-300',
              isHovered && imageLoaded ? 'opacity-100' : 'opacity-0'
            )}
          >
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full bg-white/90 hover:bg-white text-gray-900 transition-all duration-200 hover:scale-110"
              onClick={handleLike}
            >
              <Heart 
                className={cn(
                  "w-4 h-4 transition-colors duration-200",
                  isLiked ? "fill-red-500 text-red-500" : ""
                )} 
              />
            </Button>
            
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full bg-white/90 hover:bg-white text-gray-900 transition-all duration-200 hover:scale-110"
            >
              <Eye className="w-4 h-4" />
            </Button>
            
            <Button
              size="icon"
              variant="secondary"
              className="rounded-full bg-white/90 hover:bg-white text-gray-900 transition-all duration-200 hover:scale-110"
              disabled={!product.inStock}
            >
              <ShoppingBag className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Product Info */}
        <div className="p-4 space-y-3">
          <div>
            <h3 className="font-semibold text-lg text-gray-900 dark:text-white line-clamp-2 group-hover:text-primary transition-colors duration-200">
              {product.name}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2 mt-1">
              {product.description}
            </p>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between">
            <div>
              <p className="text-lg font-bold text-gray-900 dark:text-white">
                {product.price.formatted}
              </p>
            </div>
            
            {product.inStock && (
              <Badge variant="outline" className="text-green-600 border-green-200">
                В наличии
              </Badge>
            )}
          </div>

          {/* Variants Preview */}
          <div className="flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <div className="flex items-center gap-1">
              <span>Размеры:</span>
              <div className="flex gap-1">
                {availableSizes.slice(0, 3).map((size, index) => (
                  <span key={size} className="font-medium">
                    {size}{index < Math.min(availableSizes.length - 1, 2) ? ',' : ''}
                  </span>
                ))}
                {availableSizes.length > 3 && (
                  <span className="text-gray-400">+{availableSizes.length - 3}</span>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-1">
              {availableColors.slice(0, 3).map((color) => (
                <div
                  key={color}
                  className="w-3 h-3 rounded-full border border-gray-300 dark:border-gray-600"
                  style={{ 
                    backgroundColor: color.toLowerCase().includes('черн') ? '#000' :
                                   color.toLowerCase().includes('бел') ? '#fff' :
                                   color.toLowerCase().includes('красн') ? '#ef4444' :
                                   color.toLowerCase().includes('син') ? '#3b82f6' :
                                   color.toLowerCase().includes('зелен') ? '#10b981' :
                                   '#6b7280'
                  }}
                  title={color}
                />
              ))}
              {availableColors.length > 3 && (
                <span className="text-gray-400 text-xs">+{availableColors.length - 3}</span>
              )}
            </div>
          </div>
        </div>
      </div>
    </Link>
  )
})