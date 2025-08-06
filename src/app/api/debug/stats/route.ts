import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    const [productsCount, categoriesCount, variantsCount, imagesCount] = await Promise.all([
      prisma.product.count(),
      prisma.category.count(),
      prisma.productVariant.count(),
      prisma.productImage.count()
    ])

    const products = await prisma.product.findMany({
      include: {
        images: true,
        variants: true,
        category: true
      },
      take: 5
    })

    return NextResponse.json({
      stats: {
        products: productsCount,
        categories: categoriesCount,
        variants: variantsCount,
        images: imagesCount
      },
      sampleProducts: products.map(p => ({
        id: p.id,
        name: p.name,
        status: p.status,
        imagesCount: p.images.length,
        variantsCount: p.variants.length,
        category: p.category?.name
      }))
    })

  } catch (error) {
    console.error('Stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error', details: error.message },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}