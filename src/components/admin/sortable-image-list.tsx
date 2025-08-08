'use client'

import { useState, useRef } from 'react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { X, GripVertical, Star } from 'lucide-react'

interface SortableImage {
  url: string
  id: string
  isPrimary?: boolean
}

interface SortableImageListProps {
  images: string[]
  onImagesChange: (images: string[]) => void
  onRemoveImage: (index: number) => void
  productName?: string
}

export function SortableImageList({ 
  images, 
  onImagesChange, 
  onRemoveImage, 
  productName = 'Товар' 
}: SortableImageListProps) {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null)
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null)

  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index)
    e.dataTransfer.effectAllowed = 'move'
    e.dataTransfer.setData('text/html', e.currentTarget.outerHTML)
  }

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
    
    if (draggedIndex !== null && draggedIndex !== index) {
      setDragOverIndex(index)
    }
  }

  const handleDragLeave = (e: React.DragEvent) => {
    // Проверяем, что мы действительно покинули элемент
    const rect = (e.currentTarget as HTMLElement).getBoundingClientRect()
    const x = e.clientX
    const y = e.clientY
    
    if (x < rect.left || x > rect.right || y < rect.top || y > rect.bottom) {
      setDragOverIndex(null)
    }
  }

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault()
    
    if (draggedIndex === null || draggedIndex === dropIndex) {
      setDraggedIndex(null)
      setDragOverIndex(null)
      return
    }

    const newImages = [...images]
    const draggedImage = newImages[draggedIndex]
    
    // Удаляем элемент из старой позиции
    newImages.splice(draggedIndex, 1)
    
    // Вставляем в новую позицию
    newImages.splice(dropIndex, 0, draggedImage)
    
    onImagesChange(newImages)
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const handleDragEnd = () => {
    setDraggedIndex(null)
    setDragOverIndex(null)
  }

  const setPrimaryImage = (index: number) => {
    if (index === 0) return // Уже основное
    
    const newImages = [...images]
    const primaryImage = newImages[index]
    
    // Перемещаем выбранное изображение на первое место
    newImages.splice(index, 1)
    newImages.unshift(primaryImage)
    
    onImagesChange(newImages)
  }

  if (images.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <p>Изображения не добавлены</p>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-sm text-gray-600">
          Перетащите изображения для изменения порядка. Первое изображение — основное.
        </p>
        <Badge variant="outline" className="text-xs">
          {images.length} {images.length === 1 ? 'изображение' : 'изображений'}
        </Badge>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {images.map((url, index) => (
          <div
            key={`${url}-${index}`}
            draggable
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={(e) => handleDragOver(e, index)}
            onDragLeave={handleDragLeave}
            onDrop={(e) => handleDrop(e, index)}
            onDragEnd={handleDragEnd}
            className={`
              relative group border-2 rounded-lg transition-all duration-200 cursor-move
              ${draggedIndex === index ? 'opacity-50 scale-95' : ''}
              ${dragOverIndex === index ? 'border-blue-400 bg-blue-50' : 'border-gray-200'}
              ${index === 0 ? 'border-green-400 bg-green-50' : ''}
              hover:border-gray-300 hover:shadow-md
            `}
          >
            {/* Drag Handle */}
            <div className="absolute top-2 left-2 z-10 p-1 bg-white rounded shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
              <GripVertical className="w-4 h-4 text-gray-500" />
            </div>

            {/* Primary Badge */}
            {index === 0 && (
              <div className="absolute top-2 right-2 z-10">
                <Badge className="bg-green-600 hover:bg-green-600 text-xs">
                  <Star className="w-3 h-3 mr-1" />
                  Основное
                </Badge>
              </div>
            )}

            {/* Remove Button */}
            <Button
              type="button"
              variant="destructive"
              size="sm"
              className="absolute top-2 right-2 h-6 w-6 rounded-full p-0 opacity-0 group-hover:opacity-100 transition-opacity z-10"
              onClick={() => onRemoveImage(index)}
              style={index === 0 ? { right: '70px' } : {}}
            >
              <X className="w-3 h-3" />
            </Button>

            {/* Image */}
            <div className="aspect-square overflow-hidden rounded-lg">
              <img
                src={url}
                alt={`${productName} - изображение ${index + 1}`}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>

            {/* Image Info */}
            <div className="p-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-gray-600">
                  Позиция {index + 1}
                </span>
                {index !== 0 && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => setPrimaryImage(index)}
                    className="text-xs h-6"
                  >
                    Сделать основным
                  </Button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="text-xs text-gray-500 p-3 bg-gray-50 rounded-lg">
        <p><strong>Подсказки:</strong></p>
        <ul className="mt-1 space-y-1">
          <li>• Перетаскивайте изображения для изменения порядка</li>
          <li>• Первое изображение автоматически становится основным</li>
          <li>• Используйте кнопку "Сделать основным" для быстрого перемещения</li>
        </ul>
      </div>
    </div>
  )
}