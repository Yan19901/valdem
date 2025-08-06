import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

function mapSizeToEnum(size: string): string {
  if (!size || typeof size !== 'string') {
    throw new Error(`Invalid size: ${size}`)
  }
  
  const upperSize = size.toUpperCase()
  
  // Если это числовой размер, добавляем префикс
  if (/^\d+$/.test(size)) {
    return `SIZE_${size}`
  }
  
  // Список допустимых буквенных размеров
  const validSizes = ['XS', 'S', 'M', 'L', 'XL', 'XXL']
  if (validSizes.includes(upperSize)) {
    return upperSize
  }
  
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
        variants: true
      }
    })

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(product)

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
    for (const variant of variants) {
      if (!variant.size || !variant.color || variant.price === undefined || variant.stock === undefined) {
        return NextResponse.json(
          { error: 'Each variant must have size, color, price, and stock' },
          { status: 400 }
        )
      }
    }

    // Генерируем slug
    const slug = name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '')
    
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
          create: variants.map((variant: any) => ({
            size: mapSizeToEnum(variant.size),
            color: variant.color,
            stock: variant.stock,
            sku: variant.sku || `${name}-${variant.size}-${variant.color}`.replace(/\s+/g, '-').toLowerCase()
          }))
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
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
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