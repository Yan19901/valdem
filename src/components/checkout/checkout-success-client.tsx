'use client'

import { useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { useCheckoutStore } from '@/store/checkout'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import Link from 'next/link'
import { CheckCircle, Mail, Phone, ArrowRight } from 'lucide-react'

export function CheckoutSuccessClient() {
  const searchParams = useSearchParams()
  const orderNumber = searchParams.get('order')
  const { clearFormData, formData } = useCheckoutStore()

  useEffect(() => {
    // Очищаем данные формы после успешного заказа
    const timer = setTimeout(() => {
      clearFormData()
    }, 30000) // Очищаем через 30 секунд

    return () => clearTimeout(timer)
  }, [clearFormData])

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-8">
          <div className="flex justify-center mb-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
          </div>
          
          <h1 className="text-3xl font-bold text-green-600 mb-2">
            Заказ успешно оформлен!
          </h1>
          
          <p className="text-muted-foreground text-lg">
            Спасибо за покупку в ValDem
          </p>
        </div>

        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center">
              <span>Детали заказа</span>
              {orderNumber && (
                <span className="ml-auto text-sm font-mono bg-muted px-2 py-1 rounded">
                  #{orderNumber}
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div>
                <h3 className="font-medium mb-2">Контактные данные</h3>
                <div className="space-y-1 text-muted-foreground">
                  <div className="flex items-center">
                    <Mail className="w-4 h-4 mr-2" />
                    {formData.customerEmail}
                  </div>
                  <div className="flex items-center">
                    <Phone className="w-4 h-4 mr-2" />
                    {formData.customerPhone}
                  </div>
                </div>
              </div>

              <div>
                <h3 className="font-medium mb-2">Доставка</h3>
                <div className="text-muted-foreground">
                  {formData.deliveryType === 'courier' ? (
                    <div>
                      <p>Курьерская доставка</p>
                      <p className="text-xs">
                        {formData.shippingCity}, {formData.shippingAddress}
                      </p>
                    </div>
                  ) : (
                    <div>
                      <p>Самовывоз из шоурума</p>
                      <p className="text-xs">
                        {formData.pickupPoint === 'showroom-1' 
                          ? 'Шоурум на Тверской' 
                          : 'Шоурум в ЦДМ'
                        }
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h3 className="font-medium text-blue-900 mb-2">Что дальше?</h3>
          <ul className="space-y-2 text-sm text-blue-800">
            <li className="flex items-start">
              <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
              На указанный email отправлено подтверждение заказа
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
              Мы свяжемся с вами в течение часа для уточнения деталей
            </li>
            <li className="flex items-start">
              <span className="w-2 h-2 bg-blue-400 rounded-full mt-2 mr-3 flex-shrink-0"></span>
              {formData.deliveryType === 'courier' 
                ? 'Доставка будет осуществлена в течение 1-2 рабочих дней'
                : 'Заказ будет готов к самовывозу в течение 2 часов'
              }
            </li>
          </ul>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Button asChild variant="outline" className="w-full">
            <Link href="/catalog">
              Продолжить покупки
            </Link>
          </Button>
          
          <Button asChild className="w-full">
            <Link href="/account/orders">
              Мои заказы
              <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          </Button>
        </div>

        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>
            Есть вопросы? Свяжитесь с нами по телефону{' '}
            <a href="tel:+74951234567" className="font-medium hover:underline">
              +7 (495) 123-45-67
            </a>{' '}
            или email{' '}
            <a href="mailto:support@valdem.ru" className="font-medium hover:underline">
              support@valdem.ru
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}