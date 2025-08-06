'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useDebounce } from 'use-debounce'
import { Search, X, Clock, TrendingUp, ArrowRight } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useSearchStore } from '@/store/search'
import { popularSearches } from '@/lib/search-utils'
import { cn } from '@/lib/utils'

interface SearchBarProps {
  placeholder?: string
  className?: string
  showSuggestions?: boolean
}

export function SearchBar({ 
  placeholder = "Поиск товаров...", 
  className,
  showSuggestions = true 
}: SearchBarProps) {
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [inputValue, setInputValue] = useState('')
  const searchRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  const {
    suggestions,
    recentSearches,
    setSuggestions,
    addRecentSearch,
    clearRecentSearches,
    setLoading
  } = useSearchStore()

  const [debouncedQuery] = useDebounce(inputValue, 300)

  // Загружаем подсказки при изменении запроса
  useEffect(() => {
    if (debouncedQuery.trim().length >= 2) {
      fetchSuggestions(debouncedQuery)
    } else {
      setSuggestions([])
    }
  }, [debouncedQuery, setSuggestions])

  // Закрываем поиск при клике вне области
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  const fetchSuggestions = async (query: string) => {
    try {
      const response = await fetch(`/api/search/suggestions?q=${encodeURIComponent(query)}`)
      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.suggestions || [])
      }
    } catch (error) {
      console.error('Error fetching suggestions:', error)
    }
  }

  const handleSearch = (query: string) => {
    const trimmedQuery = query.trim()
    if (!trimmedQuery) return

    addRecentSearch(trimmedQuery)
    setIsOpen(false)
    setInputValue('')
    
    router.push(`/search?q=${encodeURIComponent(trimmedQuery)}`)
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    handleSearch(inputValue)
  }

  const handleSuggestionClick = (suggestion: string) => {
    handleSearch(suggestion)
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value)
    if (!isOpen && e.target.value.length > 0) {
      setIsOpen(true)
    }
  }

  const handleInputFocus = () => {
    setIsOpen(true)
  }

  const clearInput = () => {
    setInputValue('')
    inputRef.current?.focus()
    setSuggestions([])
    setIsOpen(false)
  }

  const displaySuggestions = suggestions.length > 0 ? suggestions : []
  const showRecentSearches = recentSearches.length > 0 && inputValue.trim().length === 0
  const showPopularSearches = !showRecentSearches && inputValue.trim().length === 0

  return (
    <div ref={searchRef} className={cn("relative", className)}>
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500 dark:text-gray-400" />
          <Input
            ref={inputRef}
            type="text"
            placeholder={placeholder}
            value={inputValue}
            onChange={handleInputChange}
            onFocus={handleInputFocus}
            className="pl-10 pr-10 bg-white dark:bg-slate-800 border-gray-300 dark:border-gray-600 text-gray-900 dark:text-white placeholder:text-gray-500 dark:placeholder:text-gray-400"
            autoComplete="off"
          />
          {inputValue && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={clearInput}
              className="absolute right-1 top-1/2 h-7 w-7 -translate-y-1/2 p-0 hover:bg-gray-100 dark:hover:bg-slate-700 text-gray-500 dark:text-gray-400"
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>
      </form>

      {/* Search Dropdown */}
      {isOpen && showSuggestions && (
        <div className="absolute top-full left-0 right-0 z-50 mt-1 bg-white dark:bg-slate-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg dark:shadow-slate-900/20 max-h-96 overflow-y-auto">
          {/* Suggestions from API */}
          {displaySuggestions.length > 0 && (
            <div className="py-2">
              <div className="px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Предложения
              </div>
              {displaySuggestions.map((suggestion) => (
                <button
                  key={suggestion.id}
                  onClick={() => handleSuggestionClick(suggestion.text)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center space-x-3 text-gray-900 dark:text-white"
                >
                  <Search className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  <div className="flex-1">
                    <div className="text-sm text-gray-900 dark:text-white">{suggestion.text}</div>
                    {suggestion.count && (
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {suggestion.count} товаров
                      </div>
                    )}
                  </div>
                  <ArrowRight className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                </button>
              ))}
            </div>
          )}

          {/* Recent Searches */}
          {showRecentSearches && (
            <div className="py-2 border-t border-gray-100 dark:border-gray-700">
              <div className="flex items-center justify-between px-3 py-1">
                <div className="text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                  Недавние поиски
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={clearRecentSearches}
                  className="h-6 px-2 text-xs text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-slate-700"
                >
                  Очистить
                </Button>
              </div>
              {recentSearches.map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(search)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center space-x-3"
                >
                  <Clock className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-900 dark:text-white">{search}</span>
                </button>
              ))}
            </div>
          )}

          {/* Popular Searches */}
          {showPopularSearches && (
            <div className="py-2 border-t border-gray-100 dark:border-gray-700">
              <div className="px-3 py-1 text-xs font-medium text-gray-500 dark:text-gray-400 uppercase tracking-wide">
                Популярное
              </div>
              {popularSearches.slice(0, 8).map((search, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(search)}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 dark:hover:bg-slate-700 flex items-center space-x-3"
                >
                  <TrendingUp className="h-4 w-4 text-gray-500 dark:text-gray-400" />
                  <span className="text-sm text-gray-900 dark:text-white">{search}</span>
                </button>
              ))}
            </div>
          )}

          {/* No results */}
          {inputValue.trim().length >= 2 && 
           displaySuggestions.length === 0 && (
            <div className="py-4 px-3 text-center text-sm text-gray-500 dark:text-gray-400">
              Ничего не найдено
            </div>
          )}
        </div>
      )}
    </div>
  )
}