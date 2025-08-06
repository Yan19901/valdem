import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export interface ProductImage {
  id: string
  url: string
  alt: string
  isPrimary: boolean
  order: number
}

export interface ProductVariant {
  id: string
  size: string
  color: string
  stock: number
  sku: string
  price: number
  available: boolean
}

export interface Product {
  id: string
  name: string
  slug: string
  description: string
  price: number
  priceFormatted: string
  material?: string
  composition?: string
  care?: string
  status: string
  category: {
    id: string
    name: string
    slug: string
  }
  images: ProductImage[]
  variants: ProductVariant[]
  inStock: boolean
  totalStock: number
  createdAt: Date
  updatedAt: Date
}

export interface RecommendedProduct {
  id: string
  name: string
  description: string
  images: string[]
  category: {
    id: string
    name: string
  }
  price: {
    min: number
    max: number
    formatted: string
  }
  inStock: boolean
  variants: Array<{
    id: string
    size: string
    color: string
    price: number
    stock: number
  }>
}

/**
 * Получает товар по ID
 */
export async function getProductById(id: string): Promise<Product> {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: {
        select: {
          id: true,
          name: true,
          slug: true
        }
      },
      variants: {
        select: {
          id: true,
          size: true,
          color: true,
          stock: true,
          sku: true
        },
        orderBy: [
          { size: 'asc' },
          { color: 'asc' }
        ]
      },
      images: {
        select: {
          id: true,
          url: true,
          alt: true,
          isPrimary: true,
          order: true
        },
        orderBy: {
          order: 'asc'
        }
      }
    }
  })

  if (!product) {
    throw new Error('Product not found')
  }

  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
  const price = Number(product.price)

  return {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description || '',
    price: price,
    priceFormatted: new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: 'RUB',
      minimumFractionDigits: 0,
    }).format(price),
    material: product.material || undefined,
    composition: product.composition || undefined,
    care: product.care || undefined,
    status: product.status,
    category: product.category,
    images: product.images.map(img => ({
      id: img.id,
      url: img.url,
      alt: img.alt || product.name,
      isPrimary: img.isPrimary,
      order: img.order
    })),
    variants: product.variants.map(variant => ({
      id: variant.id,
      size: variant.size.startsWith('SIZE_') ? variant.size.replace('SIZE_', '') : variant.size,
      color: variant.color,
      stock: variant.stock,
      sku: variant.sku,
      price: price,
      available: variant.stock > 0
    })),
    inStock: totalStock > 0,
    totalStock,
    createdAt: product.createdAt,
    updatedAt: product.updatedAt
  }
}

/**
 * Получает рекомендованные товары на основе текущего товара
 */
export async function getProductRecommendations(
  currentProductId: string,
  categoryId: string,
  limit: number = 4
): Promise<RecommendedProduct[]> {
  const products = await prisma.product.findMany({
    where: {
      AND: [
        { id: { not: currentProductId } }, // Исключаем текущий товар
        { status: 'ACTIVE' },
        {
          OR: [
            { categoryId: categoryId }, // Товары из той же категории
            // Можно добавить другие критерии рекомендаций
          ]
        }
      ]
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
          url: true
        },
        orderBy: {
          order: 'asc'
        }
      }
    },
    orderBy: {
      createdAt: 'desc'
    },
    take: limit
  })

  return products.map(product => {
    const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
    const price = Number(product.price)

    return {
      id: product.id,
      name: product.name,
      description: product.description || '',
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
      variants: product.variants.map(variant => ({
        id: variant.id,
        size: variant.size.startsWith('SIZE_') ? variant.size.replace('SIZE_', '') : variant.size,
        color: variant.color,
        price: price,
        stock: variant.stock
      }))
    }
  })
}

/**
 * Поиск товаров
 */
export async function searchProducts(
  query: string,
  categoryId?: string,
  limit: number = 20,
  offset: number = 0
): Promise<{ products: RecommendedProduct[], total: number }> {
  const where = {
    AND: [
      { status: 'ACTIVE' as const },
      ...(categoryId ? [{ categoryId }] : []),
      {
        OR: [
          { name: { contains: query } },
          { description: { contains: query } },
          { material: { contains: query } }
        ]
      }
    ]
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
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
            url: true
          },
          orderBy: {
            order: 'asc'
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      },
      skip: offset,
      take: limit
    }),
    prisma.product.count({ where })
  ])

  const transformedProducts = products.map(product => {
    const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
    const price = Number(product.price)

    return {
      id: product.id,
      name: product.name,
      description: product.description || '',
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
      variants: product.variants.map(variant => ({
        id: variant.id,
        size: variant.size.startsWith('SIZE_') ? variant.size.replace('SIZE_', '') : variant.size,
        color: variant.color,
        price: price,
        stock: variant.stock
      }))
    }
  })

  return {
    products: transformedProducts,
    total
  }
}