import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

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
      { error: 'Internal server error' },
      { status: 500 }
    )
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
    
    const {
      name,
      description,
      categoryId,
      images,
      variants,
      status
    } = data

    // Удаляем старые варианты и создаем новые
    await prisma.productVariant.deleteMany({
      where: { productId: id }
    })

    const product = await prisma.product.update({
      where: { id },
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

    return NextResponse.json(product)

  } catch (error) {
    console.error('Update product error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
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
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}