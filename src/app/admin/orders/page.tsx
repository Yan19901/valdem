import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { OrderManagement } from '@/components/admin/order-management'

export const metadata: Metadata = {
  title: 'Управление заказами | Админ-панель ValDem',
  description: 'Управление заказами интернет-магазина ValDem',
}

export default function AdminOrdersPage() {
  return (
    <AdminAuthGuard>
      <OrderManagement />
    </AdminAuthGuard>
  )
}