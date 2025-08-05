"use client"

import { Truck, Clock, Shield, ArrowRight } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"
import { useCartStore, useFormattedPrice, useDeliveryInfo } from "@/store/cart"
import { cn } from "@/lib/utils"

interface CartSummaryProps {
  showCheckoutButton?: boolean
  isCompact?: boolean
  className?: string
}

export function CartSummary({ 
  showCheckoutButton = true, 
  isCompact = false, 
  className 
}: CartSummaryProps) {
  const { items, getItemCount, getTotalPrice } = useCartStore()
  const deliveryInfo = useDeliveryInfo()
  
  const itemCount = getItemCount()
  const subtotal = getTotalPrice()
  const deliveryCost = deliveryInfo.deliveryCost
  const total = subtotal + deliveryCost
  
  const formattedSubtotal = useFormattedPrice(subtotal)
  const formattedDelivery = useFormattedPrice(deliveryCost)
  const formattedTotal = useFormattedPrice(total)

  if (items.length === 0) {
    return (
      <Card className={className}>
        <CardContent className="p-6 text-center">
          <div className="text-gray-400 mb-4">
            <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Корзина пуста
          </h3>
          <p className="text-gray-500 mb-4">
            Добавьте товары из каталога, чтобы продолжить покупки
          </p>
          <Button asChild>
            <a href="/catalog">
              Перейти в каталог
            </a>
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className={className}>
      <CardHeader className={cn("pb-4", isCompact && "pb-3")}>
        <CardTitle className={cn("text-lg", isCompact && "text-base")}>
          Итого
        </CardTitle>
      </CardHeader>
      
      <CardContent className={cn("space-y-4", isCompact && "space-y-3")}>
        {/* Items Summary */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">
              Товары ({itemCount} шт.)
            </span>
            <span className="font-medium">{formattedSubtotal}</span>
          </div>
          
          {/* Delivery */}
          <div className="flex justify-between text-sm">
            <div className="flex items-center gap-1">
              <Truck className="w-3 h-3 text-gray-500" />
              <span className="text-gray-600">Доставка</span>
            </div>
            <div className="flex items-center gap-1">
              {deliveryInfo.isFreeDelivery ? (
                <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                  Бесплатно
                </Badge>
              ) : (
                <span className="font-medium">{formattedDelivery}</span>
              )}
            </div>
          </div>

          {/* Free delivery progress */}
          {!deliveryInfo.isFreeDelivery && deliveryInfo.remainingForFreeDelivery > 0 && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <div className="text-xs text-blue-800 mb-1">
                Добавьте товаров на {useFormattedPrice(deliveryInfo.remainingForFreeDelivery)} для бесплатной доставки
              </div>
              <div className="w-full bg-blue-200 rounded-full h-1.5">
                <div 
                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                  style={{ 
                    width: `${Math.min(100, (subtotal / 5000) * 100)}%` 
                  }}
                />
              </div>
            </div>
          )}
        </div>

        <Separator />

        {/* Total */}
        <div className="flex justify-between items-center">
          <span className={cn("font-semibold", isCompact ? "text-base" : "text-lg")}>
            К оплате:
          </span>
          <span className={cn("font-bold text-gray-900", isCompact ? "text-lg" : "text-xl")}>
            {formattedTotal}
          </span>
        </div>

        {/* Delivery Info */}
        {!isCompact && (
          <div className="space-y-2 pt-2 border-t border-gray-100">
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Clock className="w-3 h-3" />
              <span>Доставка: {deliveryInfo.estimatedDeliveryDays}</span>
            </div>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Shield className="w-3 h-3" />
              <span>Возврат в течение 14 дней</span>
            </div>
          </div>
        )}

        {/* Checkout Button */}
        {showCheckoutButton && (
          <Button 
            size="lg" 
            className="w-full mt-4"
            asChild
          >
            <a href="/checkout">
              Оформить заказ
              <ArrowRight className="w-4 h-4 ml-2" />
            </a>
          </Button>
        )}

        {/* Continue Shopping */}
        {!isCompact && (
          <Button variant="outline" className="w-full" asChild>
            <a href="/catalog">
              Продолжить покупки
            </a>
          </Button>
        )}

        {/* Trust Indicators */}
        {!isCompact && (
          <div className="pt-4 border-t border-gray-100">
            <div className="grid grid-cols-2 gap-4 text-xs text-gray-600">
              <div className="flex items-center gap-2">
                <Shield className="w-3 h-3 text-green-600" />
                <span>Безопасная оплата</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-3 h-3 text-blue-600" />
                <span>Быстрая доставка</span>
              </div>
            </div>
            
            <div className="mt-3 text-xs text-gray-500 text-center">
              Принимаем к оплате: Visa, MasterCard, МИР, SBP
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}