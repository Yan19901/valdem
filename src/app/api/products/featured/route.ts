import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const limit = parseInt(searchParams.get('limit') || '8')
    const type = searchParams.get('type') || 'popular' // popular, new, trending

    let orderBy: any = { createdAt: 'desc' }
    
    // Разные стратегии сортировки для разных типов
    if (type === 'popular') {
      // Популярные товары - можно сортировать по количеству заказов
      orderBy = { createdAt: 'desc' } // Пока по дате, позже можно добавить счетчик заказов
    } else if (type === 'new') {
      orderBy = { createdAt: 'desc' }
    } else if (type === 'trending') {
      orderBy = { updatedAt: 'desc' }
    }

    const products = await prisma.product.findMany({
      where: {
        status: 'ACTIVE'
      },
      include: {
        category: {
          select: {
            id: true,
            name: true
          }
        },
        variants: {
          select: {
            id: true,
            size: true,
            color: true,
            stock: true
          }
        },
        images: {
          select: {
            url: true,
            alt: true,
            isPrimary: true
          },
          orderBy: {
            order: 'asc'
          }
        }
      },
      orderBy,
      take: limit
    })

    // Преобразуем данные для фронтенда
    const transformedProducts = products.map(product => {
      const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
      const price = Number(product.price)
      
      return {
        id: product.id,
        name: product.name,
        description: product.description,
        images: product.images.map(img => img.url),
        category: product.category,
        price: {
          min: price,
          max: price,
          formatted: new Intl.NumberFormat('ru-RU', {
            style: 'currency',
            currency: 'RUB',
            minimumFractionDigits: 0,
          }).format(price)
        },
        inStock: totalStock > 0,
        variants: product.variants,
        createdAt: product.createdAt
      }
    })

    return NextResponse.json({
      products: transformedProducts,
      total: transformedProducts.length,
      type
    })

  } catch (error) {
    console.error('Featured products error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}