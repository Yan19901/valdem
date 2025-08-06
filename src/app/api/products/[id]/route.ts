import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params

    const product = await prisma.product.findUnique({
      where: {
        id: id
      },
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
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      )
    }

    // Преобразуем данные для фронтенда
    const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0)
    const price = Number(product.price)
    
    const transformedProduct = {
      id: product.id,
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: price,
      material: product.material,
      composition: product.composition,
      care: product.care,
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
      priceFormatted: new Intl.NumberFormat('ru-RU', {
        style: 'currency',
        currency: 'RUB',
        minimumFractionDigits: 0,
      }).format(price),
      createdAt: product.createdAt,
      updatedAt: product.updatedAt
    }

    return NextResponse.json(transformedProduct)

  } catch (error) {
    console.error('Get product error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}