'use client'

import { useState, useEffect } from 'react'
import { VariantBulkGenerator } from './variant-bulk-generator'
import { SortableImageList } from './sortable-image-list'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { getAuthToken } from '@/lib/admin-auth'
import { generateSKUForProduct, validateSKUFormat } from '@/lib/sku-generator'
import { toast } from 'sonner'
import { 
  Plus, 
  Trash2, 
  Upload,
  X,
  Loader2,
  Package,
  Palette,
  Ruler,
  DollarSign,
  Hash,
  Images
} from 'lucide-react'

const productVariantSchema = z.object({
  size: z.string().min(1, 'Размер обязателен'),
  color: z.string().min(1, 'Цвет обязателен'),
  price: z.number().min(0, 'Цена должна быть положительной'),
  stock: z.number().min(0, 'Остаток не может быть отрицательным'),
  sku: z.string().optional()
})

const productSchema = z.object({
  name: z.string().min(1, 'Название товара обязательно'),
  description: z.string().min(10, 'Описание должно содержать минимум 10 символов'),
  categoryId: z.string().min(1, 'Категория обязательна'),
  images: z.array(z.string()).min(1, 'Добавьте хотя бы одно изображение'),
  variants: z.array(productVariantSchema).min(1, 'Добавьте хотя бы один вариант товара'),
  status: z.enum(['ACTIVE', 'INACTIVE', 'DRAFT'])
})

type ProductFormData = z.infer<typeof productSchema>

interface Category {
  id: string
  name: string
}

interface Product {
  id: string
  name: string
  description: string
  categoryId: string
  images: string[]
  status: string
  category?: {
    id: string
    name: string
  }
  variants: Array<{
    id: string
    size: string
    color: string
    price: number
    stock: number
    sku: string
  }>
}

interface AdminProductFormProps {
  product?: Product
  categories: Category[]
  onSuccess: () => void
  onCancel: () => void
}

const defaultSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '36', '38', '40', '42', '44', '46', '48', '50']
const defaultColors = ['Черный', 'Белый', 'Серый', 'Красный', 'Синий', 'Зеленый', 'Желтый', 'Розовый', 'Коричневый', 'Бежевый']

export function AdminProductForm({ product, categories, onSuccess, onCancel }: AdminProductFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageUrls, setImageUrls] = useState<string[]>(product?.images || [])
  const [newImageUrl, setNewImageUrl] = useState('')
  const [isUploading, setIsUploading] = useState(false)
  const [showBulkGenerator, setShowBulkGenerator] = useState(false)

  // Отладка
  console.log('AdminProductForm categories:', categories)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    reset,
    formState: { errors, isValid }
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      description: product?.description || '',
      categoryId: product?.categoryId || product?.category?.id || '',
      images: product?.images || [],
      variants: product?.variants?.map(v => ({
        size: v.size,
        color: v.color,
        price: Number(v.price),
        stock: Number(v.stock),
        sku: v.sku || ''
      })) || [{ size: '', color: '', price: 0, stock: 0, sku: '' }],
      status: (product?.status as any) || 'ACTIVE'
    }
  })

  // Обновляем форму при изменении product
  useEffect(() => {
    if (product) {
      const formData = {
        name: product.name || '',
        description: product.description || '',
        categoryId: product.categoryId || product.category?.id || '',
        images: product.images || [],
        variants: product.variants?.map(v => ({
          size: v.size,
          color: v.color,
          price: Number(v.price),
          stock: Number(v.stock),
          sku: v.sku || ''
        })) || [{ size: '', color: '', price: 0, stock: 0, sku: '' }],
        status: product.status as any || 'ACTIVE'
      }
      reset(formData)
      setImageUrls(product.images || [])
    }
  }, [product, reset])

  const { fields, append, remove } = useFieldArray({
    control,
    name: 'variants'
  })

  const watchedVariants = watch('variants')
  const watchedName = watch('name')

  const addImage = () => {
    if (newImageUrl.trim()) {
      const updatedImages = [...imageUrls, newImageUrl.trim()]
      setImageUrls(updatedImages)
      setValue('images', updatedImages)
      setNewImageUrl('')
    }
  }

  const removeImage = (index: number) => {
    const updatedImages = imageUrls.filter((_, i) => i !== index)
    setImageUrls(updatedImages)
    setValue('images', updatedImages)
  }

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (!files || files.length === 0) return

    setIsUploading(true)
    try {
      const formData = new FormData()
      Array.from(files).forEach(file => {
        formData.append('files', file)
      })

      const token = getAuthToken()
      const response = await fetch('/api/admin/upload', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      })

      if (!response.ok) {
        throw new Error('Failed to upload files')
      }

      const result = await response.json()
      const newUrls = result.files.map((file: any) => file.url)
      const updatedImages = [...imageUrls, ...newUrls]
      
      setImageUrls(updatedImages)
      setValue('images', updatedImages)
      
      toast.success(`Загружено ${result.files.length} изображений`)
      
      // Очищаем input
      event.target.value = ''
      
    } catch (error) {
      console.error('Upload error:', error)
      toast.error('Ошибка загрузки файлов')
    } finally {
      setIsUploading(false)
    }
  }

  const addVariant = () => {
    append({ size: '', color: '', price: 0, stock: 0, sku: '' })
  }

  const removeVariant = (index: number) => {
    if (fields.length > 1) {
      remove(index)
    }
  }

  const generateSKU = async (index: number) => {
    const variant = watchedVariants[index]
    const categoryData = categories.find(cat => cat.id === watch('categoryId'))
    
    if (watchedName && variant.size && variant.color && categoryData) {
      try {
        // Создаем временный Prisma клиент через API
        const response = await fetch('/api/admin/generate-sku', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${getAuthToken()}`
          },
          body: JSON.stringify({
            productName: watchedName,
            productDescription: watch('description') || '',
            categorySlug: categoryData.name.toLowerCase(),
            size: variant.size,
            color: variant.color,
            productId: product?.id
          })
        })
        
        if (response.ok) {
          const result = await response.json()
          setValue(`variants.${index}.sku`, result.sku)
          toast.success('SKU сгенерирован автоматически')
        } else {
          throw new Error('Failed to generate SKU')
        }
      } catch (error) {
        console.error('SKU generation error:', error)
        // Fallback к простой генерации
        const simpleSKU = `${watchedName}-${variant.size}-${variant.color}`
          .replace(/\s+/g, '-')
          .toLowerCase()
          .replace(/[^a-z0-9-]/g, '')
        setValue(`variants.${index}.sku`, simpleSKU)
        toast.warning('Использована упрощенная генерация SKU')
      }
    }
  }
  
  const validateSKU = (sku: string) => {
    const validation = validateSKUFormat(sku)
    return validation
  }
  
  const generateAllSKUs = async () => {
    const categoryData = categories.find(cat => cat.id === watch('categoryId'))
    
    if (!watchedName || !categoryData || watchedVariants.length === 0) {
      toast.error('Заполните название товара, категорию и добавьте варианты')
      return
    }
    
    try {
      const response = await fetch('/api/admin/generate-sku-batch', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${getAuthToken()}`
        },
        body: JSON.stringify({
          productName: watchedName,
          productDescription: watch('description') || '',
          categorySlug: categoryData.name.toLowerCase(),
          variants: watchedVariants.map(v => ({ size: v.size, color: v.color })),
          productId: product?.id
        })
      })
      
      if (response.ok) {
        const result = await response.json()
        result.variants.forEach((variant: any, index: number) => {
          setValue(`variants.${index}.sku`, variant.sku)
        })
        toast.success(`Сгенерировано ${result.variants.length} SKU`)
      } else {
        throw new Error('Failed to generate SKUs')
      }
    } catch (error) {
      console.error('Batch SKU generation error:', error)
      toast.error('Ошибка генерации SKU')
    }
  }

  const handleBulkGenerate = (generatedVariants: Array<{
    size: string
    color: string
    price: number
    stock: number
    sku: string
  }>) => {
    // Безопасно заменяем все варианты одним обновлением
    setValue('variants', generatedVariants)
    
    setShowBulkGenerator(false)
  }

  const onSubmit = async (data: ProductFormData) => {
    // Дополнительная валидация перед отправкой
    console.log('=== FORM SUBMISSION START ===')
    console.log('Original form data:', data)
    
    // Проверка категорий
    if (categories.length === 0) {
      console.error('No categories available')
      toast.error('Сначала создайте категории')
      return
    }

    if (!data.categoryId) {
      console.error('No category selected')
      toast.error('Выберите категорию')
      return
    }

    // Проверка вариантов
    if (data.variants.length === 0) {
      console.error('No variants provided')
      toast.error('Добавьте хотя бы один вариант товара')
      return
    }

    // Детальная проверка каждого варианта
    for (let i = 0; i < data.variants.length; i++) {
      const variant = data.variants[i]
      console.log(`Checking variant ${i}:`, variant)
      
      if (!variant.size) {
        toast.error(`Вариант ${i + 1}: Не указан размер`)
        return
      }
      
      if (!variant.color) {
        toast.error(`Вариант ${i + 1}: Не указан цвет`)
        return
      }
      
      if (variant.price === undefined || variant.price === null || isNaN(variant.price)) {
        toast.error(`Вариант ${i + 1}: Неверная цена (${variant.price})`)
        return
      }
      
      if (variant.stock === undefined || variant.stock === null || isNaN(variant.stock)) {
        toast.error(`Вариант ${i + 1}: Неверный остаток (${variant.stock})`)
        return
      }
    }

    if (data.images.length === 0) {
      console.error('No images provided')
      toast.error('Добавьте хотя бы одно изображение')
      return
    }

    console.log('All validations passed')
    setIsSubmitting(true)

    try {
      console.log('Submitting product data:', data)
      console.log('Is editing?', !!product)
      console.log('Product ID:', product?.id)
      
      const token = getAuthToken()
      const url = product 
        ? `/api/admin/products/${product.id}`
        : '/api/admin/products'
      
      const method = product ? 'PUT' : 'POST'

      console.log('Sending request to:', url)
      console.log('Method:', method)
      console.log('Data being sent:', JSON.stringify(data, null, 2))
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })
      
      console.log('Response status:', response.status)
      console.log('Response ok:', response.ok)

      if (!response.ok) {
        const responseText = await response.text()
        console.error('Raw error response:', responseText)
        
        let errorData
        try {
          errorData = JSON.parse(responseText)
        } catch (e) {
          errorData = { error: 'Invalid JSON response', response: responseText }
        }
        
        console.error('API Error:', response.status, errorData)
        
        // Специальные сообщения для разных ошибок
        if (response.status === 400) {
          throw new Error(`Ошибка валидации: ${errorData.error || 'Проверьте правильность заполнения полей'}`)
        } else if (response.status === 401) {
          throw new Error('Необходима авторизация')
        } else if (response.status === 403) {
          throw new Error('Нет прав для выполнения этой операции')
        } else {
          throw new Error(errorData.error || `HTTP ${response.status}: Ошибка сохранения товара`)
        }
      }

      toast.success(product ? 'Товар успешно обновлен' : 'Товар успешно создан')
      onSuccess()

    } catch (error) {
      console.error('Save product error:', error)
      console.error('Full error object:', {
        message: error?.message,
        stack: error?.stack,
        cause: error?.cause
      })
      
      // Более детальное сообщение об ошибке
      let errorMessage = 'Неизвестная ошибка сохранения товара'
      
      if (error?.message) {
        if (error.message.includes('Unsupported size')) {
          errorMessage = `Неподдерживаемый размер. Используйте: XS, S, M, L, XL, XXL или числовые размеры (36, 38, 40...)`
        } else if (error.message.includes('price')) {
          errorMessage = 'Проверьте правильность заполнения цен во всех вариантах'
        } else if (error.message.includes('stock')) {
          errorMessage = 'Проверьте правильность заполнения остатков во всех вариантах'
        } else {
          errorMessage = `Ошибка: ${error.message}`
        }
      }
      
      toast.error(errorMessage)
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Package className="w-5 h-5 mr-2" />
            Основная информация
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Название товара *</Label>
              <Input
                id="name"
                {...register('name')}
                error={errors.name?.message}
                placeholder="Введите название товара"
                className={errors.name ? 'border-red-500' : ''}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="categoryId">Категория *</Label>
              <Select
                value={watch('categoryId')}
                onValueChange={(value) => setValue('categoryId', value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Выберите категорию" />
                </SelectTrigger>
                <SelectContent>
                  {categories && categories.length > 0 ? (
                    categories.map((category) => (
                      <SelectItem key={category.id} value={category.id}>
                        {category.name}
                      </SelectItem>
                    ))
                  ) : (
                    <SelectItem value="no-categories" disabled>
                      Нет доступных категорий
                    </SelectItem>
                  )}
                </SelectContent>
              </Select>
              {errors.categoryId && (
                <p className="text-sm text-red-600">{errors.categoryId.message}</p>
              )}
              {(!categories || categories.length === 0) && (
                <p className="text-sm text-yellow-600">
                  Сначала создайте категории в разделе "Управление категориями"
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Описание *</Label>
            <Textarea
              id="description"
              {...register('description')}
              placeholder="Подробное описание товара (минимум 10 символов)"
              rows={4}
              className={errors.description ? 'border-red-500' : ''}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
            <p className="text-xs text-gray-500">
              Опишите материал, особенности, размерность и другие важные детали товара
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="status">Статус</Label>
            <Select
              value={watch('status')}
              onValueChange={(value) => setValue('status', value as any)}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ACTIVE">Активен</SelectItem>
                <SelectItem value="INACTIVE">Неактивен</SelectItem>
                <SelectItem value="DRAFT">Черновик</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Images */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Images className="w-5 h-5 mr-2" />
            Изображения
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* URL загрузка */}
            <div className="space-y-2">
              <Label>Добавить по URL</Label>
              <div className="flex space-x-2">
                <Input
                  placeholder="URL изображения"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault()
                      addImage()
                    }
                  }}
                />
                <Button type="button" onClick={addImage} variant="outline">
                  <Plus className="w-4 h-4 mr-2" />
                  Добавить
                </Button>
              </div>
            </div>

            {/* Файловая загрузка */}
            <div className="space-y-2">
              <Label>Загрузить с компьютера</Label>
              <div className="flex space-x-2">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                  id="file-upload"
                  disabled={isUploading}
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('file-upload')?.click()}
                  disabled={isUploading}
                  className="flex-1"
                >
                  {isUploading ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Upload className="w-4 h-4 mr-2" />
                  )}
                  {isUploading ? 'Загружается...' : 'Выбрать файлы'}
                </Button>
              </div>
              <p className="text-xs text-gray-500">
                Можно выбрать несколько изображений одновременно
              </p>
            </div>
          </div>

          {/* Sortable Image List */}
          <SortableImageList 
            images={imageUrls}
            onImagesChange={(newImages) => {
              setImageUrls(newImages)
              setValue('images', newImages)
            }}
            onRemoveImage={(index) => {
              const updatedImages = imageUrls.filter((_, i) => i !== index)
              setImageUrls(updatedImages)
              setValue('images', updatedImages)
            }}
            productName={watchedName || 'Товар'}
          />

          {errors.images && (
            <p className="text-sm text-red-600">{errors.images.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Variants */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <Palette className="w-5 h-5 mr-2" />
              Варианты товара
            </div>
            <div className="flex space-x-2">
              <Button 
                type="button" 
                onClick={() => setShowBulkGenerator(!showBulkGenerator)} 
                variant="outline" 
                size="sm"
                className="text-blue-600 border-blue-300"
              >
                <Package className="w-4 h-4 mr-2" />
                Генератор
              </Button>
              <Button 
                type="button" 
                onClick={generateAllSKUs} 
                variant="outline" 
                size="sm"
                className="text-purple-600 border-purple-300"
                title="Сгенерировать SKU для всех вариантов"
              >
                <Hash className="w-4 h-4 mr-2" />
                Генерировать все SKU
              </Button>
              <Button type="button" onClick={addVariant} variant="outline" size="sm">
                <Plus className="w-4 h-4 mr-2" />
                Добавить вариант
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Генератор вариантов */}
          {showBulkGenerator && (
            <VariantBulkGenerator
              onGenerate={handleBulkGenerate}
              productName={watchedName || 'Товар'}
            />
          )}
          
          {fields.map((field, index) => (
            <div key={field.id} className="border rounded-lg p-4 space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-medium">Вариант {index + 1}</h4>
                {fields.length > 1 && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeVariant(index)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="space-y-2">
                  <Label>Размер *</Label>
                  <Select
                    value={watchedVariants[index]?.size || ''}
                    onValueChange={(value) => setValue(`variants.${index}.size`, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Размер" />
                    </SelectTrigger>
                    <SelectContent>
                      {defaultSizes.map((size) => (
                        <SelectItem key={size} value={size}>
                          {size}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.variants?.[index]?.size && (
                    <p className="text-sm text-red-600">{errors.variants[index]?.size?.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Цвет *</Label>
                  <Select
                    value={watchedVariants[index]?.color || ''}
                    onValueChange={(value) => setValue(`variants.${index}.color`, value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Цвет" />
                    </SelectTrigger>
                    <SelectContent>
                      {defaultColors.map((color) => (
                        <SelectItem key={color} value={color}>
                          {color}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.variants?.[index]?.color && (
                    <p className="text-sm text-red-600">{errors.variants[index]?.color?.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Цена *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    min="0"
                    {...register(`variants.${index}.price`, { valueAsNumber: true })}
                    placeholder="0.00"
                  />
                  {errors.variants?.[index]?.price && (
                    <p className="text-sm text-red-600">{errors.variants[index]?.price?.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label>Остаток *</Label>
                  <Input
                    type="number"
                    min="0"
                    {...register(`variants.${index}.stock`, { valueAsNumber: true })}
                    placeholder="0"
                  />
                  {errors.variants?.[index]?.stock && (
                    <p className="text-sm text-red-600">{errors.variants[index]?.stock?.message}</p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label className="flex items-center justify-between">
                    <span>SKU (Артикул)</span>
                    <div className="flex space-x-1">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => generateSKU(index)}
                        className="h-6 w-6 p-0"
                        title="Сгенерировать SKU автоматически"
                      >
                        <Hash className="w-3 h-3" />
                      </Button>
                    </div>
                  </Label>
                  <Input
                    {...register(`variants.${index}.sku`)}
                    placeholder="Автоматически или введите вручную"
                    className={(() => {
                      const sku = watchedVariants[index]?.sku
                      if (!sku) return ''
                      const validation = validateSKU(sku)
                      return validation.isValid ? 'border-green-500' : 'border-red-500'
                    })()}
                  />
                  {(() => {
                    const sku = watchedVariants[index]?.sku
                    if (sku) {
                      const validation = validateSKU(sku)
                      if (!validation.isValid) {
                        return (
                          <div className="text-xs text-red-600">
                            {validation.errors.join(', ')}
                          </div>
                        )
                      } else {
                        return (
                          <div className="text-xs text-green-600">
                            ✓ SKU корректен
                          </div>
                        )
                      }
                    }
                    return null
                  })()}
                </div>
              </div>
            </div>
          ))}

          {errors.variants && (
            <p className="text-sm text-red-600">{errors.variants.message}</p>
          )}
        </CardContent>
      </Card>

      {/* Actions */}
      <div className="flex items-center justify-end space-x-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" disabled={isSubmitting || !isValid || categories.length === 0}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {product ? 'Обновить товар' : 'Создать товар'}
        </Button>
      </div>
    </form>
  )
}