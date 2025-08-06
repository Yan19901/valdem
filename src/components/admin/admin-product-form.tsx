'use client'

import { useState } from 'react'
import { useForm, useFieldArray } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { getAuthToken } from '@/lib/admin-auth'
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
  Hash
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

  // Отладка
  console.log('AdminProductForm categories:', categories)

  const {
    register,
    handleSubmit,
    control,
    watch,
    setValue,
    formState: { errors, isValid }
  } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      name: product?.name || '',
      description: product?.description || '',
      categoryId: product?.categoryId || '',
      images: product?.images || [],
      variants: product?.variants?.map(v => ({
        size: v.size,
        color: v.color,
        price: v.price,
        stock: v.stock,
        sku: v.sku
      })) || [{ size: '', color: '', price: 0, stock: 0, sku: '' }],
      status: (product?.status as any) || 'ACTIVE'
    }
  })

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

  const generateSKU = (index: number) => {
    const variant = watchedVariants[index]
    if (watchedName && variant.size && variant.color) {
      const sku = `${watchedName}-${variant.size}-${variant.color}`
        .replace(/\s+/g, '-')
        .toLowerCase()
        .replace(/[^a-z0-9-]/g, '')
      setValue(`variants.${index}.sku`, sku)
    }
  }

  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true)

    try {
      console.log('Submitting product data:', data)
      
      const token = getAuthToken()
      const url = product 
        ? `/api/admin/products/${product.id}`
        : '/api/admin/products'
      
      const method = product ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }))
        console.error('API Error:', response.status, errorData)
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to save product`)
      }

      toast.success(product ? 'Товар успешно обновлен' : 'Товар успешно создан')
      onSuccess()

    } catch (error) {
      console.error('Save product error:', error)
      toast.error(`Ошибка сохранения товара: ${error.message}`)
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
              placeholder="Подробное описание товара"
              rows={4}
            />
            {errors.description && (
              <p className="text-sm text-red-600">{errors.description.message}</p>
            )}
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
            <Upload className="w-5 h-5 mr-2" />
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

          {imageUrls.length > 0 && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {imageUrls.map((url, index) => (
                <div key={index} className="relative">
                  <img
                    src={url}
                    alt={`Product image ${index + 1}`}
                    className="w-full h-24 object-cover rounded border"
                  />
                  <Button
                    type="button"
                    variant="destructive"
                    size="sm"
                    className="absolute -top-2 -right-2 h-6 w-6 rounded-full p-0"
                    onClick={() => removeImage(index)}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}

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
            <Button type="button" onClick={addVariant} variant="outline" size="sm">
              <Plus className="w-4 h-4 mr-2" />
              Добавить вариант
            </Button>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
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
                  <Label className="flex items-center">
                    SKU
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => generateSKU(index)}
                      className="ml-2 h-6 w-6 p-0"
                    >
                      <Hash className="w-3 h-3" />
                    </Button>
                  </Label>
                  <Input
                    {...register(`variants.${index}.sku`)}
                    placeholder="Артикул"
                  />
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
        <Button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {product ? 'Обновить товар' : 'Создать товар'}
        </Button>
      </div>
    </form>
  )
}