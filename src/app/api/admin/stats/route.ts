import { NextRequest, NextResponse } from 'next/server'
import { PrismaClient } from '@prisma/client'
import { verifyAdminAuth, createAuthResponse } from '@/lib/admin-auth'

const prisma = new PrismaClient()

export async function GET(request: NextRequest) {
  if (!verifyAdminAuth(request)) {
    return createAuthResponse()
  }

  try {
    // Получаем статистику параллельно
    const [
      totalProducts,
      activeProducts,
      totalOrders,
      pendingOrders,
      totalRevenue,
      recentOrders,
      lowStockProducts,
      topCategories
    ] = await Promise.all([
      // Общее количество товаров
      prisma.product.count(),
      
      // Активные товары
      prisma.product.count({
        where: { status: 'ACTIVE' }
      }),
      
      // Общее количество заказов
      prisma.order.count(),
      
      // Заказы в обработке
      prisma.order.count({
        where: { status: 'PENDING' }
      }),
      
      // Общая выручка
      prisma.order.aggregate({
        _sum: { totalAmount: true },
        where: { status: { in: ['CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED'] } }
      }),
      
      // Последние заказы
      prisma.order.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              product: { select: { name: true } }
            }
          }
        }
      }),
      
      // Товары с низким остатком
      prisma.product.findMany({
        where: {
          status: 'ACTIVE',
          variants: {
            some: {
              stock: { lte: 5, gt: 0 }
            }
          }
        },
        include: {
          variants: {
            where: { stock: { lte: 5, gt: 0 } }
          }
        },
        take: 10
      }),
      
      // Топ категории по количеству товаров
      prisma.category.findMany({
        include: {
          _count: {
            select: {
              products: {
                where: { status: 'ACTIVE' }
              }
            }
          }
        },
        orderBy: {
          products: { _count: 'desc' }
        },
        take: 5
      })
    ])

    // Статистика по заказам за последние 7 дней
    const weekAgo = new Date()
    weekAgo.setDate(weekAgo.getDate() - 7)
    
    const recentOrderStats = await prisma.order.groupBy({
      by: ['status'],
      _count: { status: true },
      _sum: { totalAmount: true },
      where: {
        createdAt: { gte: weekAgo }
      }
    })

    const stats = {
      overview: {
        totalProducts,
        activeProducts,
        inactiveProducts: totalProducts - activeProducts,
        totalOrders,
        pendingOrders,
        completedOrders: totalOrders - pendingOrders,
        totalRevenue: Number(totalRevenue._sum.totalAmount || 0),
      },
      recentActivity: {
        orders: recentOrders.map(order => ({
          id: order.id,
          orderNumber: order.orderNumber,
          customerName: order.customerName,
          totalAmount: Number(order.totalAmount),
          status: order.status,
          createdAt: order.createdAt,
          itemsCount: order.orderItems.length,
          items: order.orderItems.slice(0, 2).map(item => item.product.name)
        })),
        lowStockProducts: lowStockProducts.map(product => ({
          id: product.id,
          name: product.name,
          variants: product.variants.map(variant => ({
            size: variant.size,
            color: variant.color,
            stock: variant.stock
          }))
        }))
      },
      analytics: {
        weeklyOrders: recentOrderStats.map(stat => ({
          status: stat.status,
          count: stat._count.status,
          totalAmount: Number(stat._sum.totalAmount || 0)
        })),
        topCategories: topCategories.map(category => ({
          id: category.id,
          name: category.name,
          productsCount: category._count.products
        }))
      }
    }

    return NextResponse.json(stats)

  } catch (error) {
    console.error('Admin stats error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}