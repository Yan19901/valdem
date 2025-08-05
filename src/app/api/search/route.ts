import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { z } from 'zod'

const prisma = new PrismaClient()

const searchSchema = z.object({
  q: z.string().optional(),
  category: z.string().optional(),
  minPrice: z.coerce.number().optional(),
  maxPrice: z.coerce.number().optional(),
  sizes: z.union([z.string(), z.array(z.string())]).optional(),
  colors: z.union([z.string(), z.array(z.string())]).optional(),
  materials: z.union([z.string(), z.array(z.string())]).optional(),
  page: z.coerce.number().min(1).default(1),
  limit: z.coerce.number().min(1).max(50).default(20),
})

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const params = Object.fromEntries(searchParams.entries())
    
    // Парсим массивы из query параметров
    if (params.sizes && typeof params.sizes === 'string') {
      params.sizes = params.sizes.split(',')
    }
    if (params.colors && typeof params.colors === 'string') {
      params.colors = params.colors.split(',')
    }
    if (params.materials && typeof params.materials === 'string') {
      params.materials = params.materials.split(',')
    }

    const validatedParams = searchSchema.parse(params)
    
    const {
      q,
      category,
      minPrice,
      maxPrice,
      sizes,
      colors,
      materials,
      page,
      limit
    } = validatedParams

    const skip = (page - 1) * limit

    // Базовые условия для поиска
    const where: any = {
      status: 'ACTIVE'
    }

    // Полнотекстовый поиск
    if (q && q.trim()) {
      const searchTerms = q.trim().split(' ').filter(term => term.length > 0)
      
      // Пытаемся использовать полнотекстовый поиск MySQL, если доступен
      try {
        // Для полнотекстового поиска MySQL используем специальный синтаксис
        where.OR = [
          // Полнотекстовый поиск (если индексы настроены)
          {
            name: {
              search: q
            }
          },
          // Fallback на обычный поиск
          {
            name: {
              contains: q,
              mode: 'insensitive'
            }
          },
          // Поиск по описанию
          {
            description: {
              contains: q,
              mode: 'insensitive'
            }
          },
          // Поиск по материалу
          {
            material: {
              contains: q,
              mode: 'insensitive'
            }
          },
          // Поиск по составу
          {
            composition: {
              contains: q,
              mode: 'insensitive'
            }
          },
          // Поиск по категории
          {
            category: {
              name: {
                contains: q,
                mode: 'insensitive'
              }
            }
          },
          // Поиск по отдельным словам
          ...searchTerms.map(term => ({
            OR: [
              { name: { contains: term, mode: 'insensitive' } },
              { description: { contains: term, mode: 'insensitive' } },
              { material: { contains: term, mode: 'insensitive' } },
              { category: { name: { contains: term, mode: 'insensitive' } } }
            ]
          }))
        ]
      } catch (error) {
        // Fallback на обычный поиск при ошибке полнотекстового поиска
        where.OR = [
          {
            name: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            description: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            material: {
              contains: q,
              mode: 'insensitive'
            }
          },
          {
            category: {
              name: {
                contains: q,
                mode: 'insensitive'
              }
            }
          }
        ]
      }
    }

    // Фильтр по категории
    if (category) {
      where.category = {
        slug: category
      }
    }

    // Фильтр по цене
    if (minPrice !== undefined || maxPrice !== undefined) {
      where.price = {}
      if (minPrice !== undefined) {
        where.price.gte = minPrice
      }
      if (maxPrice !== undefined) {
        where.price.lte = maxPrice
      }
    }

    // Фильтры по вариантам товара
    const variantFilters: any = {}
    
    if (sizes && Array.isArray(sizes) && sizes.length > 0) {
      variantFilters.size = {
        in: sizes
      }
    }

    if (colors && Array.isArray(colors) && colors.length > 0) {
      variantFilters.color = {
        in: colors
      }
    }

    if (Object.keys(variantFilters).length > 0) {
      where.variants = {
        some: {
          ...variantFilters,
          stock: {
            gt: 0
          }
        }
      }
    }

    // Фильтр по материалам
    if (materials && Array.isArray(materials) && materials.length > 0) {
      where.material = {
        in: materials
      }
    }

    // Выполняем поиск
    const [products, totalCount] = await Promise.all([
      prisma.product.findMany({
        where,
        include: {
          category: {
            select: {
              name: true,
              slug: true
            }
          },
          images: {
            select: {
              url: true,
              alt: true,
              isPrimary: true
            },
            orderBy: [
              { isPrimary: 'desc' },
              { order: 'asc' }
            ]
          },
          variants: {
            where: {
              stock: {
                gt: 0
              }
            },
            select: {
              size: true,
              color: true,
              stock: true
            }
          }
        },
        skip,
        take: limit,
        orderBy: [
          // Если есть поисковый запрос, сортируем по релевантности
          ...(q ? [
            { name: 'asc' as const }
          ] : []),
          { createdAt: 'desc' as const }
        ]
      }),
      
      prisma.product.count({ where })
    ])

    // Фильтруем товары, у которых есть варианты в наличии
    const productsWithStock = products.filter(product => product.variants.length > 0)

    const response = {
      products: productsWithStock.map(product => ({
        id: product.id,
        name: product.name,
        slug: product.slug,
        price: Number(product.price),
        category: product.category,
        images: product.images,
        variants: product.variants,
        material: product.material,
      })),
      pagination: {
        page,
        limit,
        total: totalCount,
        pages: Math.ceil(totalCount / limit)
      },
      filters: {
        query: q,
        category,
        priceRange: [minPrice, maxPrice],
        sizes,
        colors,
        materials
      }
    }

    return NextResponse.json(response)

  } catch (error) {
    console.error('Search error:', error)
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid search parameters', details: error.errors },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}