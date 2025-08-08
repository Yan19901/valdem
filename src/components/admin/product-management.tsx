'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Checkbox } from '@/components/ui/checkbox'
import { CheckboxWithIndeterminate } from '@/components/ui/checkbox-with-indeterminate'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '@/components/ui/dialog'
import { AdminProductForm } from './admin-product-form'
import { getAuthToken } from '@/lib/admin-auth'
import { 
  Package, 
  Plus, 
  Search, 
  Filter,
  Edit,
  Trash2,
  Eye,
  ArrowLeft,
  AlertTriangle,
  Check,
  X,
  Loader2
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
  category: {
    id: string
    name: string
  }
  variants: ProductVariant[]
  _count: {
    variants: number
  }
}

interface Category {
  id: string
  name: string
}

export function ProductManagement() {
  const router = useRouter()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [selectedFilter, setSelectedFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [editingProduct, setEditingProduct] = useState<Product | null>(null)
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set())
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)

  useEffect(() => {
    fetchProducts()
    fetchCategories()
  }, [currentPage, searchQuery, selectedCategory, selectedStatus, selectedFilter])

  const fetchProducts = async () => {
    try {
      const token = getAuthToken()
      if (!token) {
        toast.error('Необходима авторизация')
        router.push('/admin/login')
        return
      }

      const params = new URLSearchParams({
        page: currentPage.toString(),
        limit: '10'
      })

      if (searchQuery) params.append('search', searchQuery)
      if (selectedCategory && selectedCategory !== 'all') params.append('category', selectedCategory)
      if (selectedStatus && selectedStatus !== 'all') params.append('status', selectedStatus)
      if (selectedFilter && selectedFilter !== 'all') params.append('filter', selectedFilter)

      const response = await fetch(`/api/admin/products?${params}`, {
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        if (response.status === 401) {
          toast.error('Сессия истекла, необходима повторная авторизация')
          router.push('/admin/login')
          return
        }
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        throw new Error(errorData.error || 'Failed to fetch products')
      }

      const data = await response.json()
      setProducts(data.products || [])
      setTotalPages(data.pagination?.pages || 1)
    } catch (error) {
      console.error('Error fetching products:', error)
      toast.error(`Ошибка загрузки товаров: ${error.message}`)
    } finally {
      setIsLoading(false)
    }
  }

  const fetchCategories = async () => {
    try {
      const response = await fetch('/api/categories')
      if (response.ok) {
        const data = await response.json()
        console.log('Fetched categories:', data)
        setCategories(data)
      } else {
        console.error('Failed to fetch categories:', response.status, response.statusText)
      }
    } catch (error) {
      console.error('Error fetching categories:', error)
    }
  }

  const initializeCategories = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('/api/admin/categories/init', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to initialize categories')
      }

      const result = await response.json()
      toast.success(result.message)
      fetchCategories() // Обновляем список категорий
    } catch (error) {
      console.error('Error initializing categories:', error)
      toast.error('Ошибка инициализации категорий')
    }
  }

  const initializeDemoProducts = async () => {
    try {
      const token = getAuthToken()
      const response = await fetch('/api/admin/products/init-demo', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      })

      if (!response.ok) {
        throw new Error('Failed to initialize demo products')
      }

      const result = await response.json()
      toast.success(result.message)
      fetchProducts() // Обновляем список товаров
    } catch (error) {
      console.error('Error initializing demo products:', error)
      toast.error('Ошибка создания демо-товаров')
    }
  }

  const handleSearch = (query: string) => {
    setSearchQuery(query)
    setCurrentPage(1)
  }

  const handleFilterChange = (type: string, value: string) => {
    if (type === 'category') {
      setSelectedCategory(value === 'all' ? '' : value)
    } else if (type === 'status') {
      setSelectedStatus(value === 'all' ? '' : value)
    } else if (type === 'filter') {
      setSelectedFilter(value === 'all' ? '' : value)
    }
    setCurrentPage(1)
  }

  const handleEdit = (product: Product) => {
    setEditingProduct(product)
    setIsEditDialogOpen(true)
  }

  const handleDelete = async (product: Product) => {
    if (!confirm(`Вы уверены, что хотите удалить товар "${product.name}"?`)) {
      return
    }

    try {
      const token = getAuthToken()
      const response = await fetch(`/api/admin/products/${product.id}`, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        }
      })

      if (!response.ok) {
        throw new Error('Failed to delete product')
      }

      const result = await response.json()
      toast.success(result.message || 'Товар успешно удален')
      fetchProducts()
    } catch (error) {
      console.error('Error deleting product:', error)
      toast.error('Ошибка удаления товара')
    }
  }

  const handleSelectProduct = (productId: string, checked: boolean) => {
    const newSelected = new Set(selectedProducts)
    if (checked) {
      newSelected.add(productId)
    } else {
      newSelected.delete(productId)
    }
    setSelectedProducts(newSelected)
  }

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedProducts(new Set(products.map(p => p.id)))
    } else {
      setSelectedProducts(new Set())
    }
  }

  const handleBulkDelete = async () => {
    if (selectedProducts.size === 0) {
      toast.error('Выберите товары для удаления')
      return
    }

    setIsDeleting(true)
    let deletedCount = 0
    let deactivatedCount = 0
    const errors: string[] = []

    try {
      const token = getAuthToken()
      
      for (const productId of selectedProducts) {
        try {
          const response = await fetch(`/api/admin/products/${productId}`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${token}`
            }
          })

          if (!response.ok) {
            const errorData = await response.json()
            errors.push(errorData.error || `Ошибка удаления товара ${productId}`)
            continue
          }

          const result = await response.json()
          if (result.message && result.message.includes('деактивирован')) {
            deactivatedCount++
          } else {
            deletedCount++
          }
        } catch (error) {
          errors.push(`Ошибка удаления товара ${productId}: ${error.message}`)
        }
      }

      // Формируем сообщение о результатах
      let message = ''
      if (deletedCount > 0) {
        message += `Удалено: ${deletedCount} товар(ов)`
      }
      if (deactivatedCount > 0) {
        if (message) message += ', '
        message += `Деактивировано: ${deactivatedCount} товар(ов)`
      }
      if (errors.length > 0) {
        if (message) message += '. '
        message += `Ошибок: ${errors.length}`
      }

      if (deletedCount > 0 || deactivatedCount > 0) {
        toast.success(message)
      }
      if (errors.length > 0) {
        console.error('Bulk delete errors:', errors)
        toast.error(`Некоторые товары не удалось удалить. Проверьте консоль для деталей.`)
      }

      setSelectedProducts(new Set())
      setIsDeleteDialogOpen(false)
      fetchProducts()
    } catch (error) {
      console.error('Bulk delete error:', error)
      toast.error('Ошибка массового удаления')
    } finally {
      setIsDeleting(false)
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

  const getStockStatus = (variants: ProductVariant[] = []) => {
    if (!variants || variants.length === 0) {
      return { text: 'Нет вариантов', color: 'bg-gray-100 text-gray-800' }
    }

    const totalStock = variants.reduce((sum, variant) => sum + variant.stock, 0)
    const lowStockCount = variants.filter(v => v.stock <= 5 && v.stock > 0).length
    const outOfStockCount = variants.filter(v => v.stock === 0).length

    if (totalStock === 0) {
      return { text: 'Нет в наличии', color: 'bg-red-100 text-red-800' }
    } else if (lowStockCount > 0) {
      return { text: 'Заканчивается', color: 'bg-yellow-100 text-yellow-800' }
    } else {
      return { text: 'В наличии', color: 'bg-green-100 text-green-800' }
    }
  }

  const clearFilters = () => {
    setSearchQuery('')
    setSelectedCategory('all')
    setSelectedStatus('all')
    setSelectedFilter('all')
    setCurrentPage(1)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-gray-600">Загрузка товаров...</p>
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
                <Link href="/admin">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Назад к панели
                </Link>
              </Button>
              <div>
                <h1 className="text-3xl font-serif font-bold text-gray-900">
                  Управление товарами
                </h1>
                <p className="text-gray-600">
                  Добавление, редактирование и управление товарами 
                  {categories.length > 0 && ` • Категорий: ${categories.length}`}
                </p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              {categories.length === 0 ? (
                <Button
                  variant="outline"
                  asChild
                  className="mr-2"
                >
                  <Link href="/admin/categories">
                    <Package className="w-4 h-4 mr-2" />
                    Создать категории
                  </Link>
                </Button>
              ) : (
                <Button
                  variant="outline"
                  asChild
                  className="mr-2"
                >
                  <Link href="/admin/categories">
                    <Package className="w-4 h-4 mr-2" />
                    Управление категориями
                  </Link>
                </Button>
              )}
              {products.length === 0 && categories.length > 0 && (
                <Button
                  variant="outline"
                  onClick={initializeDemoProducts}
                  className="mr-2"
                >
                  <Package className="w-4 h-4 mr-2" />
                  Создать демо-товары
                </Button>
              )}
              <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
                <DialogTrigger asChild>
                  <Button>
                    <Plus className="w-4 h-4 mr-2" />
                    Добавить товар
                  </Button>
                </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Добавить новый товар</DialogTitle>
                </DialogHeader>
                <AdminProductForm
                  categories={categories}
                  onSuccess={() => {
                    setIsCreateDialogOpen(false)
                    fetchProducts()
                  }}
                  onCancel={() => setIsCreateDialogOpen(false)}
                />
              </DialogContent>
              </Dialog>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Filters */}
        <Card className="mb-6">
          <CardContent className="pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Поиск по названию или артикулу..."
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="pl-9"
                />
              </div>

              <Select value={selectedCategory} onValueChange={(value) => handleFilterChange('category', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Все категории" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все категории</SelectItem>
                  {categories.map((category) => (
                    <SelectItem key={category.id} value={category.id}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <Select value={selectedStatus} onValueChange={(value) => handleFilterChange('status', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Все статусы" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все статусы</SelectItem>
                  <SelectItem value="ACTIVE">Активные</SelectItem>
                  <SelectItem value="INACTIVE">Неактивные</SelectItem>
                  <SelectItem value="DRAFT">Черновики</SelectItem>
                </SelectContent>
              </Select>

              <Select value={selectedFilter} onValueChange={(value) => handleFilterChange('filter', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Специальные фильтры" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Все товары</SelectItem>
                  <SelectItem value="low-stock">Заканчивающиеся</SelectItem>
                  <SelectItem value="out-of-stock">Нет в наличии</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" onClick={clearFilters}>
                <X className="w-4 h-4 mr-2" />
                Очистить
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Products Table */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <Package className="w-5 h-5 mr-2" />
                Товары ({products.length})
              </div>
              {selectedProducts.size > 0 && (
                <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
                  <DialogTrigger asChild>
                    <Button variant="destructive" size="sm">
                      <Trash2 className="w-4 h-4 mr-2" />
                      Удалить выбранные ({selectedProducts.size})
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Подтверждение удаления</DialogTitle>
                      <DialogDescription>
                        Вы уверены, что хотите удалить {selectedProducts.size} товар(ов)?
                        <br /><br />
                        <strong>Внимание:</strong> Если у товара есть связанные заказы, он будет деактивирован, а не удален полностью.
                      </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                      <Button variant="outline" onClick={() => setIsDeleteDialogOpen(false)}>
                        Отмена
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={handleBulkDelete}
                        disabled={isDeleting}
                      >
                        {isDeleting ? (
                          <>
                            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                            Удаление...
                          </>
                        ) : (
                          <>Удалить {selectedProducts.size} товар(ов)</>
                        )}
                      </Button>
                    </DialogFooter>
                  </DialogContent>
                </Dialog>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-12">
                    <CheckboxWithIndeterminate 
                      checked={products.length > 0 && selectedProducts.size === products.length 
                        ? true 
                        : selectedProducts.size > 0 && selectedProducts.size < products.length
                        ? "indeterminate" 
                        : false}
                      onCheckedChange={handleSelectAll}
                    />
                  </TableHead>
                  <TableHead>Товар</TableHead>
                  <TableHead>Артикулы</TableHead>
                  <TableHead>Категория</TableHead>
                  <TableHead>Варианты</TableHead>
                  <TableHead>Остатки</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Создан</TableHead>
                  <TableHead className="text-right">Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {products.map((product) => {
                  const stockStatus = getStockStatus(product.variants || [])
                  const priceRange = product.variants && product.variants.length > 0 ? {
                    min: Math.min(...product.variants.map(v => v.price)),
                    max: Math.max(...product.variants.map(v => v.price))
                  } : { min: 0, max: 0 }

                  return (
                    <TableRow key={product.id}>
                      <TableCell>
                        <Checkbox 
                          checked={selectedProducts.has(product.id)}
                          onCheckedChange={(checked) => handleSelectProduct(product.id, checked as boolean)}
                        />
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {product.images && product.images.length > 0 && product.images[0] && (
                            <img
                              src={product.images[0]}
                              alt={product.name}
                              className="w-10 h-10 rounded object-cover"
                            />
                          )}
                          <div>
                            <p className="font-medium">{product.name}</p>
                            <p className="text-sm text-gray-500">
                              {priceRange.min === priceRange.max 
                                ? formatPrice(priceRange.min)
                                : `${formatPrice(priceRange.min)} - ${formatPrice(priceRange.max)}`
                              }
                            </p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="space-y-1">
                          {product.variants && product.variants.length > 0 ? (
                            product.variants.slice(0, 3).map((variant, idx) => (
                              <div key={idx} className="text-xs font-mono text-gray-600 bg-gray-50 px-2 py-1 rounded">
                                {variant.sku}
                              </div>
                            ))
                          ) : (
                            <span className="text-gray-400 text-sm">Нет артикулов</span>
                          )}
                          {product.variants && product.variants.length > 3 && (
                            <div className="text-xs text-gray-500">
                              +{product.variants.length - 3} еще
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>{product.category.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {product._count?.variants || product.variants?.length || 0} вариантов
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={stockStatus.color}>
                          {stockStatus.text}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusColor(product.status)}>
                          {getStatusText(product.status)}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {new Date(product.createdAt).toLocaleDateString('ru-RU')}
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end space-x-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/admin/products/${product.id}`}>
                              <Eye className="w-4 h-4" />
                            </Link>
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleEdit(product)}
                          >
                            <Edit className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDelete(product)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-between mt-6">
                <p className="text-sm text-gray-700">
                  Страница {currentPage} из {totalPages}
                </p>
                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                    disabled={currentPage === 1}
                  >
                    Предыдущая
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Следующая
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Edit Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Редактировать товар</DialogTitle>
          </DialogHeader>
          {editingProduct && (
            <AdminProductForm
              product={editingProduct}
              categories={categories}
              onSuccess={() => {
                setIsEditDialogOpen(false)
                setEditingProduct(null)
                fetchProducts()
              }}
              onCancel={() => {
                setIsEditDialogOpen(false)
                setEditingProduct(null)
              }}
            />
          )}
        </DialogContent>
      </Dialog>
    </div>
  )
}