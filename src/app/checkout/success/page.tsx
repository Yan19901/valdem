import { Metadata } from 'next'
import { Suspense } from 'react'
import { CheckoutSuccessClient } from '@/components/checkout/checkout-success-client'

export const metadata: Metadata = {
  title: 'Заказ оформлен | ValDem',
  description: 'Ваш заказ успешно оформлен',
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div>Загрузка...</div>}>
      <CheckoutSuccessClient />
    </Suspense>
  )
}