import type { SearchFilters } from '@/store/search'

export interface SearchParams {
  q?: string
  category?: string
  minPrice?: number
  maxPrice?: number
  sizes?: string[]
  colors?: string[]
  materials?: string[]
  page?: number
  limit?: number
}

export function parseSearchQuery(query: string): {
  cleanQuery: string
  detectedFilters: Partial<SearchFilters>
} {
  const detectedFilters: Partial<SearchFilters> = {}
  let cleanQuery = query.toLowerCase().trim()

  // Определяем цвета из запроса
  const colorKeywords = {
    'черн': ['черный'],
    'бел': ['белый'],
    'красн': ['красный'],
    'син': ['синий'],  
    'зелен': ['зеленый'],
    'желт': ['желтый'],
    'розов': ['розовый'],
    'сер': ['серый'],
    'коричнев': ['коричневый'],
    'фиолетов': ['фиолетовый'],
  }

  const foundColors: string[] = []
  for (const [keyword, colors] of Object.entries(colorKeywords)) {
    if (cleanQuery.includes(keyword)) {
      foundColors.push(...colors)
      cleanQuery = cleanQuery.replace(new RegExp(keyword + '\\w*', 'g'), '').trim()
    }
  }

  if (foundColors.length > 0) {
    detectedFilters.colors = foundColors
  }

  // Определяем категории из запроса
  const categoryKeywords = {
    'плат': ['platya'],
    'юбк': ['yubki'],
    'брюк': ['bryuki'],
    'блуз': ['bluzy'],
    'жакет': ['zhakety'],
    'костюм': ['kostyumy'],
    'пальто': ['palto'],
    'куртк': ['kurtki'],
  }

  const foundCategories: string[] = []
  for (const [keyword, categories] of Object.entries(categoryKeywords)) {
    if (cleanQuery.includes(keyword)) {
      foundCategories.push(...categories)
      cleanQuery = cleanQuery.replace(new RegExp(keyword + '\\w*', 'g'), '').trim()
    }
  }

  if (foundCategories.length > 0) {
    detectedFilters.categories = foundCategories
  }

  // Определяем материалы
  const materialKeywords = {
    'хлопок': ['хлопок'],
    'шелк': ['шелк'],
    'шерст': ['шерсть'],
    'лен': ['лен'],
    'кашемир': ['кашемир'],
    'вискоз': ['вискоза'],
  }

  const foundMaterials: string[] = []
  for (const [keyword, materials] of Object.entries(materialKeywords)) {
    if (cleanQuery.includes(keyword)) {
      foundMaterials.push(...materials)
      cleanQuery = cleanQuery.replace(new RegExp(keyword + '\\w*', 'g'), '').trim()
    }
  }

  if (foundMaterials.length > 0) {
    detectedFilters.materials = foundMaterials
  }

  // Убираем лишние слова
  const stopWords = ['для', 'в', 'на', 'с', 'по', 'из', 'к', 'у', 'о', 'и', 'а', 'но', 'же', 'что', 'как', 'когда', 'где', 'офис', 'работ', 'вечер']
  const words = cleanQuery.split(' ').filter(word => 
    word.length > 1 && !stopWords.includes(word)
  )
  
  cleanQuery = words.join(' ').trim()

  return { cleanQuery, detectedFilters }
}

export function buildSearchParams(query: string, filters: SearchFilters, page: number = 1): SearchParams {
  const { cleanQuery, detectedFilters } = parseSearchQuery(query)
  
  // Объединяем фильтры из запроса с выбранными фильтрами
  const mergedFilters = {
    categories: [...(filters.categories || []), ...(detectedFilters.categories || [])],
    colors: [...(filters.colors || []), ...(detectedFilters.colors || [])],
    materials: [...(filters.materials || []), ...(detectedFilters.materials || [])],
  }

  const params: SearchParams = {
    q: cleanQuery || query,
    page,
    limit: 20,
  }

  if (mergedFilters.categories.length > 0) {
    params.category = mergedFilters.categories[0] // API может принимать одну категорию
  }

  if (filters.priceRange[0] > 0) {
    params.minPrice = filters.priceRange[0]
  }

  if (filters.priceRange[1] < 50000) {
    params.maxPrice = filters.priceRange[1]
  }

  if (filters.sizes.length > 0) {
    params.sizes = filters.sizes
  }

  if (mergedFilters.colors.length > 0) {
    params.colors = mergedFilters.colors
  }

  if (mergedFilters.materials.length > 0) {
    params.materials = mergedFilters.materials
  }

  return params
}

export function highlightSearchTerm(text: string, searchTerm: string): string {
  if (!searchTerm.trim()) return text
  
  const regex = new RegExp(`(${searchTerm.split(' ').join('|')})`, 'gi')
  return text.replace(regex, '<mark class="bg-yellow-200 px-1 rounded">$1</mark>')
}

export const popularSearches = [
  'черное платье',
  'деловой костюм',
  'летнее платье',
  'блузки для офиса',
  'вечернее платье',
  'джинсы',
  'юбка карандаш',
  'белая рубашка',
  'кашемировый свитер',
  'пальто на зиму',
]