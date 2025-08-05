import { Metadata } from 'next'
import Link from 'next/link'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { 
  Droplets, 
  Wind, 
  Thermometer, 
  AlertTriangle, 
  CheckCircle,
  X,
  Snowflake,
  Sun,
  Shirt,
  Sparkles
} from 'lucide-react'

export const metadata: Metadata = {
  title: 'Уход за одеждой | ValDem',
  description: 'Подробные рекомендации по уходу за одеждой ValDem. Советы по стирке, сушке и хранению для разных типов тканей.',
}

const fabricCare = {
  cotton: {
    title: 'Хлопок',
    icon: Shirt,
    color: 'bg-green-100 text-green-700',
    description: 'Натуральная, дышащая ткань, требующая деликатного ухода для сохранения формы и цвета.',
    washing: {
      temperature: '30-40°C',
      mode: 'Деликатный режим',
      detergent: 'Мягкое средство без отбеливателей',
      tips: [
        'Выворачивайте наизнанку перед стиркой',
        'Не замачивайте цветные изделия надолго',
        'Стирайте отдельно от синтетики'
      ]
    },
    drying: {
      method: 'Естественная сушка',
      location: 'В тени, на свежем воздухе',
      tips: [
        'Избегайте прямых солнечных лучей',
        'Не выкручивайте, слегка отжимайте',
        'Расправляйте складки сразу после стирки'
      ]
    },
    ironing: {
      temperature: 'Средняя (150-200°C)',
      steam: 'Можно использовать пар',
      tips: [
        'Гладьте слегка влажным',
        'Используйте защитную ткань для темных цветов'
      ]
    },
    storage: [
      'Храните в сухом, проветриваемом месте',
      'Используйте чехлы из натуральных материалов',
      'Периодически проветривайте'
    ]
  },
  silk: {
    title: 'Шелк',
    icon: Sparkles,
    color: 'bg-purple-100 text-purple-700',
    description: 'Роскошная натуральная ткань, требующая особо бережного ухода для сохранения блеска и текстуры.',
    washing: {
      temperature: '20-30°C или ручная стирка',
      mode: 'Деликатный режим или ручная стирка',
      detergent: 'Специальное средство для шелка',
      tips: [
        'Никогда не замачивайте шелковые изделия',
        'Стирайте каждое изделие отдельно',
        'Избегайте сильного трения и выкручивания'
      ]
    },
    drying: {
      method: 'Естественная сушка в горизонтальном положении',
      location: 'В тени, на полотенце',
      tips: [
        'Никогда не сушите на солнце',
        'Не вешайте - может деформироваться',
        'Аккуратно промокните лишнюю влагу полотенцем'
      ]
    },
    ironing: {
      temperature: 'Низкая (100-120°C)',
      steam: 'Без пара, через защитную ткань',
      tips: [
        'Гладьте с изнаночной стороны',
        'Используйте хлопковую ткань как прокладку',
        'Не брызгайте водой на шелк'
      ]
    },
    storage: [
      'Храните в чехлах из дышащих материалов',
      'Избегайте пластиковых пакетов',
      'Используйте мягкие плечики для блузок',
      'Храните платья в горизонтальном положении'
    ]
  },
  wool: {
    title: 'Шерсть',
    icon: Snowflake,
    color: 'bg-blue-100 text-blue-700',
    description: 'Теплая натуральная ткань с отличными терморегулирующими свойствами, требующая специального ухода.',
    washing: {
      temperature: '20-30°C',
      mode: 'Ручная стирка или режим "Шерсть"',
      detergent: 'Специальное средство для шерсти',
      tips: [
        'Стирайте быстро, не замачивайте',
        'Не трите и не выкручивайте',
        'Используйте кондиционер для шерсти'
      ]
    },
    drying: {
      method: 'Горизонтальная сушка на полотенце',
      location: 'В проветриваемом помещении',
      tips: [
        'Придайте изделию первоначальную форму',
        'Меняйте полотенце по мере впитывания влаги',
        'Никогда не сушите на батарее или обогревателе'
      ]
    },
    ironing: {
      temperature: 'Низкая-средняя (120-150°C)',
      steam: 'Через влажную ткань',
      tips: [
        'Используйте режим для шерсти',
        'Не давите сильно утюгом',
        'Дайте изделию остыть перед тем, как убрать'
      ]
    },
    storage: [
      'Храните в сложенном виде в ящиках',
      'Используйте средства от моли',
      'Проветривайте раз в сезон',
      'Не вешайте тяжелые изделия на плечики'
    ]
  },
  viscose: {
    title: 'Вискоза',
    icon: Wind,
    color: 'bg-orange-100 text-orange-700',
    description: 'Искусственная ткань из натуральных волокон с отличной драпировкой и воздухопроницаемостью.',
    washing: {
      temperature: '30°C',
      mode: 'Деликатный режим',
      detergent: 'Мягкое жидкое средство',
      tips: [
        'Стирайте с похожими по цвету тканями',
        'Не перегружайте машину',
        'Избегайте долгого замачивания'
      ]
    },
    drying: {
      method: 'Вертикальная сушка на плечиках',
      location: 'В тени, с хорошей вентиляцией',
      tips: [
        'Расправьте все складки сразу после стирки',
        'Не выкручивайте, слегка отожмите',
        'Сушите вдали от отопительных приборов'
      ]
    },
    ironing: {
      temperature: 'Средняя (150°C)',
      steam: 'Можно использовать пар',
      tips: [
        'Гладьте слегка влажным',
        'Используйте вертикальный отпариватель для деликатных изделий'
      ]
    },
    storage: [
      'Храните на плечиках для сохранения формы',
      'Используйте чехлы для защиты от пыли',
      'Избегайте прямого контакта с металлическими элементами'
    ]
  }
}

const generalTips = [
  {
    icon: CheckCircle,
    title: 'Перед первой стиркой',
    tips: [
      'Внимательно изучите ярлык по уходу',
      'Проверьте карманы на наличие посторонних предметов',
      'Застегните все молнии и пуговицы',
      'Выверните изделие наизнанку для защиты цвета'
    ]
  },
  {
    icon: Thermometer,
    title: 'Температурный режим',
    tips: [
      'Всегда соблюдайте рекомендованную температуру',
      'При сомнениях выбирайте более низкую температуру',
      'Горячая вода может привести к усадке и выцветанию',
      'Холодная вода подходит для большинства тканей'
    ]
  },
  {
    icon: Droplets,
    title: 'Средства для стирки',
    tips: [
      'Используйте качественные средства без агрессивных компонентов',
      'Для цветных тканей - средства с защитой цвета',
      'Для белых изделий - средства с оптическими отбеливателями',
      'Кондиционер поможет сохранить мягкость тканей'
    ]
  }
]

const symbols = [
  { symbol: '30°', meaning: 'Стирка при 30°C', icon: Thermometer, allowed: true },
  { symbol: '🚫', meaning: 'Не стирать', icon: X, allowed: false },
  { symbol: '◯', meaning: 'Сухая чистка', icon: CheckCircle, allowed: true },
  { symbol: '☀️', meaning: 'Можно сушить на солнце', icon: Sun, allowed: true },
  { symbol: '❄️', meaning: 'Сушить в тени', icon: Snowflake, allowed: true },
  { symbol: '🔥', meaning: 'Высокая температура глажки', icon: Thermometer, allowed: true },
  { symbol: '💧', meaning: 'Можно отбеливать', icon: Droplets, allowed: true },
  { symbol: '⚠️', meaning: 'Осторожно - деликатная ткань', icon: AlertTriangle, allowed: true }
]

export default function CareGuidePage() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Hero Section */}
      <section className="bg-white border-b">
        <div className="container mx-auto px-4 py-12">
          <nav className="flex items-center space-x-2 text-sm text-muted-foreground mb-6">
            <Link href="/" className="hover:text-foreground">Главная</Link>
            <span>/</span>
            <span className="text-foreground">Уход за одеждой</span>
          </nav>
          
          <div className="max-w-3xl">
            <Badge variant="secondary" className="mb-4">
              Руководство по уходу
            </Badge>
            <h1 className="text-4xl md:text-5xl font-serif font-bold mb-6">
              Уход за одеждой
            </h1>
            <p className="text-xl text-gray-600 leading-relaxed">
              Правильный уход продлевает жизнь вашей одежды и сохраняет её первоначальный вид. 
              Следуйте нашим рекомендациям для каждого типа ткани.
            </p>
          </div>
        </div>
      </section>

      <div className="container mx-auto px-4 py-12">
        {/* Общие советы */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Общие правила ухода
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Основные принципы, которые помогут сохранить качество и внешний вид любой одежды.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {generalTips.map((section, index) => {
              const Icon = section.icon
              return (
                <Card key={index} className="border-0 shadow-lg">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <Icon className="w-5 h-5 mr-2 text-primary" />
                      {section.title}
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-3">
                      {section.tips.map((tip, tipIndex) => (
                        <li key={tipIndex} className="flex items-start text-sm">
                          <div className="w-1.5 h-1.5 rounded-full bg-primary mt-2 mr-3 flex-shrink-0" />
                          <span className="text-gray-600">{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              )
            })}
          </div>
        </section>

        {/* Уход по типам тканей */}
        <section className="mb-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-serif font-bold mb-4">
              Уход по типам тканей
            </h2>
            <p className="text-lg text-gray-600">
              Каждая ткань требует особого подхода. Выберите материал для получения детальных инструкций.
            </p>
          </div>

          <Tabs defaultValue="cotton" className="w-full">
            <TabsList className="grid w-full grid-cols-4 mb-8">
              {Object.entries(fabricCare).map(([key, fabric]) => {
                const Icon = fabric.icon
                return (
                  <TabsTrigger key={key} value={key} className="flex items-center">
                    <Icon className="w-4 h-4 mr-2" />
                    {fabric.title}
                  </TabsTrigger>
                )
              })}
            </TabsList>

            {Object.entries(fabricCare).map(([key, fabric]) => {
              const Icon = fabric.icon
              return (
                <TabsContent key={key} value={key}>
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Описание ткани */}
                    <div className="lg:col-span-3 mb-6">
                      <Card className="border-0 shadow-lg">
                        <CardContent className="p-6">
                          <div className="flex items-center mb-4">
                            <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 ${fabric.color}`}>
                              <Icon className="w-6 h-6" />
                            </div>
                            <div>
                              <h3 className="text-2xl font-bold">{fabric.title}</h3>
                              <p className="text-gray-600">{fabric.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>

                    {/* Стирка */}
                    <Card className="border-0 shadow-lg">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Droplets className="w-5 h-5 mr-2 text-blue-500" />
                          Стирка
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-1">Температура</h4>
                          <Badge variant="outline">{fabric.washing.temperature}</Badge>
                        </div>
                        <div>
                          <h4 className="font-medium mb-1">Режим</h4>
                          <p className="text-sm text-gray-600">{fabric.washing.mode}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-1">Средство</h4>
                          <p className="text-sm text-gray-600">{fabric.washing.detergent}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Советы</h4>
                          <ul className="space-y-1">
                            {fabric.washing.tips.map((tip, index) => (
                              <li key={index} className="flex items-start text-xs">
                                <div className="w-1 h-1 rounded-full bg-blue-500 mt-1.5 mr-2 flex-shrink-0" />
                                <span className="text-gray-600">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Сушка */}
                    <Card className="border-0 shadow-lg">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Wind className="w-5 h-5 mr-2 text-green-500" />
                          Сушка
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-1">Способ</h4>
                          <p className="text-sm text-gray-600">{fabric.drying.method}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-1">Место</h4>
                          <p className="text-sm text-gray-600">{fabric.drying.location}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Советы</h4>
                          <ul className="space-y-1">
                            {fabric.drying.tips.map((tip, index) => (
                              <li key={index} className="flex items-start text-xs">
                                <div className="w-1 h-1 rounded-full bg-green-500 mt-1.5 mr-2 flex-shrink-0" />
                                <span className="text-gray-600">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>

                    {/* Глажка и хранение */}
                    <Card className="border-0 shadow-lg">
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Thermometer className="w-5 h-5 mr-2 text-orange-500" />
                          Глажка и хранение
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div>
                          <h4 className="font-medium mb-1">Температура</h4>
                          <Badge variant="outline">{fabric.ironing.temperature}</Badge>
                        </div>
                        <div>
                          <h4 className="font-medium mb-1">Пар</h4>
                          <p className="text-sm text-gray-600">{fabric.ironing.steam}</p>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Советы по глажке</h4>
                          <ul className="space-y-1 mb-4">
                            {fabric.ironing.tips.map((tip, index) => (
                              <li key={index} className="flex items-start text-xs">
                                <div className="w-1 h-1 rounded-full bg-orange-500 mt-1.5 mr-2 flex-shrink-0" />
                                <span className="text-gray-600">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-2">Хранение</h4>
                          <ul className="space-y-1">
                            {fabric.storage.map((tip, index) => (
                              <li key={index} className="flex items-start text-xs">
                                <div className="w-1 h-1 rounded-full bg-purple-500 mt-1.5 mr-2 flex-shrink-0" />
                                <span className="text-gray-600">{tip}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
              )
            })}
          </Tabs>
        </section>

        {/* Символы ухода */}
        <section className="mb-12">
          <Card>
            <CardHeader>
              <CardTitle>Расшифровка символов на ярлыках</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-6">
                Внимательно изучайте ярлыки на одежде - они содержат важную информацию по уходу.
              </p>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {symbols.map((symbol, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50">
                    <div className="text-2xl">{symbol.symbol}</div>
                    <div>
                      <p className="text-sm font-medium">{symbol.meaning}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* CTA */}
        <section>
          <Card className="bg-primary text-white border-0">
            <CardContent className="p-8 text-center">
              <h3 className="text-2xl font-bold mb-4">
                Остались вопросы по уходу?
              </h3>
              <p className="text-lg text-white/90 mb-6 max-w-2xl mx-auto">
                Наши консультанты готовы дать персональные рекомендации по уходу 
                за конкретными изделиями из вашего гардероба.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link
                  href="/contact"
                  className="inline-flex items-center justify-center px-6 py-3 bg-white text-primary font-semibold rounded-lg hover:bg-gray-100 transition-colors"
                >
                  Задать вопрос консультанту
                </Link>
                <Link
                  href="/size-guide"
                  className="inline-flex items-center justify-center px-6 py-3 border-2 border-white text-white font-semibold rounded-lg hover:bg-white hover:text-primary transition-colors"
                >
                  Размерная сетка
                </Link>
              </div>
            </CardContent>
          </Card>
        </section>
      </div>
    </div>
  )
}