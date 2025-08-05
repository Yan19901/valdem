"use client"

import { Checkbox } from "@/components/ui/checkbox"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface MaterialFilterProps {
  materials: Array<{
    name: string
    count: number
  }>
  selectedMaterials: string[]
  onMaterialToggle: (material: string) => void
  onClearAll: () => void
  className?: string
}

export function MaterialFilter({
  materials,
  selectedMaterials,
  onMaterialToggle,
  onClearAll,
  className
}: MaterialFilterProps) {
  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex items-center justify-between">
        <h3 className="font-medium text-sm">Материал</h3>
        {selectedMaterials.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={onClearAll}
            className="h-auto p-0 text-xs text-gray-500 hover:text-gray-700"
          >
            Очистить
          </Button>
        )}
      </div>

      {selectedMaterials.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {selectedMaterials.map((material) => (
            <Badge
              key={material}
              variant="secondary"
              className="text-xs cursor-pointer hover:bg-gray-200"
              onClick={() => onMaterialToggle(material)}
            >
              {material}
              <span className="ml-1 hover:text-red-500">×</span>
            </Badge>
          ))}
        </div>
      )}

      <div className="space-y-3 max-h-64 overflow-y-auto">
        {materials.map((material) => (
          <div key={material.name} className="flex items-center space-x-3">
            <Checkbox
              id={`material-${material.name}`}
              checked={selectedMaterials.includes(material.name)}
              onCheckedChange={() => onMaterialToggle(material.name)}
              className="data-[state=checked]:bg-black data-[state=checked]:border-black"
            />
            <label
              htmlFor={`material-${material.name}`}
              className="flex-1 text-sm cursor-pointer flex items-center justify-between"
            >
              <span className={cn(
                "transition-colors",
                selectedMaterials.includes(material.name) && "font-medium"
              )}>
                {material.name}
              </span>
              <span className="text-xs text-gray-500">
                ({material.count})
              </span>
            </label>
          </div>
        ))}
      </div>

      {materials.length === 0 && (
        <p className="text-sm text-gray-500">
          Нет доступных материалов для фильтрации
        </p>
      )}
    </div>
  )
}