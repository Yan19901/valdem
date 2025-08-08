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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
    const { id } = await params
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        variants: true,
        images: true
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Преобразуем данные для совместимости с фронтендом
    const transformedProduct = {
      ...product,
      images: product.images.map(img => img.url), // Преобразуем массив объектов в массив URL
      variants: product.variants.map(variant => ({
        ...variant,
        price: Number(variant.price),
        size: variant.size.startsWith('SIZE_') ? variant.size.replace('SIZE_', '') : variant.size
      }))
    }

    return NextResponse.json(transformedProduct)

  } catch (error) {
    console.error('Get product error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
    const { id } = await params
    const data = await request.json()
    console.log('Received update data:', JSON.stringify(data, null, 2))
    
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

    // Генерируем уникальный slug (исключая текущий товар)
    const baseSlug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    let slug = baseSlug
    let counter = 1
    
    // Проверяем уникальность slug (исключая текущий товар)
    while (true) {
      const existingProduct = await prisma.product.findUnique({ where: { slug } })
      if (!existingProduct || existingProduct.id === id) {
        break
      }
      slug = `${baseSlug}-${counter}`
      counter++
    }
    
    console.log(`Generated unique slug: ${slug}`)
    
    // Берем первую цену из вариантов
    const price = variants && variants.length > 0 ? variants[0].price : 0

    // Удаляем старые варианты и изображения
    await prisma.productVariant.deleteMany({
      where: { productId: id }
    })

    await prisma.productImage.deleteMany({
      where: { productId: id }
    })

    // Обновляем продукт
    const product = await prisma.product.update({
      where: { id },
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
            console.log(`Updating variant ${index}:`, variant)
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

    return NextResponse.json(product)

  } catch (error) {
    console.error('Update product error:', error)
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

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
    const { id } = await params
    // Проверяем, есть ли заказы с этим товаром
    const ordersCount = await prisma.orderItem.count({
      where: {
        product: {
          id
        }
      }
    })

    if (ordersCount > 0) {
      // Если есть заказы, просто деактивируем товар
      const product = await prisma.product.update({
        where: { id },
        data: { status: 'INACTIVE' },
        include: {
          category: true,
          variants: true
        }
      })
      
      return NextResponse.json({
        product,
        message: 'Товар деактивирован, так как есть связанные заказы'
      })
    }

    // Удаляем варианты товара
    await prisma.productVariant.deleteMany({
      where: { productId: id }
    })

    // Удаляем товар
    await prisma.product.delete({
      where: { id }
    })

    return NextResponse.json({ 
      message: 'Товар успешно удален' 
    })

  } catch (error) {
    console.error('Delete product error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}