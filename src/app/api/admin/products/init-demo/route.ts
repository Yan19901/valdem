import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

const demoProducts = [
  {
    name: 'Элегантное черное платье',
    description: 'Классическое черное платье идеально подходит для особых случаев. Изготовлено из качественных материалов.',
    price: 12500,
    images: ['/images/heroslider/IMG_5926.jpg', '/images/heroslider/IMG_6064.jpg'],
    variants: [
      { size: 'S', color: 'Черный', stock: 5 },
      { size: 'M', color: 'Черный', stock: 3 },
      { size: 'L', color: 'Черный', stock: 2 }
    ]
  },
  {
    name: 'Летнее платье с принтом',
    description: 'Легкое летнее платье с ярким принтом. Идеально для отдыха и прогулок.',
    price: 8900,
    images: ['/images/heroslider/IMG_6320.jpg', '/images/heroslider/IMG_6390.jpg'],
    variants: [
      { size: 'XS', color: 'Мультиколор', stock: 4 },
      { size: 'S', color: 'Мультиколор', stock: 6 },
      { size: 'M', color: 'Мультиколор', stock: 3 }
    ]
  },
  {
    name: 'Деловая блуза',
    description: 'Стильная блуза для офиса и деловых встреч. Классический крой и качественная ткань.',
    price: 6500,
    images: ['/images/heroslider/IMG_6438.jpg', '/images/heroslider/IMG_6493.jpg'],
    variants: [
      { size: '42', color: 'Белый', stock: 8 },
      { size: '44', color: 'Белый', stock: 5 },
      { size: '46', color: 'Белый', stock: 3 }
    ]
  }
]

function mapSizeToEnum(size: string): string {
  const upperSize = size.toUpperCase()
  
  // Если это числовой размер, добавляем префикс
  if (/^\d+$/.test(size)) {
    return `SIZE_${size}`
  }
  
  // Для буквенных размеров возвращаем как есть
  return upperSize
}

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }

    // Получаем первую доступную категорию
    const category = await prisma.category.findFirst()
    
    if (!category) {
      return NextResponse.json(
        { error: 'No categories found. Please create categories first.' },
        { status: 400 }
      )
    }

    // Проверяем, есть ли уже товары
    const existingProducts = await prisma.product.count()
    if (existingProducts > 0) {
      return NextResponse.json({
        message: `Demo products already exist (${existingProducts} products)`
      })
    }

    const createdProducts = []

    for (const productData of demoProducts) {
      const slug = productData.name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
      
      const product = await prisma.product.create({
        data: {
          name: productData.name,
          slug,
          description: productData.description,
          price: productData.price,
          categoryId: category.id,
          status: 'ACTIVE',
          images: {
            create: productData.images.map((url, index) => ({
              url,
              alt: productData.name,
              isPrimary: index === 0,
              order: index
            }))
          },
          variants: {
            create: productData.variants.map((variant, index) => ({
              size: mapSizeToEnum(variant.size),
              color: variant.color,
              stock: variant.stock,
              sku: `${slug}-${variant.size}-${variant.color}`.replace(/\s+/g, '-').toLowerCase()
            }))
          }
        },
        include: {
          images: true,
          variants: true
        }
      })

      createdProducts.push(product)
    }

    return NextResponse.json({
      message: `Created ${createdProducts.length} demo products`,
      products: createdProducts.map(p => ({
        id: p.id,
        name: p.name,
        images: p.images.length,
        variants: p.variants.length
      }))
    }, { status: 201 })

  } catch (error) {
    console.error('Create demo products error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}