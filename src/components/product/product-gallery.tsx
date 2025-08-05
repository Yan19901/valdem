"use client"

import { useState } from "react"
import Image from "next/image"
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

interface ProductImage {
  id: string
  url: string
  alt?: string | null
  order: number
}

interface ProductGalleryProps {
  images: ProductImage[]
  productName: string
  className?: string
}

export function ProductGallery({ images, productName, className }: ProductGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [isZoomed, setIsZoomed] = useState(false)

  if (!images || images.length === 0) {
    return (
      <div className={cn("aspect-square bg-gray-100 rounded-lg flex items-center justify-center", className)}>
        <div className="text-gray-400 text-center">
          <div className="w-16 h-16 mx-auto mb-4 bg-gray-200 rounded-lg flex items-center justify-center">
            <Image
              src="/placeholder-product.jpg"
              alt="Изображение отсутствует"
              width={64}
              height={64}
              className="object-cover rounded"
            />
          </div>
          <p className="text-sm">Изображение недоступно</p>
        </div>
      </div>
    )
  }

  const sortedImages = [...images].sort((a, b) => a.order - b.order)
  const currentImage = sortedImages[activeIndex]

  const nextImage = () => {
    setActiveIndex((prev) => (prev + 1) % sortedImages.length)
  }

  const prevImage = () => {
    setActiveIndex((prev) => (prev - 1 + sortedImages.length) % sortedImages.length)
  }

  return (
    <div className={cn("space-y-4", className)}>
      {/* Main Image */}
      <div className="relative aspect-square overflow-hidden rounded-lg bg-gray-100 group">
        <Image
          src={currentImage.url}
          alt={currentImage.alt || productName}
          fill
          className="object-cover transition-transform duration-300 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
          priority
        />
        
        {/* Navigation arrows */}
        {sortedImages.length > 1 && (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={prevImage}
            >
              <ChevronLeft className="h-4 w-4" />
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={nextImage}
            >
              <ChevronRight className="h-4 w-4" />
            </Button>
          </>
        )}

        {/* Zoom trigger */}
        <Dialog open={isZoomed} onOpenChange={setIsZoomed}>
          <DialogTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 bg-white/80 hover:bg-white opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <ZoomIn className="h-4 w-4" />
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl p-0 bg-transparent border-0">
            <div className="relative aspect-square">
              <Image
                src={currentImage.url}
                alt={currentImage.alt || productName}
                fill
                className="object-contain"
                sizes="90vw"
              />
            </div>
          </DialogContent>
        </Dialog>

        {/* Image counter */}
        {sortedImages.length > 1 && (
          <div className="absolute bottom-2 left-1/2 -translate-x-1/2 bg-black/50 text-white px-2 py-1 rounded text-xs">
            {activeIndex + 1} / {sortedImages.length}
          </div>
        )}
      </div>

      {/* Thumbnails */}
      {sortedImages.length > 1 && (
        <div className="flex space-x-2 overflow-x-auto pb-2">
          {sortedImages.map((image, index) => (
            <button
              key={image.id}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "flex-shrink-0 relative aspect-square w-16 h-16 rounded-md overflow-hidden border-2 transition-all",
                index === activeIndex
                  ? "border-black"
                  : "border-gray-200 hover:border-gray-300"
              )}
            >
              <Image
                src={image.url}
                alt={image.alt || `${productName} - изображение ${index + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}

      {/* Mobile dots indicator */}
      {sortedImages.length > 1 && (
        <div className="flex justify-center space-x-1 sm:hidden">
          {sortedImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setActiveIndex(index)}
              className={cn(
                "w-2 h-2 rounded-full transition-all",
                index === activeIndex ? "bg-black" : "bg-gray-300"
              )}
            />
          ))}
        </div>
      )}
    </div>
  )
}