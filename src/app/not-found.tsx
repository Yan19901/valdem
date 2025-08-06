import Link from 'next/link'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="space-y-2">
          <h1 className="text-9xl font-bold text-muted-foreground">404</h1>
          <h2 className="text-2xl font-semibold text-foreground">Страница не найдена</h2>
          <p className="text-muted-foreground">
            Извините, но запрашиваемая страница не существует.
          </p>
        </div>
        
        <div className="space-y-4">
          <Button asChild className="w-full">
            <Link href="/">
              Вернуться на главную
            </Link>
          </Button>
          
          <Button variant="outline" asChild className="w-full">
            <Link href="/catalog">
              Перейти в каталог
            </Link>
          </Button>
        </div>
      </div>
    </div>
  )
}