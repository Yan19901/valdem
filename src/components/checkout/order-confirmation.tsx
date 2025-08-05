'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Checkbox } from '@/components/ui/checkbox'
import { useCartStore } from '@/store/cart'
import { useCheckoutStore } from '@/store/checkout'
import { OrderSummary } from './order-summary'
import { toast } from 'sonner'
import { Loader2 } from 'lucide-react'

export function OrderConfirmation() {
  const [acceptTerms, setAcceptTerms] = useState(false)
  const router = useRouter()
  
  const { items, clearCart } = useCartStore()
  const { 
    formData, 
    goToPreviousStep, 
    setOrderNumber, 
    clearFormData,
    isSubmitting,
    setSubmitting
  } = useCheckoutStore()

  const handleSubmitOrder = async () => {
    if (!acceptTerms) {
      toast.error('Необходимо согласиться с условиями')
      return
    }

    setSubmitting(true)

    try {
      const orderData = {
        ...formData,
        items: items.map(item => ({
          productId: item.id,
          variantId: item.variantId,
          quantity: item.quantity,
          unitPrice: item.price,
        })),
      }

      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      })

      if (!response.ok) {
        throw new Error('Ошибка при создании заказа')
      }

      const result = await response.json()
      
      setOrderNumber(result.orderNumber)
      clearCart()
      
      toast.success('Заказ успешно оформлен!', {
        description: `Номер заказа: ${result.orderNumber}`,
      })

      // Перенаправляем на страницу успеха
      router.push(`/checkout/success?order=${result.orderNumber}`)
      
    } catch (error) {
      console.error('Error submitting order:', error)
      toast.error('Ошибка при оформлении заказа', {
        description: 'Попробуйте еще раз или обратитесь в поддержку',
      })
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Подтверждение заказа</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Информация о покупателе */}
          <div>
            <h3 className="font-medium mb-3">Контактные данные</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Имя:</span>
                <span>{formData.customerName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Email:</span>
                <span>{formData.customerEmail}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Телефон:</span>
                <span>{formData.customerPhone}</span>
              </div>
            </div>
          </div>

          {/* Информация о доставке */}
          <div>
            <h3 className="font-medium mb-3">Доставка</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Способ:</span>
                <span>
                  {formData.deliveryType === 'courier' ? 'Курьерская доставка' : 'Самовывоз'}
                </span>
              </div>
              
              {formData.deliveryType === 'courier' && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Адрес:</span>
                  <span className="text-right">
                    {formData.shippingCity}, {formData.shippingZip}<br />
                    {formData.shippingAddress}
                  </span>
                </div>
              )}

              {formData.deliveryType === 'pickup' && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Пункт выдачи:</span>
                  <span>
                    {formData.pickupPoint === 'showroom-1' ? 'Шоурум на Тверской' : 'Шоурум в ЦДМ'}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Информация об оплате */}
          <div>
            <h3 className="font-medium mb-3">Оплата</h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Способ:</span>
                <span>
                  {formData.paymentMethod === 'card' && 'Банковская карта'}
                  {formData.paymentMethod === 'sbp' && 'Система быстрых платежей'}
                  {formData.paymentMethod === 'cash' && 'Наличные при получении'}
                </span>
              </div>

              {formData.paymentMethod === 'card' && formData.cardNumber && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Карта:</span>
                  <span>**** **** **** {formData.cardNumber.slice(-4)}</span>
                </div>
              )}
            </div>
          </div>

          {/* Соглашение */}
          <div className="flex items-start space-x-3 p-4 border rounded-lg">
            <Checkbox
              id="accept-terms"
              checked={acceptTerms}
              onCheckedChange={(checked) => setAcceptTerms(checked as boolean)}
            />
            <div className="space-y-1 leading-none">
              <label
                htmlFor="accept-terms"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer"
              >
                Согласие на обработку персональных данных
              </label>
              <p className="text-xs text-muted-foreground">
                Я согласен с{' '}
                <a href="/privacy" className="underline hover:no-underline">
                  политикой конфиденциальности
                </a>{' '}
                и{' '}
                <a href="/terms" className="underline hover:no-underline">
                  условиями использования
                </a>
              </p>
            </div>
          </div>

          {/* Кнопки */}
          <div className="flex space-x-4 pt-4">
            <Button 
              type="button"
              variant="outline"
              onClick={goToPreviousStep}
              className="flex-1"
              disabled={isSubmitting}
            >
              Назад
            </Button>
            <Button 
              onClick={handleSubmitOrder}
              className="flex-1"
              disabled={!acceptTerms || isSubmitting}
            >
              {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              {isSubmitting ? 'Оформляем заказ...' : 'Оформить заказ'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}