import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ContactForm } from '@/components/contact/contact-form'
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Navigation,
  Store,
  Car,
  Train
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Контакты | ValDem',
  description: 'Контактная информация ValDem: адреса шоурумов в Москве, телефоны, часы работы, форма обратной связи.',
}

const showrooms = [
  {
    id: 'showroom-1',
    name: 'Шоурум на Тверской',
    address: 'ул. Тверская, д. 12, стр. 1',
    district: 'ЦАО, м. Тверская',
    phone: '+7 (495) 123-45-67',
    email: 'tverskaya@valdem.ru',
    hours: {
      weekdays: '10:00 - 21:00',
      weekend: '10:00 - 20:00'
    },
    features: ['Полная коллекция', 'Персональный стилист', 'VIP-примерочная'],
    transport: [
      'м. Тверская (2 мин пешком)',
      'м. Охотный ряд (5 мин пешком)',
      'Остановка "Тверская площадь"'
    ]
  },
  {
    id: 'showroom-2',
    name: 'Шоурум в ЦДМ',
    address: 'Театральный проезд, д. 5/1, 3 этаж',
    district: 'ЦАО, м. Площадь Революции',
    phone: '+7 (495) 987-65-43',
    email: 'cdm@valdem.ru',
    hours: {
      weekdays: '10:00 - 22:00',
      weekend: '10:00 - 22:00'
    },
    features: ['Новые коллекции', 'Экспресс-подгонка', 'Упаковка подарков'],
    transport: [
      'м. Площадь Революции (1 мин пешком)',
      'м. Театральная (3 мин пешком)',
      'Парковка в ЦДМ'
    ]
  }
]

const contactInfo = [
  {
    icon: Phone,
    title: 'Телефон',
    primary: '+7 (495) 123-45-67',
    secondary: 'Ежедневно с 9:00 до 21:00',
    link: 'tel:+74951234567'
  },
  {
    icon: Mail,
    title: 'Email',
    primary: 'hello@valdem.ru',
    secondary: 'Ответим в течение 2 часов',
    link: 'mailto:hello@valdem.ru'
  },
  {
    icon: Store,
    title: 'Шоурумы',
    primary: '2 точки в Москве',
    secondary: 'Работаем без выходных',
    link: '#showrooms'
  }
]

export default function ContactPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-12">
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">Главная</Link>
            <span>/</span>
            <span className="text-foreground">Контакты</span>
          </nav>
          
          <div className="max-w-3xl">
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
              Свяжитесь с нами
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Мы всегда готовы помочь вам с выбором, ответить на вопросы о товарах 
              или оказать поддержку по заказу. Выберите удобный способ связи.
            </p>
          </div>
        </div>
      </section>

      {/* Контактная информация */}
      <section className="py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            {contactInfo.map((info, index) => {
              const Icon = info.icon
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2">{info.title}</h3>
                    <a 
                      href={info.link}
                      className="text-primary font-medium hover:underline block mb-1"
                    >
                      {info.primary}
                    </a>
                    <p className="text-sm text-muted-foreground">{info.secondary}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Форма обратной связи */}
            <div>
              <ContactForm />
            </div>

            {/* Карта и дополнительная информация */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <MapPin className="h-5 w-5 mr-2" />
                    Карта
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="aspect-video bg-gray-200 rounded-lg flex items-center justify-center">
                    <span className="text-gray-500">Интерактивная карта Москвы</span>
                  </div>
                  <p className="text-sm text-muted-foreground mt-4">
                    Наши шоурумы расположены в центре Москвы рядом с основными транспортными узлами.
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Полезная информация</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Clock className="w-4 h-4 mr-2" />
                      Время ответа
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      На email отвечаем в течение 2 часов в рабочее время. 
                      По телефону - сразу или перезваниваем в течение 15 минут.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Персональные консультации</h4>
                    <p className="text-sm text-muted-foreground">
                      Запишитесь на персональную консультацию со стилистом 
                      в любом из наших шоурумов. Бесплатно при покупке от 15 000 ₽.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Корпоративные клиенты</h4>
                    <p className="text-sm text-muted-foreground">
                      Предлагаем специальные условия для корпоративных клиентов 
                      и организации корпоративного гардероба.
                    </p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Шоурумы */}
      <section id="showrooms" className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-4">
              Наши шоурумы
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Приглашаем вас посетить наши шоурумы в центре Москвы для персонального подбора и примерки.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {showrooms.map((showroom) => (
              <Card key={showroom.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-xl mb-2">{showroom.name}</CardTitle>
                      <Badge variant="secondary">{showroom.district}</Badge>
                    </div>
                    <Store className="w-6 h-6 text-primary" />
                  </div>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <h4 className="font-medium mb-2 flex items-center">
                        <MapPin className="w-4 h-4 mr-2" />
                        Адрес
                      </h4>
                      <p className="text-sm text-muted-foreground">{showroom.address}</p>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2 flex items-center">
                        <Phone className="w-4 h-4 mr-2" />
                        Телефон
                      </h4>
                      <a 
                        href={`tel:${showroom.phone.replace(/\s/g, '')}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {showroom.phone}
                      </a>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2 flex items-center">
                        <Mail className="w-4 h-4 mr-2" />
                        Email
                      </h4>
                      <a 
                        href={`mailto:${showroom.email}`}
                        className="text-sm text-primary hover:underline"
                      >
                        {showroom.email}
                      </a>
                    </div>

                    <div>
                      <h4 className="font-medium mb-2 flex items-center">
                        <Clock className="w-4 h-4 mr-2" />
                        Режим работы
                      </h4>
                      <div className="text-sm text-muted-foreground">
                        <p>Пн-Пт: {showroom.hours.weekdays}</p>
                        <p>Сб-Вс: {showroom.hours.weekend}</p>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Особенности</h4>
                    <div className="flex flex-wrap gap-2">
                      {showroom.features.map((feature, index) => (
                        <Badge key={index} variant="outline" className="text-xs">
                          {feature}
                        </Badge>
                      ))}
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2 flex items-center">
                      <Navigation className="w-4 h-4 mr-2" />
                      Как добраться
                    </h4>
                    <ul className="text-sm text-muted-foreground space-y-1">
                      {showroom.transport.map((transport, index) => (
                        <li key={index} className="flex items-center">
                          {transport.includes('м.') ? (
                            <Train className="w-3 h-3 mr-2 flex-shrink-0" />
                          ) : transport.includes('Парковка') ? (
                            <Car className="w-3 h-3 mr-2 flex-shrink-0" />
                          ) : (
                            <MapPin className="w-3 h-3 mr-2 flex-shrink-0" />
                          )}
                          {transport}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
    </div>
  )
}