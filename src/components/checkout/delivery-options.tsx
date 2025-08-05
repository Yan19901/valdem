'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useCheckoutStore } from '@/store/checkout'
import { shippingSchema, type ShippingFormData } from '@/lib/validation/checkout'
import { Truck, MapPin } from 'lucide-react'

const deliveryOptions = [
  {
    id: 'courier',
    title: 'Курьерская доставка',
    description: 'Доставка по Москве в течение 1-2 дней',
    price: 500,
    icon: Truck,
  },
  {
    id: 'pickup',
    title: 'Самовывоз из шоурума',
    description: 'Бесплатный самовывоз из нашего шоурума',
    price: 0,
    icon: MapPin,
  },
] as const

const pickupPoints = [
  {
    id: 'showroom-1',
    title: 'Шоурум на Тверской',
    address: 'ул. Тверская, д. 12, стр. 1',
    hours: 'Пн-Вс: 10:00-22:00',
  },
  {
    id: 'showroom-2', 
    title: 'Шоурум в ЦДМ',
    address: 'Театральный проезд, д. 5/1',
    hours: 'Пн-Вс: 10:00-22:00',
  },
]

export function DeliveryOptions() {
  const { formData, updateFormData, goToNextStep, goToPreviousStep } = useCheckoutStore()

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm<ShippingFormData>({
    resolver: zodResolver(shippingSchema),
    defaultValues: {
      deliveryType: formData.deliveryType || 'courier',
      shippingAddress: formData.shippingAddress || '',
      shippingCity: formData.shippingCity || 'Москва',
      shippingZip: formData.shippingZip || '',
      shippingCountry: formData.shippingCountry || 'RU',
      pickupPoint: formData.pickupPoint || '',
    },
    mode: 'onChange',
  })

  const deliveryType = watch('deliveryType')

  const onSubmit = (data: ShippingFormData) => {
    updateFormData(data)
    goToNextStep()
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Способ доставки</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Controller
            name="deliveryType"
            control={control}
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange}>
                <div className="space-y-4">
                  {deliveryOptions.map((option) => {
                    const Icon = option.icon
                    return (
                      <Label
                        key={option.id}
                        htmlFor={option.id}
                        className="flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors"
                      >
                        <RadioGroupItem value={option.id} id={option.id} />
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h3 className="font-medium">{option.title}</h3>
                            <span className="font-medium">
                              {option.price === 0 ? 'Бесплатно' : `${option.price} ₽`}
                            </span>
                          </div>
                          <p className="text-sm text-muted-foreground">{option.description}</p>
                        </div>
                      </Label>
                    )
                  })}
                </div>
              </RadioGroup>
            )}
          />

          {deliveryType === 'courier' && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <h3 className="font-medium">Адрес доставки</h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="shippingCity">Город *</Label>
                  <Input
                    id="shippingCity"
                    placeholder="Москва"
                    {...register('shippingCity')}
                    error={errors.shippingCity?.message}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="shippingZip">Почтовый индекс *</Label>
                  <Input
                    id="shippingZip"
                    placeholder="123456"
                    {...register('shippingZip')}
                    error={errors.shippingZip?.message}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="shippingAddress">Адрес *</Label>
                <Input
                  id="shippingAddress"
                  placeholder="Улица, дом, квартира"
                  {...register('shippingAddress')}
                  error={errors.shippingAddress?.message}
                />
              </div>
            </div>
          )}

          {deliveryType === 'pickup' && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <h3 className="font-medium">Выберите точку самовывоза</h3>
              
              <Controller
                name="pickupPoint"
                control={control}
                render={({ field }) => (
                  <RadioGroup value={field.value} onValueChange={field.onChange}>
                    <div className="space-y-3">
                      {pickupPoints.map((point) => (
                        <Label
                          key={point.id}
                          htmlFor={point.id}
                          className="flex items-start space-x-3 border rounded-lg p-3 cursor-pointer hover:bg-muted/50 transition-colors"
                        >
                          <RadioGroupItem value={point.id} id={point.id} className="mt-1" />
                          <div className="flex-1">
                            <h4 className="font-medium">{point.title}</h4>
                            <p className="text-sm text-muted-foreground">{point.address}</p>
                            <p className="text-sm text-muted-foreground">{point.hours}</p>
                          </div>
                        </Label>
                      ))}
                    </div>
                  </RadioGroup>
                )}
              />
            </div>
          )}

          <div className="flex space-x-4 pt-4">
            <Button 
              type="button"
              variant="outline"
              onClick={goToPreviousStep}
              className="flex-1"
            >
              Назад
            </Button>
            <Button 
              type="submit"
              className="flex-1"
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