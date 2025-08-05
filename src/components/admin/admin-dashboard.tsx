'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { removeAuthToken, getAuthToken } from '@/lib/admin-auth'
import { 
  Package, 
  ShoppingCart, 
  DollarSign, 
  Users,
  TrendingUp,
  AlertTriangle,
  LogOut,
  Settings,
  Eye,
  Edit
} from 'lucide-react'
import Link from 'next/link'

interface DashboardStats {
  overview: {
    totalProducts: number
    activeProducts: number
    inactiveProducts: number
    totalOrders: number
    pendingOrders: number
    completedOrders: number
    totalRevenue: number
  }
  recentActivity: {
    orders: Array<{
      id: string
      orderNumber: string
      customerName: string
      totalAmount: number
      status: string
      createdAt: string
      itemsCount: number
      items: string[]
    }>
    lowStockProducts: Array<{
      id: string
      name: string
      variants: Array<{
        size: string
        color: string
        stock: number
      }>
    }>
  }
  analytics: {
    weeklyOrders: Array<{
      status: string
      count: number
      totalAmount: number
    }>
    topCategories: Array<{
      id: string
      name: string
      productsCount: number
    }>
  }
}

export function AdminDashboard() {
  const router = useRouter()
  const [stats, setStats] = useState<DashboardStats | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchStats()
  }, [])

  const fetchStats = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('/api/admin/stats', {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to fetch stats')
      }

      const data = await response.json()
      setStats(data)
    } catch (error) {
      console.error('Error fetching stats:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogout = () => {
    removeAuthToken()
    router.push('/admin/login')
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
          <p className="text-gray-600">Загрузка статистики...</p>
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
            <div>
              <h1 className="text-3xl font-serif font-bold text-gray-900">
                Админ-панель ValDem
              </h1>
              <p className="text-gray-600">Управление интернет-магазином</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href="/" target="_blank">
                  <Eye className="w-4 h-4 mr-2" />
                  Посмотреть сайт
                </Link>
              </Button>
              <Button variant="outline" onClick={handleLogout}>
                <LogOut className="w-4 h-4 mr-2" />
                Выйти
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Navigation */}
        <div className="flex space-x-4 mb-8">
          <Button variant="outline" asChild>
            <Link href="/admin/products">
              <Package className="w-4 h-4 mr-2" />
              Товары
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/orders">
              <ShoppingCart className="w-4 h-4 mr-2" />
              Заказы
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/admin/categories">
              <Settings className="w-4 h-4 mr-2" />
              Категории
            </Link>
          </Button>
        </div>

        {stats && (
          <>
            {/* Overview Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Товары
                  </CardTitle>
                  <Package className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.overview.totalProducts}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.overview.activeProducts} активных
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Заказы
                  </CardTitle>
                  <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.overview.totalOrders}</div>
                  <p className="text-xs text-muted-foreground">
                    {stats.overview.pendingOrders} в обработке
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Выручка
                  </CardTitle>
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {formatPrice(stats.overview.totalRevenue)}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Всего продаж
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Конверсия
                  </CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {stats.overview.totalOrders > 0 
                      ? Math.round((stats.overview.completedOrders / stats.overview.totalOrders) * 100)
                      : 0
                    }%
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Успешных заказов
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Recent Orders */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <ShoppingCart className="w-5 h-5 mr-2" />
                    Последние заказы
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats.recentActivity.orders.map((order) => (
                      <div key={order.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <span className="font-medium">{order.orderNumber}</span>
                            <Badge className={getStatusColor(order.status)}>
                              {getStatusText(order.status)}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">{order.customerName}</p>
                          <p className="text-xs text-gray-500">
                            {order.itemsCount} товаров
                          </p>
                        </div>
                        <div className="text-right">
                          <div className="font-medium">{formatPrice(order.totalAmount)}</div>
                          <p className="text-xs text-gray-500">
                            {new Date(order.createdAt).toLocaleDateString('ru-RU')}
                          </p>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/admin/orders/${order.id}`}>
                            <Edit className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/admin/orders">
                        Посмотреть все заказы
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Low Stock Products */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <AlertTriangle className="w-5 h-5 mr-2 text-orange-500" />
                    Заканчивающиеся товары
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats.recentActivity.lowStockProducts.slice(0, 5).map((product) => (
                      <div key={product.id} className="flex items-center justify-between">
                        <div className="flex-1">
                          <h4 className="font-medium">{product.name}</h4>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {product.variants.map((variant, index) => (
                              <Badge key={index} variant="outline" className="text-xs">
                                {variant.size} {variant.color}: {variant.stock} шт.
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" asChild>
                          <Link href={`/admin/products/${product.id}`}>
                            <Edit className="w-4 h-4" />
                          </Link>
                        </Button>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4">
                    <Button variant="outline" className="w-full" asChild>
                      <Link href="/admin/products?filter=low-stock">
                        Посмотреть все товары
                      </Link>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Categories */}
            <div className="mt-8">
              <Card>
                <CardHeader>
                  <CardTitle>Топ категории</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                    {stats.analytics.topCategories.map((category) => (
                      <div key={category.id} className="text-center p-4 bg-gray-50 rounded-lg">
                        <h3 className="font-medium">{category.name}</h3>
                        <p className="text-2xl font-bold text-primary">{category.productsCount}</p>
                        <p className="text-xs text-gray-600">товаров</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </>
        )}
      </div>
    </div>
  )
}