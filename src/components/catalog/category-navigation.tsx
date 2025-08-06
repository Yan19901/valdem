"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface CategoryNavigationProps {
  categories: Array<{
    id: string
    name: string
    slug: string
    _count?: {
      products: number
    }
  }>
  className?: string
}

export function CategoryNavigation({ categories, className }: CategoryNavigationProps) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  
  const currentCategory = pathname?.split('/').pop()
  
  const createCategoryUrl = (categorySlug: string) => {
    const params = new URLSearchParams(searchParams)
    // Сохраняем существующие параметры фильтрации
    return `/catalog/${categorySlug}${params.toString() ? `?${params.toString()}` : ''}`
  }

  return (
    <div className={cn("space-y-4", className)}>
      <div className="flex flex-wrap gap-2">
        <Link href="/catalog">
          <Button
            variant={pathname === '/catalog' ? 'default' : 'outline'}
            size="sm"
            className="h-9 border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300"
          >
            Все категории
          </Button>
        </Link>
        
        {categories.map((category) => (
          <Link
            key={category.id}
            href={createCategoryUrl(category.slug)}
          >
            <Button
              variant={currentCategory === category.slug ? 'default' : 'outline'}
              size="sm"
              className="h-9 justify-between border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-700 dark:text-gray-300"
            >
              <span>{category.name}</span>
              {category._count?.products && (
                <Badge
                  variant="secondary"
                  className="ml-2 h-5 px-1.5 text-xs bg-gray-200 dark:bg-slate-600 text-gray-700 dark:text-gray-300"
                >
                  {category._count.products}
                </Badge>
              )}
            </Button>
          </Link>
        ))}
      </div>
      
      {/* Mobile dropdown version */}
      <div className="md:hidden">
        <select
          className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-slate-800 text-sm text-gray-900 dark:text-white"
          value={currentCategory || ''}
          onChange={(e) => {
            if (e.target.value) {
              window.location.href = createCategoryUrl(e.target.value)
            } else {
              window.location.href = '/catalog'
            }
          }}
        >
          <option value="">Все категории</option>
          {categories.map((category) => (
            <option key={category.id} value={category.slug}>
              {category.name}
              {category._count?.products ? ` (${category._count.products})` : ''}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}