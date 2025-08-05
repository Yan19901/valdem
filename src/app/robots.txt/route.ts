import { NextResponse } from 'next/server'

export async function GET() {
  const robotsTxt = `User-agent: *
Allow: /

# Запрещаем индексацию админки
Disallow: /admin/
Disallow: /api/admin/

# Запрещаем индексацию служебных страниц
Disallow: /api/
Disallow: /_next/
Disallow: /_vercel/

# Разрешаем индексацию основных разделов
Allow: /catalog
Allow: /products
Allow: /about
Allow: /contact

# Sitemap
Sitemap: https://valdem.ru/sitemap.xml

# Поисковые боты
User-agent: Googlebot
Allow: /

User-agent: Yandex
Allow: /

User-agent: Bingbot
Allow: /

# Время ожидания между запросами (в секундах)
Crawl-delay: 1`

  return new NextResponse(robotsTxt, {
    headers: {
      'Content-Type': 'text/plain',
      'Cache-Control': 'public, max-age=86400, s-maxage=86400'
    }
  })
}