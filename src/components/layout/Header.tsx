'use client'

import Link from 'next/link'
import { Menu, User, X } from 'lucide-react'
import { useState, useEffect } from 'react'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { SearchBar } from '@/components/search/search-bar'
import { ThemeToggle } from '@/components/theme-toggle'
import { cn } from '@/lib/utils'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  const navigation = [
    { name: 'Каталог', href: '/catalog' },
    { name: 'Новинки', href: '/new' },
    { name: 'Распродажа', href: '/sale' },
    { name: 'О нас', href: '/about' },
  ]

  // Отслеживание скролла для изменения стиля хедера
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Закрытие мобильного меню при клике вне его
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (isMenuOpen) {
        const target = event.target as HTMLElement
        if (!target.closest('header')) {
          setIsMenuOpen(false)
        }
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [isMenuOpen])

  // Блокировка скролла при открытом мобильном меню
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }

    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isMenuOpen])

  return (
    <header 
      className={cn(
        "fixed top-0 left-0 right-0 z-50 transition-all duration-300",
        "bg-background/80 backdrop-blur-md border-b border-border/40",
        isScrolled && "shadow-md bg-background/95"
      )}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-serif font-bold text-black dark:text-white">
              ValDem
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-6">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="relative px-3 py-2 text-gray-700 dark:text-gray-200 hover:text-black dark:hover:text-white transition-all duration-300 font-medium rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 group"
              >
                <span className="relative z-10">{item.name}</span>
                {/* Active/hover indicator */}
                <div className="absolute bottom-0 left-1/2 w-0 h-0.5 bg-accent transition-all duration-300 group-hover:w-6 group-hover:-translate-x-3 rounded-full" />
              </Link>
            ))}
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center space-x-2">
            {/* Search - Desktop */}
            <div className="hidden lg:block w-80">
              <SearchBar placeholder="Поиск товаров..." />
            </div>

            {/* Theme Toggle */}
            <ThemeToggle />

            {/* User Account */}
            <button className="p-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-all duration-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50 hover:scale-105">
              <User className="h-5 w-5" />
            </button>

            {/* Shopping Cart */}
            <CartDrawer />

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-all duration-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Открыть меню"
            >
              {isMenuOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Navigation Overlay */}
        {isMenuOpen && (
          <div className="md:hidden absolute top-full left-0 right-0 bg-background/95 backdrop-blur-md border-b border-border/40 shadow-lg animate-in slide-in-from-top-5 duration-200">
            {/* Mobile Search */}
            <div className="px-4 py-3 border-b border-border/40">
              <SearchBar placeholder="Поиск товаров..." />
            </div>
            
            {/* Mobile Navigation Links */}
            <div className="px-2 py-2 space-y-1">
              {navigation.map((item, index) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block px-4 py-3 text-gray-700 dark:text-gray-200 hover:text-black dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800/50 transition-all duration-300 rounded-lg mx-2 animate-in slide-in-from-left-5 font-medium border-l-2 border-transparent hover:border-accent/60"
                  style={{ animationDelay: `${index * 50}ms` }}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>

            {/* Mobile Actions */}
            <div className="px-4 py-3 border-t border-border/40 flex items-center justify-between bg-muted/30">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Настройки</span>
              <div className="flex items-center space-x-2">
                <ThemeToggle />
                <button className="p-2 text-gray-600 dark:text-gray-300 hover:text-black dark:hover:text-white transition-all duration-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800/50">
                  <User className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </header>
  )
}