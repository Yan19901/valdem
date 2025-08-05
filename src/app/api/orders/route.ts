import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

const createOrderSchema = z.object({
  customerName: z.string().min(2),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(10),
  deliveryType: z.enum(['courier', 'pickup']),
  shippingAddress: z.string().optional(),
  shippingCity: z.string().optional(),
  shippingZip: z.string().optional(),
  shippingCountry: z.string().default('RU'),
  pickupPoint: z.string().optional(),
  paymentMethod: z.enum(['card', 'sbp', 'cash']),
  items: z.array(z.object({
    productId: z.string(),
    variantId: z.string(),
    quantity: z.number().positive(),
    unitPrice: z.number().positive(),
  })).min(1),
})

function generateOrderNumber(): string {
  const timestamp = Date.now().toString(36)
  const random = Math.random().toString(36).substr(2, 5)
  return `VD-${timestamp}-${random}`.toUpperCase()
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = createOrderSchema.parse(body)

    // Рассчитываем общую стоимость
    const subtotal = validatedData.items.reduce(
      (sum, item) => sum + (item.unitPrice * item.quantity), 
      0
    )
    
    // Стоимость доставки
    const deliveryPrice = validatedData.deliveryType === 'pickup' 
      ? 0 
      : subtotal >= 5000 
        ? 0 
        : 500
    
    const totalAmount = subtotal + deliveryPrice

    // Генерируем номер заказа
    const orderNumber = generateOrderNumber()

    // Создаем заказ в базе данных
    const order = await prisma.order.create({
      data: {
        orderNumber,
        status: 'PENDING',
        totalAmount,
        customerEmail: validatedData.customerEmail,
        customerName: validatedData.customerName,
        customerPhone: validatedData.customerPhone,
        shippingAddress: validatedData.deliveryType === 'courier' 
          ? validatedData.shippingAddress || ''
          : validatedData.pickupPoint || '',
        shippingCity: validatedData.shippingCity || 'Москва',
        shippingZip: validatedData.shippingZip || '',
        shippingCountry: validatedData.shippingCountry,
        orderItems: {
          create: validatedData.items.map(item => ({
            productId: item.productId,
            productVariantId: item.variantId,
            quantity: item.quantity,
            unitPrice: item.unitPrice,
            totalPrice: item.unitPrice * item.quantity,
          }))
        }
      },
      include: {
        orderItems: {
          include: {
            product: true,
            productVariant: true,
          }
        }
      }
    })

    // Отправляем email уведомления (заглушка)
    await sendOrderConfirmationEmail(order)

    return NextResponse.json({
      success: true,
      orderNumber: order.orderNumber,
      orderId: order.id,
      totalAmount: order.totalAmount,
    })

  } catch (error) {
    console.error('Error creating order:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Validation error', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Заглушка для отправки email
async function sendOrderConfirmationEmail(order: any) {
  console.log('📧 Sending order confirmation email...')
  console.log('Order:', {
    orderNumber: order.orderNumber,
    customerEmail: order.customerEmail,
    customerName: order.customerName,
    totalAmount: order.totalAmount,
    itemsCount: order.orderItems.length,
  })
  
  // Здесь будет интеграция с email сервисом (SendGrid, Nodemailer, etc.)
  // Пока что просто логируем
  
  console.log('✅ Order confirmation email sent successfully')
}