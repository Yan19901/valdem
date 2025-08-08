import { PrismaClient } from '@prisma/client'

interface SKUGenerationParams {
  productName: string
  categorySlug?: string
  size: string
  color: string
  material?: string
  season?: string
  collection?: string
}

interface ExistingSKUCheck {
  baseSKU: string
  productId?: string // Исключить этот продукт из проверки при обновлении
}

/**
 * Система цифровой генерации артикулов (SKU) для товаров ValDem
 * 
 * Формат SKU: [КАТЕГОРИЯ][МАТЕРИАЛ][РАЗМЕР][ЦВЕТ][СЕЗОН][СЧЕТЧИК]
 * 
 * Примеры:
 * - 110210001 (Жакет кашемировый размер S черный)
 * - 350322001 (Платье льняное размер M белое летнее)
 * - 29420341001 (Пальто букле размер 42 серое зимнее)
 */

// Словари для цифровых кодов
const CATEGORY_CODES = {
  'жакеты': '1',
  'пальто': '2', 
  'платья': '3',
  'блузы': '4',
  'брюки': '5',
  'юбки': '6',
  'тренчи': '7',
  'костюмы': '8',
  'комбинезоны': '9',
  'рубашки': '0'
} as const

const COLOR_CODES = {
  'черный': '01',
  'белый': '02',
  'серый': '03',
  'красный': '04',
  'синий': '05',
  'зеленый': '06',
  'желтый': '07',
  'розовый': '08',
  'коричневый': '09',
  'бежевый': '10',
  'оранжевый': '11',
  'фиолетовый': '12',
  'темно-синий': '13',
  'бордовый': '14',
  'золотой': '15',
  'серебряный': '16',
  'кремовый': '17',
  'хаки': '18',
  'мятный': '19',
  'лавандовый': '20'
} as const

const MATERIAL_CODES = {
  'кашемир': '1',
  'шелк': '2',
  'шерсть': '3',
  'хлопок': '4',
  'лен': '5',
  'вискоза': '6',
  'полиэстер': '7',
  'альпака': '8',
  'букле': '9',
  'твид': '0'
} as const

const SIZE_CODES = {
  'XS': '01',
  'S': '02',
  'M': '03', 
  'L': '04',
  'XL': '05',
  'XXL': '06',
  '36': '36',
  '38': '38',
  '40': '40',
  '42': '42',
  '44': '44',
  '46': '46',
  '48': '48',
  '50': '50'
} as const

const SEASON_CODES = {
  'весна': '1',
  'лето': '2',
  'осень': '3',
  'зима': '4',
  'неопределенный': '0'
} as const

/**
 * Извлекает материал из описания товара
 */
function extractMaterialFromDescription(description: string): string | null {
  const lowDesc = description.toLowerCase()
  
  // Ищем материалы в порядке приоритета (более специфичные первыми)
  const materials = Object.keys(MATERIAL_CODES) as Array<keyof typeof MATERIAL_CODES>
  
  for (const material of materials) {
    if (lowDesc.includes(material)) {
      return material
    }
  }
  
  return null
}

/**
 * Извлекает сезон из описания товара
 */
function extractSeasonFromDescription(description: string): string | null {
  const lowDesc = description.toLowerCase()
  
  // Проверяем сезонные ключевые слова
  if (lowDesc.includes('зимн') || lowDesc.includes('теплый') || lowDesc.includes('утепл')) {
    return 'зима'
  }
  if (lowDesc.includes('летн') || lowDesc.includes('легк') || lowDesc.includes('тонк')) {
    return 'лето'
  }
  if (lowDesc.includes('весенн')) {
    return 'весна'
  }
  if (lowDesc.includes('осенн') || lowDesc.includes('демисезон')) {
    return 'осень'
  }
  
  return 'неопределенный'
}

/**
 * Генерирует базовый SKU без счетчика
 */
export function generateBaseSKU(params: SKUGenerationParams): string {
  const {
    productName,
    categorySlug,
    size,
    color,
    material,
    season
  } = params
  
  // 1. Код категории (1 цифра)
  const categoryCode = categorySlug && CATEGORY_CODES[categorySlug as keyof typeof CATEGORY_CODES] 
    ? CATEGORY_CODES[categorySlug as keyof typeof CATEGORY_CODES]
    : '0' // Default для неизвестной категории
    
  // 2. Код материала (1 цифра)
  const materialCode = material && MATERIAL_CODES[material as keyof typeof MATERIAL_CODES] 
    ? MATERIAL_CODES[material as keyof typeof MATERIAL_CODES]
    : '0' // Default для неизвестного материала
  
  // 3. Код размера (2 цифры для буквенных, числовые как есть)
  const sizeCode = SIZE_CODES[size as keyof typeof SIZE_CODES] || size.padStart(2, '0')
  
  // 4. Код цвета (2 цифры)
  const colorCode = COLOR_CODES[color.toLowerCase() as keyof typeof COLOR_CODES] || '99' // Default для неизвестного цвета
  
  // 5. Код сезона (1 цифра)
  const seasonCode = season && SEASON_CODES[season as keyof typeof SEASON_CODES] 
    ? SEASON_CODES[season as keyof typeof SEASON_CODES]
    : '0' // Default для неопределенного сезона
    
  return `${categoryCode}${materialCode}${sizeCode}${colorCode}${seasonCode}`
}

/**
 * Проверяет уникальность SKU в базе данных
 */
export async function checkSKUUniqueness(
  prisma: PrismaClient, 
  sku: string, 
  excludeProductId?: string
): Promise<boolean> {
  const existingVariant = await prisma.productVariant.findUnique({
    where: { sku },
    include: { product: true }
  })
  
  // SKU свободен
  if (!existingVariant) return true
  
  // SKU занят, но это тот же товар (при обновлении)
  if (excludeProductId && existingVariant.product.id === excludeProductId) {
    return true
  }
  
  // SKU занят другим товаром
  return false
}

/**
 * Генерирует уникальный SKU с учетом существующих
 */
export async function generateUniqueSKU(
  prisma: PrismaClient,
  params: SKUGenerationParams & { productId?: string }
): Promise<string> {
  const baseSKU = generateBaseSKU(params)
  let counter = 1
  let finalSKU = `${baseSKU}${counter.toString().padStart(3, '0')}`
  
  // Проверяем уникальность и увеличиваем счетчик при необходимости
  while (!(await checkSKUUniqueness(prisma, finalSKU, params.productId))) {
    counter++
    finalSKU = `${baseSKU}${counter.toString().padStart(3, '0')}`
    
    // Защита от бесконечного цикла
    if (counter > 999) {
      throw new Error(`Cannot generate unique SKU for base: ${baseSKU}`)
    }
  }
  
  return finalSKU
}

/**
 * Парсит и анализирует товар для автоматической генерации SKU
 */
export async function generateSKUForProduct(
  prisma: PrismaClient,
  productName: string,
  productDescription: string,
  categorySlug: string,
  size: string,
  color: string,
  productId?: string
): Promise<string> {
  // Извлекаем дополнительную информацию из описания
  const material = extractMaterialFromDescription(productDescription)
  const season = extractSeasonFromDescription(productDescription)
  
  const params: SKUGenerationParams & { productId?: string } = {
    productName,
    categorySlug,
    size,
    color,
    material: material || undefined,
    season: season || undefined,
    productId
  }
  
  return generateUniqueSKU(prisma, params)
}

/**
 * Batch генерация SKU для множественных вариантов
 */
export async function generateSKUsForVariants(
  prisma: PrismaClient,
  productName: string,
  productDescription: string,
  categorySlug: string,
  variants: Array<{ size: string; color: string }>,
  productId?: string
): Promise<Array<{ size: string; color: string; sku: string }>> {
  const results = []
  
  for (const variant of variants) {
    const sku = await generateSKUForProduct(
      prisma,
      productName,
      productDescription,
      categorySlug,
      variant.size,
      variant.color,
      productId
    )
    
    results.push({
      ...variant,
      sku
    })
  }
  
  return results
}

/**
 * Валидирует формат цифрового SKU
 */
export function validateSKUFormat(sku: string): {
  isValid: boolean
  errors: string[]
} {
  const errors: string[] = []
  
  if (!sku) {
    errors.push('SKU не может быть пустым')
    return { isValid: false, errors }
  }
  
  if (sku.length < 9) {
    errors.push('SKU слишком короткий (минимум 9 цифр)')
  }
  
  if (sku.length > 11) {
    errors.push('SKU слишком длинный (максимум 11 цифр)')
  }
  
  if (!/^\d+$/.test(sku)) {
    errors.push('SKU может содержать только цифры')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

/**
 * Парсит цифровой SKU и возвращает его компоненты
 */
export function parseSKU(sku: string): {
  category?: string
  material?: string 
  size?: string
  color?: string
  season?: string
  counter?: string
} {
  if (sku.length < 9) return {}
  
  const categoryCode = sku[0]
  const materialCode = sku[1]
  
  // Размер может быть 2 цифры (буквенные размеры) или числовой размер
  let sizeCode: string
  let colorCode: string
  let seasonCode: string
  let counter: string
  
  // Проверяем если это числовой размер (36, 38, 40, 42, 44, 46, 48, 50)
  const possibleSizeNumeric = sku.substring(2, 4)
  if (['36', '38', '40', '42', '44', '46', '48', '50'].includes(possibleSizeNumeric)) {
    sizeCode = possibleSizeNumeric
    colorCode = sku.substring(4, 6)
    seasonCode = sku[6]
    counter = sku.substring(7)
  } else {
    // Буквенный размер
    sizeCode = sku.substring(2, 4)
    colorCode = sku.substring(4, 6)
    seasonCode = sku[6]
    counter = sku.substring(7)
  }
  
  // Обратное преобразование кодов в названия
  const categoryName = Object.entries(CATEGORY_CODES).find(([_, code]) => code === categoryCode)?.[0]
  const materialName = Object.entries(MATERIAL_CODES).find(([_, code]) => code === materialCode)?.[0]
  const sizeName = Object.entries(SIZE_CODES).find(([_, code]) => code === sizeCode)?.[0] || sizeCode
  const colorName = Object.entries(COLOR_CODES).find(([_, code]) => code === colorCode)?.[0]
  const seasonName = Object.entries(SEASON_CODES).find(([_, code]) => code === seasonCode)?.[0]
  
  return {
    category: categoryName,
    material: materialName,
    size: sizeName,
    color: colorName,
    season: seasonName,
    counter
  }
}