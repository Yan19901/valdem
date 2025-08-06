import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

function mapSizeToEnum(size: string): string {
  if (!size || typeof size !== 'string') {
    throw new Error(`Invalid size: ${size}`)
  }
  
  const upperSize = size.toUpperCase()
  
  // Если это числовой размер, добавляем префикс
  if (/^\d+$/.test(size)) {
    return `SIZE_${size}`
  }
  
  // Список допустимых буквенных размеров
  const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  if (validSizes.includes(upperSize)) {
    return upperSize
  }
  
  throw new Error(`Unsupported size: ${size}`)
}

export async function GET(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '10')
    const search = searchParams.get('search') || ''
    const category = searchParams.get('category') || ''
    const status = searchParams.get('status') || ''
    const filter = searchParams.get('filter') || ''

    const skip = (page - 1) * limit

    const where: Record<string, any> = {}

    // Поиск по названию
    if (search) {
      where.name = {
        contains: search,
        mode: 'insensitive'
      }
    }

    // Фильтр по категории
    if (category) {
      where.categoryId = category
    }

    // Фильтр по статусу
    if (status) {
      where.status = status
    }

    // Специальные фильтры
    if (filter === 'low-stock') {
      where.variants = {
        some: {
          stock: { lte: 5, gt: 0 }
        }
      }
    } else if (filter === 'out-of-stock') {
      where.variants = {
        every: {
          stock: 0
        }
      }
    }

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: true,
          variants: true,
          images: true,
          _count: {
            select: {
              variants: true
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit
      }),
      prisma.product.count({ where })
    ])

    const totalPages = Math.ceil(total / limit)

    // Преобразуем данные для совместимости с фронтендом
    const transformedProducts = products.map(product => ({
      ...product,
      images: product.images.map(img => img.url), // Преобразуем массив объектов в массив URL
      variants: product.variants.map(variant => ({
        ...variant,
        price: Number(product.price), // Добавляем цену из продукта
        size: variant.size.startsWith('SIZE_') ? variant.size.replace('SIZE_', '') : variant.size
      }))
    }))

    return NextResponse.json({
      products: transformedProducts,
      pagination: {
        total,
        pages: totalPages,
        current: page,
        limit
      }
    })

  } catch (error) {
    console.error('Admin products error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }
    const data = await request.json()
    console.log('Received product data:', JSON.stringify(data, null, 2))
    
    const {
      name,
      description,
      categoryId,
      images,
      variants,
      status = 'ACTIVE'
    } = data

    // Валидация обязательных полей
    if (!name || !description || !categoryId) {
      return NextResponse.json(
        { error: 'Missing required fields: name, description, categoryId' },
        { status: 400 }
      )
    }

    if (!variants || !Array.isArray(variants) || variants.length === 0) {
      return NextResponse.json(
        { error: 'At least one variant is required' },
        { status: 400 }
      )
    }

    if (!images || !Array.isArray(images) || images.length === 0) {
      return NextResponse.json(
        { error: 'At least one image is required' },
        { status: 400 }
      )
    }

    // Валидация вариантов
    for (const variant of variants) {
      if (!variant.size || !variant.color || variant.price === undefined || variant.stock === undefined) {
        return NextResponse.json(
          { error: 'Each variant must have size, color, price, and stock' },
          { status: 400 }
        )
      }
    }

    // Генерируем slug
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    
    // Берем первую цену из вариантов или устанавливаем 0
    const price = variants && variants.length > 0 ? variants[0].price : 0

    // Создаем продукт
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        description,
        categoryId,
        price,
        status,
        images: {
          create: images.map((url: string, index: number) => ({
            url,
            alt: name,
            isPrimary: index === 0,
            order: index
          }))
        },
        variants: {
          create: variants.map((variant: any) => ({
            size: mapSizeToEnum(variant.size),
            color: variant.color,
            stock: variant.stock,
            sku: variant.sku || `${name}-${variant.size}-${variant.color}`.replace(/\s+/g, '-').toLowerCase()
          }))
        }
      },
      include: {
        category: true,
        variants: true,
        images: true
      }
    })

    return NextResponse.json(product, { status: 201 })

  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}