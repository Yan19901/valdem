'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { getAuthToken } from '@/lib/admin-auth'
import { toast } from 'sonner'
import { 
  Tag,
  Loader2
} from 'lucide-react'

const categorySchema = z.object({
  name: z.string().min(1, 'Название категории обязательно').max(100, 'Название не должно превышать 100 символов'),
  description: z.string().max(500, 'Описание не должно превышать 500 символов').optional()
})

type CategoryFormData = z.infer<typeof categorySchema>

interface Category {
  id: string
  name: string
  description: string
}

interface AdminCategoryFormProps {
  category?: Category
  onSuccess: () => void
  onCancel: () => void
}

export function AdminCategoryForm({ category, onSuccess, onCancel }: AdminCategoryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors, isValid }
  } = useForm<CategoryFormData>({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || '',
      description: category?.description || ''
    }
  })

  const onSubmit = async (data: CategoryFormData) => {
    setIsSubmitting(true)

    try {
      const token = getAuthToken()
      const url = category 
        ? `/api/admin/categories/${category.id}`
        : '/api/admin/categories'
      
      const method = category ? 'PUT' : 'POST'

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(data)
      })

      if (!response.ok) {
        const error = await response.json()
        throw new Error(error.error || 'Failed to save category')
      }

      toast.success(category ? 'Категория успешно обновлена' : 'Категория успешно создана')
      onSuccess()

    } catch (error) {
      console.error('Save category error:', error)
      toast.error(error instanceof Error ? error.message : 'Ошибка сохранения категории')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="name" className="flex items-center">
            <Tag className="w-4 h-4 mr-2" />
            Название категории *
          </Label>
          <Input
            id="name"
            {...register('name')}
            error={errors.name?.message}
            placeholder="Введите название категории"
            autoFocus
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="description">Описание</Label>
          <Textarea
            id="description"
            {...register('description')}
            placeholder="Краткое описание категории (необязательно)"
            rows={3}
            error={errors.description?.message}
          />
        </div>
      </div>

      <div className="flex items-center justify-end space-x-4 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Отмена
        </Button>
        <Button type="submit" disabled={!isValid || isSubmitting}>
          {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {category ? 'Обновить категорию' : 'Создать категорию'}
        </Button>
      </div>
    </form>
  )
}