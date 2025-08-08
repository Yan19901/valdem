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
    image: "/images/heroslider/IMG_5926.jpg",
    cta: "Посмотреть коллекцию",
    ctaLink: "/catalog",
    accent: "primary"
  },
  {
    id: 2,
    title: "Элегантность",
    subtitle: "в каждой детали",
    description: "Премиальные ткани и безупречный крой для особых моментов",
    image: "/images/heroslider/IMG_6064.jpg",
    cta: "Платья",
    ctaLink: "/catalog/platya",
    accent: "secondary"
  },
  {
    id: 3,
    title: "Стиль",
    subtitle: "на каждый день",
    description: "Комфортная одежда для активной современной жизни",
    image: "/images/heroslider/IMG_6320.jpg",
    cta: "Повседневная одежда",
    ctaLink: "/catalog/povsednevnaya",
    accent: "tertiary"
  },
  {
    id: 4,
    title: "Исключительность",
    subtitle: "в каждом изделии",
    description: "Авторские модели с уникальными деталями и безупречной посадкой",
    image: "/images/heroslider/IMG_6390.jpg",
    cta: "Эксклюзивная коллекция",
    ctaLink: "/catalog/exclusive",
    accent: "primary"
  },
  {
    id: 5,
    title: "Утонченность",
    subtitle: "для особых случаев",
    description: "Создайте незабываемый образ с нашими вечерними нарядами",
    image: "/images/heroslider/IMG_6438.jpg",
    cta: "Вечерние платья",
    ctaLink: "/catalog/evening",
    accent: "secondary"
  },
  {
    id: 6,
    title: "Совершенство",
    subtitle: "в каждой линии",
    description: "Гармоничное сочетание классики и современных тенденций",
    image: "/images/heroslider/IMG_6493.jpg",
    cta: "Классическая коллекция",
    ctaLink: "/catalog/classic",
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
    }, 15000)

    return () => clearInterval(interval)
  }, [isAutoplay])

  const goToSlide = (index: number) => {
    setCurrentSlide(index)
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
              width={1920}
              height={1080}
              sizes="100vw"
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
            <div className="transition-all duration-700 transform translate-y-0 opacity-100">
              {/* Badge */}
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full px-4 py-2 mb-6 animate-fade-in-up [animation-delay:200ms]">
                <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
                <span className="text-white text-sm font-medium">
                  {currentSlideData.subtitle}
                </span>
              </div>

              {/* Title */}
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6 animate-fade-in-up [animation-delay:400ms]">
                <span className="block">{currentSlideData.title}</span>
              </h1>

              {/* Description */}
              <p className="text-xl text-gray-200 mb-8 leading-relaxed animate-fade-in-up [animation-delay:600ms]">
                {currentSlideData.description}
              </p>

              {/* CTA Buttons */}
              <div className="flex flex-col sm:flex-row gap-4 animate-fade-in-up [animation-delay:800ms]">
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
                    className="w-full sm:w-auto border-white/30 text-white hover:bg-white/10 backdrop-blur-sm bg-black/10 hover:bg-black/20 hover:border-white/50 hover:text-gray-100"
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