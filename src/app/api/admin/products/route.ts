import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

function mapSizeToEnum(size: string): string {
  if (!size || typeof size !== 'string') {
    console.error(`Invalid size input:`, { size, type: typeof size })
    throw new Error(`Invalid size: ${size}`)
  }
  
  const upperSize = size.toUpperCase()
  console.log(`Mapping size "${size}" (upper: "${upperSize}")`)
  
  // Если это числовой размер, добавляем префикс
  if (/^\d+$/.test(size)) {
    const result = `SIZE_${size}`
    console.log(`Mapped numeric size to: ${result}`)
    return result
  }
  
  // Список допустимых буквенных размеров
  const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  if (validSizes.includes(upperSize)) {
    console.log(`Mapped letter size to: ${upperSize}`)
    return upperSize
  }
  
  console.error(`Unsupported size: "${size}". Valid sizes:`, validSizes)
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

    // Поиск по названию и артикулу
    if (search) {
      where.OR = [
        {
          name: {
            contains: search,
            mode: 'insensitive'
          }
        },
        {
          variants: {
            some: {
              sku: {
                contains: search,
                mode: 'insensitive'
              }
            }
          }
        }
      ]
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
        price: Number(variant.price), // Цена берется из варианта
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
    console.log('Request headers:', Object.fromEntries(request.headers.entries()))
    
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
    for (let i = 0; i < variants.length; i++) {
      const variant = variants[i]
      console.log(`Validating variant ${i}:`, variant)
      
      if (!variant.size || !variant.color) {
        return NextResponse.json(
          { error: `Variant ${i + 1}: Size and color are required` },
          { status: 400 }
        )
      }
      
      if (variant.price === undefined || variant.price === null || isNaN(Number(variant.price))) {
        return NextResponse.json(
          { error: `Variant ${i + 1}: Valid price is required` },
          { status: 400 }
        )
      }
      
      if (variant.stock === undefined || variant.stock === null || isNaN(Number(variant.stock))) {
        return NextResponse.json(
          { error: `Variant ${i + 1}: Valid stock is required` },
          { status: 400 }
        )
      }
    }

    // Генерируем уникальный slug
    const baseSlug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    let slug = baseSlug
    let counter = 1
    
    // Проверяем уникальность slug
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`
      counter++
    }
    
    console.log(`Generated unique slug: ${slug}`)
    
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
          create: variants.map((variant: any, index: number) => {
            console.log(`Creating variant ${index}:`, variant)
            const mappedSize = mapSizeToEnum(variant.size)
            console.log(`Mapped size "${variant.size}" to "${mappedSize}"`)
            
            return {
              size: mappedSize,
              color: variant.color,
              price: Number(variant.price),
              stock: Number(variant.stock),
              sku: variant.sku || `${name}-${variant.size}-${variant.color}`.replace(/\s+/g, '-').toLowerCase()
            }
          })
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
    console.error('Error details:', {
      message: error?.message,
      stack: error?.stack,
      name: error?.name,
      code: error?.code
    })
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error?.message || 'Unknown error',
        code: error?.code || 'UNKNOWN_ERROR'
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}