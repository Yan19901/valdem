'use client'

import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { useCheckoutStore } from '@/store/checkout'
import { contactSchema, type ContactFormData } from '@/lib/validation/checkout'

export function ContactForm() {
  const { formData, updateFormData, goToNextStep } = useCheckoutStore()

  const {
    register,
    handleSubmit,
    formState: { errors, isValid },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactSchema),
    defaultValues: {
      customerName: formData.customerName || '',
      customerEmail: formData.customerEmail || '',
      customerPhone: formData.customerPhone || '',
    },
    mode: 'onChange',
  })

  const onSubmit = (data: ContactFormData) => {
    updateFormData(data)
    goToNextStep()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Контактные данные</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="customerName">Полное имя *</Label>
            <Input
              id="customerName"
              placeholder="Введите ваше полное имя"
              {...register('customerName')}
              error={errors.customerName?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerEmail">Email *</Label>
            <Input
              id="customerEmail"
              type="email"
              placeholder="example@email.com"
              {...register('customerEmail')}
              error={errors.customerEmail?.message}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="customerPhone">Телефон *</Label>
            <Input
              id="customerPhone"
              placeholder="+7 (900) 123-45-67"
              {...register('customerPhone')}
              error={errors.customerPhone?.message}
            />
          </div>

          <div className="pt-4">
            <Button 
              type="submit" 
              className="w-full"
              disabled={!isValid}
            >
              Продолжить
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}