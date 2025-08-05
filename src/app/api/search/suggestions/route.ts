import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const query = searchParams.get('q')

    if (!query || query.trim().length < 2) {
      return NextResponse.json({ suggestions: [] })
    }

    const searchTerm = query.trim().toLowerCase()

    // Поиск по товарам
    const productSuggestions = await prisma.product.findMany({
      where: {
        AND: [
          { status: 'ACTIVE' },
          {
            OR: [
              {
                name: {
                  contains: searchTerm,
                  mode: 'insensitive'
                }
              },
              {
                description: {
                  contains: searchTerm, 
                  mode: 'insensitive'
                }
              }
            ]
          }
        ]
      },
      select: {
        id: true,
        name: true,
        _count: {
          select: {
            variants: {
              where: {
                stock: {
                  gt: 0
                }
              }
            }
          }
        }
      },
      take: 5
    })

    // Поиск по категориям
    const categorySuggestions = await prisma.category.findMany({
      where: {
        name: {
          contains: searchTerm,
          mode: 'insensitive'
        }
      },
      select: {
        id: true,
        name: true,
        slug: true,
        _count: {
          select: {
            products: {
              where: {
                status: 'ACTIVE'
              }
            }
          }
        }
      },
      take: 3
    })

    // Поиск по материалам
    const materialSuggestions = await prisma.product.groupBy({
      by: ['material'],
      where: {
        AND: [
          { status: 'ACTIVE' },
          { material: { not: null } },
          {
            material: {
              contains: searchTerm,
              mode: 'insensitive'
            }
          }
        ]
      },
      _count: {
        material: true
      },
      take: 3
    })

    // Формируем список подсказок
    const suggestions = [
      // Товары
      ...productSuggestions.map(product => ({
        id: `product-${product.id}`,
        text: product.name,
        type: 'product' as const,
        count: product._count.variants
      })),
      
      // Категории
      ...categorySuggestions.map(category => ({
        id: `category-${category.id}`,
        text: category.name,
        type: 'category' as const,
        count: category._count.products
      })),
      
      // Материалы
      ...materialSuggestions.map(material => ({
        id: `material-${material.material}`,
        text: `${material.material}`,
        type: 'material' as const,
        count: material._count.material
      }))
    ]

    // Сортируем по релевантности
    suggestions.sort((a, b) => {
      // Точные совпадения в начале
      const aExact = a.text.toLowerCase() === searchTerm
      const bExact = b.text.toLowerCase() === searchTerm
      if (aExact && !bExact) return -1
      if (!aExact && bExact) return 1
      
      // Затем по количеству результатов
      return (b.count || 0) - (a.count || 0)
    })

    return NextResponse.json({
      suggestions: suggestions.slice(0, 8)
    })

  } catch (error) {
    console.error('Suggestions error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}