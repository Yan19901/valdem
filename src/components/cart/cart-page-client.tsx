'use client'

import { useCartStore } from '@/store/cart'
import { CartItemComponent } from './cart-item'
import { CartSummary } from './cart-summary'
import { Button } from '@/components/ui/button'
import { ArrowLeft, ShoppingBag } from 'lucide-react'
import Link from 'next/link'

export function CartPageClient() {
  const { items, clearCart } = useCartStore()

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6">
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
            <Link href="/" className="hover:text-foreground">
              Главная
            </Link>
            <span>/</span>
            <span className="text-foreground">Корзина</span>
          </nav>
          <h1 className="text-2xl font-bold">Корзина</h1>
        </div>
        
        <div className="flex flex-col items-center justify-center py-16 text-center">
          <ShoppingBag className="h-16 w-16 text-muted-foreground mb-4" />
          <h2 className="text-xl font-semibold mb-2">Ваша корзина пуста</h2>
          <p className="text-muted-foreground mb-6">
            Добавьте товары в корзину, чтобы продолжить покупки
          </p>
          <Button asChild>
            <Link href="/catalog">
              Перейти к покупкам
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-4">
          <Link href="/" className="hover:text-foreground">
            Главная
          </Link>
          <span>/</span>
          <span className="text-foreground">Корзина</span>
        </nav>
        
        <div className="flex items-center justify-between">
          <h1 className="text-2xl font-bold">
            Корзина ({items.reduce((sum, item) => sum + item.quantity, 0)} товаров)
          </h1>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" onClick={clearCart}>
              Очистить корзину
            </Button>
            <Button variant="outline" asChild>
              <Link href="/catalog">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Продолжить покупки
              </Link>
            </Button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => (
            <div key={`${item.variantId}-${item.size}-${item.color}`} className="border rounded-lg p-4">
              <CartItemComponent item={item} />
            </div>
          ))}
        </div>
        
        <div className="lg:col-span-1">
          <div className="sticky top-4">
            <CartSummary />
          </div>
        </div>
      </div>
    </div>
  )
}