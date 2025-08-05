import { Metadata } from 'next'
import { HeroSection } from '@/components/home/hero-section'
import { FeaturedProducts } from '@/components/home/featured-products'
import { AboutBrand } from '@/components/home/about-brand'
import { CTASection } from '@/components/home/cta-section'

export const metadata: Metadata = {
  title: 'ValDem - Премиальная женская одежда | Элегантность в каждой детали',
  description: 'Откройте для себя коллекцию изысканной женской одежды ValDem. Качество, стиль и элегантность в каждой детали. Доставка по всей России.',
  keywords: 'валдем, женская одежда, платья, премиальная одежда, элегантная одежда, качественная одежда, стильная одежда',
  openGraph: {
    title: 'ValDem - Премиальная женская одежда',
    description: 'Коллекция изысканной женской одежды. Качество, стиль и элегантность в каждой детали.',
    type: 'website',
    locale: 'ru_RU',
    url: 'https://valdem.ru',
    siteName: 'ValDem',
    images: [
      {
        url: 'https://valdem.ru/og-image.jpg',
        width: 1200,
        height: 630,
        alt: 'ValDem - Премиальная женская одежда'
      }
    ]
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ValDem - Премиальная женская одежда',
    description: 'Коллекция изысканной женской одежды. Качество, стиль и элегантность в каждой детали.',
    images: ['https://valdem.ru/og-image.jpg']
  },
  alternates: {
    canonical: 'https://valdem.ru'
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  verification: {
    google: 'google-site-verification-code',
    yandex: 'yandex-verification-code'
  }
}

const jsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: 'ValDem',
  description: 'Премиальная женская одежда',
  url: 'https://valdem.ru',
  logo: 'https://valdem.ru/logo.png',
  image: 'https://valdem.ru/og-image.jpg',
  sameAs: [
    'https://instagram.com/valdem_official',
    'https://facebook.com/valdem',
    'https://vk.com/valdem'
  ],
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: '+7-999-123-45-67',
    contactType: 'customer service',
    availableLanguage: 'Russian'
  },
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'ул. Тверская, 15',
    addressLocality: 'Москва',
    addressCountry: 'RU'
  }
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      
      <main className="min-h-screen">
        <HeroSection />
        <FeaturedProducts />
        <AboutBrand />
        <CTASection />
      </main>
    </>
  )
}