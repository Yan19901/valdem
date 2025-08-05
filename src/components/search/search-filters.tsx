'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Badge } from '@/components/ui/badge'
import { useSearchStore } from '@/store/search'
import { X, Filter } from 'lucide-react'
import { cn } from '@/lib/utils'

interface SearchFiltersProps {
  className?: string
  onApplyFilters?: () => void
}

const categories = [
  { id: 'platya', name: 'Платья' },
  { id: 'yubki', name: 'Юбки' },
  { id: 'bryuki', name: 'Брюки' },
  { id: 'bluzy', name: 'Блузы' },
  { id: 'zhakety', name: 'Жакеты' },
  { id: 'kostyumy', name: 'Костюмы' },
]

const sizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']

const colors = [
  { id: 'черный', name: 'Черный', hex: '#000000' },
  { id: 'белый', name: 'Белый', hex: '#FFFFFF' },
  { id: 'серый', name: 'Серый', hex: '#808080' },
  { id: 'красный', name: 'Красный', hex: '#DC2626' },
  { id: 'синий', name: 'Синий', hex: '#2563EB' },
  { id: 'зеленый', name: 'Зеленый', hex: '#16A34A' },
  { id: 'розовый', name: 'Розовый', hex: '#EC4899' },
  { id: 'коричневый', name: 'Коричневый', hex: '#A16207' },
]

const materials = [
  'Хлопок',
  'Шелк', 
  'Шерсть',
  'Лен',
  'Кашемир',
  'Вискоза',
  'Полиэстер',
  'Трикотаж',
]

export function SearchFilters({ className, onApplyFilters }: SearchFiltersProps) {
  const { filters, updateFilters, resetFilters } = useSearchStore()
  const [localFilters, setLocalFilters] = useState(filters)

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategories = checked
      ? [...localFilters.categories, categoryId]
      : localFilters.categories.filter(id => id !== categoryId)
    
    setLocalFilters(prev => ({
      ...prev,
      categories: newCategories
    }))
  }

  const handleSizeChange = (size: string, checked: boolean) => {
    const newSizes = checked
      ? [...localFilters.sizes, size]
      : localFilters.sizes.filter(s => s !== size)
    
    setLocalFilters(prev => ({
      ...prev,
      sizes: newSizes
    }))
  }

  const handleColorChange = (color: string, checked: boolean) => {
    const newColors = checked
      ? [...localFilters.colors, color]
      : localFilters.colors.filter(c => c !== color)
    
    setLocalFilters(prev => ({
      ...prev,
      colors: newColors
    }))
  }

  const handleMaterialChange = (material: string, checked: boolean) => {
    const newMaterials = checked
      ? [...localFilters.materials, material]
      : localFilters.materials.filter(m => m !== material)
    
    setLocalFilters(prev => ({
      ...prev,
      materials: newMaterials
    }))
  }

  const handlePriceChange = (value: number[]) => {
    setLocalFilters(prev => ({
      ...prev,
      priceRange: [value[0], value[1]] as [number, number]
    }))
  }

  const applyFilters = () => {
    updateFilters(localFilters)
    onApplyFilters?.()
  }

  const resetAllFilters = () => {
    setLocalFilters({
      categories: [],
      priceRange: [0, 50000],
      sizes: [],
      colors: [],
      materials: [],
    })
    resetFilters()
    onApplyFilters?.()
  }

  const hasActiveFilters = localFilters.categories.length > 0 ||
    localFilters.sizes.length > 0 ||
    localFilters.colors.length > 0 ||
    localFilters.materials.length > 0 ||
    localFilters.priceRange[0] > 0 ||
    localFilters.priceRange[1] < 50000

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Filter className="h-5 w-5" />
          <h2 className="text-lg font-semibold">Фильтры</h2>
        </div>
        {hasActiveFilters && (
          <Button
            variant="ghost"
            size="sm"
            onClick={resetAllFilters}
            className="text-muted-foreground hover:text-foreground"
          >
            Сбросить все
          </Button>
        )}
      </div>

      {/* Active Filters */}
      {hasActiveFilters && (
        <div className="flex flex-wrap gap-2">
          {localFilters.categories.map(categoryId => {
            const category = categories.find(c => c.id === categoryId)
            return (
              <Badge key={categoryId} variant="secondary" className="flex items-center gap-1">
                {category?.name}
                <X 
                  className="h-3 w-3 cursor-pointer" 
                  onClick={() => handleCategoryChange(categoryId, false)}
                />
              </Badge>
            )
          })}
          {localFilters.sizes.map(size => (
            <Badge key={size} variant="secondary" className="flex items-center gap-1">
              {size}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => handleSizeChange(size, false)}
              />
            </Badge>
          ))}
          {localFilters.colors.map(color => (
            <Badge key={color} variant="secondary" className="flex items-center gap-1">
              {color}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => handleColorChange(color, false)}
              />
            </Badge>
          ))}
          {localFilters.materials.map(material => (
            <Badge key={material} variant="secondary" className="flex items-center gap-1">
              {material}
              <X 
                className="h-3 w-3 cursor-pointer" 
                onClick={() => handleMaterialChange(material, false)}
              />
            </Badge>
          ))}
        </div>
      )}

      {/* Price Range */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Цена</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Slider
            value={localFilters.priceRange}
            onValueChange={handlePriceChange}
            max={50000}
            min={0}
            step={500}
            className="w-full"
          />
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>{formatPrice(localFilters.priceRange[0])}</span>
            <span>{formatPrice(localFilters.priceRange[1])}</span>
          </div>
        </CardContent>
      </Card>

      {/* Categories */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Категории</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {categories.map(category => (
            <div key={category.id} className="flex items-center space-x-2">
              <Checkbox
                id={`category-${category.id}`}
                checked={localFilters.categories.includes(category.id)}
                onCheckedChange={(checked) => handleCategoryChange(category.id, checked as boolean)}
              />
              <Label
                htmlFor={`category-${category.id}`}
                className="text-sm font-normal cursor-pointer"
              >
                {category.name}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Sizes */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Размеры</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-2">
            {sizes.map(size => (
              <div key={size} className="flex items-center space-x-2">
                <Checkbox
                  id={`size-${size}`}
                  checked={localFilters.sizes.includes(size)}
                  onCheckedChange={(checked) => handleSizeChange(size, checked as boolean)}
                />
                <Label
                  htmlFor={`size-${size}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {size}
                </Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Colors */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Цвета</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {colors.map(color => (
            <div key={color.id} className="flex items-center space-x-3">
              <Checkbox
                id={`color-${color.id}`}
                checked={localFilters.colors.includes(color.id)}
                onCheckedChange={(checked) => handleColorChange(color.id, checked as boolean)}
              />
              <div className="flex items-center space-x-2">
                <div
                  className="w-4 h-4 rounded-full border border-gray-300"
                  style={{ backgroundColor: color.hex }}
                />
                <Label
                  htmlFor={`color-${color.id}`}
                  className="text-sm font-normal cursor-pointer"
                >
                  {color.name}
                </Label>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Materials */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Материалы</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          {materials.map(material => (
            <div key={material} className="flex items-center space-x-2">
              <Checkbox
                id={`material-${material}`}
                checked={localFilters.materials.includes(material)}
                onCheckedChange={(checked) => handleMaterialChange(material, checked as boolean)}
              />
              <Label
                htmlFor={`material-${material}`}
                className="text-sm font-normal cursor-pointer"
              >
                {material}
              </Label>
            </div>
          ))}
        </CardContent>
      </Card>

      {/* Apply Button */}
      <Button onClick={applyFilters} className="w-full">
        Применить фильтры
      </Button>
    </div>
  )
}