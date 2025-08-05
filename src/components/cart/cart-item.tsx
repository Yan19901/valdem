"use client"

import Image from "next/image"
import Link from "next/link"
import { Minus, Plus, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { useCartStore, useFormattedPrice, type CartItem } from "@/store/cart"
import { cn } from "@/lib/utils"

interface CartItemProps {
  item: CartItem
  isCompact?: boolean
  showRemove?: boolean
  className?: string
}

export function CartItemComponent({ 
  item, 
  isCompact = false, 
  showRemove = true, 
  className 
}: CartItemProps) {
  const { updateQuantity, removeItem } = useCartStore()
  const formattedPrice = useFormattedPrice(item.price)
  const formattedTotal = useFormattedPrice(item.price * item.quantity)

  const handleQuantityChange = (newQuantity: number) => {
    if (newQuantity <= 0) {
      removeItem(item.variantId)
    } else {
      updateQuantity(item.variantId, newQuantity)
    }
  }

  const isMaxQuantity = item.quantity >= item.maxStock
  const isLowStock = item.maxStock <= 3

  return (
    <div className={cn(
      "flex gap-4 p-4 bg-white rounded-lg border border-gray-200",
      isCompact ? "p-3" : "p-4",
      className
    )}>
      {/* Product Image */}
      <div className={cn(
        "flex-shrink-0 relative overflow-hidden rounded-md",
        isCompact ? "w-16 h-20" : "w-20 h-24"
      )}>
        <Link href={`/catalog/${item.category.slug}/${item.slug}`}>
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover transition-transform hover:scale-105"
            sizes={isCompact ? "64px" : "80px"}
          />
        </Link>
      </div>

      {/* Product Info */}
      <div className="flex-1 min-w-0">
        <div className="space-y-1">
          {/* Category and Stock Status */}
          <div className="flex items-center gap-2 flex-wrap">
            <Badge variant="outline" className="text-xs">
              {item.category.name}
            </Badge>
            {isLowStock && (
              <Badge variant="destructive" className="text-xs">
                Осталось {item.maxStock} шт.
              </Badge>
            )}
          </div>

          {/* Product Name */}
          <Link 
            href={`/catalog/${item.category.slug}/${item.slug}`}
            className="block"
          >
            <h3 className={cn(
              "font-medium text-gray-900 hover:text-gray-700 transition-colors line-clamp-2",
              isCompact ? "text-sm" : "text-base"
            )}>
              {item.name}
            </h3>
          </Link>

          {/* Size and Color */}
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <div className="flex items-center gap-1">
              <span>Размер:</span>
              <Badge variant="secondary" className="text-xs px-1.5 py-0.5">
                {item.size}
              </Badge>
            </div>
            <div className="flex items-center gap-1">
              <span>Цвет:</span>
              <span className="font-medium">{item.color}</span>
            </div>
          </div>

          {/* SKU */}
          {!isCompact && (
            <div className="text-xs text-gray-500 font-mono">
              Артикул: {item.sku}
            </div>
          )}
        </div>

        {/* Price and Controls */}
        <div className={cn(
          "flex items-center justify-between gap-4",
          isCompact ? "mt-2" : "mt-3"
        )}>
          {/* Price */}
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className={cn(
                "font-bold text-gray-900",
                isCompact ? "text-sm" : "text-base"
              )}>
                {formattedPrice}
              </span>
              {item.quantity > 1 && (
                <span className="text-sm text-gray-500">
                  × {item.quantity}
                </span>
              )}
            </div>
            {item.quantity > 1 && (
              <div className={cn(
                "font-semibold text-gray-900",
                isCompact ? "text-sm" : "text-base"
              )}>
                {formattedTotal}
              </div>
            )}
          </div>

          {/* Quantity Controls */}
          <div className="flex items-center gap-2">
            <div className="flex items-center border border-gray-300 rounded-md">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuantityChange(item.quantity - 1)}
                disabled={item.quantity <= 1}
                className="h-8 w-8 p-0 rounded-r-none border-r"
              >
                <Minus className="h-3 w-3" />
              </Button>
              
              <div className="flex items-center justify-center min-w-[2.5rem] px-2 text-sm font-medium">
                {item.quantity}
              </div>
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => handleQuantityChange(item.quantity + 1)}
                disabled={isMaxQuantity}
                className="h-8 w-8 p-0 rounded-l-none border-l"
              >
                <Plus className="h-3 w-3" />
              </Button>
            </div>

            {/* Remove Button */}
            {showRemove && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => removeItem(item.variantId)}
                className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="h-3 w-3" />
              </Button>
            )}
          </div>
        </div>

        {/* Stock Warning */}
        {isMaxQuantity && (
          <div className="mt-2 text-xs text-orange-600">
            Максимальное доступное количество: {item.maxStock}
          </div>
        )}
      </div>
    </div>
  )
}