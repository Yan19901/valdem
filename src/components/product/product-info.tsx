'use client'

import { useState } from 'react'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Heart, ShoppingBag, Share2, Ruler, Shield, Truck } from 'lucide-react'
import { cn } from '@/lib/utils'

interface ProductVariant {
  id: string
  size: string
  color: string
  stock: number
  sku: string
  price: number
  available: boolean
}

interface ProductInfoProps {
  product: {
    id: string
    name: string
    description: string
    price: number
    priceFormatted: string
    material?: string
    composition?: string
    care?: string
    category: {
      id: string
      name: string
      slug: string
    }
    variants: ProductVariant[]
    inStock: boolean
    totalStock: number
  }
}

export function ProductInfo({ product }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState<string>('')
  const [selectedColor, setSelectedColor] = useState<string>('')
  const [quantity, setQuantity] = useState(1)
  const [isLiked, setIsLiked] = useState(false)

  // Получение уникальных размеров и цветов
  const availableSizes = [...new Set(product.variants.map(v => v.size))].sort()
  const availableColors = [...new Set(product.variants.map(v => v.color))].sort()

  // Получение доступных размеров для выбранного цвета
  const sizesForColor = selectedColor 
    ? product.variants.filter(v => v.color === selectedColor).map(v => v.size)
    : availableSizes

  // Получение доступных цветов для выбранного размера
  const colorsForSize = selectedSize 
    ? product.variants.filter(v => v.size === selectedSize).map(v => v.color)
    : availableColors

  // Получение выбранного варианта
  const selectedVariant = product.variants.find(
    v => v.size === selectedSize && v.color === selectedColor
  )

  // Проверка доступности для добавления в корзину
  const canAddToCart = selectedVariant && selectedVariant.available && selectedVariant.stock >= quantity

  const handleSizeSelect = (size: string) => {
    setSelectedSize(size)
    // Если выбранный цвет недоступен для этого размера, сбросить цвет
    if (selectedColor && !colorsForSize.includes(selectedColor)) {
      setSelectedColor('')
    }
  }

  const handleColorSelect = (color: string) => {
    setSelectedColor(color)
    // Если выбранный размер недоступен для этого цвета, сбросить размер
    if (selectedSize && !sizesForColor.includes(selectedSize)) {
      setSelectedSize('')
    }
  }

  const handleAddToCart = () => {
    if (canAddToCart) {
      // TODO: Добавить логику добавления в корзину
      console.log('Добавить в корзину:', {
        productId: product.id,
        variantId: selectedVariant.id,
        quantity
      })
    }
  }

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: product.name,
          text: `${product.name} - ${product.priceFormatted}`,
          url: window.location.href
        })
      } catch (err) {
        console.log('Error sharing:', err)
      }
    } else {
      // Fallback - копировать ссылку в буфер обмена
      navigator.clipboard.writeText(window.location.href)
    }
  }

  return (
    <div className="space-y-6">
      {/* Заголовок и цена */}
      <div>
        <Badge variant="outline" className="mb-2">
          {product.category.name}
        </Badge>
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          {product.name}
        </h1>
        <div className="flex items-center space-x-4">
          <span className="text-2xl font-bold text-primary">
            {product.priceFormatted}
          </span>
          <Badge variant={product.inStock ? "default" : "destructive"}>
            {product.inStock ? `В наличии (${product.totalStock})` : 'Нет в наличии'}
          </Badge>
        </div>
      </div>

      <Separator />

      {/* Описание */}
      {product.description && (
        <div>
          <h3 className="font-semibold mb-2">Описание</h3>
          <p className="text-gray-600 dark:text-gray-400 leading-relaxed">
            {product.description}
          </p>
        </div>
      )}

      {/* Выбор размера */}
      {availableSizes.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold">Размер</h3>
            <Button variant="link" size="sm" className="p-0 h-auto">
              <Ruler className="w-4 h-4 mr-1" />
              Таблица размеров
            </Button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {availableSizes.map((size) => {
              const isAvailable = selectedColor ? sizesForColor.includes(size) : true
              const isSelected = selectedSize === size
              
              return (
                <Button
                  key={size}
                  variant={isSelected ? "default" : "outline"}
                  className={cn(
                    "h-12 text-sm",
                    !isAvailable && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!isAvailable}
                  onClick={() => handleSizeSelect(size)}
                >
                  {size}
                </Button>
              )
            })}
          </div>
        </div>
      )}

      {/* Выбор цвета */}
      {availableColors.length > 0 && (
        <div>
          <h3 className="font-semibold mb-3">Цвет</h3>
          <div className="grid grid-cols-2 gap-2">
            {availableColors.map((color) => {
              const isAvailable = selectedSize ? colorsForSize.includes(color) : true
              const isSelected = selectedColor === color
              
              return (
                <Button
                  key={color}
                  variant={isSelected ? "default" : "outline"}
                  className={cn(
                    "h-12 text-sm",
                    !isAvailable && "opacity-50 cursor-not-allowed"
                  )}
                  disabled={!isAvailable}
                  onClick={() => handleColorSelect(color)}
                >
                  {color}
                </Button>
              )
            })}
          </div>
        </div>
      )}

      {/* Выбор количества */}
      {selectedVariant && (
        <div>
          <h3 className="font-semibold mb-3">Количество</h3>
          <div className="flex items-center space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
            >
              -
            </Button>
            <span className="w-12 text-center font-medium">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.min(selectedVariant.stock, quantity + 1))}
              disabled={quantity >= selectedVariant.stock}
            >
              +
            </Button>
            <span className="text-sm text-gray-500 ml-2">
              Доступно: {selectedVariant.stock} шт.
            </span>
          </div>
        </div>
      )}

      <Separator />

      {/* Кнопки действий */}
      <div className="space-y-3">
        <Button
          size="lg"
          className="w-full h-12"
          disabled={!canAddToCart}
          onClick={handleAddToCart}
        >
          <ShoppingBag className="w-5 h-5 mr-2" />
          Добавить в корзину
        </Button>
        
        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            size="lg"
            onClick={() => setIsLiked(!isLiked)}
            className={cn(
              "h-12",
              isLiked && "text-red-500 border-red-200 hover:bg-red-50"
            )}
          >
            <Heart className={cn("w-5 h-5 mr-2", isLiked && "fill-current")} />
            В избранное
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            onClick={handleShare}
            className="h-12"
          >
            <Share2 className="w-5 h-5 mr-2" />
            Поделиться
          </Button>
        </div>
      </div>

      <Separator />

      {/* Дополнительная информация */}
      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="details">Детали</TabsTrigger>
          <TabsTrigger value="care">Уход</TabsTrigger>
          <TabsTrigger value="delivery">Доставка</TabsTrigger>
        </TabsList>
        
        <TabsContent value="details" className="space-y-3 mt-4">
          {product.material && (
            <div>
              <h4 className="font-medium mb-1">Материал</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{product.material}</p>
            </div>
          )}
          {product.composition && (
            <div>
              <h4 className="font-medium mb-1">Состав</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{product.composition}</p>
            </div>
          )}
          {selectedVariant && (
            <div>
              <h4 className="font-medium mb-1">Артикул</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{selectedVariant.sku}</p>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="care" className="space-y-3 mt-4">
          {product.care ? (
            <p className="text-sm text-gray-600 dark:text-gray-400 whitespace-pre-line">
              {product.care}
            </p>
          ) : (
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-green-500" />
                <span className="text-sm">Деликатная стирка при 30°C</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-green-500" />
                <span className="text-sm">Не отбеливать</span>
              </div>
              <div className="flex items-center space-x-2">
                <Shield className="w-4 h-4 text-green-500" />
                <span className="text-sm">Гладить при низкой температуре</span>
              </div>
            </div>
          )}
        </TabsContent>
        
        <TabsContent value="delivery" className="space-y-3 mt-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-blue-500" />
              <span className="text-sm">Бесплатная доставка от 5000 ₽</span>
            </div>
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-blue-500" />
              <span className="text-sm">Доставка по Москве: 1-2 дня</span>
            </div>
            <div className="flex items-center space-x-2">
              <Truck className="w-4 h-4 text-blue-500" />
              <span className="text-sm">Доставка по России: 3-7 дней</span>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  )
}