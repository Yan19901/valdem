'use client'

import { memo } from 'react'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { LazyImage } from '@/components/ui/lazy-image'
import { 
  Mail, 
  Phone, 
  MapPin, 
  Gift, 
  Bell, 
  ArrowRight,
  Instagram,
  Facebook,
  MessageCircle
} from 'lucide-react'

const contactInfo = [
  {
    icon: Phone,
    label: 'Телефон',
    value: '+7 (999) 123-45-67',
    href: 'tel:+79991234567'
  },
  {
    icon: Mail,
    label: 'Email',
    value: 'hello@valdem.ru',
    href: 'mailto:hello@valdem.ru'
  },
  {
    icon: MapPin,
    label: 'Адрес',
    value: 'Москва, ул. Тверская, 15',
    href: 'https://maps.google.com'
  }
]

const socialLinks = [
  {
    icon: Instagram,
    label: 'Instagram',
    href: 'https://instagram.com/valdem_official',
    color: 'hover:text-pink-500'
  },
  {
    icon: Facebook,
    label: 'Facebook', 
    href: 'https://facebook.com/valdem',
    color: 'hover:text-blue-500'
  },
  {
    icon: MessageCircle,
    label: 'WhatsApp',
    href: 'https://wa.me/79991234567',
    color: 'hover:text-green-500'
  }
]

export const CTASection = memo(function CTASection() {
  return (
    <section className="py-16 lg:py-24 bg-gradient-to-br from-primary/5 via-purple-50/50 to-pink-50/50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Newsletter CTA */}
          <div className="relative">
            {/* Background Image */}
            <div className="absolute inset-0 rounded-2xl overflow-hidden">
              <LazyImage
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D&auto=format&fit=crop&w=1000&q=80"
                alt="Подписка на новости"
                className="w-full h-full object-cover opacity-20"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-primary/90 to-purple-600/90" />
            </div>

            {/* Content */}
            <div className="relative z-10 p-8 lg:p-12 text-white">
              <div className="flex items-center gap-2 mb-4">
                <div className="p-2 bg-white/20 rounded-lg">
                  <Bell className="w-5 h-5" />
                </div>
                <span className="text-sm font-medium">Эксклюзивные предложения</span>
              </div>

              <h3 className="text-2xl lg:text-3xl font-bold mb-4">
                Будьте в курсе новинок
              </h3>
              
              <p className="text-white/90 mb-6 leading-relaxed">
                Подпишитесь на рассылку и получайте уведомления о новых коллекциях, 
                скидках и эксклюзивных предложениях первыми.
              </p>

              <div className="space-y-4">
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Ваш email"
                    className="bg-white/10 border-white/20 text-white placeholder:text-white/70 focus:bg-white/20"
                  />
                  <Button className="bg-white text-primary hover:bg-white/90 shrink-0">
                    <Mail className="w-4 h-4 mr-2" />
                    Подписаться
                  </Button>
                </div>
                
                <div className="flex items-center gap-2">
                  <Gift className="w-4 h-4 text-yellow-300" />
                  <span className="text-sm text-white/90">
                    Скидка 10% на первый заказ для новых подписчиков
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Contact & Social */}
          <div className="space-y-8">
            {/* Contact CTA */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg border border-gray-200 dark:border-gray-700">
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
                Нужна помощь?
              </h3>
              
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Наши консультанты помогут выбрать идеальный образ и ответят на все вопросы.
              </p>

              <div className="space-y-4 mb-6">
                {contactInfo.map((contact, index) => {
                  const Icon = contact.icon
                  return (
                    <a
                      key={index}
                      href={contact.href}
                      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200 group"
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                        <Icon className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                          {contact.label}
                        </div>
                        <div className="font-medium text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                          {contact.value}
                        </div>
                      </div>
                    </a>
                  )
                })}
              </div>

              <div className="flex gap-4">
                <Link href="/contact" className="flex-1">
                  <Button className="w-full group">
                    Связаться с нами
                    <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </Button>
                </Link>
              </div>
            </div>

            {/* Social Media */}
            <div className="text-center">
              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                Следите за нами
              </h4>
              
              <div className="flex justify-center gap-4">
                {socialLinks.map((social, index) => {
                  const Icon = social.icon
                  return (
                    <a
                      key={index}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`flex items-center justify-center w-12 h-12 bg-white dark:bg-gray-800 rounded-full shadow-md border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-400 ${social.color} transition-all duration-200 hover:scale-110 hover:shadow-lg`}
                      aria-label={social.label}
                    >
                      <Icon className="w-5 h-5" />
                    </a>
                  )
                })}
              </div>
              
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-3">
                @valdem_official
              </p>
            </div>

            {/* Quick Actions */}
            <div className="grid grid-cols-2 gap-4">
              <Link href="/catalog">
                <Button variant="outline" className="w-full group">
                  Каталог
                  <ArrowRight className="ml-2 w-4 h-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </Link>
              
              <Link href="/size-guide">
                <Button variant="outline" className="w-full">
                  Размерная сетка
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
})