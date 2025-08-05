import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Ruler, 
  Info, 
  CheckCircle, 
  AlertCircle,
  Shirt,
  Users,
  Target
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Размерная сетка | ValDem',
  description: 'Подробная размерная сетка женской одежды ValDem. Таблицы размеров, советы по выбору размера, соответствие российских и международных размеров.',
}

const sizeCharts = {
  dresses: {
    title: 'Платья и топы',
    headers: ['Российский размер', 'Международный', 'Обхват груди (см)', 'Обхват талии (см)', 'Обхват бедер (см)'],
    rows: [
      ['40-42', 'XS', '82-86', '62-66', '88-92'],
      ['44-46', 'S', '86-90', '66-70', '92-96'],
      ['46-48', 'M', '90-94', '70-74', '96-100'],
      ['48-50', 'L', '94-98', '74-78', '100-104'],
      ['50-52', 'XL', '98-102', '78-82', '104-108'],
      ['52-54', 'XXL', '102-106', '82-86', '108-112'],
    ]
  },
  bottoms: {
    title: 'Брюки и юбки',
    headers: ['Российский размер', 'Международный', 'Обхват талии (см)', 'Обхват бедер (см)', 'Длина по внутр. шву (см)'],
    rows: [
      ['40-42', 'XS', '62-66', '88-92', '76-78'],
      ['44-46', 'S', '66-70', '92-96', '78-80'],
      ['46-48', 'M', '70-74', '96-100', '80-82'],
      ['48-50', 'L', '74-78', '100-104', '82-84'],
      ['50-52', 'XL', '78-82', '104-108', '84-86'],
      ['52-54', 'XXL', '82-86', '108-112', '86-88'],
    ]
  },
  outerwear: {
    title: 'Верхняя одежда',
    headers: ['Российский размер', 'Международный', 'Обхват груди (см)', 'Длина рукава (см)', 'Длина изделия (см)'],
    rows: [
      ['40-42', 'XS', '82-86', '58-60', '55-60'],
      ['44-46', 'S', '86-90', '60-62', '60-65'],
      ['46-48', 'M', '90-94', '62-64', '65-70'],
      ['48-50', 'L', '94-98', '64-66', '70-75'],
      ['50-52', 'XL', '98-102', '66-68', '75-80'],
      ['52-54', 'XXL', '102-106', '68-70', '80-85'],
    ]
  }
}

const measurementTips = [
  {
    icon: Target,
    title: 'Обхват груди',
    description: 'Измеряйте по самой широкой части груди, лента должна проходить параллельно полу.'
  },
  {
    icon: Target,
    title: 'Обхват талии',
    description: 'Измеряйте в самой узкой части талии, обычно это на 2-3 см выше пупка.'
  },
  {
    icon: Target,
    title: 'Обхват бедер',
    description: 'Измеряйте по самой широкой части бедер, лента должна быть параллельна полу.'
  },
  {
    icon: Ruler,
    title: 'Длина рукава',
    description: 'От плечевой точки до запястья при слегка согнутой в локте руке.'
  }
]

const sizingTips = [
  {
    icon: CheckCircle,
    title: 'Правильное измерение',
    points: [
      'Измеряйтесь в нижнем белье или облегающей одежде',
      'Используйте сантиметровую ленту, не натягивая её слишком туго',
      'Попросите кого-то помочь вам с измерениями для точности',
      'Измеряйтесь в течение дня, объемы могут меняться'
    ]
  },
  {
    icon: Info,
    title: 'Выбор размера',
    points: [
      'При сомнениях между размерами выбирайте больший',
      'Учитывайте особенности фигуры и личные предпочтения посадки',
      'Для облегающих моделей берите точный размер',
      'Для свободных силуэтов можно взять размер меньше'
    ]
  },
  {
    icon: AlertCircle,
    title: 'Важно помнить',
    points: [
      'Размеры могут незначительно варьироваться между коллекциями',
      'Натуральные ткани могут давать усадку после стирки',
      'Обратите внимание на состав ткани при выборе размера',
      'При возникновении вопросов обращайтесь к консультантам'
    ]
  }
]

const internationalSizes = [
  { country: 'Россия', sizes: ['40', '42', '44', '46', '48', '50', '52', '54'] },
  { country: 'Европа', sizes: ['32', '34', '36', '38', '40', '42', '44', '46'] },
  { country: 'США', sizes: ['2', '4', '6', '8', '10', '12', '14', '16'] },
  { country: 'Великобритания', sizes: ['6', '8', '10', '12', '14', '16', '18', '20'] },
  { country: 'Международный', sizes: ['XS', 'S', 'S/M', 'M', 'L', 'XL', 'XXL', 'XXXL'] }
]

export default function SizeGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-12">
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">Главная</Link>
            <span>/</span>
            <span className="text-foreground">Размерная сетка</span>
          </nav>
          
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4">
              Руководство по размерам
            </Badge>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
              Размерная сетка
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Подробные таблицы размеров для всех категорий одежды ValDem, 
              советы по измерению и выбору идеального размера.
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Советы по измерению */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Как правильно измерить параметры
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Правильные измерения — основа идеальной посадки. Следуйте нашим рекомендациям для точного результата.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {measurementTips.map((tip, index) => {
              const Icon = tip.icon
              return (
                <Card key={index} className="border-0 shadow-lg">
                  <CardContent className="p-6 text-center">
                    <div className="w-12 h-12 mx-auto mb-4 bg-primary/10 rounded-full flex items-center justify-center">
                      <Icon className="w-6 h-6 text-primary" />
                    </div>
                    <h3 className="font-semibold mb-2">{tip.title}</h3>
                    <p className="text-sm text-gray-600">{tip.description}</p>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Таблицы размеров */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Таблицы размеров
            </h2>
            <p className="text-lg text-gray-600">
              Выберите категорию одежды для просмотра соответствующей размерной сетки.
            </p>
          </div>

          <Tabs defaultValue="dresses" className="w-full">
            <TabsList className="grid w-full grid-cols-3 mb-8">
              <TabsTrigger value="dresses" className="flex items-center">
                <Shirt className="w-4 h-4 mr-2" />
                Платья и топы
              </TabsTrigger>
              <TabsTrigger value="bottoms">Брюки и юбки</TabsTrigger>
              <TabsTrigger value="outerwear">Верхняя одежда</TabsTrigger>
            </TabsList>

            {Object.entries(sizeCharts).map(([key, chart]) => (
              <TabsContent key={key} value={key}>
                <Card>
                  <CardHeader>
                    <CardTitle>{chart.title}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="overflow-x-auto">
                      <table className="w-full border-collapse">
                        <thead>
                          <tr className="border-b">
                            {chart.headers.map((header, index) => (
                              <th key={index} className="text-left p-3 font-semibold text-sm">
                                {header}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {chart.rows.map((row, rowIndex) => (
                            <tr key={rowIndex} className="border-b hover:bg-gray-50">
                              {row.map((cell, cellIndex) => (
                                <td key={cellIndex} className="p-3 text-sm">
                                  {cellIndex === 0 ? (
                                    <Badge variant="outline">{cell}</Badge>
                                  ) : cellIndex === 1 ? (
                                    <Badge>{cell}</Badge>
                                  ) : (
                                    cell
                                  )}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            ))}
          </Tabs>
        </section>

        {/* Международные размеры */}
        <section className="mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Соответствие международных размеров
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full border-collapse">
                  <thead>
                    <tr className="border-b">
                      <th className="text-left p-3 font-semibold">Страна/Стандарт</th>
                      {Array.from({ length: 8 }, (_, i) => (
                        <th key={i} className="text-center p-3 font-semibold text-sm">
                          {i + 1}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {internationalSizes.map((standard, index) => (
                      <tr key={index} className="border-b hover:bg-gray-50">
                        <td className="p-3 font-medium">{standard.country}</td>
                        {standard.sizes.map((size, sizeIndex) => (
                          <td key={sizeIndex} className="text-center p-3">
                            <Badge 
                              variant={standard.country === 'Россия' ? 'default' : 'secondary'}
                              className="text-xs"
                            >
                              {size}
                            </Badge>
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Советы по выбору размера */}
        <section>
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Советы по выбору размера
            </h2>
            <p className="text-lg text-gray-600">
              Полезные рекомендации для правильного выбора размера одежды.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {sizingTips.map((section, index) => {
              const Icon = section.icon
              return (
                <Card key={index} className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Icon className="w-5 h-5 mr-2" />
                      {section.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {section.points.map((point, pointIndex) => (
                        <li key={pointIndex} className="flex items-start text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0" />
                          <span className="text-gray-600">{point}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Дополнительная помощь */}
        <section className="mt-12">
          <Card className="bg-primary text-white border-0">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">
                Нужна помощь с выбором размера?
              </h3>
              <p className="text-lg text-white/90 mb-6 max-w-2xl mx-auto">
                Наши консультанты помогут вам подобрать идеальный размер. 
                Обращайтесь в любой удобный способ.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-6 py-3 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Связаться с консультантом
                </Link>
                <Link
                  href="tel:+74951234567"
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary transition-colors"
                >
                  Позвонить: +7 (495) 123-45-67
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}