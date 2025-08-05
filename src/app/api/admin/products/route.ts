import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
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

    return NextResponse.json({
      products,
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
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
    const data = await request.json()
    
    const {
      name,
      description,
      categoryId,
      images,
      variants,
      status = 'ACTIVE'
    } = data

    // Создаем продукт с вариантами
    const product = await prisma.product.create({
      data: {
        name,
        description,
        categoryId,
        images,
        status,
        variants: {
          create: variants.map((variant: any) => ({
            size: variant.size,
            color: variant.color,
            price: variant.price,
            stock: variant.stock,
            sku: variant.sku || `${name}-${variant.size}-${variant.color}`.replace(/\s+/g, '-').toLowerCase()
          }))
        }
      },
      include: {
        category: true,
        variants: true
      }
    })

    return NextResponse.json(product, { status: 201 })

  } catch (error) {
    console.error('Create product error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}