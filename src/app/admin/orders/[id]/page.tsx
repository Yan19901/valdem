import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { OrderDetail } from '@/components/admin/order-detail'

export const metadata: Metadata = {
  title: 'Детали заказа | Админ-панель ValDem',
  description: 'Подробная информация о заказе',
}

export default async function AdminOrderDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <AdminAuthGuard>
      <OrderDetail orderId={id} />
    </AdminAuthGuard>
  )
}