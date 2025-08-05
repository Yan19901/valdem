"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface SizeVariant {
  size: string
  stock: number
  id: string
}

interface SizeSelectorProps {
  variants: SizeVariant[]
  selectedSize?: string
  onSizeChange: (size: string, variantId: string) => void
  className?: string
}

const SIZE_ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

export function SizeSelector({ variants, selectedSize, onSizeChange, className }: SizeSelectorProps) {
  // Группируем варианты по размерам и суммируем наличие
  const sizeGroups = variants.reduce((acc, variant) => {
    if (!acc[variant.size]) {
      acc[variant.size] = {
        size: variant.size,
        totalStock: 0,
        variants: []
      }
    }
    acc[variant.size].totalStock += variant.stock
    acc[variant.size].variants.push(variant)
    return acc
  }, {} as Record<string, { size: string; totalStock: number; variants: SizeVariant[] }>)

  // Сортируем размеры по стандартному порядку
  const sortedSizes = Object.values(sizeGroups).sort((a, b) => {
    const indexA = SIZE_ORDER.indexOf(a.size)
    const indexB = SIZE_ORDER.indexOf(b.size)
    
    if (indexA === -1 && indexB === -1) {
      return a.size.localeCompare(b.size)
    }
    if (indexA === -1) return 1
    if (indexB === -1) return -1
    
    return indexA - indexB
  })

  const handleSizeSelect = (size: string) => {
    const sizeGroup = sizeGroups[size]
    if (sizeGroup && sizeGroup.totalStock > 0) {
      // Выбираем первый доступный вариант этого размера
      const availableVariant = sizeGroup.variants.find(v => v.stock > 0)
      if (availableVariant) {
        onSizeChange(size, availableVariant.id)
      }
    }
  }

  if (sortedSizes.length === 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <h3 className="text-sm font-medium text-gray-900">Размер</h3>
        <p className="text-sm text-gray-500">Размеры не доступны</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Размер</h3>
        {selectedSize && (
          <Badge variant="outline" className="text-xs">
            Выбран: {selectedSize}
          </Badge>
        )}
      </div>

      <div className="grid grid-cols-3 gap-2">
        {sortedSizes.map(({ size, totalStock }) => {
          const isSelected = selectedSize === size
          const isAvailable = totalStock > 0
          const isLowStock = totalStock > 0 && totalStock <= 2

          return (
            <Button
              key={size}
              variant={isSelected ? "default" : "outline"}
              size="sm"
              disabled={!isAvailable}
              onClick={() => handleSizeSelect(size)}
              className={cn(
                "h-12 relative transition-all",
                isSelected && "ring-2 ring-black ring-offset-2",
                !isAvailable && "opacity-50 cursor-not-allowed",
                isAvailable && !isSelected && "hover:border-gray-400"
              )}
            >
              <div className="text-center">
                <div className="font-medium">{size}</div>
                {isLowStock && isAvailable && (
                  <div className="text-xs text-orange-600">
                    Осталось {totalStock}
                  </div>
                )}
                {!isAvailable && (
                  <div className="text-xs text-gray-400">
                    Нет в наличии
                  </div>
                )}
              </div>
            </Button>
          )
        })}
      </div>

      {/* Size availability summary */}
      <div className="text-xs text-gray-500 space-y-1">
        <div className="flex items-center justify-between">
          <span>Всего размеров:</span>
          <span>{sortedSizes.length}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>В наличии:</span>
          <span>{sortedSizes.filter(s => s.totalStock > 0).length}</span>
        </div>
        {selectedSize && (
          <div className="pt-1 border-t">
            <div className="flex items-center justify-between">
              <span>Размер {selectedSize}:</span>
              <span className={cn(
                "font-medium",
                sizeGroups[selectedSize]?.totalStock > 2 ? "text-green-600" : 
                sizeGroups[selectedSize]?.totalStock > 0 ? "text-orange-600" : "text-red-600"
              )}>
                {sizeGroups[selectedSize]?.totalStock > 0 
                  ? `${sizeGroups[selectedSize].totalStock} шт.`
                  : "Нет в наличии"
                }
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}