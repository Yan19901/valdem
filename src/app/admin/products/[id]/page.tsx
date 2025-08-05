import { Metadata } from 'next'
import { AdminAuthGuard } from '@/components/admin/admin-auth-guard'
import { ProductDetail } from '@/components/admin/product-detail'

export const metadata: Metadata = {
  title: 'Детали товара | Админ-панель ValDem',
  description: 'Подробная информация о товаре',
}

export default async function AdminProductDetailPage({
  params
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  return (
    <AdminAuthGuard>
      <ProductDetail productId={id} />
    </AdminAuthGuard>
  )
}