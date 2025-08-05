import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { CategoryManagement } from '@/components/admin/category-management'

export const metadata: Metadata = {
  title: 'Управление категориями | Админ-панель ValDem',
  description: 'Управление категориями товаров интернет-магазина ValDem',
}

export default function AdminCategoriesPage() {
  return (
    <AdminAuthGuard>
      <CategoryManagement />
    </AdminAuthGuard>
  )
}