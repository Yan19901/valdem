'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { getAuthToken } from '@/lib/admin-auth'
import { toast } from 'sonner'
import { 
  ShoppingCart,
  Truck,
  FileText,
  Package,
  Loader2
} from 'lucide-react'

const orderSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  trackingNumber: z.string().optional(),
  notes: z.string().optional()
})

type OrderFormData = z.infer<typeof orderSchema>

interface OrderItem {
  id: string
  quantity: number
  price: number
  product: {
    id: string
    name: string
    images: string[]
  }
  variant: {
    id: string
    size: string
    color: string
    price: number
  }
}

interface Order {
  id: string
  orderNumber: string
  customerName: string
  customerEmail: string
  customerPhone: string
  totalAmount: number
  status: string
  createdAt: string
  updatedAt: string
  trackingNumber?: string
  notes?: string
  orderItems: OrderItem[]
}

interface AdminOrderFormProps {
  order: Order
  onSuccess: () => void
  onCancel: () => void
}

export function AdminOrderForm({ order, onSuccess, onCancel }: AdminOrderFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm<OrderFormData>({
    resolver: zodResolver(orderSchema),
    defaultValues: {
      status: order.status as any,
      trackingNumber: order.trackingNumber || '',
      notes: order.notes || ''
    }
  })

  const watchedStatus = watch('status')

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(price)
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDING': return 'bg-yellow-100 text-yellow-800'
      case 'CONFIRMED': return 'bg-blue-100 text-blue-800'
      case 'PROCESSING': return 'bg-purple-100 text-purple-800'
      case 'SHIPPED': return 'bg-indigo-100 text-indigo-800'
      case 'DELIVERED': return 'bg-green-100 text-green-800'
      case 'CANCELLED': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDING': return 'Ожидает'
      case 'CONFIRMED': return 'Подтвержден'
      case 'PROCESSING': return 'Обрабатывается'
      case 'SHIPPED': return 'Отправлен'
      case 'DELIVERED': return 'Доставлен'
      case 'CANCELLED': return 'Отменен'
      default: return status
    }
  }

  const onSubmit = async (data: OrderFormData) => {
    setIsSubmitting(true)

    try {
      const token = getAuthToken()
      
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        throw new Error('Failed to update order')
      }

      toast.success('Заказ успешно обновлен')
      onSuccess()

    } catch (error) {
      console.error('Update order error:', error)
      toast.error('Ошибка обновления заказа')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Order Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <ShoppingCart className="w-5 h-5 mr-2" />
            Информация о заказе
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">Номер заказа</Label>
              <p className="font-medium">{order.orderNumber}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Сумма заказа</Label>
              <p className="font-medium text-lg">{formatPrice(order.totalAmount)}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-medium text-gray-500">Дата создания</Label>
              <p className="text-sm">{new Date(order.createdAt).toLocaleString('ru-RU')}</p>
            </div>
            <div>
              <Label className="text-sm font-medium text-gray-500">Последнее обновление</Label>
              <p className="text-sm">{new Date(order.updatedAt).toLocaleString('ru-RU')}</p>
            </div>
          </div>

          <div>
            <Label className="text-sm font-medium text-gray-500">Клиент</Label>
            <div className="mt-1">
              <p className="font-medium">{order.customerName}</p>
              <p className="text-sm text-gray-600">{order.customerEmail}</p>
              {order.customerPhone && (
                <p className="text-sm text-gray-600">{order.customerPhone}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Order Items */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="w-5 h-5 mr-2" />
            Товары в заказе
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {order.orderItems.map((item) => (
              <div key={item.id} className="flex items-center space-x-4 p-4 border rounded-lg">
                {item.product.images[0] && (
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-16 h-16 object-cover rounded"
                  />
                )}
                <div className="flex-1">
                  <h4 className="font-medium">{item.product.name}</h4>
                  <div className="flex items-center space-x-2 mt-1">
                    <Badge variant="outline">{item.variant.size}</Badge>
                    <Badge variant="outline">{item.variant.color}</Badge>
                  </div>
                  <div className="flex items-center justify-between mt-2">
                    <span className="text-sm text-gray-600">
                      Количество: {item.quantity} шт.
                    </span>
                    <span className="font-medium">
                      {formatPrice(item.price * item.quantity)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Order Management */}
      <Card>
        <CardHeader>
          <CardTitle>Управление заказом</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="status">Статус заказа</Label>
            <Select
              value={watchedStatus}
              onValueChange={(value) => setValue('status', value as any)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PENDING">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <span>Ожидает</span>
                  </div>
                </SelectItem>
                <SelectItem value="CONFIRMED">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span>Подтвержден</span>
                  </div>
                </SelectItem>
                <SelectItem value="PROCESSING">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                    <span>Обрабатывается</span>
                  </div>
                </SelectItem>
                <SelectItem value="SHIPPED">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <span>Отправлен</span>
                  </div>
                </SelectItem>
                <SelectItem value="DELIVERED">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <span>Доставлен</span>
                  </div>
                </SelectItem>
                <SelectItem value="CANCELLED">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                    <span>Отменен</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
            <div className="mt-2">
              <Badge className={getStatusColor(watchedStatus)}>
                {getStatusText(watchedStatus)}
              </Badge>
            </div>
          </div>

          {(watchedStatus === 'SHIPPED' || watchedStatus === 'DELIVERED') && (
            <div className="space-y-2">
              <Label htmlFor="trackingNumber" className="flex items-center">
                <Truck className="w-4 h-4 mr-2" />
                Трек-номер
              </Label>
              <Input
                id="trackingNumber"
                {...register('trackingNumber')}
                placeholder="Введите трек-номер для отслеживания"
              />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="notes" className="flex items-center">
              <FileText className="w-4 h-4 mr-2" />
              Заметки администратора
            </Label>
            <Textarea
              id="notes"
              {...register('notes')}
              placeholder="Внутренние заметки по заказу"
              rows={3}
            />
          </div>
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          Сохранить изменения
        </Button>
      </div>
    </form>
  )
}