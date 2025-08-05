import { prisma } from "@/lib/prisma"
import { notFound } from "next/navigation"
import { ProductWithRelations } from "@/lib/catalog"

export interface ProductDetailData {
  id: string
  name: string
  slug: string
  description: string | null
  price: number
  material: string | null
  composition: string | null
  care: string | null
  status: string
  createdAt: Date
  updatedAt: Date
  category: {
    id: string
    name: string
    slug: string
    description: string | null
  }
  variants: Array<{
    id: string
    size: string
    color: string
    stock: number
    sku: string
  }>
  images: Array<{
    id: string
    url: string
    alt: string | null
    isPrimary: boolean
    order: number
  }>
}

export async function getProductById(id: string): Promise<ProductDetailData> {
  const product = await prisma.product.findUnique({
    where: { 
      id,
      status: 'ACTIVE'
    },
    include: {
      category: true,
      variants: {
        orderBy: [
          { size: 'asc' },
          { color: 'asc' }
        ]
      },
      images: {
        orderBy: { order: 'asc' }
      }
    }
  })

  if (!product) {
    notFound()
  }

  return {
    ...product,
    price: product.price.toNumber()
  }
}

export async function getProductBySlug(categorySlug: string, productSlug: string): Promise<ProductDetailData> {
  const product = await prisma.product.findFirst({
    where: {
      slug: productSlug,
      status: 'ACTIVE',
      category: {
        slug: categorySlug
      }
    },
    include: {
      category: true,
      variants: {
        orderBy: [
          { size: 'asc' },
          { color: 'asc' }
        ]
      },
      images: {
        orderBy: { order: 'asc' }
      }
    }
  })

  if (!product) {
    notFound()
  }

  return {
    ...product,
    price: product.price.toNumber()
  }
}

export async function getProductRecommendations(
  productId: string, 
  categoryId: string,
  limit: number = 4
): Promise<ProductWithRelations[]> {
  // Получаем похожие товары из той же категории, исключая текущий товар
  const products = await prisma.product.findMany({
    where: {
      id: { not: productId },
      categoryId: categoryId,
      status: 'ACTIVE',
      variants: {
        some: {
          stock: { gt: 0 }
        }
      }
    },
    include: {
      category: true,
      variants: {
        where: { stock: { gt: 0 } }
      },
      images: {
        orderBy: { order: 'asc' }
      }
    },
    take: limit,
    orderBy: {
      createdAt: 'desc'
    }
  })

  // Если в категории недостаточно товаров, добавляем из других категорий
  if (products.length < limit) {
    const additionalProducts = await prisma.product.findMany({
      where: {
        id: { 
          not: productId,
          notIn: products.map(p => p.id)
        },
        categoryId: { not: categoryId },
        status: 'ACTIVE',
        variants: {
          some: {
            stock: { gt: 0 }
          }
        }
      },
      include: {
        category: true,
        variants: {
          where: { stock: { gt: 0 } }
        },
        images: {
          orderBy: { order: 'asc' }
        }
      },
      take: limit - products.length,
      orderBy: {
        createdAt: 'desc'
      }
    })

    products.push(...additionalProducts)
  }

  // Преобразуем Decimal в number
  return products.map(product => ({
    ...product,
    price: product.price.toNumber()
  }))
}

export async function getRelatedProducts(
  productId: string,
  material?: string | null,
  categoryId?: string,
  limit: number = 8
): Promise<ProductWithRelations[]> {
  const whereConditions: any = {
    id: { not: productId },
    status: 'ACTIVE',
    variants: {
      some: {
        stock: { gt: 0 }
      }
    }
  }

  // Если есть материал, ищем товары с тем же материалом
  if (material) {
    whereConditions.material = material
  } else if (categoryId) {
    // Иначе ищем в той же категории
    whereConditions.categoryId = categoryId
  }

  const products = await prisma.product.findMany({
    where: whereConditions,
    include: {
      category: true,
      variants: {
        where: { stock: { gt: 0 } }
      },
      images: {
        orderBy: { order: 'asc' }
      }
    },
    take: limit,
    orderBy: [
      { createdAt: 'desc' }
    ]
  })

  return products.map(product => ({
    ...product,
    price: product.price.toNumber()
  }))
}

// Функция для получения товаров той же категории для хлебных крошек
export async function getCategoryPath(categorySlug: string) {
  const category = await prisma.category.findUnique({
    where: { slug: categorySlug },
    select: {
      id: true,
      name: true,
      slug: true
    }
  })

  return category
}

// Функция для получения похожих товаров по цене
export async function getSimilarPriceProducts(
  productId: string,
  price: number,
  limit: number = 4
): Promise<ProductWithRelations[]> {
  const priceRange = price * 0.3 // 30% от цены товара
  const minPrice = price - priceRange
  const maxPrice = price + priceRange

  const products = await prisma.product.findMany({
    where: {
      id: { not: productId },
      status: 'ACTIVE',
      price: {
        gte: minPrice,
        lte: maxPrice
      },
      variants: {
        some: {
          stock: { gt: 0 }
        }
      }
    },
    include: {
      category: true,
      variants: {
        where: { stock: { gt: 0 } }
      },
      images: {
        orderBy: { order: 'asc' }
      }
    },
    take: limit,
    orderBy: {
      price: 'asc'
    }
  })

  return products.map(product => ({
    ...product,
    price: product.price.toNumber()
  }))
}