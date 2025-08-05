import { prisma } from "@/lib/prisma"
import { Product, Category, ProductVariant, ProductImage } from "@prisma/client"

export type ProductWithRelations = Omit<Product, 'price'> & {
  price: number
  category: Category
  variants: ProductVariant[]
  images: ProductImage[]
}

export interface CatalogFilters {
  category?: string
  priceMin?: number
  priceMax?: number
  sizes?: string[]
  colors?: string[]
  materials?: string[]
  occasions?: string[]
  search?: string
  page?: number
  limit?: number
  sortBy?: 'price_asc' | 'price_desc' | 'name' | 'newest'
}

export interface CatalogResult {
  products: ProductWithRelations[]
  totalCount: number
  filters: {
    priceRange: {
      min: number
      max: number
      current: [number, number]
    }
    sizes: Array<{
      name: string
      count: number
    }>
    colors: Array<{
      name: string
      count: number
      hex?: string
    }>
    materials: Array<{
      name: string
      count: number
    }>
    occasions: Array<{
      name: string
      count: number
    }>
  }
}

// Мапа цветов для отображения
const COLOR_MAP: Record<string, string> = {
  'Черный': '#000000',
  'Белый': '#FFFFFF',
  'Серый': '#808080',
  'Бежевый': '#F5F5DC',
  'Темно-синий': '#000080',
  'Коричневый': '#A52A2A',
  'Розовый': '#FFC0CB',
  'Красный': '#FF0000',
}

// Мапа поводов на основе категорий и названий товаров
const OCCASION_MAP: Record<string, string[]> = {
  'деловой': ['Офис', 'Деловые встречи'],
  'вечерний': ['Вечер', 'Торжество'],
  'коктейльн': ['Вечер', 'Коктейльная вечеринка'],
  'casual': ['Повседневный', 'Прогулка'],
  'костюм': ['Офис', 'Деловые встречи'],
  'комбинезон': ['Вечер', 'Особый случай'],
}

function getOccasionsFromProduct(product: ProductWithRelations): string[] {
  const occasions = new Set<string>()
  
  // Анализ названия товара
  const name = product.name.toLowerCase()
  Object.entries(OCCASION_MAP).forEach(([keyword, productOccasions]) => {
    if (name.includes(keyword)) {
      productOccasions.forEach(occasion => occasions.add(occasion))
    }
  })
  
  // Анализ категории
  const category = product.category.name.toLowerCase()
  if (category === 'костюмы' || category === 'жакеты') {
    occasions.add('Офис')
    occasions.add('Деловые встречи')
  } else if (category === 'платья') {
    occasions.add('Вечер')
    occasions.add('Торжество')
  } else if (category === 'блузы' || category === 'рубашки') {
    occasions.add('Офис')
    occasions.add('Повседневный')
  }
  
  // Если не определили повод, добавляем повседневный
  if (occasions.size === 0) {
    occasions.add('Повседневный')
  }
  
  return Array.from(occasions)
}

export async function getCatalogData(filters: CatalogFilters = {}): Promise<CatalogResult> {
  const {
    category,
    priceMin,
    priceMax,
    sizes = [],
    colors = [],
    materials = [],
    occasions = [],
    search,
    page = 1,
    limit = 20,
    sortBy = 'newest'
  } = filters

  // Базовый запрос
  let whereClause: any = {
    status: 'ACTIVE'
  }

  // Фильтр по категории
  if (category) {
    whereClause.category = {
      slug: category
    }
  }

  // Фильтр по цене
  if (priceMin !== undefined || priceMax !== undefined) {
    whereClause.price = {}
    if (priceMin !== undefined) whereClause.price.gte = priceMin
    if (priceMax !== undefined) whereClause.price.lte = priceMax
  }

  // Фильтр по материалу
  if (materials.length > 0) {
    whereClause.material = {
      in: materials
    }
  }

  // Фильтр по размерам и цветам через варианты
  if (sizes.length > 0 || colors.length > 0) {
    whereClause.variants = {
      some: {
        stock: { gt: 0 }, // Только товары в наличии
        ...(sizes.length > 0 && { size: { in: sizes } }),
        ...(colors.length > 0 && { color: { in: colors } })
      }
    }
  } else {
    // Показываем только товары с вариантами в наличии
    whereClause.variants = {
      some: {
        stock: { gt: 0 }
      }
    }
  }

  // Поиск по названию
  if (search) {
    whereClause.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } }
    ]
  }

  // Сортировка
  let orderBy: any = {}
  switch (sortBy) {
    case 'price_asc':
      orderBy = { price: 'asc' }
      break
    case 'price_desc':
      orderBy = { price: 'desc' }
      break
    case 'name':
      orderBy = { name: 'asc' }
      break
    case 'newest':
    default:
      orderBy = { createdAt: 'desc' }
      break
  }

  // Получение товаров
  const [products, totalCount] = await Promise.all([
    prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        variants: {
          where: { stock: { gt: 0 } }
        },
        images: {
          orderBy: { order: 'asc' }
        }
      },
      orderBy,
      skip: (page - 1) * limit,
      take: limit
    }),
    prisma.product.count({ where: whereClause })
  ])

  // Преобразуем Decimal в number для продуктов
  const processedProducts = products.map(product => ({
    ...product,
    price: product.price.toNumber()
  }))

  // Получение данных для фильтров
  const [priceRange, availableSizes, availableColors, availableMaterials] = await Promise.all([
    // Диапазон цен
    prisma.product.aggregate({
      where: { status: 'ACTIVE', ...(category && { category: { slug: category } }) },
      _min: { price: true },
      _max: { price: true }
    }),
    // Доступные размеры
    prisma.productVariant.groupBy({
      by: ['size'],
      where: {
        stock: { gt: 0 },
        product: {
          status: 'ACTIVE',
          ...(category && { category: { slug: category } })
        }
      },
      _count: true
    }),
    // Доступные цвета
    prisma.productVariant.groupBy({
      by: ['color'],
      where: {
        stock: { gt: 0 },
        product: {
          status: 'ACTIVE',
          ...(category && { category: { slug: category } })
        }
      },
      _count: true
    }),
    // Доступные материалы
    prisma.product.groupBy({
      by: ['material'],
      where: {
        status: 'ACTIVE',
        material: { not: null },
        ...(category && { category: { slug: category } }),
        variants: {
          some: { stock: { gt: 0 } }
        }
      },
      _count: true
    })
  ])

  // Подсчет поводов
  const occasionCounts = new Map<string, number>()
  processedProducts.forEach(product => {
    const productOccasions = getOccasionsFromProduct(product)
    productOccasions.forEach(occasion => {
      occasionCounts.set(occasion, (occasionCounts.get(occasion) || 0) + 1)
    })
  })

  return {
    products: processedProducts,
    totalCount,
    filters: {
      priceRange: {
        min: Number(priceRange._min.price) || 0,
        max: Number(priceRange._max.price) || 100000,
        current: [priceMin || Number(priceRange._min.price) || 0, priceMax || Number(priceRange._max.price) || 100000]
      },
      sizes: availableSizes.map(size => ({
        name: size.size,
        count: size._count
      })).sort((a, b) => {
        const sizeOrder = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
        return sizeOrder.indexOf(a.name) - sizeOrder.indexOf(b.name)
      }),
      colors: availableColors.map(color => ({
        name: color.color,
        count: color._count,
        hex: COLOR_MAP[color.color]
      })).sort((a, b) => a.name.localeCompare(b.name)),
      materials: availableMaterials
        .filter(material => material.material)
        .map(material => ({
          name: material.material!,
          count: material._count
        }))
        .sort((a, b) => a.name.localeCompare(b.name)),
      occasions: Array.from(occasionCounts.entries()).map(([name, count]) => ({
        name,
        count
      })).sort((a, b) => a.name.localeCompare(b.name))
    }
  }
}

export async function getCategories() {
  return await prisma.category.findMany({
    include: {
      _count: {
        select: {
          products: {
            where: {
              status: 'ACTIVE',
              variants: {
                some: { stock: { gt: 0 } }
              }
            }
          }
        }
      }
    },
    orderBy: { name: 'asc' }
  })
}