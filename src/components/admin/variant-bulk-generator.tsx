'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { 
  Wand2, 
  Plus, 
  X, 
  Copy,
  Trash2
} from 'lucide-react'
import { toast } from 'sonner'

interface VariantBulkGeneratorProps {
  onGenerate: (variants: Array<{
    size: string
    color: string
    price: number
    stock: number
    sku: string
  }>) => void
  productName: string
}

export function VariantBulkGenerator({ onGenerate, productName }: VariantBulkGeneratorProps) {
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL'])
  const [colors, setColors] = useState<string[]>(['Черный', 'Белый', 'Серый'])
  const [basePrice, setBasePrice] = useState<number>(1000)
  const [baseStock, setBaseStock] = useState<number>(10)
  const [newSize, setNewSize] = useState('')
  const [newColor, setNewColor] = useState('')

  const predefinedSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '38', '40', '42', '44', '46', '48', '50']
  const predefinedColors = [
    'Черный', 'Белый', 'Серый', 'Красный', 'Синий', 'Зеленый', 
    'Желтый', 'Розовый', 'Коричневый', 'Бежевый', 'Оранжевый', 'Фиолетовый'
  ]

  const addSize = (size: string) => {
    if (size && !sizes.includes(size)) {
      setSizes([...sizes, size])
      setNewSize('')
    }
  }

  const removeSize = (size: string) => {
    setSizes(sizes.filter(s => s !== size))
  }

  const addColor = (color: string) => {
    if (color && !colors.includes(color)) {
      setColors([...colors, color])
      setNewColor('')
    }
  }

  const removeColor = (color: string) => {
    setColors(colors.filter(c => c !== color))
  }

  const generateSKU = (size: string, color: string) => {
    return `${productName}-${size}-${color}`
      .replace(/\s+/g, '-')
      .toLowerCase()
      .replace(/[^a-z0-9-]/g, '')
  }

  const generateVariants = () => {
    if (sizes.length === 0 || colors.length === 0) {
      toast.error('Добавьте хотя бы один размер и один цвет')
      return
    }

    const variants = []
    for (const size of sizes) {
      for (const color of colors) {
        variants.push({
          size,
          color,
          price: basePrice,
          stock: baseStock,
          sku: generateSKU(size, color)
        })
      }
    }

    onGenerate(variants)
    toast.success(`Создано ${variants.length} вариантов товара`)
  }

  const totalVariants = sizes.length * colors.length

  return (
    <Card className="border-dashed border-blue-300 bg-blue-50">
      <CardHeader>
        <CardTitle className="flex items-center text-blue-800">
          <Wand2 className="w-5 h-5 mr-2" />
          Генератор вариантов
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Размеры */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Размеры</Label>
          
          {/* Быстрые кнопки размеров */}
          <div className="flex flex-wrap gap-2">
            {predefinedSizes.map(size => (
              <Button
                key={size}
                variant="outline"
                size="sm"
                onClick={() => addSize(size)}
                disabled={sizes.includes(size)}
                className="h-7 text-xs"
              >
                {size}
              </Button>
            ))}
          </div>

          {/* Кастомный размер */}
          <div className="flex space-x-2">
            <Input
              placeholder="Новый размер"
              value={newSize}
              onChange={(e) => setNewSize(e.target.value)}
              className="flex-1"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addSize(newSize)
                }
              }}
            />
            <Button onClick={() => addSize(newSize)} size="sm">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Выбранные размеры */}
          <div className="flex flex-wrap gap-2">
            {sizes.map(size => (
              <Badge key={size} variant="default" className="cursor-pointer">
                {size}
                <X 
                  className="w-3 h-3 ml-1" 
                  onClick={() => removeSize(size)}
                />
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Цвета */}
        <div className="space-y-3">
          <Label className="text-sm font-medium">Цвета</Label>
          
          {/* Быстрые кнопки цветов */}
          <div className="flex flex-wrap gap-2">
            {predefinedColors.map(color => (
              <Button
                key={color}
                variant="outline"
                size="sm"
                onClick={() => addColor(color)}
                disabled={colors.includes(color)}
                className="h-7 text-xs"
              >
                {color}
              </Button>
            ))}
          </div>

          {/* Кастомный цвет */}
          <div className="flex space-x-2">
            <Input
              placeholder="Новый цвет"
              value={newColor}
              onChange={(e) => setNewColor(e.target.value)}
              className="flex-1"
              onKeyPress={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault()
                  addColor(newColor)
                }
              }}
            />
            <Button onClick={() => addColor(newColor)} size="sm">
              <Plus className="w-4 h-4" />
            </Button>
          </div>

          {/* Выбранные цвета */}
          <div className="flex flex-wrap gap-2">
            {colors.map(color => (
              <Badge key={color} variant="default" className="cursor-pointer">
                {color}
                <X 
                  className="w-3 h-3 ml-1" 
                  onClick={() => removeColor(color)}
                />
              </Badge>
            ))}
          </div>
        </div>

        <Separator />

        {/* Базовые параметры */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label>Базовая цена (₽)</Label>
            <Input
              type="number"
              value={basePrice}
              onChange={(e) => setBasePrice(Number(e.target.value))}
              min="0"
              step="10"
            />
          </div>
          <div className="space-y-2">
            <Label>Базовый остаток</Label>
            <Input
              type="number"
              value={baseStock}
              onChange={(e) => setBaseStock(Number(e.target.value))}
              min="0"
            />
          </div>
        </div>

        {/* Предпросмотр */}
        <div className="p-3 bg-gray-100 rounded-lg">
          <p className="text-sm font-medium text-gray-700">
            Будет создано: <span className="font-bold text-blue-600">{totalVariants}</span> вариантов
          </p>
          <p className="text-xs text-gray-500 mt-1">
            {sizes.length} размеров × {colors.length} цветов = {totalVariants} комбинаций
          </p>
        </div>

        {/* Действия */}
        <div className="flex space-x-2">
          <Button onClick={generateVariants} className="flex-1">
            <Wand2 className="w-4 h-4 mr-2" />
            Сгенерировать варианты
          </Button>
          <Button 
            variant="outline" 
            onClick={() => {
              setSizes([])
              setColors([])
              setBasePrice(1000)
              setBaseStock(10)
            }}
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  )
}