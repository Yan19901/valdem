import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'
import { generateSKUForProduct } from '@/lib/sku-generator'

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
      size,
      color,
      productId
    } = await request.json()

    // Валидация входных данных
    if (!productName || !categorySlug || !size || !color) {
      return NextResponse.json(
        { error: 'Missing required fields: productName, categorySlug, size, color' },
        { status: 400 }
      )
    }

    console.log('Generating SKU for:', {
      productName,
      categorySlug,
      size,
      color,
      productId
    })

    const sku = await generateSKUForProduct(
      prisma,
      productName,
      productDescription || '',
      categorySlug,
      size,
      color,
      productId
    )

    return NextResponse.json({ sku })

  } catch (error) {
    console.error('Generate SKU error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to generate SKU', 
        details: error?.message || 'Unknown error' 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}