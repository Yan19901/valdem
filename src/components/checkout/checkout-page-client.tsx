'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useCartStore } from '@/store/cart'
import { CheckoutForm } from './checkout-form'
import { OrderSummary } from './order-summary'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'

export function CheckoutPageClient() {
  const { items } = useCartStore()
  const router = useRouter()

  useEffect(() => {
    if (items.length === 0) {
      router.push('/cart')
    }
  }, [items, router])

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Корзина пуста</h1>
          <p className="text-muted-foreground mb-6">
            Добавьте товары в корзину для оформления заказа
          </p>
          <Link
            href="/catalog"
            className="inline-flex items-center text-blue-600 hover:text-blue-700"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Перейти к покупкам
          </Link>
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
          <Link href="/cart" className="hover:text-foreground">
            Корзина
          </Link>
          <span>/</span>
          <span className="text-foreground">Оформление заказа</span>
        </nav>
        
        <div className="flex items-center space-x-4">
          <Link
            href="/cart"
            className="inline-flex items-center text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Вернуться в корзину
          </Link>
        </div>
        
        <h1 className="text-2xl font-bold mt-4">Оформление заказа</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2">
          <CheckoutForm />
        </div>
        
        <div className="lg:col-span-1">
          <OrderSummary />
        </div>
      </div>
    </div>
  )
}