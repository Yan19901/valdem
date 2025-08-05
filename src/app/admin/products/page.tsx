import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { ProductManagement } from '@/components/admin/product-management'

export const metadata: Metadata = {
  title: 'Управление товарами | Админ-панель ValDem',
  description: 'Управление товарами интернет-магазина ValDem',
}

export default function AdminProductsPage() {
  return (
    <AdminAuthGuard>
      <ProductManagement />
    </AdminAuthGuard>
  )
}