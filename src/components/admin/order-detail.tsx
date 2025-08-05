'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { getAuthToken } from '@/lib/admin-auth'
import { 
  ArrowLeft, 
  Edit, 
  Trash2,
  ShoppingCart,
  User,
  Package,
  Truck,
  FileText,
  Calendar,
  DollarSign,
  AlertTriangle,
  Phone,
  Mail
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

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

interface OrderDetailProps {
  orderId: string
}

export function OrderDetail({ orderId }: OrderDetailProps) {
  const router = useRouter()
  const [order, setOrder] = useState<Order | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchOrder()
  }, [orderId])

  const fetchOrder = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/orders/${orderId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          toast.error('Заказ не найден')
          router.push('/admin/orders')
          return
        }
        throw new Error('Failed to fetch order')
      }

      const data = await response.json()
      setOrder(data)
    } catch (error) {
      console.error('Error fetching order:', error)
      toast.error('Ошибка загрузки заказа')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!order) return
    
    if (!confirm(`Вы уверены, что хотите удалить заказ "${order.orderNumber}"?`)) {
      return
    }

    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/orders/${order.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete order')
      }

      const result = await response.json()
      toast.success(result.message || 'Заказ успешно удален')
      router.push('/admin/orders')
    } catch (error) {
      console.error('Error deleting order:', error)
      toast.error('Ошибка удаления заказа')
    }
  }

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

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка заказа...</p>
        </div>
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Заказ не найден</h2>
          <p className="text-gray-600 mb-4">Заказ с указанным ID не существует</p>
          <Button asChild>
            <Link href="/admin/orders">
              Вернуться к заказам
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/admin/orders">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  К заказам
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-serif font-bold text-gray-900">
                  Заказ {order.orderNumber}
                </h1>
                <p className="text-gray-600">
                  от {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline">
                <Edit className="w-4 h-4 mr-2" />
                Редактировать
              </Button>
              <Button
                variant="outline"
                onClick={handleDelete}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Удалить
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Information */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Status */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center">
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Статус заказа
                  </div>
                  <Badge className={getStatusColor(order.status)}>
                    {getStatusText(order.status)}
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Создан</p>
                    <p className="text-sm text-gray-900">
                      {new Date(order.createdAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Обновлен</p>
                    <p className="text-sm text-gray-900">
                      {new Date(order.updatedAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                </div>

                {order.trackingNumber && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500 flex items-center">
                      <Truck className="w-4 h-4 mr-2" />
                      Трек-номер
                    </p>
                    <p className="font-mono text-sm bg-gray-100 px-3 py-2 rounded">
                      {order.trackingNumber}
                    </p>
                  </div>
                )}

                {order.notes && (
                  <div className="mt-4">
                    <p className="text-sm font-medium text-gray-500 flex items-center">
                      <FileText className="w-4 h-4 mr-2" />
                      Заметки администратора
                    </p>
                    <p className="text-sm text-gray-700 bg-gray-50 px-3 py-2 rounded">
                      {order.notes}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  Товары в заказе ({order.orderItems.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {order.orderItems.map((item) => (
                    <div key={item.id} className="flex items-start space-x-4 p-4 border rounded-lg">
                      {item.product.images[0] && (
                        <img
                          src={item.product.images[0]}
                          alt={item.product.name}
                          className="w-20 h-20 object-cover rounded border"
                        />
                      )}
                      <div className="flex-1">
                        <h4 className="font-medium text-lg">{item.product.name}</h4>
                        <div className="flex items-center space-x-2 mt-2">
                          <Badge variant="outline">{item.variant.size}</Badge>
                          <Badge variant="outline">{item.variant.color}</Badge>
                        </div>
                        <div className="flex items-center justify-between mt-3">
                          <div className="text-sm text-gray-600">
                            <p>Количество: <span className="font-medium">{item.quantity} шт.</span></p>
                            <p>Цена за единицу: <span className="font-medium">{formatPrice(item.price)}</span></p>
                          </div>
                          <div className="text-right">
                            <p className="text-lg font-bold">
                              {formatPrice(item.price * item.quantity)}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="border-t pt-4 mt-6">
                  <div className="flex items-center justify-between text-xl font-bold">
                    <span>Итого:</span>
                    <span>{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Customer Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="w-5 h-5 mr-2" />
                  Информация о клиенте
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="font-medium text-lg">{order.customerName}</p>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Mail className="w-4 h-4 text-gray-500" />
                  <a 
                    href={`mailto:${order.customerEmail}`}
                    className="text-blue-600 hover:underline"
                  >
                    {order.customerEmail}
                  </a>
                </div>

                {order.customerPhone && (
                  <div className="flex items-center space-x-2">
                    <Phone className="w-4 h-4 text-gray-500" />
                    <a 
                      href={`tel:${order.customerPhone}`}
                      className="text-blue-600 hover:underline"
                    >
                      {order.customerPhone}
                    </a>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Summary */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <DollarSign className="w-5 h-5 mr-2" />
                  Сводка заказа
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Количество товаров:</span>
                  <span className="font-medium">{order.orderItems.length}</span>
                </div>
                
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Общее количество:</span>
                  <span className="font-medium">
                    {order.orderItems.reduce((sum, item) => sum + item.quantity, 0)} шт.
                  </span>
                </div>

                <div className="border-t pt-4">
                  <div className="flex justify-between">
                    <span className="font-medium">Итого:</span>
                    <span className="font-bold text-lg">{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Быстрые действия</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" className="w-full" asChild>
                  <a href={`mailto:${order.customerEmail}`}>
                    <Mail className="w-4 h-4 mr-2" />
                    Написать клиенту
                  </a>
                </Button>
                
                {order.customerPhone && (
                  <Button variant="outline" className="w-full" asChild>
                    <a href={`tel:${order.customerPhone}`}>
                      <Phone className="w-4 h-4 mr-2" />
                      Позвонить клиенту
                    </a>
                  </Button>
                )}

                <Button variant="outline" className="w-full">
                  <FileText className="w-4 h-4 mr-2" />
                  Скачать чек
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}