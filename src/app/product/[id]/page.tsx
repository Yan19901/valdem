import { Suspense } from "react"
import { Metadata } from "next"
import { getProductById, getProductRecommendations } from "@/lib/product"
import { ProductGallery } from "@/components/product/product-gallery"
import { ProductInfo } from "@/components/product/product-info"
import { ProductRecommendations } from "@/components/product/product-recommendations"
import { Breadcrumbs } from "@/components/ui/breadcrumbs"

interface ProductPageProps {
  params: Promise<{
    id: string
  }>
}

// Генерация structured data для SEO
function generateProductStructuredData(product: any) {
  const structuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": product.description || `${product.name} - премиальная женская одежда от ValDem`,
    "brand": {
      "@type": "Brand",
      "name": "ValDem"
    },
    "category": product.category.name,
    "sku": product.variants[0]?.sku || product.id,
    "offers": {
      "@type": "AggregateOffer",
      "priceCurrency": "RUB",
      "lowPrice": product.price,
      "highPrice": product.price,
      "offerCount": product.variants.filter((v: any) => v.stock > 0).length,
      "availability": product.variants.some((v: any) => v.stock > 0) 
        ? "https://schema.org/InStock" 
        : "https://schema.org/OutOfStock",
      "seller": {
        "@type": "Organization",
        "name": "ValDem"
      }
    },
    "image": product.images.map((img: any) => img.url),
    "additionalProperty": [
      ...(product.material ? [{
        "@type": "PropertyValue",
        "name": "Материал",
        "value": product.material
      }] : []),
      ...(product.composition ? [{
        "@type": "PropertyValue", 
        "name": "Состав",
        "value": product.composition
      }] : []),
      ...product.variants.map((variant: any) => ({
        "@type": "PropertyValue",
        "name": "Размер",
        "value": variant.size
      }))
    ]
  }

  return JSON.stringify(structuredData)
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { id } = await params
  const product = await getProductById(id)
  const recommendations = await getProductRecommendations(product.id, product.category.id, 4)

  const breadcrumbItems = [
    { label: "Каталог", href: "/catalog" },
    { label: product.category.name, href: `/catalog/${product.category.slug}` },
    { label: product.name, current: true }
  ]

  return (
    <>
      {/* Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: generateProductStructuredData(product)
        }}
      />

      <div className="min-h-screen bg-gray-50">
        <div className="container mx-auto px-4 py-6">
          {/* Breadcrumbs */}
          <Breadcrumbs items={breadcrumbItems} className="mb-6" />

          {/* Product Content */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 mb-16">
            {/* Product Gallery */}
            <div className="order-1 lg:order-1">
              <Suspense fallback={<ProductGallerySkeleton />}>
                <ProductGallery 
                  images={product.images} 
                  productName={product.name}
                />
              </Suspense>
            </div>

            {/* Product Info */}
            <div className="order-2 lg:order-2">
              <Suspense fallback={<ProductInfoSkeleton />}>
                <ProductInfo product={product} />
              </Suspense>
            </div>
          </div>

          {/* Product Recommendations */}
          {recommendations.length > 0 && (
            <Suspense fallback={<RecommendationsSkeleton />}>
              <ProductRecommendations 
                products={recommendations}
                title="Вам может понравиться"
                className="border-t pt-16"
              />
            </Suspense>
          )}
        </div>
      </div>
    </>
  )
}

// Skeleton загрузки для галереи
function ProductGallerySkeleton() {
  return (
    <div className="space-y-4">
      <div className="aspect-square bg-gray-200 animate-pulse rounded-lg" />
      <div className="flex space-x-2">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="w-16 h-16 bg-gray-200 animate-pulse rounded-md" />
        ))}
      </div>
    </div>
  )
}

// Skeleton загрузки для информации о товаре
function ProductInfoSkeleton() {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <div className="h-4 w-16 bg-gray-200 animate-pulse rounded" />
        <div className="h-8 w-3/4 bg-gray-200 animate-pulse rounded" />
        <div className="h-6 w-24 bg-gray-200 animate-pulse rounded" />
      </div>
      <div className="space-y-2">
        <div className="h-4 w-full bg-gray-200 animate-pulse rounded" />
        <div className="h-4 w-3/4 bg-gray-200 animate-pulse rounded" />
      </div>
      <div className="space-y-4">
        <div className="h-6 w-16 bg-gray-200 animate-pulse rounded" />
        <div className="grid grid-cols-3 gap-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="h-12 bg-gray-200 animate-pulse rounded" />
          ))}
        </div>
      </div>
      <div className="h-12 w-full bg-gray-200 animate-pulse rounded" />
    </div>
  )
}

// Skeleton загрузки для рекомендаций
function RecommendationsSkeleton() {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <div className="h-8 w-64 bg-gray-200 animate-pulse rounded mx-auto mb-2" />
        <div className="h-4 w-80 bg-gray-200 animate-pulse rounded mx-auto" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="space-y-4">
            <div className="aspect-[3/4] bg-gray-200 animate-pulse rounded-lg" />
            <div className="space-y-2">
              <div className="h-4 w-3/4 bg-gray-200 animate-pulse rounded" />
              <div className="h-4 w-1/2 bg-gray-200 animate-pulse rounded" />
              <div className="h-4 w-1/3 bg-gray-200 animate-pulse rounded" />
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Генерация метаданных для SEO
export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  try {
    const product = await getProductById(params.id)
    
    const title = `${product.name} | ValDem`
    const description = product.description || 
      `${product.name} - премиальная женская одежда от ValDem. ${product.material ? `Материал: ${product.material}.` : ''} Быстрая доставка по России.`
    
    const images = product.images.map(img => ({
      url: img.url,
      alt: img.alt || product.name,
    }))

    return {
      title,
      description,
      keywords: [
        product.name,
        product.category.name,
        product.material,
        'ValDem',
        'женская одежда',
        'премиум',
        'российский бренд'
      ].filter(Boolean).join(', '),
      openGraph: {
        title,
        description,
        type: 'website',
        images,
        siteName: 'ValDem',
      },
      twitter: {
        card: 'summary_large_image',
        title,
        description,
        images: images.map(img => img.url),
      },
      alternates: {
        canonical: `/product/${product.id}`
      }
    }
  } catch {
    return {
      title: 'Товар не найден | ValDem',
      description: 'Запрашиваемый товар не найден в каталоге ValDem'
    }
  }
}