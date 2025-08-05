'use client'

import React from 'react'
import { Button } from '@/components/ui/button'
import { AlertTriangle, RefreshCw, Home } from 'lucide-react'

interface ErrorBoundaryState {
  hasError: boolean
  error?: Error
  errorInfo?: React.ErrorInfo
}

interface ErrorBoundaryProps {
  children: React.ReactNode
  fallback?: React.ComponentType<ErrorFallbackProps>
}

interface ErrorFallbackProps {
  error: Error
  resetError: () => void
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      error
    }
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('ErrorBoundary caught an error:', error, errorInfo)
    
    this.setState({
      error,
      errorInfo
    })

    // Отправляем ошибку в систему мониторинга (например, Sentry)
    if (typeof window !== 'undefined') {
      // Здесь можно добавить интеграцию с сервисом мониторинга
      console.error('Error details:', {
        error: error.toString(),
        stack: error.stack,
        componentStack: errorInfo.componentStack
      })
    }
  }

  resetError = () => {
    this.setState({ hasError: false, error: undefined, errorInfo: undefined })
  }

  render() {
    if (this.state.hasError) {
      const FallbackComponent = this.props.fallback || DefaultErrorFallback
      return <FallbackComponent error={this.state.error!} resetError={this.resetError} />
    }

    return this.props.children
  }
}

function DefaultErrorFallback({ error, resetError }: ErrorFallbackProps) {
  const isDevelopment = process.env.NODE_ENV === 'development'

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 flex items-center justify-center p-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-6">
          <div className="mx-auto w-16 h-16 bg-red-100 dark:bg-red-900/20 rounded-full flex items-center justify-center mb-4">
            <AlertTriangle className="w-8 h-8 text-red-500" />
          </div>
          
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
            Что-то пошло не так
          </h1>
          
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Произошла непредвиденная ошибка. Мы уже работаем над её исправлением.
          </p>
        </div>

        {isDevelopment && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg text-left">
            <h3 className="font-semibold text-red-800 dark:text-red-400 mb-2">
              Детали ошибки (только в разработке):
            </h3>
            <pre className="text-xs text-red-700 dark:text-red-300 whitespace-pre-wrap break-words">
              {error.message}
            </pre>
            {error.stack && (
              <details className="mt-2">
                <summary className="cursor-pointer text-red-600 dark:text-red-400 text-sm">
                  Stack trace
                </summary>
                <pre className="text-xs text-red-600 dark:text-red-400 mt-2 whitespace-pre-wrap break-words">
                  {error.stack}
                </pre>
              </details>
            )}
          </div>
        )}

        <div className="space-y-3">
          <Button onClick={resetError} className="w-full" size="lg">
            <RefreshCw className="w-4 h-4 mr-2" />
            Попробовать снова
          </Button>
          
          <Button 
            variant="outline" 
            onClick={() => window.location.href = '/'} 
            className="w-full"
            size="lg"
          >
            <Home className="w-4 h-4 mr-2" />
            Вернуться на главную
          </Button>
        </div>

        <div className="mt-6 text-sm text-gray-500 dark:text-gray-400">
          <p>
            Если проблема повторяется, обратитесь в{' '}
            <a href="/contact" className="text-primary hover:underline">
              службу поддержки
            </a>
          </p>
        </div>
      </div>
    </div>
  )
}

// HOC для оборачивания компонентов в ErrorBoundary
export function withErrorBoundary<P extends object>(
  Component: React.ComponentType<P>,
  fallback?: React.ComponentType<ErrorFallbackProps>
) {
  const WrappedComponent = (props: P) => (
    <ErrorBoundary fallback={fallback}>
      <Component {...props} />
    </ErrorBoundary>
  )

  // Сохраняем имя компонента для отладки
  WrappedComponent.displayName = `withErrorBoundary(${Component.displayName || Component.name})`

  return WrappedComponent
}