import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { AdminDashboard } from '@/components/admin/admin-dashboard'

export const metadata: Metadata = {
  title: 'Админ-панель | ValDem',
  description: 'Панель управления интернет-магазином ValDem',
}

export default function AdminPage() {
  return (
    <AdminAuthGuard>
      <AdminDashboard />
    </AdminAuthGuard>
  )
}