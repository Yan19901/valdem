import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'
import { generateSKUsForVariants } from '@/lib/sku-generator'

const prisma = new PrismaClient()

export async function POST(request: NextRequest) {
  try {
    if (!verifyAdminAuth(request)) {
      return createAuthResponse()
    }

    const {
      productName,
      productDescription,
      categorySlug,
      variants,
      productId
    } = await request.json()

    // Валидация входных данных
    if (!productName || !categorySlug || !Array.isArray(variants) || variants.length === 0) {
      return NextResponse.json(
        { error: 'Missing required fields: productName, categorySlug, variants' },
        { status: 400 }
      )
    }

    // Валидация каждого варианта
    for (const variant of variants) {
      if (!variant.size || !variant.color) {
        return NextResponse.json(
          { error: 'Each variant must have size and color' },
          { status: 400 }
        )
      }
    }

    console.log('Generating SKUs for batch:', {
      productName,
      categorySlug,
      variantsCount: variants.length,
      productId
    })

    const generatedVariants = await generateSKUsForVariants(
      prisma,
      productName,
      productDescription || '',
      categorySlug,
      variants,
      productId
    )

    return NextResponse.json({ 
      variants: generatedVariants,
      count: generatedVariants.length
    })

  } catch (error) {
    console.error('Generate SKUs batch error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to generate SKUs', 
        details: error?.message || 'Unknown error' 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}