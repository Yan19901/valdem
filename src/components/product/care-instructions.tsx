"use client"

import { useState } from "react"
import { ChevronDown, ChevronUp, Shirt, Droplets, Sun, Zap } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

interface CareInstructionsProps {
  material?: string | null
  composition?: string | null
  care?: string | null
  className?: string
}

// Инструкции по уходу в зависимости от материала
const MATERIAL_CARE_GUIDE: Record<string, {
  icon: React.ComponentType<{ className?: string }>
  instructions: string[]
  warnings: string[]
  tips: string[]
}> = {
  'Кашемир': {
    icon: Shirt,
    instructions: [
      'Только химчистка или деликатная ручная стирка в холодной воде',
      'Использовать специальные средства для кашемира',
      'Сушить в разложенном виде на горизонтальной поверхности',
      'Хранить сложенным, не на вешалке'
    ],
    warnings: [
      'Не отжимать и не выкручивать',
      'Избегать прямых солнечных лучей при сушке',
      'Не использовать отбеливатель'
    ],
    tips: [
      'Используйте щетку для кашемира для удаления катышков',
      'Проветривайте изделие после носки',
      'Храните с саше от моли'
    ]
  },
  'Шелк': {
    icon: Droplets,
    instructions: [
      'Деликатная стирка при температуре не выше 30°C',
      'Использовать специальные средства для шелка',
      'Гладить с изнаночной стороны через ткань',
      'Сушить в тени, избегая прямого солнца'
    ],
    warnings: [
      'Не использовать отбеливатель',
      'Не тереть и не выкручивать',
      'Избегать попадания пота и дезодорантов'
    ],
    tips: [
      'Добавьте немного уксуса в последнее полоскание для блеска',
      'Храните в чехлах из дышащих материалов'
    ]
  },
  'Лен': {
    icon: Sun,
    instructions: [
      'Стирка при температуре 30-40°C',
      'Можно стирать в стиральной машине на деликатном режиме',
      'Гладить во влажном состоянии при высокой температуре',
      'Сушить в расправленном виде'
    ],
    warnings: [
      'Дает усадку при первой стирке',
      'Может сильно мяться'
    ],
    tips: [
      'Снимайте с сушки слегка влажным для легкой глажки',
      'Храните на вешалке для избежания заломов'
    ]
  },
  'Шерсть': {
    icon: Shirt,
    instructions: [
      'Деликатная стирка в прохладной воде (до 30°C)',
      'Использовать специальные средства для шерсти',
      'Сушить в разложенном виде',
      'Гладить через влажную ткань'
    ],
    warnings: [
      'Не замачивать надолго',
      'Избегать резких перепадов температуры',
      'Не выкручивать'
    ],
    tips: [
      'Проветривайте вместо частой стирки',
      'Используйте антистатик'
    ]
  },
  'Хлопок': {
    icon: Shirt,
    instructions: [
      'Стирка при температуре до 60°C',
      'Можно стирать в стиральной машине',
      'Гладить при средней температуре',
      'Сушить в естественных условиях'
    ],
    warnings: [
      'Может давать усадку',
      'Белые изделия стирать отдельно'
    ],
    tips: [
      'Добавляйте кондиционер для мягкости',
      'Храните в проветриваемом месте'
    ]
  }
}

// Общие рекомендации по уходу
const GENERAL_CARE_TIPS = [
  {
    icon: Shirt,
    title: "Стирка",
    description: "Всегда проверяйте ярлык с инструкциями по уходу. При сомнениях выбирайте более деликатный режим."
  },
  {
    icon: Sun,
    title: "Сушка", 
    description: "Избегайте прямых солнечных лучей и батарей. Лучший способ - естественная сушка в тени."
  },
  {
    icon: Zap,
    title: "Глажка",
    description: "Используйте температуру, подходящую для типа ткани. Всегда гладьте с изнаночной стороны."
  },
  {
    icon: Droplets,
    title: "Хранение",
    description: "Храните чистые изделия в проветриваемом месте. Используйте чехлы для защиты от пыли."
  }
]

export function CareInstructions({ material, composition, care, className }: CareInstructionsProps) {
  const [isExpanded, setIsExpanded] = useState(false)

  // Определяем основной материал для получения инструкций
  let primaryMaterial = material
  if (!primaryMaterial && composition) {
    // Пытаемся извлечь основной материал из состава
    const materialMatch = composition.match(/(кашемир|шелк|лен|шерсть|хлопок)/i)
    if (materialMatch) {
      primaryMaterial = materialMatch[1].charAt(0).toUpperCase() + materialMatch[1].slice(1).toLowerCase()
    }
  }

  const careGuide = primaryMaterial ? MATERIAL_CARE_GUIDE[primaryMaterial] : null
  const IconComponent = careGuide?.icon || Shirt

  return (
    <Card className={cn("", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between text-base">
          <div className="flex items-center space-x-2">
            <IconComponent className="w-4 h-4" />
            <span>Уход за изделием</span>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="h-auto p-1"
          >
            {isExpanded ? (
              <ChevronUp className="w-4 h-4" />
            ) : (
              <ChevronDown className="w-4 h-4" />
            )}
          </Button>
        </CardTitle>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Material info */}
        {(material || composition) && (
          <div className="space-y-2">
            {material && (
              <div>
                <span className="text-sm font-medium">Материал: </span>
                <Badge variant="secondary">{material}</Badge>
              </div>
            )}
            {composition && (
              <div className="text-sm">
                <span className="font-medium">Состав: </span>
                <span className="text-gray-600">{composition}</span>
              </div>
            )}
          </div>
        )}

        {/* Custom care instructions */}
        {care && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <h4 className="text-sm font-medium mb-1 text-blue-900">Рекомендации производителя:</h4>
            <p className="text-sm text-blue-800">{care}</p>
          </div>
        )}

        {/* Expanded content */}
        {isExpanded && (
          <div className="space-y-4 pt-2 border-t">
            {/* Material-specific instructions */}
            {careGuide && (
              <div className="space-y-3">
                <h4 className="font-medium text-sm">Специальные рекомендации для {primaryMaterial?.toLowerCase()}</h4>
                
                <div className="space-y-3">
                  <div>
                    <h5 className="text-xs font-medium text-gray-700 mb-1">Инструкции по уходу:</h5>
                    <ul className="text-xs text-gray-600 space-y-1">
                      {careGuide.instructions.map((instruction, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-green-500 mr-1">•</span>
                          {instruction}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="text-xs font-medium text-red-700 mb-1">Важные предупреждения:</h5>
                    <ul className="text-xs text-red-600 space-y-1">
                      {careGuide.warnings.map((warning, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-red-500 mr-1">⚠</span>
                          {warning}
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="text-xs font-medium text-blue-700 mb-1">Полезные советы:</h5>
                    <ul className="text-xs text-blue-600 space-y-1">
                      {careGuide.tips.map((tip, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-blue-500 mr-1">💡</span>
                          {tip}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* General care tips */}
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Общие рекомендации по уходу</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {GENERAL_CARE_TIPS.map((tip, index) => {
                  const TipIcon = tip.icon
                  return (
                    <div key={index} className="flex items-start space-x-2 p-2 bg-gray-50 rounded">
                      <TipIcon className="w-4 h-4 mt-0.5 text-gray-600" />
                      <div>
                        <h6 className="text-xs font-medium">{tip.title}</h6>
                        <p className="text-xs text-gray-600 mt-0.5">{tip.description}</p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Professional service recommendation */}
            <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
              <h4 className="text-sm font-medium mb-1 text-yellow-900">Профессиональный уход</h4>
              <p className="text-sm text-yellow-800">
                Для изделий премиум-класса рекомендуем профессиональную химчистку. 
                Это поможет сохранить форму, цвет и качество ткани на долгое время.
              </p>
            </div>
          </div>
        )}

        {/* Quick care summary */}
        {!isExpanded && careGuide && (
          <div className="text-xs text-gray-600">
            <p>
              <strong>Основные правила:</strong> {careGuide.instructions[0]}
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}