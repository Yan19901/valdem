'use client'

import { useForm, Controller } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { useCheckoutStore } from '@/store/checkout'
import { paymentSchema, type PaymentFormData } from '@/lib/validation/checkout'
import { CreditCard, Smartphone, Banknote } from 'lucide-react'

const paymentOptions = [
  {
    id: 'card',
    title: 'Банковская карта',
    description: 'Visa, MasterCard, МИР',
    icon: CreditCard,
  },
  {
    id: 'sbp',
    title: 'Система быстрых платежей',
    description: 'Оплата через СБП',
    icon: Smartphone,
  },
  {
    id: 'cash',
    title: 'Наличные при получении',
    description: 'Оплата курьеру или в шоуруме',
    icon: Banknote,
  },
] as const

export function PaymentMethods() {
  const { formData, updateFormData, goToNextStep, goToPreviousStep } = useCheckoutStore()

  const {
    register,
    handleSubmit,
    control,
    watch,
    formState: { errors, isValid },
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
    defaultValues: {
      paymentMethod: formData.paymentMethod || 'card',
      cardNumber: formData.cardNumber || '',
      cardExpiry: formData.cardExpiry || '',
      cardCvc: formData.cardCvc || '',
      cardHolder: formData.cardHolder || '',
    },
    mode: 'onChange',
  })

  const paymentMethod = watch('paymentMethod')

  const onSubmit = (data: PaymentFormData) => {
    updateFormData(data)
    goToNextStep()
  }

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '')
    const matches = v.match(/\d{4,16}/g)
    const match = matches && matches[0] || ''
    const parts = []
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4))
    }
    if (parts.length) {
      return parts.join(' ')
    } else {
      return v
    }
  }

  const formatCardExpiry = (value: string) => {
    const v = value.replace(/\D/g, '')
    if (v.length >= 2) {
      return `${v.substring(0, 2)}/${v.substring(2, 4)}`
    }
    return v
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Способ оплаты</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <Controller
            name="paymentMethod"
            control={control}
            render={({ field }) => (
              <RadioGroup value={field.value} onValueChange={field.onChange}>
                <div className="space-y-4">
                  {paymentOptions.map((option) => {
                    const Icon = option.icon
                    const isDisabled = option.id === 'cash' && formData.deliveryType === 'pickup'
                    
                    return (
                      <Label
                        key={option.id}
                        htmlFor={option.id}
                        className={`flex items-center space-x-3 border rounded-lg p-4 cursor-pointer hover:bg-muted/50 transition-colors ${
                          isDisabled ? 'opacity-50 cursor-not-allowed' : ''
                        }`}
                      >
                        <RadioGroupItem 
                          value={option.id} 
                          id={option.id}
                          disabled={isDisabled}
                        />
                        <Icon className="h-5 w-5 text-muted-foreground" />
                        <div className="flex-1">
                          <h3 className="font-medium">{option.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            {option.description}
                            {isDisabled && ' (недоступно при самовывозе)'}
                          </p>
                        </div>
                      </Label>
                    )
                  })}
                </div>
              </RadioGroup>
            )}
          />

          {paymentMethod === 'card' && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <h3 className="font-medium">Данные банковской карты</h3>
              
              <div className="space-y-2">
                <Label htmlFor="cardNumber">Номер карты *</Label>
                <Controller
                  name="cardNumber"
                  control={control}
                  render={({ field }) => (
                    <Input
                      id="cardNumber"
                      placeholder="1234 5678 9012 3456"
                      value={field.value}
                      onChange={(e) => field.onChange(formatCardNumber(e.target.value))}
                      error={errors.cardNumber?.message}
                      maxLength={19}
                    />
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="cardExpiry">Срок действия *</Label>
                  <Controller
                    name="cardExpiry"
                    control={control}
                    render={({ field }) => (
                      <Input
                        id="cardExpiry"
                        placeholder="MM/YY"
                        value={field.value}
                        onChange={(e) => field.onChange(formatCardExpiry(e.target.value))}
                        error={errors.cardExpiry?.message}
                        maxLength={5}
                      />
                    )}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="cardCvc">CVC *</Label>
                  <Input
                    id="cardCvc"
                    placeholder="123"
                    {...register('cardCvc')}
                    error={errors.cardCvc?.message}
                    maxLength={4}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="cardHolder">Имя держателя карты *</Label>
                <Input
                  id="cardHolder"
                  placeholder="IVAN PETROV"
                  {...register('cardHolder')}
                  error={errors.cardHolder?.message}
                  style={{ textTransform: 'uppercase' }}
                />
              </div>

              <div className="text-sm text-muted-foreground p-3 bg-blue-50 rounded-lg">
                <p>🔒 Ваши платежные данные защищены SSL-шифрованием</p>
              </div>
            </div>
          )}

          {paymentMethod === 'sbp' && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <div className="flex items-center space-x-3">
                <Smartphone className="h-8 w-8 text-blue-500" />
                <div>
                  <h3 className="font-medium">Оплата через СБП</h3>
                  <p className="text-sm text-muted-foreground">
                    После оформления заказа вы получите QR-код для оплаты
                  </p>
                </div>
              </div>
            </div>
          )}

          {paymentMethod === 'cash' && (
            <div className="space-y-4 p-4 border rounded-lg bg-muted/20">
              <div className="flex items-center space-x-3">
                <Banknote className="h-8 w-8 text-green-500" />
                <div>
                  <h3 className="font-medium">Оплата наличными</h3>
                  <p className="text-sm text-muted-foreground">
                    {formData.deliveryType === 'courier' 
                      ? 'Оплата курьеру при получении заказа'
                      : 'Оплата в шоуруме при получении заказа'
                    }
                  </p>
                </div>
              </div>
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