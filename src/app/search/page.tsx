import { Metadata } from 'next'
import { Suspense } from 'react'
import { SearchResultsClient } from '@/components/search/search-results-client'

interface SearchPageProps {
  searchParams: Promise<{
    q?: string
    category?: string
    minPrice?: string
    maxPrice?: string
    sizes?: string
    colors?: string
    materials?: string
    page?: string
  }>
}

export async function generateMetadata({ searchParams }: SearchPageProps): Promise<Metadata> {
  const searchParamsResolved = await searchParams
  const query = searchParamsResolved.q || ''
  
  return {
    title: query ? `Результаты поиска: ${query} | ValDem` : 'Поиск | ValDem',
    description: query 
      ? `Найдено товаров по запросу "${query}" в интернет-магазине ValDem`
      : 'Поиск товаров в интернет-магазине премиальной женской одежды ValDem',
  }
}

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const searchParamsResolved = await searchParams
  return (
    <Suspense fallback={<div>Загрузка результатов поиска...</div>}>
      <SearchResultsClient searchParams={searchParamsResolved} />
    </Suspense>
  )
}