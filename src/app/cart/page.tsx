import { Metadata } from 'next'
import { CartPageClient } from '@/components/cart/cart-page-client'

export const metadata: Metadata = {
  title: 'Корзина | ValDem',
  description: 'Просмотр и редактирование товаров в корзине',
}

export default function CartPage() {
  return <CartPageClient />
}