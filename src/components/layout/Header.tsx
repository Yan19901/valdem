'use client'

import Link from 'next/link'
import { Menu, User } from 'lucide-react'
import { useState } from 'react'
import { CartDrawer } from '@/components/cart/cart-drawer'
import { SearchBar } from '@/components/search/search-bar'

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const navigation = [
    { name: 'Каталог', href: '/catalog' },
    { name: 'Новинки', href: '/new' },
    { name: 'Распродажа', href: '/sale' },
    { name: 'О нас', href: '/about' },
  ]

  return (
    <header className="bg-white shadow-sm border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex-shrink-0">
            <Link href="/" className="text-2xl font-serif font-bold text-primary">
              ValDem
            </Link>
          </div>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex space-x-8">
            {navigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className="text-foreground hover:text-accent transition-colors duration-200 font-medium"
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Search & Actions */}
          <div className="flex items-center space-x-4">
            {/* Search - Desktop */}
            <div className="hidden md:block w-80">
              <SearchBar placeholder="Поиск товаров..." />
            </div>

            {/* User Account */}
            <button className="p-2 text-foreground hover:text-accent transition-colors">
              <User className="h-5 w-5" />
            </button>

            {/* Shopping Cart */}
            <CartDrawer />

            {/* Mobile menu button */}
            <button
              className="md:hidden p-2 text-foreground hover:text-accent transition-colors"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              <Menu className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Mobile Navigation */}
        {isMenuOpen && (
          <div className="md:hidden">
            {/* Mobile Search */}
            <div className="px-4 py-3 border-t border-border">
              <SearchBar placeholder="Поиск товаров..." />
            </div>
            
            <div className="px-2 pt-2 pb-3 space-y-1 border-t border-border">
              {navigation.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="block px-3 py-2 text-foreground hover:text-accent hover:bg-muted transition-colors duration-200"
                  onClick={() => setIsMenuOpen(false)}
                >
                  {item.name}
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </header>
  )
}