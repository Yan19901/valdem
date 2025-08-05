"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface ColorVariant {
  color: string
  stock: number
  id: string
}

interface ColorPickerProps {
  variants: ColorVariant[]
  selectedColor?: string
  onColorChange: (color: string, variantId: string) => void
  className?: string
}

// Мапа цветов для отображения
const COLOR_MAP: Record<string, { hex: string; textColor: string }> = {
  'Черный': { hex: '#000000', textColor: 'text-white' },
  'Белый': { hex: '#FFFFFF', textColor: 'text-black' },
  'Серый': { hex: '#808080', textColor: 'text-white' },
  'Бежевый': { hex: '#F5F5DC', textColor: 'text-black' },
  'Темно-синий': { hex: '#191970', textColor: 'text-white' },
  'Коричневый': { hex: '#8B4513', textColor: 'text-white' },
  'Розовый': { hex: '#FFC0CB', textColor: 'text-black' },
  'Красный': { hex: '#DC143C', textColor: 'text-white' },
  'Зеленый': { hex: '#228B22', textColor: 'text-white' },
  'Синий': { hex: '#4169E1', textColor: 'text-white' },
  'Желтый': { hex: '#FFD700', textColor: 'text-black' },
  'Фиолетовый': { hex: '#8A2BE2', textColor: 'text-white' },
  'Оранжевый': { hex: '#FF8C00', textColor: 'text-black' },
}

export function ColorPicker({ variants, selectedColor, onColorChange, className }: ColorPickerProps) {
  // Группируем варианты по цветам и суммируем наличие
  const colorGroups = variants.reduce((acc, variant) => {
    if (!acc[variant.color]) {
      acc[variant.color] = {
        color: variant.color,
        totalStock: 0,
        variants: []
      }
    }
    acc[variant.color].totalStock += variant.stock
    acc[variant.color].variants.push(variant)
    return acc
  }, {} as Record<string, { color: string; totalStock: number; variants: ColorVariant[] }>)

  const colors = Object.values(colorGroups).sort((a, b) => a.color.localeCompare(b.color))

  const handleColorSelect = (color: string) => {
    const colorGroup = colorGroups[color]
    if (colorGroup && colorGroup.totalStock > 0) {
      // Выбираем первый доступный вариант этого цвета
      const availableVariant = colorGroup.variants.find(v => v.stock > 0)
      if (availableVariant) {
        onColorChange(color, availableVariant.id)
      }
    }
  }

  if (colors.length === 0) {
    return (
      <div className={cn("space-y-3", className)}>
        <h3 className="text-sm font-medium text-gray-900">Цвет</h3>
        <p className="text-sm text-gray-500">Цвета не доступны</p>
      </div>
    )
  }

  return (
    <div className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-gray-900">Цвет</h3>
        {selectedColor && (
          <Badge variant="outline" className="text-xs">
            {selectedColor}
          </Badge>
        )}
      </div>

      <div className="space-y-3">
        {/* Color swatches */}
        <div className="flex flex-wrap gap-2">
          {colors.map(({ color, totalStock }) => {
            const isSelected = selectedColor === color
            const isAvailable = totalStock > 0
            const colorInfo = COLOR_MAP[color]

            return (
              <Button
                key={color}
                variant="outline"
                size="sm"
                disabled={!isAvailable}
                onClick={() => handleColorSelect(color)}
                className={cn(
                  "h-12 px-3 relative transition-all",
                  isSelected && "ring-2 ring-black ring-offset-2",
                  !isAvailable && "opacity-50 cursor-not-allowed"
                )}
              >
                <div className="flex items-center space-x-2">
                  {/* Color swatch */}
                  <div
                    className={cn(
                      "w-6 h-6 rounded-full border-2",
                      isAvailable ? "border-gray-300" : "border-gray-200"
                    )}
                    style={{
                      backgroundColor: colorInfo?.hex || '#CCCCCC'
                    }}
                  />
                  
                  {/* Color name */}
                  <div className="text-left">
                    <div className="text-xs font-medium">{color}</div>
                    {!isAvailable && (
                      <div className="text-xs text-gray-400">Нет в наличии</div>
                    )}
                    {isAvailable && totalStock <= 2 && (
                      <div className="text-xs text-orange-600">
                        Осталось {totalStock}
                      </div>
                    )}
                  </div>
                </div>
              </Button>
            )
          })}
        </div>

        {/* Alternative: List view for many colors */}
        {colors.length > 6 && (
          <div className="space-y-2">
            <h4 className="text-xs font-medium text-gray-700">Все доступные цвета:</h4>
            <div className="grid grid-cols-2 gap-2">
              {colors.map(({ color, totalStock }) => {
                const isSelected = selectedColor === color
                const isAvailable = totalStock > 0
                const colorInfo = COLOR_MAP[color]

                return (
                  <button
                    key={color}
                    disabled={!isAvailable}
                    onClick={() => handleColorSelect(color)}
                    className={cn(
                      "flex items-center space-x-2 p-2 rounded-md border text-left transition-all",
                      isSelected ? "border-black bg-gray-50" : "border-gray-200 hover:border-gray-300",
                      !isAvailable && "opacity-50 cursor-not-allowed"
                    )}
                  >
                    <div
                      className="w-4 h-4 rounded-full border border-gray-300"
                      style={{ backgroundColor: colorInfo?.hex || '#CCCCCC' }}
                    />
                    <div className="flex-1 min-w-0">
                      <div className="text-sm font-medium truncate">{color}</div>
                      <div className="text-xs text-gray-500">
                        {isAvailable ? `${totalStock} шт.` : 'Нет в наличии'}
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Color availability summary */}
      <div className="text-xs text-gray-500 space-y-1">
        <div className="flex items-center justify-between">
          <span>Всего цветов:</span>
          <span>{colors.length}</span>
        </div>
        <div className="flex items-center justify-between">
          <span>В наличии:</span>
          <span>{colors.filter(c => c.totalStock > 0).length}</span>
        </div>
        {selectedColor && (
          <div className="pt-1 border-t">
            <div className="flex items-center justify-between">
              <span>Цвет "{selectedColor}":</span>
              <span className={cn(
                "font-medium",
                colorGroups[selectedColor]?.totalStock > 2 ? "text-green-600" : 
                colorGroups[selectedColor]?.totalStock > 0 ? "text-orange-600" : "text-red-600"
              )}>
                {colorGroups[selectedColor]?.totalStock > 0 
                  ? `${colorGroups[selectedColor].totalStock} шт.`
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