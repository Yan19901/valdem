"use client"

import { useState } from "react"
import { Heart, Share2, ShoppingBag, Truck, Shield, RotateCcw } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import { SizeSelector } from "./size-selector"
import { ColorPicker } from "./color-picker"
import { SizeGuideModal } from "./size-guide-modal"
import { CareInstructions } from "./care-instructions"
import { useCartStore } from "@/store/cart"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

interface ProductVariant {
  id: string
  size: string
  color: string
  stock: number
  sku: string
}

interface ProductInfoProps {
  product: {
    id: string
    name: string
    slug: string
    price: number
    description?: string | null
    material?: string | null
    composition?: string | null
    care?: string | null
    variants: ProductVariant[]
    category: {
      name: string
      slug: string
    }
    images?: Array<{
      url: string
      alt?: string | null
      isPrimary: boolean
    }>
  }
  className?: string
}

export function ProductInfo({ product, className }: ProductInfoProps) {
  const [selectedSize, setSelectedSize] = useState<string>()
  const [selectedColor, setSelectedColor] = useState<string>()
  const [selectedVariantId, setSelectedVariantId] = useState<string>()
  const [quantity, setQuantity] = useState(1)
  const [isWishlisted, setIsWishlisted] = useState(false)
  const [isAddingToCart, setIsAddingToCart] = useState(false)
  
  const { addItem } = useCartStore()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  const handleSizeChange = (size: string, variantId: string) => {
    setSelectedSize(size)
    setSelectedVariantId(variantId)
    
    // Если выбран цвет, проверяем есть ли такая комбинация
    if (selectedColor) {
      const matchingVariant = product.variants.find(
        v => v.size === size && v.color === selectedColor && v.stock > 0
      )
      if (matchingVariant) {
        setSelectedVariantId(matchingVariant.id)
      }
    }
  }

  const handleColorChange = (color: string, variantId: string) => {
    setSelectedColor(color)
    setSelectedVariantId(variantId)
    
    // Если выбран размер, проверяем есть ли такая комбинация
    if (selectedSize) {
      const matchingVariant = product.variants.find(
        v => v.size === selectedSize && v.color === color && v.stock > 0
      )
      if (matchingVariant) {
        setSelectedVariantId(matchingVariant.id)
      }
    }
  }

  const selectedVariant = product.variants.find(v => v.id === selectedVariantId)
  const isInStock = selectedVariant && selectedVariant.stock > 0
  const canAddToCart = selectedSize && selectedColor && isInStock

  const handleAddToCart = async () => {
    if (!canAddToCart || !selectedVariant) return
    
    setIsAddingToCart(true)
    
    try {
      // Получаем основное изображение товара
      const primaryImage = product.images?.find(img => img.isPrimary)?.url || ''
      
      await addItem({
        id: product.id,
        variantId: selectedVariant.id,
        name: product.name,
        slug: product.slug,
        price: product.price,
        size: selectedSize!,
        color: selectedColor!,
        sku: selectedVariant.sku,
        quantity,
        maxStock: selectedVariant.stock,
        image: primaryImage,
        category: product.category
      })
      
      toast.success(`${product.name} добавлен в корзину`, {
        description: `Размер: ${selectedSize}, Цвет: ${selectedColor}, Количество: ${quantity}`
      })
      
      // Сбрасываем количество после добавления
      setQuantity(1)
      
    } catch (error) {
      toast.error('Ошибка при добавлении в корзину', {
        description: 'Попробуйте еще раз'
      })
    } finally {
      setIsAddingToCart(false)
    }
  }

  const handleWishlist = () => {
    setIsWishlisted(!isWishlisted)
    // TODO: Добавить логику избранного
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.name,
        text: `Посмотрите на это изделие: ${product.name}`,
        url: window.location.href,
      })
    } else {
      // Копируем ссылку в буфер обмена
      navigator.clipboard.writeText(window.location.href)
    }
  }

  // Получаем уникальные размеры и цвета
  const sizeVariants = product.variants.map(v => ({
    size: v.size,
    stock: v.stock,
    id: v.id
  }))

  const colorVariants = product.variants.map(v => ({
    color: v.color,
    stock: v.stock,
    id: v.id
  }))

  return (
    <div className={cn("space-y-6", className)}>
      {/* Product title and price */}
      <div className="space-y-2">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <Badge variant="outline" className="text-xs">
              {product.category.name}
            </Badge>
            <h1 className="text-2xl md:text-3xl font-bold leading-tight">
              {product.name}
            </h1>
          </div>
          <div className="flex space-x-2">
            <Button
              variant="outline"
              size="icon"
              onClick={handleWishlist}
              className={cn(
                "transition-colors",
                isWishlisted && "bg-red-50 border-red-200 text-red-600"
              )}
            >
              <Heart className={cn("h-4 w-4", isWishlisted && "fill-current")} />
            </Button>
            <Button variant="outline" size="icon" onClick={handleShare}>
              <Share2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        <div className="flex items-baseline space-x-2">
          <span className="text-3xl font-bold">{formatPrice(product.price)}</span>
          {selectedVariant && selectedVariant.stock <= 5 && selectedVariant.stock > 0 && (
            <Badge variant="destructive" className="text-xs">
              Осталось {selectedVariant.stock} шт.
            </Badge>
          )}
        </div>
      </div>

      {/* Product description */}
      {product.description && (
        <div className="prose prose-sm max-w-none">
          <p className="text-gray-600 leading-relaxed">{product.description}</p>
        </div>
      )}

      {/* Material and composition */}
      {(product.material || product.composition) && (
        <Card>
          <CardContent className="p-4 space-y-2">
            {product.material && (
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Материал:</span>
                <Badge variant="secondary">{product.material}</Badge>
              </div>
            )}
            {product.composition && (
              <div>
                <span className="text-sm font-medium">Состав:</span>
                <p className="text-sm text-gray-600 mt-1">{product.composition}</p>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Size selector */}
      <SizeSelector
        variants={sizeVariants}
        selectedSize={selectedSize}
        onSizeChange={handleSizeChange}
      />

      {/* Color picker */}
      <ColorPicker
        variants={colorVariants}
        selectedColor={selectedColor}
        onColorChange={handleColorChange}
      />

      {/* Size guide */}
      <div className="flex items-center justify-between">
        <SizeGuideModal category={product.category.slug === 'bryuki' || product.category.slug === 'yubki' ? 'bottoms' : 'general'} />
      </div>

      {/* Quantity selector */}
      {canAddToCart && (
        <div className="space-y-2">
          <label className="text-sm font-medium">Количество:</label>
          <div className="flex items-center space-x-3">
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.max(1, quantity - 1))}
              disabled={quantity <= 1}
              className="h-10 w-10"
            >
              -
            </Button>
            <span className="w-16 text-center font-medium">{quantity}</span>
            <Button
              variant="outline"
              size="icon"
              onClick={() => setQuantity(Math.min(selectedVariant?.stock || 1, quantity + 1))}
              disabled={quantity >= (selectedVariant?.stock || 1)}
              className="h-10 w-10"
            >
              +
            </Button>
          </div>
        </div>
      )}

      {/* Add to cart button */}
      <div className="space-y-3">
        <Button
          onClick={handleAddToCart}
          disabled={!canAddToCart || isAddingToCart}
          size="lg"
          className="w-full h-12 text-base"
        >
          <ShoppingBag className="w-5 h-5 mr-2" />
          {isAddingToCart
            ? "Добавляем..."
            : !selectedSize || !selectedColor
            ? "Выберите размер и цвет"
            : !isInStock
            ? "Нет в наличии"
            : `Добавить в корзину • ${formatPrice(product.price * quantity)}`
          }
        </Button>

        {!canAddToCart && (selectedSize || selectedColor) && (
          <p className="text-sm text-gray-500 text-center">
            {!selectedSize && "Выберите размер"} 
            {!selectedSize && !selectedColor && " и "}
            {!selectedColor && "Выберите цвет"}
          </p>
        )}
      </div>

      {/* Service benefits */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t">
        <div className="flex items-center space-x-2">
          <Truck className="w-4 h-4 text-gray-600" />
          <div>
            <p className="text-xs font-medium">Быстрая доставка</p>
            <p className="text-xs text-gray-500">По Москве за 1 день</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <RotateCcw className="w-4 h-4 text-gray-600" />
          <div>
            <p className="text-xs font-medium">Возврат 14 дней</p>
            <p className="text-xs text-gray-500">Без вопросов</p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Shield className="w-4 h-4 text-gray-600" />
          <div>
            <p className="text-xs font-medium">Гарантия качества</p>
            <p className="text-xs text-gray-500">Премиум материалы</p>
          </div>
        </div>
      </div>

      {/* Care instructions */}
      <CareInstructions
        material={product.material}
        composition={product.composition}
        care={product.care}
      />

      {/* Selected variant info */}
      {selectedVariant && (
        <Card className="bg-gray-50">
          <CardContent className="p-4">
            <h4 className="text-sm font-medium mb-2">Выбранный вариант:</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Размер:</span>
                <span className="font-medium">{selectedVariant.size}</span>
              </div>
              <div className="flex justify-between">
                <span>Цвет:</span>
                <span className="font-medium">{selectedVariant.color}</span>
              </div>
              <div className="flex justify-between">
                <span>Артикул:</span>
                <span className="font-mono text-xs">{selectedVariant.sku}</span>
              </div>
              <div className="flex justify-between">
                <span>В наличии:</span>
                <span className={cn(
                  "font-medium",
                  selectedVariant.stock > 5 ? "text-green-600" : 
                  selectedVariant.stock > 0 ? "text-orange-600" : "text-red-600"
                )}>
                  {selectedVariant.stock} шт.
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}