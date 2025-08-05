"use client"

import { useState, useEffect } from "react"
import { Slider } from "@/components/ui/slider"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface PriceRangeProps {
  min: number
  max: number
  value: [number, number]
  onValueChange: (value: [number, number]) => void
  onValueCommit?: (value: [number, number]) => void
  className?: string
}

export function PriceRange({
  min,
  max,
  value,
  onValueChange,
  onValueCommit,
  className
}: PriceRangeProps) {
  const [localValue, setLocalValue] = useState<[number, number]>(value)

  useEffect(() => {
    setLocalValue(value)
  }, [value])

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  const handleSliderChange = (newValue: number[]) => {
    const range: [number, number] = [newValue[0], newValue[1]]
    setLocalValue(range)
    onValueChange(range)
  }

  const handleSliderCommit = (newValue: number[]) => {
    const range: [number, number] = [newValue[0], newValue[1]]
    onValueCommit?.(range)
  }

  const handleReset = () => {
    const defaultRange: [number, number] = [min, max]
    setLocalValue(defaultRange)
    onValueChange(defaultRange)
    onValueCommit?.(defaultRange)
  }

  const isDefault = localValue[0] === min && localValue[1] === max

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">Цена</h3>
        {!isDefault && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleReset}
            className="h-auto p-0 text-xs text-gray-500 hover:text-gray-700"
          >
            Сбросить
          </Button>
        )}
      </div>
      
      <div className="space-y-4">
        <Slider
          min={min}
          max={max}
          step={100}
          value={localValue}
          onValueChange={handleSliderChange}
          onValueCommit={handleSliderCommit}
          className="w-full"
        />
        
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center space-x-2">
            <span className="text-gray-500">от</span>
            <span className="font-medium">{formatPrice(localValue[0])}</span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-gray-500">до</span>
            <span className="font-medium">{formatPrice(localValue[1])}</span>
          </div>
        </div>
        
        {/* Price input fields */}
        <div className="grid grid-cols-2 gap-2">
          <div>
            <input
              type="number"
              min={min}
              max={max}
              value={localValue[0]}
              onChange={(e) => {
                const newMin = Math.max(min, Math.min(max, parseInt(e.target.value) || min))
                const newValue: [number, number] = [newMin, Math.max(newMin, localValue[1])]
                setLocalValue(newValue)
                onValueChange(newValue)
              }}
              onBlur={() => onValueCommit?.(localValue)}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
              placeholder={`от ${min}`}
            />
          </div>
          <div>
            <input
              type="number"
              min={min}
              max={max}
              value={localValue[1]}
              onChange={(e) => {
                const newMax = Math.max(min, Math.min(max, parseInt(e.target.value) || max))
                const newValue: [number, number] = [Math.min(localValue[0], newMax), newMax]
                setLocalValue(newValue)
                onValueChange(newValue)
              }}
              onBlur={() => onValueCommit?.(localValue)}
              className="w-full px-2 py-1 text-xs border border-gray-300 rounded focus:outline-none focus:ring-1 focus:ring-black"
              placeholder={`до ${max}`}
            />
          </div>
        </div>
      </div>
    </div>
  )
}