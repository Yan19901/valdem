import { z } from 'zod'

export const contactSchema = z.object({
  customerName: z.string().min(2, 'Имя должно содержать минимум 2 символа'),
  customerEmail: z.string().email('Введите корректный email'),
  customerPhone: z.string().min(10, 'Введите корректный номер телефона').regex(/^\+?[0-9\s\-\(\)]+$/, 'Некорректный формат номера телефона'),
})

export const shippingSchema = z.object({
  deliveryType: z.enum(['courier', 'pickup'], {
    required_error: 'Выберите способ доставки',
  }),
  shippingAddress: z.string().min(10, 'Введите полный адрес').optional(),
  shippingCity: z.string().min(2, 'Введите город').optional(),
  shippingZip: z.string().min(6, 'Введите почтовый индекс').optional(),
  shippingCountry: z.string().default('RU'),
  pickupPoint: z.string().optional(),
}).refine((data) => {
  if (data.deliveryType === 'courier') {
    return data.shippingAddress && data.shippingCity && data.shippingZip
  }
  if (data.deliveryType === 'pickup') {
    return data.pickupPoint
  }
  return true
}, {
  message: 'Заполните все обязательные поля',
  path: ['shippingAddress'],
})

export const paymentSchema = z.object({
  paymentMethod: z.enum(['card', 'sbp', 'cash'], {
    required_error: 'Выберите способ оплаты',
  }),
  cardNumber: z.string().optional(),
  cardExpiry: z.string().optional(),
  cardCvc: z.string().optional(),
  cardHolder: z.string().optional(),
}).refine((data) => {
  if (data.paymentMethod === 'card') {
    return data.cardNumber && data.cardExpiry && data.cardCvc && data.cardHolder
  }
  return true
}, {
  message: 'Заполните данные карты',
  path: ['cardNumber'],
})

export const checkoutSchema = contactSchema.merge(shippingSchema).merge(paymentSchema)

export type ContactFormData = z.infer<typeof contactSchema>
export type ShippingFormData = z.infer<typeof shippingSchema>
export type PaymentFormData = z.infer<typeof paymentSchema>
export type CheckoutFormData = z.infer<typeof checkoutSchema>