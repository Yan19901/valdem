'use client'

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex items-center justify-center bg-background">
          <div className="max-w-md w-full text-center space-y-6">
            <div className="space-y-2">
              <h1 className="text-6xl font-bold text-destructive">500</h1>
              <h2 className="text-2xl font-semibold text-foreground">Что-то пошло не так</h2>
              <p className="text-muted-foreground">
                Произошла ошибка сервера. Мы уже работаем над её устранением.
              </p>
            </div>
            
            <div className="space-y-4">
              <button
                onClick={() => reset()}
                className="w-full bg-primary text-primary-foreground hover:bg-primary/90 h-10 px-4 py-2 rounded-md font-medium transition-colors"
              >
                Попробовать снова
              </button>
              
              <button
                onClick={() => window.location.href = '/'}
                className="w-full border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2 rounded-md font-medium transition-colors"
              >
                Вернуться на главную
              </button>
            </div>
          </div>
        </div>
      </body>
    </html>
  )
}