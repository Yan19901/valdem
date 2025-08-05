import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'

const contactSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().optional(),
  subject: z.string().min(5),
  message: z.string().min(10),
  contactMethod: z.enum(['email', 'phone']).optional(),
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const validatedData = contactSchema.parse(body)

    // Логируем обращение (в реальном проекте сохраняем в БД)
    console.log('📧 New contact form submission:')
    console.log('Name:', validatedData.name)
    console.log('Email:', validatedData.email)
    console.log('Phone:', validatedData.phone || 'Not provided')
    console.log('Subject:', validatedData.subject)
    console.log('Message:', validatedData.message)
    console.log('Preferred contact method:', validatedData.contactMethod || 'Not specified')
    console.log('Timestamp:', new Date().toISOString())

    // Здесь можно добавить:
    // 1. Сохранение в базу данных
    // 2. Отправку email уведомлений
    // 3. Интеграцию с CRM системами
    // 4. Отправку в Slack/Telegram

    // Имитация отправки email
    await sendNotificationEmail(validatedData)

    return NextResponse.json({
      success: true,
      message: 'Сообщение успешно отправлено'
    })

  } catch (error) {
    console.error('Contact form error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          error: 'Validation error', 
          details: error.errors 
        },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// Заглушка для отправки email уведомлений
async function sendNotificationEmail(data: any) {
  // Имитация задержки отправки email
  await new Promise(resolve => setTimeout(resolve, 500))
  
  console.log('✅ Email notification sent to admin')
  console.log('✅ Auto-reply sent to customer:', data.email)
  
  // В реальном проекте здесь будет:
  // - Отправка email администратору с деталями обращения
  // - Отправка автоответа клиенту с подтверждением получения
  // - Возможно, добавление в очередь для обработки менеджером
}