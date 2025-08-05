"use client"

import Image from "next/image"
import Link from "next/link"
import { Eye, Heart, ShoppingBag } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardFooter } from "@/components/ui/card"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface ProductCardProps {
  product: {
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
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const primaryImage = product.images.find(img => img.isPrimary) || product.images[0]
  const secondaryImage = product.images.find(img => !img.isPrimary) || product.images[1]
  
  const availableSizes = product.variants.filter(v => v.stock > 0).map(v => v.size)
  const availableColors = [...new Set(product.variants.filter(v => v.stock > 0).map(v => v.color))]
  
  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  return (
    <Card className={cn("group relative overflow-hidden border-0 bg-white shadow-sm hover:shadow-xl transition-shadow duration-300", className)}>
      <div className="relative aspect-[3/4] overflow-hidden">
        <Link href={`/catalog/${product.category.slug}/${product.slug}`}>
          <div className="relative h-full w-full">
            <Image
              src={primaryImage?.url || "/placeholder-product.jpg"}
              alt={primaryImage?.alt || product.name}
              fill
              className="object-cover transition-transform duration-500 group-hover:scale-105"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
            {secondaryImage && (
              <Image
                src={secondaryImage.url}
                alt={secondaryImage.alt || product.name}
                fill
                className="object-cover opacity-0 transition-all duration-500 group-hover:opacity-100 group-hover:scale-105"
                sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              />
            )}
          </div>
        </Link>
        
        {/* Hover Actions */}
        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-black/20">
          <div className="flex space-x-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button
                  size="icon"
                  variant="secondary"
                  className="h-10 w-10 rounded-full bg-white/90 hover:bg-white"
                >
                  <Eye className="h-4 w-4" />
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl">
                <DialogHeader>
                  <DialogTitle>{product.name}</DialogTitle>
                </DialogHeader>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="aspect-square relative">
                    <Image
                      src={primaryImage?.url || "/placeholder-product.jpg"}
                      alt={product.name}
                      fill
                      className="object-cover rounded-lg"
                    />
                  </div>
                  <div className="space-y-4">
                    <div>
                      <p className="text-2xl font-bold">{formatPrice(product.price)}</p>
                      {product.material && (
                        <Badge variant="secondary" className="mt-2">
                          {product.material}
                        </Badge>
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Доступные размеры:</h4>
                      <div className="flex flex-wrap gap-2">
                        {availableSizes.map(size => (
                          <Badge key={size} variant="outline">
                            {size}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h4 className="font-medium mb-2">Цвета:</h4>
                      <div className="flex flex-wrap gap-2">
                        {availableColors.map(color => (
                          <Badge key={color} variant="outline">
                            {color}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <Button className="w-full">
                      Добавить в корзину
                    </Button>
                  </div>
                </div>
              </DialogContent>
            </Dialog>
            
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full bg-white/90 hover:bg-white"
            >
              <Heart className="h-4 w-4" />
            </Button>
            
            <Button
              size="icon"
              variant="secondary"
              className="h-10 w-10 rounded-full bg-white/90 hover:bg-white"
            >
              <ShoppingBag className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Sale Badge */}
        {product.variants.some(v => v.stock < 3 && v.stock > 0) && (
          <Badge className="absolute top-3 left-3 bg-red-500 text-white">
            Осталось мало
          </Badge>
        )}
      </div>

      <CardContent className="p-4">
        <div className="space-y-2">
          <Badge variant="outline" className="text-xs">
            {product.category.name}
          </Badge>
          <Link href={`/catalog/${product.category.slug}/${product.slug}`}>
            <h3 className="font-medium text-sm leading-tight line-clamp-2 hover:text-gray-600 transition-colors">
              {product.name}
            </h3>
          </Link>
          {product.material && (
            <p className="text-xs text-gray-500">{product.material}</p>
          )}
        </div>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <div className="flex items-center justify-between w-full">
          <div>
            <p className="font-bold text-lg">{formatPrice(product.price)}</p>
            <p className="text-xs text-gray-500">
              {availableSizes.length} размер{availableSizes.length !== 1 ? 'а' : ''}
            </p>
          </div>
        </div>
      </CardFooter>
    </Card>
  )
}