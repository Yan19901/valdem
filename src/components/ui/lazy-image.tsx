'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { cn } from '@/lib/utils'

interface LazyImageProps {
  src: string
  alt: string
  width?: number
  height?: number
  className?: string
  priority?: boolean
  placeholder?: 'blur' | 'empty'
  blurDataURL?: string
  onLoad?: () => void
  sizes?: string
  optimize?: boolean
  quality?: number
  format?: 'webp' | 'jpeg' | 'png' | 'auto'
}

export function LazyImage({
  src,
  alt,
  width,
  height,
  className,
  priority = false,
  placeholder = 'empty',
  blurDataURL,
  onLoad,
  sizes = '(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw',
  optimize = true,
  quality = 85,
  format = 'auto'
}: LazyImageProps) {
  const [isLoaded, setIsLoaded] = useState(false)
  const [isInView, setIsInView] = useState(priority)
  const imgRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (priority) return

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsInView(true)
          observer.disconnect()
        }
      },
      {
        threshold: 0.1,
        rootMargin: '50px'
      }
    )

    if (imgRef.current) {
      observer.observe(imgRef.current)
    }

    return () => observer.disconnect()
  }, [priority])

  const handleLoad = () => {
    setIsLoaded(true)
    onLoad?.()
  }

  // Функция для создания оптимизированного URL
  const getOptimizedSrc = (originalSrc: string) => {
    if (!optimize || originalSrc.startsWith('http') || originalSrc.startsWith('data:')) {
      return originalSrc
    }

    const params = new URLSearchParams()
    params.set('src', originalSrc)
    
    if (width) params.set('w', width.toString())
    if (height) params.set('h', height.toString())
    params.set('q', quality.toString())
    
    if (format !== 'auto') {
      params.set('f', format)
    }

    return `/api/images?${params.toString()}`
  }

  // Если нет src, отображаем плейсхолдер
  if (!src || typeof src !== 'string' || src.trim() === '') {
    return (
      <div
        ref={imgRef}
        className={cn(
          'relative overflow-hidden bg-gray-100 transition-all duration-300 flex items-center justify-center',
          className
        )}
      >
        <div className="text-gray-400">
          <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
          </svg>
        </div>
      </div>
    )
  }

  return (
    <div
      ref={imgRef}
      className={cn(
        'relative overflow-hidden bg-gray-100 transition-all duration-300',
        !isLoaded && 'animate-pulse',
        className
      )}
    >
      {isInView && (
        <Image
          src={getOptimizedSrc(src)}
          alt={alt}
          width={width || 800}
          height={height || 600}
          sizes={sizes}
          priority={priority}
          placeholder={placeholder}
          blurDataURL={blurDataURL}
          onLoad={handleLoad}
          className={cn(
            'w-full h-full object-cover transition-opacity duration-300',
            isLoaded ? 'opacity-100' : 'opacity-0'
          )}
        />
      )}
      
      {!isLoaded && (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-gray-300 border-t-gray-600 rounded-full animate-spin" />
        </div>
      )}
    </div>
  )
}