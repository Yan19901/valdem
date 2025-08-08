'use client'

import { Button } from '@/components/ui/button'
import { LazyImage } from '@/components/ui/lazy-image'
import { ArrowRight, Award, Heart, Sparkles, Users } from 'lucide-react'
import Link from 'next/link'
import { memo, useEffect, useRef, useState } from 'react'

const brandFeatures = [
  {
    icon: Award,
    title: 'Премиальное качество',
    description:
      'Используем только лучшие ткани и материалы от проверенных поставщиков',
  },
  {
    icon: Heart,
    title: 'Создано с любовью',
    description:
      'Каждая модель разрабатывается с вниманием к деталям и комфорту',
  },
  {
    icon: Sparkles,
    title: 'Уникальный дизайн',
    description: 'Собственная дизайн-студия создает эксклюзивные модели',
  },
  {
    icon: Users,
    title: 'Для каждой женщины',
    description: 'Широкий размерный ряд и разнообразие стилей',
  },
]

const stats = [
  { value: '5+', label: 'Лет на рынке', target: 5 },
  { value: '1000+', label: 'Довольных клиенток', target: 1000 },
  { value: '50+', label: 'Уникальных моделей', target: 50 },
]

function AnimatedCounter({
  target,
  suffix = '',
}: {
  target: number
  suffix?: string
}) {
  const [count, setCount] = useState(0)
  const [isVisible, setIsVisible] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !isVisible) {
          setIsVisible(true)
        }
      },
      { threshold: 0.5 }
    )

    if (ref.current) {
      observer.observe(ref.current)
    }

    return () => observer.disconnect()
  }, [isVisible])

  useEffect(() => {
    if (!isVisible) return

    const duration = 2000
    const steps = 50
    const stepValue = target / steps
    const stepDuration = duration / steps

    let currentStep = 0
    const timer = setInterval(() => {
      currentStep++
      const value = Math.min(Math.floor(stepValue * currentStep), target)
      setCount(value)

      if (currentStep >= steps) {
        clearInterval(timer)
      }
    }, stepDuration)

    return () => clearInterval(timer)
  }, [isVisible, target])

  return (
    <div ref={ref} className="text-2xl font-bold text-gray-900 dark:text-white">
      {count}
      {suffix}
    </div>
  )
}

export const AboutBrand = memo(function AboutBrand() {
  return (
    <section className="py-16 lg:py-24 bg-white dark:bg-gray-950">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          {/* Content */}
          <div>
            <div className="mb-8">
              <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-6">
                Элегантность, воплощенная
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-500 to-purple-600">
                  {' '}
                  в каждой детали
                </span>
              </h2>

              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed mb-6">
                ValDem — это больше чем просто одежда. Это философия стиля, где
                каждая модель создается с мыслью о современной женщине, которая
                ценит качество, комфорт и изысканность.
              </p>

              <p className="text-lg text-gray-600 dark:text-gray-400 leading-relaxed">
                Наша миссия — помочь каждой женщине почувствовать себя уверенно
                и красиво, предлагая одежду, которая подчеркивает
                индивидуальность и отражает внутреннюю красоту.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 mb-8">
              {brandFeatures.map((feature, index) => {
                const Icon = feature.icon
                return (
                  <div
                    key={index}
                    className="flex items-center gap-3 p-4 rounded-lg bg-gray-50 dark:bg-gray-900/50 hover:bg-gray-100 dark:hover:bg-gray-900 transition-colors duration-200"
                  >
                    <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {feature.description}
                      </p>
                    </div>
                  </div>
                )
              })}
            </div>

            {/* CTA */}
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/about">
                <Button size="lg" className="w-full sm:w-auto group">
                  Узнать больше
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              <Link href="/catalog">
                <Button
                  size="lg"
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  Посмотреть коллекцию
                </Button>
              </Link>
            </div>
          </div>

          {/* Image & Stats */}
          <div className="relative">
            {/* Main Image */}
            <div className="relative aspect-[4/5] rounded-2xl overflow-hidden bg-gray-100 dark:bg-gray-800">
              <LazyImage
                src="/images/home-about.jpg"
                alt="О бренде ValDem"
                className="w-full h-full object-cover"
              />

              {/* Overlay gradient */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
            </div>

            {/* Stats Card */}
            <div className="absolute -bottom-6 -left-6 bg-white dark:bg-gray-800 rounded-xl shadow-xl p-6 border border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-3 gap-4">
                {stats.map((stat, index) => (
                  <div key={index} className="text-center">
                    <AnimatedCounter
                      target={stat.target}
                      suffix={
                        stat.target === 1000
                          ? '+'
                          : stat.target === 50
                            ? '+'
                            : '+'
                      }
                    />
                    <div className="text-xs text-gray-600 dark:text-gray-400">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Decorative Elements */}
            <div className="absolute -top-4 -right-4 w-16 h-16 bg-pink-100 dark:bg-pink-900/20 rounded-full flex items-center justify-center"></div>

            <div className="absolute top-1/3 -left-3 w-6 h-6 bg-purple-200 dark:bg-purple-800/40 rounded-full" />
            <div className="absolute bottom-1/3 -right-2 w-4 h-4 bg-yellow-200 dark:bg-yellow-800/40 rounded-full" />
          </div>
        </div>
      </div>
    </section>
  )
})
