'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { toast } from 'sonner'
import { Loader2, Send } from 'lucide-react'

const contactSchema = z.object({
  name: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  email: z.string().email('Введите корректный email'),
  phone: z.string().optional(),
  subject: z.string().min(5, 'Тема должна содержать минимум 5 символов'),
  message: z.string().min(10, 'Сообщение должно содержать минимум 10 символов'),
  contactMethod: z.enum(['email', 'phone'], {
    required_error: 'Выберите предпочтительный способ связи',
  }).optional(),
})

type ContactFormData = z.infer<typeof contactSchema>

const subjects = [
  'Вопрос о товаре',
  'Размеры и посадка',
  'Заказ и доставка',
  'Возврат и обмен',
  'Сотрудничество',
  'Другое'
]

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isValid },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    mode: 'onChange',
  })

  const onSubmit = async (data: ContactFormData) => {
    setIsSubmitting(true)

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(data),
      })

      if (!response.ok) {
        throw new Error('Ошибка при отправке сообщения')
      }

      toast.success('Сообщение отправлено!', {
        description: 'Мы свяжемся с вами в ближайшее время.',
      })

      reset()
    } catch (error) {
      console.error('Error sending message:', error)
      toast.error('Ошибка при отправке сообщения', {
        description: 'Попробуйте еще раз или свяжитесь с нами по телефону.',
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Send className="h-5 w-5 mr-2" />
          Напишите нам
        </CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Имя и Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Имя *</Label>
              <Input
                id="name"
                placeholder="Ваше имя"
                {...register('name')}
                error={errors.name?.message}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email *</Label>
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                {...register('email')}
                error={errors.email?.message}
              />
            </div>
          </div>

          {/* Телефон */}
          <div className="space-y-2">
            <Label htmlFor="phone">Телефон</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="+7 (900) 123-45-67"
              {...register('phone')}
              error={errors.phone?.message}
            />
          </div>

          {/* Тема */}
          <div className="space-y-2">
            <Label htmlFor="subject">Тема обращения *</Label>
            <select
              id="subject"
              {...register('subject')}
              className="w-full px-3 py-2 border border-input bg-background rounded-md text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <option value="">Выберите тему</option>
              {subjects.map((subject, index) => (
                <option key={index} value={subject}>
                  {subject}
                </option>
              ))}
            </select>
            {errors.subject && (
              <p className="text-sm text-red-500">{errors.subject.message}</p>
            )}
          </div>

          {/* Сообщение */}
          <div className="space-y-2">
            <Label htmlFor="message">Сообщение *</Label>
            <Textarea
              id="message"
              placeholder="Расскажите подробнее о вашем вопросе..."
              rows={5}
              {...register('message')}
            />
            {errors.message && (
              <p className="text-sm text-red-500">{errors.message.message}</p>
            )}
          </div>

          {/* Способ связи */}
          <div className="space-y-3">
            <Label>Предпочтительный способ связи</Label>
            <div className="flex space-x-6">
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="contact-email"
                  value="email"
                  {...register('contactMethod')}
                  className="w-4 h-4 text-primary bg-white border-gray-300 focus:ring-primary focus:ring-2"
                />
                <Label htmlFor="contact-email" className="font-normal">
                  Email
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="radio"
                  id="contact-phone"
                  value="phone"
                  {...register('contactMethod')}
                  className="w-4 h-4 text-primary bg-white border-gray-300 focus:ring-primary focus:ring-2"
                />
                <Label htmlFor="contact-phone" className="font-normal">
                  Телефон
                </Label>
              </div>
            </div>
          </div>

          {/* Кнопка отправки */}
          <Button
            type="submit"
            className="w-full"
            disabled={!isValid || isSubmitting}
          >
            {isSubmitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isSubmitting ? 'Отправляем...' : 'Отправить сообщение'}
          </Button>

          {/* Информация о конфиденциальности */}
          <p className="text-xs text-muted-foreground">
            Отправляя форму, вы соглашаетесь с{' '}
            <a href="/privacy" className="underline hover:no-underline">
              политикой конфиденциальности
            </a>{' '}
            и обработкой персональных данных.
          </p>
        </form>
      </CardContent>
    </Card>
  )
}