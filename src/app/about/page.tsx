import { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { Card, CardContent } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Heart, 
  Users, 
  Award, 
  Scissors, 
  Sparkles, 
  Crown,
  ArrowRight 
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'О нас | ValDem',
  description: 'История московского бренда премиальной женской одежды ValDem. Философия дизайна, команда, ценности качества и стиля.',
}

const values = [
  {
    icon: Crown,
    title: 'Премиальное качество',
    description: 'Используем только лучшие ткани от ведущих европейских производителей и высокоточные технологии пошива.'
  },
  {
    icon: Scissors,
    title: 'Индивидуальный подход',
    description: 'Каждая модель создается с учетом особенностей женской фигуры для идеальной посадки.'
  },
  {
    icon: Sparkles,
    title: 'Современный дизайн',
    description: 'Сочетаем классические силуэты с актуальными трендами, создавая вневременную элегантность.'
  },
  {
    icon: Heart,
    title: 'Любовь к деталям',
    description: 'Тщательно продумываем каждый элемент: от выбора фурнитуры до финальной отделки.'
  }
]

const team = [
  {
    name: 'Валентина Демидова',
    role: 'Основатель и главный дизайнер',
    description: 'Выпускница Московского текстильного института с 15-летним опытом в fashion-индустрии.',
    image: '/images/team/valentina.jpg'
  },
  {
    name: 'Анна Кузнецова',
    role: 'Технолог производства',
    description: 'Эксперт по качеству с опытом работы в luxury сегменте более 10 лет.',
    image: '/images/team/anna.jpg'
  },
  {
    name: 'Мария Волкова',
    role: 'Head of Design',
    description: 'Талантливый дизайнер, создающий коллекции, которые влюбляют в себя с первого взгляда.',
    image: '/images/team/maria.jpg'
  }
]

export default function AboutPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative h-[60vh] min-h-[400px] bg-gradient-to-r from-gray-900 to-gray-700 text-white">
        <div className="absolute inset-0 bg-black/30" />
        <div className="relative container mx-auto px-4 h-full flex items-center">
          <div className="max-w-2xl">
            <Badge variant="outline" className="mb-4 text-white border-white/50">
              Основан в 2018 году в Москве
            </Badge>
            <h1 className="text-4xl md:text-6xl font-serif font-bold mb-6 leading-tight">
              О бренде ValDem
            </h1>
            <p className="text-xl md:text-2xl text-gray-200 leading-relaxed">
              Мы создаем премиальную женскую одежду, которая подчеркивает индивидуальность 
              и природную красоту каждой женщины.
            </p>
          </div>
        </div>
      </section>

      {/* Breadcrumbs */}
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center space-x-2 text-sm text-muted-foreground">
          <Link href="/" className="hover:text-foreground">Главная</Link>
          <span>/</span>
          <span className="text-foreground">О нас</span>
        </nav>
      </div>

      {/* История бренда */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                История бренда
              </h2>
              <div className="prose prose-lg max-w-none">
                <p className="text-gray-600 leading-relaxed mb-6">
                  ValDem родился в 2018 году в самом сердце Москвы из желания создать 
                  по-настоящему качественную женскую одежду, которая будет служить годами 
                  и не потеряет своей актуальности.
                </p>
                <p className="text-gray-600 leading-relaxed mb-6">
                  Основатель бренда Валентина Демидова, работая в крупных fashion-ретейлерах, 
                  поняла, что рынку не хватает одежды, которая сочетала бы в себе современный 
                  дизайн, премиальное качество и доступность.
                </p>
                <p className="text-gray-600 leading-relaxed">
                  Сегодня ValDem — это команда профессионалов, создающая коллекции для женщин, 
                  которые ценят качество, комфорт и элегантность в каждой детали.
                </p>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-[4/5] relative rounded-lg overflow-hidden shadow-2xl">
                <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                  <span className="text-gray-500 text-lg">История бренда</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Философия дизайна */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
              Философия дизайна
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Мы верим, что одежда должна не просто красиво выглядеть, но и рассказывать историю, 
              подчеркивать индивидуальность и дарить уверенность.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => {
              const Icon = value.icon
              return (
                <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                  <CardContent className="p-8 text-center">
                    <div className="w-16 h-16 mx-auto mb-6 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon className="w-8 h-8 text-primary" />
                    </div>
                    <h3 className="text-xl font-semibold mb-4">{value.title}</h3>
                    <p className="text-gray-600 leading-relaxed">{value.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </div>
      </section>

      {/* Команда */}
      <section className="py-16 bg-white">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
              Наша команда
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Профессионалы с многолетним опытом в fashion-индустрии, объединенные общей страстью к созданию красивой одежды.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {team.map((member, index) => (
              <Card key={index} className="border-0 shadow-lg hover:shadow-xl transition-shadow">
                <CardContent className="p-0">
                  <div className="aspect-[4/5] relative bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                    <span className="text-gray-500">{member.name}</span>
                  </div>
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2">{member.name}</h3>
                    <Badge variant="secondary" className="mb-4">{member.role}</Badge>
                    <p className="text-gray-600 leading-relaxed">{member.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Качество и процесс */}
      <section className="py-16 bg-gray-50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1">
              <div className="aspect-[5/4] relative rounded-lg overflow-hidden shadow-2xl">
                <div className="w-full h-full bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                  <span className="text-gray-500 text-lg">Процесс производства</span>
                </div>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
                Качество на каждом этапе
              </h2>
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">1</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Отбор материалов</h3>
                    <p className="text-gray-600">Работаем только с проверенными поставщиками премиальных тканей из Италии и Франции.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">2</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Дизайн и моделирование</h3>
                    <p className="text-gray-600">Каждая модель проходит несколько этапов примерок и корректировок для идеальной посадки.</p>
                  </div>
                </div>
                <div className="flex items-start space-x-4">
                  <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center flex-shrink-0 mt-1">
                    <span className="text-white text-sm font-semibold">3</span>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold mb-2">Контроль качества</h3>
                    <p className="text-gray-600">Каждое изделие проходит многоступенчатый контроль качества перед попаданием в продажу.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary text-white">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-serif font-bold mb-6">
            Познакомьтесь с нашими коллекциями
          </h2>
          <p className="text-xl mb-8 text-white/90 max-w-2xl mx-auto">
            Откройте для себя мир элегантной женской одежды, созданной с любовью к деталям и заботой о качестве.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center px-8 py-4 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
            >
              Посмотреть каталог
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center px-8 py-4 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary transition-colors"
            >
              Связаться с нами
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}