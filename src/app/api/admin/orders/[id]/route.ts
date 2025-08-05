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
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true
              }
            },
            productVariant: {
              select: {
                id: true,
                size: true,
                color: true
              }
            }
          }
        }
      }
    })

    if (!order) {
      return NextResponse.json(
        { error: 'Order not found' },
        { status: 404 }
      )
    }

    return NextResponse.json(order)

  } catch (error) {
    console.error('Get order error:', error)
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
      status,
      trackingNumber,
      notes
    } = data

    const order = await prisma.order.update({
      where: { id },
      data: {
        status,
        trackingNumber,
        notes,
        updatedAt: new Date()
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                images: true
              }
            },
            productVariant: {
              select: {
                id: true,
                size: true,
                color: true
              }
            }
          }
        }
      }
    })

    return NextResponse.json(order)

  } catch (error) {
    console.error('Update order error:', error)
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
    // Удаляем связанные элементы заказа
    await prisma.orderItem.deleteMany({
      where: { orderId: id }
    })

    // Удаляем заказ
    await prisma.order.delete({
      where: { id }
    })

    return NextResponse.json({ 
      message: 'Заказ успешно удален' 
    })

  } catch (error) {
    console.error('Delete order error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}