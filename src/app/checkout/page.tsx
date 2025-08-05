import { Metadata } from 'next'
import { CheckoutPageClient } from '@/components/checkout/checkout-page-client'

export const metadata: Metadata = {
  title: 'Оформление заказа | ValDem',
  description: 'Оформите ваш заказ в интернет-магазине ValDem',
}

export default function CheckoutPage() {
  return <CheckoutPageClient />
}