"use client"

import { ShoppingBag, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet"
import { CartItemComponent } from "./cart-item"
import { CartSummary } from "./cart-summary"
import { useCartStore } from "@/store/cart"
import { cn } from "@/lib/utils"

interface CartDrawerProps {
  children?: React.ReactNode
  className?: string
}

export function CartDrawer({ children, className }: CartDrawerProps) {
  const { items, isOpen, setIsOpen, getItemCount } = useCartStore()
  const itemCount = getItemCount()

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        {children || (
          <Button
            variant="outline"
            size="sm"
            className={cn("relative", className)}
          >
            <ShoppingBag className="h-4 w-4" />
            {itemCount > 0 && (
              <Badge 
                variant="destructive" 
                className="absolute -top-2 -right-2 h-5 w-5 p-0 flex items-center justify-center text-xs"
              >
                {itemCount > 99 ? '99+' : itemCount}
              </Badge>
            )}
            <span className="sr-only">
              Корзина ({itemCount} товаров)
            </span>
          </Button>
        )}
      </SheetTrigger>

      <SheetContent className="w-full sm:max-w-lg p-0 flex flex-col">
        <SheetHeader className="px-6 py-4 border-b">
          <div className="flex items-center justify-between">
            <SheetTitle className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Корзина
              {itemCount > 0 && (
                <Badge variant="secondary" className="ml-2">
                  {itemCount}
                </Badge>
              )}
            </SheetTitle>
          </div>
        </SheetHeader>

        {items.length === 0 ? (
          <div className="flex-1 flex items-center justify-center p-6">
            <div className="text-center space-y-4">
              <div className="w-16 h-16 mx-auto bg-gray-100 rounded-full flex items-center justify-center">
                <ShoppingBag className="w-8 h-8 text-gray-400" />
              </div>
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  Корзина пуста
                </h3>
                <p className="text-gray-500 text-sm">
                  Добавьте товары из каталога
                </p>
              </div>
              <Button 
                onClick={() => setIsOpen(false)}
                asChild
              >
                <a href="/catalog">
                  Перейти в каталог
                </a>
              </Button>
            </div>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <ScrollArea className="flex-1 px-6">
              <div className="space-y-4 py-4">
                {items.map((item) => (
                  <CartItemComponent
                    key={item.variantId}
                    item={item}
                    isCompact={true}
                    className="shadow-none border-gray-100"
                  />
                ))}
              </div>
            </ScrollArea>

            {/* Summary */}
            <div className="border-t bg-gray-50 p-6">
              <CartSummary 
                isCompact={true}
                className="bg-transparent border-0 shadow-none"
                showCheckoutButton={true}
              />

              {/* Quick Actions */}
              <div className="flex gap-2 mt-4">
                <Button 
                  variant="outline" 
                  className="flex-1"
                  onClick={() => setIsOpen(false)}
                  asChild
                >
                  <a href="/cart">
                    Перейти в корзину
                  </a>
                </Button>
                
                <Button 
                  variant="outline" 
                  onClick={() => setIsOpen(false)}
                  asChild
                >
                  <a href="/catalog">
                    Продолжить покупки
                  </a>
                </Button>
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  )
}

// Компонент кнопки корзины для хедера
export function CartButton({ className }: { className?: string }) {
  const { setIsOpen, getItemCount } = useCartStore()
  const itemCount = getItemCount()

  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={() => setIsOpen(true)}
      className={cn("relative p-2", className)}
    >
      <ShoppingBag className="h-5 w-5" />
      {itemCount > 0 && (
        <Badge 
          variant="destructive" 
          className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs font-medium"
        >
          {itemCount > 9 ? '9+' : itemCount}
        </Badge>
      )}
      <span className="sr-only">
        Открыть корзину ({itemCount} товаров)
      </span>
    </Button>
  )
}

// Индикатор корзины для мобильного меню
export function CartIndicator({ showLabel = false, className }: { 
  showLabel?: boolean 
  className?: string 
}) {
  const { setIsOpen, getItemCount, getTotalPrice } = useCartStore()
  const itemCount = getItemCount()
  const totalPrice = getTotalPrice()

  const formattedPrice = new Intl.NumberFormat('ru-RU', {
    style: 'currency',
    currency: 'RUB',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(totalPrice)

  if (itemCount === 0) return null

  return (
    <div 
      className={cn(
        "flex items-center gap-3 p-3 bg-white border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors",
        className
      )}
      onClick={() => setIsOpen(true)}
    >
      <div className="relative">
        <ShoppingBag className="h-5 w-5 text-gray-700" />
        <Badge 
          variant="destructive" 
          className="absolute -top-1 -right-1 h-4 w-4 p-0 flex items-center justify-center text-xs"
        >
          {itemCount > 9 ? '9+' : itemCount}
        </Badge>
      </div>
      
      {showLabel && (
        <div className="flex-1 min-w-0">
          <div className="text-sm font-medium text-gray-900">
            {itemCount} товар{itemCount !== 1 ? (itemCount < 5 ? 'а' : 'ов') : ''}
          </div>
          <div className="text-xs text-gray-500">
            {formattedPrice}
          </div>
        </div>
      )}
    </div>
  )
}