'use client'

import { useCartStore } from '@/store/cart'
import { useCheckoutStore } from '@/store/checkout'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import Image from 'next/image'

export function OrderSummary() {
  const { items, getTotalPrice, getItemsCount } = useCartStore()
  const { formData } = useCheckoutStore()

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(price)
  }

  const subtotal = getTotalPrice()
  const deliveryPrice = formData.deliveryType === 'pickup' ? 0 : subtotal >= 5000 ? 0 : 500
  const total = subtotal + deliveryPrice

  return (
    <Card className="sticky top-4">
      <CardHeader>
        <CardTitle>Ваш заказ</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Товары в заказе */}
        <div className="space-y-3">
          {items.map((item) => (
            <div key={`${item.variantId}-${item.size}-${item.color}`} className="flex items-center space-x-3">
              <div className="relative w-16 h-16 rounded-md overflow-hidden bg-gray-100">
                {item.image ? (
                  <Image
                    src={item.image}
                    alt={item.name}
                    fill
                    className="object-cover"
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <span className="text-gray-400 text-xs">Нет фото</span>
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h4 className="text-sm font-medium truncate">{item.name}</h4>
                <div className="flex items-center space-x-2 text-sm text-muted-foreground">
                  <span>{item.size}</span>
                  <span>•</span>
                  <span>{item.color}</span>
                  <span>•</span>
                  <span>{item.quantity} шт.</span>
                </div>
              </div>
              
              <div className="text-sm font-medium">
                {formatPrice(item.price * item.quantity)}
              </div>
            </div>
          ))}
        </div>

        <Separator />

        {/* Итоги */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span>Товары ({getItemsCount()} шт.)</span>
            <span>{formatPrice(subtotal)}</span>
          </div>
          
          <div className="flex justify-between text-sm">
            <span>Доставка</span>
            <span>
              {deliveryPrice === 0 ? (
                <span className="text-green-600">Бесплатно</span>
              ) : (
                formatPrice(deliveryPrice)
              )}
            </span>
          </div>

          {formData.deliveryType === 'courier' && subtotal < 5000 && (
            <div className="text-xs text-muted-foreground">
              Бесплатная доставка от {formatPrice(5000)}
            </div>
          )}
        </div>

        <Separator />

        <div className="flex justify-between text-lg font-semibold">
          <span>Итого</span>
          <span>{formatPrice(total)}</span>
        </div>

        {/* Информация о доставке и оплате */}
        {formData.deliveryType && (
          <div className="pt-4 space-y-2 text-sm">
            <h4 className="font-medium">Детали заказа:</h4>
            
            <div className="space-y-1 text-muted-foreground">
              <div>
                <span className="font-medium">Доставка:</span>{' '}
                {formData.deliveryType === 'courier' ? 'Курьером' : 'Самовывоз'}
              </div>
              
              {formData.deliveryType === 'courier' && formData.shippingAddress && (
                <div>
                  <span className="font-medium">Адрес:</span>{' '}
                  {formData.shippingCity}, {formData.shippingAddress}
                </div>
              )}

              {formData.deliveryType === 'pickup' && formData.pickupPoint && (
                <div>
                  <span className="font-medium">Пункт выдачи:</span>{' '}
                  {formData.pickupPoint === 'showroom-1' ? 'Шоурум на Тверской' : 'Шоурум в ЦДМ'}
                </div>
              )}

              {formData.paymentMethod && (
                <div>
                  <span className="font-medium">Оплата:</span>{' '}
                  {formData.paymentMethod === 'card' && 'Банковской картой'}
                  {formData.paymentMethod === 'sbp' && 'Через СБП'}
                  {formData.paymentMethod === 'cash' && 'Наличными при получении'}
                </div>
              )}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}