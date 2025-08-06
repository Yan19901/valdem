import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  try {
    // Test database connection
    await prisma.$connect()
    
    // Count products
    const productCount = await prisma.product.count()
    
    // Count categories  
    const categoryCount = await prisma.category.count()
    
    return NextResponse.json({
      status: 'ok',
      database: 'connected',
      products: productCount,
      categories: categoryCount,
      message: 'Admin API is working'
    })

  } catch (error) {
    console.error('Test API error:', error)
    return NextResponse.json(
      { 
        error: 'Database connection failed', 
        details: error.message,
        stack: error.stack 
      },
      { status: 500 }
    )
  } finally {
    await prisma.$disconnect()
  }
}