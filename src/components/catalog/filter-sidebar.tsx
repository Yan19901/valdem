"use client"

import { useState } from "react"
import { X, SlidersHorizontal } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { PriceRange } from "./price-range"
import { MaterialFilter } from "./material-filter"
import { cn } from "@/lib/utils"

interface FilterSidebarProps {
  filters: {
    priceRange: {
      min: number
      max: number
      current: [number, number]
    }
    sizes: Array<{
      name: string
      count: number
    }>
    colors: Array<{
      name: string
      count: number
      hex?: string
    }>
    materials: Array<{
      name: string
      count: number
    }>
    occasions: Array<{
      name: string
      count: number
    }>
  }
  selectedFilters: {
    priceRange: [number, number]
    sizes: string[]
    colors: string[]
    materials: string[]
    occasions: string[]
  }
  onFiltersChange: (filters: {
    priceRange?: [number, number]
    sizes?: string[]
    colors?: string[]
    materials?: string[]
    occasions?: string[]
  }) => void
  isOpen?: boolean
  onClose?: () => void
  className?: string
}

export function FilterSidebar({
  filters,
  selectedFilters,
  onFiltersChange,
  isOpen = true,
  onClose,
  className
}: FilterSidebarProps) {
  const [localFilters, setLocalFilters] = useState(selectedFilters)

  const handleFilterChange = (type: keyof typeof selectedFilters, value: any) => {
    const newFilters = { ...localFilters, [type]: value }
    setLocalFilters(newFilters)
    onFiltersChange({ [type]: value })
  }

  const toggleArrayFilter = (type: 'sizes' | 'colors' | 'materials' | 'occasions', item: string) => {
    const currentItems = localFilters[type]
    const newItems = currentItems.includes(item)
      ? currentItems.filter(i => i !== item)
      : [...currentItems, item]
    
    handleFilterChange(type, newItems)
  }

  const clearAllFilters = () => {
    const clearedFilters = {
      priceRange: [filters.priceRange.min, filters.priceRange.max] as [number, number],
      sizes: [],
      colors: [],
      materials: [],
      occasions: []
    }
    setLocalFilters(clearedFilters)
    onFiltersChange(clearedFilters)
  }

  const hasActiveFilters = 
    localFilters.priceRange[0] !== filters.priceRange.min ||
    localFilters.priceRange[1] !== filters.priceRange.max ||
    localFilters.sizes.length > 0 ||
    localFilters.colors.length > 0 ||
    localFilters.materials.length > 0 ||
    localFilters.occasions.length > 0

  return (
    <div className={cn(
      "w-full lg:w-80 space-y-6",
      !isOpen && "hidden lg:block",
      className
    )}>
      {/* Mobile header */}
      <div className="flex items-center justify-between lg:hidden">
        <div className="flex items-center space-x-2">
          <SlidersHorizontal className="h-5 w-5 text-gray-700 dark:text-gray-300" />
          <h2 className="font-semibold text-gray-900 dark:text-white">Фильтры</h2>
        </div>
        <Button variant="ghost" size="icon" onClick={onClose} className="hover:bg-gray-100 dark:hover:bg-slate-700">
          <X className="h-4 w-4 text-gray-700 dark:text-gray-300" />
        </Button>
      </div>

      {/* Clear all filters */}
      {hasActiveFilters && (
        <div className="flex justify-between items-center">
          <span className="text-sm text-gray-600 dark:text-gray-400">Активные фильтры</span>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAllFilters}
            className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 dark:hover:bg-slate-700"
          >
            Очистить все
          </Button>
        </div>
      )}

      {/* Price Range */}
      <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
        <CardContent className="p-4">
          <PriceRange
            min={filters.priceRange.min}
            max={filters.priceRange.max}
            value={localFilters.priceRange}
            onValueChange={(value) => handleFilterChange('priceRange', value)}
            onValueCommit={(value) => handleFilterChange('priceRange', value)}
          />
        </CardContent>
      </Card>

      {/* Sizes */}
      {filters.sizes.length > 0 && (
        <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Размер</CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="grid grid-cols-3 gap-2">
              {filters.sizes.map((size) => (
                <Button
                  key={size.name}
                  variant={localFilters.sizes.includes(size.name) ? "default" : "outline"}
                  size="sm"
                  className="h-8 text-xs border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300"
                  onClick={() => toggleArrayFilter('sizes', size.name)}
                >
                  {size.name}
                  {size.count > 0 && (
                    <span className="ml-1 text-xs opacity-70">
                      ({size.count})
                    </span>
                  )}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Colors */}
      {filters.colors.length > 0 && (
        <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Цвет</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {filters.colors.map((color) => (
              <div key={color.name} className="flex items-center space-x-3">
                <Checkbox
                  id={`color-${color.name}`}
                  checked={localFilters.colors.includes(color.name)}
                  onCheckedChange={() => toggleArrayFilter('colors', color.name)}
                />
                <label
                  htmlFor={`color-${color.name}`}
                  className="flex-1 text-sm cursor-pointer flex items-center justify-between text-gray-900 dark:text-white"
                >
                  <div className="flex items-center space-x-2">
                    {color.hex && (
                      <div
                        className="w-4 h-4 rounded-full border border-gray-200 dark:border-gray-600"
                        style={{ backgroundColor: color.hex }}
                      />
                    )}
                    <span>{color.name}</span>
                  </div>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    ({color.count})
                  </span>
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      {/* Materials */}
      {filters.materials.length > 0 && (
        <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
          <CardContent className="p-4">
            <MaterialFilter
              materials={filters.materials}
              selectedMaterials={localFilters.materials}
              onMaterialToggle={(material) => toggleArrayFilter('materials', material)}
              onClearAll={() => handleFilterChange('materials', [])}
            />
          </CardContent>
        </Card>
      )}

      {/* Occasions */}
      {filters.occasions.length > 0 && (
        <Card className="bg-white dark:bg-slate-800 border-gray-200 dark:border-slate-700">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium text-gray-900 dark:text-white">Повод</CardTitle>
          </CardHeader>
          <CardContent className="pt-0 space-y-3">
            {filters.occasions.map((occasion) => (
              <div key={occasion.name} className="flex items-center space-x-3">
                <Checkbox
                  id={`occasion-${occasion.name}`}
                  checked={localFilters.occasions.includes(occasion.name)}
                  onCheckedChange={() => toggleArrayFilter('occasions', occasion.name)}
                />
                <label
                  htmlFor={`occasion-${occasion.name}`}
                  className="flex-1 text-sm cursor-pointer flex items-center justify-between text-gray-900 dark:text-white"
                >
                  <span>{occasion.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">
                    ({occasion.count})
                  </span>
                </label>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  )
}