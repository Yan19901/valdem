'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { LazyImage } from '@/components/ui/lazy-image'
import { ChevronRight, Sparkles, ArrowDown } from 'lucide-react'
import { cn } from '@/lib/utils'

const heroSlides = [
  {
    id: 1,
    title: "Новая коллекция",
    subtitle: "Весна-Лето 2024",
    description: "Откройте для себя изысканные модели, созданные для современной женщины",
    image: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
    cta: "Посмотреть коллекцию",
    ctaLink: "/catalog",
    accent: "primary"
  },
  {
    id: 2,
    title: "Элегантность",
    subtitle: "в каждой детали",
    description: "Премиальные ткани и безупречный крой для особых моментов",
    image: "https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1988&q=80",
    cta: "Платья",
    ctaLink: "/catalog/platya",
    accent: "secondary"
  },
  {
    id: 3,
    title: "Стиль",
    subtitle: "на каждый день",
    description: "Комфортная одежда для активной современной жизни",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=2070&q=80",
    cta: "Повседневная одежда",
    ctaLink: "/catalog/povsednevnaya",
    accent: "tertiary"
  }
]

export function HeroSection() {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoplay, setIsAutoplay] = useState(true)
  const [imageLoaded, setImageLoaded] = useState(false)

  useEffect(() => {
    if (!isAutoplay) return

    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % heroSlides.length)
      setImageLoaded(false)
    }, 5000)

    return () => clearInterval(interval)
  }, [isAutoplay])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
    setImageLoaded(false)
    setIsAutoplay(false)
    setTimeout(() => setIsAutoplay(true), 10000) // Resume autoplay after 10s
  }

  const currentSlideData = heroSlides[currentSlide]

  return (
    <section className="relative h-screen min-h-[600px] max-h-[900px] overflow-hidden">
      {/* Background Images */}
      <div className="absolute inset-0">
        {heroSlides.map((slide, index) => (
          <div
            key={slide.id}
            className={cn(
              "absolute inset-0 transition-opacity duration-1000",
              index === currentSlide ? "opacity-100" : "opacity-0"
            )}
          >
            <LazyImage
              src={slide.image}
              alt={slide.title}
              className="w-full h-full object-cover"
              priority={index === 0}
              onLoad={() => setImageLoaded(true)}
            />
            <div className="absolute inset-0 bg-black/30" />
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="relative z-10 h-full flex items-center">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            {/* Animated Content */}
            <div
              className={cn(
                "transition-all duration-700 transform",
                imageLoaded ? "translate-y-0 opacity-100" : "translate-y-8 opacity-0"
              )}
            >
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6">
                <Sparkles className="w-4 h-4 text-yellow-400" />
                <span className="text-white text-sm font-medium">
                  {currentSlideData.subtitle}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
                <span className="block">{currentSlideData.title}</span>
                <span className="block text-transparent bg-clip-text bg-gradient-to-r from-pink-400 to-purple-400">
                  ValDem
                </span>
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-200 mb-8 leading-relaxed">
                {currentSlideData.description}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4">
                <Link href={currentSlideData.ctaLink}>
                  <Button 
                    size="lg" 
                    className="w-full sm:w-auto group bg-white text-gray-900 hover:bg-gray-100"
                  >
                    {currentSlideData.cta}
                    <ChevronRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
                
                <Link href="/about">
                  <Button 
                    variant="outline" 
                    size="lg" 
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10"
                  >
                    О бренде
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Slide Indicators */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 z-20">
        <div className="flex gap-3">
          {heroSlides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={cn(
                "w-3 h-3 rounded-full transition-all duration-300",
                index === currentSlide
                  ? "bg-white scale-110"
                  : "bg-white/50 hover:bg-white/70"
              )}
              aria-label={`Перейти к слайду ${index + 1}`}
            />
          ))}
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-8 right-8 z-20">
        <div className="flex flex-col items-center text-white/70 hover:text-white transition-colors cursor-pointer">
          <span className="text-sm mb-2 writing-mode-vertical">Прокрутить</span>
          <ArrowDown className="w-4 h-4 animate-bounce" />
        </div>
      </div>

      {/* Gradient Overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-black/50 to-transparent z-5" />
    </section>
  )
}