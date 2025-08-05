'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import { getAuthToken } from '@/lib/admin-auth'
import { 
  ArrowLeft, 
  Edit, 
  Trash2,
  Package,
  Calendar,
  User,
  Tag,
  Palette,
  Ruler,
  DollarSign,
  Hash,
  AlertTriangle
} from 'lucide-react'
import Link from 'next/link'
import { toast } from 'sonner'

interface ProductVariant {
  id: string
  size: string
  color: string
  price: number
  stock: number
  sku: string
}

interface Product {
  id: string
  name: string
  description: string
  images: string[]
  status: string
  createdAt: string
  updatedAt: string
  category: {
    id: string
    name: string
  }
  variants: ProductVariant[]
}

interface ProductDetailProps {
  productId: string
}

export function ProductDetail({ productId }: ProductDetailProps) {
  const router = useRouter()
  const [product, setProduct] = useState<Product | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    fetchProduct()
  }, [productId])

  const fetchProduct = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/products/${productId}`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        if (response.status === 404) {
          toast.error('Товар не найден')
          router.push('/admin/products')
          return
        }
        throw new Error('Failed to fetch product')
      }

      const data = await response.json()
      setProduct(data)
    } catch (error) {
      console.error('Error fetching product:', error)
      toast.error('Ошибка загрузки товара')
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!product) return
    
    if (!confirm(`Вы уверены, что хотите удалить товар "${product.name}"?`)) {
      return
    }

    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete product')
      }

      const result = await response.json()
      toast.success(result.message || 'Товар успешно удален')
      router.push('/admin/products')
    } catch (error) {
      console.error('Error deleting product:', error)
      toast.error('Ошибка удаления товара')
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
      case 'ACTIVE': return 'bg-green-100 text-green-800'
      case 'INACTIVE': return 'bg-red-100 text-red-800'
      case 'DRAFT': return 'bg-gray-100 text-gray-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ACTIVE': return 'Активен'
      case 'INACTIVE': return 'Неактивен'
      case 'DRAFT': return 'Черновик'
      default: return status
    }
  }

  const getStockColor = (stock: number) => {
    if (stock === 0) return 'bg-red-100 text-red-800'
    if (stock <= 5) return 'bg-yellow-100 text-yellow-800'
    return 'bg-green-100 text-green-800'
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка товара...</p>
        </div>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <AlertTriangle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Товар не найден</h2>
          <p className="text-gray-600 mb-4">Товар с указанным ID не существует</p>
          <Button asChild>
            <Link href="/admin/products">
              Вернуться к товарам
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
                <Link href="/admin/products">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  К товарам
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-serif font-bold text-gray-900">
                  {product.name}
                </h1>
                <p className="text-gray-600">Подробная информация о товаре</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" asChild>
                <Link href={`/admin/products/${product.id}/edit`}>
                  <Edit className="w-4 h-4 mr-2" />
                  Редактировать
                </Link>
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
            {/* Basic Info */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Package className="w-5 h-5 mr-2" />
                  Основная информация
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-4">
                  <Badge className={getStatusColor(product.status)}>
                    {getStatusText(product.status)}
                  </Badge>
                  <Badge variant="outline">
                    <Tag className="w-3 h-3 mr-1" />
                    {product.category.name}
                  </Badge>
                </div>

                <div>
                  <h3 className="font-medium text-gray-900 mb-2">Описание</h3>
                  <p className="text-gray-600 leading-relaxed">{product.description}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                  <div>
                    <p className="text-sm font-medium text-gray-500">Создан</p>
                    <p className="text-sm text-gray-900">
                      {new Date(product.createdAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-500">Обновлен</p>
                    <p className="text-sm text-gray-900">
                      {new Date(product.updatedAt).toLocaleString('ru-RU')}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Variants */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Palette className="w-5 h-5 mr-2" />
                  Варианты товара ({product.variants.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Размер</TableHead>
                      <TableHead>Цвет</TableHead>
                      <TableHead>Цена</TableHead>
                      <TableHead>Остаток</TableHead>
                      <TableHead>SKU</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {product.variants.map((variant) => (
                      <TableRow key={variant.id}>
                        <TableCell>
                          <Badge variant="outline">
                            <Ruler className="w-3 h-3 mr-1" />
                            {variant.size}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            <Palette className="w-3 h-3 mr-1" />
                            {variant.color}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <span className="font-medium">
                            {formatPrice(variant.price)}
                          </span>
                        </TableCell>
                        <TableCell>
                          <Badge className={getStockColor(variant.stock)}>
                            {variant.stock} шт.
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                            {variant.sku}
                          </code>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Images */}
            <Card>
              <CardHeader>
                <CardTitle>Изображения</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {product.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`${product.name} - изображение ${index + 1}`}
                        className="w-full h-48 object-cover rounded border"
                      />
                      {index === 0 && (
                        <Badge className="absolute top-2 left-2 bg-primary">
                          Главное
                        </Badge>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Статистика</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Всего вариантов:</span>
                  <span className="font-medium">{product.variants.length}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Общий остаток:</span>
                  <span className="font-medium">
                    {product.variants.reduce((sum, v) => sum + v.stock, 0)} шт.
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Мин. цена:</span>
                  <span className="font-medium">
                    {formatPrice(Math.min(...product.variants.map(v => v.price)))}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-sm text-gray-600">Макс. цена:</span>
                  <span className="font-medium">
                    {formatPrice(Math.max(...product.variants.map(v => v.price)))}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}