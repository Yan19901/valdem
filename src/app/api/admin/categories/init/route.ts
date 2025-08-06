import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

const defaultCategories = [
  {
    name: 'Платья',
    slug: 'platya',
    description: 'Элегантные платья для особых случаев и повседневной носки'
  },
  {
    name: 'Блузы и рубашки',
    slug: 'bluzy-i-rubashki',
    description: 'Стильные блузы и рубашки для офиса и отдыха'
  },
  {
    name: 'Юбки',
    slug: 'yubki',
    description: 'Юбки различных фасонов и длины'
  },
  {
    name: 'Брюки',
    slug: 'bryuki',
    description: 'Классические и повседневные брюки'
  },
  {
    name: 'Жакеты и пиджаки',
    slug: 'zhakety-i-pidzhaki',
    description: 'Деловые жакеты и стильные пиджаки'
  },
  {
    name: 'Кардиганы и свитеры',
    slug: 'kardigany-i-svitery',
    description: 'Теплые кардиганы и уютные свитеры'
  },
  {
    name: 'Верхняя одежда',
    slug: 'verhnyaya-odezhda',
    description: 'Пальто, куртки и другая верхняя одежда'
  },
  {
    name: 'Аксессуары',
    slug: 'aksessuary',
    description: 'Сумки, украшения и другие аксессуары'
  }
]

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }

    // Проверяем, есть ли уже категории
    const existingCategories = await prisma.category.count()
    
    if (existingCategories > 0) {
      return NextResponse.json({
        message: `Категории уже существуют (${existingCategories} шт.)`,
        count: existingCategories
      })
    }

    // Создаем базовые категории
    const createdCategories = await prisma.category.createMany({
      data: defaultCategories,
      skipDuplicates: true
    })

    return NextResponse.json({
      message: `Создано ${createdCategories.count} базовых категорий`,
      count: createdCategories.count,
      categories: defaultCategories.map(cat => cat.name)
    }, { status: 201 })

  } catch (error) {
    console.error('Init categories error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}